// Development only: /api on port 4200 goes to core, with the gateway secret core expects.
// Production does the same in api/[...path].js. The secret is read from apps/core/.env.local
// (never committed). Set CORE_URL to point at another core, e.g. a test one on port 4100.
import { readFileSync } from "node:fs";

function secret() {
  if (process.env.CORE_GATEWAY_SECRET) return process.env.CORE_GATEWAY_SECRET;
  try {
    const env = readFileSync(new URL("../core/.env.local", import.meta.url), "utf8");
    return env.match(/^GATEWAY_SECRET=(.*)$/m)?.[1]?.trim() ?? "";
  } catch {
    return "";
  }
}

export default {
  "/api": {
    target: process.env.CORE_URL ?? "http://127.0.0.1:4000",
    changeOrigin: true,
    secure: false,
    headers: { "x-meridian-gateway": secret() },
  },
};
