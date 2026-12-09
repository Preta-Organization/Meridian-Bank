"use client";

import Link from "next/link";

export const inr = (n: number) => "₹" + Math.round(Number.isFinite(n) ? n : 0).toLocaleString("en-IN");

/** Short Indian money format for slider labels: ₹50 lakh, ₹1.2 crore. */
export const inrShort = (n: number) =>
  n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} crore` : n >= 1e5 ? `₹${+(n / 1e5).toFixed(2)} lakh` : inr(n);

export function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (n: number) => string;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        <span className="font-semibold text-ink">{props.label}</span>
        <span className="font-bold text-navy-900">{props.format(props.value)}</span>
      </span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        className="mt-2 w-full accent-teal-600"
      />
    </label>
  );
}

/** Two-column calculator: inputs on the left, the answer on the right. */
export function CalculatorFrame({
  inputs,
  headline,
  value,
  rows,
  split,
  cta,
}: {
  inputs: React.ReactNode;
  headline: string;
  value: string;
  rows: { label: string; value: string }[];
  /** Share of the first part, 0 to 100, drawn as a bar (e.g. principal vs interest). */
  split?: { share: number; first: string; second: string };
  cta?: { label: string; href: string };
}) {
  return (
    <div className="grid overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line md:grid-cols-[1.2fr_1fr]">
      <div className="space-y-6 p-6 md:p-8">{inputs}</div>
      <div className="flex flex-col bg-navy-900 p-6 text-white md:p-8">
        <p className="text-sm text-navy-100">{headline}</p>
        <p className="mt-1 text-4xl font-extrabold" aria-live="polite">{value}</p>
        {split && (
          <>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-gold-500" aria-hidden="true">
              <div className="h-full bg-teal-500" style={{ width: `${Math.max(0, Math.min(100, split.share))}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs text-navy-100">
              <span><span className="mr-1 inline-block size-2 rounded-full bg-teal-500" />{split.first}</span>
              <span><span className="mr-1 inline-block size-2 rounded-full bg-gold-500" />{split.second}</span>
            </div>
          </>
        )}
        <dl className="mt-6 flex-1 divide-y divide-white/10 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-navy-100">{r.label}</dt>
              <dd className="font-bold">{r.value}</dd>
            </div>
          ))}
        </dl>
        {cta && (
          <Link href={cta.href} className="mt-6 flex h-11 items-center justify-center rounded-md bg-teal-500 font-bold text-white hover:bg-teal-600 hover:text-white">
            {cta.label}
          </Link>
        )}
      </div>
    </div>
  );
}
