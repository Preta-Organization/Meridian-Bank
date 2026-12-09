import type { Metadata } from "next";
import { RdCalc } from "@/components/calculators/Calculators";
import { CalculatorPage, startingRates } from "@/components/calculators/CalculatorPage";
import { getRateTables } from "@/lib/content";

export const metadata: Metadata = { title: "RD calculator" };

export default async function Page() {
  const rates = startingRates(await getRateTables());
  return (
    <CalculatorPage
      slug="rd"
      intro="See what a fixed monthly saving grows to with a recurring deposit."
      how={[
        "Each instalment earns interest compounded quarterly from the month it is paid until maturity.",
        "The starting rate is the best general rate in the Meridian RD rate table.",
      ]}
    >
      <RdCalc rate={rates.rd} />
    </CalculatorPage>
  );
}
