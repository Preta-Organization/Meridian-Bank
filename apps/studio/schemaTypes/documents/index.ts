 import { defineArrayMember, defineField, defineType, type SlugIsUniqueValidator } from "sanity";
import { PRODUCT_CATEGORIES, SEGMENTS } from "../objects";
import { quickLink, sectionTypeNames } from "../sections";

const slugField = (source = "title") =>
  defineField({ name: "slug", type: "slug", options: { source, maxLength: 96 }, validation: (r) => r.required() });

const segmentField = defineField({
  name: "segment",
  type: "string",
  options: { list: SEGMENTS, layout: "radio", direction: "horizontal" },
  initialValue: "personal",
  validation: (r) => r.required(),
});

/** A page built from sections (home pages, landing pages, category pages). */
export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  groups: [{ name: "content", default: true }, { name: "seo", title: "SEO" }],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    slugField(),
    { ...segmentField, group: "content" },
    defineField({
      name: "sections",
      type: "array",
      group: "content",
      of: sectionTypeNames.map((type) => defineArrayMember({ type })),
    }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

/** Every bank product: accounts, deposits, cards, loans, investments, insurance. */
/** Product slugs repeat across segments (/personal/loans/home-loan, /nri/loans/home-loan), so uniqueness is per segment and category. */
const productSlugIsUnique: SlugIsUniqueValidator = async (slug, { document, getClient }) => {
  const id = (document?._id ?? "").replace(/^drafts\./, "");
  const count = await getClient({ apiVersion: "2026-12-01" }).fetch<number>(
    `count(*[_type == "product" && slug.current == $slug && segment == $segment && category == $category && !(_id in [$id, $draft])])`,
    { slug, segment: document?.segment ?? null, category: document?.category ?? null, id, draft: `drafts.${id}` },
  );
  return count === 0;
};

export const product = defineType({
  name: "product",
  title: "Product",
  type: "document",
  groups: [
    { name: "main", title: "Main", default: true },
    { name: "details", title: "Details" },
    { name: "card", title: "Card only" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "name", type: "string", group: "main", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "main",
      options: { source: "name", maxLength: 96, isUnique: productSlugIsUnique },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      group: "main",
      options: { list: PRODUCT_CATEGORIES },
      validation: (r) => r.required(),
    }),
    { ...segmentField, group: "main" },
    defineField({ name: "subCategory", title: "Sub-category", type: "string", group: "main", description: "e.g. Home loan, Savings account, Travel card" }),
    defineField({ name: "tagline", type: "string", group: "main" }),
    defineField({ name: "summary", type: "text", rows: 3, group: "main" }),
    defineField({ name: "image", type: "image", options: { hotspot: true }, group: "main" }),
    defineField({ name: "highlight", title: "Headline number", type: "string", group: "main", description: "e.g. 'Up to 7.25% p.a.' or '5X rewards'" }),
    defineField({ name: "features", type: "array", of: [{ type: "string" }], group: "details" }),
    defineField({ name: "fees", type: "array", of: [{ type: "keyValue" }], group: "details" }),
    defineField({ name: "rates", title: "Other rates", type: "array", of: [{ type: "keyValue" }], group: "details", description: "Card interest, cash fee and similar. Deposit, savings and loan rates come from the rate table below." }),
    defineField({
      name: "rateTable",
      type: "reference",
      to: [{ type: "rateTable" }],
      group: "details",
      description: "The official rate table this product shows. Rates are kept only there, never typed into the product.",
    }),
    defineField({ name: "eligibility", type: "array", of: [{ type: "string" }], group: "details" }),
    defineField({ name: "documents", title: "Documents required", type: "array", of: [{ type: "string" }], group: "details" }),
    defineField({ name: "faqs", type: "array", of: [{ type: "reference", to: [{ type: "faq" }] }], group: "details" }),
    defineField({ name: "primaryCta", title: "Main button", type: "link", group: "main" }),
    defineField({ name: "annualFee", type: "string", group: "card", hidden: ({ document }) => document?.category !== "card" }),
    defineField({ name: "cardNetwork", type: "string", group: "card", options: { list: ["Visa", "Mastercard", "RuPay", "Amex"] }, hidden: ({ document }) => document?.category !== "card" }),
    defineField({ name: "rewards", type: "array", of: [{ type: "string" }], group: "card", hidden: ({ document }) => document?.category !== "card" }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  preview: { select: { title: "name", subtitle: "category", media: "image" } },
});

export const rateTable = defineType({
  name: "rateTable",
  title: "Rate table",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "kind", type: "string", options: { list: ["fd", "rd", "savings", "loan"] }, validation: (r) => r.required() }),
    defineField({ name: "effectiveFrom", type: "date" }),
    defineField({ name: "rowHeader", title: "First column heading", type: "string", initialValue: "Tenure" }),
    defineField({ name: "generalHeader", title: "Rate column heading", type: "string", initialValue: "General" }),
    defineField({ name: "seniorHeader", title: "Senior citizen column heading", type: "string", description: "Leave empty to hide the column" }),
    defineField({ name: "note", type: "text", rows: 2 }),
    defineField({
      name: "rows",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "rateRow",
          fields: [
            defineField({ name: "tenure", type: "string" }),
            defineField({ name: "general", title: "General rate (%)", type: "number" }),
            defineField({ name: "senior", title: "Senior citizen rate (%)", type: "number" }),
          ],
          preview: { select: { title: "tenure", subtitle: "general" } },
        }),
      ],
    }),
  ],
});

