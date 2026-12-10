import json
import logging
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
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
                mensaje TEXT,
                ghl_synced INTEGER DEFAULT 0,
                ghl_contact_id TEXT
            )
            """
        )
        conn.commit()


def load_catalog() -> dict:
    with open(BASE_DIR / "data" / "properties.json", encoding="utf-8") as f:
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
    mensaje: Optional[str] = Field(default="", max_length=1000)


def split_name(full_name: str) -> tuple[str, str]:
    parts = [p for p in full_name.strip().split() if p]
    if not parts:
        return "Huésped", ""
    if len(parts) == 1:
        return parts[0], ""
    return parts[0], " ".join(parts[1:])


async def upsert_ghl_contact(data: InquiryPayload) -> Optional[str]:
    if not GHL_PRIVATE_TOKEN or not GHL_LOCATION_ID:
        return None

    first_name, last_name = split_name(data.nombre)
    unit_clean = (data.unidad or "consulta").strip().lower().replace(" ", "_")
    lang_clean = (data.idioma or "es").strip().lower()
    tags = [
        "web_alquilertemporarioba",
        "solicitud_reserva_web",
        f"unidad_{unit_clean}",
        f"idioma_{lang_clean}",
    ]

    custom_fields = [
        {"id": CF_CANAL_ORIGEN, "field_value": "Web Directa alquilertemporarioba.com"},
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
        "source": "Web Directa alquilertemporarioba.com",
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
        if cid and data.mensaje:
            note_text = (
                f"[Consulta Web alquilertemporarioba.com]\n"
                f"Unidad solicitada: {data.unidad} | Huéspedes: {data.huespedes}\n"
                f"Check-in: {data.check_in or '-'} | Check-out: {data.check_out or '-'}\n"
                f"Mensaje: {data.mensaje}"
            )
            await client.post(
                f"https://services.leadconnectorhq.com/contacts/{cid}/notes",
                json={"body": note_text},
                headers=headers,
            )
        return cid


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    catalog = load_catalog()
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "catalog": catalog,
            "apartments_json": json.dumps(catalog["apartments"], ensure_ascii=False),
            "badi_bot_slug": BADI_BOT_SLUG,
        },
    )


@app.get("/health")
async def health():
    return JSONResponse({"status": "ok", "service": "alquilertemporarioba"})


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
            (created_at, nombre, email, telefono, unidad, check_in, check_out, huespedes, idioma, mensaje, ghl_synced, ghl_contact_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
