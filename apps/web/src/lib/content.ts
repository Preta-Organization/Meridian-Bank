import {
  articleBodies, articles as builtInArticles, branches as builtInBranches, categoryFaqs, CATEGORY_LABEL, CATEGORY_PATH, generalFaqs, legalPages, supportPages, findProduct, offerCatalogue, footerColumns, navigation as builtInNavigation, productHref, products,
  rateTables as builtInRateTables, siteSettings as builtInSettings,
  type Faq, type MenuItem, type MenuTab, type Product, type ProductCategory, type RateTable, type Segment,
} from "@meridian/content";
import { sanityConfigured } from "@/sanity/env";
import { sanityFetch } from "@/sanity/lib/fetch";
import {
  ARTICLES_QUERY, CATEGORY_QUERY, CHROME_QUERY, FAQS_QUERY, CHILD_SLUGS_QUERY, ARTICLE_QUERY, ARTICLE_SLUGS_QUERY, BRANCHES_QUERY, OFFER_QUERY, OFFER_SLUGS_QUERY, OFFERS_QUERY, PAGE_QUERY, PRODUCT_PATHS_QUERY, PRODUCT_QUERY, RATE_TABLES_QUERY,
  POPUPS_QUERY, SEGMENT_PRODUCTS_QUERY,
} from "@/sanity/queries";
import type { PopupView } from "@/components/layout/PopupHost";

/* eslint-disable @typescript-eslint/no-explicit-any -- GROQ results are mapped field by field below */

export type SiteChrome = {
  settings: typeof builtInSettings;
  navigation: Record<Segment, MenuTab[]>;
  footer: { title: string; links: MenuItem[] }[];
};

/** Header, footer and banner content: Sanity when it has them, the built-in content otherwise. */
export async function getSiteChrome(): Promise<SiteChrome> {
  const data = await sanityFetch<any>({
    query: CHROME_QUERY,
    tags: ["siteSettings", "navigation", "footer"],
    fallback: null,
  });

  const navigation = { ...builtInNavigation };
  for (const seg of data?.navigation ?? []) {
    if (seg?.segment && Array.isArray(seg.tabs) && seg.tabs.length) {
      navigation[seg.segment as Segment] = seg.tabs.map((t: any) => ({
        label: t.label,
        groups: (t.groups ?? []).map((g: any) => ({ title: g.title ?? "", items: (g.items ?? []).filter((i: any) => i?.href) })),
        ...(t.promo?.title && t.promo?.cta?.href ? { promo: t.promo } : {}),
      }));
    }
  }

  return {
    settings: { ...builtInSettings, ...Object.fromEntries(Object.entries(data?.settings ?? {}).filter(([, v]) => v)) },
    navigation,
    footer: data?.footer?.length ? data.footer : footerColumns,
  };
}

/** A page's sections from Sanity, or null when Sanity has no such page (the caller renders built-in content). */
export async function getPage(slug: string): Promise<{ _id?: string; title: string; description?: string; sections: any[] } | null> {
  return sanityFetch<any>({
    query: PAGE_QUERY,
    params: { slug },
    tags: ["page", `page:${slug}`, "product", "offer", "notice", "rateTable", "faq"],
    fallback: null,
  });
}

export async function getArticles(): Promise<{ title: string; category: string; excerpt: string; href: string; image?: string | null }[]> {
  return sanityFetch({ query: ARTICLES_QUERY, tags: ["article"], fallback: [] });
}

// ── Products ───────────────────────────────────────────────────────────────
// Built-in content is used only when Sanity is not set up. Once it is, Sanity is the only source:
// a product removed in Studio disappears from the site.

export type ProductView = Omit<Product, "rateTable" | "faqs" | "cta"> & {
  rateTable?: RateTable | null;
  faqs: Faq[];
  cta?: { label: string; href: string } | null;
};

export type ProductCardView = Pick<Product, "name" | "tagline" | "highlight" | "features" | "subCategory" | "slug"> & {
  href: string;
  category?: ProductCategory;
};

