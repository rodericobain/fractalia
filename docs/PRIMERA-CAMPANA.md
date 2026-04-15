# Primera Campaña Controlada

Objetivo:
- ejecutar una primera campaña real de bajo riesgo para validar conversión a demo.

## 1) Estrategia recomendada
Segmento inicial sugerido:
- colegios de Región Metropolitana y Valparaíso.
- roles: Directora/Director, Jefe UTP, Sostenedor/a.
- leads con score >= 65.

Volumen inicial sugerido:
- 30 a 50 leads por día (máximo).

Canal inicial sugerido:
- paso 1: Email.
- paso 2: WhatsApp (solo si hay teléfono válido).

Secuencia sugerida:
1. Día 0, Email de apertura con foco en demo de 30 minutos.
2. Día 1, WhatsApp de seguimiento breve y propuesta de horario.
3. Día 3, Email final con cierre de ventana y CTA a agenda.

## 2) Criterios de pausa
Pausar la campaña (`status=paused`) si:
- tasa de respuesta < 3% durante 48 horas.
- tasa de error de proveedor > 10% en una hora.
- quejas de contenido o rechazo explícito superior a 5 casos diarios.

## 3) Criterios de derivación a humano
Derivar a revisión humana cuando:
- objeción sensible de precio/contrato/garantías.
- solicitud explícita de llamada inmediata.
- mensajes con tono negativo persistente.
- indecisión con múltiples stakeholders.

## 4) Preparación previa
1. Confirmar readiness de integraciones en `GET /api/v1/settings`.
2. Verificar que existan plantillas activas (`GET /api/v1/templates`).
3. Confirmar leads importados y validados (`GET /api/v1/leads`).

## 5) Ejecución paso a paso (API)
### 5.1 Obtener token
```bash
TOKEN=$(curl -s http://localhost:3001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@fractal.cl","password":"Fractal123!"}' | jq -r '.accessToken')
```

### 5.2 Obtener templates activas
```bash
curl -s http://localhost:3001/api/v1/templates -H "Authorization: Bearer $TOKEN" | jq
```

Guardar IDs para pasos:
- `EMAIL_TEMPLATE_ID`
- `WHATSAPP_TEMPLATE_ID`

### 5.3 Crear campaña en `draft`
```bash
curl -s -X POST http://localhost:3001/api/v1/campaigns \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "name":"Campaña Controlada Abril 2026",
    "description":"Piloto de activación comercial con bajo volumen",
    "segmentCriteria": {
      "regions": ["Metropolitana", "Valparaíso"],
      "roles": ["Directora", "Jefe UTP", "Sostenedora"],
      "minScore": 65
    },
    "status":"draft",
    "dailyLimit":40,
    "retryPolicy":{"retries":2,"backoffSeconds":120},
    "steps":[
      {"stepOrder":1,"channel":"email","templateId":"<EMAIL_TEMPLATE_ID>","delayHours":0,"active":true},
      {"stepOrder":2,"channel":"whatsapp","templateId":"<WHATSAPP_TEMPLATE_ID>","delayHours":24,"active":true}
    ]
  }'
```

### 5.4 Activar campaña
```bash
curl -s -X PATCH "http://localhost:3001/api/v1/campaigns/<CAMPAIGN_ID>/status/active" \
  -H "Authorization: Bearer $TOKEN"
```

### 5.5 Disparar OutreachAgent manual (primer control)
```bash
curl -s -X POST http://localhost:3001/api/v1/agents/trigger \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "agentName":"OutreachAgent",
    "idempotencyKey":"outreach-control-001",
    "payload":{"campaignId":"<CAMPAIGN_ID>"}
  }'
```

### 5.6 Verificar ejecución
```bash
curl -s http://localhost:3001/api/v1/agents/runs -H "Authorization: Bearer $TOKEN" | jq '.[0:10]'
curl -s http://localhost:3001/api/v1/analytics/overview -H "Authorization: Bearer $TOKEN" | jq
```

## 6) Paso a operación continua
Después del primer envío controlado:
1. Activar workflow n8n `fractal-campaign-dispatch`.
2. Mantener revisión cada 2-4 horas en Dashboard + Conversations + Human Review.
3. Ajustar `dailyLimit` y textos solo después de 2 ciclos de datos.
