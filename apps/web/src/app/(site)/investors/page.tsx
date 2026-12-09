import { CmsPage, cmsMetadata } from "@/components/sections/CmsPage";

export const generateMetadata = () => cmsMetadata("investors");

export default function Page() {
  return <CmsPage slug="investors" crumbs={[{ label: "Personal", href: "/" }]} />;
}
