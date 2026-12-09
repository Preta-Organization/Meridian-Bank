import type { Metadata } from "next";
import { RetirementCalc } from "@/components/calculators/Calculators";
import { CalculatorPage } from "@/components/calculators/CalculatorPage";

export const metadata: Metadata = { title: "Retirement planner" };

export default function Page() {
  return (
    <CalculatorPage
      slug="retirement"
      intro="Find the corpus you need to retire and the monthly SIP that gets you there."
      how={[
        "Today's monthly expenses are grown by inflation until you retire.",
        "The corpus pays those expenses, rising with inflation, for 25 years at a 7% return.",
        "The SIP is the monthly amount that grows to the corpus at your expected return before retirement.",
      ]}
    >
      <RetirementCalc />
    </CalculatorPage>
  );
}
