import { defineQuery } from "next-sanity";

/** GROQ for a product's page URL: /{segment}/{category folder}/{slug}. Folder names match CATEGORY_PATH. */
const PRODUCT_HREF = `"/" + segment + "/" + select(
  category == "account" => "accounts",
  category == "deposit" => "deposits",
  category == "card" => "cards",
  category == "loan" => "loans",
  category == "investment" => "investments",
  "insurance"
) + "/" + slug.current`;

const PRODUCT_CARD = `name, tagline, highlight, features, subCategory, category, "image": image.asset->url, "slug": slug.current, "href": ${PRODUCT_HREF}`;

const RATE_TABLE = `kind, title, rowHeader, generalHeader, seniorHeader, effectiveFrom, note, "rows": rows[]{ tenure, general, senior }`;

/** A page with its sections; references are resolved to exactly what each section component needs. */
export const PAGE_QUERY = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  _id,
  title,
  "description": seo.description,
  sections[]{
    ...,
    _type == "heroCarousel" => { "slides": slides[]{ ..., "image": image.asset->url, "imageAlt": image.alt } },
    _type == "ctaBanner" => { "image": image.asset->url },
    _type == "noticeStrip" => { "notices": notices[]->{ text, level } },
    _type == "productTiles" => {
      tabs[]{ label, "products": products[]->{
        name, tagline, highlight, features, category, "image": image.asset->url, "href": ${PRODUCT_HREF}, "cta": "Know more"
      } }
    },
    _type == "faqBlock" => { "faqs": faqs[]->{ question, answer } },
    _type == "rateTableSection" => { "rows": table->rows[]{ tenure, general, senior } },
    _type == "offerCarousel" => { "offers": offers[]->{ title, partner, category, "text": description, "image": image.asset->url, "href": "/offers/" + slug.current } }
  }
}`);

export const ARTICLES_QUERY = defineQuery(`*[_type == "article" && defined(slug.current)] | order(publishedAt desc)[0...6]{
  title, category, excerpt, "image": cover.asset->url, "href": "/blog/" + slug.current
}`);

export const CHROME_QUERY = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{ bankName, demoBanner, customerCare, fraudHelpline },
  "navigation": *[_id == "navigation"][0].segments[]{
    segment,
    "tabs": tabs[]{ label, "groups": groups[]{ title, "items": items[]{ label, href, badge } }, promo{ title, text, "cta": cta{ label, href } } }
  },
  "footer": *[_id == "footer"][0].columns[]{ title, "links": links[]{ label, href } }
}`);

export const PRODUCT_QUERY = defineQuery(`*[_type == "product" && segment == $segment && category == $category && slug.current == $slug][0]{
  name, "slug": slug.current, category, segment, subCategory, tagline, summary, highlight,
  features, rewards, annualFee, cardNetwork, eligibility, documents,
  "fees": fees[]{ label, value },
  "rates": rates[]{ label, value },
  "rateTable": rateTable->{ ${RATE_TABLE} },
  "faqs": faqs[]->{ question, answer },
  "cta": primaryCta{ label, href }
}`);

export const CATEGORY_QUERY = defineQuery(`*[_type == "product" && segment == $segment && category == $category] | order(name asc){ ${PRODUCT_CARD} }`);

export const SEGMENT_PRODUCTS_QUERY = defineQuery(`*[_type == "product" && segment == $segment] | order(name asc){ category, ${PRODUCT_CARD} }`);

export const PRODUCT_PATHS_QUERY = defineQuery(`*[_type == "product" && defined(slug.current)]{ segment, category, "slug": slug.current }`);

export const RATE_TABLES_QUERY = defineQuery(`*[_type == "rateTable"] | order(kind asc){ ${RATE_TABLE} }`);

const OFFER_CARD = `title, partner, category, "text": description, "image": image.asset->url, "slug": slug.current, endAt`;

export const OFFERS_QUERY = defineQuery(`*[_type == "offer" && defined(slug.current)] | order(startAt desc){ ${OFFER_CARD} }`);

export const OFFER_QUERY = defineQuery(`*[_type == "offer" && slug.current == $slug][0]{
  ${OFFER_CARD}, description, code, startAt, terms,
  "cards": eligibleCards[]->{ name, "href": ${PRODUCT_HREF} },
  "cta": cta{ label, href }
}`);

export const OFFER_SLUGS_QUERY = defineQuery(`*[_type == "offer" && defined(slug.current)].slug.current`);

export const FAQS_QUERY = defineQuery(`*[_type == "faq" && defined(question)] | order(category asc, _id asc){ question, answer, category }`);

export const CHILD_SLUGS_QUERY = defineQuery(`*[_type == "page" && string::startsWith(slug.current, $prefix)].slug.current`);

export const ARTICLE_QUERY = defineQuery(`*[_type == "article" && slug.current == $slug][0]{
  title, category, excerpt, publishedAt, body, "slug": slug.current
}`);

export const ARTICLE_SLUGS_QUERY = defineQuery(`*[_type == "article" && defined(slug.current)].slug.current`);

export const BRANCHES_QUERY = defineQuery(`*[_type == "branch"] | order(city asc, kind desc, name asc){
  "id": _id, name, kind, city, state, address, ifsc, hours, "lat": location.lat, "lng": location.lng
}`);

/**
 * Pop-ups for the PopupHost. Not filtered by date here: the result is cached, the browser checks Start/End.
 * `managed`: the pop-up is an item of a live campaign whose placements include "popup" (POPUP_PLACEMENT): Preta
 * decides who sees it (Way A, components/layout/PopupHost.tsx). Any other pop-up shows as it always has.
 */
export const POPUPS_QUERY = `*[_type == "popup" && defined(title)] | order(_updatedAt desc) {
  "id": _id, "version": _rev, title, body, "image": image.asset->url,
  "cta": cta{label, href}, trigger, delaySeconds, pages, startAt, endAt,
  "managed": count(*[_type == "campaign" && "popup" in placements && references(^._id)
    && coalesce(dateTime(endAt) > dateTime(now()), true)]) > 0
}`;
