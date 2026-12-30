import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PlacementPick } from "@/components/preta/PlacementPick";
import { GoogleTag } from "@/components/analytics/GoogleTag";
import { ConvertTag } from "@/components/analytics/ConvertTag";
import { WingifyTag } from "@/components/analytics/WingifyTag";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Meridian Demo Bank", template: "%s | Meridian Demo Bank" },
  description: "A demo banking website. Not a real bank.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <head>
        {/* Preta SmartCode Start (v5, the Sanity site meridian.pretasystems.com).
            Config first, then the loader; no async / defer, so the decision is in the page before paint.
            meridian_ctx = the signed context cookie core sets on login (attributes under "attrs"),
            the same as the AEM site; data-measure = Preta analytics. */}
        <link rel="preconnect" href="https://loader-v5.pretasystems.com" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- Preta must run before paint */}
        <script src="https://loader-v5.pretasystems.com/config?d=meridian.pretasystems.com"></script>
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- Preta must run before paint */}
        <script
          src="https://loader-v5.pretasystems.com/l/pretaloader.js?d=meridian.pretasystems.com"
          data-api="https://app.pretasystems.com/v5/api"
          data-ctx-cookie="meridian_ctx"
          data-ctx-claims="attrs"
          data-measure="https://preta-ingest-worker-test.pushkarnagwekar.workers.dev"
        ></script>
        {/* Right after the loader: shows the CMS placement candidate Preta picked (PlacementSlot). */}
        <PlacementPick />
        {/* Preta SmartCode End */}
        {/* Convert Experiences (A/B tests), after Preta so its experiences can ask window.preta.allows(); off
            without NEXT_PUBLIC_CONVERT_PROJECT. */}
        <ConvertTag />
        {/* Wingify (VWO) SmartCode, after Preta for the same reason; off without NEXT_PUBLIC_WINGIFY_ACCOUNT. */}
        <WingifyTag />
      </head>
      <body className="min-h-screen flex flex-col font-sans">
        {children}
        {/* Google Tag Manager (GA4 inside); off without NEXT_PUBLIC_GTM_ID. After the page is interactive. */}
        <GoogleTag />
      </body>
    </html>
  );
}
