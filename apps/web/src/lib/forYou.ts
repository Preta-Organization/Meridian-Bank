import { createClient } from "next-sanity";
import { cacheLife, cacheTag } from "next/cache";
import { ARTICLE_PHOTO, HERO_PHOTO, OFFER_PHOTO, PRODUCT_PHOTO, photo, type Photo } from "@/lib/images";
import { apiVersion, extraScopes, ownScope } from "@/sanity/env";

/* eslint-disable @typescript-eslint/no-explicit-any -- API replies are mapped field by field below */

/**
 * The cards of /for-you: one page filled by several tools, so that Preta can decide card by card who sees what.
 * Every card is always in the page. A card is a place of its own in Preta (its text tells Preta which item it is),
 * and a slot plan there shows it to a persona and hides it from everyone else. No plan or no Preta: it shows.
 *
 * A tool that does not answer, or an item that was unpublished, only leaves its own card out.
 */
export type ForYouCard = {
  /** "<tool>:<item id>", unique in the page. */
  id: string;
  source: string;
  title: string;
  text: string;
  href: string;
  label: string;
  image?: string;
};

const TIMEOUT_MS = 5000;

/** Built-in photos for items that have none in their own tool, by card id. A photo set in the tool wins. */
const CARD_PHOTO: Record<string, Photo | Photo[]> = {
  "sanity:offer-home-loan-festive": HERO_PHOTO.home,
  "sanity:t1-offer-voyager-lounge": [OFFER_PHOTO.Travel].flat()[1],
  "wordpress:9": [OFFER_PHOTO.Travel].flat()[0],
  "wordpress:10": PRODUCT_PHOTO.account,
  "wordpress:14": ARTICLE_PHOTO.Security,
};

/** Hosts a WordPress.com photo can come from; next.config.ts allows the same ones. */
const WORDPRESS_PHOTO_HOSTS = ["pretawptest.wordpress.com", "pretawptest.files.wordpress.com", "i0.wp.com"];

function wordpressPhoto(url: unknown): string | undefined {
  if (typeof url !== "string" || !URL.canParse(url)) return undefined;
  const u = new URL(url);
  return u.protocol === "https:" && WORDPRESS_PHOTO_HOSTS.includes(u.hostname) ? url : undefined;
}

async function json(url: string, headers?: Record<string, string>): Promise<any> {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—" };

/** WordPress sends titles and excerpts as HTML; the card shows plain text. */
export function plainText(html: unknown): string {
  return String(html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (all, dec, hex, name) =>
      dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (ENTITIES[name.toLowerCase()] ?? all))
    .replace(/\s+/g, " ")
    .trim();
}

/** Offers of one Sanity project, by document id. */
async function sanityOffers(scope: string, source: string, ids: string[]): Promise<ForYouCard[]> {
  const [projectId, dataset] = scope.split("/");
  const client = createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" });
  const docs = await client.fetch<any[]>(
    `*[_type == "offer" && _id in $ids]{ _id, title, description, "cta": cta{ label, href }, "image": image.asset->url }`,
    { ids },
  );
  return (docs ?? [])
    .filter((d) => d?.title && d?.cta?.href)
    .map((d) => ({ id: `sanity:${d._id}`, source, title: d.title, text: d.description ?? "", href: d.cta.href, label: d.cta.label ?? "Know more", image: d.image ?? undefined }));
}

/** Published posts of a WordPress.com site: public, no login. */
async function wordpressPosts(site: string, ids: string[]): Promise<ForYouCard[]> {
  const posts = await json(
    `https://public-api.wordpress.com/wp/v2/sites/${encodeURIComponent(site)}/posts?include=${ids.join(",")}&per_page=${ids.length}&_fields=id,title,excerpt,link,jetpack_featured_media_url`,
  );
  return (Array.isArray(posts) ? posts : [])
    .map((p: any) => ({ id: `wordpress:${p.id}`, source: "WordPress", title: plainText(p.title?.rendered), text: plainText(p.excerpt?.rendered), href: String(p.link ?? ""), label: "Read more", image: wordpressPhoto(p.jetpack_featured_media_url) }))
    .filter((c) => c.title && c.href.startsWith("https://"));
}

/** Entries of a Contentful space, read with its Delivery API token (published content only). No token: no cards. */
async function contentfulProducts(space: string, environment: string, ids: string[]): Promise<ForYouCard[]> {
  const token = process.env.CONTENTFUL_DELIVERY_TOKEN;
  if (!token) return [];
  const r = await json(
    `https://cdn.contentful.com/spaces/${space}/environments/${environment}/entries?sys.id[in]=${ids.join(",")}&include=1`,
    { Authorization: `Bearer ${token}` },
  );
  const files = new Map<string, string>((r.includes?.Asset ?? []).map((a: any) => [a.sys?.id, a.fields?.file?.url]));
  return (r.items ?? [])
    .map((e: any) => {
      const f = e.fields ?? {};
      const file = files.get(f.featuredProductImage?.sys?.id);
      return {
        id: `contentful:${e.sys?.id}`, source: "Contentful", title: String(f.name ?? ""), text: typeof f.description === "string" ? f.description : "",
        href: "/offers", label: "See card offers", ...(file?.startsWith("//images.ctfassets.net/") ? { image: `https:${file}` } : {}),
      };
    })
    .filter((c: ForYouCard) => c.title);
}

/** Every card, in the order the page shows them. */
export async function getForYouCards(): Promise<ForYouCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("offer", "for-you");
  const cardsTeam = extraScopes[0];
  const lists = await Promise.all(
    [
      ownScope ? sanityOffers(ownScope, "Sanity, Marketing", ["offer-home-loan-festive"]) : [],
      cardsTeam ? sanityOffers(cardsTeam, "Sanity, Cards team", ["t1-offer-voyager-lounge"]) : [],
      wordpressPosts("pretawptest.wordpress.com", ["9", "10", "14"]),
      contentfulProducts("pchs45twfx17", "master", ["3fDQVDPenkIxQ2hWnHauVM"]),
    ].map((p) => Promise.resolve(p).catch((e) => { console.error("[for-you]", String(e?.message ?? e)); return [] as ForYouCard[]; })),
  );
  return lists.flat().map((c) => ({ ...c, image: photo(c.image, undefined, CARD_PHOTO, c.id)?.src }));
}
