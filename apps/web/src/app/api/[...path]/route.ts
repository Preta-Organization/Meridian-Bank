import type { NextRequest } from "next/server";

/**
 * The website's door to the bank's backend (apps/core). The browser only ever talks to this site;
 * this handler forwards /api/* to core with the gateway secret, which the browser never sees.
 * /api/revalidate is the site's own route and is matched before this one.
 */
const CORE_URL = process.env.CORE_URL ?? "http://127.0.0.1:4000";
const GATEWAY_SECRET = process.env.CORE_GATEWAY_SECRET;

const FORWARD_REQUEST = ["content-type", "cookie", "user-agent", "accept", "accept-language", "x-request-id"];
const FORWARD_RESPONSE = ["content-type", "x-request-id", "cache-control", "retry-after"];

async function forward(req: NextRequest, ctx: RouteContext<"/api/[...path]">) {
  if (!GATEWAY_SECRET) {
    return Response.json({ message: "Banking is not connected on this site yet." }, { status: 503 });
  }

  // Cross-site form posts: refused. Cookies are SameSite=Lax as well; this is the second lock.
  const origin = req.headers.get("origin");
  if (req.method !== "GET" && req.method !== "HEAD" && origin && new URL(origin).host !== req.nextUrl.host) {
    return Response.json({ message: "Cross-site request refused." }, { status: 403 });
  }

  const { path } = await ctx.params;
  const target = new URL(`/api/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`, CORE_URL);

  const headers = new Headers();
  for (const h of FORWARD_REQUEST) {
    const v = req.headers.get(h);
    if (v) headers.set(h, v);
  }
  headers.set("x-meridian-gateway", GATEWAY_SECRET);
  headers.set("x-forwarded-for", req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1");

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer(),
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return Response.json({ message: "The bank is not reachable right now. Please try again." }, { status: 502 });
  }

  const out = new Headers({ "cache-control": "no-store" });
  for (const h of FORWARD_RESPONSE) {
    const v = upstream.headers.get(h);
    if (v) out.set(h, v);
  }
  for (const c of upstream.headers.getSetCookie()) out.append("set-cookie", c);
  return new Response(upstream.body, { status: upstream.status, headers: out });
}

export { forward as DELETE, forward as GET, forward as PATCH, forward as POST, forward as PUT };
