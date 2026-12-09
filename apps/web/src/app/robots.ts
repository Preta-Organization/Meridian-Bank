import type { MetadataRoute } from "next";

// Demo site: keep every crawler out.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
