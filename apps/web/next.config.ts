import type { NextConfig } from "next";

/**
 * Where NetBanking (apps/netbanking) runs: NETBANKING_URL if set, else the deployed app on Vercel,
 * else port 4200 in development. Read at build time: after changing it in Vercel, redeploy.
 */
const NETBANKING_URL = (
  process.env.NETBANKING_URL || (process.env.VERCEL ? "https://meridian-netbanking.pretasystems.com" : "http://localhost:4200")
).replace(/\/login\/?$/, "").replace(/\/$/, "");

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
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "images.ctfassets.net" },
      // Photos of the WordPress posts on /for-you (lib/forYou.ts).
      { protocol: "https", hostname: "pretawptest.wordpress.com" },
      { protocol: "https", hostname: "pretawptest.files.wordpress.com" },
      { protocol: "https", hostname: "i0.wp.com" },
    ],
  },
  async redirects() {
    return [
      // Older links (also stored in Sanity) still point at the old demo form.
      { source: "/apply/savings-account", destination: "/open-account", permanent: false },
      // Login lives in the separate NetBanking app, as at most banks. ?t=card etc. is passed on.
      { source: "/login", destination: `${NETBANKING_URL}/login`, permanent: false },
      // "Go to NetBanking" for a visitor who is already logged in (the login cookies are shared).
      { source: "/netbanking", destination: `${NETBANKING_URL}/dashboard`, permanent: false },
    ];
  },
  // Demo site: never indexed by search engines.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
