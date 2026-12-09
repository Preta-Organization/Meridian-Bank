import type { Metadata } from "next";
import { CalculatorIndex } from "@/components/calculators/CalculatorPage";
import { Breadcrumbs } from "@/components/product/ProductParts";

export const metadata: Metadata = { title: "Calculators" };

export default function CalculatorsPage() {
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Calculators" }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Calculators</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">Plan loans, deposits and investments with real numbers before you apply.</p>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <CalculatorIndex />
        </div>
      </div>
    </>
  );
}
