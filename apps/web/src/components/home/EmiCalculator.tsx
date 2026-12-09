"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { inr, Slider } from "@/components/calculators/ui";

/** Standard reducing-balance EMI: P·r·(1+r)^n / ((1+r)^n − 1). */
export function EmiCalculator({
  initialAmount = 5_000_000,
  initialRate = 8.4,
  initialYears = 20,
  applyHref = "/apply/home-loan",
}: { initialAmount?: number; initialRate?: number; initialYears?: number; applyHref?: string } = {}) {
  const [amount, setAmount] = useState(initialAmount);
  const [rate, setRate] = useState(initialRate);
  const [years, setYears] = useState(initialYears);

  const { emi, interest, total } = useMemo(() => {
    const r = rate / 12 / 100;
    const n = years * 12;
    const emi = r === 0 ? amount / n : (amount * r * (1 + r) ** n) / ((1 + r) ** n - 1);
    return { emi, total: emi * n, interest: emi * n - amount };
  }, [amount, rate, years]);

  const principalShare = Math.round((amount / total) * 100);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
      <h3 className="text-lg font-bold text-navy-900">EMI calculator</h3>
      <div className="mt-5 space-y-5">
        <Slider label="Loan amount" value={amount} min={100_000} max={20_000_000} step={100_000} format={inr} onChange={setAmount} />
        <Slider label="Interest rate" value={rate} min={6} max={18} step={0.05} format={(n) => `${n.toFixed(2)}%`} onChange={setRate} />
        <Slider label="Tenure" value={years} min={1} max={30} step={1} format={(n) => `${n} years`} onChange={setYears} />
      </div>
      <div className="mt-6 rounded-xl bg-navy-50 p-4">
        <p className="text-sm text-muted">Monthly EMI</p>
        <p className="text-3xl font-extrabold text-navy-900">{inr(emi)}</p>
        <div className="mt-3 h-2 rounded-full bg-gold-500 overflow-hidden" aria-hidden="true">
          <div className="h-full bg-teal-600" style={{ width: `${principalShare}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span><span className="inline-block size-2 rounded-full bg-teal-600 mr-1" />Principal {inr(amount)}</span>
          <span><span className="inline-block size-2 rounded-full bg-gold-500 mr-1" />Interest {inr(interest)}</span>
        </div>
      </div>
      <Link href={applyHref} className="mt-5 flex h-11 items-center justify-center rounded-md bg-teal-600 font-bold text-white hover:bg-teal-700">
        Apply for a loan
      </Link>
    </div>
  );
}
