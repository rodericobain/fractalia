# Arquitectura

## Principios
- NestJS gobierna lógica de negocio, scoring, estado funnel y decisiones.
- BullMQ ejecuta subagentes desacoplados con idempotencia.
- n8n orquesta solo integraciones/automatización operativa.
- PostgreSQL es fuente de verdad.
- Qdrant se reserva para memoria semántica/RAG.

## Componentes
- `apps/api`: módulos comerciales, auth, DTO validation, RBAC, auditoría, métricas.
- `apps/worker`: 11 subagentes obligatorios sobre colas independientes.
- `apps/web`: operación interna (dashboard + inbox + pipelines).
- `apps/n8n/workflows`: cron, webhooks, dispatch.

## Decisiones técnicas
- **NestJS + TypeORM**: mantenibilidad empresarial y estructura modular.
- **BullMQ**: retries nativos, backoff e idempotencia.
- **React + Vite**: velocidad de construcción UI y estabilidad en admin apps.
- **Interfaces/adaptadores** para proveedores externos (email/WhatsApp/calendar).

Ver diagrama: `diagrams/architecture.puml`.
