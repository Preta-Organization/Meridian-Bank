import type { HeroSlide } from "@meridian/content";
import { createClient } from "next-sanity";
import { cacheLife, cacheTag } from "next/cache";
import { apiVersion, extraScopes, ownScope } from "../env";
import { hasLink, toHeroSlides } from "@/lib/hero";

/* eslint-disable @typescript-eslint/no-explicit-any -- GROQ results are mapped field by field below */

/**
 * Preta placements, the site side ("Way A for a CMS placement").
 *
 * A campaign in any of the site's Sanity projects names where its items show (`placements`, e.g.
 * "home_hero") and what they are (`items`, references). This reads, for one placement, the items of every
 * live campaign in this site's own project and in NEXT_PUBLIC_SANITY_EXTRA, and turns each into hero slides.
 * The home page renders them hidden next to its own hero; PlacementPick shows the one Preta picked
 * (window.preta.slots.<placement> = { owner, ext, scope }), else the site's own hero stays.
 *
 * Key of a candidate: "<project>/<dataset>|<document id>", the same as Preta's scope and ext.
 * Cached for minutes, not "max": the other projects' webhooks do not reach this site.
 */
export type PlacementCandidate = { key: string; title: string; slides: HeroSlide[] };

const CANDIDATES_QUERY = `*[_type == "campaign" && $placement in placements
  && coalesce(dateTime(startAt) <= dateTime(now()), true)
  && coalesce(dateTime(endAt) > dateTime(now()), true)
] | order(_updatedAt desc)[0...20]{
  "items": items[]->{
    _id, _type, title, description, partner, body, cta, "slug": slug.current,
    "image": image.asset->url, "imageAlt": image.alt,
    "hero": sections[_type == "heroCarousel"][0].slides[]{ ..., "image": image.asset->url, "imageAlt": image.alt }
  }
}`;

/** One document → the hero slides it stands for: a page's own hero, else one slide from its title and link. */
function slidesOf(doc: any): HeroSlide[] {
  if (!doc) return [];
  const own = toHeroSlides(doc.hero);
  if (own.length) return own;
  const cta = hasLink(doc.cta) ? doc.cta : doc._type === "offer" && doc.slug ? { label: "Know more", href: `/offers/${doc.slug}` } : null;
  if (!doc.title || !cta) return [];
  return toHeroSlides([{
    eyebrow: doc.partner ?? "",
    title: doc.title,
    text: doc.description ?? doc.body ?? "",
    image: doc.image ?? null,
    imageAlt: doc.imageAlt ?? null,
    cta,
  }]);
}

async function readScope(scope: string, placement: string): Promise<PlacementCandidate[]> {
  const [projectId, dataset] = scope.split("/");
  const client = createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" });
  const campaigns = await client.fetch<any[]>(CANDIDATES_QUERY, { placement });
  const out: PlacementCandidate[] = [];
  for (const c of campaigns ?? []) {
    for (const doc of c?.items ?? []) {
      const slides = slidesOf(doc);
      if (doc?._id && !String(doc._id).startsWith("drafts.") && slides.length) {
        out.push({ key: `${scope}|${doc._id}`, title: String(doc.title ?? doc._id), slides });
      }
    }
  }
  return out;
}

/**
 * The candidates for one placement, from every source; `skip` = the site's own content already shown
 * there ("<scope>|<id>", e.g. this project's home page). Never throws: a source that fails adds nothing.
 */
export async function getPlacementCandidates(placement: string, skip: string[] = []): Promise<PlacementCandidate[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("campaign", `placement:${placement}`);
  if (!/^[a-z][a-z0-9_]{0,63}$/.test(placement)) return [];
  const scopes = [ownScope, ...extraScopes].filter(Boolean);
  const lists = await Promise.all(scopes.map((s) => readScope(s, placement).catch(() => [] as PlacementCandidate[])));
  const seen = new Set(skip);
  const out: PlacementCandidate[] = [];
  for (const c of lists.flat()) {
    if (seen.has(c.key)) continue;
    seen.add(c.key);
    out.push(c);
  }
  return out;
}
