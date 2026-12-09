-- Meridian Demo Bank: online account opening and the bank's own ledger accounts.
--
-- 1. channel.onboarding_applications: a real bank's digital account opening keeps an application
--    record while the customer moves through the steps (mobile, details, KYC, consent, funding).
--    Abandoned applications stay, so drop-off can be measured. When submitted, the customer record
--    is created from it.
-- 2. core.gl_accounts: general ledger accounts of the bank itself (clearing, funding, fees). Money
--    that leaves for another bank or arrives from outside is booked against one of these, so every
--    transaction still has a debit and an equal credit.
--
-- Reference rows for the general ledger are inserted here. They are the bank's accounts, not
-- customer data.

-- ── 1. Account opening applications ─────────────────────────────────────

create table channel.onboarding_applications (
  application_id  uuid primary key default gen_random_uuid(),
  reference       text not null unique check (reference ~ '^DEMO-APP-[0-9]{8}$'),   -- shown to the applicant
  product_slug    text not null default 'advantage-savings',
  status          text not null default 'started' check (status in (
                    'started', 'mobile_verified', 'details_done', 'kyc_done', 'consent_done', 'submitted', 'expired')),
  mobile          text not null check (mobile ~ '^0[0-9]{9}$'),
  otp_attempts    smallint not null default 0 check (otp_attempts <= 3),
  details         jsonb not null default '{}'::jsonb,     -- name, date of birth, occupation, ...; never identity numbers
  kyc             jsonb not null default '{}'::jsonb,     -- chosen KYC method and the demo result
  consents        jsonb not null default '{}'::jsonb,
  initial_deposit_paise bigint not null default 0 check (initial_deposit_paise >= 0),
  customer_id     text references core.customers on delete set null,   -- set when submitted
  source          text not null default 'website' check (source in ('website', 'app', 'branch', 'partner')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  expires_at      timestamptz not null default now() + interval '7 days'
);
create index onboarding_status_idx on channel.onboarding_applications (status, created_at desc);
create trigger onboarding_touch before update on channel.onboarding_applications for each row execute function core.touch_updated_at();

-- ── 2. General ledger accounts ──────────────────────────────────────────

create table core.gl_accounts (
  gl_code      text primary key check (gl_code ~ '^GL-[A-Z_]+$'),
  name         text not null,
  kind         text not null check (kind in ('asset', 'liability', 'income', 'expense')),
  created_at   timestamptz not null default now()
);

insert into core.gl_accounts (gl_code, name, kind) values
  ('GL-NEFT_CLEARING', 'NEFT / IMPS clearing (money to and from other banks)', 'asset'),
  ('GL-UPI_CLEARING', 'UPI clearing', 'asset'),
  ('GL-CASH', 'Cash at branches and ATMs', 'asset'),
  ('GL-ONBOARDING_FUNDING', 'Initial deposits made while opening an account', 'asset'),
  ('GL-INTEREST_EXPENSE', 'Interest paid to customers', 'expense'),
  ('GL-FEE_INCOME', 'Fees and charges', 'income');

-- A ledger line is either against a customer account or against a general ledger account.
alter table core.ledger_entries
  alter column account_no drop not null,
  add column gl_code text references core.gl_accounts,
  add constraint ledger_one_side check ((account_no is null) <> (gl_code is null));
create index ledger_gl_idx on core.ledger_entries (gl_code, posted_at desc) where gl_code is not null;

-- Transactions carry who started them, so a statement can show "you" against the bank's own postings.
alter table core.transactions
  add column customer_id text references core.customers on delete set null;
create index transactions_customer_idx on core.transactions (customer_id, created_at desc);

-- ── Access: backend only, as before ─────────────────────────────────────

alter table channel.onboarding_applications enable row level security;
alter table core.gl_accounts enable row level security;

revoke all on channel.onboarding_applications, core.gl_accounts from public, anon, authenticated;
grant all on channel.onboarding_applications, core.gl_accounts to service_role;
