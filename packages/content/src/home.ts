/** Home page content (Personal). Mirrors the `page` + sections shape in the Studio schema. */
import { OFFER_TONE, offerCatalogue, offerHref } from "./offers";
import { rateTables } from "./products";

export type HeroSlide = {
  eyebrow: string;
  title: string;
  text: string;
  theme: "navy" | "teal" | "sunrise" | "plum";
  cta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  art: "home" | "card" | "deposit" | "travel";
  /** Photo URL set in the CMS; without one the site picks a built-in photo by `art`. */
  image?: string | null;
  imageAlt?: string | null;
};

export const heroSlides: HeroSlide[] = [
  {
    eyebrow: "Home Loan",
    title: "Your own home, from 8.40% p.a.*",
    text: "Sanction in 48 hours, zero prepayment charges on floating rate, and a dedicated relationship manager.",
    theme: "navy",
    cta: { label: "Apply now", href: "/apply/home-loan" },
    secondaryCta: { label: "Check eligibility", href: "/calculators/home-loan-eligibility" },
    art: "home",
  },
  {
    eyebrow: "Meridian Voyager Credit Card",
    title: "10,000 bonus miles on your first spend",
    text: "Complimentary lounge access, 0% forex mark-up on the first 3 trips, and travel insurance up to ₹1 crore.",
    theme: "plum",
    cta: { label: "Apply for card", href: "/apply/credit-card" },
    secondaryCta: { label: "Know more", href: "/personal/cards/voyager" },
    art: "travel",
  },
  {
    eyebrow: "Fixed Deposit",
    title: "Earn up to 7.25% p.a. on your savings",
    text: "Senior citizens earn 0.50% extra. Open online in 2 minutes, no branch visit.",
    theme: "teal",
    cta: { label: "Open FD", href: "/apply/fixed-deposit" },
    secondaryCta: { label: "View rates", href: "/interest-rates" },
    art: "deposit",
  },
  {
    eyebrow: "Savings Account",
    title: "Zero balance. Zero hassle.",
    text: "Open a digital savings account with video KYC and get your virtual debit card instantly.",
    theme: "sunrise",
    cta: { label: "Open account", href: "/apply/savings-account" },
    art: "card",
  },
];

export type QuickIcon =
  | "account" | "card" | "home" | "loan" | "deposit" | "bill" | "car" | "education" | "invest" | "insurance" | "forex" | "branch";

export type QuickLink = { label: string; href: string; icon: QuickIcon };

export const quickLinks: QuickLink[] = [
  { label: "Savings Account", href: "/apply/savings-account", icon: "account" },
  { label: "Credit Card", href: "/apply/credit-card", icon: "card" },
  { label: "Home Loan", href: "/apply/home-loan", icon: "home" },
  { label: "Personal Loan", href: "/apply/personal-loan", icon: "loan" },
  { label: "Fixed Deposit", href: "/apply/fixed-deposit", icon: "deposit" },
  { label: "Car Loan", href: "/personal/loans/car-loan", icon: "car" },
  { label: "Pay Bills", href: "/pay/bills", icon: "bill" },
  { label: "Mutual Funds", href: "/personal/investments/mutual-funds", icon: "invest" },
];

export type ProductCard = {
  name: string;
  tagline: string;
  highlight: string;
  features: string[];
  href: string;
  cta: string;
  category?: string;
  image?: string | null;
};

