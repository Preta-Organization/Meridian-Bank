/**
 * End-to-end: the whole Phase 5 journey against a real Postgres with the migrations applied.
 * Needs TEST_DATABASE_URL pointing at a throwaway database (never Supabase).
 */
import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { after, before, describe, test } from "node:test";
import { createRemoteJWKSet, jwtVerify } from "jose";
import pg from "pg";
import { createApp } from "../src/app.js";
import { Config } from "../src/config.js";

const dbUrl = process.env.TEST_DATABASE_URL;
if (!dbUrl || dbUrl.includes("supabase")) throw new Error("Set TEST_DATABASE_URL to a throwaway local database.");
 
// A stand-in for Sanity's query API with a fixed offer catalogue.
const day = 86_400_000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * day).toISOString();
const CATALOGUE = [
  { slug: "home-loan-festive", title: "Zero processing fee", partner: "Meridian", category: "Loans", cards: [], startAt: iso(-10), endAt: iso(30) },
  { slug: "tastetrail", title: "15% off dining", partner: "TasteTrail", category: "Dining", cards: [], startAt: iso(-5), endAt: iso(30) },
  { slug: "festive", title: "Festive cashback", partner: "ElectroWorld", category: "Festive", cards: [], startAt: iso(-1), endAt: iso(30) },
  { slug: "flyhigh", title: "Flights", partner: "FlyHigh", category: "Travel", cards: ["voyager"], startAt: iso(-3), endAt: iso(30) },
  { slug: "old-offer", title: "Over", partner: "Past", category: "Shopping", cards: [], startAt: iso(-60), endAt: iso(-1) },
].map((o) => ({ description: null, code: null, cta: null, ...o }));
const sanity = createServer((_req, res) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ result: CATALOGUE })); });
await new Promise<void>((r) => sanity.listen(0, "127.0.0.1", r));
const sanityHost = `http://127.0.0.1:${(sanity.address() as { port: number }).port}`;

const secret = randomBytes(32).toString("base64url");
const config = new Config({
  DATABASE_URL: dbUrl,
  GATEWAY_SECRET: secret,
  ACCESS_TOKEN_SECRET: randomBytes(48).toString("base64url"),
  CONTEXT_PRIVATE_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  CONTEXT_KEY_ID: "test-key",
  CONTEXT_UID_SECRET: randomBytes(32).toString("base64url"),
  COOKIE_SECURE: "false",
  // Same as Vercel: one connection, so a query outside a running transaction hangs here too.
  PG_POOL_MAX: "1",
  SANITY_API_HOST: sanityHost,
});

let base = "";
let close = async () => {};
const sql = new pg.Pool({ connectionString: dbUrl });

/** A browser: keeps cookies between calls, always comes through the gateway. */
class Client {
  cookies = new Map<string, string>();
  async call(method: string, path: string, body?: unknown, opts: { gateway?: boolean } = {}) {
    const headers: Record<string, string> = { "content-type": "application/json" };
    if (opts.gateway !== false) headers["x-meridian-gateway"] = secret;
    if (this.cookies.size) headers.cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(";");
      const [k, ...v] = pair!.split("=");
      const value = v.join("=");
      if (value && !/Expires=Thu, 01 Jan 1970/.test(c)) this.cookies.set(k!, value); else this.cookies.delete(k!);
    }
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null, setCookie: res.headers.getSetCookie() };
  }
}

