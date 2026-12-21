# Meridian NetBanking (apps/netbanking)

The logged-in side of Meridian Demo Bank: Angular 21, standalone components and signals, Tailwind 4 with the
website's colours. Like most banks, it is a separate app from the public website, which only links to `/login`.

| Page | What it does | Core endpoints |
| --- | --- | --- |
| `/login` | Customer ID + password, then OTP. Tabs for card, business and corporate (`?t=card`) say "coming soon". | `auth/demo`, `auth/login`, `auth/otp` |
| `/dashboard` | Greeting, previous login, re-KYC reminder, accounts, deposits, cards, offers | `me`, `accounts`, `cards`, `offers` |
| `/accounts/:accountNo` | Statement, 20 at a time, "Show older transactions" | `accounts/:no/transactions?before=` |
| `/transfer` | Send money with OTP; add a payee with OTP; new payee limit ₹10,000 for 30 minutes | `beneficiaries`, `otp`, `transfers` |
| `/cards` | Cards, limit and amount due, where each card works | `cards` |
| `/profile` | Masked details; consent switches (personalisation, marketing, analytics, partners) | `me`, `me/consents` |

## Session

- Cookies come from core (`meridian_at` 15 minutes, `meridian_rt` refresh, `meridian_ctx` for personalisation).
  The page never sees the first two.
- A call that gets 401 renews once through `auth/refresh` and is repeated; if that fails, the customer goes to
  `/login?reason=expired`.
- After 4 minutes without activity a warning counts down 60 seconds, then logs out (`/login?reason=timeout`).
  While the customer is active, the session is renewed every 12 minutes.
- Changing personalisation consent re-issues `meridian_ctx` at once.

## Run

```bash
npm run dev:core          # core on port 4000 (reads apps/core/.env.local)
npm run dev:netbanking    # http://localhost:4200
```

`proxy.conf.mjs` sends `/api` to core and adds the gateway secret from `apps/core/.env.local`. To use another
core (for example a test one on port 4100): `CORE_URL=http://127.0.0.1:4100 CORE_GATEWAY_SECRET=... npm run dev`.

The website redirects `/login` to `NETBANKING_URL` (default `http://localhost:4200`), keeping `?t=`.

## Deploy (Vercel)

A separate Vercel project with root directory `apps/netbanking`. `vercel.json` serves the built app, sends
every other path to `index.html`, and sends `/api/*` to `api/proxy.mjs`, which forwards to core with the
secret. Set `CORE_URL` and `CORE_GATEWAY_SECRET` in the project's environment. Then set `NETBANKING_URL` on
the website project, and `PUBLIC_SITE` in `src/app/core/env.ts` once the domain is decided.
