import { z } from "zod";

/** Demo constants: shown on the site, the same for every customer. Never a real secret. */
export const DEMO_PASSWORD = "Demo@1234";
export const DEMO_OTP = "123456";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  GATEWAY_SECRET: z.string().min(32, "GATEWAY_SECRET must be at least 32 characters"),
  ACCESS_TOKEN_SECRET: z.string().min(32, "ACCESS_TOKEN_SECRET must be at least 32 characters"),
  CONTEXT_PRIVATE_KEY: z.string().min(1, "run `npm run keys -w @meridian/core` to create one"),
  CONTEXT_KEY_ID: z.string().min(1).default("meridian-ctx-1"),
  // Key for the context token's uid (a keyed hash of the customer ID, never the ID itself). Set it once per
  // environment and never change it: a new key gives every customer a new uid. Empty: no uid is sent.
  CONTEXT_UID_SECRET: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().min(32, "CONTEXT_UID_SECRET must be at least 32 characters").optional(),
  ),
  COOKIE_SECURE: z.enum(["true", "false"]).default("true"),
  // Parent domain for the login cookies, e.g. pretasystems.com, so every *.pretasystems.com site sees the
  // login. Empty: cookies stay on the host that set them. A *.vercel.app login cannot set it (the browser refuses).
  COOKIE_DOMAIN: z.preprocess(
    (v) => (typeof v === "string" ? v.trim().replace(/^\./, "").toLowerCase() || undefined : v),
    z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "COOKIE_DOMAIN is a bare domain such as pretasystems.com (no https://, no path)").optional(),
  ),
  PORT: z.coerce.number().int().default(4000),
  // Connections per instance. Serverless runs many instances: keep this at 1–2 there, with
  // Supabase's transaction pooler (port 6543). A long-running server can use 5.
  PG_POOL_MAX: z.coerce.number().int().min(1).max(20).default(5),
  // Offer content comes from the CMS (public, read-only). Same project as the website.
  SANITY_PROJECT_ID: z.string().default("wbg4p1cq"),
  SANITY_DATASET: z.string().default("production"),
  SANITY_API_HOST: z.url().optional(),
  // Demo only: connected-tool segment claims for named test customers, so Preta's CRM/CDP/analytics personas can be
  // tested end to end. JSON keyed by uid: {"<uid>": {"zoho_lead_status": "Contacted", "posthog_cohort_859947": true}}.
  // Empty: nothing is added. See PRETA_TEST_CLAIMS in docs/ATTRIBUTE_CONTRACT.md.
  PRETA_TEST_CLAIMS: z.string().optional(),
});

/** A tool's segment claim name as Preta's connectors build it; nothing else may be added by PRETA_TEST_CLAIMS. */
export const TEST_CLAIM_NAME_RE = /^(hubspot|zoho|sf|salesforce|posthog_cohort|ga4_audience)_[a-z0-9_]{1,90}$/;
const TEST_CLAIM_VALUE_RE = /^[A-Za-z0-9 _.:;()&/,-]{1,100}$/;
const UID_RE = /^[0-9a-f]{32}$/;

/**
 * PRETA_TEST_CLAIMS → uid → claims. Throws on a broken value, so a typo is seen at start-up, not as a silent miss.
 * Names must be tool segment claims (TEST_CLAIM_NAME_RE); values short text or true/false: never an identifier.
 */
