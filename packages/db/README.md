# @meridian/db

Database structure for Meridian Demo Bank (Supabase, Postgres). Structure only: these migrations
insert no customer data.

| Schema | Owner (apps/core module) | Tables |
| --- | --- | --- |
| `identity` | identity | customer_auth, sessions, otp_challenges |
| `core` | core banking | customers, accounts, cards, loans, transactions, ledger_entries, beneficiaries, service_requests |
| `channel` | gateway | audit_log, notifications, preferences |
| `meta` | migrate script | schema_migrations |

Rules built into the database:

- Money is in paise (`bigint`). Every transaction's ledger entries must balance (debits = credits),
  checked when the database transaction commits.
- Demo formats are enforced: customer IDs `MD` + 7 digits, accounts `DEMO-` + 10 digits, IFSC
  `DEMO` + 7 digits, emails only `@example.com`, cards store the last 4 digits only.
- Passwords are stored only as Argon2 hashes, refresh tokens only as hashes, IPs only as hashes.
- Row level security is on for every table, and the `anon` and `authenticated` roles have no access.
  These schemas are not exposed through Supabase's API: only the backend (service role) uses them.

## Apply to Supabase

1. Supabase project on the free plan. Meridian's is in Singapore (ap-southeast-1).
2. Top bar → **Connect** → Connection string → Method: **Session pooler**. Copy it.
3. `cp .env.example .env.local` and put the string (with your database password) in `.env.local`.
   It is gitignored. Do not paste it anywhere else.
4. From the repo root:

```sh
npm run migrate -w @meridian/db          # applies pending migrations
npm run migrate:status -w @meridian/db   # shows applied / pending
```

Needs `psql` (`brew install postgresql@17`). Running it again is safe: applied files are skipped.

## Adding a change

Never edit an applied file. Add the next one, e.g. `migrations/0002_add_x.sql`. Each file runs in a
single transaction, so a failing file changes nothing.
