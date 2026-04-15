# UI Review (Lovable vs Frontend Real)

Fecha de revisión: 2026-04-14
Referencia visual: `https://lovable.dev/projects/ed9f47e2-89b5-4729-82a2-c650ef13836e`
Evidencia de referencia disponible: [docs/assets/ui/lovable-dashboard-reference.png](/Applications/MAMP/htdocs/fractal_ia/docs/assets/ui/lovable-dashboard-reference.png)

## 1) Dashboard
Vista Lovable:
- Sidebar oscura compacta.
- Topbar delgada con buscador.
- Título de vista + subtítulo.
- 6 KPI cards, embudo grande, subagentes, canal, región, actividad.

Vista implementada:
- Mismo patrón general con componentes reales conectados a `/analytics/overview`.

Diferencias detectadas:
- Charting exacto de Lovable no disponible como componente propietario.

Ajustes aplicados:
- Rebalanceo de spacing/tipografía.
- KPI cards con ícono de contexto.
- Gráfico de canal en barras verticales.
- Donut de distribución por región.
- Jerarquía visual de paneles y badges afinada.

Pendiente:
- Matching pixel-perfect de iconografía propietaria.

## 2) Leads
Vista Lovable:
- Filtros operativos y tabla principal en card.

Vista implementada:
- Alta manual + importación + filtros + tabla real.

Diferencias detectadas:
- Estructura de formulario no idéntica al prototipo.

Ajustes aplicados:
- Tabla encapsulada en `table-shell`.
- Densidad visual consistente con cards/badges.

Pendiente:
- Ajuste fino de acciones rápidas por fila (si se requiere parity exacta).

## 3) Organizations
Vista Lovable:
- Paneles compactos para alta y búsqueda.

Vista implementada:
- Alta y filtro en layout paralelo con tabla operativa real.

Diferencias detectadas:
- Menor uso de iconografía en inputs.

Ajustes aplicados:
- Split visual alta/filtro.
- Tabla con estilo homogéneo y refresco operativo.

Pendiente:
- Iconografía contextual opcional.

## 4) Campaigns
Vista Lovable:
- Enfoque en estado, secuencia y acciones rápidas.

Vista implementada:
- Timeline de pasos y trazabilidad real por campaña.

Diferencias detectadas:
- Faltaba filtro explícito por estado en forma de tabs.

Ajustes aplicados:
- Tabs (todas/activas/pausadas/borrador).
- Búsqueda por nombre.
- Estado vacío por filtro.

Pendiente:
- Drawer lateral de detalle de campaña (si se pide parity total).

## 5) Templates
Vista Lovable:
- Filtro + listado versionado.

Vista implementada:
- Filtro por canal, búsqueda y estado de cada plantilla.

Diferencias detectadas:
- Visual de preview más sobrio.

Ajustes aplicados:
- Estado vacío filtrado.
- Spacing y badges estandarizados.

Pendiente:
- Preview enriquecida por canal (si se requiere).

## 6) Conversations
Vista Lovable:
- Inbox operacional con lista izquierda y detalle derecha.

Vista implementada:
- Misma estructura con datos reales, tabs y timeline de mensajes.

Diferencias detectadas:
- Menor densidad de metadatos en cabecera de hilo.

Ajustes aplicados:
- Resumen por estado.
- Empty state por filtro.
- Burbujas inbound/outbound con metadata compacta.

Pendiente:
- Panel lateral auxiliar (SLA/owner) si se requiere parity completa.

## 7) Meetings
Vista Lovable:
- Lista operativa con estado y contexto rápido.

Vista implementada:
- Filtro, resumen y tarjetas de reuniones reales.

Diferencias detectadas:
- No hay drawer de edición inline.

Ajustes aplicados:
- Refresh de vista.
- Estado vacío por filtro activo.

Pendiente:
- Drawer de reprogramación inline (si aplica).

## 8) Human Review
Vista Lovable:
- Cola de revisión con acciones claras.

Vista implementada:
- Flujo real de asignar/aprobar/rechazar por API.

Diferencias detectadas:
- Distribución de acciones más compacta en prototipo.

Ajustes aplicados:
- Jerarquía de estados y acciones refinada.
- Refresh explícito.

Pendiente:
- Compactación adicional de acciones por densidad.

## 9) Knowledge Base
Vista Lovable:
- Formulario + lista operacional de contenido.

Vista implementada:
- Alta de documentos y listado real con tags/status.

Diferencias detectadas:
- Sin navegación por categorías laterales.

Ajustes aplicados:
- Consistencia visual con resto del sistema.
- Refresh de datos.

Pendiente:
- Sidebar de categorías (si el flujo lo exige).

## 10) Observability
Vista Lovable:
- KPIs operativos + eventos recientes + navegación de incidentes.

Vista implementada:
- Overview + búsqueda de trazabilidad por lead/campaña + audit trail real.

Diferencias detectadas:
- Visual de timeline de incidentes menos gráfico.

Ajustes aplicados:
- Controles de actualización rápida.
- Estructura en paneles homogénea con badges/estados.

Pendiente:
- Componente visual tipo timeline avanzado (opcional).

## 11) Settings
Vista Lovable:
- Estado de integraciones y readiness claramente priorizado.

Vista implementada:
- Providers + readiness + límites operativos reales.

Diferencias detectadas:
- Antes faltaba jerarquía visual clara.

Ajustes aplicados:
- Tabla en card para providers y readiness.
- Badges consistentes.
- Header de límites operativos.

Pendiente:
- Acciones inline por integración (test connection, rotate secret), si se decide.

## Referencias de validación de rutas (frontend real)
- `/`
- `/leads`
- `/organizations`
- `/campaigns`
- `/templates`
- `/conversations`
- `/meetings`
- `/human-review`
- `/knowledge`
- `/observability`
- `/settings`

## Nota de evidencia visual
- El entorno permitió capturar y guardar referencia del dashboard Lovable.
- Para el resto de vistas, la comparación fue patrón-a-patrón usando la misma guía visual del proyecto y consistencia sistémica de layout/componentes.
