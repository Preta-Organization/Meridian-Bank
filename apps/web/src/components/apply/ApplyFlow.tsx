"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export type ApplyQuestion = { id: string; label: string; options: string[] };

/**
 * Demo application: three steps, choices only (no text boxes), so no real personal data can be
 * typed in. Nothing is sent anywhere; the reference number is made up in the browser.
 */
export function ApplyFlow({ product, questions }: { product: string; questions: ApplyQuestion[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [ref, setRef] = useState("");
  const half = Math.ceil(questions.length / 2);
  const groups = [questions.slice(0, half), questions.slice(half)];
  const STEPS = ["About you", "Your needs", "Review"];
  const ready = (g: ApplyQuestion[]) => g.every((q) => answers[q.id]);

  if (ref) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-line">
        <CheckCircle2 className="mx-auto size-14 text-teal-600" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-extrabold text-navy-900">Application received (demo)</h2>
        <p className="mt-2 text-muted">Reference number</p>
        <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-navy-900">{ref}</p>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">
          This is a demo. Nothing was sent or saved, and no {product.toLowerCase()} will be opened.
        </p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-md bg-navy-900 px-6 font-bold text-white">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white shadow-card ring-1 ring-line">
      <ol className="flex border-b border-line text-sm font-bold">
        {STEPS.map((s, i) => (
          <li key={s} className={`flex-1 px-4 py-4 text-center ${i === step ? "border-b-2 border-teal-600 text-navy-900" : i < step ? "text-teal-700" : "text-muted"}`}>
            <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-navy-50 text-xs">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <div className="p-6 md:p-8">
        {step < 2 ? (
          <fieldset className="space-y-6">
            <legend className="sr-only">{STEPS[step]}</legend>
            {groups[step].map((q) => (
              <div key={q.id}>
                <p className="font-semibold text-ink">{q.label}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {q.options.map((o) => {
                    const selected = answers[q.id] === o;
                    return (
                      <button
                        key={o}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setAnswers({ ...answers, [q.id]: o })}
                        className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${
                          selected ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-800 ring-line hover:ring-navy-700"
                        }`}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </fieldset>
        ) : (
          <dl className="divide-y divide-line text-sm">
            <div className="flex justify-between py-3"><dt className="text-muted">Product</dt><dd className="font-semibold">{product}</dd></div>
            {questions.map((q) => (
              <div key={q.id} className="flex justify-between gap-6 py-3">
                <dt className="text-muted">{q.label}</dt>
                <dd className="text-right font-semibold">{answers[q.id]}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-8 flex justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
            className="h-11 rounded-md px-6 font-bold text-navy-800 ring-1 ring-line disabled:invisible"
          >
            Back
          </button>
          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              disabled={!ready(groups[step])}
              className="h-11 rounded-md bg-teal-600 px-6 font-bold text-white disabled:opacity-40"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setRef(`DEMO-${Math.floor(100000 + Math.random() * 900000)}`)}
              className="h-11 rounded-md bg-teal-600 px-6 font-bold text-white"
            >
              Submit (demo)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
