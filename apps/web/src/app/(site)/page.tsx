import {
  articles, fdRates, heroSlides, notices, offers, productTabs, quickLinks, rateStrip, stats,
} from "@meridian/content";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { ProductTabs } from "@/components/home/ProductTabs";
import { QuickActions } from "@/components/home/QuickActions";
import {
  AppDownload, BlogTeaser, CtaBanner, NoticeTicker, OffersRow, RatesAndTools, TrustBand,
} from "@/components/home/Sections";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import { getPage } from "@/lib/content";

/** Built-in home page, shown until the "home" page exists in Sanity. */
function BuiltInHome() {
  return (
    <>
      <HeroCarousel slides={heroSlides} />
      <QuickActions items={quickLinks} />
      <NoticeTicker notices={notices} />
      <ProductTabs tabs={productTabs} />
      <RatesAndTools fdRates={fdRates} rateStrip={rateStrip} />
      <OffersRow offers={offers} />
      <AppDownload />
      <TrustBand stats={stats} />
      <CtaBanner />
      <BlogTeaser articles={articles} />
    </>
  );
}

export default async function HomePage() {
  const page = await getPage("home");
  return page?.sections?.length ? <SectionRenderer sections={page.sections} /> : <BuiltInHome />;
}
