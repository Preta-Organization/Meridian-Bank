import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATEGORY_INTRO } from "@meridian/content";
import { Breadcrumbs, PageSkeleton, ProductCardGrid, RateTableCard } from "@/components/product/ProductParts";
import { getCategoryProducts, getProductPaths, getRateTables, type ProductCardView } from "@/lib/content";
import { CATEGORY_LABEL, parseProductRoute, segmentHref, segmentLabel } from "@/lib/routes";

export async function generateStaticParams() {
  const seen = new Set<string>();
  return (await getProductPaths())
    .map(({ segment, category }) => ({ segment, category }))
    .filter((p) => (seen.has(`${p.segment}/${p.category}`) ? false : (seen.add(`${p.segment}/${p.category}`), true)));
}

export async function generateMetadata({ params }: PageProps<"/[segment]/[category]">): Promise<Metadata> {
  const { segment, category } = await params;
  const route = parseProductRoute(segment, category);
  return route ? { title: `${segmentLabel(route.segment)} ${CATEGORY_LABEL[route.category].toLowerCase()}` } : {};
}

/** Groups products by sub-category ("Savings account", "Travel card") in first-seen order. */
function groupBySub(items: ProductCardView[]) {
  const groups = new Map<string, ProductCardView[]>();
  for (const p of items) {
    const k = p.subCategory || "";
    groups.set(k, [...(groups.get(k) ?? []), p]);
  }
  return [...groups.entries()];
}

const RATE_KIND: Partial<Record<string, string>> = { deposit: "fd", loan: "loan", account: "savings" };

export default function CategoryPage({ params }: PageProps<"/[segment]/[category]">) {
  return (
    <Suspense fallback={<PageSkeleton cards={6} />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: PageProps<"/[segment]/[category]">["params"] }) {
  const { segment: s, category: c } = await params;
  const route = parseProductRoute(s, c);
  if (!route) notFound();
  const { segment, category } = route;

  const items = await getCategoryProducts(segment, category);
  if (!items.length) notFound();

  const rateTable = RATE_KIND[category] ? (await getRateTables()).find((t) => t.kind === RATE_KIND[category]) : undefined;
  // Group by sub-category only when groups are worth it (Accounts, Loans); Cards are mostly one per type.
  const byType = groupBySub(items);
  const groups = byType.length > 1 && items.length / byType.length >= 2 ? byType : [["", items] as [string, ProductCardView[]]];

  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-14">
          <Breadcrumbs items={[{ label: segmentLabel(segment), href: segmentHref(segment) }, { label: CATEGORY_LABEL[category] }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">
            {segment === "personal" ? "" : `${segmentLabel(segment)} `}
            {CATEGORY_LABEL[category]}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">{CATEGORY_INTRO[category]}</p>
          {groups.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {groups.map(([sub]) => (
                <a key={sub} href={`#${sub || "more"}`} className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 hover:text-white">
                  {sub || "More"}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="bg-page">
        <div className="mx-auto max-w-7xl space-y-14 px-4 py-14">
          {groups.map(([sub, list]) => (
            <section key={sub} id={sub || "more"} className="scroll-mt-32 space-y-5">
              {groups.length > 1 && <h2 className="text-2xl font-extrabold text-navy-900">{sub || "More"}</h2>}
              <ProductCardGrid items={list} />
            </section>
          ))}

          {rateTable && (
            <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-start">
              <RateTableCard table={rateTable} />
              <div className="rounded-2xl bg-navy-900 p-6 text-white">
                <h2 className="text-xl font-bold">All rates in one place</h2>
                <p className="mt-2 text-sm text-navy-100">Deposit, savings and loan rates are kept in one table and shown on every product page.</p>
                <Link href="/interest-rates" className="mt-5 inline-flex rounded-md bg-teal-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-600 hover:text-white">
                  View interest rates
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
