/**
 * Convert Experiences (A/B testing) for the demo site: Convert's own project script, so Preta's Convert connector
 * can be tested on a real page (Preta-Dashboard-v5 docs/CONVERT_CONNECTOR_PLAN.md, phase C4).
 *
 * Order: in <head>, AFTER the Preta loader, so window.preta.allows() exists when Convert checks an experience's
 * audience (the Preta JS condition). Synchronous, as Convert asks, so its changes are in before paint.
 *
 * Privacy rules (docs/ATTRIBUTE_CONTRACT.md), the same as PostHog's and GA4's: the demo has no cookie banner, so
 * Convert runs like their anonymous analytics. No customer data is ever pushed to Convert (no _conv_q
 * identify / custom data calls here); the Convert project has data anonymisation on.
 *
 * Off when NEXT_PUBLIC_CONVERT_PROJECT is empty or not "<account id>-<project id>" (digits).
 */
const PROJECT = process.env.NEXT_PUBLIC_CONVERT_PROJECT?.trim() ?? "";
const VALID = /^\d{1,15}-\d{1,15}$/.test(PROJECT);

export function ConvertTag() {
  if (!VALID) return null;
  return (
    // eslint-disable-next-line @next/next/no-sync-scripts -- Convert must run before paint, after the Preta loader
    <script src={`https://cdn-4.convertexperiments.com/v1/js/${PROJECT}.js?environment=production`}></script>
  );
}
