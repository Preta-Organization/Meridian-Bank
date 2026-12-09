#!/usr/bin/env bash
# Applies migrations/*.sql in name order, each one once, each inside a single transaction.
# Applied versions are recorded in meta.schema_migrations. Needs psql (brew install postgresql@17).
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${DATABASE_URL:-}" ] && [ -f .env.local ]; then
  DATABASE_URL="$(grep -E '^DATABASE_URL=' .env.local | head -1 | cut -d= -f2-)"
fi
if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is not set. Copy .env.example to .env.local and fill it in." >&2
  exit 1
fi

PSQL=(psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1)
"${PSQL[@]}" -c "set client_min_messages = warning; create schema if not exists meta;
  create table if not exists meta.schema_migrations (version text primary key, applied_at timestamptz not null default now());
  revoke all on schema meta from public;" >/dev/null

applied="$("${PSQL[@]}" -At -c "select version from meta.schema_migrations")"

if [ "${1:-}" = "--status" ]; then
  for f in migrations/*.sql; do
    v="$(basename "$f" .sql)"
    if grep -qx "$v" <<<"$applied"; then echo "applied  $v"; else echo "pending  $v"; fi
  done
  exit 0
fi

count=0
for f in migrations/*.sql; do
  v="$(basename "$f" .sql)"
  grep -qx "$v" <<<"$applied" && continue
  echo "applying $v"
  "${PSQL[@]}" --single-transaction -f "$f" -c "insert into meta.schema_migrations (version) values ('$v')"
  count=$((count + 1))
done
echo "done: $count new migration(s)"
