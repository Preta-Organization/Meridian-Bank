/**
 * Seeds the Sanity dataset from @meridian/content.
 *
 *   cd apps/studio && npx sanity login      (once)
 *   npm run seed                            (= sanity exec scripts/seed.ts --with-user-token)
 *
 * IDs use "-", never ".": Sanity keeps documents whose _id contains a dot private (not readable
 * by the public API the website uses).
 *
 * Idempotent: every document has a fixed _id and is written with createOrReplace, so running it
 * again resets the seeded documents to the built-in content (edits made in Studio to them are lost;
 * documents created in Studio are untouched).
 */
import {
  articleBodies, articles, branches, categoryFaqs, companyPages, generalFaqs, legalPages, offerCatalogue, supportPages, footerColumns, heroSlides, navigation, notices, productHref, productId, products,
  productTabs, quickLinks, rateStrip, rateTables, SEGMENTS, siteSettings, stats, type ProductCategory,
} from "@meridian/content";
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2026-12-01" });

type Doc = { _id: string; _type: string; [k: string]: unknown };

let n = 0;
const key = () => `k${(n++).toString(36)}`;
const ref = (id: string) => ({ _type: "reference", _ref: id, _key: key() });
const link = (l?: { label: string; href: string }) => (l ? { _type: "link", label: l.label, href: l.href } : undefined);
const slug = (s: string) => ({ _type: "slug", current: s });
const lastSegment = (href: string) => href.split("?")[0].split("/").filter(Boolean).pop() || "item";

const FAQ_CATEGORY: Record<ProductCategory, string> = {
  account: "Accounts", deposit: "Deposits", card: "Cards", loan: "Loans", investment: "Investments", insurance: "Insurance",
};

const docs: Doc[] = [];

// ── Singletons ────────────────────────────────────────────────────────────
docs.push({ _id: "siteSettings", _type: "siteSettings", ...siteSettings });

docs.push({
  _id: "navigation",
  _type: "navigation",
  segments: SEGMENTS.map((s) => ({
    _key: key(),
    _type: "segmentMenu",
    segment: s.value,
    tabs: navigation[s.value].map((t) => ({
      _key: key(),
      _type: "menuTab",
      label: t.label,
      groups: t.groups.map((g) => ({
        _key: key(),
        _type: "menuGroup",
        title: g.title,
        items: g.items.map((i) => ({ _key: key(), _type: "menuItem", label: i.label, href: i.href, ...(i.badge ? { badge: i.badge } : {}) })),
      })),
      ...(t.promo ? { promo: { title: t.promo.title, text: t.promo.text, cta: link(t.promo.cta) } } : {}),
    })),
  })),
});

docs.push({
  _id: "footer",
  _type: "footer",
  columns: footerColumns.map((c) => ({
    _key: key(),
    _type: "footerColumn",
    title: c.title,
    links: c.links.map((l) => ({ _key: key(), ...link(l) })),
  })),
});

// ── Rate tables, FAQ library, products ─────────────────────────────────
for (const t of rateTables) {
  docs.push({
    _id: `rateTable-${t.kind}`,
    _type: "rateTable",
    title: t.title,
    kind: t.kind,
    effectiveFrom: t.effectiveFrom,
    rowHeader: t.rowHeader,
    generalHeader: t.generalHeader,
    ...(t.seniorHeader ? { seniorHeader: t.seniorHeader } : {}),
    note: t.note,
    rows: t.rows.map((r) => ({ _key: key(), _type: "rateRow", ...r })),
  });
}

const sharedFaqIds = Object.fromEntries(
  (Object.keys(categoryFaqs) as ProductCategory[]).map((c) => [
    c,
    categoryFaqs[c].map((f, i) => {
      const id = `faq-${c}-${i + 1}`;
      docs.push({ _id: id, _type: "faq", question: f.question, answer: f.answer, category: FAQ_CATEGORY[c] });
      return id;
    }),
  ]),
) as Record<ProductCategory, string[]>;

const kv = (rows: { label: string; value: string }[]) => rows.map((r) => ({ _key: key(), _type: "keyValue", ...r }));

