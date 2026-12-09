"use client";

import { useMemo, useState } from "react";
import { CalculatorFrame, inr, inrShort, Slider } from "./ui";

const pct = (n: number) => `${n.toFixed(2)}%`;
const yrs = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;

/** Monthly EMI on a reducing balance: P·r·(1+r)^n / ((1+r)^n − 1). */
export const emiOf = (principal: number, annualRate: number, months: number) => {
  const r = annualRate / 12 / 100;
  return r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
};

export function EmiCalc({ rate = 8.4 }: { rate?: number }) {
  const [amount, setAmount] = useState(5_000_000);
  const [r, setR] = useState(rate);
  const [years, setYears] = useState(20);
  const emi = emiOf(amount, r, years * 12);
  const total = emi * years * 12;
  return (
    <CalculatorFrame
      inputs={
        <>
          <Slider label="Loan amount" value={amount} min={100_000} max={20_000_000} step={100_000} format={inrShort} onChange={setAmount} />
          <Slider label="Interest rate (per year)" value={r} min={6} max={18} step={0.05} format={pct} onChange={setR} />
          <Slider label="Tenure" value={years} min={1} max={30} step={1} format={yrs} onChange={setYears} />
        </>
      }
      headline="Monthly EMI"
      value={inr(emi)}
      split={{ share: (amount / total) * 100, first: `Principal ${inr(amount)}`, second: `Interest ${inr(total - amount)}` }}
      rows={[
        { label: "Total interest", value: inr(total - amount) },
        { label: "Total amount payable", value: inr(total) },
      ]}
      cta={{ label: "Apply for a loan", href: "/personal/loans" }}
    />
  );
}

/** Fixed deposit with quarterly compounding, as Indian banks pay it: P·(1 + r/400)^(4t). */
export function FdCalc({ rate = 7.25 }: { rate?: number }) {
  const [amount, setAmount] = useState(500_000);
  const [r, setR] = useState(rate);
  const [years, setYears] = useState(3);
  const maturity = amount * (1 + r / 400) ** (4 * years);
  return (
    <CalculatorFrame
      inputs={
        <>
          <Slider label="Deposit amount" value={amount} min={5_000} max={10_000_000} step={5_000} format={inrShort} onChange={setAmount} />
          <Slider label="Interest rate (per year)" value={r} min={3} max={9} step={0.05} format={pct} onChange={setR} />
          <Slider label="Tenure" value={years} min={1} max={10} step={1} format={yrs} onChange={setYears} />
        </>
      }
      headline="Maturity amount"
      value={inr(maturity)}
      split={{ share: (amount / maturity) * 100, first: `Deposit ${inr(amount)}`, second: `Interest ${inr(maturity - amount)}` }}
      rows={[
        { label: "Interest earned", value: inr(maturity - amount) },
        { label: "Effective yearly yield", value: pct(((1 + r / 400) ** 4 - 1) * 100) },
      ]}
      cta={{ label: "Open an FD", href: "/personal/deposits/fixed-deposit" }}
    />
  );
}

/** Recurring deposit: each monthly instalment grows with quarterly compounding until maturity. */
export function RdCalc({ rate = 7.1 }: { rate?: number }) {
  const [monthly, setMonthly] = useState(5_000);
  const [r, setR] = useState(rate);
  const [years, setYears] = useState(3);
  const { maturity, paid } = useMemo(() => {
    const months = years * 12;
    let maturity = 0;
    for (let m = months; m >= 1; m--) maturity += monthly * (1 + r / 400) ** ((4 * m) / 12);
    return { maturity, paid: monthly * months };
  }, [monthly, r, years]);
  return (
    <CalculatorFrame
      inputs={
        <>
          <Slider label="Monthly instalment" value={monthly} min={500} max={200_000} step={500} format={inr} onChange={setMonthly} />
          <Slider label="Interest rate (per year)" value={r} min={3} max={9} step={0.05} format={pct} onChange={setR} />
          <Slider label="Tenure" value={years} min={1} max={10} step={1} format={yrs} onChange={setYears} />
        </>
      }
      headline="Maturity amount"
      value={inr(maturity)}
      split={{ share: (paid / maturity) * 100, first: `Deposited ${inr(paid)}`, second: `Interest ${inr(maturity - paid)}` }}
      rows={[
        { label: "Total deposited", value: inr(paid) },
        { label: "Interest earned", value: inr(maturity - paid) },
      ]}
      cta={{ label: "Open an RD", href: "/personal/deposits/recurring-deposit" }}
    />
  );
}

/** SIP future value, paid at the start of each month: P·((1+i)^n − 1)/i·(1+i). */
export const sipValue = (monthly: number, annualReturn: number, months: number) => {
  const i = annualReturn / 12 / 100;
  return i === 0 ? monthly * months : monthly * (((1 + i) ** months - 1) / i) * (1 + i);
};

