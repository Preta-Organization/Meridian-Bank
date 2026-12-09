import type { Metadata } from "next";
import { EligibilityCalc } from "@/components/calculators/Calculators";
import { CalculatorPage, startingRates } from "@/components/calculators/CalculatorPage";
import { getRateTables } from "@/lib/content";

export const metadata: Metadata = { title: "Home loan eligibility calculator" };

export default async function Page() {
  const rates = startingRates(await getRateTables());
  return (
    <CalculatorPage
      slug="home-loan-eligibility"
      intro="See how much home loan you could get on your income and existing EMIs."
      how={[
        "Up to 50% of your monthly take-home income can go towards EMIs, including existing ones.",
        "The loan amount is the amount whose EMI fits in what is left.",
        "Actual eligibility also depends on your credit score, age and the property value.",
      ]}
    >
      <EligibilityCalc rate={rates.homeLoan} />
    </CalculatorPage>
  );
}
