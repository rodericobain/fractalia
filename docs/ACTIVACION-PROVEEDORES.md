# Activación de Proveedores

Este documento deja el sistema listo para activar proveedores reales sin cambios de arquitectura.

## 0) Paso común: obtener token
```bash
TOKEN=$(curl -s http://localhost:3001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@fractal.cl","password":"Fractal123!"}' | jq -r '.accessToken')
```

## 1) Checklist común de readiness
```bash
curl -s http://localhost:3001/api/v1/settings -H "Authorization: Bearer $TOKEN" | jq '.activationReadiness'
```

Si `ready=false`, completar variables faltantes en `.env` y reiniciar API/worker.

---

## 2) Resend (Email)
Variables requeridas:
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`

Validar conexión/proveedor activo:
- `GET /api/v1/settings` debe mostrar `providers.email = resend`.

Prueba de envío:
```bash
curl -s -X POST http://localhost:3001/api/v1/integrations/email/send \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"to":"destino@colegio.cl","subject":"Prueba Fractal","html":"<p>Hola</p>"}'
```

Fallback sin credenciales:
- `MockEmailAdapter`.
- No llama a Resend, retorna `providerMessageId=mock-email-*`.

---

## 3) WhatsApp Cloud API
Variables requeridas:
- `WHATSAPP_CLOUD_API_BASE_URL`
- `WHATSAPP_CLOUD_API_VERSION`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_WEBHOOK_VERIFY_TOKEN`

Validar conexión/proveedor activo:
- `GET /api/v1/settings` debe mostrar `providers.whatsapp = whatsapp-cloud`.

Prueba de envío:
```bash
curl -s -X POST http://localhost:3001/api/v1/integrations/whatsapp/send \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"to":"56912345678","text":"Prueba Fractal WhatsApp","correlationId":"test-wa-001"}'
```

Prueba webhook inbound:
```bash
curl -s -X POST http://localhost:5678/webhook/fractal/whatsapp/inbound \
  -H 'Content-Type: application/json' \
  -d '{"entry":[{"changes":[{"value":{"messages":[{"from":"56912345678","text":{"body":"Hola"}}]}}]}]}'
```

Fallback sin credenciales:
- `NoopWhatsAppAdapter`.
- Retorna estado `queued` sin envío real.

---

## 4) Google Calendar
Variables requeridas:
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`
- `GOOGLE_CALENDAR_ID`
- `GOOGLE_ACCESS_TOKEN`

Validar proveedor:
- `GET /api/v1/settings` debe mostrar `providers.calendar = google-calendar`.

Prueba real creando reunión:
```bash
curl -s -X POST http://localhost:3001/api/v1/meetings \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "contactId":"<CONTACT_ID>",
    "organizationId":"<ORG_ID>",
    "summary":"Demo Fractal",
    "startAt":"2026-04-20T14:00:00-04:00",
    "endAt":"2026-04-20T14:30:00-04:00",
    "attendees":["ventas@fractal.cl"]
  }'
```

Fallback sin token:
- `GoogleCalendarAdapter` crea evento local controlado (`calendar-local-*`) con Meet simulado.

---

## 5) n8n
Variables requeridas:
- `N8N_WEBHOOK_BASE_URL`
- `N8N_BACKEND_BASE_URL`
- `N8N_BASIC_AUTH_USER`
- `N8N_BASIC_AUTH_PASSWORD`

Validar:
- n8n arriba en `http://localhost:5678`.
- workflows importados y activos.

Prueba recomendada:
1. ejecutar manual `fractal-campaign-dispatch`.
2. verificar en backend `GET /api/v1/agents/runs`.

Fallback sin n8n:
- disparar agentes manualmente con `POST /api/v1/agents/trigger`.

---

## 6) Qdrant
Variables requeridas:
- `QDRANT_URL`
- opcional `QDRANT_API_KEY`

Validar conexión:
```bash
curl -s "$QDRANT_URL/collections"
```

Prueba funcional desde app:
1. crear documento en Knowledge Base.
2. verificar respuesta sin error en API.

Fallback sin Qdrant:
- operaciones de Knowledge pueden degradar y no indexar embeddings.

---

## 7) Orden recomendado de activación productiva
1. Base: PostgreSQL + Redis + API + Worker.
2. Qdrant.
3. Resend.
4. WhatsApp.
5. Google Calendar.
6. n8n (workflows activos).

Con este orden puedes aislar incidentes por proveedor sin bloquear toda la operación.
