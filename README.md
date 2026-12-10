# Alquiler Temporario BA — Sitio Web Propio + Sync GoHighLevel + Badi IA + API Alojando/Channex

Plataforma web propia de **Marcelo Badaracco** (`alquilertemporarioba.com`) con dos variantes listas para comparar y promover a `HOME`:

- **`/opcionA`** *(y `/` por defecto)*: Réplica fiel mejorada de su sitio anterior (`mbadarac.alojando.app`), en estética oscura con buscador de fechas, selector multi-moneda (`USD / ARS / BRL / EUR / CLP`), calculadora `50% Seña / 50% al llegar`, los **6 departamentos reales** (`1A, 1B, 1C, 1D, 1E, 2D`) con **24 fotos reales**, datos de contacto reales y **Badi IA** 24/7.
- **`/opcionB`**: Propuesta Boutique Editorial 5 Estrellas trilingüe (`ES / PT / EN`) en paleta marfil/carbón/bronce con comparador de ahorro directo frente a **Airbnb (+20%)**, **Expedia (+30%)**, **Despegar (+15%)** y **Booking (+5%)**, galerías en modal nativo, cotizador en vivo y CRM GoHighLevel.

## Conexión en Tiempo Real con `alojando.app/api/v1` (Sin Doble Reserva)
Para mantener bloqueadas automáticamente las fechas en **Airbnb, Booking.com, Despegar, Expedia y Vrbo**:
1. Entra a `alojando.app` → **Configuración → API y webhooks**.
2. Agrega `ALOJANDO_API_KEY=alj_live_...` en las variables de entorno de Coolify.
3. Si deseas recibir sincronización inversa de reservas de OTAs hacia GoHighLevel, apunta un Webhook en Alojando a `https://alquilertemporarioba.com/api/webhooks/alojando`.

## Cómo cambiar de HOME entre Opción A y Opción B
En `main.py`, función `home()` (`GET /`), cambia `"opcion_a.html"` por `"opcion_b.html"` y haz push a `main`.
