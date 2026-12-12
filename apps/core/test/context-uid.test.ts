/** The context token's uid: a keyed hash of the customer ID. No database. */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { Config } from "../src/config.js";
import { contextUid } from "../src/context/context.service.js";

const key = "k".repeat(32);

describe("contextUid", () => {
  test("32 hex characters, never the customer ID", () => {
    const uid = contextUid(key, "MD3917874");
    assert.match(uid, /^[0-9a-f]{32}$/);
    assert.ok(!uid.includes("MD3917874"));
  });
  test("the same customer always gets the same uid; another customer or key gets another", () => {
    assert.equal(contextUid(key, "MD3917874"), contextUid(key, "MD3917874"));
    assert.notEqual(contextUid(key, "MD3917874"), contextUid(key, "MD1208428"));
    assert.notEqual(contextUid(key, "MD3917874"), contextUid("x".repeat(32), "MD3917874"));
  });
});

describe("CONTEXT_UID_SECRET in the config", () => {
  const env = {
    DATABASE_URL: "postgres://x",
    GATEWAY_SECRET: "g".repeat(32),
    ACCESS_TOKEN_SECRET: "a".repeat(32),
    CONTEXT_PRIVATE_KEY: "-----BEGIN PRIVATE KEY-----\nx\n-----END PRIVATE KEY-----",
  };
  test("missing or empty: no uid", () => {
    assert.equal(new Config(env).contextUidSecret, undefined);
    assert.equal(new Config({ ...env, CONTEXT_UID_SECRET: " " }).contextUidSecret, undefined);
  });
  test("shorter than 32 characters is refused", () => {
    assert.throws(() => new Config({ ...env, CONTEXT_UID_SECRET: "short" }), /CONTEXT_UID_SECRET/);
  });
});