export const offer = defineType({
  name: "offer",
  title: "Offer",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "category", type: "string", options: { list: ["Shopping", "Travel", "Dining", "Entertainment", "Loans", "Festive", "Fuel"] } }),
    defineField({ name: "partner", type: "string" }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({ name: "image", type: "image", options: { hotspot: true } }),
    defineField({ name: "cta", title: "Button on the offer page", type: "link" }),
    defineField({ name: "startAt", type: "datetime" }),
    defineField({ name: "endAt", type: "datetime" }),
    defineField({ name: "code", title: "Promo code", type: "string" }),
    defineField({
      name: "eligibleCards",
      title: "Works on these cards",
      type: "array",
      of: [{ type: "reference", to: [{ type: "product" }], options: { filter: 'category == "card"' } }],
      description: "Leave empty when any Meridian card or account works.",
    }),
    defineField({ name: "terms", type: "text", rows: 4, description: "One condition per line" }),
  ],
  preview: { select: { title: "title", subtitle: "partner", media: "image" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "category", type: "string", options: { list: ["Accounts", "Cards", "Loans", "Deposits", "Investments", "Insurance", "Net banking", "Security", "General"] } }),
  ],
  preview: { select: { title: "question", subtitle: "category" } },
});

export const branch = defineType({
  name: "branch",
  title: "Branch / ATM",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "kind", type: "string", options: { list: ["branch", "atm"] }, initialValue: "branch" }),
    defineField({ name: "city", type: "string" }),
    defineField({ name: "state", type: "string" }),
    defineField({ name: "address", type: "text", rows: 2 }),
    defineField({ name: "ifsc", title: "IFSC (demo)", type: "string", description: "Always starts with DEMO" }),
    defineField({ name: "location", type: "geopoint" }),
    defineField({ name: "hours", type: "string" }),
  ],
  preview: { select: { title: "name", subtitle: "city" } },
});

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "category", type: "string", options: { list: ["Saving", "Borrowing", "Investing", "Security", "Taxes", "News"] } }),
    defineField({ name: "excerpt", type: "text", rows: 2 }),
    defineField({ name: "cover", type: "image", options: { hotspot: true } }),
    defineField({ name: "author", type: "reference", to: [{ type: "person" }] }),
    defineField({ name: "publishedAt", type: "datetime" }),
    defineField({ name: "body", type: "blockContent" }),
  ],
  preview: { select: { title: "title", subtitle: "category", media: "cover" } },
});

