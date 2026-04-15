# Observabilidad

## Implementado
- logs JSON estructurados en API y worker
- métricas Prometheus:
  - API: `GET /api/v1/metrics`
  - Worker: `GET http://localhost:3002/metrics`
- health checks:
  - API: `GET /api/v1/health`
  - Worker: `GET http://localhost:3002/health`
- audit trail persistente (`audit_events`)
- trazabilidad por lead y campaña:
  - `GET /api/v1/audit-events/trace/lead/:leadId`
  - `GET /api/v1/audit-events/trace/campaign/:campaignId`

## Métricas clave
- `fractal_http_requests_total`
- `fractal_agent_run_duration_ms`
- `fractal_worker_jobs_total`
- `fractal_worker_job_duration_ms`

## Dashboard UI observabilidad
Vista `Observability` permite:
- overview de salud
- consulta de trace por lead/campaña
- lista de últimos eventos audit

## Alertas sugeridas
- fallos de subagentes > 5% por 15 min
- p95 ejecución subagentes > 5s
- health API != OK
- caída de inbound webhooks por canal
