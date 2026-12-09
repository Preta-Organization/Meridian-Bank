import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Page-builder sections. A `page` is an ordered list of these.
 * Every section has an optional `anchor` so a link can jump to it.
 */
const anchor = defineField({ name: "anchor", type: "string", description: "Optional id for #links" });
const heading = defineField({ name: "heading", type: "string" });

export const heroCarousel = defineType({
  name: "heroCarousel",
  title: "Hero carousel",
  type: "object",
  fields: [
    defineField({
      name: "slides",
      type: "array",
      validation: (r) => r.min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "heroSlide",
          fields: [
            defineField({ name: "eyebrow", type: "string" }),
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "text", type: "string" }),
            defineField({ name: "image", type: "image", options: { hotspot: true } }),
            defineField({ name: "theme", type: "string", options: { list: ["navy", "teal", "sunrise", "plum"] }, initialValue: "navy" }),
            defineField({ name: "art", title: "Illustration", type: "string", options: { list: ["home", "card", "deposit", "travel"] }, initialValue: "home" }),
            defineField({ name: "cta", type: "link" }),
            defineField({ name: "secondaryCta", type: "link" }),
          ],
          preview: { select: { title: "title", subtitle: "eyebrow", media: "image" } },
        }),
      ],
    }),
    anchor,
  ],
  preview: { prepare: () => ({ title: "Hero carousel" }) },
});

export const quickLinks = defineType({
  name: "quickLinks",
  title: "Quick actions",
  type: "object",
  fields: [
    defineField({
      name: "items",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "quickLink",
          fields: [
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
            defineField({ name: "href", type: "string", validation: (r) => r.required() }),
            defineField({
              name: "icon",
              type: "string",
              options: { list: ["account", "card", "home", "loan", "deposit", "bill", "car", "education", "invest", "insurance", "forex", "branch"] },
            }),
          ],
        }),
      ],
    }),
    anchor,
  ],
  preview: { prepare: () => ({ title: "Quick actions" }) },
});

export const productTiles = defineType({
  name: "productTiles",
  title: "Product tabs",
  type: "object",
  fields: [
    heading,
    defineField({
      name: "tabs",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "productTab",
          fields: [
            defineField({ name: "label", type: "string" }),
            defineField({ name: "products", type: "array", of: [{ type: "reference", to: [{ type: "product" }] }] }),
          ],
        }),
      ],
    }),
    anchor,
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Product tabs" }) },
});

export const offerCarousel = defineType({
  name: "offerCarousel",
  title: "Offers carousel",
  type: "object",
  fields: [
    heading,
    defineField({ name: "offers", type: "array", of: [{ type: "reference", to: [{ type: "offer" }] }] }),
    defineField({ name: "viewAll", type: "link" }),
    anchor,
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Offers carousel" }) },
});

export const rateStrip = defineType({
  name: "rateStrip",
  title: "Rates strip",
  type: "object",
  fields: [
    defineField({ name: "items", type: "array", of: [{ type: "keyValue" }] }),
    anchor,
  ],
  preview: { prepare: () => ({ title: "Rates strip" }) },
});

export const rateTableSection = defineType({
  name: "rateTableSection",
  title: "Rate table",
  type: "object",
  fields: [heading, defineField({ name: "table", type: "reference", to: [{ type: "rateTable" }] }), anchor],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Rate table" }) },
});

export const featureGrid = defineType({
  name: "featureGrid",
  title: "Feature grid",
  type: "object",
  fields: [
    heading,
    defineField({
      name: "items",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "feature",
          fields: [defineField({ name: "title", type: "string" }), defineField({ name: "text", type: "string" })],
        }),
      ],
    }),
    anchor,
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Feature grid" }) },
});

export const comparisonTable = defineType({
  name: "comparisonTable",
  title: "Product comparison",
  type: "object",
  fields: [heading, defineField({ name: "products", type: "array", of: [{ type: "reference", to: [{ type: "product" }] }] }), anchor],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Product comparison" }) },
});

export const calculator = defineType({
  name: "calculator",
  title: "Calculator",
  type: "object",
  fields: [
    heading,
    defineField({ name: "kind", type: "string", options: { list: ["emi", "fd", "rd", "sip", "homeLoanEligibility"] }, validation: (r) => r.required() }),
    anchor,
  ],
  preview: { select: { title: "kind" }, prepare: ({ title }) => ({ title: `Calculator: ${title || ""}` }) },
});

export const ctaBanner = defineType({
  name: "ctaBanner",
  title: "Call-to-action banner",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string" }),
    defineField({ name: "text", type: "string" }),
    defineField({ name: "cta", type: "link" }),
    defineField({ name: "image", type: "image", options: { hotspot: true } }),
    anchor,
  ],
  preview: { select: { title: "title" } },
});

