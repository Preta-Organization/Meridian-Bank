/**
 * Product catalogue: every product page on the public site. Seeded into Sanity as `product`,
 * `faq` and `rateTable` documents; the site uses this copy only when Sanity has no data.
 * All names, rates and fees are fictional.
 */
import type { Segment } from "./site";

export type ProductCategory = "account" | "deposit" | "card" | "loan" | "investment" | "insurance";

/** URL folder for each category: /personal/cards/voyager */
export const CATEGORY_PATH: Record<ProductCategory, string> = {
  account: "accounts",
  deposit: "deposits",
  card: "cards",
  loan: "loans",
  investment: "investments",
  insurance: "insurance",
};

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  account: "Accounts",
  deposit: "Deposits",
  card: "Cards",
  loan: "Loans",
  investment: "Investments",
  insurance: "Insurance",
};

export const CATEGORY_INTRO: Record<ProductCategory, string> = {
  account: "Savings, salary and current accounts with instant video KYC and a debit card at your door.",
  deposit: "Guaranteed returns from 7 days to 10 years. Senior citizens earn 0.50% more.",
  card: "Credit, debit and prepaid cards for rewards, travel, fuel and everyday spends.",
  loan: "Home, car, personal and more, with quick sanction and doorstep service.",
  investment: "Mutual funds, demat, pension and government schemes, all linked to your Meridian account.",
  insurance: "Life, health, motor and travel cover from our insurance partners (demo).",
};

export const categoryFromPath = (path: string): ProductCategory | undefined =>
  (Object.keys(CATEGORY_PATH) as ProductCategory[]).find((c) => CATEGORY_PATH[c] === path);

export type KeyValue = { label: string; value: string };
export type Faq = { question: string; answer: string };
export type RateKind = "fd" | "rd" | "savings" | "loan";

export type Product = {
  slug: string;
  name: string;
  category: ProductCategory;
  segment: Segment;
  subCategory?: string;
  tagline: string;
  summary: string;
  highlight: string;
  features: string[];
  fees: KeyValue[];
  rates: KeyValue[];
  /** Official rates live in one rate table; product pages show it instead of copying numbers. */
  rateTable?: RateKind;
  eligibility: string[];
  documents: string[];
  /** Product-specific questions; the category's shared FAQs are added after these. */
  faqs: Faq[];
  cta: { label: string; href: string };
  annualFee?: string;
  cardNetwork?: "Visa" | "Mastercard" | "RuPay" | "Amex";
  rewards?: string[];
};

export const productHref = (p: Pick<Product, "segment" | "category" | "slug">) =>
  `/${p.segment}/${CATEGORY_PATH[p.category]}/${p.slug}`;

// ── Rate tables: the one place official rates are kept ─────────────────────

export type RateTable = {
  kind: RateKind;
  title: string;
  rowHeader: string;
  generalHeader: string;
  seniorHeader?: string;
  effectiveFrom: string;
  note: string;
  rows: { tenure: string; general: number; senior?: number }[];
};

export const rateTables: RateTable[] = [
  {
    kind: "fd",
    title: "Fixed deposit rates",
    rowHeader: "Tenure",
    generalHeader: "General",
    seniorHeader: "Senior citizen",
    effectiveFrom: "2026-12-01",
    note: "For deposits below ₹3 crore. Rates in % per year.",
    rows: [
      { tenure: "7 days to 45 days", general: 3.0, senior: 3.5 },
      { tenure: "46 days to 6 months", general: 4.75, senior: 5.25 },
      { tenure: "6 months to 1 year", general: 6.0, senior: 6.5 },
      { tenure: "1 year to 2 years", general: 7.1, senior: 7.6 },
      { tenure: "2 years to 3 years", general: 7.25, senior: 7.75 },
      { tenure: "3 years to 10 years", general: 7.0, senior: 7.5 },
    ],
  },
  {
    kind: "rd",
    title: "Recurring deposit rates",
    rowHeader: "Tenure",
    generalHeader: "General",
    seniorHeader: "Senior citizen",
    effectiveFrom: "2026-12-01",
    note: "Monthly instalment from ₹500. Rates in % per year.",
    rows: [
      { tenure: "6 months to 1 year", general: 6.0, senior: 6.5 },
      { tenure: "1 year to 2 years", general: 7.0, senior: 7.5 },
      { tenure: "2 years to 5 years", general: 7.1, senior: 7.6 },
      { tenure: "5 years to 10 years", general: 6.9, senior: 7.4 },
    ],
  },
  {
    kind: "savings",
    title: "Savings account interest rates",
    rowHeader: "Daily balance",
    generalHeader: "Rate",
    effectiveFrom: "2026-12-01",
    note: "Interest is worked out on the daily balance and paid every quarter. Rates in % per year.",
    rows: [
      { tenure: "Up to ₹50 lakh", general: 3.0 },
      { tenure: "₹50 lakh to ₹5 crore", general: 3.5 },
      { tenure: "Above ₹5 crore", general: 4.0 },
    ],
  },
  {
    kind: "loan",
    title: "Loan interest rates",
    rowHeader: "Loan",
    generalHeader: "Starting rate",
    effectiveFrom: "2026-12-01",
    note: "Rates in % per year and depend on credit score, income and tenure. Floating rates are linked to the Meridian external benchmark (demo).",
    rows: [
      { tenure: "Home loan", general: 8.4 },
      { tenure: "Loan against property", general: 9.25 },
      { tenure: "Car loan", general: 8.85 },
      { tenure: "Two-wheeler loan", general: 10.5 },
      { tenure: "Personal loan", general: 10.75 },
      { tenure: "Education loan", general: 9.5 },
      { tenure: "Gold loan", general: 9.0 },
    ],
  },
];

