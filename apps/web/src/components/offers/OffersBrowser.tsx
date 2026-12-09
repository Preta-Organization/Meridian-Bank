"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { OfferCardView } from "@/lib/content";
import { OfferGrid } from "./OfferCard";

/**
 * Category filter for /offers. The choice lives in the URL (?c=travel) so menu links and shared
 * links open the right filter. The server renders every offer first (Suspense fallback).
 */
export function OffersBrowser({ offers, categories }: { offers: OfferCardView[]; categories: string[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const active = (params.get("c") ?? "").toLowerCase();
  const shown = active ? offers.filter((o) => o.category.toLowerCase() === active) : offers;

  const choose = (c: string) => {
    const next = new URLSearchParams(params);
    if (c) next.set("c", c);
    else next.delete("c");
    const q = next.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  return (
    <>
      <div role="group" aria-label="Filter offers by category" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {["", ...categories].map((c) => {
          const value = c.toLowerCase();
          const selected = value === active;
          return (
            <button
              key={c || "all"}
              type="button"
              aria-pressed={selected}
              onClick={() => choose(value)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ring-1 transition-colors ${
                selected ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-800 ring-line hover:ring-navy-700"
              }`}
            >
              {c || "All offers"}
            </button>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "offer" : "offers"}
      </p>
      <div className="mt-4">
        {shown.length ? <OfferGrid offers={shown} /> : <p className="rounded-2xl bg-white p-8 text-center text-muted ring-1 ring-line">No offers in this category right now.</p>}
      </div>
    </>
  );
}