for (const p of products) {
  const id = productId(p);
  const ownFaqIds = p.faqs.map((f, i) => {
    const faqId = `faq-${id.replace(/^product-/, "")}-${i + 1}`;
    docs.push({ _id: faqId, _type: "faq", question: f.question, answer: f.answer, category: FAQ_CATEGORY[p.category] });
    return faqId;
  });
  docs.push({
    _id: id,
    _type: "product",
    name: p.name,
    slug: slug(p.slug),
    category: p.category,
    segment: p.segment,
    ...(p.subCategory ? { subCategory: p.subCategory } : {}),
    tagline: p.tagline,
    summary: p.summary,
    highlight: p.highlight,
    features: p.features,
    fees: kv(p.fees),
    rates: kv(p.rates),
    ...(p.rateTable ? { rateTable: { _type: "reference", _ref: `rateTable-${p.rateTable}` } } : {}),
    eligibility: p.eligibility,
    documents: p.documents,
    faqs: [...ownFaqIds, ...sharedFaqIds[p.category]].map(ref),
    primaryCta: link(p.cta),
    ...(p.annualFee ? { annualFee: p.annualFee } : {}),
    ...(p.cardNetwork ? { cardNetwork: p.cardNetwork } : {}),
    ...(p.rewards ? { rewards: p.rewards } : {}),
  });
}

for (const g of generalFaqs) {
  g.items.forEach((f, i) => {
    docs.push({ _id: `faq-${g.key}-${i + 1}`, _type: "faq", question: f.question, answer: f.answer, category: g.category });
  });
}

/** Home page tiles point at catalogue products by their page URL. */
const idByHref = new Map(products.map((p) => [productHref(p), productId(p)]));
const productIdsByTab = productTabs.map((tab) =>
  tab.products.map((p) => {
    const id = idByHref.get(p.href);
    if (!id) throw new Error(`Home tile "${p.name}" links to ${p.href}, which is not in the product catalogue`);
    return id;
  }),
);

// ── Offers, notices, rates, articles ─────────────────────────────────────
const offerIds = offerCatalogue.map((o) => {
  const id = `offer-${o.slug}`;
  docs.push({
    _id: id, _type: "offer", title: o.title, slug: slug(o.slug), category: o.category, partner: o.partner,
    description: o.description, cta: link(o.cta), startAt: o.startAt, endAt: o.endAt,
    ...(o.code ? { code: o.code } : {}),
    eligibleCards: o.cards.map((c) => ref(`product-${c}`)),
    terms: o.terms.join("\n"),
  });
  return id;
});

const noticeIds = notices.map((x, i) => {
  const id = `notice-${i + 1}`;
  docs.push({ _id: id, _type: "notice", text: x.text, level: x.level });
  return id;
});


for (const a of articles) {
  docs.push({
    _id: `article-${lastSegment(a.href)}`, _type: "article", title: a.title, slug: slug(lastSegment(a.href)),
    category: a.category, excerpt: a.excerpt, publishedAt: "2026-12-01T09:00:00Z",
  });
}

// ── Home page ────────────────────────────────────────────────────────────
const section = (type: string, fields: Record<string, unknown>) => ({ _key: key(), _type: type, ...fields });

docs.push({
  _id: "page-home",
  _type: "page",
  title: "Home (Personal)",
  slug: slug("home"),
  segment: "personal",
  sections: [
    section("heroCarousel", {
      slides: heroSlides.map((s) => ({
        _key: key(), _type: "heroSlide", eyebrow: s.eyebrow, title: s.title, text: s.text, theme: s.theme, art: s.art,
        cta: link(s.cta), ...(s.secondaryCta ? { secondaryCta: link(s.secondaryCta) } : {}),
      })),
    }),
    section("quickLinks", { items: quickLinks.map((q) => ({ _key: key(), _type: "quickLink", ...q })) }),
    section("noticeStrip", { notices: noticeIds.map(ref) }),
    section("productTiles", {
      heading: "Banking that fits every stage of life",
      tabs: productTabs.map((t, i) => ({ _key: key(), _type: "productTab", label: t.label, products: productIdsByTab[i].map(ref) })),
    }),
    section("rateStrip", { items: rateStrip.map((r) => ({ _key: key(), _type: "keyValue", ...r })) }),
    section("rateTableSection", { heading: "Plan with real numbers", table: { _type: "reference", _ref: "rateTable-fd" } }),
    section("offerCarousel", { heading: "Deals on your Meridian cards", offers: offerIds.slice(0, 6).map(ref), viewAll: link({ label: "View all offers", href: "/offers" }) }),
    section("appDownload", {
      heading: "400+ services. One app.",
      text: "Meridian Mobile",
      points: ["Open an FD in 2 taps", "Pay any bill, recharge, or FASTag", "Block, unblock and set limits on cards", "Track spends by category"],
    }),
    section("stats", { heading: "Why Meridian", items: stats.map((s) => ({ _key: key(), _type: "keyValue", ...s })) }),
    section("ctaBanner", {
      title: "Be safe from fraud",
      text: "Meridian will never ask for your OTP, PIN, CVV or password. Do not share them with anyone, even if the caller says they are from the bank.",
      cta: link({ label: "Report fraud", href: "/support/report-fraud" }),
    }),
    section("blogTeaser", { heading: "Money matters", count: 3 }),
  ],
});

