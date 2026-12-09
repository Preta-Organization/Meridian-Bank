import {
  AlertTriangle, ArrowRight, Calculator, Clock, CreditCard, FileText, HelpCircle, Mail, MapPin, MessageCircle, Percent, Phone,
  ShieldCheck,
} from "lucide-react";
import { PortableText, type PortableTextBlock } from "next-sanity";
import Link from "next/link";
import { Breadcrumbs } from "@/components/product/ProductParts";

type LinkT = { label: string; href: string };

/** Icons an editor can pick in Studio (CARD_ICONS in the schema). Unknown names fall back to help. */
const ICONS: Record<string, typeof Phone> = {
  phone: Phone, mail: Mail, chat: MessageCircle, shield: ShieldCheck, card: CreditCard, map: MapPin, help: HelpCircle,
  percent: Percent, calculator: Calculator, alert: AlertTriangle, clock: Clock, file: FileText,
};

export function PageHero({
  eyebrow, title, text, tone = "navy", cta, breadcrumbs,
}: {
  eyebrow?: string; title: string; text?: string; tone?: string; cta?: LinkT; breadcrumbs?: { label: string; href?: string }[];
}) {
  const alert = tone === "alert";
  return (
    <section className={alert ? "bg-gradient-to-br from-red-800 to-rose-700 text-white" : "bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white"}>
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        {eyebrow && <p className={`mt-6 text-sm font-bold uppercase tracking-wider ${alert ? "text-rose-100" : "text-teal-500"}`}>{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg text-white/85">{text}</p>}
        {cta && (
          <Link href={cta.href} className={`mt-8 inline-flex h-12 items-center rounded-md px-7 font-bold ${alert ? "bg-white text-red-800 hover:bg-rose-50" : "bg-teal-500 text-white hover:bg-teal-600"}`}>
            {cta.label}
          </Link>
        )}
      </div>
    </section>
  );
}

function Shell({ heading, children, tint }: { heading?: string; children: React.ReactNode; tint?: boolean }) {
  return (
    <section className={`py-12 ${tint ? "bg-page" : ""}`}>
      <div className="mx-auto max-w-7xl px-4">
        {heading && <h2 className="mb-6 text-2xl font-extrabold text-navy-900 md:text-3xl">{heading}</h2>}
        {children}
      </div>
    </section>
  );
}

export function InfoCards({ heading, items }: { heading?: string; items: { title: string; text?: string; value?: string; href?: string; icon?: string }[] }) {
  return (
    <Shell heading={heading} tint>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((it) => {
          const Icon = ICONS[it.icon ?? ""] ?? HelpCircle;
          const body = (
            <>
              <span className="grid size-11 place-items-center rounded-xl bg-teal-100 text-teal-700">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-bold text-navy-900">{it.title}</h3>
              {it.value && <p className="mt-1 text-lg font-extrabold text-navy-900">{it.value}</p>}
              {it.text && <p className="mt-1 text-sm text-muted">{it.text}</p>}
              {it.href && (
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 transition-all group-hover:gap-2.5">
                  Go <ArrowRight className="size-4" />
                </span>
              )}
            </>
          );
          const cls = "group flex flex-col rounded-2xl bg-white p-6 text-ink shadow-card ring-1 ring-line";
          return it.href ? (
            <Link key={it.title} href={it.href} className={`${cls} transition hover:ring-teal-500`}>{body}</Link>
          ) : (
            <div key={it.title} className={cls}>{body}</div>
          );
        })}
      </div>
    </Shell>
  );
}

export function Steps({ heading, intro, items }: { heading?: string; intro?: string; items: { title: string; text?: string; cta?: LinkT }[] }) {
  return (
    <Shell heading={heading}>
      {intro && <p className="-mt-3 mb-6 max-w-3xl text-muted">{intro}</p>}
      <ol className="grid gap-5 md:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.title} className="flex gap-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-900 font-extrabold text-white">{i + 1}</span>
            <div>
              <h3 className="font-bold text-navy-900">{it.title}</h3>
              {it.text && <p className="mt-1 text-sm leading-relaxed text-muted">{it.text}</p>}
              {it.cta && (
                <Link href={it.cta.href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
                  {it.cta.label} <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

export function FeatureGrid({ heading, items }: { heading?: string; items: { title: string; text?: string }[] }) {
  return (
    <Shell heading={heading} tint>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <h3 className="font-bold text-navy-900">{it.title}</h3>
            {it.text && <p className="mt-2 text-sm text-muted">{it.text}</p>}
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function RichText({ heading, body }: { heading?: string; body: PortableTextBlock[] }) {
  return (
    <Shell heading={heading}>
      <div className="max-w-3xl space-y-4 leading-relaxed text-ink [&_a]:font-semibold [&_a]:text-teal-700 [&_a]:underline [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-navy-900 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-navy-900 [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
        <PortableText value={body} />
      </div>
    </Shell>
  );
}
