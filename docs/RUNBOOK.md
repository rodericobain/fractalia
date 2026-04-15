# Runbook

## Incidente: `role "fractal" does not exist`
Síntoma:
- `npm run migrate` falla con error de rol inexistente.

Acción rápida:
1. `npm run db:setup:local`
2. `npm run migrate`
3. `npm run seed`

Si necesitas manual SQL:
```sql
CREATE ROLE fractal WITH LOGIN PASSWORD 'fractal_password';
ALTER ROLE fractal CREATEDB;
CREATE DATABASE fractal_sales_ops OWNER fractal;
```

## Incidente: Docker daemon no disponible
Síntoma:
- `Cannot connect to the Docker daemon`.

Acción:
1. Iniciar Docker Desktop.
2. Validar: `docker info`.
3. Validar compose: `docker compose config -q`.
4. Levantar infraestructura: `docker compose up -d postgres redis qdrant n8n prometheus`.

## Incidente: API inicia, pero worker no procesa jobs
Síntoma:
- `/agents/trigger` responde, pero no hay progreso.

Acción:
1. Verificar `REDIS_HOST` y `REDIS_PORT` en `.env`.
2. Verificar worker health: `curl -s http://localhost:3002/health`.
3. Revisar runs: `GET /api/v1/agents/runs`.
4. Revisar métricas worker: `GET /metrics`.

## Incidente: Resend no envía
Síntoma:
- `status=failed` o no llega email.

Acción:
1. Validar `RESEND_API_KEY` y `RESEND_FROM_EMAIL`.
2. Revisar readiness: `GET /api/v1/settings`.
3. Probar endpoint `POST /api/v1/integrations/email/send`.
4. Sin credenciales, el fallback es `MockEmailAdapter`.

## Incidente: WhatsApp no envía
Síntoma:
- `status=queued` (fallback) o `status=failed`.

Acción:
1. Revisar `WHATSAPP_PHONE_NUMBER_ID` y `WHATSAPP_ACCESS_TOKEN`.
2. Probar `POST /api/v1/integrations/whatsapp/send`.
3. Verificar webhook en n8n (`02-whatsapp-webhook-inbound.json`).
4. Sin credenciales, fallback es `NoopWhatsAppAdapter`.

## Incidente: Calendar no crea evento real
Síntoma:
- reuniones con `googleEventId` local (`calendar-local-*`).

Acción:
1. Revisar `GOOGLE_ACCESS_TOKEN` y `GOOGLE_CALENDAR_ID`.
2. Probar creación vía `POST /api/v1/meetings`.
3. Sin token, se usa fallback local controlado.

## Incidente: Qdrant no disponible
Síntoma:
- fallos de indexación/chunking en Knowledge.

Acción:
1. Verificar `QDRANT_URL`.
2. Probar `curl -s "$QDRANT_URL/collections"`.
3. Si Docker: `docker compose up -d qdrant`.

## Incidente: n8n dispara workflows pero backend no recibe
Síntoma:
- ejecución en n8n sin efecto en app.

Acción:
1. Validar `N8N_BACKEND_BASE_URL`.
2. Probar reachability desde n8n al backend.
3. Revisar payload de workflows (campos requeridos por contratos de agentes).
4. Confirmar que workflows estén activos.

## Incidente: `npm test` falla intermitente con `connect EPERM 127.0.0.1:56581`
Síntoma:
- stacktrace menciona `wallabyjs.console-ninja.../buildHook`.

Acción:
1. Reintentar `npm test`.
2. Validar de forma dura: `npm run lint && npm run build`.
3. Reiniciar ventana de VS Code si persiste.
