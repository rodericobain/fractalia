# UI Mapping (Lovable -> Frontend Real)

Referencia obligatoria:
- Proyecto Lovable: `ed9f47e2-89b5-4729-82a2-c650ef13836e`
- URL proyecto: `https://lovable.dev/projects/ed9f47e2-89b5-4729-82a2-c650ef13836e`
- Captura usada en esta pasada: [docs/assets/ui/lovable-dashboard-reference.png](/Applications/MAMP/htdocs/fractal_ia/docs/assets/ui/lovable-dashboard-reference.png)

## Criterios de mapping usados
- Estructura general: sidebar fija + topbar + encabezado de vista + área de contenido.
- Jerarquía visual: título de vista, subtítulo operativo, KPIs y bloques secundarios.
- Componentes UX: cards, tablas, badges, tabs, timelines, inbox conversacional, filtros.
- Consistencia SaaS admin: spacing, tipografía, contrastes y estados visuales.

## Correspondencia por vista
- Dashboard -> Dashboard real:
  - `KPI cards`, embudo, estado de subagentes, rendimiento por canal, distribución por región y actividad reciente.
  - Ajuste aplicado: visual más cercano a Lovable (densidad, barras, badges, jerarquía).
- Leads -> Leads real:
  - filtro + importación + alta + tabla operativa + link a trazabilidad.
  - Ajuste aplicado: tabla encapsulada en card, consistencia de spacing y badges.
- Organizations -> Organizations real:
  - alta, búsqueda y tabla de colegios.
  - Ajuste aplicado: layout en bloques paralelos (alta/filtro) y tabla consistente.
- Campaigns -> Campaigns real:
  - resumen + lista de campañas + pasos por secuencia.
  - Ajuste aplicado: tabs por estado, búsqueda y timeline refinado.
- Templates -> Templates real:
  - filtros por canal + lista de plantillas versionadas.
  - Ajuste aplicado: consistencia de filtros/resumen y estado vacío filtrado.
- Conversations -> Conversations real:
  - inbox dual (lista + detalle), tabs por estado, timeline de mensajes.
  - Ajuste aplicado: métricas de bandeja, estados y burbujas con metadatos.
- Meetings -> Meetings real:
  - filtro por estado, resumen operativo y lista de reuniones.
  - Ajuste aplicado: botón de refresco y estado vacío por filtro.
- Human Review -> Human Review real:
  - cola de tareas + acciones rápidas (asignar/aprobar/rechazar).
  - Ajuste aplicado: jerarquía y refresh operativo.
- Knowledge Base -> Knowledge Base real:
  - alta de documento + listado + resumen.
  - Ajuste aplicado: consistencia visual y refresh.
- Observability -> Observability real:
  - overview + búsqueda de trazas + audit trail.
  - Ajuste aplicado: controles de actualización y layout uniforme.
- Settings -> Settings real:
  - providers + readiness + límites.
  - Ajuste aplicado: tablas en card, badges y lectura más clara.

## Diferencias pendientes (explícitas)
- No se replicaron componentes gráficos propietarios exactos de Lovable (iconografía y render chart exacto), pero se implementaron equivalentes operativos conectados a datos reales.
- La revisión profunda de todas las rutas dentro de Lovable está limitada por acceso protegido del preview; la alineación se hizo con la captura disponible y patrones visuales consistentes del mismo proyecto.
