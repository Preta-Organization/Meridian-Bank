import { ArrowRight, BadgePercent, Bell, Check, ShieldCheck, Smartphone, Star } from "lucide-react";
import Link from "next/link";
import type { Offer } from "@meridian/content";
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
          <Link href="/offers" className="hidden sm:inline-flex items-center gap-1.5 font-bold text-teal-700">
            View all offers <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-8 flex gap-5 overflow-x-auto no-scrollbar snap-x pb-2">
          {offers.map((o) => (
            <li key={o.href} className="snap-start shrink-0 w-[280px]">
              <Link href={o.href} className="block h-full rounded-2xl overflow-hidden ring-1 ring-line bg-white text-ink shadow-card hover:-translate-y-0.5 transition">
                <div className={`bg-gradient-to-br ${o.tone} p-5 text-white h-32 flex flex-col justify-between`}>
                  <span className="self-start rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase">{o.category}</span>
                  <p className="text-2xl font-extrabold leading-tight">{o.title}</p>
                </div>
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
        <div className="flex justify-center" aria-hidden="true">
          <div className="relative w-56 h-[420px] rounded-[2.5rem] bg-navy-800 ring-8 ring-navy-700 p-4 shadow-pop">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-xs text-navy-100">Savings balance</p>
              <p className="text-2xl font-extrabold">₹2,48,350</p>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-xl bg-white/10 grid place-items-center">
                  <Smartphone className="size-5 text-teal-500" />
                </div>
              ))}
            </div>
            <div className="absolute inset-x-6 bottom-6 h-10 rounded-xl bg-teal-500" />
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
  articles: { title: string; category: string; excerpt: string; href: string }[];
  heading?: string;
}) {
  return (
    <section className="py-16 bg-page">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-extrabold text-navy-900">{heading}</h2>
          <Link href="/blog" className="inline-flex items-center gap-1.5 font-bold text-teal-700">
            All articles <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {articles.map((a) => (
            <Link key={a.href} href={a.href} className="group rounded-2xl bg-white p-6 text-ink shadow-card ring-1 ring-line hover:ring-teal-500">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-600 flex items-center gap-1.5">
                <Star className="size-3.5" /> {a.category}
              </p>
              <h3 className="mt-2 text-lg font-bold text-navy-900 group-hover:text-teal-700">{a.title}</h3>
              <p className="mt-2 text-sm text-muted">{a.excerpt}</p>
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
}: { title?: string; text?: string; cta?: { label: string; href: string } }) {
  return (
    <section className="py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="rounded-2xl bg-gold-100 ring-1 ring-gold-500/40 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5">
          <ShieldCheck className="size-12 text-navy-900 shrink-0" />
          <div className="flex-1">
            <h2 className="text-xl font-extrabold text-navy-900">{title}</h2>
            {text && <p className="mt-1 text-ink">{text}</p>}
          </div>
          {cta && (
            <Link href={cta.href} className="shrink-0 rounded-md bg-navy-900 px-5 py-3 font-bold text-white hover:bg-navy-800">
              {cta.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
