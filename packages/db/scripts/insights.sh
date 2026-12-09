#!/usr/bin/env bash
# Runs the nightly insights batch now (the same function pg_cron runs at 02:00 IST).
# Optional: a customer ID to recompute only that customer.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${DATABASE_URL:-}" ] && [ -f .env.local ]; then
  DATABASE_URL="$(grep -E '^DATABASE_URL=' .env.local | head -1 | cut -d= -f2-)"
fi
[ -n "${DATABASE_URL:-}" ] || { echo "DATABASE_URL is not set. See README." >&2; exit 1; }
customer="${1:-}"
if [ -n "$customer" ] && ! [[ "$customer" =~ ^MD[0-9]{7}$ ]]; then echo "Customer ID looks like MD1234567" >&2; exit 1; fi
arg=$([ -n "$customer" ] && echo "'$customer'" || echo "null")
rows="$(psql "$DATABASE_URL" -X -At -v ON_ERROR_STOP=1 -c "select crm.compute_insights($arg)")"
echo "insights written for $rows customer(s)"
psql "$DATABASE_URL" -X -At -F ' | ' -c "select 'last runs:', run_id, status, rows_written, to_char(started_at at time zone 'Asia/Kolkata', 'DD Mon HH24:MI') from crm.batch_runs order by run_id desc limit 3"
