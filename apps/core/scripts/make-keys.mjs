// Creates the secrets core needs and adds any missing ones to apps/core/.env.local.
// Existing values are kept. Nothing is printed.
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const file = new URL("../.env.local", import.meta.url);
const current = existsSync(file) ? readFileSync(file, "utf8") : "";
const has = (k) => new RegExp(`^${k}=.+`, "m").test(current);

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const values = {
  GATEWAY_SECRET: randomBytes(32).toString("base64url"),
  ACCESS_TOKEN_SECRET: randomBytes(48).toString("base64url"),
  CONTEXT_PRIVATE_KEY: Buffer.from(privateKey.export({ type: "pkcs8", format: "pem" })).toString("base64"),
  CONTEXT_KEY_ID: `meridian-ctx-${new Date().toISOString().slice(0, 10)}`,
};
const added = Object.entries(values).filter(([k]) => !has(k));
const text = (current && !current.endsWith("\n") ? current + "\n" : current) + added.map(([k, v]) => `${k}=${v}`).join("\n") + (added.length ? "\n" : "");
writeFileSync(file, text, { mode: 0o600 });
console.log(added.length ? `Added to apps/core/.env.local: ${added.map(([k]) => k).join(", ")}` : "All keys already present.");
