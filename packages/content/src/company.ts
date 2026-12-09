/**
 * Company, legal and blog content, branches and ATMs. Pages are seeded as `page` documents built from
 * the same sections as the help centre. Everything here is fictional.
 */
import type { SupportPage } from "./support";

const DEMO_NOTE = "Meridian Demo Bank is fictional. It is not a bank, is not regulated and does not offer any product on this site.";

export const companyPages: SupportPage[] = [
  {
    slug: "about",
    title: "About Meridian",
    description: "Who we are, what we stand for and how we serve 1 lakh customers.",
    sections: [
      { type: "pageHero", eyebrow: "About us", title: "Banking that keeps its promises", text: "Meridian Demo Bank is a fictional bank built to test enterprise website tools. Its story below is made up." },
      { type: "richText", heading: "Our story", paragraphs: [
        "Meridian started in 1998 as a single branch in Pune with a simple idea: explain every product in plain words and never hide a charge.",
        "Today the (fictional) bank serves 1 lakh customers through 300+ branches, 1,200+ ATMs, net banking and the Meridian Mobile app.",
      ] },
      { type: "featureGrid", heading: "What we stand for", items: [
        { title: "Plain words", text: "Every fee and rate is on the website, in one place." },
        { title: "Safety first", text: "We will never ask for your OTP, PIN or password." },
        { title: "Respect", text: "Priority service for senior citizens and people with disabilities." },
        { title: "Digital by default", text: "Open accounts, FDs and cards without a branch visit." },
      ] },
      { type: "infoCards", heading: "Learn more", items: [
        { title: "Careers", text: "Join the team.", href: "/careers", icon: "file" },
        { title: "Investor relations", text: "Results and reports (demo).", href: "/investors", icon: "percent" },
        { title: "Press room", text: "News and media contacts.", href: "/press", icon: "chat" },
        { title: "Branch / ATM locator", text: "Find us near you.", href: "/branch-locator", icon: "map" },
      ] },
    ],
  },
  {
    slug: "careers",
    title: "Careers",
    description: "Work at Meridian (demo).",
    sections: [
      { type: "pageHero", eyebrow: "Careers", title: "Build the bank people trust", text: "These roles are examples on a demo site. Do not apply or send any personal information." },
      { type: "infoCards", heading: "Teams", items: [
        { title: "Digital products", text: "Web, app and net banking.", icon: "calculator" },
        { title: "Branch banking", text: "Relationship managers and tellers.", icon: "map" },
        { title: "Risk and compliance", text: "Keep customers and the bank safe.", icon: "shield" },
        { title: "Customer care", text: "24x7 phone and chat support.", icon: "phone" },
      ] },
      { type: "steps", heading: "How hiring works", items: [
        { title: "Apply online", text: "Pick a role on the careers portal (not available on this demo site)." },
        { title: "Talk to us", text: "A short call with the hiring team." },
        { title: "Interviews", text: "Two rounds: skills and team fit." },
        { title: "Offer", text: "We aim to decide within 3 weeks." },
      ] },
    ],
  },
  {
    slug: "investors",
    title: "Investor relations",
    description: "Results, reports and shareholder information (demo).",
    sections: [
      { type: "pageHero", eyebrow: "Investor relations", title: "Investor relations", text: "All figures are invented for this demo. Meridian Demo Bank has no shares and no investors." },
      { type: "infoCards", heading: "At a glance (FY 2025-26, demo)", items: [
        { title: "Customers", value: "1 lakh+", icon: "help" },
        { title: "Deposits", value: "₹12,400 crore", icon: "percent" },
        { title: "Advances", value: "₹9,800 crore", icon: "calculator" },
        { title: "Branches", value: "300+", icon: "map" },
      ] },
      { type: "richText", heading: "Reports", paragraphs: ["Annual reports, quarterly results and shareholding patterns would be listed here. On this demo site no reports exist.", DEMO_NOTE] },
    ],
  },
  {
    slug: "press",
    title: "Press room",
    description: "News from Meridian (demo).",
    sections: [
      { type: "pageHero", eyebrow: "Press room", title: "News and announcements", text: "Made-up news for a made-up bank." },
      { type: "steps", heading: "Latest news", items: [
        { title: "1 Dec 2026: Meridian revises FD rates", text: "Rates on 2 to 3 year deposits go up to 7.25% (demo).", cta: { label: "See rates", href: "/interest-rates" } },
        { title: "15 Nov 2026: Voyager card launched", text: "A new travel card with lounge access and zero forex mark-up on the first 3 trips.", cta: { label: "View card", href: "/personal/cards/voyager" } },
        { title: "1 Oct 2026: 300th branch opens", text: "The new branch in Kochi takes the network past 300 (demo)." },
      ] },
      { type: "infoCards", heading: "Media contact", items: [{ title: "Corporate communications", value: "press@meridian-demo.example", icon: "mail" }] },
    ],
  },
];

