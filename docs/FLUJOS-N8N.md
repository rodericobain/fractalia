# Flujos n8n

Workflows exportados en `apps/n8n/workflows`:
- `01-leads-cron-import.json`
- `02-whatsapp-webhook-inbound.json`
- `03-campaign-dispatch.json`

## Regla de arquitectura
- n8n orquesta cron/webhooks/retries operativos.
- NestJS + BullMQ gobierna lógica de negocio y decisiones de agentes.

## Variables requeridas en n8n
- `N8N_BACKEND_BASE_URL`
- `N8N_BASIC_AUTH_USER`
- `N8N_BASIC_AUTH_PASSWORD`

## Flujo 01: `fractal-leads-cron-import`
Objetivo:
- disparar enriquecimiento periódico de leads.

Trigger:
- cron lunes-viernes 08:00.

Acción:
- `POST {N8N_BACKEND_BASE_URL}/agents/trigger`
- `agentName=LeadEnrichmentAgent`
- payload incluye `leadId` requerido por contrato.

## Flujo 02: `fractal-whatsapp-inbound`
Objetivo:
- recibir inbound de WhatsApp y reenviar al backend.

Trigger:
- webhook `POST /webhook/fractal/whatsapp/inbound`.

Acción:
- reenvío a `POST {N8N_BACKEND_BASE_URL}/integrations/webhooks/whatsapp`.
- respuesta controlada `{ "received": true }`.

## Flujo 03: `fractal-campaign-dispatch`
Objetivo:
- disparar outreach de campañas activas.

Trigger:
- cada 15 minutos.

Acción:
- `POST {N8N_BACKEND_BASE_URL}/agents/trigger`
- `agentName=OutreachAgent`
- payload incluye `campaignId` requerido por contrato.

## Cómo importar y activar workflows
1. Abrir n8n (`http://localhost:5678`).
2. Importar JSON desde `apps/n8n/workflows`.
3. Revisar variables de entorno en n8n.
4. Activar workflows uno por uno.

## Validación operativa
1. Probar ejecución manual de cada workflow desde n8n.
2. Verificar en backend:
   - `GET /api/v1/agents/runs`
   - `GET /api/v1/audit-events`
3. Revisar logs y métricas si falla.

## Troubleshooting rápido
- Si n8n no llega al backend:
  - revisar `N8N_BACKEND_BASE_URL`.
  - en Docker, usar `http://api:3001/api/v1`.
- Si `trigger` falla por payload:
  - revisar contrato en `GET /api/v1/agents/catalog`.
- Si webhook inbound no procesa:
  - confirmar endpoint en Meta y workflow activo.
