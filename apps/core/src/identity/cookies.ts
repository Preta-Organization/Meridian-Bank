import type { CookieOptions, Response } from "express";

export const COOKIE = {
  access: "meridian_at",   // JWT, 15 minutes, httpOnly
  refresh: "meridian_rt",  // opaque, only sent to /api/auth, httpOnly, rotated on every use
  context: "meridian_ctx", // signed attributes for personalisation; readable by page scripts, no identifiers
} as const;

export const ACCESS_TTL_SECONDS = 15 * 60;
export const CONTEXT_TTL_SECONDS = 15 * 60;

export type IssuedSession = { access: string; refresh: string; refreshExpiresAt: Date; context: string };

/**
 * secure: COOKIE_SECURE. domain: COOKIE_DOMAIN, e.g. "pretasystems.com", so every *.pretasystems.com site
 * (website, NetBanking, the AEM site) sees the login. Without a domain the cookies stay on the host that set them.
 */
export type CookieSettings = { secure: boolean; domain?: string };

const baseOf = (c: CookieSettings): CookieOptions => ({
  secure: c.secure,
  sameSite: "lax",
  path: "/",
  ...(c.domain ? { domain: c.domain } : {}),
});

/**
 * Once a domain is set, a browser may still hold the older host-only cookies of the same names. It would then
 * send two cookies with one name and the server could read the stale one, so they are cleared first.
 */
function clearHostOnly(res: Response, c: CookieSettings, names: readonly (keyof typeof COOKIE)[]) {
  if (!c.domain) return;
  const base: CookieOptions = { secure: c.secure, sameSite: "lax", path: "/" };
  for (const n of names) {
    res.clearCookie(COOKIE[n], n === "refresh" ? { ...base, httpOnly: true, path: "/api/auth" } : { ...base, httpOnly: n !== "context" });
  }
}

export function setSessionCookies(res: Response, s: IssuedSession, c: CookieSettings) {
  clearHostOnly(res, c, ["access", "refresh", "context"]);
  const base = baseOf(c);
  res.cookie(COOKIE.access, s.access, { ...base, httpOnly: true, maxAge: ACCESS_TTL_SECONDS * 1000 });
  res.cookie(COOKIE.refresh, s.refresh, { ...base, httpOnly: true, path: "/api/auth", expires: s.refreshExpiresAt });
  res.cookie(COOKIE.context, s.context, { ...base, httpOnly: false, maxAge: CONTEXT_TTL_SECONDS * 1000 });
}

/** The context cookie alone, when the token is re-issued (context refresh, consent change). */
export function setContextCookie(res: Response, token: string, c: CookieSettings) {
  clearHostOnly(res, c, ["context"]);
  res.cookie(COOKIE.context, token, { ...baseOf(c), maxAge: CONTEXT_TTL_SECONDS * 1000 });
}

export function clearSessionCookies(res: Response, c: CookieSettings) {
  clearHostOnly(res, c, ["access", "refresh", "context"]);
  const base = baseOf(c);
  res.clearCookie(COOKIE.access, { ...base, httpOnly: true });
  res.clearCookie(COOKIE.refresh, { ...base, httpOnly: true, path: "/api/auth" });
  res.clearCookie(COOKIE.context, base);
}
