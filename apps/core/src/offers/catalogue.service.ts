import { Injectable, Logger } from "@nestjs/common";
import { Config } from "../config.js";

export type Offer = {
  slug: string; title: string; partner: string; category: string; description: string | null;
  code: string | null; startAt: string; endAt: string; cards: string[]; cta: { label: string; href: string } | null;
};

const QUERY = `*[_type == "offer" && defined(slug.current)]{
  "slug": slug.current, title, partner, category, description, code, startAt, endAt,
  "cards": coalesce(eligibleCards[]->slug.current, []), "cta": cta{ label, href }
}`;
const TTL_MS = 5 * 60_000;

/**
 * Offer content lives in the CMS, where marketing edits it. Core reads it from Sanity's public CDN
 * and keeps it for five minutes. If Sanity cannot be reached, the last copy is used.
 */
@Injectable()
export class CatalogueService {
  private readonly log = new Logger("offers");
  private cache: { at: number; offers: Offer[] } | null = null;

  constructor(private readonly config: Config) {}

  async all(): Promise<Offer[]> {
    if (this.cache && Date.now() - this.cache.at < TTL_MS) return this.cache.offers;
    try {
      const url = `${this.config.sanityQueryUrl}?query=${encodeURIComponent(QUERY)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) throw new Error(`Sanity answered ${res.status}`);
      const offers = ((await res.json()) as { result: Offer[] }).result;
      this.cache = { at: Date.now(), offers };
      return offers;
    } catch (err) {
      this.log.warn(`offer catalogue not refreshed: ${(err as Error).message}`);
      return this.cache?.offers ?? [];
    }
  }

  async live(now = new Date()) {
    return (await this.all()).filter((o) => new Date(o.startAt) <= now && now <= new Date(o.endAt));
  }
}
