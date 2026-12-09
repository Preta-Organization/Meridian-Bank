import { OFFER_TONE, type HeroSlide, type Offer, type QuickIcon } from "@meridian/content";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { ProductTabs } from "@/components/home/ProductTabs";
import { QuickActions } from "@/components/home/QuickActions";
import {
  AppDownload, BlogTeaser, CtaBanner, NoticeTicker, OffersRow, RatesAndTools, RateStrip, TrustBand,
} from "@/components/home/Sections";
import { FaqList } from "@/components/product/ProductParts";
import { getArticles } from "@/lib/content";
import { FeatureGrid, InfoCards, PageHero, RichText, Steps } from "./ContentSections";

/* eslint-disable @typescript-eslint/no-explicit-any -- section shapes come from PAGE_QUERY */


const hasLink = (l: any): l is { label: string; href: string } => Boolean(l?.label && l?.href);

async function Blog({ heading, count }: { heading?: string; count?: number }) {
  const articles = (await getArticles()).slice(0, count ?? 3);
  return articles.length ? <BlogTeaser heading={heading} articles={articles} /> : null;
}

/**
 * Renders a page's sections in the order the editor arranged them in Sanity.
 * Unknown section types are skipped, so adding a type in Studio never breaks the site.
 */
export function SectionRenderer({
  sections,
  breadcrumbs,
}: {
  sections: any[];
  /** Shown in a pageHero section, built by the route from the page's place in the site. */
  breadcrumbs?: { label: string; href?: string }[];
}) {
  const out: React.ReactNode[] = [];

  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const k = s._key ?? i;

    switch (s._type) {
      case "heroCarousel": {
        const slides: HeroSlide[] = (s.slides ?? [])
          .filter((x: any) => x?.title && hasLink(x.cta))
          .map((x: any) => ({
            eyebrow: x.eyebrow ?? "",
            title: x.title,
            text: x.text ?? "",
            theme: x.theme ?? "navy",
            art: x.art ?? "home",
            image: x.image ?? null,
            imageAlt: x.imageAlt ?? null,
            cta: x.cta,
            ...(hasLink(x.secondaryCta) ? { secondaryCta: x.secondaryCta } : {}),
          }));
        if (slides.length) out.push(<HeroCarousel key={k} slides={slides} />);
        break;
      }
      case "quickLinks": {
        const items = (s.items ?? []).filter((x: any) => x?.label && x?.href).map((x: any) => ({ ...x, icon: (x.icon ?? "account") as QuickIcon }));
        if (items.length) out.push(<QuickActions key={k} items={items} />);
        break;
      }
      case "noticeStrip": {
        const notices = (s.notices ?? []).filter((x: any) => x?.text);
        if (notices.length) out.push(<NoticeTicker key={k} notices={notices} />);
        break;
      }
      case "productTiles": {
        const tabs = (s.tabs ?? [])
          .map((t: any) => ({ label: t.label, products: (t.products ?? []).filter((p: any) => p?.name && p?.href).map((p: any) => ({ ...p, features: p.features ?? [] })) }))
          .filter((t: any) => t.products.length);
        if (tabs.length) out.push(<ProductTabs key={k} tabs={tabs} />);
        break;
      }
      case "rateStrip": {
        // A strip directly before a rate table is shown inside that section, as one block.
        if (sections[i + 1]?._type === "rateTableSection") break;
        if (s.items?.length) out.push(<div key={k} className="mx-auto max-w-7xl px-4 py-8"><RateStrip items={s.items} /></div>);
        break;
      }
      case "rateTableSection": {
        const prev = sections[i - 1];
        const strip = prev?._type === "rateStrip" ? prev.items : undefined;
        if (s.rows?.length) out.push(<RatesAndTools key={k} heading={s.heading} fdRates={s.rows} rateStrip={strip} />);
        break;
      }
      case "offerCarousel": {
        const offers: Offer[] = (s.offers ?? [])
          .filter((o: any) => o?.title && o?.href)
          .map((o: any) => ({ ...o, partner: o.partner ?? "", text: o.text ?? "", category: o.category ?? "Offer", tone: OFFER_TONE[o.category] ?? OFFER_TONE.Shopping }));
        if (offers.length) out.push(<OffersRow key={k} heading={s.heading} offers={offers} />);
        break;
      }
      case "appDownload":
        out.push(<AppDownload key={k} heading={s.heading} text={s.text} points={s.points?.length ? s.points : undefined} />);
        break;
      case "stats":
        if (s.items?.length) out.push(<TrustBand key={k} heading={s.heading} stats={s.items} />);
        break;
      case "ctaBanner":
        if (s.title) out.push(<CtaBanner key={k} title={s.title} text={s.text} image={s.image} cta={hasLink(s.cta) ? s.cta : undefined} />);
        break;
      case "blogTeaser":
        out.push(<Blog key={k} heading={s.heading} count={s.count} />);
        break;
      case "pageHero":
        if (s.title) out.push(<PageHero key={k} eyebrow={s.eyebrow} title={s.title} text={s.text} tone={s.tone} cta={hasLink(s.cta) ? s.cta : undefined} breadcrumbs={breadcrumbs} />);
        break;
      case "infoCards": {
        const items = (s.items ?? []).filter((x: any) => x?.title);
        if (items.length) out.push(<InfoCards key={k} heading={s.heading} items={items} />);
        break;
      }
      case "steps": {
        const items = (s.items ?? []).filter((x: any) => x?.title).map((x: any) => ({ ...x, cta: hasLink(x.cta) ? x.cta : undefined }));
        if (items.length) out.push(<Steps key={k} heading={s.heading} intro={s.intro} items={items} />);
        break;
      }
      case "featureGrid": {
        const items = (s.items ?? []).filter((x: any) => x?.title);
        if (items.length) out.push(<FeatureGrid key={k} heading={s.heading} items={items} />);
        break;
      }
      case "richText":
        if (s.body?.length) out.push(<RichText key={k} heading={s.heading} body={s.body} />);
        break;
      case "faqBlock": {
        const faqs = (s.faqs ?? []).filter((x: any) => x?.question && x?.answer);
        if (faqs.length)
          out.push(
            <section key={k} className="py-12">
              <div className="mx-auto max-w-7xl px-4">
                {s.heading && <h2 className="mb-6 text-2xl font-extrabold text-navy-900 md:text-3xl">{s.heading}</h2>}
                <FaqList faqs={faqs} />
              </div>
            </section>,
          );
        break;
      }
      default:
        break;
    }
  }

  return <>{out}</>;
}
