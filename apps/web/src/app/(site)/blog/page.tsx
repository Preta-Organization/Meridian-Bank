import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/product/ProductParts";
import { getArticles } from "@/lib/content";

export const metadata: Metadata = { title: "Blog", description: "Money tips from Meridian (demo)." };

export default async function BlogPage() {
  const articles = await getArticles();
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Blog" }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Money matters</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">Plain-word guides on saving, borrowing, investing and staying safe.</p>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <Link key={a.href} href={a.href} className="group flex flex-col rounded-2xl bg-white p-6 text-ink shadow-card ring-1 ring-line transition hover:ring-teal-500">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-600">{a.category}</p>
              <h2 className="mt-2 text-lg font-bold text-navy-900">{a.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted">{a.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-teal-700 transition-all group-hover:gap-2.5">
                Read <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
