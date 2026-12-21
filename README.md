# Meridian Demo Bank

A fictional bank's website, built the way enterprise CMS teams build theirs: the website and the CMS are separate apps in one monorepo.

```
apps/web      Next.js site (deploys to Vercel)
apps/studio   Sanity Studio (deploys to Sanity hosting: meridian-demo-bank.sanity.studio)
packages/     shared code (later: generated Sanity types, UI kit)
```

Sanity project: `wbg4p1cq`, dataset `production`.

## Run locally

```bash
npm install
npm run dev:web      # http://localhost:3000
npm run dev:studio   # http://localhost:3333
```

Copy `apps/web/.env.example` to `apps/web/.env.local` and `apps/studio/.env.example` to `apps/studio/.env.local` first.
In Sanity → API → CORS origins, add `http://localhost:3333` and `http://localhost:3000` (allow credentials).

## Rules

- Demo only: `noindex`, and no real password, card or ID fields anywhere.
- Fictional brand: no logo, colour or design taken from a real bank.

Plan: `../docs/MERIDIAN_DEMO_BANK_PLAN.md`

Deploy: [docs/DEPLOY.md](docs/DEPLOY.md)
