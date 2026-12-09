"use client";

import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { FaqView } from "@/lib/content";

/** All FAQs with a category filter and a search box. Each answer is a native <details>. */
export function FaqExplorer({ faqs, categories }: { faqs: FaqView[]; categories: string[] }) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter(
      (f) => (!category || f.category === category) && (!q || `${f.question} ${f.answer}`.toLowerCase().includes(q)),
    );
  }, [faqs, category, query]);

  const groups = categories.map((c) => ({ c, list: shown.filter((f) => f.category === c) })).filter((g) => g.list.length);

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
        <label className="relative block">
          <span className="sr-only">Search FAQs</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions"
            className="h-11 w-full rounded-md bg-white pl-9 pr-3 text-sm ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </label>
        <div role="group" aria-label="FAQ categories" className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
          {["", ...categories].map((c) => {
            const selected = c === category;
            return (
              <button
                key={c || "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(c)}
                className={`whitespace-nowrap rounded-md px-4 py-2 text-left text-sm font-bold ring-1 transition-colors ${
                  selected ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-800 ring-line hover:ring-navy-700"
                }`}
              >
                {c || "All topics"}
              </button>
            );
          })}
        </div>
      </aside>

      <div className="space-y-10">
        <p className="text-sm text-muted" aria-live="polite">
          {shown.length} {shown.length === 1 ? "question" : "questions"}
        </p>
        {groups.map(({ c, list }) => (
          <section key={c}>
            <h2 className="mb-4 text-xl font-extrabold text-navy-900">{c}</h2>
            <div className="divide-y divide-line rounded-2xl bg-white shadow-card ring-1 ring-line">
              {list.map((f) => (
                <details key={f.question} className="group px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-muted">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        {!groups.length && <p className="rounded-2xl bg-white p-8 text-center text-muted ring-1 ring-line">No questions match your search.</p>}
      </div>
    </div>
  );
}