async function openAccount(c: Client, name: string, consent: boolean, depositPaise: number) {
  const start = await c.call("POST", "/api/onboarding/applications", { mobile: "0987654321" });
  assert.equal(start.status, 201);
  const id = start.body.applicationId;
  assert.equal((await c.call("POST", `/api/onboarding/applications/${id}/verify-mobile`, { otp: "123456" })).status, 200);
  const details = {
    fullName: name, email: `${name.split(" ")[0]!.toLowerCase()}@example.com`, dateOfBirth: "1995-06-10", gender: "male",
    maritalStatus: "married", occupation: "salaried_private", employerType: "mnc", incomeBand: "10-25L", city: "Pune",
    addressLine1: "12 Lake View Road", pincode: "411001",
  };
  assert.equal((await c.call("PUT", `/api/onboarding/applications/${id}/details`, details)).status, 200);
  assert.equal((await c.call("PUT", `/api/onboarding/applications/${id}/kyc`, { method: "video" })).status, 200);
  assert.equal((await c.call("PUT", `/api/onboarding/applications/${id}/consents`, { personalisation: consent, marketing: consent, analytics: true, partnerSharing: false })).status, 200);
  if (depositPaise) assert.equal((await c.call("PUT", `/api/onboarding/applications/${id}/funding`, { amountPaise: depositPaise })).status, 200);
  const done = await c.call("POST", `/api/onboarding/applications/${id}/submit`);
  assert.equal(done.status, 201, JSON.stringify(done.body));
  return done.body as { customerId: string; accountNo: string; vpa: string };
}

async function logIn(c: Client, customerId: string) {
  const step1 = await c.call("POST", "/api/auth/login", { customerId, password: "Demo@1234" });
  assert.equal(step1.status, 200, JSON.stringify(step1.body));
  const step2 = await c.call("POST", "/api/auth/otp", { customerId, challengeId: step1.body.challengeId, otp: "123456" });
  assert.equal(step2.status, 200, JSON.stringify(step2.body));
}

before(async () => {
  const { app } = await createApp(config, { quiet: true });
  await app.listen(0, "127.0.0.1");
  base = await app.getUrl();
  base = base.replace("[::1]", "127.0.0.1");
  close = () => app.close();
});
after(async () => { await close(); await sql.end(); sanity.close(); });

describe("gateway", () => {
  test("health is open, everything else needs the gateway secret", async () => {
    const c = new Client();
    assert.equal((await c.call("GET", "/api/health", undefined, { gateway: false })).status, 200);
    assert.equal((await c.call("GET", "/api/auth/demo", undefined, { gateway: false })).status, 403);
    const ok = await c.call("GET", "/api/auth/demo");
    assert.equal(ok.status, 200);
  });
});

