# @meridian/core

The bank's backend (NestJS 12). The website and net banking never talk to the database; only core does.

```
browser ──▶ website /api/* (apps/web, adds the gateway secret) ──▶ core /api/* ──▶ Supabase Postgres
```

| Module | Does | Endpoints (all under `/api`) |
| --- | --- | --- |
| gateway | Refuses requests without the gateway secret, request IDs, rate limit (120 a minute), audit log | – |
| onboarding | Online account opening: mobile + OTP, details, KYC (demo), consent, initial deposit, submit | `POST onboarding/applications`, `POST …/:id/verify-mobile`, `PUT …/:id/details`, `PUT …/:id/kyc`, `PUT …/:id/consents`, `PUT …/:id/funding`, `POST …/:id/submit`, `GET …/:id` |
| identity | Customer ID + password, then OTP. 3 wrong passwords lock for 30 minutes. Sessions with rotating refresh tokens; reuse of an old one ends every session | `GET auth/demo`, `POST auth/login`, `POST auth/otp`, `POST auth/refresh`, `POST auth/logout`, `GET auth/session` |
| context | Personalisation context token from the attribute contract view (`docs/ATTRIBUTE_CONTRACT.md`) | `GET context`, `GET context/jwks.json` |
| banking | Profile, accounts, statement, cards, payees (30-minute cooling), transfers with OTP and double entry | `GET me`, `GET accounts`, `GET accounts/:no/transactions`, `GET cards`, `POST otp`, `GET/POST beneficiaries`, `POST transfers` |
| offers | Decides which offers a customer sees, like Adobe Target or Pega next-best-action. Content from Sanity (public CDN, cached 5 minutes); rules in `src/offers/rules.ts`. Eligibility always applies (live dates, card held, no credit offers while a loan is overdue, dismissed in the last 30 days); scoring from the attribute contract only with personalisation consent. Shown, clicked, dismissed and applied go to `crm.campaign_responses` | `GET offers?limit=3`, `POST offers/:slug/response` |
| health | Database check, open without the secret | `GET health` |

Cookies (set on the website's domain through the proxy):

| Cookie | What | Lifetime | Readable by page scripts |
| --- | --- | --- | --- |
| `meridian_at` | Access token (JWT, HS256) | 15 minutes | No |
| `meridian_rt` | Refresh token (opaque, stored hashed, sent only to `/api/auth`) | Session, 12 hours at most | No |
| `meridian_ctx` | Context token (JWT, RS256, attributes only, no customer ID) | 15 minutes | Yes |

Demo rules: every customer's password is `Demo@1234` and every OTP is `123456`; nothing is sent by SMS or
email. Identity numbers are never asked for; the demo KYC invents a masked PAN.

## Run locally

```sh
cp apps/core/.env.example apps/core/.env.local   # put the Supabase string in DATABASE_URL
npm run keys -w @meridian/core                   # adds the secrets; prints none of them
npm run migrate -w @meridian/db                  # applies 0003 if not yet applied
npm run build -w @meridian/core && npm run start -w @meridian/core
```

Then set `CORE_URL` and `CORE_GATEWAY_SECRET` (the same value as `GATEWAY_SECRET`) in `apps/web/.env.local`.

## Tests

End-to-end tests run the whole journey (open account, log in, statement, context token, payee, transfer,
offers, refresh-token theft, lockout, logout) with a stand-in for Sanity, against a throwaway local Postgres, never Supabase:

```sh
TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:54329/postgres npm test -w @meridian/core
```

## Deploy on Vercel (free plan)

`api/index.js` is the serverless entry: Vercel runs `npm run build`, then sends every request to the
Nest app, built once per warm instance. `vercel.json` sets the region to Singapore (`sin1`), next to
the database. Checked locally by calling the handler the way Vercel does; not yet deployed.

1. New Vercel project from the repo, **Root Directory `apps/core`**, framework "Other".
2. Environment variables: everything in `.env.local`, plus `PG_POOL_MAX=1` and `COOKIE_SECURE=true`.
   For `DATABASE_URL` use Supabase's **transaction pooler** (port 6543): many short-lived instances.
3. Turn on Deployment Protection, then in the website project set `CORE_URL` to the core URL and
   `CORE_GATEWAY_SECRET` to the same `GATEWAY_SECRET`.
