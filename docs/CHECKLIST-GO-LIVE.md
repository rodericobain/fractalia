# Checklist Go-Live Operativo

Objetivo: ejecutar lanzamiento productivo con control técnico/comercial, responsables claros y evidencia auditable.

## Convenciones
- Estado sugerido: `Pendiente` | `En curso` | `OK` | `NOK` | `Bloqueado`.
- Fecha/hora: usar formato `YYYY-MM-DD HH:mm` (zona local del equipo).
- Evidencia: URL, captura, ID de corrida, extracto de log o respuesta API.

## 1) Precondiciones técnicas
| Paso | Responsable | Qué validar | Cómo validar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Docker (infra) | Ops | Servicios base arriba | `docker compose up -d postgres redis qdrant n8n prometheus` y `docker compose ps` | Servicios `Up` | OK si `postgres`, `redis`, `qdrant`, `n8n` están arriba; NOK si falta uno | `Pendiente` |  |  |  |
| PostgreSQL | Backend/Ops | Conectividad y schema | `npm run migrate` y `npm run seed` | Migración/seed exitosas | OK sin errores de conexión/rol; NOK con error de conexión o permisos | `Pendiente` |  |  |  |
| Redis | Backend/Ops | Disponibilidad para colas | `GET /api/v1/health` | `redis: up` | OK si health marca `up`; NOK si `down`/timeout | `Pendiente` |  |  |  |
| Qdrant | Backend/Ops | Colecciones accesibles | `curl -s "$QDRANT_URL/collections"` | JSON válido de Qdrant | OK si responde 200; NOK si no responde/error auth | `Pendiente` |  |  |  |
| n8n | Ops | Instancia y workflows activos | abrir `http://localhost:5678` + revisar workflows requeridos | Workflows importados/activos | OK si `fractal-campaign-dispatch` y webhook inbound activos; NOK si faltan/inactivos | `Pendiente` |  |  |  |
| Backend | Backend | API y métricas arriba | `GET /api/v1/health` y `GET /api/v1/metrics` | Health `ok` + métricas | OK si health correcto y métricas exponen; NOK si falla | `Pendiente` |  |  |  |
| Frontend | Frontend/Ops | UI operativa y login | abrir `http://localhost:5173` + login seed | Acceso a dashboard sin error | OK si login y vistas críticas cargan; NOK si error de login/render | `Pendiente` |  |  |  |
| Worker | Backend/Ops | Procesamiento de jobs | `GET http://localhost:3002/health` + trigger de agente controlado | Health worker + run registrado | OK si worker `up` y run avanza; NOK si run no progresa | `Pendiente` |  |  |  |
| Variables de entorno | Backend/Ops | Variables mínimas y proveedores completos | revisar `.env` contra `.env.example` + `GET /api/v1/settings` | `activationReadiness` consistente | OK si readiness refleja activación esperada; NOK si faltantes críticos | `Pendiente` |  |  |  |
| Build/Test/Preflight | Tech Lead | Calidad mínima de salida | `npm run preflight`, `npm run build`, `npm test` | 3 comandos en verde | OK si todos pasan; NOK si alguno falla | `Pendiente` |  |  |  |

## 2) Activación de proveedores
| Proveedor | Responsable | Qué validar | Cómo validar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Resend | Backend + Comercial | Envío real de email | `GET /api/v1/settings` (`providers.email = resend`) + `POST /api/v1/integrations/email/send` | `providerMessageId` real + recepción en inbox destino | OK si entrega real; NOK si `failed` o fallback mock | `Pendiente` |  |  |  |
| WhatsApp Cloud API | Backend + Comercial | Envío y recepción webhook | `GET /api/v1/settings` (`providers.whatsapp = whatsapp-cloud`) + `POST /api/v1/integrations/whatsapp/send` + test webhook n8n | Mensaje enviado + inbound procesado | OK si entrega y webhook llegan al backend; NOK si `queued` fallback o error | `Pendiente` |  |  |  |
| Google Calendar | Backend + Ventas | Creación de evento real | `GET /api/v1/settings` + `POST /api/v1/meetings` | `googleEventId` real y evento visible en calendario | OK si evento real creado; NOK si `calendar-local-*` o fallo API | `Pendiente` |  |  |  |
| n8n webhooks | Ops + Backend | Conectividad n8n -> backend | ejecutar manual workflows (`fractal-whatsapp-inbound`, `fractal-campaign-dispatch`) | Runs en `GET /api/v1/agents/runs` / audit trail | OK si backend recibe y ejecuta; NOK si n8n corre sin impacto | `Pendiente` |  |  |  |
| Qdrant | Backend/Data | Indexación de conocimiento | Crear/actualizar item de Knowledge y consultar | Registro indexado sin error | OK si indexa/consulta; NOK si degrada o falla indexación | `Pendiente` |  |  |  |