const RATE_ORDER = ["fd", "rd", "savings", "loan"];

function builtInView(p: Product): ProductView {
  return {
    ...p,
    rateTable: builtInRateTables.find((t) => t.kind === p.rateTable) ?? null,
    faqs: [...p.faqs, ...categoryFaqs[p.category]],
  };
}

const toCard = (p: Product): ProductCardView => ({
  name: p.name, tagline: p.tagline, highlight: p.highlight, features: p.features, subCategory: p.subCategory,
  slug: p.slug, href: productHref(p), category: p.category,
});

export async function getProduct(segment: string, category: ProductCategory, slug: string): Promise<ProductView | null> {
  const builtIn = findProduct(segment, category, slug);
  return sanityFetch<ProductView | null>({
    query: PRODUCT_QUERY,
    params: { segment, category, slug },
    tags: ["product", `product:${slug}`, "rateTable", "faq"],
    fallback: sanityConfigured ? null : builtIn ? builtInView(builtIn) : null,
  });
}

export async function getCategoryProducts(segment: string, category: ProductCategory): Promise<ProductCardView[]> {
  return sanityFetch<ProductCardView[]>({
    query: CATEGORY_QUERY,
    params: { segment, category },
    tags: ["product"],
    fallback: sanityConfigured ? [] : products.filter((p) => p.segment === segment && p.category === category).map(toCard),
  });
}

export async function getSegmentProducts(segment: string): Promise<ProductCardView[]> {
  return sanityFetch<ProductCardView[]>({
    query: SEGMENT_PRODUCTS_QUERY,
    params: { segment },
    tags: ["product"],
    fallback: sanityConfigured ? [] : products.filter((p) => p.segment === segment).map(toCard),
  });
}

/** Every product URL, for prerendering. Never empty: the built-in catalogue backs it up. */
export async function getProductPaths(): Promise<{ segment: string; category: string; slug: string }[]> {
  const fromSanity = await sanityFetch<{ segment: string; category: ProductCategory; slug: string }[]>({
    query: PRODUCT_PATHS_QUERY,
    tags: ["product"],
    fallback: [],
  });
  const list = fromSanity.length ? fromSanity : products;
  return list
    .filter((p) => p.segment && p.slug && CATEGORY_PATH[p.category])
    .map((p) => ({ segment: p.segment, category: CATEGORY_PATH[p.category], slug: p.slug }));
}

export async function getRateTables(): Promise<RateTable[]> {
  const tables = await sanityFetch<RateTable[]>({
    query: RATE_TABLES_QUERY,
    tags: ["rateTable"],
    fallback: sanityConfigured ? [] : builtInRateTables,
  });
  return [...tables].sort((a, b) => RATE_ORDER.indexOf(a.kind) - RATE_ORDER.indexOf(b.kind));
}

// ── Offers ─────────────────────────────────────────────────────────────────

export type OfferCardView = { title: string; partner: string; category: string; text: string; slug: string; endAt?: string; image?: string | null };

export type OfferView = OfferCardView & {
  description: string;
  code?: string;
  startAt?: string;
  terms?: string;
  cards: { name: string; href: string }[];
  cta?: { label: string; href: string } | null;
};

const builtInOfferCard = (o: (typeof offerCatalogue)[number]): OfferCardView => ({
  title: o.title, partner: o.partner, category: o.category, text: o.description, slug: o.slug, endAt: o.endAt,
});

export async function getOffers(): Promise<OfferCardView[]> {
  return sanityFetch<OfferCardView[]>({
    query: OFFERS_QUERY,
    tags: ["offer"],
    fallback: sanityConfigured ? [] : offerCatalogue.map(builtInOfferCard),
  });
}

