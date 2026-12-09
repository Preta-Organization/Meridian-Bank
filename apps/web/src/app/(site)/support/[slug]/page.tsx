import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/product/ProductParts";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import { getChildSlugs, getPage } from "@/lib/content";

export async function generateStaticParams() {
  return (await getChildSlugs("support/")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/support/[slug]">): Promise<Metadata> {
  const page = await getPage(`support/${(await params).slug}`);
  return page ? { title: page.title, description: page.description } : {};
}

/** Any help centre page made in Studio with the slug "support/<name>". */
export default function SupportPage({ params }: PageProps<"/support/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SupportContent params={params} />
    </Suspense>
  );
}

async function SupportContent({ params }: { params: PageProps<"/support/[slug]">["params"] }) {
  const { slug } = await params;
  const page = await getPage(`support/${slug}`);
  if (!page?.sections?.length) notFound();
  return (
    <SectionRenderer
      sections={page.sections}
      breadcrumbs={[{ label: "Personal", href: "/" }, { label: "Help centre", href: "/support" }, { label: page.title }]}
    />
  );
}
