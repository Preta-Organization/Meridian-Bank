/**
 * Offer catalogue. Seeded into Sanity as `offer` documents. All partners are fictional "(demo)" brands.
 * Listed newest first: `startAt` decides the order on the site.
 */

export type OfferCategory = "Shopping" | "Travel" | "Dining" | "Entertainment" | "Loans" | "Festive" | "Fuel";

export const OFFER_CATEGORIES: OfferCategory[] = ["Shopping", "Travel", "Dining", "Entertainment", "Festive", "Fuel", "Loans"];

/** Card colour per category: presentation lives in code, not in the CMS. */
export const OFFER_TONE: Record<string, string> = {
  Shopping: "from-teal-500 to-teal-700",
  Travel: "from-navy-700 to-navy-900",
  Dining: "from-amber-500 to-orange-600",
  Entertainment: "from-fuchsia-600 to-purple-800",
  Festive: "from-rose-500 to-red-700",
  Fuel: "from-emerald-500 to-green-700",
  Loans: "from-sky-500 to-blue-700",
};

export type OfferItem = {
  slug: string;
  title: string;
  partner: string;
  category: OfferCategory;
  description: string;
  code?: string;
  startAt: string;
  endAt: string;
  /** Slugs of personal cards the offer works on (empty = any Meridian card or account). */
  cards: string[];
  terms: string[];
  cta: { label: string; href: string };
};

const SHOP = { label: "Shop now (demo)", href: "/offers" };

