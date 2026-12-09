import { DemoBanner } from "@/components/layout/DemoBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getSiteChrome } from "@/lib/content";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings, navigation, footer } = await getSiteChrome();
  return (
    <>
      <DemoBanner text={settings.demoBanner} />
      <Header navigation={navigation} />
      <main className="flex-1">{children}</main>
      <Footer columns={footer} settings={settings} />
    </>
  );
}