// ── Shared FAQs per category (a bank keeps one FAQ library) ─────────────────

export const categoryFaqs: Record<ProductCategory, Faq[]> = {
  account: [
    { question: "Can I open the account fully online?", answer: "Yes. Fill the form, complete video KYC with your PAN and Aadhaar, and your account number is ready in about 10 minutes (demo)." },
    { question: "How is savings interest calculated?", answer: "On your daily closing balance, paid every quarter. See the savings rate table on this page." },
    { question: "What happens if I do not keep the minimum balance?", answer: "A small charge applies, based on how far below the minimum you are. Zero balance accounts have no such charge." },
  ],
  deposit: [
    { question: "Can I break my deposit early?", answer: "Yes, except tax saver FDs. A penalty of 1% on the applicable rate is charged on premature withdrawal." },
    { question: "Is TDS deducted on interest?", answer: "Yes, if interest crosses the limit set by tax rules in a year. Submit Form 15G or 15H if your income is below the taxable limit." },
    { question: "Can I take a loan against my deposit?", answer: "Yes, up to 90% of the deposit value, at 1% above the deposit rate." },
  ],
  card: [
    { question: "How long does approval take?", answer: "Pre-approved customers get a virtual card instantly. Others hear back in 3 to 5 working days (demo)." },
    { question: "How do I block my card?", answer: "Use the Meridian app, net banking, or call 1800-000-1111 (demo). Blocking is instant." },
    { question: "Will applying affect my credit score?", answer: "Checking a pre-approved offer does not. A full application leads to a credit bureau enquiry." },
  ],
  loan: [
    { question: "How is my EMI calculated?", answer: "From the loan amount, rate and tenure. Use the EMI calculator to try different tenures." },
    { question: "Can I prepay my loan?", answer: "Floating rate loans for individuals have no prepayment charge. Fixed rate loans may carry a charge; see the fees table." },
    { question: "What credit score do I need?", answer: "There is no fixed cut-off, but a score of 750 or above usually gets the best rates." },
  ],
  investment: [
    { question: "Do I need a Meridian savings account?", answer: "Yes, investments are linked to your Meridian savings account for payments and payouts." },
    { question: "Are returns guaranteed?", answer: "Only for government schemes like PPF. Mutual fund and market returns go up and down." },
  ],
  insurance: [
    { question: "Who is the insurer?", answer: "Policies are issued by our partner insurance companies (demo). Meridian acts as the corporate agent." },
    { question: "How do I make a claim?", answer: "Call the insurer's helpline on the policy document or start the claim in the Meridian app." },
  ],
};

// ── Shared lists ───────────────────────────────────────────────────────────

const KYC = ["PAN card", "Aadhaar card (for video KYC)", "Recent photograph"];
const SALARIED = ["Last 3 months' salary slips", "Last 6 months' bank statement", "Form 16 or latest income tax return"];
const SELF_EMPLOYED = ["Last 2 years' income tax returns", "Business proof (GST registration or shop licence)", "Last 12 months' bank statement"];
const APPLY = (product: string) => ({ label: "Apply now", href: `/apply/${product}` });

type Base = Omit<Product, "segment" | "fees" | "rates" | "eligibility" | "documents" | "faqs"> &
  Partial<Pick<Product, "fees" | "rates" | "eligibility" | "documents" | "faqs">>;

const make = (segment: Segment) => (p: Base): Product => ({
  segment,
  fees: [],
  rates: [],
  eligibility: [],
  documents: KYC,
  faqs: [],
  ...p,
});

const personal = make("personal");
const nri = make("nri");
const business = make("business");

