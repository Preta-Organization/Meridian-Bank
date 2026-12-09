import { CATEGORY_LABEL, CATEGORY_PATH, categoryFromPath, SEGMENTS, type ProductCategory, type Segment } from "@meridian/content";

export const isSegment = (s: string): s is Segment => SEGMENTS.some((x) => x.value === s);

export const segmentLabel = (s: Segment) => SEGMENTS.find((x) => x.value === s)?.label ?? s;

/** Home of a segment: Personal lives at "/", the rest at "/nri", "/business", "/corporate". */
export const segmentHref = (s: Segment) => SEGMENTS.find((x) => x.value === s)?.href ?? `/${s}`;

export const categoryHref = (s: Segment, c: ProductCategory) => `/${s}/${CATEGORY_PATH[c]}`;

/** Checks the first two URL parts of a product or category page. */
export function parseProductRoute(segment: string, categoryPath: string): { segment: Segment; category: ProductCategory } | null {
  const category = categoryFromPath(categoryPath);
  return isSegment(segment) && category ? { segment, category } : null;
}

export { CATEGORY_LABEL };
