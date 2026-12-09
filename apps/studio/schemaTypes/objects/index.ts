import { defineArrayMember, defineField, defineType } from "sanity";

export const SEGMENTS = [
  { title: "Personal", value: "personal" },
  { title: "NRI", value: "nri" },
  { title: "Business", value: "business" },
  { title: "Corporate", value: "corporate" },
];

export const PRODUCT_CATEGORIES = [
  { title: "Account", value: "account" },
  { title: "Deposit", value: "deposit" },
  { title: "Card", value: "card" },
  { title: "Loan", value: "loan" },
  { title: "Investment", value: "investment" },
  { title: "Insurance", value: "insurance" },
  { title: "Payment", value: "payment" },
];

/** A label + link, used by buttons and menus. */
export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "href", title: "URL or path", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});

/** Text in English with an optional Hindi version. */
export const localeString = defineType({
  name: "localeString",
  title: "Text (EN / HI)",
  type: "object",
  fields: [
    defineField({ name: "en", title: "English", type: "string", validation: (r) => r.required() }),
    defineField({ name: "hi", title: "Hindi", type: "string" }),
  ],
});

export const localeText = defineType({
  name: "localeText",
  title: "Paragraph (EN / HI)",
  type: "object",
  fields: [
    defineField({ name: "en", title: "English", type: "text", rows: 3, validation: (r) => r.required() }),
    defineField({ name: "hi", title: "Hindi", type: "text", rows: 3 }),
  ],
});

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string" }),
    defineField({ name: "description", type: "text", rows: 2 }),
    defineField({ name: "ogImage", type: "image" }),
  ],
});

/** Rich text used by articles, legal pages and the richText section. */
export const blockContent = defineType({
  name: "blockContent",
  title: "Rich text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading 2", value: "h2" },
        { title: "Heading 3", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
    }),
    defineArrayMember({ type: "image", options: { hotspot: true }, fields: [{ name: "alt", type: "string" }] }),
  ],
});

/** One row of a key-value list, e.g. a fee ("Annual fee" → "₹499"). */
export const keyValue = defineType({
  name: "keyValue",
  title: "Label and value",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "value", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "value" } },
});

export const objectTypes = [link, localeString, localeText, seo, blockContent, keyValue];
