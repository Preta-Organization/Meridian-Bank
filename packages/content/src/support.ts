/**
 * Help centre content. Seeded into Sanity as `page` documents built from sections (slug "support",
 * "support/contact", ...) and extra `faq` documents. Phone numbers, emails and codes are demo values.
 */
import type { Faq } from "./products";

/** FAQs not tied to a product. Seeded as faq-netbanking-1, faq-security-1, faq-general-1, ... */
export const generalFaqs: { key: string; category: "Net banking" | "Security" | "General"; items: Faq[] }[] = [
  {
    key: "netbanking",
    category: "Net banking",
    items: [
      { question: "How do I log in to net banking?", answer: "Use your customer ID (starts with MD) and the demo password shown on the login page, then enter the demo OTP 123456." },
      { question: "I forgot my password. What do I do?", answer: "This is a demo bank: every customer uses the same demo password shown on the login page. A real bank would ask you to reset it with your debit card and OTP." },
      { question: "Why was I logged out?", answer: "For your safety, net banking logs you out after 5 minutes without activity. You get a warning one minute before." },
    ],
  },
  {
    key: "security",
    category: "Security",
    items: [
      { question: "Will Meridian ever ask for my OTP or PIN?", answer: "Never. No bank employee will ask for your OTP, PIN, CVV or password by call, SMS, email or chat. Anyone who asks is a fraudster." },
      { question: "I shared my OTP by mistake. What now?", answer: "Block your card and net banking at once from the app or by calling the fraud helpline, then report the fraud. Speed matters." },
      { question: "How do I know a Meridian message is genuine?", answer: "Meridian SMS come only from the sender ID MD-MERIDN (demo) and links only go to this website. Never click links in unexpected messages." },
    ],
  },
  {
    key: "general",
    category: "General",
    items: [
      { question: "What are customer care hours?", answer: "Phone banking is open 24x7. Branches are open 10 am to 4 pm, Monday to Saturday, except the 2nd and 4th Saturday." },
      { question: "How do I update my mobile number?", answer: "Visit any branch with your PAN and Aadhaar, or update it in net banking after verifying with your debit card." },
      { question: "Is Meridian Demo Bank a real bank?", answer: "No. It is a fictional bank built to test website tools. It does not hold money, accept deposits or give loans." },
    ],
  },
];

export type SupportSection =
  | { type: "pageHero"; eyebrow?: string; title: string; text?: string; tone?: "navy" | "alert"; cta?: { label: string; href: string } }
  | { type: "infoCards"; heading?: string; items: { title: string; text?: string; value?: string; href?: string; icon: string }[] }
  | { type: "steps"; heading?: string; intro?: string; items: { title: string; text?: string; cta?: { label: string; href: string } }[] }
  | { type: "faqBlock"; heading?: string; faqs: string[] }
  | { type: "featureGrid"; heading?: string; items: { title: string; text: string }[] }
  | { type: "ctaBanner"; title: string; text?: string; cta?: { label: string; href: string } }
  | { type: "richText"; heading?: string; paragraphs: string[] };

export type SupportPage = { slug: string; title: string; description: string; sections: SupportSection[] };

const FRAUD_LINE = "1800-000-1111 (demo)";
const CARE_LINE = "1800-000-0000 (demo)";

const fraudBanner: SupportSection = {
  type: "ctaBanner",
  title: "Lost money to a fraud?",
  text: "Call the national cyber crime helpline 1930 and report at cybercrime.gov.in within the first hour. Then tell your bank.",
  cta: { label: "Report fraud", href: "/support/report-fraud" },
};