export const appDownload = defineType({
  name: "appDownload",
  title: "App download",
  type: "object",
  fields: [heading, defineField({ name: "text", type: "string" }), defineField({ name: "points", type: "array", of: [{ type: "string" }] }), anchor],
  preview: { prepare: () => ({ title: "App download" }) },
});

export const testimonials = defineType({
  name: "testimonials",
  title: "Testimonials",
  type: "object",
  fields: [
    heading,
    defineField({
      name: "items",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "testimonial",
          fields: [defineField({ name: "quote", type: "text", rows: 2 }), defineField({ name: "name", type: "string" }), defineField({ name: "city", type: "string" })],
        }),
      ],
    }),
    anchor,
  ],
  preview: { prepare: () => ({ title: "Testimonials" }) },
});

export const faqBlock = defineType({
  name: "faqBlock",
  title: "FAQ block",
  type: "object",
  fields: [heading, defineField({ name: "faqs", type: "array", of: [{ type: "reference", to: [{ type: "faq" }] }] }), anchor],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "FAQ block" }) },
});

export const noticeStrip = defineType({
  name: "noticeStrip",
  title: "Notice strip",
  type: "object",
  fields: [defineField({ name: "notices", type: "array", of: [{ type: "reference", to: [{ type: "notice" }] }] }), anchor],
  preview: { prepare: () => ({ title: "Notice strip" }) },
});

export const richText = defineType({
  name: "richText",
  title: "Rich text",
  type: "object",
  fields: [heading, defineField({ name: "body", type: "blockContent" }), anchor],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Rich text" }) },
});

export const stats = defineType({
  name: "stats",
  title: "Stats",
  type: "object",
  fields: [heading, defineField({ name: "items", type: "array", of: [{ type: "keyValue" }] }), anchor],
  preview: { prepare: () => ({ title: "Stats" }) },
});

export const blogTeaser = defineType({
  name: "blogTeaser",
  title: "Blog teaser",
  type: "object",
  fields: [heading, defineField({ name: "count", type: "number", initialValue: 3 }), anchor],
  preview: { prepare: () => ({ title: "Blog teaser" }) },
});

/** Top banner of an inner page: breadcrumb trail is built by the site from the page's slug. */
export const pageHero = defineType({
  name: "pageHero",
  title: "Page hero",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", type: "string" }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "text", type: "text", rows: 2 }),
    defineField({ name: "tone", type: "string", options: { list: ["navy", "alert"] }, initialValue: "navy", description: "Alert = red, for fraud and security pages" }),
    defineField({ name: "cta", type: "link" }),
  ],
  preview: { select: { title: "title" }, prepare: ({ title }) => ({ title: `Hero: ${title ?? ""}` }) },
});

/** Numbered steps: what to do when a card is lost, how to escalate a complaint. */
export const steps = defineType({
  name: "steps",
  title: "Steps",
  type: "object",
  fields: [
    heading,
    defineField({ name: "intro", type: "text", rows: 2 }),
    defineField({
      name: "items",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "step",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "text", type: "text", rows: 2 }),
            defineField({ name: "cta", type: "link" }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
    }),
    anchor,
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: `Steps: ${title ?? ""}` }) },
});

export const CARD_ICONS = ["phone", "mail", "chat", "shield", "card", "map", "help", "percent", "calculator", "alert", "clock", "file"];

/** Grid of cards with an icon: contact channels, help topics, quick links. */
export const infoCards = defineType({
  name: "infoCards",
  title: "Info cards",
  type: "object",
  fields: [
    heading,
    defineField({
      name: "items",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "infoCard",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "text", type: "string" }),
            defineField({ name: "value", title: "Big text", type: "string", description: "e.g. a phone number" }),
            defineField({ name: "href", title: "Link", type: "string" }),
            defineField({ name: "icon", type: "string", options: { list: CARD_ICONS }, initialValue: "help" }),
          ],
          preview: { select: { title: "title", subtitle: "value" } },
        }),
      ],
    }),
    anchor,
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: `Cards: ${title ?? ""}` }) },
});

export const sectionTypes = [
  pageHero, steps, infoCards,
  heroCarousel, quickLinks, productTiles, offerCarousel, rateStrip, rateTableSection, featureGrid,
  comparisonTable, calculator, ctaBanner, appDownload, testimonials, faqBlock, noticeStrip, richText,
  stats, blogTeaser,
];

export const sectionTypeNames = sectionTypes.map((t) => t.name);
