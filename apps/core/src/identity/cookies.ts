import type { CookieOptions, Response } from "express";

export const COOKIE = {
  access: "meridian_at",   // JWT, 15 minutes, httpOnly
  refresh: "meridian_rt",  // opaque, only sent to /api/auth, httpOnly, rotated on every use
  context: "meridian_ctx", // signed attributes for personalisation; readable by page scripts, no identifiers
} as const;

export const ACCESS_TTL_SECONDS = 15 * 60;
export const CONTEXT_TTL_SECONDS = 15 * 60;

export type IssuedSession = { access: string; refresh: string; refreshExpiresAt: Date; context: string };

export function setSessionCookies(res: Response, s: IssuedSession, secure: boolean) {
  const base: CookieOptions = { secure, sameSite: "lax", path: "/" };
  res.cookie(COOKIE.access, s.access, { ...base, httpOnly: true, maxAge: ACCESS_TTL_SECONDS * 1000 });
  res.cookie(COOKIE.refresh, s.refresh, { ...base, httpOnly: true, path: "/api/auth", expires: s.refreshExpiresAt });
  res.cookie(COOKIE.context, s.context, { ...base, httpOnly: false, maxAge: CONTEXT_TTL_SECONDS * 1000 });
}

export function clearSessionCookies(res: Response, secure: boolean) {
  const base: CookieOptions = { secure, sameSite: "lax", path: "/" };
  res.clearCookie(COOKIE.access, { ...base, httpOnly: true });
  res.clearCookie(COOKIE.refresh, { ...base, httpOnly: true, path: "/api/auth" });
  res.clearCookie(COOKIE.context, base);
}