## 3) Validación legal/comercial previa de la base
| Paso | Responsable | Qué validar | Cómo validar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Origen de leads | Comercial + Legal | Fuente legítima y trazable de datos | Revisar fuente de captura y términos aplicables | Registro de fuente y autorización | OK si origen es trazable y permitido; NOK si hay duda de licitud | `Pendiente` |  |  |  |
| Aprobación interna | Dirección Comercial + Legal | Autorización formal para contactar | Validar aprobación en acta/ticket interno | Aprobación firmada o ticket aprobado | OK si existe aprobación vigente; NOK si no existe respaldo | `Pendiente` |  |  |  |
| Mensajes aprobados | Comercial + Legal + Marca | Copys y templates autorizados | Revisar versiones finales de email/WhatsApp | IDs de templates aprobados | OK si mensajes aprobados antes de envío; NOK si hay texto sin aprobación | `Pendiente` |  |  |  |

## 4) Carga de leads reales
| Paso | Responsable | Qué validar | Cómo validar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Validación del archivo | Comercial + RevOps | Formato y codificación | Confirmar `.csv`/`.xlsx`, delimitación y encabezados | Archivo aprobado para carga | OK si formato soportado; NOK si inválido/corrupto | `Pendiente` |  |  |  |
| Columnas requeridas | Comercial + RevOps | `firstName` y al menos `email` o `phone` | Revisión previa en planilla | Checklist de columnas firmado | OK si cumple 100% campos críticos; NOK si faltan | `Pendiente` |  |  |  |
| Muestra piloto | RevOps | Riesgo controlado antes de lote completo | Importar 10-20 filas primero | Resumen con `imported/deduplicated/errors` | OK si errores críticos = 0 o corregidos; NOK si errores no resueltos | `Pendiente` |  |  |  |
| Importación | RevOps + Backend | Carga principal ejecutada | `POST /api/v1/leads/import` | Respuesta de importación almacenada | OK si importación completa según plan; NOK si falla parcial sin plan de corrección | `Pendiente` |  |  |  |
| Revisión post-importación | Comercial + Backend | Calidad de datos en UI/API | Revisar muestra en Leads + `GET /api/v1/leads` | Leads visibles con contacto utilizable | OK si datos consistentes; NOK si inconsistencias sistemáticas | `Pendiente` |  |  |  |
| Deduplicación esperada | RevOps | Duplicados dentro de tolerancia | Comparar `deduplicated` vs estimado previo | % deduplicado documentado | OK si dentro del rango esperado; NOK si desvío material sin explicación | `Pendiente` |  |  |  |

