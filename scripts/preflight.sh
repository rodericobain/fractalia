#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js no está instalado." >&2
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "[ERROR] npm no está instalado." >&2
  exit 1
fi

NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "[ERROR] Node.js >=20 requerido. Detectado: $(node -v)" >&2
  exit 1
fi

if [ ! -f .env ]; then
  cp .env.example .env
  echo "[INFO] .env creado desde .env.example"
fi

required_env_vars=(
  APP_PORT
  POSTGRES_HOST
  POSTGRES_PORT
  POSTGRES_DB
  POSTGRES_USER
  POSTGRES_PASSWORD
  REDIS_HOST
  REDIS_PORT
  JWT_SECRET
)

for var_name in "${required_env_vars[@]}"; do
  if [ -z "${!var_name:-}" ]; then
    echo "[WARN] Variable faltante en .env: ${var_name}"
  fi
done

if command -v docker >/dev/null 2>&1; then
  if docker info >/dev/null 2>&1; then
    echo "[OK] Docker daemon disponible"
  else
    echo "[WARN] Docker instalado, pero daemon no disponible"
  fi
else
  echo "[WARN] Docker no instalado"
fi

if command -v psql >/dev/null 2>&1; then
  echo "[OK] psql disponible"
  DB_HOST=${POSTGRES_HOST:-localhost}
  DB_PORT=${POSTGRES_PORT:-5432}
  DB_USER=${POSTGRES_USER:-fractal}
  DB_PASSWORD=${POSTGRES_PASSWORD:-fractal_password}

  if PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c '\q' >/dev/null 2>&1; then
    echo "[OK] Conexión a PostgreSQL con rol configurado (${DB_USER})"
  else
    cat <<'MSG'
[WARN] No fue posible autenticar contra PostgreSQL con el rol configurado.
       Si estás usando PostgreSQL local, crea rol/base:
         CREATE ROLE fractal WITH LOGIN PASSWORD 'fractal_password';
         ALTER ROLE fractal CREATEDB;
         CREATE DATABASE fractal_sales_ops OWNER fractal;
       O ejecuta:
         npm run db:setup:local
MSG
  fi
else
  echo "[WARN] psql no disponible (solo necesario si usarás PostgreSQL local)"
fi

if command -v docker >/dev/null 2>&1; then
  if docker compose config -q >/dev/null 2>&1; then
    echo "[OK] docker compose config válido"
  else
    echo "[WARN] docker compose config inválido o Docker no accesible"
  fi
fi

echo "[OK] Preflight terminado"
