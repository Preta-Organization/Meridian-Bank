# Personalisation attribute contract

What Meridian Demo Bank shares with a personalisation vendor about a logged-in customer, where each
value comes from, and what is never shared.

The same contract is meant to carry over to a real bank: each attribute below names the kind of
field a real core banking system, CRM or data warehouse already holds. Working with a real bank
means mapping their fields to these attributes, not changing what the vendor receives.

## How it flows

```
core banking + CRM + consent tables
        │
        ▼
channel.personalisation_profile   (database view; bands and flags only)
        │   read by the identity module at login and on token refresh
        ▼
meridian_ctx context token        (signed RS256, short expiry, no customer ID)
        │
        ▼
personalisation vendor (loader on the page)
```

- The view only returns a row when the customer has granted the **personalisation** consent
  (`channel.consents`). No row: the token carries only `consent_personalisation: false`.
- `customer_id` is in the view as the join key. It never goes into the token; only its keyed hash, `uid`, does.
- The vendor never queries the bank. It only reads the signed token.

## Rules

1. **Bands, not values.** Ages, balances and usage are sent as ranges, never as exact numbers.
2. **Flags, not records.** "Has a home loan", not the loan.
3. **Consent first.** No personalisation consent means no attributes (Digital Personal Data
   Protection Act, 2023).
4. **No identifiers.** Nothing that can pick out a person: no name, customer ID, account, card,
   PAN, Aadhaar, mobile, email, address or pincode.
5. **Suppression is allowed.** Some flags exist only to stop an offer (for example
   `suppress_credit_offers`), never to target one.

## Attributes

### Who the customer is

| Attribute | Values | Source in the bank |
| --- | --- | --- |
| `age_band` | 18-24, 25-34, 35-44, 45-59, 60+ | CIF date of birth |
| `occupation` | salaried_private, salaried_government, self_employed_professional, self_employed_business, student, homemaker, retired, agriculture, other | CIF, account opening form |
| `income_band` | <3L, 3-5L, 5-10L, 10-25L, 25-50L, 50L-1Cr, 1Cr+ | CIF, account opening form |
| `residential_status` | resident, nri, pio_oci, foreign_national | CIF |
| `segment` | personal, nri, business, corporate | CIF line of business |
| `value_segment` | mass, affluent, wealth, private | CIF / relationship programme |
| `city_tier` | 1, 2, 3 | Correspondence address |
| `language` | en, hi | Channel preferences |
| `tenure_band` | new (under 6 months), 6m-3y, 3y+ | CIF customer since |

### What the customer holds

| Attribute | Values | Source in the bank |
| --- | --- | --- |
| `has_savings`, `has_salary_account` | true / false | Core banking accounts |
| `has_fd`, `has_rd` | true / false | Core banking deposits |
| `fd_maturing_30d` | true / false | Deposit maturity date |
| `balance_band` | <10k, 10k-1L, 1L-10L, 10L+ | Sum of savings, salary and current balances |
| `has_credit_card` | true / false | Cards system |
| `card_util_band` | <30, 30-70, 70+ (percent of limit) | Cards system |
| `has_home_loan`, `has_personal_loan`, `has_vehicle_loan` | true / false | Loan system |
| `suppress_credit_offers` | true / false | Any loan overdue or not standard (RBI asset classification). Suppression only |
| `has_sip`, `has_insurance` | true / false | Third-party products sold through the bank |
| `product_count` | number | All of the above |
| `autopay_count` | number | NACH, e-mandate, UPI autopay, standing instructions |
| `upi_active` | true / false | UPI handles |

### How the customer banks

| Attribute | Values | Source in the bank |
| --- | --- | --- |
| `netbanking_user`, `app_user` | true / false | Channel enrolment |
| `last_login_band` | never, today, this_week, this_month, 30d+ | Login records |
| `salary_credit_day` | 1–31 | Data warehouse (transactions) |
| `top_spend_category` | food, groceries, travel, shopping, fuel, bills, entertainment, health, education | Data warehouse (transactions) |
| `txn_30d_band` | <10, 10-50, 50+ | Data warehouse (transactions) |
| `upi_share_band` | low, mid, high | Data warehouse (transactions) |
| `international_spend_90d` | true / false | Data warehouse (card transactions) |

