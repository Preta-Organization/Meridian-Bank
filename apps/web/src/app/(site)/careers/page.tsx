import { CmsPage, cmsMetadata } from "@/components/sections/CmsPage";

export const generateMetadata = () => cmsMetadata("careers");

export default function Page() {
  return <CmsPage slug="careers" crumbs={[{ label: "Personal", href: "/" }]} />;
}
