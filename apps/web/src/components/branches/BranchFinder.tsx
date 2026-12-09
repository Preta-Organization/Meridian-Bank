"use client";

import { Banknote, Building2, Clock, MapPin, Navigation, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { BranchView } from "@/lib/content";

/** Branch and ATM search: city, type and free text. Directions open OpenStreetMap (no API key needed). */
export function BranchFinder({ branches }: { branches: BranchView[] }) {
  const cities = useMemo(() => [...new Set(branches.map((b) => b.city))].sort(), [branches]);
  const [city, setCity] = useState("");
  const [kind, setKind] = useState<"" | "branch" | "atm">("");
  const [q, setQ] = useState("");

  const shown = branches.filter(
    (b) =>
      (!city || b.city === city) &&
      (!kind || b.kind === kind) &&
      (!q.trim() || `${b.name} ${b.address} ${b.ifsc ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())),
  );

  return (
    <>
      <div className="grid gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line md:grid-cols-[1fr_200px_auto]">
        <label className="relative">
          <span className="sr-only">Search by area, name or IFSC</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by area, name or IFSC"
            className="h-11 w-full rounded-md pl-9 pr-3 text-sm ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </label>
        <label>
          <span className="sr-only">City</span>
          <select value={city} onChange={(e) => setCity(e.target.value)} className="h-11 w-full rounded-md bg-white px-3 text-sm ring-1 ring-line">
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Type" className="flex gap-1 rounded-md bg-navy-50 p-1">
          {(["", "branch", "atm"] as const).map((k) => (
            <button
              key={k || "all"}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`rounded px-4 text-sm font-bold ${kind === k ? "bg-navy-900 text-white" : "text-navy-800"}`}
            >
              {k === "" ? "All" : k === "branch" ? "Branches" : "ATMs"}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "location" : "locations"}
      </p>
      <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((b) => {
          const Icon = b.kind === "branch" ? Building2 : Banknote;
          return (
            <li key={b.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-100 text-teal-700">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-bold text-navy-900">{b.name}</h2>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">{b.kind === "branch" ? "Branch" : "ATM"}</p>
                </div>
              </div>
              <p className="mt-3 flex gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />{b.address}</p>
              <p className="mt-2 flex gap-2 text-sm text-muted"><Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{b.hours}</p>
              {b.ifsc && <p className="mt-2 text-sm">IFSC: <span className="font-mono font-semibold">{b.ifsc}</span></p>}
              {typeof b.lat === "number" && typeof b.lng === "number" && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${b.lat}&mlon=${b.lng}#map=16/${b.lat}/${b.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-bold text-teal-700 hover:underline"
                >
                  <Navigation className="size-4" aria-hidden="true" /> Directions
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