## 5) Campaña piloto
| Paso | Responsable | Qué validar | Cómo validar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Segmento inicial | Comercial + RevOps | Segmento acotado y relevante | Región Metropolitana/Valparaíso, roles clave, score >= 65 | Definición de segmento aprobada | OK si segmento documentado y acotado; NOK si ambiguo/amplio | `Pendiente` |  |  |  |
| Volumen sugerido | RevOps | Límite de riesgo inicial | Configurar `dailyLimit` 30-50 | Campaña en `draft` con límite | OK si límite dentro de rango; NOK si excede sin aprobación | `Pendiente` |  |  |  |
| Canal inicial | Comercial | Secuencia de canales | Paso 1 email; paso 2 WhatsApp si teléfono válido | Steps de campaña configurados | OK si orden de canal correcto; NOK si secuencia no controlada | `Pendiente` |  |  |  |
| Secuencia | Comercial + Backend | Mensajes y tiempos | Día 0 email, Día 1 WhatsApp, Día 3 email cierre | Templates y delays visibles | OK si secuencia coincide con diseño piloto; NOK si no coincide | `Pendiente` |  |  |  |
| Ventanas horarias | Comercial | Envío en horario laboral | Configurar ejecución en franja definida (ej. 09:00-18:30) | Registro de ventana definida | OK si franja aprobada; NOK si envíos fuera de política | `Pendiente` |  |  |  |
| Criterio de pausa | Tech Lead + Comercial | Umbrales de stop | Aplicar: respuesta <3%/48h, error proveedor >10%/1h, >5 quejas/día | Decisión de pausa registrada | OK si umbrales monitorizados y accionables; NOK si no hay control | `Pendiente` |  |  |  |
| Criterio de escalamiento | Comercial + Dirección | Regla para subir volumen | Escalar solo tras 2 ciclos con KPIs sanos | Aprobación explícita de escalamiento | OK si aprobado con datos; NOK si escala sin evidencia | `Pendiente` |  |  |  |
| Handoff humano | Comercial + CS | Casos que salen de automatización | Derivar objeciones sensibles, urgencia de llamada, tono negativo persistente | Ticket/asignación de handoff | OK si casos críticos se derivan en SLA; NOK si quedan sin dueño | `Pendiente` |  |  |  |

## 6) Metas/KPIs mínimas del piloto
| KPI | Responsable | Meta mínima sugerida | Cómo medir | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|
| Entrega | Comercial + RevOps | `>= 90%` entregado (email/WA) | Métricas de proveedor + analytics | OK si cumple meta diaria; NOK si < 90% | `Pendiente` |  |  |  |
| Respuesta | Comercial | `>= 3%` en 48h | Conversaciones/respondidos sobre enviados | OK si >= 3%; NOK si < 3% (activar pausa) | `Pendiente` |  |  |  |
| Reuniones | Ventas | `>= 1` reunión cada 30-50 leads | Meetings creadas y confirmadas | OK si cumple ratio mínimo; NOK si no se concreta | `Pendiente` |  |  |  |
| Quejas | Comercial + CS | `<= 5` quejas/día | Registro de quejas/rechazos explícitos | OK si dentro de umbral; NOK si excede | `Pendiente` |  |  |  |
| Errores proveedor | Backend + Ops | `< 10%` por hora | Errores por canal/proveedor | OK si < 10%; NOK si >= 10% (evaluar rollback) | `Pendiente` |  |  |  |

## 7) Monitoreo de lanzamiento
| Paso | Responsable | Qué validar | Cómo validar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Primera hora: operación base | Backend + Ops | Salud API/worker/colas/proveedores | Health endpoints + runs + errores de proveedor | Captura dashboard + métricas base | OK si salud estable y sin picos de error; NOK si degradación inmediata | `Pendiente` |  |  |  |
| Primera hora: performance | Ops | Latencia y fallos | Revisar `fractal_http_requests_total`, `fractal_worker_jobs_total`, errores 5xx | Snapshot de métricas | OK si sin alerta crítica; NOK si error >10% o colas atascadas | `Pendiente` |  |  |  |
| Primeras 24h: entrega y respuesta | Comercial + RevOps | Aperturas, respuestas, reuniones, rebotes | Analytics overview + revisión de conversaciones | Resumen diario KPI piloto | OK si tendencia dentro de objetivo piloto; NOK si caída persistente | `Pendiente` |  |  |  |
| Alertas/síntomas de fallo | Tech Lead | Detección temprana | Revisar fallos subagentes, webhook drop, p95 alto, quejas | Lista de incidentes con severidad | OK si incidentes controlados; NOK si incidentes sin contención | `Pendiente` |  |  |  |
| Decisión pausar/continuar | Dirección + Tech Lead | Gobernanza del go-live | Comité corto con datos de 1h y 24h | Acta con decisión final por tramo | OK si decisión trazable; NOK si sin responsable o sin datos | `Pendiente` |  |  |  |

