import type { Metadata } from "next";
import { SipCalc } from "@/components/calculators/Calculators";
import { CalculatorPage } from "@/components/calculators/CalculatorPage";

export const metadata: Metadata = { title: "SIP calculator" };

export default function Page() {
  return (
    <CalculatorPage
      slug="sip"
      intro="Estimate the future value of a monthly mutual fund investment."
      how={[
        "Value = P × ((1 + i)^n − 1) ÷ i × (1 + i), where i is the monthly return and n the number of months.",
        "Mutual fund returns are not guaranteed; the expected return is your assumption.",
      ]}
    >
      <SipCalc />
    </CalculatorPage>
  );
}