export const notice = defineType({
  name: "notice",
  title: "Notice",
  type: "document",
  fields: [
    defineField({ name: "text", type: "string", validation: (r) => r.required() }),
    defineField({ name: "level", type: "string", options: { list: ["info", "warning", "regulatory"] }, initialValue: "info" }),
    defineField({ name: "link", type: "link" }),
    defineField({ name: "startAt", type: "datetime" }),
    defineField({ name: "endAt", type: "datetime" }),
  ],
  preview: { select: { title: "text", subtitle: "level" } },
});

export const popup = defineType({
  name: "popup",
  title: "Pop-up",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "body", type: "text", rows: 3 }),
    defineField({ name: "image", type: "image" }),
    defineField({ name: "cta", type: "link" }),
    defineField({ name: "trigger", type: "string", options: { list: ["load", "delay", "scroll", "exit"] }, initialValue: "delay" }),
    defineField({ name: "delaySeconds", type: "number", initialValue: 8, hidden: ({ document }) => document?.trigger !== "delay" }),
    defineField({ name: "pages", title: "Show on paths", type: "array", of: [{ type: "string" }], description: "e.g. / or /personal/cards/*" }),
    defineField({ name: "startAt", type: "datetime" }),
    defineField({ name: "endAt", type: "datetime" }),
  ],
});

/** The bank's departments, as each owns its own campaigns and targets. */
export const DEPARTMENTS = [
  { title: "Marketing", value: "marketing" },
  { title: "Regional marketing", value: "regional_marketing" },
  { title: "Cards", value: "cards" },
  { title: "Savings and deposits", value: "savings" },
  { title: "Home loans", value: "home_loans" },
  { title: "Personal loans", value: "personal_loans" },
  { title: "Vehicle finance", value: "vehicle_finance" },
  { title: "Wealth", value: "wealth" },
  { title: "Insurance", value: "insurance" },
  { title: "NRI banking", value: "nri" },
  { title: "Business banking", value: "business" },
  { title: "Digital banking", value: "digital" },
  { title: "Customer service", value: "customer_service" },
  { title: "Risk", value: "risk" },
  { title: "Compliance", value: "compliance" },
];

/** Where a campaign may appear. The site (and any personalisation layer) decides the final placement. */
export const PLACEMENTS = [
  { title: "Home page hero", value: "home_hero" },
  { title: "Home page quick actions", value: "quick_actions" },
  { title: "Product page banner", value: "product_banner" },
  { title: "Offers page", value: "offers_page" },
  { title: "Mega menu promo card", value: "menu_promo" },
  { title: "Notice bar", value: "notice_bar" },
  { title: "Pop-up", value: "popup" },
  { title: "NetBanking dashboard card", value: "netbanking_card" },
  { title: "NetBanking login page", value: "netbanking_login" },
  { title: "Email or SMS", value: "messaging" },
];

/** The customer groups a campaign is meant for (the same persona names the bank's core uses). */
export const CAMPAIGN_PERSONAS = [
  "student", "young_salaried", "family_home_buyer", "card_heavy", "hni", "senior_citizen",
  "nri", "small_business", "new_to_bank", "dormant", "churn_risk", "loan_seeker", "mass_affluent", "rural_core",
].map((p) => ({ title: p.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), value: p }));

/**
 * Customers a campaign must not reach. Each value is an attribute of the personalisation context
 * (docs/ATTRIBUTE_CONTRACT.md) that is true for the customers left out. Overdue borrowers
 * (`suppress_credit_offers`) are always left out of credit offers, so they are not listed here.
 */
export const CAMPAIGN_EXCLUSIONS = [
  { title: "Already has a home loan", value: "has_home_loan" },
  { title: "Already has a personal loan", value: "has_personal_loan" },
  { title: "Already has a vehicle loan", value: "has_vehicle_loan" },
  { title: "Already has a credit card", value: "has_credit_card" },
  { title: "Already has a fixed deposit", value: "has_fd" },
  { title: "Already has a salary account", value: "has_salary_account" },
  { title: "Already invests through a SIP", value: "has_sip" },
  { title: "Already has insurance", value: "has_insurance" },
];

const FREQUENCY_PERIODS = [
  { title: "Day", value: "day" },
  { title: "Week", value: "week" },
  { title: "Month", value: "month" },
  { title: "Whole campaign", value: "campaign" },
];

