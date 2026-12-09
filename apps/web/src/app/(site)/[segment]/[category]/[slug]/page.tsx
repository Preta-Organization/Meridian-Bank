import { Headphones } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EmiCalculator } from "@/components/home/EmiCalculator";
import {
  Breadcrumbs, CheckList, FaqList, KeyValueList, PageSkeleton, ProductCardGrid, ProductVisual, RateTableCard, SectionHeading,
} from "@/components/product/ProductParts";
import { getCategoryProducts, getProduct, getProductPaths, type ProductView } from "@/lib/content";
import { CATEGORY_LABEL, categoryHref, parseProductRoute, segmentHref, segmentLabel } from "@/lib/routes";

export async function generateStaticParams() {
  return getProductPaths();
}

async function load(params: PageProps<"/[segment]/[category]/[slug]">["params"]) {
  const { segment, category, slug } = await params;
  const route = parseProductRoute(segment, category);
  if (!route) return null;
  const product = await getProduct(route.segment, route.category, slug);
  return product ? { ...route, product } : null;
}

export async function generateMetadata({ params }: PageProps<"/[segment]/[category]/[slug]">): Promise<Metadata> {
  const data = await load(params);
  return data ? { title: data.product.name, description: data.product.summary } : {};
}

/** Loan rate shown in the EMI calculator: this loan's row in the rate table, if there is one. */
function loanRate(p: ProductView): number | undefined {
  const name = p.name.toLowerCase().replace(/^nri /, "");
  return p.rateTable?.rows.find((r) => name.startsWith(r.tenure.toLowerCase()))?.general;
}