## 8) Reuniones y handoff
| Paso | Responsable | Qué validar | Cómo validar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Validación de agenda | Comercial | Propuestas de horario consistentes | Revisar disponibilidad y propuesta enviada al lead | Confirmación de slot propuesto | OK si lead recibe opciones claras; NOK si fricción/solapamiento | `Pendiente` |  |  |  |
| Creación de evento | Backend + Ventas | Evento generado en Calendar | `POST /api/v1/meetings` y revisar calendar real | `googleEventId` real + invitación enviada | OK si evento visible para participantes; NOK si no se crea | `Pendiente` |  |  |  |
| Briefing ejecutivo | Comercial | Contexto completo para reunión | Verificar lead, historial, objeciones, objetivo demo | Briefing disponible antes de reunión | OK si briefing completo y accesible; NOK si incompleto | `Pendiente` |  |  |  |
| Recordatorios | Comercial + Ops | Recordatorios automáticos/manuales | Confirmar envío T-24/T-1 según proceso | Evidencia de mensajes de recordatorio | OK si recordatorios enviados en ventana; NOK si omitidos | `Pendiente` |  |  |  |

## 9) Evidencia mínima obligatoria
Aplicar en cada paso crítico de este checklist:

| Campo | Requerido | Regla |
|---|---|---|
| Responsable | Sí | Nombre y rol (ej. `Ana P., RevOps`). |
| Estado | Sí | `Pendiente`, `En curso`, `OK`, `NOK`, `Bloqueado`. |
| Fecha/hora | Sí | Timestamp de ejecución/validación. |
| Evidencia | Sí | Link, ID, log o captura verificable. |
| Observaciones | Sí | Incidencias, decisiones o follow-up. |

Plantilla rápida de registro:

| Paso | Responsable | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|
| `<ID o nombre del paso>` |  |  |  |  |  |

## 10) Cierre de go-live
| Criterio | Responsable | Qué registrar | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|
| Resultado general | Dirección + Tech Lead | `Exitoso`, `Parcial`, `Fallido` + resumen ejecutivo | `Pendiente` |  |  |  |
| Incidentes | Tech Lead + Ops | Incidentes, severidad, impacto, mitigación | `Pendiente` |  |  |  |
| Bloqueos | Dirección + RevOps | Bloqueos abiertos y dueño asignado | `Pendiente` |  |  |  |
| Decisión final | Dirección | `Continuar`, `Pausar`, `Rollback parcial` | `Pendiente` |  |  |  |
| Siguientes acciones | Todas las áreas | Acciones con fecha y responsable | `Pendiente` |  |  |  |

## 11) Rollback operativo (si aplica)
| Paso | Responsable | Qué validar | Cómo ejecutar | Evidencia esperada | Criterio OK / NOK | Estado | Fecha/hora | Evidencia | Observaciones |
|---|---|---|---|---|---|---|---|---|---|
| Condiciones de rollback | Dirección + Tech Lead | Umbral crítico superado | Aplicar rollback si: error proveedor `>= 10%/h`, quejas `> 5/día`, incidente severo de datos/compliance | Acta de decisión de rollback | OK si decisión trazable y justificada; NOK si rollback sin criterio | `Pendiente` |  |  |  |
| Componentes a pausar | Ops + Backend | Contención inmediata de envíos | Pausar campañas activas, detener dispatch n8n, bloquear triggers manuales | Confirmación de campañas `paused` + workflows desactivados | OK si no salen nuevos envíos; NOK si continúa tráfico saliente | `Pendiente` |  |  |  |
| Comunicación interna | Dirección Comercial + CS | Alineación de equipos | Notificar pausa a ventas, CS, operaciones y dirección | Mensaje/canal interno registrado | OK si todos los dueños quedan notificados; NOK si hay equipos sin aviso | `Pendiente` |  |  |  |
| Evidencia de contención | Tech Lead + Ops | Prueba de rollback efectivo | Validar 30-60 min sin nuevos envíos y sin jobs críticos en curso | Snapshot métricas + logs + estado campañas | OK si contención efectiva; NOK si persiste actividad no deseada | `Pendiente` |  |  |  |

---

Complemento recomendado: [GO-LIVE-EVIDENCE.md](/Applications/MAMP/htdocs/fractal_ia/docs/GO-LIVE-EVIDENCE.md)