const CAMPAIGN_CITIES = [
  "Mumbai", "Pune", "Delhi", "Bengaluru", "Chennai", "Hyderabad", "Kolkata", "Ahmedabad",
  "Jaipur", "Lucknow", "Kochi", "Indore",
];

/**
 * A campaign groups what one department runs for one goal over a period (for example "Diwali 2026": a
 * home banner, two offers and a pop-up). It records the owner, kind, dates, intended placements and
 * audience; the items themselves stay their own documents.
 */
/**
 * A customer persona as the bank names it: who they are, what they want, and the signals that usually point to
 * them. Content only: who really belongs to a persona is decided by the bank's own data (core banking, CRM) or by
 * the personalisation layer (Preta). Campaigns point at personas with `targetPersonas`.
 * `key` is the persona's stable name, the same one the bank's core and the older `personas` list use.
 */
export const PERSONA_GROUPS = [
  { title: "Life stage", value: "life_stage" },
  { title: "Wealth / income", value: "wealth" },
  { title: "Product interest", value: "product_interest" },
  { title: "Relationship (lifecycle)", value: "relationship" },
  { title: "Segment (who they are)", value: "segment" },
];

export const persona = defineType({
  name: "persona",
  title: "Persona",
  type: "document",
  groups: [
    { name: "who", title: "Who", default: true },
    { name: "signals", title: "Signals" },
  ],
  fields: [
    defineField({ name: "name", type: "string", group: "who", validation: (r) => r.required().max(60) }),
    defineField({
      name: "key",
      type: "slug",
      group: "who",
      description: "Stable name used by the bank's systems and by campaigns, e.g. card_heavy. Do not change once used.",
      options: {
        source: "name",
        maxLength: 40,
        slugify: (input: string) => input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40),
      },
      validation: (r) =>
        r.required().custom((v?: { current?: string }) =>
          !v?.current || /^[a-z][a-z0-9_]{1,39}$/.test(v.current) ? true : "Lower case letters, numbers and _ only, starting with a letter."),
    }),
    defineField({
      name: "group",
      title: "Kind of persona",
      type: "string",
      group: "who",
      options: { list: PERSONA_GROUPS, layout: "radio" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "description", title: "Who they are", type: "text", rows: 3, group: "who", validation: (r) => r.required().max(400) }),
    defineField({
      name: "needs",
      title: "What they want from the bank",
      type: "array",
      group: "who",
      of: [{ type: "string" }],
      description: "A few short lines, e.g. 'Rewards on travel'.",
    }),
    defineField({
      name: "products",
      title: "Products that fit",
      type: "array",
      group: "who",
      of: [defineArrayMember({ type: "reference", to: [{ type: "product" }] })],
    }),
    defineField({
      name: "signals",
      title: "How to recognise them on the site",
      type: "array",
      group: "signals",
      of: [{ type: "string" }],
      description:
        "Hints for the personalisation team, in words, e.g. 'Viewed card pages 3+ times in 30 days'. The real rule is built and approved in the personalisation layer.",
    }),
    defineField({
      name: "sensitive",
      title: "Uses regulated or sensitive data",
      type: "boolean",
      group: "signals",
      initialValue: false,
      description: "Tick when telling this persona apart needs age, gender, health or similar data. Such a persona needs compliance sign-off and the customer's consent.",
    }),
    defineField({ name: "owner", title: "Owner team", type: "string", group: "who", options: { list: DEPARTMENTS } }),
  ],
  preview: {
    select: { title: "name", key: "key.current", group: "group" },
    prepare: ({ title, key, group }) => ({ title, subtitle: [key, group?.replace(/_/g, " ")].filter(Boolean).join(" · ") }),
  },
});