export const productTabs: { label: string; products: ProductCard[] }[] = [
  {
    label: "Accounts",
    products: [
      { name: "Advantage Savings", tagline: "Everyday banking, better", highlight: "Up to 3.50% p.a.", features: ["Free unlimited ATM withdrawals at Meridian ATMs", "Platinum debit card", "Auto-sweep to FD"], href: "/personal/accounts/advantage-savings", cta: "Open account" },
      { name: "Zero Balance Account", tagline: "No minimum balance", highlight: "₹0 balance", features: ["Video KYC in 10 minutes", "Virtual debit card", "UPI ready instantly"], href: "/personal/accounts/zero-balance", cta: "Open account" },
      { name: "Salary Account", tagline: "For working professionals", highlight: "Free for life", features: ["Overdraft up to 2x salary", "Insurance cover up to ₹40 lakh", "Pre-approved loan offers"], href: "/personal/accounts/salary", cta: "Know more" },
      { name: "Senior Citizen Savings", tagline: "Banking with respect", highlight: "+0.50% on FD", features: ["Doorstep banking", "Priority service at branches", "Free cheque books"], href: "/personal/accounts/senior-citizen", cta: "Know more" },
    ],
  },
  {
    label: "Cards",
    products: [
      { name: "Horizon Credit Card", tagline: "Rewards on everything", highlight: "5X rewards", features: ["5X points on online shopping", "Movie ticket offers", "Fuel surcharge waiver"], href: "/personal/cards/horizon", cta: "Apply now" },
      { name: "Voyager Travel Card", tagline: "Made for travellers", highlight: "10,000 miles", features: ["Lounge access worldwide", "0% forex on first 3 trips", "Travel insurance"], href: "/personal/cards/voyager", cta: "Apply now" },
      { name: "Cashback Card", tagline: "Simple savings", highlight: "5% cashback", features: ["5% on bills and recharges", "1% on everything else", "No reward expiry"], href: "/personal/cards/cashback", cta: "Apply now" },
      { name: "Signature Card", tagline: "Premium lifestyle", highlight: "Golf & concierge", features: ["Unlimited lounge access", "Golf rounds", "24x7 concierge"], href: "/personal/cards/signature", cta: "Apply now" },
    ],
  },
  {
    label: "Loans",
    products: [
      { name: "Home Loan", tagline: "Move in sooner", highlight: "From 8.40% p.a.*", features: ["Tenure up to 30 years", "Balance transfer with top-up", "Doorstep service"], href: "/personal/loans/home-loan", cta: "Apply now" },
      { name: "Personal Loan", tagline: "Money in minutes", highlight: "Up to ₹50 lakh", features: ["Instant disbursal for pre-approved", "Minimal documents", "Flexible tenure"], href: "/personal/loans/personal-loan", cta: "Apply now" },
      { name: "Car Loan", tagline: "Drive home today", highlight: "100% on-road funding*", features: ["Approval in 30 minutes", "New and used cars", "Tenure up to 7 years"], href: "/personal/loans/car-loan", cta: "Apply now" },
      { name: "Education Loan", tagline: "Study anywhere", highlight: "Up to ₹1.5 crore", features: ["India and abroad", "Tax benefit under 80E", "Moratorium period"], href: "/personal/loans/education-loan", cta: "Know more" },
    ],
  },
  {
    label: "Investments",
    products: [
      { name: "Fixed Deposit", tagline: "Guaranteed returns", highlight: "Up to 7.25% p.a.", features: ["Tenure 7 days to 10 years", "Loan against FD", "Auto renewal"], href: "/personal/deposits/fixed-deposit", cta: "Open FD" },
      { name: "Mutual Funds", tagline: "Grow your wealth", highlight: "SIP from ₹100", features: ["3,000+ funds", "Goal-based plans", "Zero commission direct plans"], href: "/personal/investments/mutual-funds", cta: "Start SIP" },
      { name: "Demat & Trading", tagline: "Invest in markets", highlight: "₹0 account opening", features: ["Stocks, ETFs, IPOs", "Research reports", "Linked to savings"], href: "/personal/investments/demat", cta: "Open demat" },
      { name: "Health Insurance", tagline: "Cover your family", highlight: "Cover up to ₹1 crore", features: ["Cashless at 10,000+ hospitals", "No-claim bonus", "Tax benefit under 80D"], href: "/personal/insurance/health", cta: "Get quote" },
    ],
  },
];

export type Offer = { title: string; partner: string; category: string; text: string; tone: string; href: string; image?: string | null };

/** Home page offer strip: the six newest offers from the offer catalogue. */
export const offers: Offer[] = offerCatalogue.slice(0, 6).map((o) => ({
  title: o.title, partner: o.partner, category: o.category, text: o.description,
  tone: OFFER_TONE[o.category] ?? OFFER_TONE.Shopping, href: offerHref(o.slug),
}));

/** Same numbers as the FD rate table in products.ts (one source for rates). */
export const fdRates = rateTables
  .find((t) => t.kind === "fd")!
  .rows.map((r) => ({ tenure: r.tenure, general: r.general, senior: r.senior ?? r.general }));

export const rateStrip = [
  { label: "Home Loan", value: "8.40% p.a.*" },
  { label: "Personal Loan", value: "10.75% p.a.*" },
  { label: "Car Loan", value: "8.85% p.a.*" },
  { label: "FD (2–3 yrs)", value: "7.25% p.a." },
  { label: "Savings", value: "Up to 3.50% p.a." },
];

export const notices = [
  { text: "Meridian never asks for your OTP, PIN or password over call, SMS or email. Report fraud on 1800-000-1111 (demo).", level: "warning" },
  { text: "Revised FD interest rates effective 1 December 2026.", level: "info" },
  { text: "Branches will remain closed on 25 December 2026 for Christmas.", level: "info" },
  { text: "Update your KYC online in 5 minutes to keep your account active.", level: "regulatory" },
];

export const stats = [
  { label: "Customers", value: "1 lakh+" },
  { label: "Branches", value: "300+" },
  { label: "ATMs", value: "1,200+" },
  { label: "Cities", value: "180+" },
];

export const articles = [
  { title: "5 habits that quietly improve your credit score", category: "Borrowing", excerpt: "Small, boring steps that lenders actually look at.", href: "/blog/credit-score-habits" },
  { title: "FD or debt mutual fund: which one suits you?", category: "Investing", excerpt: "Returns, tax and liquidity compared in plain words.", href: "/blog/fd-vs-debt-funds" },
  { title: "How to spot a fake bank call in 10 seconds", category: "Security", excerpt: "The three questions a real bank will never ask.", href: "/blog/spot-fake-bank-calls" },
];
