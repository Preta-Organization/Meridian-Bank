import type { Metadata } from "next";
import { Breadcrumbs, RateTableCard } from "@/components/product/ProductParts";
import { getRateTables } from "@/lib/content";

export const metadata: Metadata = { title: "Interest rates" };

/** Every official rate table. Product pages show the same documents, so a rate changes in one place. */
export default async function InterestRatesPage() {
  const tables = await getRateTables();
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-14">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Interest rates" }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Interest rates</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">
            Current deposit, savings and loan rates. All rates are for this demo bank and are not real offers.
          </p>
          <nav aria-label="Rate tables" className="mt-6 flex flex-wrap gap-2">
            {tables.map((t) => (
              <a key={t.kind} href={`#${t.kind}`} className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 hover:text-white">
                {t.title}
              </a>
            ))}
          </nav>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 lg:grid-cols-2">
          {tables.map((t) => (
            <RateTableCard key={t.kind} id={t.kind} table={t} />
          ))}
          {!tables.length && <p className="text-muted">Rates are being updated. Please check back soon.</p>}
        </div>
      </div>
    </>
  );
}
