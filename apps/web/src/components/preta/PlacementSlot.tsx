import type { ReactNode } from "react";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import type { PlacementCandidate } from "@/sanity/lib/placements";

/**
 * One Preta placement on the page (Way A for a CMS placement): the site's own content, then every other
 * candidate hidden. PlacementPick (in the <head>) shows the candidate Preta picked for this visitor:
 *
 *   <div data-preta-placement="home_hero">
 *     <div data-preta-candidate="site">…the site's own hero…</div>
 *     <div data-preta-candidate="kvt8v0pw/production|t1-page-home" hidden>…</div>
 *   </div>
 *
 * Nothing picked, no Preta, or an unknown candidate: the site's own hero shows, as without Preta.
 * Candidates carry data-preta-ignore, so the Preta SDK does not list them as the page's own elements.
 */
export function PlacementSlot({ name, candidates, children }: { name: string; candidates: PlacementCandidate[]; children: ReactNode }) {
  return (
    <div data-preta-placement={name}>
      <div data-preta-candidate="site">{children}</div>
      {candidates.map((c) => (
        <div key={c.key} data-preta-candidate={c.key} data-preta-ignore="" hidden>
          <HeroCarousel slides={c.slides} eager={false} />
        </div>
      ))}
    </div>
  );
}
