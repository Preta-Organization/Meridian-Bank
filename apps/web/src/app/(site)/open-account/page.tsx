import { BadgePercent, Clock, CreditCard, Smartphone } from "lucide-react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/product/ProductParts";
import { OpenAccountFlow } from "@/components/onboarding/OpenAccountFlow";

export const metadata: Metadata = {
  title: "Open a savings account online",
  description: "Open a Meridian Advantage Savings account in minutes: mobile, details, KYC, done.",
};

const PERKS = [
  { icon: Clock, title: "Ready in minutes", text: "Account number, debit card and UPI ID as soon as you finish." },
  { icon: BadgePercent, title: "Up to 3.50% a year", text: "Interest credited every quarter." },
  { icon: CreditCard, title: "Platinum debit card", text: "Free unlimited withdrawals at Meridian ATMs." },
  { icon: Smartphone, title: "UPI from day one", text: "Pay anyone with your new @meridian UPI ID." },
];

export default function OpenAccountPage() {
  return (
    <>
      <section className="bg-navy-900 text-white">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-6">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Open account" }]} />
          <h1 className="mt-5 text-3xl font-extrabold text-white md:text-4xl">Open a savings account online</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">Advantage Savings, in five short steps. No branch visit, no paperwork.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_320px]">
        <OpenAccountFlow />
        <aside className="space-y-4">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3 rounded-xl bg-white p-4 text-ink shadow-card ring-1 ring-line">
              <Icon className="size-5 shrink-0 text-teal-600" aria-hidden="true" />
              <div>
                <p className="font-bold text-navy-900">{title}</p>
                <p className="text-sm text-muted">{text}</p>
              </div>
            </div>
          ))}
          <p className="rounded-xl bg-gold-100 p-4 text-sm text-navy-900">
            Demo bank: use made-up details. Mobile numbers start with 0, emails end with @example.com, and no PAN or Aadhaar is asked for.
          </p>
        </aside>
      </section>
    </>
  );
}
