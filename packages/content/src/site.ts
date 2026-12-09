/**
 * Built-in site content. Used until the same documents exist in Sanity, and as the seed for them.
 * Shapes match the Studio schema (apps/studio/schemaTypes).
 */

export type Segment = "personal" | "nri" | "business" | "corporate";

export const SEGMENTS: { value: Segment; label: string; href: string }[] = [
  { value: "personal", label: "Personal", href: "/" },
  { value: "nri", label: "NRI", href: "/nri" },
  { value: "business", label: "Business", href: "/business" },
  { value: "corporate", label: "Corporate", href: "/corporate" },
];

export const siteSettings = {
  bankName: "Meridian Demo Bank",
  demoBanner: "Demo website. This is not a real bank. Do not enter any real information.",
  customerCare: "1800-000-0000 (demo)",
  fraudHelpline: "1800-000-1111 (demo)",
};

export type MenuItem = { label: string; href: string; badge?: string };
export type MenuGroup = { title: string; items: MenuItem[] };
export type MenuTab = {
  label: string;
  groups: MenuGroup[];
  promo?: { title: string; text: string; cta: MenuItem };
};

const p = (path: string) => `/personal${path}`;

const personalTabs: MenuTab[] = [
  {
    label: "Accounts",
    groups: [
      {
        title: "Savings accounts",
        items: [
          { label: "Meridian Advantage Savings", href: p("/accounts/advantage-savings") },
          { label: "Zero Balance Account", href: p("/accounts/zero-balance") },
          { label: "Senior Citizen Savings", href: p("/accounts/senior-citizen") },
          { label: "Kids Savings Account", href: p("/accounts/kids") },
          { label: "Women's Savings Account", href: p("/accounts/women") },
        ],
      },
      {
        title: "Salary & current",
        items: [
          { label: "Salary Account", href: p("/accounts/salary") },
          { label: "Pension Account", href: p("/accounts/pension") },
          { label: "Compare accounts", href: p("/accounts/compare") },
        ],
      },
      {
        title: "Deposits",
        items: [
          { label: "Fixed Deposit", href: p("/deposits/fixed-deposit") },
          { label: "Recurring Deposit", href: p("/deposits/recurring-deposit") },
          { label: "Tax Saver FD", href: p("/deposits/tax-saver-fd") },
          { label: "Senior Citizen FD", href: p("/deposits/senior-citizen-fd") },
          { label: "Interest rates", href: "/interest-rates" },
        ],
      },
    ],
    promo: {
      title: "Open an account in 10 minutes",
      text: "Video KYC, instant account number, debit card at your door.",
      cta: { label: "Open account", href: "/apply/savings-account" },
    },
  },
  {
    label: "Cards",
    groups: [
      {
        title: "Credit cards",
        items: [
          { label: "Meridian Horizon Card", href: p("/cards/horizon") },
          { label: "Meridian Voyager Travel Card", href: p("/cards/voyager"), badge: "NEW" },
          { label: "Meridian Cashback Card", href: p("/cards/cashback") },
          { label: "Meridian Fuel Plus Card", href: p("/cards/fuel-plus") },
          { label: "Meridian Signature Card", href: p("/cards/signature") },
          { label: "Compare credit cards", href: p("/cards/compare") },
        ],
      },
      {
        title: "Debit & prepaid",
        items: [
          { label: "Debit cards", href: p("/cards/debit") },
          { label: "Forex travel card", href: p("/cards/forex") },
          { label: "Gift card", href: p("/cards/gift") },
        ],
      },
      {
        title: "Card services",
        items: [
          { label: "Pay credit card bill", href: "/pay/credit-card" },
          { label: "Convert to EMI", href: p("/cards/emi") },
          { label: "Rewards catalogue", href: p("/cards/rewards") },
          { label: "Block / unblock card", href: "/support/block-card" },
        ],
      },
    ],
    promo: {
      title: "Pre-approved card?",
      text: "Check your offer in 30 seconds. No impact on your credit score.",
      cta: { label: "Check eligibility", href: "/apply/credit-card" },
    },
  },
  {
    label: "Loans",
    groups: [
      {
        title: "Secured loans",
        items: [
          { label: "Home Loan", href: p("/loans/home-loan") },
          { label: "Loan Against Property", href: p("/loans/loan-against-property") },
          { label: "Gold Loan", href: p("/loans/gold-loan") },
          { label: "Car Loan", href: p("/loans/car-loan") },
          { label: "Two-Wheeler Loan", href: p("/loans/two-wheeler-loan") },
        ],
      },
      {
        title: "Unsecured loans",
        items: [
          { label: "Personal Loan", href: p("/loans/personal-loan") },
          { label: "Education Loan", href: p("/loans/education-loan") },
          { label: "Instant Loan on Card", href: p("/loans/instant-loan") },
        ],
      },
      {
        title: "Tools",
        items: [
          { label: "EMI calculator", href: "/calculators/emi" },
          { label: "Home loan eligibility", href: "/calculators/home-loan-eligibility" },
          { label: "Balance transfer", href: p("/loans/balance-transfer") },
        ],
      },
    ],
    promo: {
      title: "Home loan from 8.40% p.a.*",
      text: "Doorstep service, zero prepayment charges on floating rate.",
      cta: { label: "Apply now", href: "/apply/home-loan" },
    },
  },
  {
    label: "Investments",
    groups: [
      {
        title: "Invest",
        items: [
          { label: "Mutual Funds", href: p("/investments/mutual-funds") },
          { label: "Demat & Trading", href: p("/investments/demat") },
          { label: "National Pension System", href: p("/investments/nps") },
          { label: "Public Provident Fund", href: p("/investments/ppf") },
          { label: "Sovereign Gold Bonds", href: p("/investments/gold-bonds") },
        ],
      },
      {
        title: "Insure",
        items: [
          { label: "Life Insurance", href: p("/insurance/life") },
          { label: "Health Insurance", href: p("/insurance/health") },
          { label: "Motor Insurance", href: p("/insurance/motor") },
          { label: "Travel Insurance", href: p("/insurance/travel") },
        ],
      },
      {
        title: "Plan",
        items: [
          { label: "SIP calculator", href: "/calculators/sip" },
          { label: "Retirement planner", href: "/calculators/retirement" },
          { label: "Wealth management", href: p("/wealth") },
        ],
      },
    ],
  },
  {
    label: "Payments",
    groups: [
      {
        title: "Pay",
        items: [
          { label: "UPI", href: p("/payments/upi") },
          { label: "Bill payments", href: "/pay/bills" },
          { label: "FASTag", href: p("/payments/fastag") },
          { label: "Money transfer", href: p("/payments/transfer") },
        ],
      },
      {
        title: "Digital banking",
        items: [
          { label: "Meridian Mobile app", href: "/digital/mobile-app" },
          { label: "Net banking", href: "/digital/net-banking" },
          { label: "WhatsApp banking", href: "/digital/whatsapp" },
        ],
      },
    ],
  },
  {
    label: "Offers",
    groups: [
      {
        title: "Offers by category",
        items: [
          { label: "Shopping", href: "/offers?c=shopping" },
          { label: "Travel", href: "/offers?c=travel" },
          { label: "Dining", href: "/offers?c=dining" },
          { label: "Festive offers", href: "/offers?c=festive" },
          { label: "All offers", href: "/offers" },
        ],
      },
    ],
  },
];