export const campaign = defineType({
  name: "campaign",
  title: "Campaign",
  type: "document",
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "audience", title: "Audience" },
    { name: "content", title: "Content" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "basics", validation: (r) => r.required().max(80) }),
    slugField(),
    defineField({
      name: "department",
      type: "string",
      group: "basics",
      options: { list: DEPARTMENTS },
      description: "The team that owns this campaign and its targets.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "owner", title: "Owner", type: "string", group: "basics", description: "Name of the person responsible (no email or phone)." }),
    defineField({
      name: "kind",
      type: "string",
      group: "basics",
      options: {
        list: [
          { title: "Promotional (needs marketing consent)", value: "promotional" },
          { title: "Service (helps with a task the customer is doing)", value: "service" },
          { title: "Regulatory (must be shown)", value: "regulatory" },
        ],
        layout: "radio",
      },
      initialValue: "promotional",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "objective",
      type: "string",
      group: "basics",
      options: {
        list: [
          { title: "Acquire new customers", value: "acquisition" },
          { title: "Cross-sell to existing customers", value: "cross_sell" },
          { title: "Activate a product", value: "activation" },
          { title: "Keep customers (retention)", value: "retention" },
          { title: "Bring back inactive customers", value: "reactivation" },
          { title: "Service or awareness", value: "awareness" },
        ],
      },
    }),
    defineField({ name: "startAt", type: "datetime", group: "basics", validation: (r) => r.required() }),
    defineField({
      name: "endAt",
      type: "datetime",
      group: "basics",
      validation: (r) =>
        r.required().custom((end, ctx) => {
          const start = (ctx.document as { startAt?: string } | undefined)?.startAt;
          return !end || !start || end > start ? true : "The end must be after the start.";
        }),
    }),
    defineField({
      name: "placements",
      title: "Where it may appear",
      type: "array",
      group: "basics",
      of: [{ type: "string" }],
      options: { list: PLACEMENTS },
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: "segments",
      type: "array",
      group: "audience",
      of: [{ type: "string" }],
      options: { list: SEGMENTS },
      description: "Leave empty for every segment.",
    }),
    defineField({
      name: "targetPersonas",
      title: "Meant for these personas",
      type: "array",
      group: "audience",
      of: [defineArrayMember({ type: "reference", to: [{ type: "persona" }] })],
      description: "Pick from Personas. Leave empty for everyone. The site or personalisation layer makes the final choice.",
    }),
    defineField({
      name: "personas",
      title: "Meant for these customers (names, older list)",
      type: "array",
      group: "audience",
      of: [{ type: "string" }],
      options: { list: CAMPAIGN_PERSONAS },
      description: "Leave empty for everyone. The site or personalisation layer makes the final choice.",
    }),
    defineField({
      name: "cities",
      title: "Regions (cities)",
      type: "array",
      group: "audience",
      of: [{ type: "string" }],
      options: { list: CAMPAIGN_CITIES },
      description: "Leave empty for every city. For regional campaigns such as a festival.",
    }),
    defineField({
      name: "excludeCustomers",
      title: "Do not show to",
      type: "array",
      group: "audience",
      of: [{ type: "string" }],
      options: { list: CAMPAIGN_EXCLUSIONS },
      description:
        "Customers who should never see this campaign, for example people who already have the product. Customers with an overdue loan never see credit offers, whatever is picked here.",
    }),
    defineField({
      name: "frequencyCap",
      title: "How often one person sees it",
      type: "object",
      group: "audience",
      description: "Leave empty for no limit.",
      options: { columns: 2 },
      fields: [
        defineField({
          name: "maxShows",
          title: "At most (times)",
          type: "number",
          validation: (r) => r.integer().min(1).max(50),
        }),
        defineField({
          name: "per",
          title: "Per",
          type: "string",
          options: { list: FREQUENCY_PERIODS },
          initialValue: "week",
        }),
      ],
      validation: (r) =>
        r.custom((cap?: { maxShows?: number; per?: string }) => {
          if (!cap?.maxShows && !cap?.per) return true;
          if (!cap.maxShows) return "Say how many times, or clear this field.";
          if (!cap.per) return "Pick a day, week, month or the whole campaign.";
          return true;
        }),
    }),
    defineField({
      name: "items",
      title: "Content in this campaign",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "reference", to: [{ type: "offer" }, { type: "popup" }, { type: "notice" }, { type: "page" }, { type: "product" }, { type: "quickActionSet" }] })],
      description: "The offers, pop-ups, notices, pages and quick action sets this campaign runs.",
    }),
    defineField({ name: "notes", type: "text", rows: 3, group: "content", description: "Internal notes for the team. Not shown on the site." }),
  ],
  preview: {
    select: { title: "title", department: "department", kind: "kind", start: "startAt", end: "endAt" },
    prepare: ({ title, department, kind, start, end }) => {
      const dept = DEPARTMENTS.find((d) => d.value === department)?.title ?? "No department";
      const day = (v?: string) => (v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "?");
      return { title, subtitle: `${dept} · ${kind ?? ""} · ${day(start)} to ${day(end)}` };
    },
  },
  orderings: [{ title: "Start date, newest", name: "startDesc", by: [{ field: "startAt", direction: "desc" }] }],
});

