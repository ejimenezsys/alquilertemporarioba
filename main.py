import asyncio
import hashlib
import hmac
import json
import logging
import os
import sqlite3
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, EmailStr, Field

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("alquilertemporarioba")

DB_PATH = os.getenv("DB_PATH", str(BASE_DIR / "data" / "alquilertemporarioba.db"))
GHL_LOCATION_ID = os.getenv("GHL_LOCATION_ID", "t2fIpY3TpXefz2gBCdRT").strip()
GHL_PRIVATE_TOKEN = os.getenv("GHL_PRIVATE_TOKEN", "").strip()
BADI_BOT_SLUG = os.getenv("BADI_BOT_SLUG", "badi---asesor-virtual-670-1").strip()
ALOJANDO_API_KEY = os.getenv("ALOJANDO_API_KEY", "").strip()
ALOJANDO_WEBHOOK_SECRET = os.getenv("ALOJANDO_WEBHOOK_SECRET", "").strip()

# Verified Custom Field IDs in Empresa Marcelo (t2fIpY3TpXefz2gBCdRT)
CF_CHECK_IN = "j3k8sao72ESjrbLoLPne"
CF_CHECK_OUT = "SgjrMkf2A7NPnyo5Uc64"
CF_CANAL_ORIGEN = "vmzH1nBiXQaMTDIl3Hw5"
CF_IDIOMA = "KqNnO4kKYPliotUeOh15"


