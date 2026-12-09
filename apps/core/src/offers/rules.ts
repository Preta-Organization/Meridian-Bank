/**
 * Decisioning rules: who may see an offer (eligibility) and how well it fits (score).
 * Like an Adobe Target or Pega next-best-action set-up, rules live with the bank, content in the CMS.
 *
 * Eligibility uses the bank's own servicing data and always applies. Scoring uses the attribute
 * contract and only runs when the customer gave personalisation consent.
 */
export type Facts = {
  creditCards: string[];          // product slugs of active credit cards
  hasHomeLoan: boolean;
  hasVehicleLoan: boolean;
  suppressCredit: boolean;        // a loan is overdue or not standard
  attrs: Record<string, unknown> | null;   // channel.personalisation_profile row, null without consent
};

type Fit = { points: number; reason: string };
type Rule = { eligible?: (f: Facts) => string | null; fit?: (a: Record<string, unknown>) => Fit[] };

const INCOME_ORDER = ["<3L", "3-5L", "5-10L", "10-25L", "25-50L", "50L-1Cr", "1Cr+"];
const incomeAtLeast = (a: Record<string, unknown>, band: string) => INCOME_ORDER.indexOf(String(a.income_band)) >= INCOME_ORDER.indexOf(band);
const young = (a: Record<string, unknown>) => a.age_band === "18-24" || a.age_band === "25-34";
const spends = (a: Record<string, unknown>, ...c: string[]) => c.includes(String(a.top_spend_category));
const fit = (cond: unknown, points: number, reason: string): Fit[] => (cond ? [{ points, reason }] : []);

const noCredit = (f: Facts) => (f.suppressCredit ? "credit offers paused while a loan is overdue" : null);

/** Rules by category; an offer's own rule (by slug) is added on top. */
export const CATEGORY_RULES: Record<string, Rule> = {
  Travel: {
    fit: (a) => [
      ...fit(a.international_spend_90d, 35, "spends abroad"),
      ...fit(spends(a, "travel"), 30, "travel is a top spend"),
      ...fit(a.value_segment === "affluent" || a.value_segment === "wealth", 10, "affluent customer"),
    ],
  },
  Dining: { fit: (a) => [...fit(spends(a, "food"), 30, "eats out often"), ...fit(young(a), 10, "under 35")] },
  Shopping: { fit: (a) => [...fit(spends(a, "shopping", "groceries"), 30, "shops often"), ...fit(a.card_util_band === "30-70", 5, "uses the card regularly")] },
  Entertainment: { fit: (a) => [...fit(spends(a, "entertainment"), 30, "spends on entertainment"), ...fit(young(a), 15, "under 35")] },
  Fuel: { fit: (a) => [...fit(spends(a, "fuel"), 35, "fuel is a top spend"), ...fit(a.has_vehicle_loan, 10, "owns a vehicle")] },
  Festive: { fit: () => [{ points: 10, reason: "festive season" }] },
  Loans: { eligible: noCredit },
};

export const OFFER_RULES: Record<string, Rule> = {
  "home-loan-festive": {
    eligible: (f) => noCredit(f) ?? (f.hasHomeLoan ? "already has a home loan" : null),
    fit: (a) => [
      ...fit(a.propensity_home_loan === "high", 45, "likely to buy a home"),
      ...fit(a.propensity_home_loan === "medium", 20, "may buy a home"),
      ...fit(["25-34", "35-44"].includes(String(a.age_band)) && incomeAtLeast(a, "10-25L"), 15, "age and income fit a home loan"),
      ...fit(a.has_salary_account, 5, "salary account"),
    ],
  },
  "car-loan-rate": {
    eligible: (f) => noCredit(f) ?? (f.hasVehicleLoan ? "already has a vehicle loan" : null),
    fit: (a) => [
      ...fit(a.propensity_personal_loan === "high", 15, "open to borrowing"),
      ...fit(["25-34", "35-44"].includes(String(a.age_band)) && incomeAtLeast(a, "5-10L"), 20, "age and income fit a car loan"),
    ],
  },
};

/** Every live offer starts at this score, so with no signals the newest ones lead. */
export const BASE_SCORE = 10;
