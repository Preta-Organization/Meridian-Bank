import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/product/ProductParts";
import { FaqExplorer } from "@/components/support/FaqExplorer";
import { getAllFaqs } from "@/lib/content";

export const metadata: Metadata = { title: "FAQs", description: "Answers on accounts, cards, loans, net banking and security." };

/** Topic order on the page; categories an editor adds in Studio appear after these. */
const ORDER = ["Accounts", "Cards", "Loans", "Deposits", "Investments", "Insurance", "Net banking", "Security", "General"];

export default async function FaqPage() {
  const faqs = await getAllFaqs();
  const found = [...new Set(faqs.map((f) => f.category || "General"))];
  const categories = [...ORDER.filter((c) => found.includes(c)), ...found.filter((c) => !ORDER.includes(c))];

  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-14">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Help centre", href: "/support" }, { label: "FAQs" }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Frequently asked questions</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">Search or browse answers on accounts, cards, loans, net banking and security.</p>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <FaqExplorer faqs={faqs.map((f) => ({ ...f, category: f.category || "General" }))} categories={categories} />
        </div>
      </div>
    </>
  );
}
