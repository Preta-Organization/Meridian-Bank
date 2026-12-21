export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-01";

/** False until a Sanity project id is set: the site then renders its built-in fixture content. */
export const sanityConfigured = projectId.length > 0;

/**
 * Preta placements (Way A for a CMS placement): other Sanity projects whose campaigns may fill a place on
 * this site, as "<project>/<dataset>" separated by commas, e.g. NEXT_PUBLIC_SANITY_EXTRA="kvt8v0pw/production".
 * Empty = only this site's own project. A value that is not a project/dataset pair is ignored.
 */
const SCOPE_RE = /^[a-z0-9]{1,32}\/[a-z0-9][a-z0-9_-]{0,63}$/;
export const ownScope = sanityConfigured ? `${projectId}/${dataset}` : "";
export const extraScopes: string[] = [
  ...new Set(
    (process.env.NEXT_PUBLIC_SANITY_EXTRA || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => SCOPE_RE.test(s) && s !== ownScope),
  ),
];