### What the bank's models say

| Attribute | Values | Source in the bank |
| --- | --- | --- |
| `propensity_home_loan`, `_personal_loan`, `_credit_card`, `_fd`, `_insurance`, `_investment` | high (≥ 0.66), medium (≥ 0.33), low | CRM / analytics models, nightly |
| `churn_risk` | low, medium, high | CRM / analytics |
| `value_band` | low, mid, high, top | CRM / analytics |
| `next_best_offer` | an offer code | CRM next-best-action |

### Consent

| Attribute | Values | Source in the bank |
| --- | --- | --- |
| `consent_personalisation` | true (otherwise nothing else is sent) | Consent records |
| `consent_marketing` | true / false | Consent records. False: show service content, no promotions |

### Pseudonymous ID

| Attribute | Values | Source in the bank |
| --- | --- | --- |
| `uid` | 32 hex characters | HMAC-SHA256 of the customer ID with the key `CONTEXT_UID_SECRET`, first 32 hex characters. Stable: the same customer gets the same `uid` on every device and login, so the vendor can keep one person in one rollout, holdout or experiment group. Consent only: never sent without personalisation consent, and not sent when the key is not set. It cannot be turned back into the customer ID without the key. |

## Never shared

| Kept in the bank | Why |
| --- | --- |
| Name, customer ID (CIF), account, card and loan numbers, UPI handle | Identify the person |
| PAN, Aadhaar, CKYC number, mobile, email, addresses, pincode | Identity documents and contact details |
| Exact balances, amounts, dates of birth, transaction lists | Bands are enough for targeting |
| Gender, marital status | Sensitive, and not needed to choose an offer |
| KYC risk category, politically exposed person flag | Anti-money-laundering data, not for marketing |
| Credit bureau score or band | Credit information; its use is restricted (CICRA, 2005) |
| `persona` | Meridian demo artefact; real banks have no such field, so nothing may depend on it |

## Visitor attributes (not from the bank)

Before login, or alongside the token, the vendor can use what it sees on the page itself: pages
and product categories viewed, calculators used and input ranges, started but unfinished
applications, offers seen, visit count, device and entry source. These need no bank data.

## Example

The bank's record for a fictional customer, Manav, and what the token carries.

```
Bank:   CIF MD0012345 · Manav · born 1995 · married · salaried, MNC · Pune · income 10–25 lakh
        affluent · KYC full, low risk · salary account, FD maturing in 20 days
        Horizon credit card, 62% used · SIP ₹5,000 · no loans · bureau 750–799
        consent: personalisation yes, marketing yes · home loan propensity 0.81

Token:  age_band 25-34 · occupation salaried_private · income_band 10-25L · city_tier 1
        value_segment affluent · tenure_band 3y+ · has_salary_account true · fd_maturing_30d true
        balance_band 1L-10L · has_credit_card true · card_util_band 30-70 · has_home_loan false
        has_sip true · propensity_home_loan high · salary_credit_day 1 · top_spend_category food
        consent_marketing true
```

The token never carries his name, CIF, PAN, gender, marital status, KYC risk or bureau band.

## Changing the contract

The view `channel.personalisation_profile` (migration `0002_customer_record.sql`) is the contract
in code. Adding or removing an attribute is a new migration and an update to this file, reviewed
together.

## Test claims for connected tools (PRETA_TEST_CLAIMS, demo only)

To test Preta's CRM, CDP and analytics personas end to end, core can add a connected tool's segment claims for
named test customers. Set `PRETA_TEST_CLAIMS` on `meridian-core` to JSON keyed by the customer's `uid`:

```json
{ "<32-hex uid>": { "zoho_lead_status": "Attempted to Contact", "posthog_cohort_859947": true } }
```

- Only for that uid, only with personalisation consent, and never over a contract attribute.
- Names must be a tool segment claim as Preta builds it: `hubspot_*`, `zoho_*`, `sf_*`, `salesforce_*`,
  `posthog_cohort_*`, `ga4_audience_*`. Values: `true`, `false` or short text. Anything else stops core at start-up.
- In a real bank these come from the CRM or CDP, not from a setting. Empty or unset: nothing is added.
