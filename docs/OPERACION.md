# Operación

## 1) Bootstrap local (recomendado)
1. `cp .env.example .env`
2. `npm run preflight`
3. Si aparece error de rol/base PostgreSQL: `npm run db:setup:local`
4. `npm run bootstrap:local`
5. `npm run dev`

El script `bootstrap-local.sh` hace:
- preflight.
- `npm install` (si `SKIP_INSTALL!=1`).
- `npm run build`.
- `docker compose up -d postgres redis qdrant n8n prometheus` si Docker daemon está disponible y `USE_DOCKER=1`.
- migraciones y seed.

## 2) Levantar con Docker (infra) + apps locales
1. `docker compose up -d postgres redis qdrant n8n prometheus`
2. `npm run migrate`
3. `npm run seed`
4. `npm run dev --workspace @fractal/api`
5. `npm run dev --workspace @fractal/worker`
6. `npm run dev --workspace @fractal/web`

## 3) Levantar sin Docker
1. Tener PostgreSQL y Redis locales activos.
2. `npm run preflight`
3. `npm run db:setup:local` (si falta rol/base).
4. Ajustar `.env` a tus puertos/host locales.
5. `npm run migrate`
6. `npm run seed`
7. `npm run dev`

## 4) Variables mínimas obligatorias
- `APP_PORT`
- `POSTGRES_HOST`
- `POSTGRES_PORT`
- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `REDIS_HOST`
- `REDIS_PORT`
- `JWT_SECRET`

## 5) Smoke operativo mínimo
1. `GET /api/v1/health` retorna `postgres: up` y `redis: up`.
2. Login UI con seed (`admin@fractal.cl` / `Fractal123!`).
3. Dashboard carga métricas reales.
4. `GET /api/v1/metrics` (API) y `GET http://localhost:3002/metrics` (worker).
5. Crear/importar leads y validar presencia en vista Leads.

## 6) Prueba end-to-end real (primera ejecución)
1. Obtener token:
```bash
TOKEN=$(curl -s http://localhost:3001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@fractal.cl","password":"Fractal123!"}' | jq -r '.accessToken')
```
2. Verificar readiness de integraciones:
```bash
curl -s http://localhost:3001/api/v1/settings -H "Authorization: Bearer $TOKEN" | jq '.activationReadiness'
```
3. Importar leads reales:
```bash
curl -s -X POST http://localhost:3001/api/v1/leads/import \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@docs/examples/leads-import-template.csv"
```
4. Crear campaña controlada (ver `PRIMERA-CAMPANA.md`) y dejarla en `draft`.
5. Activar campaña:
```bash
curl -s -X PATCH "http://localhost:3001/api/v1/campaigns/<CAMPAIGN_ID>/status/active" \
  -H "Authorization: Bearer $TOKEN"
```
6. Disparar OutreachAgent manual:
```bash
curl -s -X POST http://localhost:3001/api/v1/agents/trigger \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"agentName":"OutreachAgent","idempotencyKey":"manual-outreach-001","payload":{"campaignId":"<CAMPAIGN_ID>"}}'
```
7. Validar ejecución:
```bash
curl -s http://localhost:3001/api/v1/agents/runs -H "Authorization: Bearer $TOKEN" | jq '.[0:5]'
```

## 7) Credenciales y secretos
- Todas las credenciales de proveedores van en `.env`.
- No commitear `.env`.
- Usar `.env.example` como contrato mínimo.
- Detalle por proveedor en `ACTIVACION-PROVEEDORES.md`.
