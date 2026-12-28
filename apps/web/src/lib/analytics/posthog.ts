import posthog from "posthog-js";

/**
 * PostHog product analytics for the demo site.
 *
 * Privacy rules (docs/ATTRIBUTE_CONTRACT.md):
 * - Session Replay stays off. GeoIP location stays off.
 * - Visitors stay anonymous. Only a logged-in customer who granted the personalisation consent is
 *   identified, and only by `uid` (a keyed hash, never the customer ID) plus bands and flags.
 * - Never send a name, email, mobile, account, card or any other identifier.
 */

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

let started = false;

export function startPostHog(): void {
  if (started || !TOKEN || typeof window === "undefined") return;
  try {
    posthog.init(TOKEN, {
      api_host: HOST,
      defaults: "2026-08-30",
      person_profiles: "identified_only",
      disable_session_recording: true,
      // PostHog web experiments (no-code changes made with the PostHog toolbar). posthog-js turns them off
      // by default (disable_web_experiments: true); on so Preta's clash test (Site map) can be seen on the page.
      disable_web_experiments: false,
      // No IP-based location (PostHog would add postal code and latitude/longitude): the contract allows no
      // pincode. $geoip_disable on an event skips PostHog's GeoIP enrichment. before_send puts it on every
      // event, including the ones sent while init runs, and keeps working after reset().
      before_send: (event) => {
        if (event) event.properties = { ...event.properties, $geoip_disable: true };
        return event;
      },
    });
    started = true;
  } catch {
    // Analytics must never break the page.
  }
}

/** Band and flag attributes from the contract that may go to PostHog as person properties. */
const ALLOWED = new Set([
  "age_band", "occupation", "income_band", "residential_status", "segment", "value_segment",
  "city_tier", "language", "tenure_band",
  "has_savings", "has_salary_account", "has_fd", "has_rd", "fd_maturing_30d", "balance_band",
  "has_credit_card", "card_util_band", "has_home_loan", "has_personal_loan", "has_vehicle_loan",
  "has_sip", "has_insurance", "product_count", "autopay_count", "upi_active",
  "netbanking_user", "app_user", "last_login_band",
]);

/** Reads the `attrs` claim of the meridian_ctx cookie. Display only: the signature is checked by Preta, not here. */
function readCtxAttrs(): Record<string, unknown> | null {
  const raw = document.cookie.split("; ").find((c) => c.startsWith("meridian_ctx="));
  if (!raw) return null;
  try {
    const payload = raw.slice("meridian_ctx=".length).split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const attrs = (JSON.parse(json) as { attrs?: unknown }).attrs;
    return attrs && typeof attrs === "object" ? (attrs as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Call after a login is seen. Does nothing without consent or without a uid. */
export function identifyCustomer(): void {
  if (!started) return;
  const attrs = readCtxAttrs();
  if (!attrs || attrs.consent_personalisation !== true || typeof attrs.uid !== "string") return;
  const props: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (ALLOWED.has(k) && (typeof v === "string" || typeof v === "number" || typeof v === "boolean")) props[k] = v;
  }
  try {
    if (posthog.get_distinct_id() !== attrs.uid) posthog.identify(attrs.uid, props);
    else posthog.setPersonProperties(props);
  } catch {
    // ignore
  }
}

/** Call on logout so the next visitor on this browser is a new anonymous person. */
export function resetCustomer(): void {
  if (!started) return;
  try {
    posthog.reset();
  } catch {
    // ignore
  }
}
