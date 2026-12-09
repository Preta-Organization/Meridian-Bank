import type { NextConfig } from "next";

/** Where NetBanking (apps/netbanking) runs. Port 4200 in development. */
const NETBANKING_URL = (process.env.NETBANKING_URL ?? "http://localhost:4200").replace(/\/$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Workspace package shipped as TypeScript source.
  transpilePackages: ["@meridian/content"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  async redirects() {
    return [
      // Older links (also stored in Sanity) still point at the old demo form.
      { source: "/apply/savings-account", destination: "/open-account", permanent: false },
      // Login lives in the separate NetBanking app, as at most banks. ?t=card etc. is passed on.
      { source: "/login", destination: `${NETBANKING_URL}/login`, permanent: false },
    ];
  },
  // Demo site: never indexed by search engines.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
