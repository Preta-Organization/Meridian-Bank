"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { HeroSlide } from "@meridian/content";
import { HERO_PHOTO, photo } from "@/lib/images";

/** Solid colour on the text side, fading into the photo. */
const THEMES: Record<HeroSlide["theme"], { bg: string; fade: string }> = {
  navy: { bg: "bg-navy-900", fade: "from-navy-900 via-navy-900/85" },
  teal: { bg: "bg-teal-700", fade: "from-teal-700 via-teal-700/85" },
  plum: { bg: "bg-[#3b1a5a]", fade: "from-[#3b1a5a] via-[#3b1a5a]/85" },
  sunrise: { bg: "bg-[#b4471f]", fade: "from-[#b4471f] via-[#b4471f]/85" },
};

/** eager: false for a hidden Preta placement candidate, so its first photo is not preloaded. */
export function HeroCarousel({ slides, eager = true }: { slides: HeroSlide[]; eager?: boolean }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(i + 1), 6000);
    return () => clearTimeout(t);
  }, [i, paused, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative overflow-hidden bg-navy-900"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, idx) => {
        const theme = THEMES[s.theme] ?? THEMES.navy;
        const pic = photo(s.image, s.imageAlt ?? undefined, HERO_PHOTO, s.art, HERO_PHOTO.home);
        return (
          <div
            key={s.title}
            aria-hidden={idx !== i}
            className={`${theme.bg} text-white transition-opacity duration-700 ${
              idx === i ? "relative opacity-100" : "absolute inset-0 opacity-0 pointer-events-none"
            }`}
          >
            {pic && (
              <div className="absolute inset-y-0 right-0 w-full md:w-[60%]">
                <Image
                  src={pic.src}
                  alt={pic.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover object-center"
                  {...(idx === 0 && eager ? { preload: true, loading: "eager" as const, fetchPriority: "high" as const } : {})}
                />
                <div className={`absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r ${theme.fade} to-transparent md:to-transparent`} />
              </div>
            )}
            <div className="relative mx-auto max-w-7xl px-4 pt-40 pb-36 md:pt-20 md:pb-44 min-h-[520px] md:min-h-[540px] flex items-end md:items-center">
              <div className="max-w-xl">
                <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">{s.eyebrow}</p>
                <h1 className="mt-4 text-3xl md:text-5xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">{s.title}</h1>
                <p className="mt-4 text-base md:text-lg text-white/90">{s.text}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={s.cta.href} className="rounded-md bg-white px-6 py-3 font-bold text-navy-900 hover:bg-navy-50 hover:text-navy-900">
                    {s.cta.label}
                  </Link>
                  {s.secondaryCta && (
                    <Link href={s.secondaryCta.href} className="rounded-md border-2 border-white/70 px-6 py-3 font-bold text-white hover:bg-white/10 hover:text-white">
                      {s.secondaryCta.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className="absolute bottom-24 md:bottom-28 inset-x-0">
        <div className="mx-auto max-w-7xl px-4 flex items-center gap-3">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="size-9 grid place-items-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/30 hover:text-white">
            <ChevronLeft className="size-5" />
          </button>
          <div className="flex gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                onClick={() => go(idx)}
                aria-label={`Slide ${idx + 1}`}
                aria-current={idx === i}
                className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-white" : "w-2 bg-white/50"}`}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="size-9 grid place-items-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/30 hover:text-white">
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
