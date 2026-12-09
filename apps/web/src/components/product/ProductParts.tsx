import { ArrowRight, Check, ChevronDown, ChevronRight, CreditCard, FileText, Landmark, PiggyBank, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import type { ProductCategory, RateTable } from "@meridian/content";
import type { ProductCardView } from "@/lib/content";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1 text-navy-100">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />}
            {it.href ? (
              <Link href={it.href} className="text-navy-100 hover:text-white hover:underline">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-white">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const CATEGORY_ICON: Record<ProductCategory, typeof Wallet> = {
  account: Wallet,
  deposit: PiggyBank,
  card: CreditCard,
  loan: Landmark,
  investment: TrendingUp,
  insurance: ShieldCheck,
};

/** Decorative visual on the right of the product hero. Cards get a card face; the rest an icon tile. */
export function ProductVisual({ category, name, network }: { category: ProductCategory; name: string; network?: string }) {
  if (category === "card") {
    return (
      <div className="relative mx-auto aspect-[1.586] w-full max-w-sm rounded-2xl bg-gradient-to-br from-navy-700 via-navy-900 to-navy-950 p-6 text-white shadow-pop ring-1 ring-white/10">
        <div className="flex items-start justify-between">
          <span className="text-sm font-bold tracking-wide">MERIDIAN</span>
          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">Demo</span>
        </div>
        <div className="mt-8 h-8 w-11 rounded-md bg-gradient-to-br from-gold-100 to-gold-500" aria-hidden="true" />
        <p className="mt-5 font-mono text-lg tracking-[0.2em] text-navy-100">•••• •••• •••• 0000</p>
        <div className="absolute inset-x-6 bottom-5 flex items-end justify-between">
          <span className="text-sm font-semibold">{name.replace(/^Meridian /, "")}</span>
          {network && <span className="text-sm font-extrabold italic">{network}</span>}
        </div>
      </div>
    );
  }
  const Icon = CATEGORY_ICON[category];
  return (
    <div className="mx-auto grid aspect-square w-full max-w-[260px] place-items-center rounded-[2rem] bg-white/10 ring-1 ring-white/15">
      <div className="grid size-28 place-items-center rounded-3xl bg-teal-500 text-white shadow-pop">
        <Icon className="size-14" strokeWidth={1.5} />
      </div>
    </div>
  );
}

export function ProductCardGrid({ items, cta = "Know more" }: { items: ProductCardView[]; cta?: string }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <article key={p.href} className="flex flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-line transition hover:ring-teal-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{p.tagline}</p>
          <h3 className="mt-1 text-lg font-bold text-navy-900">
            <Link href={p.href} className="text-navy-900 hover:text-navy-900 hover:underline">{p.name}</Link>
          </h3>
          <p className="mt-3 inline-block self-start rounded-md bg-gold-100 px-2.5 py-1 text-sm font-bold text-navy-900">{p.highlight}</p>
          <ul className="mt-4 flex-1 space-y-2 text-sm text-muted">
            {(p.features ?? []).slice(0, 3).map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-teal-600" /> {f}
              </li>
            ))}
          </ul>
          <Link href={p.href} className="mt-6 inline-flex items-center gap-1.5 font-bold text-teal-700 transition-all hover:gap-2.5">
            {cta} <ArrowRight className="size-4" />
          </Link>
        </article>
      ))}
    </div>
  );
}

const pct = (n: number) => `${n.toFixed(2)}%`;
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function RateTableCard({ table, id }: { table: RateTable; id?: string }) {
  const showSenior = Boolean(table.seniorHeader) && table.rows.some((r) => typeof r.senior === "number");
  return (
    <div id={id} className="scroll-mt-40 rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-bold text-navy-900">{table.title}</h3>
        {table.effectiveFrom && <span className="text-xs text-muted">Effective {longDate(table.effectiveFrom)}</span>}
      </div>
      <table className="mt-4 w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th scope="col" className="py-2.5 font-semibold">{table.rowHeader || "Tenure"}</th>
            <th scope="col" className="py-2.5 text-right font-semibold">{table.generalHeader || "Rate"}</th>
            {showSenior && <th scope="col" className="py-2.5 text-right font-semibold">{table.seniorHeader}</th>}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r) => (
            <tr key={r.tenure} className="border-b border-line last:border-0">
              <th scope="row" className="py-3 text-left font-normal">{r.tenure}</th>
              <td className="py-3 text-right font-bold text-navy-900">{pct(r.general)}</td>
              {showSenior && <td className="py-3 text-right font-bold text-teal-700">{typeof r.senior === "number" ? pct(r.senior) : "–"}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {table.note && <p className="mt-3 text-xs text-muted">{table.note}</p>}
    </div>
  );
}

export function KeyValueList({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      <dl className="mt-4 divide-y divide-line text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-6 py-3">
            <dt className="text-muted">{r.label}</dt>
            <dd className="text-right font-semibold text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function CheckList({ title, items, icon = "check" }: { title: string; items: string[]; icon?: "check" | "doc" }) {
  const Icon = icon === "doc" ? FileText : Check;
  return (
    <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm">
        {items.map((it) => (
          <li key={it} className="flex gap-3">
            <Icon className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" /> {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Native <details> accordion: works without JavaScript and is easy for scripts on the page to find. */
export function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl bg-white shadow-card ring-1 ring-line">
      {faqs.map((f) => (
        <details key={f.question} className="group px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
            {f.question}
            <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="pb-5 text-sm leading-relaxed text-muted">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, id }: { eyebrow: string; title: string; id?: string }) {
  return (
    <div id={id} className="scroll-mt-40">
      <p className="text-sm font-bold uppercase tracking-wider text-teal-600">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-extrabold text-navy-900 md:text-3xl">{title}</h2>
    </div>
  );
}

/** Placeholder with the same shape as product and category pages, shown while their content streams in. */
export function PageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="bg-gradient-to-br from-navy-900 to-navy-700">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-14">
          <div className="h-4 w-48 rounded bg-white/15" />
          <div className="h-10 w-2/3 max-w-xl rounded bg-white/20" />
          <div className="h-5 w-full max-w-2xl rounded bg-white/10" />
          <div className="h-5 w-1/2 max-w-md rounded bg-white/10" />
          <div className="h-11 w-40 rounded-md bg-white/15" />
        </div>
      </div>
      <div className="bg-page">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cards }, (_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-white ring-1 ring-line" />
          ))}
        </div>
      </div>
    </div>
  );
}
