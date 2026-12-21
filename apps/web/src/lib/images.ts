/**
 * Built-in photos (apps/web/public/images, free Unsplash License; credits in CREDITS.md).
 * Like a bank's DAM: the CMS image wins when an editor has set one in Sanity; these are the defaults,
 * chosen by what the content is about (hero art, offer category, product category, article category).
 */
export type Photo = { src: string; alt: string };

const p = (file: string, alt: string): Photo => ({ src: `/images/${file}.jpg`, alt });

export const HERO_PHOTO: Record<string, Photo> = {
  home: p("hero-home-loan", "A family of four smiling together at home"),
  travel: p("hero-travel-card", "A traveller with a suitcase watching a plane take off"),
  deposit: p("hero-deposit", "A smiling couple in traditional clothes"),
  card: p("hero-savings", "Two friends laughing at something on a phone"),
};

/** Categories with many offers get several photos; each offer keeps the same one (picked from its title). */
export const OFFER_PHOTO: Record<string, Photo | Photo[]> = {
  Shopping: [
    p("offer-shopping", "A hand holding colourful shopping bags"),
    p("offer-shopping-2", "Shopping bags held up with a thumbs up"),
    p("offer-shopping-3", "A woman carrying a paper shopping bag"),
  ],
  Travel: [
    p("offer-travel", "Sunset seen from an aeroplane window"),
    p("offer-travel-2", "Travellers with luggage in an airport terminal"),
  ],
  Dining: p("offer-dining", "Butter chicken, rice and rotis on a table"),
  Entertainment: p("offer-entertainment", "An audience in a cinema hall"),
  Festive: p("offer-festive", "Lit clay diyas with flower petals"),
  Fuel: p("offer-fuel", "Filling a car with fuel"),
  Loans: p("offer-loans", "A hand holding out new car keys"),
};

export const PRODUCT_PHOTO: Record<string, Photo> = {
  account: p("product-account", "A mother and daughter laughing on a sofa"),
  card: p("product-card", "A woman paying online with her card and phone"),
  deposit: p("product-deposit", "A glass jar of coins with a small plant growing"),
  insurance: p("product-insurance", "A family of five standing together"),
  investment: p("product-investment", "Someone reviewing investments on a laptop"),
  loan: p("product-loan", "New cars in a showroom"),
};

export const ARTICLE_PHOTO: Record<string, Photo> = {
  Borrowing: p("article-borrowing", "A woman planning her finances at a desk"),
  Investing: p("article-investing", "Coins dropping into a piggy bank"),
  Security: p("article-security", "A woman on a phone call at her desk"),
};

export const APP_PHOTO = p("app-banking", "A woman smiling at her phone, holding a bank card");
export const FRAUD_PHOTO = p("fraud-call", "A man looking down at his phone");

/** The CMS image if there is one, otherwise the built-in photo for this key (`seed` picks among several). */
export function photo(
  cmsUrl: string | null | undefined,
  alt: string | undefined,
  table: Record<string, Photo | Photo[]>,
  key: string | undefined,
  fallback?: Photo,
  seed = "",
): Photo | undefined {
  if (cmsUrl) return { src: cmsUrl, alt: alt ?? "" };
  const hit = key ? table[key] : undefined;
  if (!hit) return fallback;
  if (!Array.isArray(hit)) return hit;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return hit[h % hit.length];
}
