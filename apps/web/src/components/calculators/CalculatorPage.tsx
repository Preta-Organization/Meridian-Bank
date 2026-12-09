import { ArrowRight, Calculator, Home, Landmark, Repeat, Sunset, TrendingUp } from "lucide-react";
import Link from "next/link";
import type { RateTable } from "@meridian/content";
import { Breadcrumbs } from "@/components/product/ProductParts";

export const CALCULATORS = [
  { slug: "emi", title: "EMI calculator", text: "Monthly instalment for any loan amount, rate and tenure.", icon: Calculator },
  { slug: "home-loan-eligibility", title: "Home loan eligibility", text: "How much you can borrow on your income.", icon: Home },
  { slug: "fd", title: "FD calculator", text: "Maturity value of a fixed deposit.", icon: Landmark },
  { slug: "rd", title: "RD calculator", text: "What your monthly savings grow to.", icon: Repeat },
  { slug: "sip", title: "SIP calculator", text: "Future value of a monthly mutual fund SIP.", icon: TrendingUp },
  { slug: "retirement", title: "Retirement planner", text: "Corpus and monthly SIP for the retirement you want.", icon: Sunset },
] as const;

export type CalculatorSlug = (typeof CALCULATORS)[number]["slug"];

/** Starting rates for calculators, read from the official rate tables. */
export function startingRates(tables: RateTable[]) {
  const best = (kind: string) => Math.max(0, ...(tables.find((t) => t.kind === kind)?.rows.map((r) => r.general) ?? []));
  const homeLoan = tables.find((t) => t.kind === "loan")?.rows.find((r) => r.tenure.toLowerCase().startsWith("home"))?.general;
  return { fd: best("fd") || 7.25, rd: best("rd") || 7.1, homeLoan: homeLoan ?? 8.4 };
}

export function CalculatorPage({
  slug,
  intro,
  how,
  children,
}: {
  slug: CalculatorSlug;
  intro: string;
  how: string[];
  children: React.ReactNode;
}) {
  const me = CALCULATORS.find((c) => c.slug === slug)!;
  const others = CALCULATORS.filter((c) => c.slug !== slug);
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Calculators", href: "/calculators" }, { label: me.title }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">{me.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">{intro}</p>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-12">
          {children}
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
            <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
              <h2 className="text-lg font-bold text-navy-900">How it is calculated</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted">
                {how.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted">Results are estimates for planning only. This is a demo bank; no offer is made.</p>
            </section>
            <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
              <h2 className="text-lg font-bold text-navy-900">Other calculators</h2>
              <ul className="mt-3 divide-y divide-line">
                {others.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/calculators/${c.slug}`} className="flex items-center justify-between py-3 font-semibold text-navy-800 hover:text-teal-700">
                      {c.title} <ArrowRight className="size-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

export function CalculatorIndex() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {CALCULATORS.map(({ slug, title, text, icon: Icon }) => (
        <Link key={slug} href={`/calculators/${slug}`} className="group rounded-2xl bg-white p-6 text-ink shadow-card ring-1 ring-line transition hover:ring-teal-500">
          <span className="grid size-12 place-items-center rounded-xl bg-teal-100 text-teal-700">
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-navy-900">{title}</h2>
          <p className="mt-1 text-sm text-muted">{text}</p>
          <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-teal-700 transition-all group-hover:gap-2.5">
            Calculate <ArrowRight className="size-4" />
          </span>
        </Link>
      ))}
    </div>
  );
}

