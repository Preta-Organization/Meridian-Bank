import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import { getPage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("support");
  return page ? { title: page.title, description: page.description } : {};
}

/** Help centre home: the Sanity page "support", built from sections. */
export default async function SupportHome() {
  const page = await getPage("support");
  if (!page?.sections?.length) notFound();
  return <SectionRenderer sections={page.sections} breadcrumbs={[{ label: "Personal", href: "/" }, { label: "Help centre" }]} />;
}