const simpleTabs = (seg: string, label: string, items: MenuItem[]): MenuTab[] => [
  { label, groups: [{ title: label, items: items.map((i) => ({ ...i, href: `/${seg}${i.href}` })) }] },
];

export const navigation: Record<Segment, MenuTab[]> = {
  personal: personalTabs,
  nri: [
    ...simpleTabs("nri", "NRI Accounts", [
      { label: "NRE Savings Account", href: "/accounts/nre" },
      { label: "NRO Savings Account", href: "/accounts/nro" },
      { label: "FCNR Deposit", href: "/deposits/fcnr" },
    ]),
    ...simpleTabs("nri", "Send Money to India", [
      { label: "Meridian Remit", href: "/remittance" },
      { label: "Exchange rates", href: "/remittance/rates" },
    ]),
    ...simpleTabs("nri", "NRI Loans", [
      { label: "NRI Home Loan", href: "/loans/home-loan" },
      { label: "Loan against FD", href: "/loans/loan-against-fd" },
    ]),
  ],
  business: [
    ...simpleTabs("business", "Accounts", [
      { label: "Current Account", href: "/accounts/current" },
      { label: "Startup Account", href: "/accounts/startup" },
    ]),
    ...simpleTabs("business", "Business Loans", [
      { label: "Working Capital", href: "/loans/working-capital" },
      { label: "MSME Loan", href: "/loans/msme" },
      { label: "Equipment Finance", href: "/loans/equipment" },
    ]),
    ...simpleTabs("business", "Collections", [
      { label: "POS machines", href: "/collections/pos" },
      { label: "Payment gateway", href: "/collections/gateway" },
    ]),
  ],
  corporate: [
    ...simpleTabs("corporate", "Cash Management", [
      { label: "Collections", href: "/cms/collections" },
      { label: "Payments", href: "/cms/payments" },
    ]),
    ...simpleTabs("corporate", "Trade & Forex", [
      { label: "Trade finance", href: "/trade" },
      { label: "Treasury", href: "/treasury" },
    ]),
  ],
};

export const loginOptions: MenuItem[] = [
  { label: "Personal net banking", href: "/login" },
  { label: "Credit card", href: "/login?t=card" },
  { label: "Business banking", href: "/login?t=business" },
  { label: "Corporate banking", href: "/login?t=corporate" },
];

export const footerColumns: { title: string; links: MenuItem[] }[] = [
  {
    title: "Accounts",
    links: [
      { label: "Savings account", href: "/personal/accounts/advantage-savings" },
      { label: "Salary account", href: "/personal/accounts/salary" },
      { label: "Fixed deposit", href: "/personal/deposits/fixed-deposit" },
      { label: "NRI accounts", href: "/nri" },
      { label: "Current account", href: "/business/accounts/current" },
    ],
  },
  {
    title: "Cards & Loans",
    links: [
      { label: "Credit cards", href: "/personal/cards" },
      { label: "Home loan", href: "/personal/loans/home-loan" },
      { label: "Personal loan", href: "/personal/loans/personal-loan" },
      { label: "Car loan", href: "/personal/loans/car-loan" },
      { label: "EMI calculator", href: "/calculators/emi" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Customer care", href: "/support/contact" },
      { label: "FAQs", href: "/support/faq" },
      { label: "Branch / ATM locator", href: "/branch-locator" },
      { label: "Report fraud", href: "/support/report-fraud" },
      { label: "Grievance redressal", href: "/support/grievance" },
    ],
  },
  {
    title: "About Meridian",
    links: [
      { label: "About us", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Investor relations", href: "/investors" },
      { label: "Press room", href: "/press" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Regulatory",
    links: [
      { label: "Interest rates", href: "/interest-rates" },
      { label: "Service charges", href: "/legal/service-charges" },
      { label: "Terms & conditions", href: "/legal/terms" },
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Cookie policy", href: "/legal/cookies" },
    ],
  },
];
