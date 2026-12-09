import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CATEGORY_INTRO, CATEGORY_PATH, type ProductCategory } from "@meridian/content";
import { PageSkeleton, ProductCardGrid } from "@/components/product/ProductParts";
import { getSegmentProducts, getSiteChrome } from "@/lib/content";
import { CATEGORY_LABEL, categoryHref, isSegment, segmentLabel } from "@/lib/routes";

export function generateStaticParams() {
  return [{ segment: "nri" }, { segment: "business" }, { segment: "corporate" }];
}

const SEGMENT_INTRO: Record<string, { title: string; text: string }> = {
  nri: { title: "Banking for Indians abroad", text: "NRE and NRO accounts, foreign currency deposits, remittance and NRI home loans." },
  business: { title: "Banking for your business", text: "Current accounts, working capital, MSME loans and collections for growing businesses." },
  corporate: { title: "Corporate and institutional banking", text: "Cash management, trade finance and treasury for large companies (information only)." },
};

export async function generateMetadata({ params }: PageProps<"/[segment]">): Promise<Metadata> {
  const { segment } = await params;
  return isSegment(segment) ? { title: `${segmentLabel(segment)} banking` } : {};
}

export default function SegmentPage({ params }: PageProps<"/[segment]">) {
  return (
    <Suspense fallback={<PageSkeleton cards={6} />}>
      <SegmentContent params={params} />
    </Suspense>
  );
}

async function SegmentContent({ params }: { params: PageProps<"/[segment]">["params"] }) {
  const { segment } = await params;
  if (!isSegment(segment)) notFound();
  if (segment === "personal") redirect("/");

  const [items, chrome] = await Promise.all([getSegmentProducts(segment), getSiteChrome()]);
  const byCategory = (Object.keys(CATEGORY_PATH) as ProductCategory[])
    .map((c) => ({ category: c, list: items.filter((p) => p.category === c) }))
    .filter((g) => g.list.length);
  const intro = SEGMENT_INTRO[segment];

  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-teal-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-20">
          <p className="text-sm font-bold uppercase tracking-wider text-teal-500">{segmentLabel(segment)}</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold md:text-5xl">{intro.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-100">{intro.text}</p>
        </div>
      </section>

      <div className="bg-page">
        <div className="mx-auto max-w-7xl space-y-14 px-4 py-14">
          {byCategory.map(({ category, list }) => (
            <section key={category} className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-navy-900">{CATEGORY_LABEL[category]}</h2>
                  <p className="mt-1 text-muted">{CATEGORY_INTRO[category]}</p>
                </div>
                <Link href={categoryHref(segment, category)} className="inline-flex items-center gap-1.5 font-bold text-teal-700">
                  View all <ArrowRight className="size-4" />
                </Link>
              </div>
              <ProductCardGrid items={list} />
            </section>
          ))}

          {/* Segments without catalogue products (Corporate) show their menu as link cards. */}
          {!byCategory.length && (
            <div className="grid gap-5 md:grid-cols-2">
              {chrome.navigation[segment].map((tab) => (
                <section key={tab.label} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
                  <h2 className="text-xl font-bold text-navy-900">{tab.label}</h2>
                  <ul className="mt-4 space-y-2">
                    {tab.groups.flatMap((g) => g.items).map((it) => (
                      <li key={it.href}>
                        <Link href={it.href} className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline">
                          {it.label} <ArrowRight className="size-4" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
