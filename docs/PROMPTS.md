# Prompt Registry

Tabla: `prompts`

Campos:
- `name`
- `version`
- `channel`
- `targetRole`
- `objective`
- `text`
- `status`

Prompts iniciales cargados por seed:
- prompt_enriquecimiento
- prompt_segmentacion
- prompt_scoring
- prompt_personalizacion
- prompt_analisis_respuesta
- prompt_intencion
- prompt_objeciones
- prompt_next_best_action
- prompt_handoff_humano
- prompt_reactivacion

Gestión vía endpoint: `GET/POST /api/v1/prompts`.