export const products: Product[] = [
  // ── Personal: accounts ──────────────────────────────────────────────────
  personal({
    slug: "advantage-savings", name: "Advantage Savings Account", category: "account", subCategory: "Savings account",
    tagline: "Everyday banking, better", highlight: "Up to 3.50% p.a.",
    summary: "A full-featured savings account with a platinum debit card, free ATM withdrawals at Meridian ATMs and auto-sweep into FD.",
    features: ["Free unlimited ATM withdrawals at Meridian ATMs", "Platinum debit card with ₹5 lakh purchase protection", "Auto-sweep idle money into FD", "Free NEFT, RTGS and IMPS online"],
    fees: [{ label: "Average monthly balance", value: "₹10,000" }, { label: "Debit card annual fee", value: "₹299 + GST" }, { label: "Cheque book", value: "25 leaves free per year" }],
    rateTable: "savings",
    eligibility: ["Indian resident, 18 years or older", "Valid PAN and Aadhaar"],
    cta: { label: "Open account", href: "/apply/savings-account" },
  }),
  personal({
    slug: "zero-balance", name: "Zero Balance Account", category: "account", subCategory: "Savings account",
    tagline: "No minimum balance", highlight: "₹0 balance",
    summary: "A basic savings account with no minimum balance, opened entirely online with video KYC.",
    features: ["No minimum balance, ever", "Video KYC in 10 minutes", "Virtual debit card on day one", "UPI ready instantly"],
    fees: [{ label: "Average monthly balance", value: "Nil" }, { label: "Physical debit card", value: "₹199 + GST (optional)" }],
    rateTable: "savings",
    eligibility: ["Indian resident, 18 years or older", "Must not hold another zero balance account with any bank"],
    cta: { label: "Open account", href: "/apply/savings-account" },
  }),
  personal({
    slug: "senior-citizen", name: "Senior Citizen Savings Account", category: "account", subCategory: "Savings account",
    tagline: "Banking with respect", highlight: "+0.50% on FD",
    summary: "Priority service, doorstep banking and higher deposit rates for customers aged 60 and above.",
    features: ["Doorstep cash and cheque pickup", "Priority counter at every branch", "0.50% extra on fixed deposits", "Free cheque books"],
    fees: [{ label: "Average monthly balance", value: "₹5,000" }, { label: "Doorstep banking", value: "4 visits free per month" }],
    rateTable: "savings",
    eligibility: ["Indian resident, 60 years or older"],
    cta: { label: "Open account", href: "/apply/savings-account" },
  }),
  personal({
    slug: "kids", name: "Kids Savings Account", category: "account", subCategory: "Savings account",
    tagline: "Start saving early", highlight: "From age 0",
    summary: "A savings account for children, run by a parent, with a personalised debit card from age 10.",
    features: ["Parent-controlled spend limits", "Personalised debit card from age 10", "Auto-transfer from parent's account", "Free education insurance cover (demo)"],
    fees: [{ label: "Average monthly balance", value: "₹2,500" }],
    rateTable: "savings",
    eligibility: ["Child below 18 years", "Parent or guardian must hold a Meridian savings account"],
    documents: ["Child's birth certificate", "Parent's PAN and Aadhaar", "Child's photograph"],
    cta: { label: "Open account", href: "/apply/savings-account" },
  }),
  personal({
    slug: "women", name: "Women's Savings Account", category: "account", subCategory: "Savings account",
    tagline: "Made for her goals", highlight: "Lower loan rates",
    summary: "A savings account with lower processing fees on loans, a lifestyle debit card and health check-up offers.",
    features: ["0.25% lower rate on home and car loans", "Lifestyle debit card with dining offers", "Free annual health check-up (demo partner)", "Free locker for the first year"],
    fees: [{ label: "Average monthly balance", value: "₹10,000" }],
    rateTable: "savings",
    eligibility: ["Women aged 18 years or older"],
    cta: { label: "Open account", href: "/apply/savings-account" },
  }),
  personal({
    slug: "salary", name: "Salary Account", category: "account", subCategory: "Salary account",
    tagline: "For working professionals", highlight: "Free for life",
    summary: "A zero balance account for salaried employees of Meridian corporate partners, with overdraft and insurance.",
    features: ["Overdraft up to 2x monthly salary", "Personal accident cover up to ₹40 lakh", "Pre-approved loan and card offers", "Zero balance while salary is credited"],
    fees: [{ label: "Average monthly balance", value: "Nil while salary is credited" }],
    rateTable: "savings",
    eligibility: ["Employee of a Meridian corporate salary partner", "Monthly salary of ₹25,000 or more"],
    documents: [...KYC, "Employee ID card or offer letter"],
    cta: { label: "Open account", href: "/apply/savings-account" },
  }),
  personal({
    slug: "pension", name: "Pension Account", category: "account", subCategory: "Savings account",
    tagline: "Your pension, on time", highlight: "Life certificate at home",
    summary: "Receive your government or private pension with doorstep life certificate submission.",
    features: ["Pension credited on the first working day", "Digital life certificate from home", "Zero balance", "Free demand drafts"],
    fees: [{ label: "Average monthly balance", value: "Nil" }],
    rateTable: "savings",
    eligibility: ["Central, state or defence pensioner, or private pension holder"],
    documents: [...KYC, "Pension payment order"],
    cta: { label: "Open account", href: "/apply/savings-account" },
  }),

  // ── Personal: deposits ──────────────────────────────────────────────────
  personal({
    slug: "fixed-deposit", name: "Fixed Deposit", category: "deposit",
    tagline: "Guaranteed returns", highlight: "Up to 7.25% p.a.",
    summary: "Lock in a fixed rate from 7 days to 10 years. Open online in 2 minutes from your savings account.",
    features: ["Tenure from 7 days to 10 years", "Interest monthly, quarterly or at maturity", "Loan against FD up to 90%", "Auto renewal at maturity"],
    fees: [{ label: "Minimum deposit", value: "₹5,000" }, { label: "Premature withdrawal", value: "1% lower than the applicable rate" }],
    rateTable: "fd",
    eligibility: ["Indian resident individuals, HUFs and companies"],
    cta: { label: "Open FD", href: "/apply/fixed-deposit" },
  }),
  personal({
    slug: "recurring-deposit", name: "Recurring Deposit", category: "deposit",
    tagline: "Save a little every month", highlight: "From ₹500 a month",
    summary: "Build savings with a fixed monthly instalment and earn FD-like interest.",
    features: ["Instalment from ₹500", "Tenure from 6 months to 10 years", "Auto-debit from savings", "Loan against RD"],
    fees: [{ label: "Missed instalment", value: "₹1.50 per ₹100 per month" }],
    rateTable: "rd",
    eligibility: ["Indian resident individuals"],
    cta: { label: "Open RD", href: "/apply/fixed-deposit" },
  }),
  personal({
    slug: "tax-saver-fd", name: "Tax Saver Fixed Deposit", category: "deposit",
    tagline: "Save tax, earn interest", highlight: "Tax benefit up to ₹1.5 lakh",
    summary: "A 5-year fixed deposit that qualifies for deduction under section 80C of the Income Tax Act.",
    features: ["Deduction under section 80C", "Fixed 5-year lock-in", "Interest quarterly or at maturity"],
    fees: [{ label: "Minimum deposit", value: "₹100" }, { label: "Maximum deposit", value: "₹1.5 lakh per year" }, { label: "Premature withdrawal", value: "Not allowed" }],
    rateTable: "fd",
    eligibility: ["Indian resident individuals and HUFs"],
    faqs: [{ question: "Can I take a loan against a tax saver FD?", answer: "No. Tax rules do not allow a loan or pledge against it during the 5-year lock-in." }],
    cta: { label: "Open FD", href: "/apply/fixed-deposit" },
  }),
  personal({
    slug: "senior-citizen-fd", name: "Senior Citizen Fixed Deposit", category: "deposit",
    tagline: "More for your years", highlight: "Up to 7.75% p.a.",
    summary: "Senior citizens earn 0.50% more than the general rate on every tenure.",
    features: ["0.50% extra on every tenure", "Monthly interest to fund expenses", "Doorstep receipt delivery"],
    fees: [{ label: "Minimum deposit", value: "₹5,000" }],
    rateTable: "fd",
    eligibility: ["Indian resident, 60 years or older"],
    cta: { label: "Open FD", href: "/apply/fixed-deposit" },
  }),

  // ── Personal: cards ─────────────────────────────────────────────────────
  personal({
    slug: "horizon", name: "Meridian Horizon Credit Card", category: "card", subCategory: "Rewards card",
    tagline: "Rewards on everything", highlight: "5X rewards", annualFee: "₹999 + GST (waived on ₹1.5 lakh spend)", cardNetwork: "Visa",
    summary: "Earn 5X reward points on online shopping and 2X on everything else, with movie and dining offers.",
    features: ["5X points on online shopping", "Buy 1 get 1 on movie tickets", "1% fuel surcharge waiver", "Points never expire"],
    rewards: ["5 points per ₹100 online", "2 points per ₹100 elsewhere", "1 point = ₹0.25 on the rewards catalogue"],
    fees: [{ label: "Joining fee", value: "₹999 + GST" }, { label: "Annual fee", value: "₹999 + GST, waived on ₹1.5 lakh yearly spend" }, { label: "Late payment", value: "₹100 to ₹1,300 based on amount due" }],
    rates: [{ label: "Interest on unpaid balance", value: "3.6% per month" }, { label: "Cash withdrawal fee", value: "2.5% (minimum ₹500)" }],
    eligibility: ["Age 21 to 60 years", "Salaried: income ₹4 lakh a year or more", "Self-employed: ITR of ₹5 lakh a year or more"],
    documents: [...KYC, ...SALARIED.slice(0, 1)],
    cta: APPLY("credit-card"),
  }),
  personal({
    slug: "voyager", name: "Meridian Voyager Travel Card", category: "card", subCategory: "Travel card",
    tagline: "Made for travellers", highlight: "10,000 miles", annualFee: "₹2,999 + GST", cardNetwork: "Mastercard",
    summary: "Air miles on every spend, lounge access worldwide and zero forex mark-up on your first three trips.",
    features: ["10,000 bonus miles on first spend", "8 domestic and 4 international lounge visits a year", "0% forex mark-up on first 3 trips", "Travel insurance up to ₹1 crore"],
    rewards: ["4 miles per ₹200 on travel", "2 miles per ₹200 elsewhere", "Transfer miles to 12 airline partners (demo)"],
    fees: [{ label: "Joining fee", value: "₹2,999 + GST" }, { label: "Annual fee", value: "₹2,999 + GST" }, { label: "Forex mark-up after 3 trips", value: "1.99%" }],
    rates: [{ label: "Interest on unpaid balance", value: "3.4% per month" }],
    eligibility: ["Age 21 to 60 years", "Income ₹10 lakh a year or more"],
    documents: [...KYC, ...SALARIED.slice(0, 1)],
    cta: APPLY("credit-card"),
  }),
  personal({
    slug: "cashback", name: "Meridian Cashback Credit Card", category: "card", subCategory: "Cashback card",
    tagline: "Simple savings", highlight: "5% cashback", annualFee: "₹499 + GST (waived on ₹1 lakh spend)", cardNetwork: "RuPay",
    summary: "Flat cashback straight to your statement. No points, no catalogue, no expiry.",
    features: ["5% on bill payments and recharges", "1% on everything else", "UPI payments on RuPay", "Cashback credited every month"],
    rewards: ["Monthly cashback cap of ₹1,500 on the 5% category"],
    fees: [{ label: "Annual fee", value: "₹499 + GST, waived on ₹1 lakh yearly spend" }],
    rates: [{ label: "Interest on unpaid balance", value: "3.6% per month" }],
    eligibility: ["Age 21 to 60 years", "Income ₹3 lakh a year or more"],
    cta: APPLY("credit-card"),
  }),
  personal({
    slug: "fuel-plus", name: "Meridian Fuel Plus Credit Card", category: "card", subCategory: "Fuel card",
    tagline: "Fill up for less", highlight: "Up to 6% back on fuel", annualFee: "₹499 + GST", cardNetwork: "RuPay",
    summary: "Save on every fill-up with fuel points and surcharge waiver at all fuel stations.",
    features: ["Up to 6% value back on fuel", "1% surcharge waiver on ₹400 to ₹4,000", "2X points on groceries"],
    fees: [{ label: "Annual fee", value: "₹499 + GST, waived on ₹50,000 yearly spend" }],
    rates: [{ label: "Interest on unpaid balance", value: "3.6% per month" }],
    eligibility: ["Age 21 to 60 years", "Income ₹3 lakh a year or more"],
    cta: APPLY("credit-card"),
  }),
  personal({
    slug: "signature", name: "Meridian Signature Credit Card", category: "card", subCategory: "Premium card",
    tagline: "Premium lifestyle", highlight: "Golf & concierge", annualFee: "₹10,000 + GST", cardNetwork: "Amex",
    summary: "Unlimited lounge access, golf, concierge and the best reward rate on the Meridian range.",
    features: ["Unlimited lounge access for you and a guest", "4 golf rounds a month", "24x7 concierge", "Low 1.5% forex mark-up"],
    rewards: ["6 points per ₹150", "Welcome voucher worth ₹10,000"],
    fees: [{ label: "Annual fee", value: "₹10,000 + GST, waived on ₹8 lakh yearly spend" }],
    rates: [{ label: "Interest on unpaid balance", value: "1.99% per month" }],
    eligibility: ["Age 25 to 65 years", "Income ₹30 lakh a year or more"],
    cta: APPLY("credit-card"),
  }),
  personal({
    slug: "debit", name: "Meridian Debit Cards", category: "card", subCategory: "Debit card",
    tagline: "Spend from your account", highlight: "Contactless", cardNetwork: "Visa",
    summary: "Classic, platinum and RuPay debit cards with contactless payments and set-your-own limits.",
    features: ["Tap to pay up to ₹5,000", "Set limits and switch channels on or off in the app", "Purchase protection on platinum"],
    fees: [{ label: "Classic annual fee", value: "₹199 + GST" }, { label: "Platinum annual fee", value: "₹499 + GST" }],
    eligibility: ["Meridian savings or current account holder"],
    documents: [],
    cta: { label: "Get a debit card", href: "/apply/savings-account" },
  }),
  personal({
    slug: "forex", name: "Forex Travel Card", category: "card", subCategory: "Prepaid card",
    tagline: "16 currencies, one card", highlight: "Lock your rate",
    summary: "Load up to 16 currencies at a locked rate and spend abroad without card mark-up.",
    features: ["Load up to 16 currencies", "Rate locked at loading", "Free backup card", "Reload online"],
    fees: [{ label: "Issuance fee", value: "₹300 + GST" }, { label: "Reload fee", value: "₹75 + GST" }],
    eligibility: ["Indian resident travelling abroad"],
    documents: ["Passport", "Visa", "Air ticket", "PAN card"],
    cta: APPLY("forex-card"),
  }),
  personal({
    slug: "gift", name: "Gift Card", category: "card", subCategory: "Prepaid card",
    tagline: "The gift of choice", highlight: "₹500 to ₹10,000",
    summary: "A prepaid gift card that works at millions of shops and online stores.",
    features: ["Choose any value from ₹500 to ₹10,000", "Valid for 3 years", "Personalised message"],
    fees: [{ label: "Issuance fee", value: "₹100 + GST" }],
    eligibility: ["Anyone with a Meridian account can buy"],
    documents: [],
    cta: { label: "Buy gift card", href: "/apply/gift-card" },
  }),

  // ── Personal: loans ─────────────────────────────────────────────────────
  personal({
    slug: "home-loan", name: "Home Loan", category: "loan", subCategory: "Secured loan",
    tagline: "Move in sooner", highlight: "From 8.40% p.a.*",
    summary: "Buy, build or renovate your home with tenure up to 30 years and no prepayment charges on floating rate.",
    features: ["Tenure up to 30 years", "Sanction in 48 hours", "Balance transfer with top-up", "No prepayment charges on floating rate"],
    fees: [{ label: "Processing fee", value: "Up to 0.50% (maximum ₹10,000) + GST" }, { label: "Prepayment (floating rate)", value: "Nil" }],
    rateTable: "loan",
    eligibility: ["Age 21 to 65 years at loan maturity", "Salaried or self-employed with steady income", "Credit score of 700 or above preferred"],
    documents: [...KYC, ...SALARIED, "Property documents and sale agreement"],
    cta: APPLY("home-loan"),
  }),
  personal({
    slug: "loan-against-property", name: "Loan Against Property", category: "loan", subCategory: "Secured loan",
    tagline: "Unlock your property's value", highlight: "Up to ₹5 crore",
    summary: "Borrow up to 65% of your property's market value for business or personal needs.",
    features: ["Up to 65% of market value", "Tenure up to 15 years", "Residential and commercial property"],
    fees: [{ label: "Processing fee", value: "1% + GST" }],
    rateTable: "loan",
    eligibility: ["Age 25 to 70 years at loan maturity", "Property owned in your name"],
    documents: [...KYC, ...SELF_EMPLOYED, "Property title documents"],
    cta: APPLY("home-loan"),
  }),
  personal({
    slug: "gold-loan", name: "Gold Loan", category: "loan", subCategory: "Secured loan",
    tagline: "Cash in 30 minutes", highlight: "75% of gold value",
    summary: "Get up to 75% of your gold jewellery's value, disbursed in 30 minutes at any branch.",
    features: ["Disbursal in 30 minutes", "Pay only interest monthly, principal at the end", "Gold kept in insured vaults"],
    fees: [{ label: "Processing fee", value: "0.50% + GST" }, { label: "Valuation fee", value: "₹250" }],
    rateTable: "loan",
    eligibility: ["Age 18 years or older", "Gold jewellery of 18 to 22 carat"],
    cta: APPLY("gold-loan"),
  }),
  personal({
    slug: "car-loan", name: "Car Loan", category: "loan", subCategory: "Secured loan",
    tagline: "Drive home today", highlight: "100% on-road funding*",
    summary: "Finance new or used cars with approval in 30 minutes and tenure up to 7 years.",
    features: ["Up to 100% on-road price for select models", "Approval in 30 minutes", "New and used cars", "Tenure up to 7 years"],
    fees: [{ label: "Processing fee", value: "₹3,500 to ₹8,500 + GST" }],
    rateTable: "loan",
    eligibility: ["Age 21 to 65 years", "Income ₹3 lakh a year or more"],
    documents: [...KYC, ...SALARIED.slice(0, 2), "Car quotation from dealer"],
    cta: APPLY("car-loan"),
  }),
  personal({
    slug: "two-wheeler-loan", name: "Two-Wheeler Loan", category: "loan", subCategory: "Secured loan",
    tagline: "Ride today", highlight: "EMI from ₹1,999",
    summary: "Finance scooters, bikes and electric two-wheelers with minimal paperwork.",
    features: ["Up to 95% of on-road price", "Tenure up to 4 years", "Special rates on electric vehicles"],
    fees: [{ label: "Processing fee", value: "₹1,500 + GST" }],
    rateTable: "loan",
    eligibility: ["Age 18 to 65 years", "Income ₹1.5 lakh a year or more"],
    cta: APPLY("car-loan"),
  }),
  personal({
    slug: "personal-loan", name: "Personal Loan", category: "loan", subCategory: "Unsecured loan",
    tagline: "Money in minutes", highlight: "Up to ₹50 lakh",
    summary: "An unsecured loan for any need: travel, wedding, medical or home renovation.",
    features: ["Instant disbursal for pre-approved customers", "No collateral", "Tenure from 1 to 6 years", "Minimal documents"],
    fees: [{ label: "Processing fee", value: "Up to 2% + GST" }, { label: "Foreclosure after 12 EMIs", value: "3% of outstanding" }],
    rateTable: "loan",
    eligibility: ["Age 21 to 58 years", "Salaried with income ₹25,000 a month or more", "At least 1 year with current employer"],
    documents: [...KYC, ...SALARIED],
    cta: APPLY("personal-loan"),
  }),
  personal({
    slug: "education-loan", name: "Education Loan", category: "loan", subCategory: "Unsecured loan",
    tagline: "Study anywhere", highlight: "Up to ₹1.5 crore",
    summary: "Fund studies in India or abroad, with a repayment holiday until your course ends.",
    features: ["India and abroad", "Repayment starts 6 months after course completion", "Tax benefit under section 80E", "Pre-admission sanction letter"],
    fees: [{ label: "Processing fee", value: "₹10,000 + GST for loans abroad" }],
    rateTable: "loan",
    eligibility: ["Indian student with confirmed admission", "Parent or guardian as co-applicant"],
    documents: [...KYC, "Admission letter", "Fee structure", "Co-applicant income proof"],
    cta: APPLY("education-loan"),
  }),
  personal({
    slug: "instant-loan", name: "Instant Loan on Card", category: "loan", subCategory: "Unsecured loan",
    tagline: "Within your card limit", highlight: "No documents",
    summary: "Pre-approved credit card holders can convert part of their limit into a loan in two taps.",
    features: ["Money in your account in seconds", "No documents", "Tenure 6 to 48 months"],
    fees: [{ label: "Processing fee", value: "₹199 + GST" }],
    eligibility: ["Meridian credit card holder with a pre-approved offer"],
    documents: [],
    cta: { label: "Check offer", href: "/login?t=card" },
  }),
  personal({
    slug: "balance-transfer", name: "Home Loan Balance Transfer", category: "loan", subCategory: "Secured loan",
    tagline: "Pay less on your home loan", highlight: "Top-up up to ₹50 lakh",
    summary: "Move your home loan from another lender to Meridian and get a top-up loan at the same rate.",
    features: ["Lower rate on transfer", "Top-up at home loan rate", "Free legal and technical check"],
    fees: [{ label: "Processing fee", value: "₹5,000 + GST" }],
    rateTable: "loan",
    eligibility: ["At least 12 EMIs paid on the existing loan with no delays"],
    documents: [...KYC, ...SALARIED, "Existing loan statement"],
    cta: APPLY("home-loan"),
  }),

  // ── Personal: investments ───────────────────────────────────────────────
  personal({
    slug: "mutual-funds", name: "Mutual Funds", category: "investment",
    tagline: "Grow your wealth", highlight: "SIP from ₹100",
    summary: "Invest in 3,000+ direct and regular mutual fund plans from one place.",
    features: ["3,000+ funds from 40 fund houses (demo)", "SIP from ₹100", "Goal-based portfolios", "Zero commission on direct plans"],
    eligibility: ["Meridian savings account holder", "KYC compliant"],
    faqs: [{ question: "Is there a lock-in?", answer: "Only on tax saving funds (ELSS), which have a 3-year lock-in." }],
    cta: { label: "Start SIP", href: "/login" },
  }),
  personal({
    slug: "demat", name: "Demat & Trading Account", category: "investment",
    tagline: "Invest in markets", highlight: "₹0 account opening",
    summary: "A 3-in-1 account linking savings, demat and trading for stocks, ETFs and IPOs.",
    features: ["Stocks, ETFs, IPOs and bonds", "Research reports", "Linked to your savings account"],
    fees: [{ label: "Account opening", value: "Nil" }, { label: "Annual maintenance", value: "₹300 + GST from year 2" }, { label: "Delivery brokerage", value: "0.25%" }],
    eligibility: ["Indian resident with PAN"],
    cta: { label: "Open demat", href: "/apply/demat" },
  }),
  personal({
    slug: "nps", name: "National Pension System", category: "investment",
    tagline: "Plan your retirement", highlight: "Extra ₹50,000 tax benefit",
    summary: "A government-backed pension scheme with an extra tax deduction under section 80CCD(1B).",
    features: ["Extra ₹50,000 deduction over section 80C", "Choose your fund manager and equity share", "Low cost"],
    eligibility: ["Indian citizen aged 18 to 70 years"],
    cta: { label: "Open NPS", href: "/login" },
  }),
  personal({
    slug: "ppf", name: "Public Provident Fund", category: "investment",
    tagline: "Safe, tax-free returns", highlight: "Tax-free interest",
    summary: "A 15-year government savings scheme with tax-free interest and maturity.",
    features: ["Tax benefit under section 80C", "Interest and maturity are tax free", "Partial withdrawal from year 7"],
    fees: [{ label: "Minimum yearly deposit", value: "₹500" }, { label: "Maximum yearly deposit", value: "₹1.5 lakh" }],
    eligibility: ["Indian resident individual (one account per person)"],
    cta: { label: "Open PPF", href: "/login" },
  }),
  personal({
    slug: "gold-bonds", name: "Sovereign Gold Bonds", category: "investment",
    tagline: "Gold without the locker", highlight: "2.50% yearly interest",
    summary: "Government bonds linked to the gold price, with 2.50% interest every year.",
    features: ["Linked to the gold price", "2.50% interest a year", "No capital gains tax if held to maturity"],
    eligibility: ["Indian resident individuals, HUFs and trusts"],
    cta: { label: "Invest", href: "/login" },
  }),

  // ── Personal: insurance ─────────────────────────────────────────────────
  personal({
    slug: "life", name: "Life Insurance", category: "insurance",
    tagline: "Protect your family", highlight: "₹1 crore cover from ₹490 a month",
    summary: "Term and savings plans from our life insurance partner (demo).",
    features: ["Term cover up to age 85", "Critical illness add-on", "Tax benefit under section 80C"],
    eligibility: ["Age 18 to 65 years"],
    cta: { label: "Get quote", href: "/apply/insurance" },
  }),
  personal({
    slug: "health", name: "Health Insurance", category: "insurance",
    tagline: "Cover your family", highlight: "Cover up to ₹1 crore",
    summary: "Family floater health plans with cashless treatment at 10,000+ hospitals (demo network).",
    features: ["Cashless at 10,000+ hospitals", "No-claim bonus up to 100%", "Tax benefit under section 80D"],
    eligibility: ["Age 18 to 65 years for the proposer"],
    cta: { label: "Get quote", href: "/apply/insurance" },
  }),
  personal({
    slug: "motor", name: "Motor Insurance", category: "insurance",
    tagline: "For your car and bike", highlight: "Renew in 2 minutes",
    summary: "Comprehensive and third-party cover for cars and two-wheelers.",
    features: ["Zero depreciation add-on", "Cashless repairs at 4,000+ garages", "Instant renewal"],
    eligibility: ["Registered vehicle owner"],
    documents: ["Registration certificate", "Previous policy (for renewal)"],
    cta: { label: "Get quote", href: "/apply/insurance" },
  }),
  personal({
    slug: "travel", name: "Travel Insurance", category: "insurance",
    tagline: "Travel worry-free", highlight: "From ₹35 a day",
    summary: "Medical, baggage and trip delay cover for domestic and international trips.",
    features: ["Medical cover up to $500,000", "Baggage loss and delay", "Trip cancellation"],
    eligibility: ["Indian resident travelling within India or abroad"],
    documents: ["Passport (for international trips)"],
    cta: { label: "Get quote", href: "/apply/insurance" },
  }),

  // ── NRI ─────────────────────────────────────────────────────────────────
  nri({
    slug: "nre", name: "NRE Savings Account", category: "account", subCategory: "NRI account",
    tagline: "Your overseas earnings, in India", highlight: "Tax-free interest",
    summary: "Park your foreign earnings in rupees. Interest is tax free in India and fully repatriable.",
    features: ["Interest tax free in India", "Principal and interest fully repatriable", "Joint account with another NRI"],
    fees: [{ label: "Average monthly balance", value: "₹10,000" }],
    rateTable: "savings",
    eligibility: ["Non-resident Indian or person of Indian origin"],
    documents: ["Passport", "Visa or residence permit", "Overseas address proof", "PAN card or Form 60"],
    cta: APPLY("nri-account"),
  }),
  nri({
    slug: "nro", name: "NRO Savings Account", category: "account", subCategory: "NRI account",
    tagline: "Manage your income in India", highlight: "Rent, dividend, pension",
    summary: "Receive and manage income earned in India, like rent, dividends and pension.",
    features: ["Deposit Indian income", "Repatriate up to $1 million a year", "Joint account with a resident Indian"],
    fees: [{ label: "Average monthly balance", value: "₹10,000" }],
    rateTable: "savings",
    eligibility: ["Non-resident Indian or person of Indian origin"],
    documents: ["Passport", "Visa or residence permit", "Overseas address proof", "PAN card or Form 60"],
    cta: APPLY("nri-account"),
  }),
  nri({
    slug: "fcnr", name: "FCNR Deposit", category: "deposit",
    tagline: "Save in foreign currency", highlight: "USD, GBP, EUR and more",
    summary: "A fixed deposit held in foreign currency, safe from rupee movements.",
    features: ["Held in USD, GBP, EUR, CAD, AUD or SGD", "Tenure 1 to 5 years", "Interest tax free in India"],
    fees: [{ label: "Minimum deposit", value: "1,000 in the chosen currency" }],
    eligibility: ["Non-resident Indian or person of Indian origin"],
    documents: ["Passport", "Visa or residence permit"],
    cta: APPLY("nri-account"),
  }),
  nri({
    slug: "home-loan", name: "NRI Home Loan", category: "loan", subCategory: "Secured loan",
    tagline: "A home back in India", highlight: "Sanction while abroad",
    summary: "Buy property in India while living abroad, with a power of attorney handling the paperwork.",
    features: ["Apply from abroad", "Tenure up to 20 years", "Repay from NRE or NRO account"],
    fees: [{ label: "Processing fee", value: "0.50% + GST" }],
    rateTable: "loan",
    eligibility: ["NRI with at least 2 years of overseas work", "Income of $30,000 a year or more"],
    documents: ["Passport and visa", "Overseas salary slips", "Power of attorney", "Property documents"],
    cta: APPLY("home-loan"),
  }),
  nri({
    slug: "loan-against-fd", name: "Loan Against FD", category: "loan", subCategory: "Secured loan",
    tagline: "Borrow without breaking", highlight: "Up to 90% of FD",
    summary: "Borrow against your NRE, NRO or FCNR deposit without breaking it.",
    features: ["Up to 90% of deposit value", "Rate 1% above the deposit rate", "No processing fee"],
    eligibility: ["Holder of a Meridian NRE, NRO or FCNR deposit"],
    documents: [],
    cta: { label: "Apply in net banking", href: "/login" },
  }),

  // ── Business ────────────────────────────────────────────────────────────
  business({
    slug: "current", name: "Business Current Account", category: "account", subCategory: "Current account",
    tagline: "Run your business smoothly", highlight: "Free cash deposit up to ₹10 lakh",
    summary: "A current account for proprietors, partnerships and companies with high free cash limits.",
    features: ["Free cash deposit up to ₹10 lakh a month", "Unlimited free NEFT and RTGS", "Free POS and UPI QR", "Multi-user net banking"],
    fees: [{ label: "Average quarterly balance", value: "₹1 lakh" }],
    eligibility: ["Proprietorship, partnership, LLP or company"],
    documents: ["PAN of business", "Business registration proof", "KYC of signatories"],
    cta: APPLY("current-account"),
  }),
  business({
    slug: "startup", name: "Startup Account", category: "account", subCategory: "Current account",
    tagline: "For founders", highlight: "Zero balance for 1 year",
    summary: "A current account for DPIIT-recognised startups with zero balance for the first year.",
    features: ["Zero balance for 12 months", "Founder salary accounts", "Free payment gateway setup"],
    eligibility: ["DPIIT-recognised startup"],
    documents: ["Certificate of incorporation", "DPIIT recognition", "KYC of directors"],
    cta: APPLY("current-account"),
  }),
  business({
    slug: "working-capital", name: "Working Capital Loan", category: "loan", subCategory: "Business loan",
    tagline: "Keep cash flowing", highlight: "Up to ₹10 crore",
    summary: "Cash credit and overdraft limits to manage stock, receivables and day-to-day expenses.",
    features: ["Pay interest only on what you use", "Limits against stock and receivables", "Renewal every year"],
    fees: [{ label: "Processing fee", value: "1% + GST" }],
    eligibility: ["Business running for at least 3 years", "Profitable for the last 2 years"],
    documents: SELF_EMPLOYED,
    cta: APPLY("business-loan"),
  }),
  business({
    slug: "msme", name: "MSME Loan", category: "loan", subCategory: "Business loan",
    tagline: "Grow your enterprise", highlight: "Collateral-free up to ₹2 crore",
    summary: "Term loans for micro, small and medium enterprises under the government guarantee scheme (demo).",
    features: ["Collateral-free up to ₹2 crore", "Tenure up to 7 years", "Udyam-registered businesses"],
    fees: [{ label: "Processing fee", value: "1% + GST" }],
    eligibility: ["Udyam-registered MSME", "Business running for at least 2 years"],
    documents: [...SELF_EMPLOYED, "Udyam registration"],
    cta: APPLY("business-loan"),
  }),
  business({
    slug: "equipment", name: "Equipment Finance", category: "loan", subCategory: "Business loan",
    tagline: "Upgrade your machines", highlight: "Up to 90% of cost",
    summary: "Finance new or used machinery, medical equipment and commercial vehicles.",
    features: ["Up to 90% of invoice value", "Tenure up to 5 years", "Equipment is the security"],
    fees: [{ label: "Processing fee", value: "0.75% + GST" }],
    eligibility: ["Business running for at least 2 years"],
    documents: [...SELF_EMPLOYED, "Equipment quotation"],
    cta: APPLY("business-loan"),
  }),
];

export const findProduct = (segment: string, category: ProductCategory, slug: string) =>
  products.find((p) => p.segment === segment && p.category === category && p.slug === slug);

/** Sanity document id: personal products keep the short id used since the first seed. */
export const productId = (p: Pick<Product, "segment" | "slug">) =>
  p.segment === "personal" ? `product-${p.slug}` : `product-${p.segment}-${p.slug}`;
