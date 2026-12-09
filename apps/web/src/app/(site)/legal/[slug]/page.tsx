import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/product/ProductParts";
import { CmsPage, cmsMetadata } from "@/components/sections/CmsPage";
import { getChildSlugs } from "@/lib/content";

export async function generateStaticParams() {
  return (await getChildSlugs("legal/")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  return cmsMetadata(`legal/${(await params).slug}`);
}

export default function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton cards={0} />}>
      {params.then(({ slug }) => (
        <CmsPage slug={`legal/${slug}`} crumbs={[{ label: "Personal", href: "/" }, { label: "Legal" }]} />
      ))}
    </Suspense>
  );
}
