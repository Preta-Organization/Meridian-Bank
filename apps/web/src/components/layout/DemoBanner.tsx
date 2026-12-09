import { Info } from "lucide-react";
import { siteSettings } from "@meridian/content";

/** Shown on every page. Not dismissible: this site must never pass for a real bank. */
export function DemoBanner({ text = siteSettings.demoBanner }: { text?: string }) {
  return (
    <div role="note" className="bg-gold-500 text-navy-950 text-xs sm:text-sm font-semibold">
      <div className="mx-auto max-w-7xl px-4 py-1.5 flex items-center justify-center gap-2 text-center">
        <Info className="size-4 shrink-0" aria-hidden="true" />
        <span>{text}</span>
      </div>
    </div>
  );
}