/**
 * A short list of links that can replace the home page's "What would you like to do today?" for some visitors,
 * for example "Car loan visitors": Car Loan, Personal Loan, Pay Bills. Put it in a campaign that may appear in
 * "Home page quick actions"; the personalisation layer (Preta) decides who sees it. Everyone else keeps the
 * links of the home page itself.
 */
export const quickActionSet = defineType({
  name: "quickActionSet",
  title: "Quick action set",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", description: "Internal name, e.g. Car loan visitors. Not shown on the site.", validation: (r) => r.required().max(80) }),
    defineField({ name: "links", type: "array", of: [quickLink], validation: (r) => r.required().min(1).max(8) }),
  ],
  preview: {
    select: { title: "title", links: "links" },
    prepare: ({ title, links }) => ({ title, subtitle: Object.values((links ?? {}) as Record<string, { label?: string }>).map((l) => l?.label).filter(Boolean).join(", ") }),
  },
});

export const person = defineType({
  name: "person",
  title: "Person",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "bio", type: "text", rows: 3 }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});

// ── Singletons (one document each) ─────────────────────────────────────────

const menuItem = defineArrayMember({
  type: "object",
  name: "menuItem",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "href", type: "string", validation: (r) => r.required() }),
    defineField({ name: "badge", type: "string", description: "Optional, e.g. NEW" }),
  ],
});

export const navigation = defineType({
  name: "navigation",
  title: "Navigation (mega menu)",
  type: "document",
  fields: [
    defineField({
      name: "segments",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "segmentMenu",
          fields: [
            { ...segmentField, name: "segment" },
            defineField({
              name: "tabs",
              title: "Top menu items",
              type: "array",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "menuTab",
                  fields: [
                    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
                    defineField({
                      name: "groups",
                      type: "array",
                      of: [
                        defineArrayMember({
                          type: "object",
                          name: "menuGroup",
                          fields: [
                            defineField({ name: "title", type: "string" }),
                            defineField({ name: "items", type: "array", of: [menuItem] }),
                          ],
                        }),
                      ],
                    }),
                    defineField({ name: "promo", title: "Promo card", type: "object", fields: [
                      defineField({ name: "title", type: "string" }),
                      defineField({ name: "text", type: "string" }),
                      defineField({ name: "cta", type: "link" }),
                    ] }),
                  ],
                }),
              ],
            }),
          ],
          preview: { select: { title: "segment" } },
        }),
      ],
    }),
  ],
});

export const footer = defineType({
  name: "footer",
  title: "Footer",
  type: "document",
  fields: [
    defineField({
      name: "columns",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "footerColumn",
          fields: [
            defineField({ name: "title", type: "string" }),
            defineField({ name: "links", type: "array", of: [{ type: "link" }] }),
          ],
        }),
      ],
    }),
    defineField({ name: "legalText", type: "text", rows: 3 }),
  ],
});

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "bankName", type: "string", initialValue: "Meridian Demo Bank" }),
    defineField({
      name: "demoBanner",
      type: "string",
      initialValue: "Demo website. This is not a real bank. Do not enter any real information.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "customerCare", type: "string" }),
    defineField({ name: "fraudHelpline", type: "string" }),
  ],
});

export const singletonTypes = ["siteSettings", "navigation", "footer"];

export const documentTypes = [
  page, product, rateTable, offer, persona, campaign, faq, branch, article, notice, popup, quickActionSet, person,
  navigation, footer, siteSettings,
];
