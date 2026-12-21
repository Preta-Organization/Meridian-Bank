import { createClient, type QueryParams } from "next-sanity";
import { cacheLife, cacheTag } from "next/cache";
import { apiVersion, dataset, projectId, sanityConfigured } from "../env";

// useCdn: false on purpose. The webhook re-renders a page right after Publish, and Sanity's CDN can
// still return the old document for a few seconds, which would then stay cached. Every result is
// cached here ("use cache" below), so Sanity is only asked again after a Publish.
const client = sanityConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" })
  : null;

/**
 * Cached GROQ fetch. Tagged so the Sanity webhook (/api/revalidate) can refresh exactly the
 * content that changed. Returns `fallback` when Sanity is not configured yet or the query fails,
 * so the site always renders.
 */
export async function sanityFetch<T>(opts: {
  query: string;
  params?: QueryParams;
  tags: string[];
  fallback: T;
}): Promise<T> {
  "use cache";
  cacheLife("max");
  cacheTag(...opts.tags);
  if (!client) return opts.fallback;
  try {
    const data = await client.fetch<T>(opts.query, opts.params ?? {});
    return data ?? opts.fallback;
  } catch {
    return opts.fallback;
  }
}
