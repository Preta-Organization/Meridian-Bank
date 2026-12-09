import { ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { OFFER_TONE } from "@meridian/content";
import type { OfferCardView } from "@/lib/content";
import { OfferPhoto } from "@/components/home/Sections";

export const offerDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    : "";

export function OfferCard({ offer, eager = false }: { offer: OfferCardView; eager?: boolean }) {
  const tone = OFFER_TONE[offer.category] ?? OFFER_TONE.Shopping;
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line transition hover:ring-teal-500">
      <Link href={`/offers/${offer.slug}`} className="group block text-white hover:text-white" aria-label={`${offer.title}, ${offer.partner}`}>
        <OfferPhoto offer={{ ...offer, tone }} tall eager={eager} />
      </Link>
      <p className="px-6 pt-5 text-sm font-bold text-navy-900">{offer.partner}</p>
      <div className="flex flex-1 flex-col px-6 pb-6 pt-1.5">
        <p className="flex-1 text-sm text-muted">{offer.text}</p>
        {offer.endAt && (
          <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <CalendarDays className="size-3.5" aria-hidden="true" /> Valid till {offerDate(offer.endAt)}
          </p>
        )}
        <Link href={`/offers/${offer.slug}`} className="mt-4 inline-flex items-center gap-1.5 font-bold text-teal-700 transition-all hover:gap-2.5 hover:text-teal-600">
          View offer <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}

export function OfferGrid({ offers }: { offers: OfferCardView[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((o, i) => (
        <OfferCard key={o.slug} offer={o} eager={i < 3} />
      ))}
    </div>
  );
}
