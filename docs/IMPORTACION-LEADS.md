# Importación de Leads (CSV/XLSX)

Endpoint:
- `POST /api/v1/leads/import`
- campo multipart: `file`

Formatos soportados:
- `.csv`
- `.xlsx` (primera hoja)

## 1) Campos obligatorios por fila
- `firstName` (o alias `nombre` / `nombres`)
- al menos uno entre:
  - `email` (o alias `correo` / `mail`)
  - `phone` (o alias `telefono` / `teléfono` / `celular` / `movil` / `móvil`)

Si falta `firstName` o no hay `email/phone`, la fila cae en `errors`.

## 2) Campos opcionales
- `lastName` (alias `apellido` / `apellidos`)
- `role` (alias `cargo`)
- `organization` (alias `organizacion` / `organización` / `colegio`)
- `source` (alias `fuente`)
- `preferredChannel` (alias `canal` / `canalPreferido`)

`preferredChannel`:
- `whatsapp` -> WhatsApp
- cualquier otro valor -> Email

## 3) Normalización aplicada por backend
- `email`: trim + lowercase.
- `phone`:
  - remueve caracteres no numéricos (excepto `+`).
  - si no parte con `+56` y tiene 9+ dígitos, normaliza a `+56` + últimos 9.
- organización:
  - si no existe, se crea automáticamente con estado comercial `new`.

## 4) Deduplicación
Clave de deduplicación por organización:
- email normalizado + organizationId, o
- phone normalizado + organizationId.

Resultado importación:
- `imported`: filas nuevas creadas.
- `deduplicated`: filas detectadas como duplicadas.
- `errors`: filas rechazadas con motivo.

## 5) Ejemplo de importación
Archivo ejemplo:
- [docs/examples/leads-import-template.csv](/Applications/MAMP/htdocs/fractal_ia/docs/examples/leads-import-template.csv)

Comando:
```bash
TOKEN=$(curl -s http://localhost:3001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@fractal.cl","password":"Fractal123!"}' | jq -r '.accessToken')

curl -s -X POST http://localhost:3001/api/v1/leads/import \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@docs/examples/leads-import-template.csv"
```

## 6) Errores comunes
- `Archivo no adjunto`:
  - faltó `-F "file=@..."`.
- `Formato no soportado. Usa CSV o XLSX`:
  - extensión distinta.
- `Lead requiere firstName`:
  - fila sin nombre.
- `Lead requiere email o teléfono válido`:
  - fila sin canal de contacto.

## 7) Recomendación operativa
- partir con lotes de 30-100 filas.
- revisar `errors` antes de siguiente lote.
- corregir formato/alias en origen y reimportar.
