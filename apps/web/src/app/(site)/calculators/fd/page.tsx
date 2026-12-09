import type { Metadata } from "next";
import { FdCalc } from "@/components/calculators/Calculators";
import { CalculatorPage, startingRates } from "@/components/calculators/CalculatorPage";
import { getRateTables } from "@/lib/content";

export const metadata: Metadata = { title: "FD calculator" };

export default async function Page() {
  const rates = startingRates(await getRateTables());
  return (
    <CalculatorPage
      slug="fd"
      intro="Find out what your fixed deposit will be worth at maturity."
      how={[
        "Maturity = P × (1 + r ÷ 400)^(4 × years): interest is compounded every quarter.",
        "The starting rate is the best general rate in the Meridian FD rate table. Senior citizens earn 0.50% more.",
        "TDS may be deducted on interest; this calculator shows the amount before tax.",
      ]}
    >
      <FdCalc rate={rates.fd} />
    </CalculatorPage>
  );
}
