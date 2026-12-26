import Script from "next/script";

/**
 * Google Tag Manager for the demo site (GA4 runs inside the container; its tags are set up in GTM, not here).
 *
 * Privacy rules (docs/ATTRIBUTE_CONTRACT.md), the same as PostHog's:
 * - Consent Mode: ad storage, ad user data and ad personalisation are always denied; analytics storage is
 *   granted, like PostHog's anonymous capture (the demo has no cookie banner).
 * - ads_data_redaction on; no user_id and no customer data is ever pushed to the dataLayer.
 * - In GA4: Google signals and granular location / device data are off, retention 2 months.
 *
 * Off when NEXT_PUBLIC_GTM_ID is empty or not a GTM container ID. Runs after the page is interactive, so it never
 * delays the Preta loader.
 */
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";
const VALID = /^GTM-[A-Z0-9]{4,12}$/.test(GTM_ID);

export function GoogleTag() {
  if (!VALID) return null;
  return (
    <>
      <Script id="gtm-consent" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('set', 'ads_data_redaction', true);
gtag('js', new Date());
dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });`}
      </Script>
      <Script id="gtm-loader" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
    </>
  );
}