export const legalPages: SupportPage[] = [
  {
    slug: "legal/terms",
    title: "Terms and conditions",
    description: "Terms of use of this demo website.",
    sections: [
      { type: "pageHero", eyebrow: "Legal", title: "Terms and conditions" },
      { type: "richText", heading: "Use of this website", paragraphs: [
        DEMO_NOTE,
        "Nothing on this website is an offer, advice or a contract. Rates, fees and offers are illustrative only.",
        "Do not enter any real personal, financial or identity information anywhere on this website.",
      ] },
    ],
  },
  {
    slug: "legal/privacy",
    title: "Privacy policy",
    description: "What this demo website collects.",
    sections: [
      { type: "pageHero", eyebrow: "Legal", title: "Privacy policy" },
      { type: "richText", heading: "What we collect", paragraphs: [
        "This demo website does not ask for or store real personal information. Customer records used in demo net banking are generated and fictional.",
        "Like most websites, the hosting provider may keep standard server logs (such as IP address and browser type) for security.",
        DEMO_NOTE,
      ] },
    ],
  },
  {
    slug: "legal/cookies",
    title: "Cookie policy",
    description: "Cookies used by this demo website.",
    sections: [
      { type: "pageHero", eyebrow: "Legal", title: "Cookie policy" },
      { type: "richText", heading: "Cookies we use", paragraphs: [
        "Essential cookies keep you logged in to demo net banking and remember your cookie choice.",
        "Optional cookies, if you allow them, measure how pages are used so we can improve the site.",
        "You can change your choice any time from the cookie banner link in the footer.",
      ] },
    ],
  },
  {
    slug: "legal/service-charges",
    title: "Service charges",
    description: "Fees and charges on accounts and cards (demo).",
    sections: [
      { type: "pageHero", eyebrow: "Legal", title: "Service charges", text: "All charges are illustrative and exclude GST." },
      { type: "featureGrid", heading: "Savings accounts", items: [
        { title: "Non-maintenance of balance", text: "Up to ₹300 a month, based on the shortfall." },
        { title: "Cheque book", text: "25 leaves free a year, then ₹3 a leaf." },
        { title: "Other bank ATM", text: "5 free a month, then ₹21 a transaction." },
        { title: "Duplicate statement", text: "₹100 per statement." },
      ] },
      { type: "featureGrid", heading: "Cards", items: [
        { title: "Card replacement", text: "₹200 after the first free replacement in a year." },
        { title: "Late payment", text: "₹100 to ₹1,300 based on amount due." },
        { title: "Cash withdrawal", text: "2.5% of the amount, minimum ₹500." },
        { title: "Forex mark-up", text: "1.5% to 3.5% depending on the card." },
      ] },
    ],
  },
  {
    slug: "legal/disclosures",
    title: "Regulatory disclosures",
    description: "Disclosures a bank publishes (demo placeholders).",
    sections: [
      { type: "pageHero", eyebrow: "Legal", title: "Regulatory disclosures" },
      { type: "richText", heading: "About these disclosures", paragraphs: [
        "A real bank in India publishes capital adequacy, interest rate policy, fair practices code and grievance data here.",
        DEMO_NOTE,
      ] },
    ],
  },
];

