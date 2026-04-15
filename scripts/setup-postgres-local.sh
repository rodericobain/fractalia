#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v psql >/dev/null 2>&1; then
  echo "[ERROR] psql no está instalado. Instala PostgreSQL client primero." >&2
  exit 1
fi

if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

DB_HOST=${POSTGRES_HOST:-localhost}
DB_PORT=${POSTGRES_PORT:-5432}
APP_DB=${POSTGRES_DB:-fractal_sales_ops}
APP_USER=${POSTGRES_USER:-fractal}
APP_PASSWORD=${POSTGRES_PASSWORD:-fractal_password}
SUPERUSER=${PG_SUPERUSER:-postgres}
SUPERDB=${PG_SUPERDB:-postgres}

if [ -n "${PG_SUPERPASSWORD:-}" ]; then
  export PGPASSWORD="$PG_SUPERPASSWORD"
fi

echo "[INFO] Configurando PostgreSQL local"
echo "       host=${DB_HOST} port=${DB_PORT} superuser=${SUPERUSER} db=${SUPERDB}"
echo "       app_user=${APP_USER} app_db=${APP_DB}"

psql -h "$DB_HOST" -p "$DB_PORT" -U "$SUPERUSER" -d "$SUPERDB" -v ON_ERROR_STOP=1 \
  -v app_user="$APP_USER" -v app_pass="$APP_PASSWORD" <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'app_user') THEN
    EXECUTE format('CREATE ROLE %I WITH LOGIN PASSWORD %L', :'app_user', :'app_pass');
  END IF;
END
$$;
SQL

psql -h "$DB_HOST" -p "$DB_PORT" -U "$SUPERUSER" -d "$SUPERDB" -v ON_ERROR_STOP=1 \
  -v app_user="$APP_USER" <<'SQL'
DO $$
BEGIN
  EXECUTE format('ALTER ROLE %I CREATEDB', :'app_user');
END
$$;
SQL

psql -h "$DB_HOST" -p "$DB_PORT" -U "$SUPERUSER" -d "$SUPERDB" -v ON_ERROR_STOP=1 \
  -v app_user="$APP_USER" -v app_db="$APP_DB" <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'app_db') THEN
    EXECUTE format('CREATE DATABASE %I OWNER %I', :'app_db', :'app_user');
  END IF;
END
$$;
SQL

echo "[OK] Rol y base listos: ${APP_USER} / ${APP_DB}"
echo "[SIGUIENTE] Ejecuta: npm run migrate && npm run seed"
