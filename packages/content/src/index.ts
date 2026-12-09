/**
 * Meridian's built-in content. One source for two jobs:
 *  - apps/studio seeds Sanity from it (scripts/seed.ts);
 *  - apps/web renders it when Sanity has no content yet.
 */
export * from "./home";
export * from "./site";
export * from "./products";
export * from "./offers";
export * from "./support";
export * from "./company";
