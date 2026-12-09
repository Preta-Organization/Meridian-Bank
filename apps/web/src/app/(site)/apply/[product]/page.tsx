import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ApplyFlow, type ApplyQuestion } from "@/components/apply/ApplyFlow";
import { Breadcrumbs, PageSkeleton } from "@/components/product/ProductParts";

const AGE: ApplyQuestion = { id: "age", label: "Age group", options: ["18 to 25", "26 to 35", "36 to 50", "51 to 60", "Above 60"] };
const WORK: ApplyQuestion = { id: "work", label: "You are", options: ["Salaried", "Self-employed", "Student", "Retired"] };
const CITY: ApplyQuestion = { id: "city", label: "City type", options: ["Metro", "Tier 2", "Tier 3", "Outside India"] };
const INCOME: ApplyQuestion = { id: "income", label: "Yearly income", options: ["Below ₹3 lakh", "₹3 to 10 lakh", "₹10 to 25 lakh", "Above ₹25 lakh"] };
const LOAN = (label: string, options: string[]): ApplyQuestion[] => [
  { id: "amount", label, options },
  { id: "tenure", label: "Tenure", options: ["Up to 3 years", "3 to 10 years", "10 to 20 years", "Above 20 years"] },
];

/** Every /apply/<name> link on the site. Choices only; see ApplyFlow. */
const FORMS: Record<string, { title: string; questions: ApplyQuestion[] }> = {
  "savings-account": { title: "Savings account", questions: [AGE, WORK, CITY, { id: "variant", label: "Account type", options: ["Advantage", "Zero balance", "Senior citizen", "Women's"] }] },
  "current-account": { title: "Current account", questions: [CITY, { id: "biz", label: "Business type", options: ["Proprietorship", "Partnership", "Company", "Startup"] }, { id: "cash", label: "Monthly cash deposits", options: ["Below ₹5 lakh", "₹5 to 10 lakh", "Above ₹10 lakh"] }] },
  "nri-account": { title: "NRI account", questions: [AGE, { id: "country", label: "Country of residence", options: ["UAE", "USA", "UK", "Singapore", "Other"] }, { id: "variant", label: "Account type", options: ["NRE", "NRO", "FCNR deposit"] }] },
  "credit-card": { title: "Credit card", questions: [AGE, WORK, INCOME, { id: "card", label: "Card you want", options: ["Horizon", "Voyager", "Cashback", "Fuel Plus", "Signature"] }] },
  "forex-card": { title: "Forex travel card", questions: [{ id: "trip", label: "Trip", options: ["Holiday", "Study", "Business"] }, { id: "currency", label: "Main currency", options: ["USD", "EUR", "GBP", "AED", "Other"] }] },
  "gift-card": { title: "Gift card", questions: [{ id: "value", label: "Value", options: ["₹500", "₹1,000", "₹5,000", "₹10,000"] }, { id: "design", label: "Design", options: ["Birthday", "Wedding", "Festive", "Thank you"] }] },
  "home-loan": { title: "Home loan", questions: [AGE, WORK, INCOME, ...LOAN("Loan amount", ["Below ₹25 lakh", "₹25 to 75 lakh", "₹75 lakh to ₹2 crore", "Above ₹2 crore"])] },
  "personal-loan": { title: "Personal loan", questions: [AGE, WORK, INCOME, ...LOAN("Loan amount", ["Below ₹2 lakh", "₹2 to 10 lakh", "₹10 to 25 lakh", "Above ₹25 lakh"])] },
  "car-loan": { title: "Car or two-wheeler loan", questions: [AGE, WORK, INCOME, { id: "vehicle", label: "Vehicle", options: ["New car", "Used car", "Two-wheeler", "Electric"] }] },
  "education-loan": { title: "Education loan", questions: [{ id: "where", label: "Study in", options: ["India", "USA", "UK", "Canada", "Other"] }, { id: "course", label: "Course", options: ["Undergraduate", "Postgraduate", "Professional"] }, ...LOAN("Loan amount", ["Below ₹10 lakh", "₹10 to 50 lakh", "Above ₹50 lakh"])] },
  "gold-loan": { title: "Gold loan", questions: [{ id: "gold", label: "Gold weight", options: ["Below 20 g", "20 to 50 g", "50 to 100 g", "Above 100 g"] }, CITY] },
  "business-loan": { title: "Business loan", questions: [{ id: "years", label: "Years in business", options: ["Below 2", "2 to 5", "Above 5"] }, { id: "turnover", label: "Yearly turnover", options: ["Below ₹1 crore", "₹1 to 10 crore", "Above ₹10 crore"] }, ...LOAN("Loan amount", ["Below ₹25 lakh", "₹25 lakh to ₹2 crore", "Above ₹2 crore"])] },
  "fixed-deposit": { title: "Fixed deposit", questions: [AGE, { id: "amount", label: "Amount", options: ["Below ₹1 lakh", "₹1 to 10 lakh", "Above ₹10 lakh"] }, { id: "tenure", label: "Tenure", options: ["Below 1 year", "1 to 3 years", "3 to 5 years", "Above 5 years"] }, { id: "payout", label: "Interest payout", options: ["Monthly", "Quarterly", "At maturity"] }] },
  demat: { title: "Demat and trading account", questions: [AGE, { id: "experience", label: "Investing experience", options: ["New", "1 to 3 years", "Above 3 years"] }] },
  insurance: { title: "Insurance quote", questions: [AGE, { id: "type", label: "Cover", options: ["Life", "Health", "Motor", "Travel"] }, { id: "members", label: "People covered", options: ["Just me", "Me and spouse", "Family"] }] },
};

export function generateStaticParams() {
  return Object.keys(FORMS).map((product) => ({ product }));
}

export async function generateMetadata({ params }: PageProps<"/apply/[product]">): Promise<Metadata> {
  const f = FORMS[(await params).product];
  return f ? { title: `Apply: ${f.title}` } : {};
}

export default function ApplyPage({ params }: PageProps<"/apply/[product]">) {
  return (
    <Suspense fallback={<PageSkeleton cards={0} />}>
      <Apply params={params} />
    </Suspense>
  );
}

async function Apply({ params }: { params: PageProps<"/apply/[product]">["params"] }) {
  const form = FORMS[(await params).product];
  if (!form) notFound();
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-3xl px-4 py-12">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Apply" }, { label: form.title }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Apply for {form.title.toLowerCase()}</h1>
          <p className="mt-3 text-lg text-navy-100">Takes about a minute. Choices only, nothing to type.</p>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
          <p className="flex gap-3 rounded-xl bg-gold-100 p-4 text-sm text-navy-900">
            <ShieldAlert className="size-5 shrink-0" aria-hidden="true" />
            Demo form. It does not ask for your name, phone, PAN or Aadhaar, and nothing you choose is sent or saved.
          </p>
          <ApplyFlow product={form.title} questions={form.questions} />
        </div>
      </div>
    </>
  );
}
