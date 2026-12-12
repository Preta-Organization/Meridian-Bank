# Deploying Meridian Demo Bank

Three Vercel projects from this one repository, all on the free (Hobby) plan:

| Vercel project | Root directory | What it is |
| --- | --- | --- |
| `meridian-core` | `apps/core` | NestJS backend. The only part that talks to Supabase. |
| `meridian-netbanking` | `apps/netbanking` | Angular net banking (login and everything after it). |
| `meridian-web` | `apps/web` | Next.js public website, content from Sanity. |

```
Website ──/api──┐
                ├──► Core ──► Supabase (Singapore)
NetBanking ─/api┘
Sanity ──► website content only
```

**Deploy in this order: core, then NetBanking, then the website.** Each one needs the address of the one before.

> Supabase is shared. Local development and the deployed apps use the same database, so every account opened
> online is a real row in Supabase.

---

## 0. Before you start

1. Push the latest code. Vercel builds from GitHub.
2. In Supabase, go to **Connect → Transaction pooler** and copy that connection string (port **6543**).
   Do not use the session pooler (port 5432) on Vercel: every function instance opens its own connection
   and the free connection limit fills up quickly.
3. Have these files open. Copy values from them into Vercel. Never paste them in chat, GitHub or screenshots:
   - `apps/core/.env.local`
   - `apps/web/.env.local`

---

## 1. Core

Vercel → **Add New → Project** → import `Preta-Organization/Meridian-Bank`.

| Setting | Value |
| --- | --- |
| Project name | `meridian-core` |
| Root Directory | `apps/core` |
| Framework Preset | Other |
| Build and output | Leave as is. `apps/core/vercel.json` sets them (region `sin1`). |
| Node.js version (Settings → General) | 24.x |

Environment variables:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | The **transaction pooler** string (port 6543), not the one in `.env.local` |
| `PG_POOL_MAX` | `1` |
| `COOKIE_SECURE` | `true` |
| `COOKIE_DOMAIN` | `pretasystems.com`, so the website, NetBanking and the AEM site all see the login. Login must then happen on a `*.pretasystems.com` address: a browser on `*.vercel.app` refuses these cookies. |
| `GATEWAY_SECRET` | from `apps/core/.env.local` |
| `ACCESS_TOKEN_SECRET` | from `apps/core/.env.local` |
| `CONTEXT_PRIVATE_KEY` | from `apps/core/.env.local` (one long base64 line, copy all of it) |
| `CONTEXT_KEY_ID` | from `apps/core/.env.local` |
| `CONTEXT_UID_SECRET` | Random, 32+ characters (for example `openssl rand -base64 32`). Key for the context token's `uid`. Set once and never change it: a new key makes every customer a new visitor. Left out, the token has no `uid`. |

Leave out `PORT`. Vercel sets it.

**Check:**
- `https://<core>.vercel.app/api/health` returns `{"status":"ok","db":"up"}`.
- `https://<core>.vercel.app/api/me` returns **403**. That is the gateway lock working: core refuses
  anything that does not come through a Meridian channel.

---

## 2. NetBanking

New project, same repository.

| Setting | Value |
| --- | --- |
| Project name | `meridian-netbanking` |
| Root Directory | `apps/netbanking` |
| Framework Preset | Other. `apps/netbanking/vercel.json` sets the build, output, `/api` proxy and page routing. |
| Node.js version | 24.x |

Environment variables:

| Name | Value |
| --- | --- |
| `CORE_URL` | Core's address, for example `https://meridian-core-xxx.vercel.app` (no trailing `/`) |
| `CORE_GATEWAY_SECRET` | Exactly the same value as core's `GATEWAY_SECRET` |

**Check:** `https://<netbanking>.vercel.app/api/auth/demo` returns JSON that mentions `Demo@1234`.
That proves NetBanking, its proxy (`api/proxy.mjs`) and core are connected.

---

## 3. Website

New project, same repository.

| Setting | Value |
| --- | --- |
| Project name | `meridian-web` |
| Root Directory | `apps/web` |
| Framework Preset | Next.js (detected) |
| Node.js version | 24.x |
| Function Region (Settings → Functions) | Singapore (`sin1`), next to Supabase |

Environment variables:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | from `apps/web/.env.local` |
| `NEXT_PUBLIC_SANITY_DATASET` | from `apps/web/.env.local` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | from `apps/web/.env.local` |
| `CORE_URL` | Core's address |
| `CORE_GATEWAY_SECRET` | Same gateway secret |
| `NETBANKING_URL` | NetBanking's address, for example `https://meridian-netbanking-xxx.vercel.app` |

Optional, only for Sanity preview and instant content refresh: `SANITY_API_READ_TOKEN`,
`SANITY_REVALIDATE_SECRET`.

**Check:**
1. The home page loads with content from Sanity.
2. **Login** in the header goes to the NetBanking login page.
3. **Open account** creates an account. Log in to NetBanking with the new customer ID
   (password `Demo@1234`, OTP `123456`).

---

## 4. Tell NetBanking where the website is

In `apps/netbanking/src/app/core/env.ts`, replace `'/'` with the website's address, for example
`'https://meridian-web-xxx.vercel.app'`. Push. Vercel redeploys NetBanking. Links such as
"Open a savings account" on the login page then go to the website.

---

## 5. Sanity

At sanity.io/manage → project → **API → CORS origins**, add:
- the website's Vercel address
- `http://localhost:3333`, for the Studio in development

---

## 6. Safety

- **Deployment Protection:** in each project, turn on Vercel Authentication under Settings → Deployment
  Protection. On the Hobby plan this may only cover preview addresses, leaving the production address
  public. Check what the settings page says. Every page already sends `noindex`, so search engines
  will not list it either way.
- Secrets live only in `.env.local` files (gitignored) and in Vercel's environment settings.
- The nightly insights job runs inside Supabase (pg_cron, 02:00 IST). It does not need Vercel.

---

## When something goes wrong

| Problem | Check |
| --- | --- |
| "Requests must come through a Meridian channel" | The gateway secret is not the same in all three projects |
| "Banking is not connected" or "NetBanking is not connected" | `CORE_URL` or the secret is missing in that project |
| Database errors in core's logs | `DATABASE_URL` is the port 6543 string, and `PG_POOL_MAX=1` |
| Login works, then you are logged straight out | `COOKIE_SECURE=true` in core, and core was redeployed after the change |
| An environment change has no effect | Vercel only applies it after **Redeploy** |
| Health shows `"db":"down"` | The Supabase project is paused (free projects pause after 7 days without use). Resume it in Supabase. |

---

## Free plan notes

- `*.vercel.app` addresses are not subdomains of one shared domain, so the login cookies cannot be shared
  there. The sites now run on `meridian.pretasystems.com` and `meridian-netbanking.pretasystems.com`, and
  core's `COOKIE_DOMAIN=pretasystems.com` shares the login across them.
- Hobby is for personal, non-commercial use.
