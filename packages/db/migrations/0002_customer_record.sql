-- Meridian Demo Bank: the full customer record, shaped like a real Indian bank's.
-- Structure only. No customer data.
--
-- A real bank keeps one customer record (CIF, "customer information file") that every account,
-- card and loan hangs off. Around it sit KYC, addresses, nominees, payments set-up, third-party
-- holdings, channel enrolment, consent (DPDP Act 2023) and the CRM / analytics features the bank
-- computes nightly. This migration adds those parts, and one view, channel.personalisation_profile,
-- which is the only thing the identity module reads when it issues the personalisation context
-- token. See docs/ATTRIBUTE_CONTRACT.md.
--
-- Demo safety: identity numbers are never stored whole. PAN is stored masked (XXXXX1234X) and
-- Aadhaar only as a vault reference plus last 4 digits, as real banks show them on screen.
-- Mobile numbers start with 0, which no real Indian mobile number does.

create schema if not exists crm;

-- ── 1. Customer (CIF) ───────────────────────────────────────────────────

alter table core.customers
  drop column age_band,                     -- derived from date_of_birth, never stored
  drop column kyc_status,                   -- moved to core.kyc
  add column customer_type       text not null default 'individual'
    check (customer_type in ('individual', 'huf', 'sole_proprietor', 'partnership', 'company')),
  add column date_of_birth       date not null,
  add column gender              text not null check (gender in ('male', 'female', 'other', 'undisclosed')),
  add column marital_status      text check (marital_status in ('single', 'married', 'widowed', 'divorced')),
  add column occupation          text not null check (occupation in (
                                   'salaried_private', 'salaried_government', 'self_employed_professional',
                                   'self_employed_business', 'student', 'homemaker', 'retired', 'agriculture', 'other')),
  add column employer_type       text check (employer_type in ('mnc', 'indian_private', 'government', 'psu', 'startup', 'own_business')),
  add column income_band         text not null check (income_band in ('<3L', '3-5L', '5-10L', '10-25L', '25-50L', '50L-1Cr', '1Cr+')),
  add column residential_status  text not null default 'resident' check (residential_status in ('resident', 'nri', 'pio_oci', 'foreign_national')),
  add column nationality         char(2) not null default 'IN',
  add column value_segment       text not null default 'mass' check (value_segment in ('mass', 'affluent', 'wealth', 'private')),
  add column home_branch_ifsc    text check (home_branch_ifsc ~ '^DEMO[0-9]{7}$'),
  add column rm_id               text check (rm_id ~ '^RM[0-9]{4}$'),            -- relationship manager, affluent and above
  add column is_staff            boolean not null default false,
  add column mobile              text check (mobile ~ '^0[0-9]{9}$'),
  add column mobile_verified     boolean not null default false,
  add column email_verified      boolean not null default false;

comment on column core.customers.persona is
  'Demo only: which generator recipe made this customer. A real bank has no such column, so nothing outside the generator may depend on it.';
comment on column core.customers.city is 'Primary city, copied from the correspondence address for quick filters.';

-- ── 2. KYC ──────────────────────────────────────────────────────────────

create table core.kyc (
  customer_id          text primary key references core.customers on delete cascade,
  kyc_type             text not null check (kyc_type in ('full', 'video', 'aadhaar_otp_limited', 'ckyc_download')),
  status               text not null default 'verified' check (status in ('verified', 'pending', 'expired', 'rejected')),
  ckyc_number          text check (ckyc_number ~ '^99[0-9]{12}$'),                -- 14 digits; 99 prefix = demo range
  pan_masked           text check (pan_masked ~ '^XXXXX[0-9]{4}[A-Z]$'),
  aadhaar_vault_ref    uuid,                                                     -- reference into the Aadhaar data vault
  aadhaar_last4        char(4) check (aadhaar_last4 ~ '^[0-9]{4}$'),
  risk_category        text not null default 'low' check (risk_category in ('low', 'medium', 'high')),   -- AML risk, RBI KYC Master Direction
  verified_on          date,
  rekyc_due_on         date,                                                     -- high: 2 years, medium: 8, low: 10
  is_pep               boolean not null default false,                           -- politically exposed person
  fatca_status         text not null default 'declared_non_us' check (fatca_status in ('declared_non_us', 'us_person', 'pending')),
  tax_residencies      char(2)[] not null default '{IN}',
  updated_at           timestamptz not null default now()
);
create trigger kyc_touch before update on core.kyc for each row execute function core.touch_updated_at();

