"use client";

import { useCallback, useEffect, useState } from "react";
import { identifyCustomer, resetCustomer } from "@/lib/analytics/posthog";

export type BankSession = { firstName: string } | null;

const readMe = () => fetch("/api/me", { credentials: "same-origin", cache: "no-store" });

/**
 * Who is logged in to NetBanking, read through this site's /api door to core.
 *
 * The login cookies are set on COOKIE_DOMAIN (every *.pretasystems.com site), so a login made in NetBanking
 * is seen here. The access cookie lasts 15 minutes; when it has run out, the refresh cookie (path /api/auth)
 * renews it, the same way NetBanking does, and also re-issues meridian_ctx for Preta.
 *
 * session: undefined while checking, null when nobody is logged in.
 */
export function useBankSession() {
  const [session, setSession] = useState<BankSession | undefined>(undefined);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        let res = await readMe();
        if (res.status === 401) {
          const renewed = await fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" });
          if (renewed.ok) res = await readMe();
        }
        const me = res.ok ? ((await res.json()) as { firstName?: string }) : null;
        if (live) setSession(me?.firstName ? { firstName: me.firstName } : null);
        // PostHog: only uid + bands, and only with the personalisation consent (never the name).
        if (me?.firstName) identifyCustomer();
      } catch {
        if (live) setSession(null);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).catch(() => undefined);
    resetCustomer();
    setSession(null);
  }, []);

  return { session, logout };
}
