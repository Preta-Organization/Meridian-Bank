import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PopupHost } from "@/components/layout/PopupHost";
import { getPopups, getSiteChrome } from "@/lib/content";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [{ settings, navigation, footer }, popups] = await Promise.all([getSiteChrome(), getPopups()]);
  return (
    <>
      <Header navigation={navigation} />
      <main className="flex-1">{children}</main>
      <Footer columns={footer} settings={settings} />
      {/* Suspense: PopupHost reads the path, which is only known at request time on some routes. */}
      <Suspense fallback={null}>
        <PopupHost popups={popups} />
      </Suspense>
    </>
  );
}