def init_db() -> None:
    db_file = Path(DB_PATH)
    db_file.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS reservation_inquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                nombre TEXT NOT NULL,
                email TEXT NOT NULL,
                telefono TEXT NOT NULL,
                unidad TEXT NOT NULL,
                check_in TEXT,
                check_out TEXT,
                huespedes INTEGER DEFAULT 2,
                idioma TEXT DEFAULT 'es',
                opcion_web TEXT DEFAULT 'opcionA',
                moneda TEXT DEFAULT 'USD',
                mensaje TEXT,
                ghl_synced INTEGER DEFAULT 0,
                ghl_contact_id TEXT
            )
            """
        )
        # Ensure new columns exist on existing local SQLite DBs
        cols = {row[1] for row in conn.execute("PRAGMA table_info(reservation_inquiries)").fetchall()}
        if "opcion_web" not in cols:
            conn.execute("ALTER TABLE reservation_inquiries ADD COLUMN opcion_web TEXT DEFAULT 'opcionA'")
        if "moneda" not in cols:
            conn.execute("ALTER TABLE reservation_inquiries ADD COLUMN moneda TEXT DEFAULT 'USD'")
        conn.commit()


def load_catalog() -> dict:
    with open(BASE_DIR / "catalog" / "properties.json", encoding="utf-8") as f:
        return json.load(f)


init_db()

app = FastAPI(title="Alquiler Temporario BA", docs_url=None, redoc_url=None)
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))


class InquiryPayload(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    telefono: str = Field(..., min_length=6, max_length=32)
    unidad: str = Field(default="consulta", max_length=40)
    check_in: Optional[str] = Field(default="", max_length=20)
    check_out: Optional[str] = Field(default="", max_length=20)
    huespedes: int = Field(default=2, ge=1, le=8)
    idioma: str = Field(default="es", max_length=10)
    opcion_web: str = Field(default="opcionA", max_length=20)
    moneda: str = Field(default="USD", max_length=10)
    mensaje: Optional[str] = Field(default="", max_length=1000)


def split_name(full_name: str) -> tuple[str, str]:
    parts = [p for p in full_name.strip().split() if p]
    if not parts:
        return "Huésped", ""
    if len(parts) == 1:
        return parts[0], ""
    return parts[0], " ".join(parts[1:])


def calculate_local_quote(apt: dict, check_in_str: str, check_out_str: str, guests: int) -> dict:
    d_in = date.fromisoformat(check_in_str)
    d_out = date.fromisoformat(check_out_str)
    nights = (d_out - d_in).days
    if nights <= 0:
        raise ValueError("check_out must be after check_in")

    base = float(apt.get("price_per_night", 25))
    wknd = float(apt.get("weekend_price", base))
    # Weekend days in Alojando: [5, 6] => Saturday/Sunday or Fri/Sat (Python weekday: 4=Fri, 5=Sat)
    nightly_subtotal = 0.0
    cur = d_in
    while cur < d_out:
        nightly_subtotal += wknd if cur.weekday() in (4, 5) else base
        cur += timedelta(days=1)

    extra_thresh = int(apt.get("extra_guest_threshold") or 0)
    extra_fee_per_night = float(apt.get("extra_guest_fee") or 0)
    extra_guest_total = 0.0
    if extra_thresh > 0 and guests > extra_thresh and extra_fee_per_night > 0:
        extra_guest_total = (guests - extra_thresh) * extra_fee_per_night * nights

    discount_pct = 0.0
    if nights >= 28 and apt.get("monthly_discount_pct"):
        discount_pct = float(apt["monthly_discount_pct"])
    elif nights >= 7 and apt.get("weekly_discount_pct"):
        discount_pct = float(apt["weekly_discount_pct"])

    accommodation_raw = nightly_subtotal + extra_guest_total
    discount_amount = round(accommodation_raw * (discount_pct / 100.0), 2)
    accommodation_net = round(accommodation_raw - discount_amount, 2)
    cleaning = float(apt.get("cleaning_fee", 50))
    total_usd = round(accommodation_net + cleaning, 2)
    sena_usd = round(total_usd * 0.5, 2)
    saldo_llegar_usd = round(total_usd - sena_usd, 2)

    airbnb_pct = float((apt.get("ota_markup_pct") or {}).get("airbnb", 20))
    expedia_pct = float((apt.get("ota_markup_pct") or {}).get("expedia", 30))
    airbnb_est_usd = round(accommodation_net * (1 + airbnb_pct / 100.0) + cleaning, 2)
    expedia_est_usd = round(accommodation_net * (1 + expedia_pct / 100.0) + cleaning, 2)

    return {
        "nights": nights,
        "meets_min_nights": nights >= int(apt.get("min_nights", 1)),
        "min_nights": int(apt.get("min_nights", 1)),
        "fits_capacity": guests <= int(apt.get("guests", 2)),
        "max_guests": int(apt.get("guests", 2)),
        "nightly_subtotal_usd": round(nightly_subtotal, 2),
        "extra_guest_total_usd": round(extra_guest_total, 2),
        "discount_pct": discount_pct,
        "discount_amount_usd": discount_amount,
        "cleaning_fee_usd": cleaning,
        "total_usd": total_usd,
        "sena_50_usd": sena_usd,
        "saldo_llegada_50_usd": saldo_llegar_usd,
        "savings_vs_airbnb_usd": round(airbnb_est_usd - total_usd, 2),
        "savings_vs_expedia_usd": round(expedia_est_usd - total_usd, 2),
    }


async def upsert_ghl_contact(data: InquiryPayload) -> Optional[str]:
    if not GHL_PRIVATE_TOKEN or not GHL_LOCATION_ID:
        return None

    first_name, last_name = split_name(data.nombre)
    unit_clean = (data.unidad or "consulta").strip().lower().replace(" ", "_")
    lang_clean = (data.idioma or "es").strip().lower()
    opt_clean = (data.opcion_web or "opciona").strip().lower().replace("/", "")
    tags = [
        "web_alquilertemporarioba",
        "solicitud_reserva_web",
        f"unidad_{unit_clean}",
        f"idioma_{lang_clean}",
        f"diseno_{opt_clean}",
    ]

    custom_fields = [
        {"id": CF_CANAL_ORIGEN, "field_value": f"Web Directa ({data.opcion_web})"},
        {"id": CF_IDIOMA, "field_value": {"es": "es_ES", "pt": "pt_PT", "en": "en_US"}.get(lang_clean, lang_clean)},
    ]
    if data.check_in:
        custom_fields.append({"id": CF_CHECK_IN, "field_value": data.check_in})
    if data.check_out:
        custom_fields.append({"id": CF_CHECK_OUT, "field_value": data.check_out})

    payload = {
        "locationId": GHL_LOCATION_ID,
        "firstName": first_name,
        "lastName": last_name,
        "name": data.nombre.strip(),
        "email": str(data.email).strip().lower(),
        "phone": data.telefono.strip(),
        "source": f"Web Directa alquilertemporarioba.com ({data.opcion_web})",
        "tags": tags,
        "customFields": custom_fields,
    }

    headers = {
        "Authorization": f"Bearer {GHL_PRIVATE_TOKEN}",
        "Version": "2021-07-28",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post("https://services.leadconnectorhq.com/contacts/upsert", json=payload, headers=headers)
        if resp.status_code not in (200, 201):
            logger.warning("GHL upsert status=%s body=%s", resp.status_code, resp.text[:300])
            return None
        body = resp.json()
        cid = (body.get("contact") or {}).get("id")
        if cid:
            quote_line = ""
            if data.check_in and data.check_out:
                try:
                    catalog = load_catalog()
                    apt = next(
                        (
                            a
                            for a in catalog["apartments"]
                            if (a.get("unit_code") or a.get("code") or a.get("id", "")).lower() == data.unidad.lower()
                        ),
                        None,
                    )
                    if apt:
                        q = calculate_local_quote(apt, data.check_in, data.check_out, data.huespedes)
                        quote_line = (
                            f"\nCotización estimada ({q['nights']} noches + US$50 limpieza): "
                            f"Total US${q['total_usd']} | Seña 50% US${q['sena_50_usd']} | Saldo al llegar US${q['saldo_llegada_50_usd']}"
                        )
                except Exception:
                    pass
            note_text = (
                f"[Consulta Web alquilertemporarioba.com — {data.opcion_web}]\n"
                f"Unidad: {data.unidad} | Huéspedes: {data.huespedes} | Moneda vista: {data.moneda}\n"
                f"Check-in: {data.check_in or '-'} | Check-out: {data.check_out or '-'}"
                f"{quote_line}\n"
                f"Mensaje: {data.mensaje or '(sin notas)'}"
            )
            await client.post(
                f"https://services.leadconnectorhq.com/contacts/{cid}/notes",
                json={"body": note_text},
                headers=headers,
            )
        return cid


CALENDAR_CACHE_TTL = 300
_CALENDAR_CACHE: dict[str, tuple[float, str, dict]] = {}


def _find_apartment(catalog: dict, unit_id: str) -> Optional[dict]:
    key = (unit_id or "").strip().lower()
    for apt in catalog.get("apartments", []):
        if (apt.get("id") or "").lower() == key or (apt.get("unit_code") or "").lower() == key:
            return apt
    return None


def _build_local_calendar(apt: dict, days: int = 120) -> dict:
    today = date.today()
    base = float(apt.get("price_per_night", 25))
    wknd = float(apt.get("weekend_price", base))
    min_n = int(apt.get("min_nights", 1))
    entries = []
    for i in range(days):
        cur = today + timedelta(days=i)
        entries.append(
            {
                "fecha": cur.isoformat(),
                "disponible": True,
                "motivo": None,
                "precio": wknd if cur.weekday() in (4, 5) else base,
                "estadia_minima": min_n,
            }
        )
    return {
        "unit_code": apt.get("unit_code") or apt.get("id", ""),
        "alojando_id": apt.get("alojando_id"),
        "moneda": "USD",
        "days": entries,
    }


async def fetch_alojando_calendar(apt: dict, days: int = 120) -> tuple[str, dict]:
    aloj_id = apt.get("alojando_id") or ""
    unit_code = apt.get("unit_code") or apt.get("id", "")
    cache_key = f"{unit_code}:{days}"
    now = time.monotonic()
    cached = _CALENDAR_CACHE.get(cache_key)
    if cached and (now - cached[0]) < CALENDAR_CACHE_TTL:
        return cached[1], cached[2]

    fallback = _build_local_calendar(apt, days=days)
    if not ALOJANDO_API_KEY or not aloj_id:
        return "local_rates", fallback

    today = date.today()
    desde = today.isoformat()
    hasta = (today + timedelta(days=max(days - 1, 1))).isoformat()
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.get(
                f"https://alojando.app/api/v1/alojamientos/{aloj_id}/calendario",
                params={"desde": desde, "hasta": hasta},
                headers={"Authorization": f"Bearer {ALOJANDO_API_KEY}", "Accept": "application/json"},
            )
        if resp.status_code == 200:
            raw = resp.json()
            raw_days = raw.get("datos") if isinstance(raw, dict) else None
            if isinstance(raw_days, list) and raw_days:
                norm_days = []
                for item in raw_days:
                    motivo = item.get("motivo_no_disponible")
                    if not motivo and item.get("bloqueada"):
                        motivo = "bloqueo_manual"
                    precio_val = item.get("precio")
                    if precio_val is None:
                        precio_val = float(apt.get("price_per_night", 25))
                    norm_days.append(
                        {
                            "fecha": item.get("fecha"),
                            "disponible": bool(item.get("disponible", True)) and not bool(item.get("bloqueada", False)),
                            "motivo": motivo,
                            "precio": round(float(precio_val), 2),
                            "estadia_minima": int(item.get("estadia_minima") or apt.get("min_nights", 1)),
                        }
                    )
                payload = {
                    "unit_code": unit_code,
                    "alojando_id": aloj_id,
                    "moneda": raw.get("moneda", "USD"),
                    "days": norm_days,
                }
                _CALENDAR_CACHE[cache_key] = (now, "alojando_live_api", payload)
                return "alojando_live_api", payload
    except Exception as exc:
        logger.warning("Alojando calendar fallback for %s: %s", unit_code, exc)

    return "local_rates", fallback


def _render_template(request: Request, template_name: str, opcion_label: str):
    catalog = load_catalog()
    return templates.TemplateResponse(
        request=request,
        name=template_name,
        context={
            "catalog": catalog,
            "apartments_json": json.dumps(catalog["apartments"], ensure_ascii=False),
            "badi_bot_slug": BADI_BOT_SLUG,
            "opcion_web": opcion_label,
            "alojando_api_configured": bool(ALOJANDO_API_KEY),
        },
    )


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    # Official live HOME selected by Marcelo: Option B (Editorial Boutique)
    return _render_template(request, "opcion_b.html", "opcionB")


@app.get("/opcionA", response_class=HTMLResponse)
@app.get("/opciona", response_class=HTMLResponse)
async def opcion_a(request: Request):
    return _render_template(request, "opcion_a.html", "opcionA")


@app.get("/opcionB", response_class=HTMLResponse)
@app.get("/opcionb", response_class=HTMLResponse)
async def opcion_b(request: Request):
    return _render_template(request, "opcion_b.html", "opcionB")


@app.get("/depto/{unit_id}", response_class=HTMLResponse)
async def unit_detail(request: Request, unit_id: str):
    catalog = load_catalog()
    apt = _find_apartment(catalog, unit_id)
    if not apt:
        raise HTTPException(status_code=404, detail="Departamento no encontrado.")
    return templates.TemplateResponse(
        request=request,
        name="depto.html",
        context={
            "catalog": catalog,
            "apt": apt,
            "apt_json": json.dumps(apt, ensure_ascii=False),
            "badi_bot_slug": BADI_BOT_SLUG,
            "opcion_web": f"depto_{apt['id']}",
            "alojando_api_configured": bool(ALOJANDO_API_KEY),
        },
    )


@app.get("/api/calendario/{unit_id}")
async def get_unit_calendar(unit_id: str, days: int = Query(default=120, ge=14, le=180)):
    catalog = load_catalog()
    apt = _find_apartment(catalog, unit_id)
    if not apt:
        raise HTTPException(status_code=404, detail="Departamento no encontrado.")
    mode, data = await fetch_alojando_calendar(apt, days=days)
    return JSONResponse({"ok": True, "mode": mode, **data})


@app.get("/api/tarifas-live")
async def get_live_rates():
    catalog = load_catalog()
    apartments = catalog.get("apartments", [])
    results = await asyncio.gather(*(fetch_alojando_calendar(apt, days=45) for apt in apartments))
    prices = {}
    modes = set()
    for apt, (mode, cal) in zip(apartments, results):
        modes.add(mode)
        code = apt.get("unit_code") or apt.get("id", "")
        avail_prices = [d["precio"] for d in cal.get("days", []) if d.get("disponible") and d.get("precio")]
        if avail_prices:
            prices[code] = round(min(avail_prices), 2)
        else:
            prices[code] = float(apt.get("price_per_night", 25))
    overall_mode = "alojando_live_api" if "alojando_live_api" in modes else "local_rates"
    return JSONResponse({"ok": True, "mode": overall_mode, "prices": prices})


@app.get("/health")
async def health():
    return JSONResponse(
        {
            "status": "ok",
            "service": "alquilertemporarioba",
            "alojando_api_configured": bool(ALOJANDO_API_KEY),
        }
    )


@app.get("/api/disponibilidad")
async def check_availability(
    check_in: str = Query(..., description="YYYY-MM-DD"),
    check_out: str = Query(..., description="YYYY-MM-DD"),
    huespedes: int = Query(default=2, ge=1, le=8),
):
    try:
        d_in = date.fromisoformat(check_in)
        d_out = date.fromisoformat(check_out)
    except ValueError:
        raise HTTPException(status_code=422, detail="Formato de fecha inválido (usar YYYY-MM-DD).")
    if d_out <= d_in:
        raise HTTPException(status_code=422, detail="La fecha de check-out debe ser posterior al check-in.")

    catalog = load_catalog()
    mode = "alojando_live_api" if ALOJANDO_API_KEY else "local_rates"

    async def _quote_unit(client: httpx.AsyncClient, apt: dict) -> dict:
        unit_code = apt.get("unit_code") or apt.get("code") or apt.get("id", "")
        local_q = calculate_local_quote(apt, check_in, check_out, huespedes)
        live_data = None
        available = local_q["fits_capacity"] and local_q["meets_min_nights"]

        if ALOJANDO_API_KEY and apt.get("alojando_id"):
            try:
                url = f"https://alojando.app/api/v1/alojamientos/{apt['alojando_id']}/cotizacion"
                resp = await client.get(
                    url,
                    params={"check_in": check_in, "check_out": check_out, "huespedes": huespedes},
                    headers={"Authorization": f"Bearer {ALOJANDO_API_KEY}", "Accept": "application/json"},
                )
                if resp.status_code == 200:
                    live_data = resp.json()
                    if isinstance(live_data, dict):
                        live_disp = live_data.get("disponible")
                        if live_disp is not None:
                            available = (
                                bool(live_disp)
                                and bool(live_data.get("cumple_estadia_minima", local_q["meets_min_nights"]))
                                and not bool(live_data.get("supera_huespedes_max", not local_q["fits_capacity"]))
                            )
                        imp = live_data.get("importe")
                        if isinstance(imp, dict) and imp.get("total") is not None:
                            total_live = round(float(imp["total"]), 2)
                            sena_live = round(total_live * 0.5, 2)
                            local_q["total_usd"] = total_live
                            local_q["sena_50_usd"] = sena_live
                            local_q["saldo_llegada_50_usd"] = round(total_live - sena_live, 2)
            except Exception as exc:
                logger.warning("Alojando API fallback for %s: %s", unit_code, exc)

        return {
            "id": apt["id"],
            "unit_code": unit_code,
            "alojando_id": apt.get("alojando_id"),
            "available": available,
            "instant_booking": bool(apt.get("instant_booking")),
            "quote": local_q,
            "alojando_live": live_data,
        }

    async with httpx.AsyncClient(timeout=12.0) as client:
        results = list(await asyncio.gather(*(_quote_unit(client, apt) for apt in catalog["apartments"])))

    return JSONResponse(
        {
            "ok": True,
            "mode": mode,
            "check_in": check_in,
            "check_out": check_out,
            "huespedes": huespedes,
            "booking_portal_url": catalog["brand"]["alojando_booking_url"],
            "results": results,
        }
    )


@app.post("/api/consulta")
async def create_inquiry(payload: InquiryPayload):
    if payload.check_in and payload.check_out and payload.check_out <= payload.check_in:
        raise HTTPException(
            status_code=422,
            detail="La fecha de check-out debe ser posterior a la de check-in.",
        )

    ghl_cid = None
    try:
        ghl_cid = await upsert_ghl_contact(payload)
    except Exception as exc:
        logger.warning("No se pudo sincronizar consulta web con GHL: %s", exc)

    now_iso = datetime.now(timezone.utc).isoformat()
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            INSERT INTO reservation_inquiries
            (created_at, nombre, email, telefono, unidad, check_in, check_out, huespedes, idioma, opcion_web, moneda, mensaje, ghl_synced, ghl_contact_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                now_iso,
                payload.nombre.strip(),
                str(payload.email).strip().lower(),
                payload.telefono.strip(),
                payload.unidad.strip(),
                payload.check_in or "",
                payload.check_out or "",
                payload.huespedes,
                payload.idioma.strip().lower(),
                payload.opcion_web.strip(),
                payload.moneda.strip().upper(),
                (payload.mensaje or "").strip(),
                1 if ghl_cid else 0,
                ghl_cid or "",
            ),
        )
        conn.commit()

    return JSONResponse(
        {
            "ok": True,
            "ghl_synced": bool(ghl_cid),
            "message": "Consulta registrada. Te respondemos por WhatsApp a la brevedad.",
        },
        status_code=201,
    )


def _verify_alojando_signature(raw_body: bytes, signature_header: Optional[str], secret: str) -> bool:
    if not signature_header:
        return False
    parts = {}
    for item in signature_header.split(","):
        if "=" in item:
            k, v = item.split("=", 1)
            parts[k.strip()] = v.strip()
    if "t" in parts and "v1" in parts:
        signed_payload = parts["t"].encode("utf-8") + b"." + raw_body
        expected_v1 = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected_v1, parts["v1"])
    expected_raw = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected_raw, signature_header.strip())


@app.post("/api/webhooks/alojando")
async def alojando_webhook(
    request: Request,
    x_alojando_firma: Optional[str] = Header(default=None, alias="X-Alojando-Firma"),
):
    raw_body = await request.body()
    if ALOJANDO_WEBHOOK_SECRET and not _verify_alojando_signature(raw_body, x_alojando_firma, ALOJANDO_WEBHOOK_SECRET):
        raise HTTPException(status_code=401, detail="Invalid Alojando webhook signature")

    try:
        event = json.loads(raw_body.decode("utf-8") or "{}")
    except Exception:
        event = {}

    ev_type = str(event.get("evento") or event.get("event") or "unknown")
    data = event.get("datos") or event.get("data") or event
    guest = data.get("huesped") or data.get("guest") or {}
    email = str(guest.get("email") or data.get("email") or "").strip().lower()
    phone = str(guest.get("telefono") or guest.get("phone") or data.get("telefono") or "").strip()
    name = str(guest.get("nombre") or data.get("huesped_nombre") or "Huésped Alojando").strip()

    if GHL_PRIVATE_TOKEN and GHL_LOCATION_ID and (email or phone):
        first_name, last_name = split_name(name)
        canal = str(data.get("canal") or data.get("channel") or "Alojando").strip()
        tags = ["alojando_webhook_sync", f"evento_{ev_type.replace('.', '_')}", f"canal_{canal.lower()}"]
        up_payload: dict = {
            "locationId": GHL_LOCATION_ID,
            "firstName": first_name,
            "lastName": last_name,
            "name": name,
            "source": f"Alojando Webhook ({canal})",
            "tags": tags,
        }
        if email:
            up_payload["email"] = email
        if phone:
            up_payload["phone"] = phone

        async with httpx.AsyncClient(timeout=15.0) as client:
            await client.post(
                "https://services.leadconnectorhq.com/contacts/upsert",
                json=up_payload,
                headers={
                    "Authorization": f"Bearer {GHL_PRIVATE_TOKEN}",
                    "Version": "2021-07-28",
                    "Content-Type": "application/json",
                },
            )

    return JSONResponse({"ok": True, "received_event": ev_type})
