# Preta on Meridian: what we decided, and what we will need later

**For Jiwans, from Yash (9 Dec 2026).**

**No action needed now. Keep building the website and the backend as you are.** Once the site, core and
onboarding are working end to end, we will go through this list together and add the Preta parts.
Until then this file is only so you know where we are heading. Nothing below should change what
you are building today.

## Why Meridian matters for Preta

Preta is being built to sit above the tools that change a bank's website: the CMS, the bank's own
offer engine, marketing and testing tools. It decides which of them may change each part of the
page, keeps regulated parts untouched, stops stale content, and records every decision.

We need to prove this on sites that work the way real banks work, so we will use two stacks for
the same bank:

| Stack | Copies | How Preta connects |
| --- | --- | --- |
| **Meridian** (Next.js + Sanity + core) | A bank on a modern, headless stack | Preta SDK / `PretaGate` in the Next app, and later an edge worker in front of the site |
| **aem-lab** (Apache Sling + Varnish, on Yash's machine) | A bank on Adobe Experience Manager (most large Indian banks) | Edge worker at the CDN, in front of cached HTML |

Both will use **Meridian's backend and context token**, so the same customers and personas work on
both.

## Decisions so far

### Hosting and domains

- Everything on **Vercel** (web and core), with DNS on Cloudflare.
- Free option chosen: one level of subdomain under `pretasystems.com`, so Cloudflare's free
  certificate covers it and the Cloudflare proxy can be switched on later:

```
meridian.pretasystems.com       Meridian web (Vercel). Core stays behind its /api proxy.
meridian-aem.pretasystems.com   aem-lab (Cloudflare Tunnel)
core                            its own *.vercel.app URL, reachable only with the gateway secret
```

- Why not plain `*.vercel.app` for everything: `vercel.app` is on the Public Suffix List, so browsers
  will not share a cookie between two `*.vercel.app` sites. The same applies to `onrender.com`.
- Your `/api/[...path]` proxy already makes the session cookies first-party on the website. With it,
  core does not need a public subdomain.

### Cookies

- `meridian_at` and `meridian_rt`: keep them exactly as they are (host-only, httpOnly).
- `meridian_ctx`: needs to reach `meridian-aem.pretasystems.com` too, so it will need
  `Domain=pretasystems.com`, set from an env variable (for example `CONTEXT_COOKIE_DOMAIN`), and
  empty in local development. It carries no identifiers, which is why sharing it is acceptable
  while we are only developing.

### Context token

- Your design (RS256, own key pair, JWKS published, attributes under `attrs`, issuer
  `meridian-identity`, audience `personalisation`) is the way real banks do it. Keep it.
- The gap is on Preta's side. Today Preta takes a public key pasted once at onboarding and reads
  attributes from the token root. We will add support for a **JWKS URL** (key rotation by `kid`)
  and for reading attributes from `attrs`. No change is needed in Meridian for this.

## What we will ask for later (after your setup is done)

1. **Slot ids.** A `slotId` field on each Sanity section, rendered as `data-preta-slot="<slotId>"`
   on the section's outer element (for example `home-hero`, `home-offers`, `home-rate-strip`).
   Ids must stay the same when editors reorder sections.
2. **Protected zones.** `data-preta-protected="true"` on interest-rate tables, the rate strip,
   disclosures, legal pages and the apply / open-account flows. Nothing may cover or change these.
3. **Cookie domain setting** for `meridian_ctx`, as above.
4. **Test personas.** A few seeded customers that cover the cases we test: salaried with a home
   loan, NRI, a loan overdue (`suppress_credit_offers`), no personalisation consent, no marketing
   consent, a new customer.
5. **Demo banner back on every page.** The README rule says so, and the site will be public. The
   brand is fictional, but the banner keeps anyone from taking it for a real bank.

## Notes for when core goes on Vercel

These are not Preta requests, just things we noticed:

- On Vercel, core runs as a serverless function. The database should use Supabase's
  **transaction pooler** (port 6543), not the session pooler the db README describes. Otherwise
  connections can run out.
- `@nestjs/throttler` keeps counts in memory, which is per instance on Vercel. The login rate limit
  needs a shared store (for example a table in Postgres) to hold.

## What we will test on Meridian

- **Your offer engine and Preta together.** `offers/rules.ts` is the bank's own next-best-action
  engine. Preta must respect its decisions: no credit offer anywhere on the page when
  `suppress_credit_offers` is set, and no repeat of an offer the customer dismissed.
- **Stale content**, in three places:
  - Sanity CDN, then the webhook, then the Next cache. The web fetch uses `useCdn: true`, so a
    revalidation can still pick up old content for a short time.
  - The offer catalogue that core reads from `apicdn.sanity.io`.
  - Attributes in a context token that lives for 15 minutes.
- **Kill and freshness at the edge.** With the Cloudflare proxy on for `meridian.pretasystems.com`,
  an edge worker should switch a slot off without a flash of old content, and we will measure how
  long that takes.
- **Same scenarios on aem-lab**, to compare the headless path with the AEM path.

## Open questions for when we sit together

- Does anything else on the site already use a `data-preta-*` attribute or a cookie named
  `preta_*`? (It should not, but worth checking.)
- Which sections, if any, should be server-only and never changed by any tool, besides the
  protected zones above?
- Should Preta see offer responses (clicked, dismissed, applied), so that its own banners follow the
  same "dismissed for 30 days" rule?