describe("account opening → login → banking", () => {
  const manav = new Client();
  const riya = new Client();
  let m: { customerId: string; accountNo: string };
  let r: { customerId: string; accountNo: string };

  test("onboarding validates input and steps", async () => {
    const start = await manav.call("POST", "/api/onboarding/applications", { mobile: "9876543210" });
    assert.equal(start.status, 400, "a real-looking mobile is refused");
    const s = await manav.call("POST", "/api/onboarding/applications", { mobile: "0912345678" });
    const id = s.body.applicationId;
    assert.equal((await manav.call("PUT", `/api/onboarding/applications/${id}/kyc`, { method: "video" })).status, 400, "cannot skip steps");
    assert.equal((await manav.call("POST", `/api/onboarding/applications/${id}/verify-mobile`, { otp: "000000" })).status, 401);
    await manav.call("POST", `/api/onboarding/applications/${id}/verify-mobile`, { otp: "123456" });
    const bad = await manav.call("PUT", `/api/onboarding/applications/${id}/details`, { fullName: "X", email: "x@gmail.com" });
    assert.equal(bad.status, 400);
    assert.ok(bad.body.fields.some((f: { field: string }) => f.field === "email"));
  });

  test("opening an account creates the full customer record", async () => {
    m = await openAccount(manav, "Manav Demo", true, 10_000_000);
    r = await openAccount(riya, "Riya Demo", false, 0);
    assert.match(m.customerId, /^MD[0-9]{7}$/);
    assert.match(m.accountNo, /^DEMO-[0-9]{10}$/);
    const counts = await sql.query(
      `select (select count(*) from core.kyc where customer_id = $1) kyc, (select count(*) from core.addresses where customer_id = $1) addr,
              (select count(*) from core.cards where customer_id = $1) cards, (select count(*) from channel.consents where customer_id = $1) consents,
              (select balance_paise from core.accounts where account_no = $2) balance,
              (select pan_masked from core.kyc where customer_id = $1) pan`, [m.customerId, m.accountNo]);
    const row = counts.rows[0];
    assert.deepEqual([+row.kyc, +row.addr, +row.cards, +row.consents, +row.balance], [1, 2, 1, 4, 10_000_000]);
    assert.match(row.pan, /^XXXXX[0-9]{4}[A-Z]$/);
  });

  test("without login, banking APIs say 401", async () => {
    assert.equal((await new Client().call("GET", "/api/accounts")).status, 401);
  });

  test("login: password, then OTP, then cookies", async () => {
    const wrong = await manav.call("POST", "/api/auth/login", { customerId: m.customerId, password: "nope" });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.body.attemptsLeft, 2);
    await logIn(manav, m.customerId);
    assert.ok(manav.cookies.has("meridian_at") && manav.cookies.has("meridian_rt") && manav.cookies.has("meridian_ctx"));
    const me = await manav.call("GET", "/api/me");
    assert.equal(me.body.customerId, m.customerId);
    assert.match(me.body.mobile, /^•+5678$|^•+4321$/);
  });

  test("accounts and statement", async () => {
    const accounts = await manav.call("GET", "/api/accounts");
    assert.equal(accounts.body[0].balancePaise, 10_000_000);
    assert.match(accounts.body[0].openedOn, /^\d{4}-\d{2}-\d{2}$/, "dates stay plain dates");
    const st = await manav.call("GET", `/api/accounts/${m.accountNo}/transactions`);
    assert.equal(st.body.entries.length, 1);
    assert.equal(st.body.entries[0].direction, "C");
    assert.equal((await manav.call("GET", `/api/accounts/${r.accountNo}/transactions`)).status, 404, "cannot read someone else's account");
  });

  test("context token: signed, attributes only, consent respected", async () => {
    const ctx = await manav.call("GET", "/api/context");
    const jwks = createRemoteJWKSet(new URL(base + "/api/context/jwks.json"), { headers: { "x-meridian-gateway": secret } });
    const { payload } = await jwtVerify(ctx.body.token, jwks, { issuer: "meridian-identity", audience: "personalisation" });
    const attrs = payload.attrs as Record<string, unknown>;
    assert.equal(payload.sub, undefined, "no customer ID in the token");
    assert.equal(attrs.consent_personalisation, true);
    assert.equal(attrs.age_band, "25-34");
    assert.equal(attrs.balance_band, "1L-10L");
    assert.equal(attrs.has_salary_account, false);
    const text = JSON.stringify(payload);
    for (const secretish of [m.customerId, m.accountNo, "Manav", "example.com", "0987654321"]) assert.ok(!text.includes(secretish), `token leaks ${secretish}`);
    assert.match(String(attrs.uid), /^[0-9a-f]{32}$/, "uid: 32 hex characters");
    assert.equal((await manav.call("GET", "/api/context")).body.attributes.uid, attrs.uid, "the same uid every time");

    await logIn(riya, r.customerId);
    const none = await riya.call("GET", "/api/context");
    assert.deepEqual(none.body.attributes, { consent_personalisation: false });
  });

  test("payee and transfer: OTP, cooling limit, double entry", async () => {
    const otp1 = await manav.call("POST", "/api/otp", { purpose: "add_beneficiary" });
    const ben = await manav.call("POST", "/api/beneficiaries", { nickname: "Riya", accountNo: r.accountNo, ifsc: "DEMO0001010", challengeId: otp1.body.challengeId, otp: "123456" });
    assert.equal(ben.status, 201, JSON.stringify(ben.body));

    const otp2 = await manav.call("POST", "/api/otp", { purpose: "transfer" });
    const big = await manav.call("POST", "/api/transfers", { fromAccount: m.accountNo, beneficiaryId: ben.body.beneficiaryId, amountPaise: 5_000_000, challengeId: otp2.body.challengeId, otp: "123456" });
    assert.equal(big.status, 422, "new payee: max ₹10,000");

    const otp3 = await manav.call("POST", "/api/otp", { purpose: "transfer" });
    const t = await manav.call("POST", "/api/transfers", { fromAccount: m.accountNo, beneficiaryId: ben.body.beneficiaryId, amountPaise: 500_000, remarks: "Dinner", challengeId: otp3.body.challengeId, otp: "123456" });
    assert.equal(t.status, 201, JSON.stringify(t.body));
    assert.equal(t.body.balanceAfterPaise, 9_500_000);
    assert.equal(t.body.route, "within Meridian");
    const riyaAcc = await riya.call("GET", "/api/accounts");
    assert.equal(riyaAcc.body[0].balancePaise, 500_000);

    const reused = await manav.call("POST", "/api/transfers", { fromAccount: m.accountNo, beneficiaryId: ben.body.beneficiaryId, amountPaise: 100, challengeId: otp3.body.challengeId, otp: "123456" });
    assert.equal(reused.status, 401, "an OTP works once");

    const books = await sql.query(`select coalesce(sum(case direction when 'D' then amount_paise else -amount_paise end), 0)::bigint as diff from core.ledger_entries`);
    assert.equal(Number(books.rows[0].diff), 0, "the books balance");
  });

  test("offers: eligibility always, targeting only with consent", async () => {
    const first = await manav.call("GET", "/api/offers?limit=10");
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.equal(first.body.personalised, true);
    const slugs = first.body.offers.map((o: { slug: string }) => o.slug);
    assert.ok(!slugs.includes("old-offer"), "ended offers are never shown");
    assert.ok(!slugs.includes("flyhigh"), "card offers need the card");
    assert.equal(first.body.excluded.find((e: { slug: string }) => e.slug === "flyhigh").why, "needs a card the customer does not hold");
    assert.equal(slugs[0], "home-loan-festive", "31, earning 10-25 lakh: home loan fits best");
    assert.ok(first.body.offers[0].reasons.includes("age and income fit a home loan"));

    // The nightly job's insights move dining to the top.
    await sql.query(
      `insert into crm.customer_insights (customer_id, computed_on, model_version, top_spend_category, propensity_home_loan)
       values ($1, current_date, 'test', 'food', 0.1)`, [m.customerId]);
    const second = await manav.call("GET", "/api/offers?limit=10");
    assert.equal(second.body.offers[0].slug, "tastetrail");
    assert.deepEqual(second.body.offers[0].reasons, ["eats out often", "under 35"]);

    // Dismissed offers stay hidden.
    assert.equal((await manav.call("POST", "/api/offers/tastetrail/response", { response: "dismissed" })).status, 204);
    const third = await manav.call("GET", "/api/offers?limit=10");
    assert.ok(!third.body.offers.some((o: { slug: string }) => o.slug === "tastetrail"));

    // No personalisation consent: same eligibility, no scoring, no reasons.
    const plain = await riya.call("GET", "/api/offers?limit=10");
    assert.equal(plain.body.personalised, false);
    assert.ok(plain.body.offers.every((o: { reasons: string[]; score: number }) => o.reasons.length === 0 && o.score === 10));
    assert.equal(plain.body.offers[0].slug, "festive", "without signals the newest offer leads");

    const shown = await sql.query(`select count(*) n from crm.campaign_responses where customer_id = $1 and response = 'shown'`, [m.customerId]);
    assert.ok(Number(shown.rows[0].n) >= 3, "what was shown is recorded");
  });

  test("consent change is saved, audited and reflected in the context token at once", async () => {
    const off = await manav.call("PUT", "/api/me/consents", { personalisation: false });
    assert.equal(off.status, 200, JSON.stringify(off.body));
    assert.equal(off.body.find((c: { purpose: string }) => c.purpose === "personalisation").granted, false);
    const ctxOff = await manav.call("GET", "/api/context");
    assert.deepEqual(ctxOff.body.attributes, { consent_personalisation: false });
    await manav.call("PUT", "/api/me/consents", { personalisation: true });
    assert.equal((await manav.call("GET", "/api/context")).body.attributes.consent_personalisation, true);
    assert.equal((await manav.call("PUT", "/api/me/consents", {})).status, 400, "an empty change is refused");
    const audit = await sql.query(`select count(*) n from channel.audit_log where actor = $1 and action = 'consent.change'`, [m.customerId]);
    assert.equal(Number(audit.rows[0].n), 2);
  });

  test("nightly batch fills insights, and the context token picks them up", async () => {
    const run = await sql.query(`select crm.compute_insights() as n`);
    assert.ok(Number(run.rows[0].n) >= 2);
    const again = await sql.query(`select crm.compute_insights() as n`);
    assert.equal(again.rows[0].n, run.rows[0].n, "running twice updates, never duplicates");

    const ins = (await sql.query(`select * from crm.customer_insights where customer_id = $1`, [m.customerId])).rows[0];
    assert.equal(ins.model_version, "demo-rules-1");
    // 31, married, salaried, 10-25 lakh, no home loan: 0.05 + 0.35 + 0.25 + 0.15 + 0.10
    assert.equal(Number(ins.propensity_home_loan), 0.9);
    assert.equal(Number(ins.propensity_credit_card), 0.5, "no credit card, income and age fit");
    assert.equal(ins.value_band, "mid", "₹95,000 left after the transfer");
    assert.equal(ins.txn_30d_band, "<10");
    assert.equal(ins.bureau_band, "ntc", "no loans: new to credit");
    assert.equal(ins.churn_risk, "low");
    assert.equal(ins.top_spend_category, null, "transfers carry no spend category");

    const log = (await sql.query(`select status, rows_written from crm.batch_runs order by run_id desc limit 1`)).rows[0];
    assert.deepEqual([log.status, log.rows_written], ["ok", Number(run.rows[0].n)]);

    const ctx = await manav.call("GET", "/api/context");
    assert.equal(ctx.body.attributes.propensity_home_loan, "high");
    assert.equal(ctx.body.attributes.value_band, "mid");
    assert.equal(ctx.body.attributes.bureau_band, undefined, "credit information never leaves the bank");
  });

  test("refresh rotates; reusing an old refresh token ends every session", async () => {
    const oldRt = manav.cookies.get("meridian_rt")!;
    assert.equal((await manav.call("POST", "/api/auth/refresh")).status, 200);
    assert.notEqual(manav.cookies.get("meridian_rt"), oldRt);
    const thief = new Client();
    thief.cookies.set("meridian_rt", oldRt);
    assert.equal((await thief.call("POST", "/api/auth/refresh")).status, 401);
    assert.equal((await manav.call("GET", "/api/accounts")).status, 401, "the real session is ended too");
  });

  test("three wrong passwords lock the login", async () => {
    const c = new Client();
    await c.call("POST", "/api/auth/login", { customerId: r.customerId, password: "x1" });
    await c.call("POST", "/api/auth/login", { customerId: r.customerId, password: "x2" });
    const third = await c.call("POST", "/api/auth/login", { customerId: r.customerId, password: "x3" });
    assert.equal(third.status, 423);
    const right = await c.call("POST", "/api/auth/login", { customerId: r.customerId, password: "Demo@1234" });
    assert.equal(right.status, 423, "even the right password waits while locked");
  });

  test("logout ends the session", async () => {
    await logIn(manav, m.customerId);
    assert.equal((await manav.call("GET", "/api/me")).status, 200);
    const at = manav.cookies.get("meridian_at")!;
    await manav.call("POST", "/api/auth/logout");
    const replay = new Client();
    replay.cookies.set("meridian_at", at);
    assert.equal((await replay.call("GET", "/api/me")).status, 401);
  });

  test("the audit log never holds the password or OTP", async () => {
    const res = await sql.query(`select count(*) n, count(*) filter (where detail::text ~ 'Demo@1234|123456') leaks from channel.audit_log`);
    assert.ok(Number(res.rows[0].n) > 10);
    assert.equal(Number(res.rows[0].leaks), 0);
  });
});