/** params are read inside Suspense so every product link shares one instant prefetch (the skeleton). */
export default function ProductPage({ params }: PageProps<"/[segment]/[category]/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/[segment]/[category]/[slug]">["params"] }) {
  const data = await load(params);
  if (!data) notFound();
  const { segment, category, product: p } = data;

  const related = (await getCategoryProducts(segment, category)).filter((x) => x.slug !== p.slug).slice(0, 3);
  const cta = p.cta?.href ? p.cta : { label: "Apply now", href: "/support/contact" };

  const sections = [
    { id: "features", label: "Features" },
    ...(p.rateTable || p.fees?.length || p.rates?.length ? [{ id: "rates", label: "Rates & fees" }] : []),
    ...(p.eligibility?.length || p.documents?.length ? [{ id: "eligibility", label: "Eligibility" }] : []),
    ...(p.faqs?.length ? [{ id: "faqs", label: "FAQs" }] : []),
  ];

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Breadcrumbs
              items={[
                { label: segmentLabel(segment), href: segmentHref(segment) },
                { label: CATEGORY_LABEL[category], href: categoryHref(segment, category) },
                { label: p.name },
              ]}
            />
            {p.subCategory && <p className="mt-6 text-sm font-bold uppercase tracking-wider text-teal-500">{p.subCategory}</p>}
            <h1 className="mt-2 text-3xl font-extrabold leading-tight md:text-5xl">{p.name}</h1>
            <p className="mt-4 max-w-2xl text-lg text-navy-100">{p.summary}</p>
            <p className="mt-6 inline-block rounded-lg bg-gold-500 px-4 py-2 text-lg font-extrabold text-navy-900">{p.highlight}</p>
            {p.annualFee && <p className="mt-3 text-sm text-navy-100">Annual fee: {p.annualFee}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={cta.href} className="inline-flex h-12 items-center rounded-md bg-teal-500 px-7 font-bold text-white hover:bg-teal-600">
                {cta.label}
              </Link>
              <Link href="/support/contact" className="inline-flex h-12 items-center gap-2 rounded-md px-6 font-bold text-white ring-1 ring-white/40 hover:bg-white/10">
                <Headphones className="size-4" /> Talk to us
              </Link>
            </div>
          </div>
          <div className="hidden lg:block">
            <ProductVisual category={category} name={p.name} network={p.cardNetwork} />
          </div>
        </div>
      </section>

      {/* In-page navigation */}
      <nav aria-label="On this page" className="sticky top-[108px] z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap border-b-2 border-transparent px-4 py-3.5 text-sm font-semibold text-navy-800 hover:border-teal-600">
              {s.label}
            </a>
          ))}
          <Link href={cta.href} className="ml-auto hidden whitespace-nowrap rounded-md bg-navy-900 px-5 py-2 text-sm font-bold text-white md:inline-flex">
            {cta.label}
          </Link>
        </div>
      </nav>

      <div className="bg-page">
        <div className="mx-auto max-w-7xl space-y-16 px-4 py-14">
          {/* Features */}
          <section className="space-y-6">
            <SectionHeading id="features" eyebrow="Why choose it" title={`Features of ${p.name}`} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(p.features ?? []).map((f, i) => (
                <div key={f} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
                  <span className="grid size-9 place-items-center rounded-full bg-teal-100 text-sm font-extrabold text-teal-700">{i + 1}</span>
                  <p className="mt-3 font-semibold text-ink">{f}</p>
                </div>
              ))}
            </div>
            {p.rewards && p.rewards.length > 0 && <CheckList title="Rewards" items={p.rewards} />}
          </section>

          {/* Rates and fees */}
          {sections.some((s) => s.id === "rates") && (
            <section className="space-y-6">
              <SectionHeading id="rates" eyebrow="Rates & fees" title="What it costs and what it earns" />
              {p.rateTable ? (
                <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                  <div className="space-y-3">
                    <RateTableCard table={p.rateTable} />
                    <Link href="/interest-rates" className="inline-flex text-sm font-bold text-teal-700 hover:underline">
                      See all interest rates
                    </Link>
                  </div>
                  <div className="space-y-6">
                    {p.fees?.length > 0 && <KeyValueList title="Fees and charges" rows={p.fees} />}
                    {p.rates?.length > 0 && <KeyValueList title="Other rates" rows={p.rates} />}
                    {category === "loan" && <EmiCalculator initialRate={loanRate(p) ?? 9} applyHref={cta.href} />}
                  </div>
                </div>
              ) : (
                <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                  {p.fees?.length > 0 && <KeyValueList title="Fees and charges" rows={p.fees} />}
                  {p.rates?.length > 0 && <KeyValueList title="Other rates" rows={p.rates} />}
                </div>
              )}
            </section>
          )}

          {/* Eligibility and documents */}
          {sections.some((s) => s.id === "eligibility") && (
            <section className="space-y-6">
              <SectionHeading id="eligibility" eyebrow="Before you apply" title="Eligibility and documents" />
              <div className="grid gap-6 md:grid-cols-2">
                {p.eligibility?.length > 0 && <CheckList title="Who can apply" items={p.eligibility} />}
                {p.documents?.length > 0 && <CheckList title="Documents you need" items={p.documents} icon="doc" />}
              </div>
            </section>
          )}

          {/* FAQs */}
          {p.faqs?.length > 0 && (
            <section className="space-y-6">
              <SectionHeading id="faqs" eyebrow="Questions" title="Frequently asked questions" />
              <FaqList faqs={p.faqs} />
            </section>
          )}

          {/* Related */}
          {related.length > 0 && (
            <section className="space-y-6">
              <SectionHeading eyebrow="You may also like" title={`More ${CATEGORY_LABEL[category].toLowerCase()}`} />
              <ProductCardGrid items={related} />
            </section>
          )}
        </div>
      </div>

      {/* Mobile apply bar */}
      <div className="sticky bottom-0 z-30 border-t border-line bg-white p-3 md:hidden">
        <Link href={cta.href} className="flex h-12 items-center justify-center rounded-md bg-teal-600 font-bold text-white">
          {cta.label}
        </Link>
      </div>
    </>
  );
}
