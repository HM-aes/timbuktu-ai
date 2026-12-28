#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PGPORT:-5433}"
DB_NAME="${PGDATABASE:-intel}"

# Prefer a data dir in this repo; fall back to the older intel-dashboard clone.
if [[ -d "$ROOT/.pgdata" ]]; then
  DATA="$ROOT/.pgdata"
elif [[ -d "$ROOT/../intel-dashboard/.pgdata" ]]; then
  DATA="$ROOT/../intel-dashboard/.pgdata"
else
  DATA="$ROOT/.pgdata"
  echo "→ No .pgdata found; initializing at $DATA"
  initdb -D "$DATA" -U "${PGUSER:-$USER}" --auth=trust --encoding=UTF8 --locale=C
fi

if ! pg_isready -h 127.0.0.1 -p "$PORT" >/dev/null 2>&1; then
  echo "→ Starting Postgres on 127.0.0.1:$PORT"
  pg_ctl -D "$DATA" -l "$DATA/server.log" -o "-p $PORT -k $DATA" start
  for _ in $(seq 1 15); do
    pg_isready -h 127.0.0.1 -p "$PORT" >/dev/null 2>&1 && break
    sleep 0.3
  done
fi

pg_isready -h 127.0.0.1 -p "$PORT"
HOST_OPTS=(-h 127.0.0.1 -p "$PORT")

if ! psql "${HOST_OPTS[@]}" -d postgres -tc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" | grep -q 1; then
  echo "→ Creating database $DB_NAME"
  createdb "${HOST_OPTS[@]}" "$DB_NAME"
fi

echo ""
echo "Postgres is up. Add to .env.local:"
echo "DATABASE_URL=postgresql://${PGUSER:-$USER}@127.0.0.1:${PORT}/${DB_NAME}"
echo ""
echo "Then: npm run db:migrate"