export async function getOffer(slug: string): Promise<OfferView | null> {
  const o = offerCatalogue.find((x) => x.slug === slug);
  const builtIn: OfferView | null = o
    ? {
        ...builtInOfferCard(o), description: o.description, code: o.code, startAt: o.startAt, terms: o.terms.join("\n"), cta: o.cta,
        cards: o.cards.flatMap((c) => {
          const p = findProduct("personal", "card", c);
          return p ? [{ name: p.name, href: productHref(p) }] : [];
        }),
      }
    : null;
  return sanityFetch<OfferView | null>({
    query: OFFER_QUERY,
    params: { slug },
    tags: ["offer", `offer:${slug}`, "product"],
    fallback: sanityConfigured ? null : builtIn,
  });
}

/** Offer slugs for prerendering. Never empty: the built-in catalogue backs it up. */
export async function getOfferSlugs(): Promise<string[]> {
  const slugs = await sanityFetch<string[]>({ query: OFFER_SLUGS_QUERY, tags: ["offer"], fallback: [] });
  return slugs.length ? slugs : offerCatalogue.map((o) => o.slug);
}

// ── Help centre ────────────────────────────────────────────────────────────

export type FaqView = { question: string; answer: string; category: string };

export async function getAllFaqs(): Promise<FaqView[]> {
  const builtIn: FaqView[] = [
    ...(Object.keys(categoryFaqs) as ProductCategory[]).flatMap((c) => categoryFaqs[c].map((f) => ({ ...f, category: CATEGORY_LABEL[c] }))),
    ...products.flatMap((p) => p.faqs.map((f) => ({ ...f, category: CATEGORY_LABEL[p.category] }))),
    ...generalFaqs.flatMap((g) => g.items.map((f) => ({ ...f, category: g.category }))),
  ];
  return sanityFetch<FaqView[]>({ query: FAQS_QUERY, tags: ["faq"], fallback: sanityConfigured ? [] : builtIn });
}

/** Page slugs under a folder ("support/", "legal/"), without the folder, for prerendering. Never empty. */
export async function getChildSlugs(prefix: "support/" | "legal/"): Promise<string[]> {
  const fromSanity = await sanityFetch<string[]>({ query: CHILD_SLUGS_QUERY, params: { prefix }, tags: ["page"], fallback: [] });
  const builtIn = [...supportPages, ...legalPages].map((p) => p.slug).filter((s) => s.startsWith(prefix));
  return (fromSanity.length ? fromSanity : builtIn).map((s) => s.slice(prefix.length));
}

// ── Blog and branches ──────────────────────────────────────────────────────

export type ArticleView = { title: string; category: string; excerpt: string; publishedAt?: string; body?: any[]; slug: string };

export async function getArticle(slug: string): Promise<ArticleView | null> {
  const a = builtInArticles.find((x) => x.href.endsWith(`/${slug}`));
  const builtIn: ArticleView | null = a
    ? {
        title: a.title, category: a.category, excerpt: a.excerpt, slug,
        body: (articleBodies[slug] ?? []).map((t, i) => ({ _type: "block", _key: `b${i}`, style: "normal", markDefs: [], children: [{ _type: "span", _key: `s${i}`, text: t, marks: [] }] })),
      }
    : null;
  return sanityFetch<ArticleView | null>({ query: ARTICLE_QUERY, params: { slug }, tags: ["article", `article:${slug}`], fallback: sanityConfigured ? null : builtIn });
}

export async function getArticleSlugs(): Promise<string[]> {
  const slugs = await sanityFetch<string[]>({ query: ARTICLE_SLUGS_QUERY, tags: ["article"], fallback: [] });
  return slugs.length ? slugs : builtInArticles.map((a) => a.href.split("/").pop()!);
}

export type BranchView = (typeof builtInBranches)[number];

export async function getBranches(): Promise<BranchView[]> {
  return sanityFetch<BranchView[]>({ query: BRANCHES_QUERY, tags: ["branch"], fallback: sanityConfigured ? [] : builtInBranches });
}

/** Pop-ups marketing set up in Studio. Refreshed by the webhook (tag "popup"). */
export async function getPopups(): Promise<PopupView[]> {
  // "campaign" too: a pop-up's `managed` (Preta decides) changes when a campaign naming it is published.
  return sanityFetch({ query: POPUPS_QUERY, tags: ["popup", "campaign"], fallback: [] });
}