-- ── 3. Addresses ────────────────────────────────────────────────────────

create table core.addresses (
  address_id   uuid primary key default gen_random_uuid(),
  customer_id  text not null references core.customers on delete cascade,
  kind         text not null check (kind in ('permanent', 'correspondence', 'office', 'overseas')),
  line1        text not null,
  line2        text,
  city         text not null,
  state        text not null,
  pincode      text check (pincode ~ '^[1-9][0-9]{5}$'),
  country      char(2) not null default 'IN',
  verified     boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (customer_id, kind)
);
create trigger addresses_touch before update on core.addresses for each row execute function core.touch_updated_at();

-- ── 4. Holders and nominees ─────────────────────────────────────────────

alter table core.accounts
  add column scheme_code           text,                                         -- core banking product code, e.g. SBADV
  add column branch_ifsc           text check (branch_ifsc ~ '^DEMO[0-9]{7}$'),
  add column mode_of_operation     text not null default 'single'
    check (mode_of_operation in ('single', 'either_or_survivor', 'former_or_survivor', 'jointly', 'anyone_or_survivor')),
  add column min_balance_paise     bigint not null default 0,                    -- average monthly balance the scheme requires
  add column amb_paise             bigint,                                       -- last month's average monthly balance
  add column sweep_enabled         boolean not null default false,
  add column overdraft_limit_paise bigint not null default 0 check (overdraft_limit_paise >= 0),
  add column lien_paise            bigint not null default 0 check (lien_paise >= 0),
  add column freeze_status         text not null default 'none' check (freeze_status in ('none', 'debit', 'credit', 'total')),
  add column cheque_book           boolean not null default false;

-- core.accounts.customer_id stays the primary holder; every holder, the primary one included, is here.
create table core.account_holders (
  account_no   text not null references core.accounts on delete cascade,
  customer_id  text not null references core.customers on delete cascade,
  role         text not null check (role in ('primary', 'joint', 'guardian', 'authorised_signatory')),
  primary key (account_no, customer_id)
);
create index account_holders_customer_idx on core.account_holders (customer_id);

create table core.nominees (
  nominee_id     uuid primary key default gen_random_uuid(),
  customer_id    text not null references core.customers on delete cascade,
  account_no     text references core.accounts on delete cascade,               -- null: nominee for all deposits
  full_name      text not null,
  relationship   text not null check (relationship in ('spouse', 'child', 'parent', 'sibling', 'other')),
  date_of_birth  date,
  share_pct      numeric(5, 2) not null default 100 check (share_pct > 0 and share_pct <= 100),
  guardian_name  text                                                            -- when the nominee is a minor
);
create index nominees_customer_idx on core.nominees (customer_id);

-- ── 5–7. Cards and loans: the fields a real system keeps ───────────────

alter table core.cards
  add column token_ref              uuid,                                        -- network token; the card number is never stored
  add column billing_day            smallint check (billing_day between 1 and 28),
  add column due_day                smallint check (due_day between 1 and 28),
  add column min_due_paise          bigint not null default 0,
  add column reward_points          integer not null default 0,
  add column international_enabled  boolean not null default false,             -- RBI card controls, 2020
  add column contactless_enabled    boolean not null default true,
  add column online_enabled         boolean not null default true,
  add column atm_limit_paise        bigint,
  add column pos_limit_paise        bigint,
  add column online_limit_paise     bigint;