export function readTestClaims(raw: string | undefined): Map<string, Record<string, string | boolean>> {
  const out = new Map<string, Record<string, string | boolean>>();
  const v = (raw ?? "").trim().replace(/^'|'$/g, "");
  if (!v) return out;
  let parsed: unknown;
  try { parsed = JSON.parse(v); } catch { throw new Error("PRETA_TEST_CLAIMS is not valid JSON."); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("PRETA_TEST_CLAIMS must be a JSON object keyed by uid.");
  for (const [uid, claims] of Object.entries(parsed as Record<string, unknown>)) {
    if (!UID_RE.test(uid)) throw new Error("PRETA_TEST_CLAIMS: each key must be a 32-character uid.");
    if (!claims || typeof claims !== "object" || Array.isArray(claims)) throw new Error("PRETA_TEST_CLAIMS: each uid needs an object of claims.");
    const clean: Record<string, string | boolean> = {};
    for (const [name, value] of Object.entries(claims as Record<string, unknown>)) {
      if (!TEST_CLAIM_NAME_RE.test(name)) throw new Error(`PRETA_TEST_CLAIMS: "${name}" is not a tool segment claim name.`);
      if (typeof value === "boolean" || (typeof value === "string" && TEST_CLAIM_VALUE_RE.test(value))) clean[name] = value;
      else throw new Error(`PRETA_TEST_CLAIMS: the value of "${name}" must be true, false or short text.`);
    }
    out.set(uid, clean);
  }
  return out;
}

export class Config {
  readonly databaseUrl: string;
  readonly gatewaySecret: string;
  readonly accessTokenSecret: Uint8Array;
  /** PKCS#8 PEM. Stored base64-encoded in the environment so it fits on one line. */
  readonly contextPrivateKeyPem: string;
  readonly contextKeyId: string;
  /** CONTEXT_UID_SECRET, or undefined: then the context token carries no uid. */
  readonly contextUidSecret: string | undefined;
  readonly cookieSecure: boolean;
  /** COOKIE_DOMAIN, or undefined for host-only cookies. */
  readonly cookieDomain: string | undefined;
  readonly port: number;
  readonly poolMax: number;
  /** GROQ query endpoint for the offer catalogue. */
  readonly sanityQueryUrl: string;
  /** PRETA_TEST_CLAIMS, parsed: uid → tool segment claims (demo testing only). Empty map when unset. */
  readonly testClaims: Map<string, Record<string, string | boolean>>;

  constructor(env: Record<string, string | undefined>) {
    const parsed = schema.safeParse(env);
    if (!parsed.success) {
      const lines = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n");
      throw new Error(`Invalid environment for @meridian/core:\n${lines}`);
    }
    const e = parsed.data;
    this.databaseUrl = e.DATABASE_URL;
    this.gatewaySecret = e.GATEWAY_SECRET;
    this.accessTokenSecret = new TextEncoder().encode(e.ACCESS_TOKEN_SECRET);
    this.contextPrivateKeyPem = readPrivateKey(e.CONTEXT_PRIVATE_KEY);
    this.contextKeyId = e.CONTEXT_KEY_ID;
    this.contextUidSecret = e.CONTEXT_UID_SECRET;
    this.cookieSecure = e.COOKIE_SECURE === "true";
    this.cookieDomain = e.COOKIE_DOMAIN;
    this.port = e.PORT;
    this.poolMax = e.PG_POOL_MAX;
    const host = e.SANITY_API_HOST ?? `https://${e.SANITY_PROJECT_ID}.apicdn.sanity.io`;
    this.sanityQueryUrl = `${host}/v2026-12-01/data/query/${e.SANITY_DATASET}`;
    this.testClaims = readTestClaims(e.PRETA_TEST_CLAIMS);
  }
}

/** What the cookie helpers need (identity/cookies.ts). */
export const cookieSettings = (c: Config) => ({ secure: c.cookieSecure, domain: c.cookieDomain });

/**
 * Accepts the key as base64 (one line, as `npm run keys` writes it) or as PEM. Forgives what pasting into a
 * hosting dashboard tends to add: surrounding quotes, spaces and line breaks. Says plainly when it is broken.
 */
export function readPrivateKey(raw: string): string {
  const v = raw.trim().replace(/^["']|["']$/g, "").replace(/\\n/g, "\n");
  const pem = v.includes("BEGIN") ? v : Buffer.from(v.replace(/\s+/g, ""), "base64").toString("utf8");
  if (!/-----BEGIN PRIVATE KEY-----[\s\S]+-----END PRIVATE KEY-----/.test(pem)) {
    throw new Error(
      `CONTEXT_PRIVATE_KEY is incomplete or not a PKCS#8 key (got ${v.length} characters). ` +
        "Copy the whole value from apps/core/.env.local: one line, about 2,200 characters, starting with LS0t.",
    );
  }
  return pem;
}
