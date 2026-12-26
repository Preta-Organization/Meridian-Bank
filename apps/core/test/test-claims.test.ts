/** PRETA_TEST_CLAIMS: demo-only tool segment claims for named test customers. No database. */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { Config, readTestClaims } from "../src/config.js";
import { ContextService, contextUid } from "../src/context/context.service.js";

const key = "k".repeat(32);
const uid = contextUid(key, "MD3917874");
const env = {
  DATABASE_URL: "postgres://x",
  GATEWAY_SECRET: "g".repeat(32),
  ACCESS_TOKEN_SECRET: "a".repeat(32),
  CONTEXT_PRIVATE_KEY: "-----BEGIN PRIVATE KEY-----\nx\n-----END PRIVATE KEY-----",
  CONTEXT_UID_SECRET: key,
};

describe("readTestClaims", () => {
  test("unset or empty: no claims", () => {
    assert.equal(readTestClaims(undefined).size, 0);
    assert.equal(readTestClaims("  ").size, 0);
  });
  test("tool segment claims per uid", () => {
    const m = readTestClaims(JSON.stringify({ [uid]: { zoho_lead_status: "Attempted to Contact", posthog_cohort_859947: true } }));
    assert.deepEqual(m.get(uid), { zoho_lead_status: "Attempted to Contact", posthog_cohort_859947: true });
  });
  test("refuses broken JSON, a bad uid, a non-tool name or an odd value", () => {
    assert.throws(() => readTestClaims("{"), /not valid JSON/);
    assert.throws(() => readTestClaims(JSON.stringify({ MD3917874: {} })), /32-character uid/);
    assert.throws(() => readTestClaims(JSON.stringify({ [uid]: { email: "a@b.c" } })), /not a tool segment claim/);
    assert.throws(() => readTestClaims(JSON.stringify({ [uid]: { age_band: "25-34" } })), /not a tool segment claim/);
    assert.throws(() => readTestClaims(JSON.stringify({ [uid]: { hubspot_x: 5 } })), /must be true, false or short text/);
    assert.throws(() => readTestClaims(JSON.stringify({ [uid]: { hubspot_x: "<b>" } })), /must be true, false or short text/);
  });
  test("a broken value stops the config at start-up", () => {
    assert.throws(() => new Config({ ...env, PRETA_TEST_CLAIMS: "nope" }), /PRETA_TEST_CLAIMS/);
  });
});

describe("ContextService.attributes with PRETA_TEST_CLAIMS", () => {
  const row = { customer_id: "MD3917874", age_band: "25-34" };
  const service = (claims: object, found: object | null = row) =>
    new ContextService({ one: async () => found } as never, {} as never, new Config({ ...env, PRETA_TEST_CLAIMS: JSON.stringify(claims) }));
  test("the named customer gets the claims after the contract attributes", async () => {
    const a = await service({ [uid]: { zoho_lead_status: "Contacted" } }).attributes("MD3917874");
    assert.deepEqual(a, { consent_personalisation: true, uid, age_band: "25-34", zoho_lead_status: "Contacted" });
  });
  test("another customer gets none", async () => {
    const a = await service({ [uid]: { zoho_lead_status: "Contacted" } }).attributes("MD1208428");
    assert.equal("zoho_lead_status" in a, false);
  });
  test("no consent: nothing at all", async () => {
    const a = await service({ [uid]: { zoho_lead_status: "Contacted" } }, null).attributes("MD3917874");
    assert.deepEqual(a, { consent_personalisation: false });
  });
});
