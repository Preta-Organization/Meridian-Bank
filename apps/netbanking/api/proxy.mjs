/**
 * Production door to core for NetBanking (Vercel function). Same job as the website's
 * /api route: forwards /api/* to core with the gateway secret, which the browser never sees.
 * vercel.json sends /api/<path> here as /api/proxy?path=<path>.
 * Environment: CORE_URL, CORE_GATEWAY_SECRET.
 */
const FORWARD_REQUEST = ["content-type", "cookie", "user-agent", "accept", "accept-language", "x-request-id"];
const FORWARD_RESPONSE = ["content-type", "x-request-id", "retry-after"];
const SAFE_PATH = /^[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*$/;

const json = (status, message) => Response.json({ message }, { status, headers: { "cache-control": "no-store" } });

export async function forward(req, env = process.env) {
  const coreUrl = env.CORE_URL;
  const secret = env.CORE_GATEWAY_SECRET;
  if (!coreUrl || !secret) return json(503, "NetBanking is not connected to the bank yet.");

  const url = new URL(req.url);
  const origin = req.headers.get("origin");
  if (req.method !== "GET" && req.method !== "HEAD" && origin && new URL(origin).host !== url.host) {
    return json(403, "Cross-site request refused.");
  }

  const path = url.searchParams.get("path") ?? "";
  if (!SAFE_PATH.test(path) || path.split("/").includes("..")) return json(400, "Bad path.");
  url.searchParams.delete("path");
  const target = new URL(`/api/${path}${url.search}`, coreUrl);

  const headers = new Headers();
  for (const h of FORWARD_REQUEST) {
    const v = req.headers.get(h);
    if (v) headers.set(h, v);
  }
  headers.set("x-meridian-gateway", secret);
  headers.set("x-forwarded-for", req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1");

  let upstream;
  try {
    upstream = await fetch(target, {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer(),
      redirect: "manual",
    });
  } catch {
    return json(502, "The bank is not reachable right now. Please try again.");
  }

  const out = new Headers({ "cache-control": "no-store" });
  for (const h of FORWARD_RESPONSE) {
    const v = upstream.headers.get(h);
    if (v) out.set(h, v);
  }
  for (const c of upstream.headers.getSetCookie()) out.append("set-cookie", c);
  return new Response(upstream.body, { status: upstream.status, headers: out });
}

// Vercel calls handlers as (request, context): never let context stand in for env.
const handler = (req) => forward(req, process.env);
export { handler as GET, handler as POST, handler as PUT, handler as DELETE };
