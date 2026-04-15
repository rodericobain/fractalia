#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

USE_DOCKER=${USE_DOCKER:-1}
SKIP_INSTALL=${SKIP_INSTALL:-0}

bash ./scripts/preflight.sh

if [ "$SKIP_INSTALL" != "1" ]; then
  npm install
fi

npm run build

if [ "$USE_DOCKER" = "1" ]; then
  if docker info >/dev/null 2>&1; then
    docker compose up -d postgres redis qdrant n8n prometheus
  else
    echo "[WARN] Docker daemon no disponible. Continúo sin levantar infraestructura Docker."
    echo "       Puedes exportar USE_DOCKER=0 para ocultar este warning."
  fi
fi

set +e
npm run migrate
MIGRATION_EXIT=$?
set -e

if [ "$MIGRATION_EXIT" -ne 0 ]; then
  cat <<'MSG'
[WARN] Migraciones fallaron.
Si usas PostgreSQL local, crea rol/base:
  CREATE ROLE fractal WITH LOGIN PASSWORD 'fractal_password';
  ALTER ROLE fractal CREATEDB;
  CREATE DATABASE fractal_sales_ops OWNER fractal;
O ejecuta:
  npm run db:setup:local
Luego ejecuta: npm run migrate
MSG
else
  npm run seed
fi

cat <<'MSG'
[SIGUIENTE PASO]
Levanta los servicios de aplicación en terminales separadas:
  npm run dev --workspace @fractal/api
  npm run dev --workspace @fractal/worker
  npm run dev --workspace @fractal/web

Si usas Docker para infraestructura:
  docker compose up -d postgres redis qdrant n8n prometheus

O en una sola terminal:
  npm run dev
MSG