alter table core.loans
  add column sanctioned_paise        bigint,
  add column disbursed_paise         bigint,
  add column collateral_type         text check (collateral_type in ('none', 'property', 'vehicle', 'gold', 'fd', 'securities')),
  add column collateral_value_paise  bigint,
  add column dpd                     integer not null default 0 check (dpd >= 0),   -- days past due
  add column asset_class             text not null default 'standard'
    check (asset_class in ('standard', 'sma_0', 'sma_1', 'sma_2', 'npa')),         -- RBI classification
  add column bureau_band_at_sanction text check (bureau_band_at_sanction in ('<650', '650-699', '700-749', '750-799', '800+', 'ntc'));

-- ── 8. Payments set-up ──────────────────────────────────────────────────

create table core.vpas (
  vpa          text primary key check (vpa ~ '^[a-z0-9.]+@meridian$'),
  customer_id  text not null references core.customers on delete cascade,
  account_no   text not null references core.accounts on delete cascade,
  is_default   boolean not null default false,
  status       text not null default 'active' check (status in ('active', 'inactive')),
  created_at   timestamptz not null default now()
);
create index vpas_customer_idx on core.vpas (customer_id);

create table core.mandates (
  mandate_id        text primary key check (mandate_id ~ '^DEMO-MD-[0-9]{8}$'),
  customer_id       text not null references core.customers on delete cascade,
  account_no        text not null references core.accounts on delete cascade,
  kind              text not null check (kind in ('nach', 'emandate', 'upi_autopay', 'standing_instruction')),
  payee             text not null,                                             -- e.g. "Demo Mutual Fund", "Demo Insurance"
  purpose           text check (purpose in ('sip', 'insurance', 'loan_emi', 'utility', 'subscription', 'rent', 'other')),
  max_amount_paise  bigint not null check (max_amount_paise > 0),
  frequency         text not null check (frequency in ('monthly', 'quarterly', 'yearly', 'as_presented')),
  start_on          date not null,
  end_on            date,
  status            text not null default 'active' check (status in ('active', 'paused', 'revoked', 'expired'))
);
create index mandates_customer_idx on core.mandates (customer_id);

create table core.billers (
  biller_id    uuid primary key default gen_random_uuid(),
  customer_id  text not null references core.customers on delete cascade,
  category     text not null check (category in ('electricity', 'mobile_postpaid', 'broadband', 'dth', 'gas', 'water', 'insurance', 'credit_card', 'fastag', 'education')),
  biller_name  text not null,                                                  -- fictional, e.g. "Demo Power Co"
  autopay      boolean not null default false,
  created_at   timestamptz not null default now()
);
create index billers_customer_idx on core.billers (customer_id);

-- ── 9. Investments and insurance bought through the bank ────────────────

create table core.holdings (
  holding_id     uuid primary key default gen_random_uuid(),
  customer_id    text not null references core.customers on delete cascade,
  kind           text not null check (kind in ('mutual_fund', 'sip', 'demat', 'nps', 'bonds', 'insurance_life', 'insurance_health', 'insurance_motor')),
  provider       text not null,                                                -- fictional partner name
  product_name   text,
  value_paise    bigint,                                                       -- current value or sum assured
  monthly_paise  bigint,                                                       -- SIP amount or premium per month
  start_on       date not null,
  status         text not null default 'active' check (status in ('active', 'paused', 'closed', 'lapsed'))
);
create index holdings_customer_idx on core.holdings (customer_id);

-- ── 10. Channel enrolment ───────────────────────────────────────────────

create table channel.enrolments (
  customer_id            text primary key references core.customers on delete cascade,
  netbanking_enrolled    boolean not null default false,
  netbanking_since       date,
  app_registered         boolean not null default false,
  app_since              date,
  sms_alerts             boolean not null default true,
  email_alerts           boolean not null default false,
  e_statement            boolean not null default false,
  updated_at             timestamptz not null default now()
);
create trigger enrolments_touch before update on channel.enrolments for each row execute function core.touch_updated_at();

