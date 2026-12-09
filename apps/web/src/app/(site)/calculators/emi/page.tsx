import type { Metadata } from "next";
import { EmiCalc } from "@/components/calculators/Calculators";
import { CalculatorPage, startingRates } from "@/components/calculators/CalculatorPage";
import { getRateTables } from "@/lib/content";

export const metadata: Metadata = { title: "EMI calculator" };

export default async function Page() {
  const rates = startingRates(await getRateTables());
  return (
    <CalculatorPage
      slug="emi"
      intro="Work out the monthly instalment for a home, car or personal loan."
      how={[
        "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r the monthly rate and n the number of months.",
        "Interest is charged on the reducing balance, so early EMIs are mostly interest.",
        "The starting rate is the home loan rate from the Meridian loan rate table.",
      ]}
    >
      <EmiCalc rate={rates.homeLoan} />
    </CalculatorPage>
  );
}
