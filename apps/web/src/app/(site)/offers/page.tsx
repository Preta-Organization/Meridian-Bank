import type { Metadata } from "next";
import { Suspense } from "react";
import { OFFER_CATEGORIES } from "@meridian/content";
import { OfferGrid } from "@/components/offers/OfferCard";
import { OffersBrowser } from "@/components/offers/OffersBrowser";
import { Breadcrumbs } from "@/components/product/ProductParts";
import { getOffers } from "@/lib/content";

export const metadata: Metadata = { title: "Offers", description: "Deals on Meridian cards and accounts (demo)." };

export default async function OffersPage() {
  const offers = await getOffers();
  // Only categories that have offers, in the bank's preferred order.
  const categories = OFFER_CATEGORIES.filter((c) => offers.some((o) => o.category === c));

  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-teal-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-14">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Offers" }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Offers on your Meridian cards</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">
            Shopping, travel, dining and more. All partners are fictional; this is a demo bank.
          </p>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto max-w-7xl px-4 py-12">
          {/* The filter reads ?c= from the URL, so it sits in Suspense; the fallback shows every offer. */}
          <Suspense fallback={<OfferGrid offers={offers} />}>
            <OffersBrowser offers={offers} categories={categories} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