create table channel.devices (
  device_id      uuid primary key default gen_random_uuid(),
  customer_id    text not null references core.customers on delete cascade,
  platform       text not null check (platform in ('android', 'ios', 'web')),
  bound          boolean not null default false,                               -- SIM / device binding done
  registered_at  timestamptz not null default now(),
  last_seen_at   timestamptz
);
create index devices_customer_idx on channel.devices (customer_id);

-- ── 11. Consent (Digital Personal Data Protection Act, 2023) ────────────

-- One row per customer and purpose holds the current answer; every change is also written to
-- channel.audit_log. No row means the customer was never asked, which counts as no.
create table channel.consents (
  customer_id     text not null references core.customers on delete cascade,
  purpose         text not null check (purpose in ('marketing', 'personalisation', 'partner_sharing', 'analytics')),
  granted         boolean not null,
  notice_version  text not null,                                               -- which consent notice the customer saw
  source          text not null check (source in ('account_opening', 'netbanking', 'app', 'branch', 'website')),
  decided_at      timestamptz not null default now(),
  primary key (customer_id, purpose)
);

-- ── 12. CRM and analytics ───────────────────────────────────────────────

-- In a real bank these come from the CRM and the data warehouse, recomputed nightly, not from the
-- core banking system.
create table crm.customer_insights (
  customer_id                 text primary key references core.customers on delete cascade,
  computed_on                 date not null,
  model_version               text not null,
  propensity_home_loan        numeric(4, 3) check (propensity_home_loan between 0 and 1),
  propensity_personal_loan    numeric(4, 3) check (propensity_personal_loan between 0 and 1),
  propensity_credit_card      numeric(4, 3) check (propensity_credit_card between 0 and 1),
  propensity_fd               numeric(4, 3) check (propensity_fd between 0 and 1),
  propensity_insurance        numeric(4, 3) check (propensity_insurance between 0 and 1),
  propensity_investment       numeric(4, 3) check (propensity_investment between 0 and 1),
  churn_risk                  text check (churn_risk in ('low', 'medium', 'high')),
  value_band                  text check (value_band in ('low', 'mid', 'high', 'top')),
  bureau_band                 text check (bureau_band in ('<650', '650-699', '700-749', '750-799', '800+', 'ntc')),
  next_best_offer             text,                                            -- an offer code from Sanity
  salary_credit_day           smallint check (salary_credit_day between 1 and 31),
  top_spend_category          text check (top_spend_category in ('food', 'groceries', 'travel', 'shopping', 'fuel', 'bills', 'entertainment', 'health', 'education')),
  txn_30d_band                text check (txn_30d_band in ('<10', '10-50', '50+')),
  upi_share_band              text check (upi_share_band in ('low', 'mid', 'high')),
  international_spend_90d     boolean not null default false
);

create table crm.leads (
  lead_id       uuid primary key default gen_random_uuid(),
  customer_id   text references core.customers on delete cascade,           -- null for a visitor who is not a customer yet
  product_slug  text not null,
  source        text not null check (source in ('website', 'netbanking', 'app', 'branch', 'rm', 'campaign')),
  status        text not null default 'new' check (status in ('new', 'contacted', 'converted', 'lost')),
  created_at    timestamptz not null default now()
);
create index leads_customer_idx on crm.leads (customer_id);

create table crm.campaign_responses (
  response_id    bigint generated always as identity primary key,
  customer_id    text not null references core.customers on delete cascade,
  campaign_code  text not null,                                               -- offer code from Sanity
  channel        text not null check (channel in ('website', 'netbanking', 'app', 'email', 'sms', 'branch')),
  response       text not null check (response in ('shown', 'clicked', 'applied', 'dismissed')),
  at             timestamptz not null default now()
);
create index campaign_responses_customer_idx on crm.campaign_responses (customer_id, at desc);

create table crm.complaints (
  complaint_id  text primary key check (complaint_id ~ '^DEMO-CMP-[0-9]{8}$'),
  customer_id   text not null references core.customers on delete cascade,
  category      text not null check (category in ('atm', 'card', 'netbanking', 'upi', 'loan', 'charges', 'staff', 'other')),
  status        text not null default 'open' check (status in ('open', 'escalated', 'resolved')),
  created_at    timestamptz not null default now(),
  resolved_at   timestamptz
);
create index complaints_customer_idx on crm.complaints (customer_id);

