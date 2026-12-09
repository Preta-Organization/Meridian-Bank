"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ProductCard } from "@meridian/content";

export function ProductTabs({ tabs }: { tabs: { label: string; products: ProductCard[] }[] }) {
  const [active, setActive] = useState(0);
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-teal-600">Products for you</p>
            <h2 className="mt-1 text-3xl font-extrabold text-navy-900">Banking that fits every stage of life</h2>
          </div>
          <div role="tablist" aria-label="Product categories" className="flex gap-1 rounded-full bg-navy-50 p-1 overflow-x-auto no-scrollbar">
            {tabs.map((t, i) => (
              <button
                key={t.label}
                role="tab"
                type="button"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold transition-colors ${
                  i === active ? "bg-navy-900 text-white" : "text-navy-800 hover:bg-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div role="tabpanel" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tabs[active].products.map((p) => (
            <article key={p.name} className="flex flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-line hover:ring-teal-500 transition">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">{p.tagline}</p>
              <h3 className="mt-1 text-lg font-bold text-navy-900">{p.name}</h3>
              <p className="mt-3 inline-block self-start rounded-md bg-gold-100 px-2.5 py-1 text-sm font-bold text-navy-900">{p.highlight}</p>
              <ul className="mt-4 space-y-2 text-sm text-muted flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="size-4 mt-0.5 shrink-0 text-teal-600" /> {f}
                  </li>
                ))}
              </ul>
              <Link href={p.href} className="mt-6 inline-flex items-center gap-1.5 font-bold text-teal-700 hover:gap-2.5 transition-all">
                {p.cta} <ArrowRight className="size-4" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