export const offerCatalogue: OfferItem[] = [
  {
    slug: "shopkart", title: "Flat 10% off", partner: "ShopKart (demo)", category: "Shopping",
    description: "Get 10% instant discount up to ₹1,500 on ShopKart every Friday with Meridian credit cards.",
    code: "MERIDIAN10", startAt: "2026-12-08T00:00:00Z", endAt: "2027-03-31T23:59:59Z", cards: ["horizon", "cashback", "signature"],
    terms: ["Minimum order value ₹5,000.", "Valid once per card per week.", "Not valid on gold, gift cards or wallet top-ups."],
    cta: SHOP,
  },
  {
    slug: "flyhigh", title: "Up to ₹5,000 off", partner: "FlyHigh Travels (demo)", category: "Travel",
    description: "Save up to ₹5,000 on domestic and international flights booked with the Voyager card.",
    code: "VOYAGE5K", startAt: "2026-12-07T00:00:00Z", endAt: "2027-02-28T23:59:59Z", cards: ["voyager", "signature"],
    terms: ["12% off on domestic flights up to ₹1,500.", "10% off on international flights up to ₹5,000.", "Valid on round trips only."],
    cta: { label: "Book flights (demo)", href: "/offers" },
  },
  {
    slug: "tastetrail", title: "15% off dining", partner: "TasteTrail (demo)", category: "Dining",
    description: "Enjoy 15% off at 2,000+ partner restaurants across 40 cities when you pay with any Meridian card.",
    startAt: "2026-12-06T00:00:00Z", endAt: "2027-06-30T23:59:59Z", cards: [],
    terms: ["Maximum discount ₹1,000 per bill.", "Table reservation through the TasteTrail app needed.", "Not valid on alcohol."],
    cta: { label: "Find restaurants (demo)", href: "/offers" },
  },
  {
    slug: "reeltime", title: "Buy 1 get 1 movie ticket", partner: "ReelTime (demo)", category: "Entertainment",
    description: "Book two movie tickets, pay for one, every weekend with the Horizon credit card.",
    startAt: "2026-12-05T00:00:00Z", endAt: "2027-03-31T23:59:59Z", cards: ["horizon"],
    terms: ["Maximum discount ₹300 per transaction.", "Two free tickets per card per month.", "Valid on Saturday and Sunday shows."],
    cta: { label: "Book tickets (demo)", href: "/offers" },
  },
  {
    slug: "gadgethub", title: "No-cost EMI", partner: "GadgetHub (demo)", category: "Shopping",
    description: "Buy phones and laptops on no-cost EMI for 3 to 12 months with Meridian credit cards.",
    startAt: "2026-12-04T00:00:00Z", endAt: "2027-01-31T23:59:59Z", cards: ["horizon", "cashback", "voyager", "signature", "fuel-plus"],
    terms: ["Minimum purchase ₹10,000.", "Processing fee of ₹199 + GST per EMI conversion.", "Interest is given as an upfront discount."],
    cta: SHOP,
  },
  {
    slug: "fuel", title: "1% fuel surcharge waiver", partner: "All fuel stations", category: "Fuel",
    description: "Get the 1% fuel surcharge waived at every fuel station in India.",
    startAt: "2026-12-03T00:00:00Z", endAt: "2027-12-31T23:59:59Z", cards: ["fuel-plus", "horizon"],
    terms: ["Valid on transactions between ₹400 and ₹4,000.", "Maximum waiver ₹250 per statement cycle."],
    cta: { label: "Get Fuel Plus card", href: "/personal/cards/fuel-plus" },
  },
  {
    slug: "festive-electronics", title: "Extra ₹7,500 cashback", partner: "ElectroWorld (demo)", category: "Festive",
    description: "Festive season special: extra cashback on TVs, fridges and washing machines.",
    code: "FESTIVE75", startAt: "2026-12-02T00:00:00Z", endAt: "2027-01-15T23:59:59Z", cards: [],
    terms: ["Cashback credited within 90 days.", "Minimum purchase ₹40,000.", "One cashback per card during the offer."],
    cta: SHOP,
  },
  {
    slug: "staycation", title: "20% off hotel stays", partner: "StayEasy (demo)", category: "Travel",
    description: "Save 20% on hotels and homestays across India, up to ₹4,000 per booking.",
    code: "STAY20", startAt: "2026-12-01T00:00:00Z", endAt: "2027-03-31T23:59:59Z", cards: ["voyager", "signature", "horizon"],
    terms: ["Minimum 2-night stay.", "Valid on prepaid bookings only."],
    cta: { label: "Book a stay (demo)", href: "/offers" },
  },
  {
    slug: "grocery-weekend", title: "10% off groceries", partner: "FreshBasket (demo)", category: "Shopping",
    description: "Weekend grocery runs cost less: 10% off up to ₹500 on FreshBasket.",
    startAt: "2026-11-30T00:00:00Z", endAt: "2027-02-28T23:59:59Z", cards: ["fuel-plus", "cashback"],
    terms: ["Valid on Saturdays and Sundays.", "Minimum order ₹1,500."],
    cta: SHOP,
  },
  {
    slug: "cafe-mornings", title: "Free coffee on ₹300", partner: "BeanStop Cafe (demo)", category: "Dining",
    description: "A free regular coffee when you spend ₹300 or more before 11 am.",
    startAt: "2026-11-29T00:00:00Z", endAt: "2027-04-30T23:59:59Z", cards: [],
    terms: ["Valid on debit and credit cards.", "One free coffee per card per day."],
    cta: { label: "Find a cafe (demo)", href: "/offers" },
  },
  {
    slug: "streaming", title: "3 months free streaming", partner: "StreamBox (demo)", category: "Entertainment",
    description: "New StreamBox members get 3 months of premium free with the Signature card.",
    startAt: "2026-11-28T00:00:00Z", endAt: "2027-03-31T23:59:59Z", cards: ["signature"],
    terms: ["New StreamBox customers only.", "Auto-renews at the standard price unless cancelled."],
    cta: { label: "Activate (demo)", href: "/offers" },
  },
  {
    slug: "home-loan-festive", title: "Zero processing fee on home loans", partner: "Meridian Demo Bank", category: "Loans",
    description: "Apply for a home loan this season and pay no processing fee.",
    startAt: "2026-11-27T00:00:00Z", endAt: "2027-01-31T23:59:59Z", cards: [],
    terms: ["Sanction must be done by 31 January 2027.", "Valid on new home loans and balance transfers.", "Legal and valuation charges apply."],
    cta: { label: "Apply for home loan", href: "/apply/home-loan" },
  },
  {
    slug: "car-loan-rate", title: "Car loan from 8.75% p.a.", partner: "Meridian Demo Bank", category: "Loans",
    description: "A special car loan rate for salaried customers buying a new car this quarter.",
    startAt: "2026-11-26T00:00:00Z", endAt: "2027-03-31T23:59:59Z", cards: [],
    terms: ["For salaried customers with a credit score of 750 or more.", "New cars only.", "Rate depends on profile."],
    cta: { label: "Apply for car loan", href: "/apply/car-loan" },
  },
  {
    slug: "fuel-rewards", title: "5X points on fuel", partner: "QuickFuel stations (demo)", category: "Fuel",
    description: "Earn 5X reward points on fuel at QuickFuel stations, on top of the surcharge waiver.",
    startAt: "2026-11-25T00:00:00Z", endAt: "2027-06-30T23:59:59Z", cards: ["fuel-plus"],
    terms: ["Points capped at 1,000 a month.", "Valid at QuickFuel (demo) stations only."],
    cta: { label: "Get Fuel Plus card", href: "/personal/cards/fuel-plus" },
  },
];

export const offerHref = (slug: string) => `/offers/${slug}`;