-- ── The attribute contract ──────────────────────────────────────────────

create or replace function crm.score_band(score numeric) returns text
language sql immutable as $$
  select case when score is null then null when score >= 0.66 then 'high' when score >= 0.33 then 'medium' else 'low' end
$$;

-- Bands and yes/no flags only, and only for customers who said yes to personalisation. No row means
-- the token carries nothing but consent_personalisation = false. customer_id is the join key for the
-- identity module and never goes into the token. Kept out on purpose: names, identity numbers,
-- addresses, exact amounts and dates, gender, marital status, KYC risk, PEP, bureau band (credit
-- information), and persona (a demo artefact).
create view channel.personalisation_profile with (security_invoker = true) as
with acc as (
  select customer_id,
         bool_or(kind in ('savings', 'salary', 'nre', 'nro') and status = 'active') as has_savings,
         bool_or(kind = 'salary' and status = 'active') as has_salary_account,
         bool_or(kind = 'fd' and status = 'active') as has_fd,
         bool_or(kind = 'fd' and status = 'active' and maturity_on between current_date and current_date + 30) as fd_maturing_30d,
         bool_or(kind = 'rd' and status = 'active') as has_rd,
         coalesce(sum(balance_paise) filter (where kind in ('savings', 'salary', 'current', 'nre', 'nro') and status <> 'closed'), 0) as liquid_paise,
         count(*) filter (where status <> 'closed') as n
  from core.accounts group by customer_id
), crd as (
  select customer_id,
         bool_or(kind = 'credit' and status = 'active') as has_credit_card,
         max(outstanding_paise * 100.0 / limit_paise) filter (where kind = 'credit' and status = 'active') as util_pct,
         count(*) filter (where status in ('active', 'blocked_temp')) as n
  from core.cards group by customer_id
), ln as (
  select customer_id,
         bool_or(kind = 'home' and status <> 'closed') as has_home_loan,
         bool_or(kind = 'personal' and status <> 'closed') as has_personal_loan,
         bool_or(kind in ('car', 'two_wheeler') and status <> 'closed') as has_vehicle_loan,
         bool_or(status <> 'closed' and (dpd > 0 or asset_class <> 'standard')) as overdue,
         count(*) filter (where status <> 'closed') as n
  from core.loans group by customer_id
), hold as (
  select customer_id,
         bool_or(kind = 'sip' and status = 'active') as has_sip,
         bool_or(kind like 'insurance%' and status = 'active') as has_insurance,
         count(*) filter (where status = 'active') as n
  from core.holdings group by customer_id
), pay as (
  select customer_id, count(*) filter (where status = 'active') as autopay_count
  from core.mandates group by customer_id
)
select
  c.customer_id,
  case
    when age(c.date_of_birth) < interval '25 years' then '18-24'
    when age(c.date_of_birth) < interval '35 years' then '25-34'
    when age(c.date_of_birth) < interval '45 years' then '35-44'
    when age(c.date_of_birth) < interval '60 years' then '45-59'
    else '60+'
  end as age_band,
  c.occupation,
  c.income_band,
  c.residential_status,
  c.segment,
  c.value_segment,
  c.city_tier,
  coalesce(pref.language, c.language) as language,
  case
    when age(c.joined_on) < interval '6 months' then 'new'
    when age(c.joined_on) < interval '3 years' then '6m-3y'
    else '3y+'
  end as tenure_band,
  coalesce(acc.has_savings, false) as has_savings,
  coalesce(acc.has_salary_account, false) as has_salary_account,
  coalesce(acc.has_fd, false) as has_fd,
  coalesce(acc.fd_maturing_30d, false) as fd_maturing_30d,
  coalesce(acc.has_rd, false) as has_rd,
  case
    when coalesce(acc.liquid_paise, 0) < 1000000 then '<10k'
    when acc.liquid_paise < 10000000 then '10k-1L'
    when acc.liquid_paise < 100000000 then '1L-10L'
    else '10L+'
  end as balance_band,
  coalesce(crd.has_credit_card, false) as has_credit_card,
  case
    when crd.util_pct is null then null
    when crd.util_pct < 30 then '<30'
    when crd.util_pct <= 70 then '30-70'
    else '70+'
  end as card_util_band,
  coalesce(ln.has_home_loan, false) as has_home_loan,
  coalesce(ln.has_personal_loan, false) as has_personal_loan,
  coalesce(ln.has_vehicle_loan, false) as has_vehicle_loan,
  coalesce(ln.overdue, false) as suppress_credit_offers,   -- used only to hide loan and card offers
  coalesce(hold.has_sip, false) as has_sip,
  coalesce(hold.has_insurance, false) as has_insurance,
  (coalesce(acc.n, 0) + coalesce(crd.n, 0) + coalesce(ln.n, 0) + coalesce(hold.n, 0))::int as product_count,
  coalesce(pay.autopay_count, 0)::int as autopay_count,
  exists (select from core.vpas v where v.customer_id = c.customer_id and v.status = 'active') as upi_active,
  coalesce(en.netbanking_enrolled, false) as netbanking_user,
  coalesce(en.app_registered, false) as app_user,
  case
    when au.last_login_at is null then 'never'
    when au.last_login_at > now() - interval '1 day' then 'today'
    when au.last_login_at > now() - interval '7 days' then 'this_week'
    when au.last_login_at > now() - interval '30 days' then 'this_month'
    else '30d+'
  end as last_login_band,
  crm.score_band(ins.propensity_home_loan) as propensity_home_loan,
  crm.score_band(ins.propensity_personal_loan) as propensity_personal_loan,
  crm.score_band(ins.propensity_credit_card) as propensity_credit_card,
  crm.score_band(ins.propensity_fd) as propensity_fd,
  crm.score_band(ins.propensity_insurance) as propensity_insurance,
  crm.score_band(ins.propensity_investment) as propensity_investment,
  ins.churn_risk,
  ins.value_band,
  ins.next_best_offer,
  ins.salary_credit_day,
  ins.top_spend_category,
  ins.txn_30d_band,
  ins.upi_share_band,
  coalesce(ins.international_spend_90d, false) as international_spend_90d,
  coalesce(mk.granted, false) as consent_marketing