export const supportPages: SupportPage[] = [
  {
    slug: "support",
    title: "Help centre",
    description: "Answers, contacts and quick fixes for Meridian customers.",
    sections: [
      { type: "pageHero", eyebrow: "Help centre", title: "How can we help you today?", text: "Find quick answers, block a card, report fraud or talk to us. We are here 24x7." },
      {
        type: "infoCards",
        heading: "Popular topics",
        items: [
          { title: "Report fraud", text: "Something wrong on your account? Act now.", href: "/support/report-fraud", icon: "alert" },
          { title: "Block your card", text: "Lost or stolen card, block it in seconds.", href: "/support/block-card", icon: "card" },
          { title: "FAQs", text: "Answers on accounts, cards, loans and more.", href: "/support/faq", icon: "help" },
          { title: "Contact us", text: "Phone, email, chat and branches.", href: "/support/contact", icon: "phone" },
          { title: "Raise a complaint", text: "How we handle grievances and timelines.", href: "/support/grievance", icon: "file" },
          { title: "Branch / ATM locator", text: "Find the nearest Meridian branch.", href: "/branch-locator", icon: "map" },
          { title: "Interest rates", text: "Deposit, savings and loan rates.", href: "/interest-rates", icon: "percent" },
          { title: "Calculators", text: "EMI, FD, SIP and more.", href: "/calculators", icon: "calculator" },
        ],
      },
      { type: "faqBlock", heading: "Top questions", faqs: ["faq-security-1", "faq-card-2", "faq-general-1", "faq-netbanking-1", "faq-account-1"] },
      fraudBanner,
    ],
  },
  {
    slug: "support/contact",
    title: "Contact us",
    description: "Customer care numbers, email and branch hours.",
    sections: [
      { type: "pageHero", eyebrow: "Contact us", title: "Talk to Meridian", text: "All numbers below are demo numbers. Do not call them expecting a real bank." },
      {
        type: "infoCards",
        heading: "Ways to reach us",
        items: [
          { title: "Customer care, 24x7", text: "Accounts, cards, loans and net banking.", value: CARE_LINE, icon: "phone" },
          { title: "Fraud and card blocking, 24x7", text: "Block cards and report unauthorised transactions.", value: FRAUD_LINE, href: "/support/report-fraud", icon: "shield" },
          { title: "NRI care", text: "From outside India, 24x7.", value: "+91-22-0000-0000 (demo)", icon: "phone" },
          { title: "Email", text: "Replies within 2 working days.", value: "care@meridian-demo.example", icon: "mail" },
          { title: "Chat", text: "Chat with Mira, our assistant, in the app or on this site.", value: "Mira (demo bot)", icon: "chat" },
          { title: "Branches", text: "10 am to 4 pm, Monday to Saturday, except 2nd and 4th Saturday.", value: "300+ branches", href: "/branch-locator", icon: "map" },
        ],
      },
      {
        type: "richText",
        heading: "Before you call",
        paragraphs: [
          "Keep your customer ID ready. Our team will verify you with questions about your account, never by asking for your OTP, PIN or password.",
          "For a faster answer, check the FAQs first. Most questions about cards, statements and net banking are answered there.",
        ],
      },
      { type: "faqBlock", heading: "Common questions", faqs: ["faq-general-1", "faq-general-2", "faq-netbanking-2"] },
    ],
  },
  {
    slug: "support/report-fraud",
    title: "Report fraud",
    description: "What to do right away if you see a transaction you did not make.",
    sections: [
      { type: "pageHero", eyebrow: "Report fraud", tone: "alert", title: "Saw a transaction you did not make?", text: `Act within minutes. Call ${FRAUD_LINE}, any time of day or night.`, cta: { label: "Block your card now", href: "/support/block-card" } },
      {
        type: "steps",
        heading: "Do this right now",
        items: [
          { title: "Block your card and net banking", text: "Use the Meridian app, net banking, or call the fraud helpline. Blocking is instant and free.", cta: { label: "How to block", href: "/support/block-card" } },
          { title: "Report it to the national helpline", text: "Call 1930 or file a complaint at cybercrime.gov.in. Reporting in the first hour gives the best chance to freeze the money." },
          { title: "Tell us the details", text: "Share the date, amount and how it happened with our fraud team. Do not share your OTP, PIN or password, even with us." },
          { title: "Get your reference number", text: "We investigate and update you by SMS. Under the demo policy, reports within 3 days mean zero liability for you." },
        ],
      },
      {
        type: "featureGrid",
        heading: "Signs of a fraud call or message",
        items: [
          { title: "They ask for an OTP or PIN", text: "Real banks never ask. Hang up." },
          { title: "They create panic", text: "\"Your account will be blocked today\" is a classic trick." },
          { title: "They send a link or app", text: "Screen-sharing and remote apps give them control of your phone." },
          { title: "They offer a refund or prize", text: "You never need to enter a PIN to receive money." },
        ],
      },
      { type: "faqBlock", heading: "Questions about fraud", faqs: ["faq-security-1", "faq-security-2", "faq-security-3"] },
    ],
  },
  {
    slug: "support/block-card",
    title: "Block your card",
    description: "Four ways to block a lost or stolen Meridian card.",
    sections: [
      { type: "pageHero", eyebrow: "Card services", tone: "alert", title: "Block a lost or stolen card", text: "Blocking is instant, free, and stops all new transactions on the card." },
      {
        type: "steps",
        heading: "Choose the fastest way",
        items: [
          { title: "Meridian app", text: "Cards, then choose the card, then Block. You can also switch off only online or international use." },
          { title: "Net banking", text: "Log in, open Cards, and select Block card.", cta: { label: "Log in", href: "/login" } },
          { title: "Call us", text: `Call ${FRAUD_LINE} and choose option 1. Available 24x7.` },
          { title: "SMS", text: "Send BLOCK <last 4 digits of card> to 56700 (demo) from your registered mobile number." },
        ],
      },
      {
        type: "richText",
        heading: "After blocking",
        paragraphs: [
          "A replacement card is sent to your registered address in 5 to 7 working days. The first replacement in a year is free.",
          "If you find the card after a temporary block, you can unblock it in the app. A permanent block cannot be undone.",
        ],
      },
      { type: "faqBlock", heading: "Card questions", faqs: ["faq-card-2", "faq-card-1", "faq-card-3"] },
    ],
  },
  {
    slug: "support/grievance",
    title: "Grievance redressal",
    description: "How to raise a complaint and how it is escalated.",
    sections: [
      { type: "pageHero", eyebrow: "Grievance redressal", title: "Not happy with our service? Tell us.", text: "Every complaint gets a reference number and a reply within the timelines below." },
      {
        type: "steps",
        heading: "How a complaint is handled",
        intro: "Go to the next level only if you are not satisfied with the reply, or if you do not hear back in time.",
        items: [
          { title: "Level 1: Customer care or branch", text: `Call ${CARE_LINE}, email care@meridian-demo.example, or visit a branch. Reply within 7 days.` },
          { title: "Level 2: Grievance Redressal Officer", text: "Email gro@meridian-demo.example with your Level 1 reference number. Reply within 15 days." },
          { title: "Level 3: Principal Nodal Officer", text: "Email pno@meridian-demo.example. Reply within 30 days of the original complaint." },
          { title: "Level 4: Banking Ombudsman", text: "For a real bank in India, you can approach the RBI Ombudsman at cms.rbi.org.in if the bank does not resolve your complaint within 30 days." },
        ],
      },
      fraudBanner,
    ],
  },
];