/** Article bodies (plain paragraphs) by slug. */
export const articleBodies: Record<string, string[]> = {
  "credit-score-habits": [
    "Your credit score is built from small, regular habits, not one big action.",
    "Pay every EMI and card bill on time, even if it is only the minimum. Late payments hurt more than anything else.",
    "Keep your card use below 30% of the limit, keep old cards open, and avoid applying for many loans at once.",
  ],
  "fd-vs-debt-funds": [
    "Fixed deposits give a guaranteed rate; debt funds give market-linked returns that are usually close to FD rates but can vary.",
    "Interest on FDs is taxed every year at your slab rate. Debt fund gains are taxed when you sell.",
    "If you need certainty, choose an FD. If you can hold for a few years and accept small ups and downs, a debt fund may suit you.",
  ],
  "spot-fake-bank-calls": [
    "A real bank will never ask for your OTP, PIN, CVV or password. If a caller asks, hang up.",
    "Fraudsters create panic: your account will be blocked, your card is misused, your KYC has expired. Pause and call the bank yourself.",
    "Never install screen-sharing apps on a caller's request. Report suspicious calls to the national helpline 1930.",
  ],
};

// ── Branches and ATMs: generated, same every run ───────────────────────────

const CITIES: [string, string, number, number][] = [
  ["Mumbai", "Maharashtra", 19.076, 72.8777], ["Pune", "Maharashtra", 18.5204, 73.8567], ["Delhi", "Delhi", 28.6139, 77.209],
  ["Bengaluru", "Karnataka", 12.9716, 77.5946], ["Chennai", "Tamil Nadu", 13.0827, 80.2707], ["Hyderabad", "Telangana", 17.385, 78.4867],
  ["Kolkata", "West Bengal", 22.5726, 88.3639], ["Ahmedabad", "Gujarat", 23.0225, 72.5714], ["Jaipur", "Rajasthan", 26.9124, 75.7873],
  ["Lucknow", "Uttar Pradesh", 26.8467, 80.9462], ["Kochi", "Kerala", 9.9312, 76.2673], ["Indore", "Madhya Pradesh", 22.7196, 75.8577],
];
const AREAS = ["MG Road", "Station Road", "Civil Lines", "Market Yard", "Ring Road", "Lake View", "Tech Park", "Old Town"];

export type BranchItem = {
  id: string; name: string; kind: "branch" | "atm"; city: string; state: string; address: string; ifsc?: string;
  lat: number; lng: number; hours: string;
};

export const branches: BranchItem[] = CITIES.flatMap(([city, state, lat, lng], ci) =>
  AREAS.slice(0, 5).flatMap((area, ai) => {
    const n = ci * 10 + ai;
    const dLat = ((ai * 37) % 11 - 5) / 200;
    const dLng = ((ai * 53) % 13 - 6) / 200;
    const base = { city, state, lat: +(lat + dLat).toFixed(4), lng: +(lng + dLng).toFixed(4) };
    const items: BranchItem[] = [
      {
        ...base, id: `atm-${n}`, kind: "atm", name: `${city} ${area} ATM`,
        address: `${area}, near ${["bus stop", "metro station", "market", "hospital", "college"][ai]}, ${city}`, hours: "24x7",
      },
    ];
    if (ai < 3) {
      items.unshift({
        ...base, id: `branch-${n}`, kind: "branch", name: `${city} ${area} branch`,
        address: `${100 + n * 7}, ${area}, ${city}, ${state}`, ifsc: `DEMO0${String(1000 + n).padStart(6, "0")}`,
        hours: "10 am to 4 pm, Monday to Saturday (closed 2nd and 4th Saturday)",
      });
    }
    return items;
  }),
);
