/** Cookie domain (COOKIE_DOMAIN): what the login, context and logout responses really send. No database. */
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { describe, test } from "node:test";
import express from "express";
import { Config } from "../src/config.js";
import { clearSessionCookies, setContextCookie, setSessionCookies, type CookieSettings } from "../src/identity/cookies.js";

const session = { access: "a", refresh: "r", refreshExpiresAt: new Date(Date.now() + 86_400_000), context: "c" };

/** The Set-Cookie headers one helper writes. */
async function headersOf(write: (res: express.Response) => void): Promise<string[]> {
  const app = express();
  app.get("/", (_req, res) => { write(res); res.end(); });
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  try {
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
    return res.headers.getSetCookie();
  } finally {
    server.close();
  }
}

const named = (h: string[], name: string) => h.filter((c) => c.startsWith(`${name}=`));
const isClear = (c: string) => /Expires=Thu, 01 Jan 1970/.test(c);
const hasDomain = (c: string) => /;\s*Domain=pretasystems\.com/i.test(c);

const hostOnly: CookieSettings = { secure: true };
const shared: CookieSettings = { secure: true, domain: "pretasystems.com" };

describe("cookies without COOKIE_DOMAIN", () => {
  test("login sets three host-only cookies and clears nothing", async () => {
    const h = await headersOf((res) => setSessionCookies(res, session, hostOnly));
    assert.equal(h.length, 3);
    assert.ok(h.every((c) => !isClear(c) && !/Domain=/i.test(c)));
  });
});

describe("cookies with COOKIE_DOMAIN", () => {
  test("login clears the old host-only cookies first, then sets them on the domain", async () => {
    const h = await headersOf((res) => setSessionCookies(res, session, shared));
    for (const name of ["meridian_at", "meridian_rt", "meridian_ctx"]) {
      const [clear, set] = named(h, name);
      assert.ok(clear && isClear(clear) && !hasDomain(clear), `${name}: host-only clear first`);
      assert.ok(set && !isClear(set) && hasDomain(set), `${name}: then set on the domain`);
    }
    assert.match(named(h, "meridian_rt")[0]!, /Path=\/api\/auth/);
    assert.match(named(h, "meridian_ctx")[1]!, /SameSite=Lax/);
    assert.doesNotMatch(named(h, "meridian_ctx")[1]!, /HttpOnly/);
  });

  test("context refresh sets meridian_ctx on the domain", async () => {
    const h = await headersOf((res) => setContextCookie(res, "c2", shared));
    const [clear, set] = named(h, "meridian_ctx");
    assert.ok(clear && isClear(clear) && !hasDomain(clear));
    assert.ok(set && set.startsWith("meridian_ctx=c2;") && hasDomain(set));
  });

  test("logout clears both the domain cookies and the host-only ones", async () => {
    const h = await headersOf((res) => clearSessionCookies(res, shared));
    for (const name of ["meridian_at", "meridian_rt", "meridian_ctx"]) {
      const cs = named(h, name);
      assert.ok(cs.length === 2 && cs.every(isClear), `${name}: two clears`);
      assert.equal(cs.filter(hasDomain).length, 1, `${name}: one of them on the domain`);
    }
  });
});

describe("COOKIE_DOMAIN in the config", () => {
  const env = {
    DATABASE_URL: "postgres://x",
    GATEWAY_SECRET: "g".repeat(32),
    ACCESS_TOKEN_SECRET: "a".repeat(32),
    CONTEXT_PRIVATE_KEY: "-----BEGIN PRIVATE KEY-----\nx\n-----END PRIVATE KEY-----",
  };
  test("empty or missing means host-only", () => {
    assert.equal(new Config(env).cookieDomain, undefined);
    assert.equal(new Config({ ...env, COOKIE_DOMAIN: "  " }).cookieDomain, undefined);
  });
  test("a leading dot, spaces and capitals are forgiven", () => {
    assert.equal(new Config({ ...env, COOKIE_DOMAIN: " .PretaSystems.com " }).cookieDomain, "pretasystems.com");
  });
  test("a URL is refused", () => {
    assert.throws(() => new Config({ ...env, COOKIE_DOMAIN: "https://pretasystems.com" }), /COOKIE_DOMAIN/);
  });
});
