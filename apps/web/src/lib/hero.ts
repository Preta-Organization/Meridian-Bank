import type { HeroSlide } from "@meridian/content";

/* eslint-disable @typescript-eslint/no-explicit-any -- slide shapes come from GROQ */

export const hasLink = (l: any): l is { label: string; href: string } => Boolean(l?.label && l?.href);

/** A heroCarousel section's slides as HeroCarousel takes them; slides without a title or a link are left out. */
export function toHeroSlides(raw: any[] | null | undefined): HeroSlide[] {
  return (raw ?? [])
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
}
