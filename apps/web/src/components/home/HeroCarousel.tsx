"use client";

import { ChevronLeft, ChevronRight, CreditCard, House, PiggyBank, Plane } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { HeroSlide } from "@meridian/content";

const THEMES: Record<HeroSlide["theme"], string> = {
  navy: "from-navy-900 via-navy-800 to-navy-700",
  teal: "from-teal-700 via-teal-600 to-navy-800",
  plum: "from-[#3b1a5a] via-[#5a2a7a] to-navy-900",
  sunrise: "from-[#b4471f] via-[#d9772b] to-[#f2b233]",
};

const ART = { home: House, card: CreditCard, deposit: PiggyBank, travel: Plane };

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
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
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, idx) => {
        const Art = ART[s.art];
        return (
          <div
            key={s.title}
            aria-hidden={idx !== i}
            className={`bg-gradient-to-r ${THEMES[s.theme]} text-white transition-opacity duration-700 ${
              idx === i ? "relative opacity-100" : "absolute inset-0 opacity-0 pointer-events-none"
            }`}
          >
            <div className="mx-auto max-w-7xl px-4 pt-12 pb-40 md:pt-16 md:pb-44 grid md:grid-cols-2 gap-8 items-center min-h-[420px]">
              <div>
                <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">{s.eyebrow}</p>
                <h1 className="mt-4 text-3xl md:text-5xl font-extrabold leading-tight tracking-tight">{s.title}</h1>
                <p className="mt-4 max-w-xl text-base md:text-lg text-white/85">{s.text}</p>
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
              <div className="hidden md:flex justify-center" aria-hidden="true">
                <div className="relative size-72">
                  <div className="absolute inset-0 rounded-full bg-white/10" />
                  <div className="absolute inset-8 rounded-full bg-white/10" />
                  <div className="absolute inset-0 grid place-items-center">
                    <Art className="size-28 text-white" strokeWidth={1.4} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className="absolute bottom-24 md:bottom-28 inset-x-0">
        <div className="mx-auto max-w-7xl px-4 flex items-center gap-3">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="size-9 grid place-items-center rounded-full bg-white/20 text-white hover:bg-white/30">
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
          <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="size-9 grid place-items-center rounded-full bg-white/20 text-white hover:bg-white/30">
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
