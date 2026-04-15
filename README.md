# Fractal Sales Ops Hub

Plataforma comercial agéntica para Fractal orientada a convertir leads de colegios de Chile en reuniones agendadas para demo comercial.

## Estado
- Monorepo productivo (`apps/api`, `apps/web`, `apps/worker`, `apps/n8n`, `packages/*`).
- Backend NestJS modular con JWT, RBAC, DTO validation y rate limiting.
- Frontend admin conectado a API real (11 vistas operativas).
- Worker BullMQ con subagentes desacoplados e idempotencia.
- Migraciones, seed y observabilidad base.
- Integraciones por adaptadores (Resend, WhatsApp Cloud, Google Calendar, n8n, Qdrant).

## Estructura
- `apps/api`: lógica de negocio + API dashboard.
- `apps/web`: panel admin real.
- `apps/worker`: subagentes por colas.
- `apps/n8n/workflows`: workflows exportables.
- `docs`: operación, seguridad, observabilidad, runbooks, activación.
- `diagrams`: PlantUML arquitectura y flujos.

## Comandos principales
- `npm run preflight`: valida entorno local.
- `npm run db:setup:local`: crea rol/base PostgreSQL local.
- `npm run bootstrap:local`: instala, build, infra (si Docker), migrate, seed.
- `npm run build`: compila todo.
- `npm test`: ejecuta suite.
- `npm run migrate`: corre migraciones.
- `npm run seed`: carga seed.
- `npm run dev`: levanta apps en modo dev.

## Arranque rápido
1. `cp .env.example .env`
2. `npm run preflight`
3. Si PostgreSQL local no tiene rol/base: `npm run db:setup:local`
4. `npm run bootstrap:local`
5. `npm run dev`

## URLs por defecto
- API: `http://localhost:3001/api/v1`
- Swagger: `http://localhost:3001/api/docs`
- Frontend: `http://localhost:5173`
- Worker health: `http://localhost:3002/health`
- n8n: `http://localhost:5678`
- Prometheus: `http://localhost:9090`

## Credenciales seed
- usuario: `admin@fractal.cl`
- password: `Fractal123!`

## Documentación operativa clave
- [OPERACION.md](./docs/OPERACION.md)
- [RUNBOOK.md](./docs/RUNBOOK.md)
- [CHECKLIST-GO-LIVE.md](./docs/CHECKLIST-GO-LIVE.md)
- [GO-LIVE-EVIDENCE.md](./docs/GO-LIVE-EVIDENCE.md)
- [ACTIVACION-PROVEEDORES.md](./docs/ACTIVACION-PROVEEDORES.md)
- [IMPORTACION-LEADS.md](./docs/IMPORTACION-LEADS.md)
- [PRIMERA-CAMPANA.md](./docs/PRIMERA-CAMPANA.md)
- [FLUJOS-N8N.md](./docs/FLUJOS-N8N.md)

## Documentación técnica
- [ARQUITECTURA.md](./docs/ARQUITECTURA.md)
- [MODELO-DATOS.md](./docs/MODELO-DATOS.md)
- [SEGURIDAD.md](./docs/SEGURIDAD.md)
- [OBSERVABILIDAD.md](./docs/OBSERVABILIDAD.md)
- [PROMPTS.md](./docs/PROMPTS.md)
- [ROADMAP-TECNICO.md](./docs/ROADMAP-TECNICO.md)
- [UI-MAPPING.md](./docs/UI-MAPPING.md)
- [UI-REVIEW.md](./docs/UI-REVIEW.md)
