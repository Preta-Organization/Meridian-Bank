import { notFound } from "next/navigation";
import { getPage } from "@/lib/content";
import { SectionRenderer } from "./SectionRenderer";

/** A page made of sections in Studio, found by slug ("about", "legal/terms"). */
export async function CmsPage({ slug, crumbs }: { slug: string; crumbs: { label: string; href?: string }[] }) {
  const page = await getPage(slug);
  if (!page?.sections?.length) notFound();
  return <SectionRenderer sections={page.sections} breadcrumbs={[...crumbs, { label: page.title }]} />;
}

export async function cmsMetadata(slug: string) {
  const page = await getPage(slug);
  return page ? { title: page.title, description: page.description } : {};
}
