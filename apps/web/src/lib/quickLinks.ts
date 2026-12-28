import type { QuickIcon, QuickLink } from "@meridian/content";

/* eslint-disable @typescript-eslint/no-explicit-any -- link shapes come from GROQ */

/** Quick links as QuickActions takes them; links without a label or an address are left out. */
export function toQuickLinks(raw: any[] | null | undefined): QuickLink[] {
  return (raw ?? [])
    .filter((x: any) => x?.label && x?.href)
    .map((x: any) => ({ label: x.label, href: x.href, icon: (x.icon ?? "account") as QuickIcon }));
}
