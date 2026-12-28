import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/product/ProductParts";
import { getForYouCards } from "@/lib/forYou";

export const metadata: Metadata = { title: "Picked for you", description: "Offers and news from every Meridian team (demo)." };

/** Cards from several tools on one page; Preta decides who sees which (lib/forYou.ts). */
export default async function ForYouPage() {
  const cards = await getForYouCards();
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-teal-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-14">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "For you" }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Picked for you</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">Offers and news from every Meridian team, in one place.</p>
        </div>
      </section>
      <div className="bg-page">
        <ul className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            // One <li> per card with its own data-content-id: the place Preta shows or hides.
            <li key={c.id} data-content-id={c.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
              {c.image && (
                <div className="relative h-56 bg-teal-50">
                  <Image src={c.image} alt="" fill sizes="(max-width: 640px) 90vw, 400px" className="object-cover" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <span className="self-start rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-teal-700">{c.source}</span>
                <h2 className="mt-3 text-xl font-extrabold text-navy-900">{c.title}</h2>
                {c.text && <p className="mt-2 text-muted">{c.text}</p>}
                <a
                  href={c.href}
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 font-bold text-teal-700 hover:text-teal-600"
                >
                  {c.label} <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