export function SipCalc() {
  const [monthly, setMonthly] = useState(10_000);
  const [ret, setRet] = useState(12);
  const [years, setYears] = useState(15);
  const value = sipValue(monthly, ret, years * 12);
  const invested = monthly * years * 12;
  return (
    <CalculatorFrame
      inputs={
        <>
          <Slider label="Monthly SIP" value={monthly} min={100} max={200_000} step={100} format={inr} onChange={setMonthly} />
          <Slider label="Expected return (per year)" value={ret} min={1} max={20} step={0.5} format={pct} onChange={setRet} />
          <Slider label="Time period" value={years} min={1} max={40} step={1} format={yrs} onChange={setYears} />
        </>
      }
      headline="Estimated value"
      value={inr(value)}
      split={{ share: (invested / value) * 100, first: `Invested ${inr(invested)}`, second: `Gains ${inr(value - invested)}` }}
      rows={[
        { label: "Amount invested", value: inr(invested) },
        { label: "Estimated gains", value: inr(value - invested) },
      ]}
      cta={{ label: "Start a SIP", href: "/personal/investments/mutual-funds" }}
    />
  );
}

/**
 * Home loan eligibility: up to 50% of monthly income can go to EMIs (fixed obligation to income
 * ratio). The loan is the amount whose EMI equals what is left after existing EMIs.
 */
export function EligibilityCalc({ rate = 8.4 }: { rate?: number }) {
  const [income, setIncome] = useState(100_000);
  const [existing, setExisting] = useState(10_000);
  const [r, setR] = useState(rate);
  const [years, setYears] = useState(20);
  const FOIR = 0.5;
  const maxEmi = Math.max(0, income * FOIR - existing);
  const perLakhEmi = emiOf(100_000, r, years * 12);
  const loan = (maxEmi / perLakhEmi) * 100_000;
  return (
    <CalculatorFrame
      inputs={
        <>
          <Slider label="Monthly take-home income" value={income} min={20_000} max={1_000_000} step={5_000} format={inr} onChange={setIncome} />
          <Slider label="Existing EMIs per month" value={existing} min={0} max={500_000} step={1_000} format={inr} onChange={setExisting} />
          <Slider label="Interest rate (per year)" value={r} min={6} max={14} step={0.05} format={pct} onChange={setR} />
          <Slider label="Tenure" value={years} min={5} max={30} step={1} format={yrs} onChange={setYears} />
        </>
      }
      headline="You may be eligible for"
      value={inrShort(loan)}
      rows={[
        { label: "EMI you can afford", value: inr(maxEmi) },
        { label: "Share of income for EMIs", value: "Up to 50%" },
        { label: "EMI per ₹1 lakh", value: inr(perLakhEmi) },
      ]}
      cta={{ label: "Apply for a home loan", href: "/personal/loans/home-loan" }}
    />
  );
}

/**
 * Retirement: today's monthly expenses grown by inflation until retirement, a corpus that pays
 * them (rising with inflation) for the years after, and the monthly SIP that builds that corpus.
 */
export function RetirementCalc() {
  const [age, setAge] = useState(30);
  const [retireAt, setRetireAt] = useState(60);
  const [expenses, setExpenses] = useState(50_000);
  const [inflation, setInflation] = useState(6);
  const [preReturn, setPreReturn] = useState(11);
  const yearsAfter = 25;
  const postReturn = 7;

  const years = Math.max(1, retireAt - age);
  const expenseAtRetirement = expenses * (1 + inflation / 100) ** years;
  const real = (1 + postReturn / 100) / (1 + inflation / 100) - 1;
  const yearly = expenseAtRetirement * 12;
  const corpus = real === 0 ? yearly * yearsAfter : yearly * ((1 - (1 + real) ** -yearsAfter) / real) * (1 + real);
  const sip = corpus / sipValue(1, preReturn, years * 12);

  return (
    <CalculatorFrame
      inputs={
        <>
          <Slider label="Your age" value={age} min={18} max={59} step={1} format={(n) => `${n} years`} onChange={(n) => { setAge(n); if (retireAt <= n) setRetireAt(n + 1); }} />
          <Slider label="Retire at" value={retireAt} min={age + 1} max={70} step={1} format={(n) => `${n} years`} onChange={setRetireAt} />
          <Slider label="Monthly expenses today" value={expenses} min={10_000} max={500_000} step={5_000} format={inr} onChange={setExpenses} />
          <Slider label="Inflation (per year)" value={inflation} min={3} max={10} step={0.5} format={pct} onChange={setInflation} />
          <Slider label="Return before retirement (per year)" value={preReturn} min={5} max={15} step={0.5} format={pct} onChange={setPreReturn} />
        </>
      }
      headline="Corpus you need"
      value={inrShort(corpus)}
      rows={[
        { label: "Monthly SIP to start now", value: inr(sip) },
        { label: "Monthly expenses at retirement", value: inr(expenseAtRetirement) },
        { label: "Assumed", value: `${yearsAfter} years after retirement, ${postReturn}% return` },
      ]}
      cta={{ label: "Explore NPS", href: "/personal/investments/nps" }}
    />
  );
}
