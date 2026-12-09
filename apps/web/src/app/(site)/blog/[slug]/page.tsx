import type { Metadata } from "next";
import { PortableText } from "next-sanity";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs, PageSkeleton } from "@/components/product/ProductParts";
import { getArticle, getArticleSlugs } from "@/lib/content";

export async function generateStaticParams() {
  return (await getArticleSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? { title: a.title, description: a.excerpt } : {};
}

export default function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton cards={0} />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-3xl px-4 py-12">
          <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: a.category }]} />
          <h1 className="mt-5 text-3xl font-extrabold leading-tight md:text-4xl">{a.title}</h1>
          <p className="mt-3 text-lg text-navy-100">{a.excerpt}</p>
        </div>
      </section>
      <article className="mx-auto max-w-3xl space-y-5 px-4 py-12 text-lg leading-relaxed text-ink">
        {a.body?.length ? <PortableText value={a.body} /> : <p className="text-muted">This article is being written.</p>}
      </article>
    </>
  );
}
