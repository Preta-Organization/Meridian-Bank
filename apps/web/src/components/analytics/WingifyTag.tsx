import { WingifyScript } from "wingify-smartcode-nextjs";

/**
 * Wingify (VWO) A/B testing and personalization for the demo site: Wingify's own SmartCode, so Preta's VWO connector
 * can be tested on a real page (Preta-Dashboard-v5 docs/VWO_CONNECTOR_PLAN.md, phase V2).
 *
 * Order: in <head>, AFTER the Preta loader, so window.preta.allows() exists when Wingify checks a campaign's
 * segment (the Preta JS condition). SYNC (the package's default), so its changes are in before paint.
 *
 * Privacy rules (docs/ATTRIBUTE_CONTRACT.md), the same as Convert's: the demo has no cookie banner, so Wingify runs
 * like the anonymous analytics. No customer data is ever pushed to Wingify (no Wingify.push visitor / custom data here).
 * Keep session recordings and form analytics off in Wingify: /open-account has a form with personal details.
 *
 * Off when NEXT_PUBLIC_WINGIFY_ACCOUNT is empty or not digits.
 */
const ACCOUNT = process.env.NEXT_PUBLIC_WINGIFY_ACCOUNT?.trim() ?? "";
const VALID = /^\d{1,15}$/.test(ACCOUNT);

export function WingifyTag() {
  if (!VALID) return null;
  return <WingifyScript accountId={ACCOUNT} type="SYNC" />;
}
