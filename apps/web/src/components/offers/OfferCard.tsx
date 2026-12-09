import { ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { OFFER_TONE } from "@meridian/content";
import type { OfferCardView } from "@/lib/content";

export const offerDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    : "";

export function OfferCard({ offer }: { offer: OfferCardView }) {
  const tone = OFFER_TONE[offer.category] ?? OFFER_TONE.Shopping;
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line transition hover:ring-teal-500">
      <div className={`bg-gradient-to-br ${tone} px-6 py-5 text-white`}>
        <p className="text-xs font-bold uppercase tracking-wider text-white/80">{offer.category}</p>
        <h3 className="mt-1 text-2xl font-extrabold">
          <Link href={`/offers/${offer.slug}`} className="text-white hover:text-white hover:underline">{offer.title}</Link>
        </h3>
        <p className="mt-1 text-sm font-semibold text-white/90">{offer.partner}</p>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex-1 text-sm text-muted">{offer.text}</p>
        {offer.endAt && (
          <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <CalendarDays className="size-3.5" aria-hidden="true" /> Valid till {offerDate(offer.endAt)}
          </p>
        )}
        <Link href={`/offers/${offer.slug}`} className="mt-4 inline-flex items-center gap-1.5 font-bold text-teal-700 transition-all hover:gap-2.5">
          View offer <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}

export function OfferGrid({ offers }: { offers: OfferCardView[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((o) => (
        <OfferCard key={o.slug} offer={o} />
      ))}
    </div>
  );
}