from core.customers c
join channel.consents pz on pz.customer_id = c.customer_id and pz.purpose = 'personalisation' and pz.granted
left join channel.consents mk on mk.customer_id = c.customer_id and mk.purpose = 'marketing'
left join channel.preferences pref on pref.customer_id = c.customer_id
left join channel.enrolments en on en.customer_id = c.customer_id
left join identity.customer_auth au on au.customer_id = c.customer_id
left join crm.customer_insights ins on ins.customer_id = c.customer_id
left join acc on acc.customer_id = c.customer_id
left join crd on crd.customer_id = c.customer_id
left join ln on ln.customer_id = c.customer_id
left join hold on hold.customer_id = c.customer_id
left join pay on pay.customer_id = c.customer_id;

comment on view channel.personalisation_profile is
  'The attribute contract: what the identity module may put in the personalisation context token. See docs/ATTRIBUTE_CONTRACT.md.';

-- ── Access: backend only, as in 0001 ────────────────────────────────────

do $$
declare
  t record;
begin
  for t in select schemaname, tablename from pg_tables where schemaname in ('identity', 'core', 'channel', 'crm') loop
    execute format('alter table %I.%I enable row level security', t.schemaname, t.tablename);
  end loop;
end $$;

revoke all on schema crm from public, anon, authenticated;
revoke all on all tables in schema identity, core, channel, crm from public, anon, authenticated;
revoke all on all functions in schema core, crm from public, anon, authenticated;

grant usage on schema crm to service_role;
grant all on all tables in schema identity, core, channel, crm to service_role;
grant all on all sequences in schema identity, core, channel, crm to service_role;
grant execute on all functions in schema core, crm to service_role;