// ── Help centre pages (built from sections) ──────────────────────────────
const block = (text: string, style = "normal") => ({
  _key: key(), _type: "block", style, markDefs: [],
  children: [{ _key: key(), _type: "span", text, marks: [] }],
});

for (const pg of [...supportPages, ...companyPages, ...legalPages]) {
  docs.push({
    _id: `page-${pg.slug.replace(/\//g, "-")}`,
    _type: "page",
    title: pg.title,
    slug: slug(pg.slug),
    segment: "personal",
    seo: { _type: "seo", title: pg.title, description: pg.description },
    sections: pg.sections.map((s) => {
      switch (s.type) {
        case "pageHero":
          return section("pageHero", { eyebrow: s.eyebrow, title: s.title, text: s.text, tone: s.tone ?? "navy", ...(s.cta ? { cta: link(s.cta) } : {}) });
        case "infoCards":
          return section("infoCards", { heading: s.heading, items: s.items.map((it) => ({ _key: key(), _type: "infoCard", ...it })) });
        case "steps":
          return section("steps", {
            heading: s.heading, ...(s.intro ? { intro: s.intro } : {}),
            items: s.items.map((it) => ({ _key: key(), _type: "step", title: it.title, text: it.text, ...(it.cta ? { cta: link(it.cta) } : {}) })),
          });
        case "faqBlock":
          return section("faqBlock", { heading: s.heading, faqs: s.faqs.map(ref) });
        case "featureGrid":
          return section("featureGrid", { heading: s.heading, items: s.items.map((it) => ({ _key: key(), _type: "feature", ...it })) });
        case "ctaBanner":
          return section("ctaBanner", { title: s.title, text: s.text, ...(s.cta ? { cta: link(s.cta) } : {}) });
        case "richText":
          return section("richText", { heading: s.heading, body: s.paragraphs.map((t) => block(t)) });
      }
    }),
  });
}

// Article bodies and branches
for (const d of docs) {
  if (d._type !== "article") continue;
  const body = articleBodies[(d.slug as { current: string }).current];
  if (body) d.body = body.map((t) => block(t));
}
for (const b of branches) {
  docs.push({
    _id: b.id, _type: "branch", name: b.name, kind: b.kind, city: b.city, state: b.state, address: b.address,
    ...(b.ifsc ? { ifsc: b.ifsc } : {}), hours: b.hours, location: { _type: "geopoint", lat: b.lat, lng: b.lng },
  });
}

async function main() {
  const { projectId, dataset } = client.config();
  console.log(`Seeding ${docs.length} documents into ${projectId}/${dataset}…`);
  // Remove documents an earlier version of this script created with dotted (private) ids.
  const stale = await client.fetch<string[]>(
    `*[_id in path("product.*") || _id in path("offer.*") || _id in path("notice.*") || _id in path("article.*") || _id in ["rateTable.fd", "page.home"]]._id`,
  );
  const tx = client.transaction();
  for (const d of docs) tx.createOrReplace(d);
  for (const id of stale) tx.delete(id);
  if (stale.length) console.log(`Removing ${stale.length} old documents with dotted ids`);
  await tx.commit({ visibility: "async" });
  const byType = docs.reduce<Record<string, number>>((acc, d) => ((acc[d._type] = (acc[d._type] || 0) + 1), acc), {});
  console.log("Done:", byType);
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
