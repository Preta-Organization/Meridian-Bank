"use client";

import { PretaGate, PretaGateProvider } from "@preta/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Preta SDK on every page of the site: one <PretaGate> around the page content, named from the URL.
 *
 *   /                      → home
 *   /support/block-card    → support-block-card
 *   /offers/diwali-fd      → offers-diwali-fd
 *
 * Inside the gate the SDK finds the sections, headings, buttons, links, images and forms itself
 * (home.section.offers, home.button.apply-now, …) and lists them in the Preta dashboard under
 * Code elements, where each can get its own audience. The content still comes from Sanity; Preta
 * only decides who sees it. If Preta cannot be reached the page shows as it is (fail-open).
 *
 * Same settings as the loader tag in app/layout.tsx: the signed context cookie is meridian_ctx and
 * its attributes are under "attrs" (data-ctx-claims="attrs" there, ctxClaims here).
 * whilePending "show": the page is visible while Preta answers, so it never starts blank.
 */
const LOADER = "https://loader-v5.pretasystems.com";

/** A stable gate id for a path: lower case, letters and digits joined by "-", "home" for "/". */
export function gateIdForPath(path: string | null | undefined): string {
  const id = String(path ?? "/")
    .split(/[?#]/)[0]
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "");
  return id || "home";
}

export function PretaPageGate({ children }: { children: ReactNode }) {
  const id = gateIdForPath(usePathname());
  return (
    <PretaGateProvider loader={LOADER} ctxCookie="meridian_ctx" ctxClaims="attrs" whilePending="show">
      {/* key: a new page is a new gate, so nothing found on the last page carries over. */}
      <PretaGate key={id} id={id}>
        {children}
      </PretaGate>
    </PretaGateProvider>
  );
}
