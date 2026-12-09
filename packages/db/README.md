# @meridian/db

Database structure for Meridian Demo Bank (Supabase, Postgres). Structure only: these migrations
insert no customer data.

| Schema | Owner (apps/core module) | Tables |
| --- | --- | --- |
| `identity` | identity | customer_auth, sessions, otp_challenges |
| `core` | core banking | customers (CIF), kyc, addresses, account_holders, nominees, accounts, cards, loans, transactions, ledger_entries, beneficiaries, vpas, mandates, billers, holdings, service_requests, gl_accounts (the bank's own ledger accounts) |
| `channel` | gateway | audit_log, notifications, preferences, enrolments, devices, consents, onboarding_applications; view `personalisation_profile` |
| `crm` | CRM / analytics | customer_insights, leads, campaign_responses, complaints |
| `meta` | migrate script | schema_migrations |

The customer record follows a real Indian bank's: CIF, KYC, addresses, nominees, payments set-up,
third-party holdings, channel enrolment, consent (DPDP Act 2023) and CRM features. The view
`channel.personalisation_profile` is the attribute contract: see
[docs/ATTRIBUTE_CONTRACT.md](../../docs/ATTRIBUTE_CONTRACT.md).

Rules built into the database:

- Money is in paise (`bigint`). Every transaction's ledger entries must balance (debits = credits),
  checked when the database transaction commits.
- Demo formats are enforced: customer IDs `MD` + 7 digits, accounts `DEMO-` + 10 digits, IFSC
  `DEMO` + 7 digits, emails only `@example.com`, cards store the last 4 digits only, PAN only
  masked (`XXXXX1234X`), Aadhaar only a vault reference and last 4, mobiles start with 0 (never real).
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

## Nightly insights batch

`crm.compute_insights()` (migration 0004) recomputes `crm.customer_insights` for every customer:
six propensity scores (plain rules, model `demo-rules-1`), churn risk, value band, bureau band,
salary day, top spend category, 30-day transaction band, UPI share and travel card spend. Each run is
logged in `crm.batch_runs`. On Supabase, pg_cron runs it at 02:00 IST. Run it now:

```sh
npm run insights -w @meridian/db              # everyone
npm run insights -w @meridian/db MD1234567    # one customer
```

Measured locally: 1 lakh customers with 10 lakh ledger lines take about 4 seconds.

## Size on the free plan (500 MB)

Measured locally: 1 lakh customers with a minimal profile and 5 transactions each already use
**391 MB** (ledger 160 MB, transactions 121 MB, insights 42 MB). A full profile from account opening
(KYC, addresses, card, UPI, consents, login) adds more. Plan the visitor simulation for fewer
customers, or keep only the last 30 days of transactions and audit log.
