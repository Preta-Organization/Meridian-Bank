import { CmsPage, cmsMetadata } from "@/components/sections/CmsPage";

export const generateMetadata = () => cmsMetadata("about");

export default function Page() {
  return <CmsPage slug="about" crumbs={[{ label: "Personal", href: "/" }]} />;
}
