import { CmsPage, cmsMetadata } from "@/components/sections/CmsPage";

export const generateMetadata = () => cmsMetadata("press");

export default function Page() {
  return <CmsPage slug="press" crumbs={[{ label: "Personal", href: "/" }]} />;
}
