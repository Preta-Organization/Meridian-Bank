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
import { ownScope } from "@/sanity/env";
import { getPlacementCandidates } from "@/sanity/lib/placements";

/** The Preta placement of the home page's hero: CMS campaigns that name it can fill it (PlacementSlot). */
const HOME_HERO = "home_hero";
/** The same for "What would you like to do today?": a campaign's Quick action set can replace the links. */
const QUICK_ACTIONS = "quick_actions";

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
  if (!page?.sections?.length) return <BuiltInHome />;
  // This page itself is the site's own content, not a candidate.
  const own = page._id ? [`${ownScope}|${page._id}`] : [];
  const [heroes, quickLinkSets] = await Promise.all([
    getPlacementCandidates(HOME_HERO, "hero", own),
    getPlacementCandidates(QUICK_ACTIONS, "quickLinks", own),
  ]);
  return (
    <SectionRenderer
      sections={page.sections}
      heroPlacement={{ name: HOME_HERO, candidates: heroes }}
      quickLinksPlacement={{ name: QUICK_ACTIONS, candidates: quickLinkSets }}
    />
  );
}
