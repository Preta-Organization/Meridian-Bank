import { CalendarDays, Check, CreditCard, Tag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OFFER_TONE } from "@meridian/content";
import { OfferGrid, offerDate } from "@/components/offers/OfferCard";
import { Breadcrumbs, PageSkeleton } from "@/components/product/ProductParts";
import { getOffer, getOffers, getOfferSlugs } from "@/lib/content";

export async function generateStaticParams() {
  return (await getOfferSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/offers/[slug]">): Promise<Metadata> {
  const offer = await getOffer((await params).slug);
  return offer ? { title: `${offer.title}: ${offer.partner}`, description: offer.text } : {};
}

export default function OfferPage({ params }: PageProps<"/offers/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OfferContent params={params} />
    </Suspense>
  );
}

async function OfferContent({ params }: { params: PageProps<"/offers/[slug]">["params"] }) {
  const { slug } = await params;
  const offer = await getOffer(slug);
  if (!offer) notFound();

  const tone = OFFER_TONE[offer.category] ?? OFFER_TONE.Shopping;
  const terms = (offer.terms ?? "").split("\n").map((t) => t.trim()).filter(Boolean);
  const more = (await getOffers()).filter((o) => o.slug !== slug && o.category === offer.category).slice(0, 3);

  return (
    <>
      <section className={`bg-gradient-to-br ${tone} text-white`}>
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
          <Breadcrumbs items={[{ label: "Offers", href: "/offers" }, { label: offer.category, href: `/offers?c=${offer.category.toLowerCase()}` }, { label: offer.title }]} />
          <p className="mt-6 text-sm font-bold uppercase tracking-wider text-white/80">{offer.partner}</p>
          <h1 className="mt-1 text-3xl font-extrabold md:text-5xl">{offer.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">{offer.description || offer.text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {offer.cta?.href && (
              <Link href={offer.cta.href} className="inline-flex h-12 items-center rounded-md bg-white px-7 font-bold text-navy-900 hover:bg-navy-50">
                {offer.cta.label}
              </Link>
            )}
            {offer.code && (
              <span className="inline-flex h-12 items-center gap-2 rounded-md border-2 border-dashed border-white/60 px-5 font-mono text-lg font-bold tracking-wider">
                <Tag className="size-4" aria-hidden="true" /> {offer.code}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="bg-page">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <h2 className="text-lg font-bold text-navy-900">Terms and conditions</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {terms.map((t) => (
                <li key={t} className="flex gap-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" /> {t}
                </li>
              ))}
              <li className="flex gap-3 text-muted">
                <Check className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" /> This is a demo offer from a fictional bank and cannot be redeemed.
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
              <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                <CalendarDays className="size-5 text-teal-600" aria-hidden="true" /> Validity
              </h2>
              <p className="mt-3 text-sm">
                {offer.startAt ? `${offerDate(offer.startAt)} to ` : "Till "}
                <span className="font-semibold">{offerDate(offer.endAt)}</span>
              </p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
              <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                <CreditCard className="size-5 text-teal-600" aria-hidden="true" /> Works on
              </h2>
              {offer.cards?.length ? (
                <ul className="mt-3 space-y-2 text-sm">
                  {offer.cards.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} className="font-semibold text-teal-700 hover:underline">{c.name}</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm">Any Meridian credit or debit card.</p>
              )}
            </div>
          </div>
        </div>

        {more.length > 0 && (
          <div className="mx-auto max-w-7xl space-y-5 px-4 pb-14">
            <h2 className="text-2xl font-extrabold text-navy-900">More {offer.category.toLowerCase()} offers</h2>
            <OfferGrid offers={more} />
          </div>
        )}
      </div>
    </>
  );
}
