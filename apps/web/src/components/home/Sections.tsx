import { ArrowRight, BadgePercent, Bell, Check, ShieldCheck, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OFFER_TONE, type Offer } from "@meridian/content";
import { APP_PHOTO, ARTICLE_PHOTO, FRAUD_PHOTO, OFFER_PHOTO, photo } from "@/lib/images";
import { EmiCalculator } from "./EmiCalculator";

export function NoticeTicker({ notices }: { notices: { text: string; level: string }[] }) {
  const items = [...notices, ...notices]; // doubled for a seamless loop
  return (
    <section aria-label="Notices" className="mt-10 border-y border-line bg-navy-50">
      <div className="mx-auto max-w-7xl px-4 flex items-center gap-4 h-11 overflow-hidden">
        <span className="shrink-0 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
          <Bell className="size-4 text-teal-600" /> Updates
        </span>
        <div className="relative flex-1 min-w-0 overflow-hidden">
          <ul className="flex w-max gap-12 animate-ticker text-sm">
            {items.map((n, i) => (
              <li key={i} className={`whitespace-nowrap ${n.level === "warning" ? "font-semibold text-[#9a3412]" : "text-ink"}`}>
                {n.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function RateStrip({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 rounded-2xl bg-navy-900 text-white overflow-hidden">
      {items.map((r) => (
        <div key={r.label} className="px-5 py-4 border-white/10 border-r last:border-r-0">
          <p className="text-xs text-navy-100">{r.label}</p>
          <p className="text-lg font-extrabold">{r.value}</p>
        </div>
      ))}
    </div>
  );
}

export function RatesAndTools({
  fdRates,
  rateStrip,
  heading = "Plan with real numbers",
}: {
  fdRates: { tenure: string; general: number; senior: number }[];
  rateStrip?: { label: string; value: string }[];
  heading?: string;
}) {
  return (
    <section className="py-16 bg-page">
      <div className="mx-auto max-w-7xl px-4">
        <p className="text-sm font-bold uppercase tracking-wider text-teal-600">Rates & tools</p>
        <h2 className="mt-1 text-3xl font-extrabold text-navy-900">{heading}</h2>
        {rateStrip && rateStrip.length > 0 && (
          <div className="mt-6">
            <RateStrip items={rateStrip} />
          </div>
        )}
        <div className="mt-8 grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3 rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy-900">Fixed deposit rates</h3>
              <span className="text-xs text-muted">For deposits below ₹3 crore · effective 1 Dec 2026</span>
            </div>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="text-left text-muted border-b border-line">
                  <th className="py-2.5 font-semibold">Tenure</th>
                  <th className="py-2.5 font-semibold text-right">General</th>
                  <th className="py-2.5 font-semibold text-right">Senior citizen</th>
                </tr>
              </thead>
              <tbody>
                {fdRates.map((r) => (
                  <tr key={r.tenure} className="border-b border-line last:border-0">
                    <td className="py-3">{r.tenure}</td>
                    <td className="py-3 text-right font-bold text-navy-900">{r.general.toFixed(2)}%</td>
                    <td className="py-3 text-right font-bold text-teal-700">{r.senior.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Link href="/interest-rates" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
              All interest rates <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="lg:col-span-2">
            <EmiCalculator />
          </div>
        </div>
      </div>
    </section>
  );
}

export function OffersRow({ offers, heading = "Deals on your Meridian cards" }: { offers: Offer[]; heading?: string }) {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-teal-600">Offers</p>
            <h2 className="mt-1 text-3xl font-extrabold text-navy-900">{heading}</h2>
          </div>
          <Link href="/offers" className="hidden sm:inline-flex items-center gap-1.5 font-bold text-teal-700 hover:text-teal-600">
            View all offers <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-8 flex gap-5 overflow-x-auto no-scrollbar snap-x pb-2">
          {offers.map((o) => (
            <li key={o.href} className="snap-start shrink-0 w-[280px]">
              <Link href={o.href} className="group block h-full rounded-2xl overflow-hidden ring-1 ring-line bg-white text-ink shadow-card hover:-translate-y-0.5 hover:text-ink hover:shadow-pop transition">
                <OfferPhoto offer={o} />
                <div className="p-5">
                  <p className="font-bold text-navy-900 flex items-center gap-1.5">
                    <BadgePercent className="size-4 text-teal-600" /> {o.partner}
                  </p>
                  <p className="mt-1.5 text-sm text-muted">{o.text}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Offer card top: photo (CMS or built-in by category), with the category and headline on a fade. */
export function OfferPhoto({ offer, tall = false, eager = false }: { offer: { title: string; category: string; image?: string | null; tone?: string }; tall?: boolean; eager?: boolean }) {
  const pic = photo(offer.image, offer.title, OFFER_PHOTO, offer.category, undefined, offer.title);
  return (
    <div className={`relative overflow-hidden ${tall ? "h-48" : "h-40"} ${pic ? "bg-navy-900" : `bg-gradient-to-br ${offer.tone ?? OFFER_TONE.Shopping}`}`}>
      {pic && (
        <Image src={pic.src} alt="" fill sizes="(max-width: 640px) 90vw, 400px" loading={eager ? "eager" : "lazy"} className="object-cover transition duration-500 group-hover:scale-105" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-transparent" />
      <div className="relative flex h-full flex-col justify-between p-5 text-white">
        <span className="self-start rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold uppercase text-navy-900">{offer.category}</span>
        <p className="text-2xl font-extrabold leading-tight text-white">{offer.title}</p>
      </div>
    </div>
  );
}

const APP_POINTS = ["Open an FD in 2 taps", "Pay any bill, recharge, or FASTag", "Block, unblock and set limits on cards", "Track spends by category"];

export function AppDownload({
  heading = "400+ services. One app.",
  text = "Meridian Mobile",
  points = APP_POINTS,
}: { heading?: string; text?: string; points?: string[] }) {
  return (
    <section className="py-16 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
      <div className="mx-auto max-w-7xl px-4 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-teal-500">{text}</p>
          <h2 className="mt-1 text-3xl md:text-4xl font-extrabold">{heading}</h2>
          <ul className="mt-6 space-y-3 text-navy-100">
            {points.map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="size-5 text-teal-500 shrink-0" /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex gap-3">
            <span className="rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/20">App Store (demo)</span>
            <span className="rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/20">Google Play (demo)</span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
          <div className="relative aspect-square overflow-hidden rounded-3xl ring-1 ring-white/10 shadow-pop">
            <Image src={APP_PHOTO.src} alt="" fill sizes="(max-width: 768px) 90vw, 448px" className="object-cover" />
          </div>
          <div className="absolute -left-4 bottom-10 md:-left-10 w-56 rounded-2xl bg-white p-4 text-ink shadow-pop">
            <p className="text-xs text-muted">Savings balance</p>
            <p className="text-2xl font-extrabold text-navy-900">₹2,48,350</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-teal-700"><Check className="size-3.5" /> Salary credited today</p>
          </div>
          <div className="absolute -right-3 top-8 md:-right-8 rounded-2xl bg-teal-600 px-4 py-3 text-white shadow-pop">
            <p className="text-xs text-teal-100">UPI paid</p>
            <p className="text-lg font-extrabold text-white">₹450</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustBand({ stats, heading = "Why Meridian" }: { stats: { label: string; value: string }[]; heading?: string }) {
  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4 grid gap-8 lg:grid-cols-3 items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-900">{heading}</h2>
          <p className="mt-2 text-muted">Bank-grade security, 24x7 support, and branches across the country.</p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
            <ShieldCheck className="size-5 text-teal-600" /> Your money is protected by multi-factor security
          </p>
        </div>
        <dl className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-teal-50 p-5 text-center">
              <dt className="text-sm text-muted">{s.label}</dt>
              <dd className="text-2xl font-extrabold text-navy-900">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function BlogTeaser({
  articles,
  heading = "Money matters",
}: {
  articles: { title: string; category: string; excerpt: string; href: string; image?: string | null }[];
  heading?: string;
}) {
  return (
    <section className="py-16 bg-page">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-extrabold text-navy-900">{heading}</h2>
          <Link href="/blog" className="inline-flex items-center gap-1.5 font-bold text-teal-700 hover:text-teal-600">
            All articles <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {articles.map((a) => (
            <Link key={a.href} href={a.href} className="group overflow-hidden rounded-2xl bg-white text-ink shadow-card ring-1 ring-line hover:ring-teal-500 hover:text-ink">
              {(() => {
                const pic = photo(a.image, a.title, ARTICLE_PHOTO, a.category);
                return pic ? (
                  <div className="relative aspect-[16/9] overflow-hidden bg-navy-50">
                    <Image src={pic.src} alt="" fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                ) : null;
              })()}
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-600 flex items-center gap-1.5">
                  <Star className="size-3.5" /> {a.category}
                </p>
                <h3 className="mt-2 text-lg font-bold text-navy-900 group-hover:text-teal-700">{a.title}</h3>
                <p className="mt-2 text-sm text-muted">{a.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const FRAUD = {
  title: "Be safe from fraud",
  text: "Meridian will never ask for your OTP, PIN, CVV or password. Do not share them with anyone, even if the caller says they are from the bank.",
  cta: { label: "Report fraud", href: "/support/report-fraud" },
};

export function CtaBanner({
  title = FRAUD.title,
  text = FRAUD.text,
  cta = FRAUD.cta,
  image,
}: { title?: string; text?: string; cta?: { label: string; href: string }; image?: string | null }) {
  const pic = photo(image, "", {}, undefined, FRAUD_PHOTO)!;
  return (
    <section className="py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid overflow-hidden rounded-2xl bg-gold-100 ring-1 ring-gold-500/40 md:grid-cols-[2fr_3fr]">
          <div className="relative min-h-48">
            <Image src={pic.src} alt="" fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-transparent via-transparent to-gold-100/60" />
          </div>
          <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
            <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-navy-900">
              <ShieldCheck className="size-5 text-navy-900" /> Stay safe
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-navy-900">{title}</h2>
            {text && <p className="text-ink">{text}</p>}
            {cta && (
              <Link href={cta.href} className="self-start rounded-md bg-navy-900 px-5 py-3 font-bold text-white hover:bg-navy-800 hover:text-white">
                {cta.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
