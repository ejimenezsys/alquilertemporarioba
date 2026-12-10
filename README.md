# Alquiler Temporario BA — Sitio Web Directo & Motor CRM/IA

Plataforma web boutique de reservas directas sin comisiones de OTAs para **Alquiler Temporario Buenos Aires** (`alquilertemporarioba.com`), desarrollada con FastAPI, GoHighLevel API v2 (`Empresa Marcelo` / `t2fIpY3TpXefz2gBCdRT`) y el asistente virtual **Badi (`PassportAI.app`)**.

## Estructura del Proyecto
- `main.py`: Servidor FastAPI, endpoint `/health`, almacenamiento local SQLite y sincronización directa `/api/consulta` hacia GoHighLevel (`contacts/upsert` + Custom Fields + nota interna).
- `data/properties.json`: Catálogo trilingüe (`ES`, `PT`, `EN`) de departamentos en Av. Córdoba y Suipacha, Microcentro / San Nicolás, Buenos Aires (`1A`, `1B`, `1C`, `2D`).
- `templates/index.html`, `static/css/styles.css`, `static/js/app.js`: Frontend responsive con selector `ES/PT/EN`, modal accesible `<dialog>`, validación post-interacción y widget incrustado de **Badi - Asesor Virtual** (`badi---asesor-virtual-670-1`).
- `static/images/`: Imágenes de los departamentos y hero.

## Cómo reemplazar las fotos por las reales de Marcelo
Cuando exportes las fotos reales de los departamentos desde Stays.net o carpeta local de Marcelo, solo reemplaza estos archivos manteniendo exactamente los mismos nombres:
- `static/images/hero_buenos_aires.jpg`
- `static/images/depto_1a.jpg`
- `static/images/depto_1b.jpg`
- `static/images/depto_1c.jpg`
- `static/images/depto_2d.jpg`

*(También puedes actualizar tarifas exactas por noche o agregar más unidades dentro de `data/properties.json`.)*

## Despliegue en Coolify
- **Repositorio:** `https://github.com/ejimenezsys/alquilertemporarioba` (rama `main`)
- **Build Pack:** `Dockerfile`
- **Puerto expuesto:** `8000`
- **Variables de entorno requeridas en Coolify:**
  - `GHL_LOCATION_ID=t2fIpY3TpXefz2gBCdRT`
  - `GHL_PRIVATE_TOKEN=<Private Integration Token de Empresa Marcelo>`
  - `BADI_BOT_SLUG=badi---asesor-virtual-670-1`
  - `DB_PATH=/app/data/alquilertemporarioba.db`
