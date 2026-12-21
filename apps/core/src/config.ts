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
});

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
