-- Meridian Demo Bank: database structure only. No customer data.
--
-- Three schemas, owned by three parts of the backend (apps/core, NestJS):
--   identity  login, sessions, OTP          (identity module)
--   core      customers, accounts, ledger   (core module, the "core banking system")
--   channel   audit log, notifications      (gateway and channels)
--
-- Nothing here is reachable from the browser. Supabase's public API only exposes the `public`
-- schema, these schemas are not added to it, and the anon/authenticated roles get no rights.
-- Only the backend, using the service role, reads and writes.
--
-- Money is stored in paise as bigint (₹1 = 100 paise), never as a float.

-- The migrate script runs each file inside one transaction, so a failure leaves nothing behind.

-- Roles exist on Supabase already; created here only so the file also runs on plain Postgres.
do $$
begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;

create extension if not exists pgcrypto;   -- gen_random_uuid()

create schema if not exists identity;
create schema if not exists core;
create schema if not exists channel;

-- ── Shared ──────────────────────────────────────────────────────────────

create or replace function core.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ── core: the bank's record of customers and money ──────────────────────

create table core.customers (
  customer_id   text primary key check (customer_id ~ '^MD[0-9]{7}$'),
  full_name     text not null,
  email         text check (email is null or email like '%@example.com'),   -- demo rule: never a real address
  persona       text not null check (persona in (
                  'student', 'young_salaried', 'family_home_buyer', 'card_heavy', 'hni', 'senior_citizen',
                  'nri', 'small_business', 'new_to_bank', 'dormant', 'churn_risk', 'loan_seeker')),
  segment       text not null default 'personal' check (segment in ('personal', 'nri', 'business', 'corporate')),
  age_band      text not null check (age_band in ('18-24', '25-34', '35-44', '45-59', '60+')),
  city          text not null,
  city_tier     smallint not null check (city_tier between 1 and 3),
  state         text not null,
  language      text not null default 'en' check (language in ('en', 'hi')),
  kyc_status    text not null default 'verified' check (kyc_status in ('verified', 'pending', 'expired')),
  joined_on     date not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index customers_persona_idx on core.customers (persona);
create index customers_segment_city_idx on core.customers (segment, city);
create trigger customers_touch before update on core.customers for each row execute function core.touch_updated_at();

create table core.accounts (
  account_no      text primary key check (account_no ~ '^DEMO-[0-9]{10}$'),
  customer_id     text not null references core.customers on delete cascade,
  kind            text not null check (kind in ('savings', 'salary', 'current', 'fd', 'rd', 'nre', 'nro', 'fcnr')),
  product_slug    text,                                  -- Sanity product, e.g. advantage-savings
  status          text not null default 'active' check (status in ('active', 'dormant', 'frozen', 'closed')),
  currency        char(3) not null default 'INR',
  balance_paise   bigint not null default 0,
  interest_rate   numeric(5, 2),                         -- % a year, copied from the rate table at opening
  opened_on       date not null,
  maturity_on     date,                                  -- FD and RD only
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (kind in ('fd', 'rd', 'fcnr') or maturity_on is null),
  check (kind in ('current', 'fd', 'rd') or balance_paise >= 0)   -- no overdraft on savings-type accounts
);
create index accounts_customer_idx on core.accounts (customer_id);
create trigger accounts_touch before update on core.accounts for each row execute function core.touch_updated_at();

create table core.cards (
  card_id            uuid primary key default gen_random_uuid(),
  customer_id        text not null references core.customers on delete cascade,
  account_no         text references core.accounts,      -- debit cards draw on an account
  kind               text not null check (kind in ('credit', 'debit', 'prepaid')),
  product_slug       text,                               -- e.g. voyager, horizon
  network            text check (network in ('Visa', 'Mastercard', 'RuPay', 'Amex')),
  last4              char(4) not null check (last4 ~ '^[0-9]{4}$'),   -- full card numbers are never stored
  limit_paise        bigint check (limit_paise is null or limit_paise > 0),
  outstanding_paise  bigint not null default 0,
  status             text not null default 'active' check (status in ('active', 'blocked_temp', 'blocked', 'expired')),
  expires_on         date not null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (kind <> 'credit' or limit_paise is not null)
);
create index cards_customer_idx on core.cards (customer_id);
create trigger cards_touch before update on core.cards for each row execute function core.touch_updated_at();

create table core.loans (
  loan_id            text primary key check (loan_id ~ '^DEMO-LN-[0-9]{8}$'),
  customer_id        text not null references core.customers on delete cascade,
  kind               text not null check (kind in ('home', 'personal', 'car', 'two_wheeler', 'education', 'gold', 'lap', 'business')),
  principal_paise    bigint not null check (principal_paise > 0),
  outstanding_paise  bigint not null check (outstanding_paise >= 0),
  interest_rate      numeric(5, 2) not null,
  emi_paise          bigint not null check (emi_paise > 0),
  tenure_months      integer not null check (tenure_months > 0),
  start_on           date not null,
  status             text not null default 'active' check (status in ('active', 'closed', 'overdue')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index loans_customer_idx on core.loans (customer_id);
create trigger loans_touch before update on core.loans for each row execute function core.touch_updated_at();

-- Every movement of money is one transaction with two or more ledger entries whose debits equal
-- credits (double entry). A trigger checks the balance when the database transaction commits.
create table core.transactions (
  txn_id        uuid primary key default gen_random_uuid(),
  reference     text not null unique,                    -- shown to the customer, e.g. DEMO-TXN-...
  kind          text not null check (kind in ('transfer', 'bill_payment', 'card_spend', 'card_payment', 'emi', 'interest', 'fee', 'deposit', 'withdrawal')),
  channel       text not null check (channel in ('netbanking', 'app', 'branch', 'atm', 'upi', 'pos', 'system')),
  status        text not null default 'posted' check (status in ('pending', 'posted', 'reversed', 'failed')),
  narration     text,
  category      text,                                    -- spend category for insights: food, travel, ...
  created_at    timestamptz not null default now()
);
create index transactions_created_idx on core.transactions (created_at desc);

create table core.ledger_entries (
  entry_id             bigint generated always as identity primary key,
  txn_id               uuid not null references core.transactions on delete cascade,
  account_no           text not null references core.accounts,
  direction            char(1) not null check (direction in ('D', 'C')),   -- debit or credit
  amount_paise         bigint not null check (amount_paise > 0),
  balance_after_paise  bigint,
  posted_at            timestamptz not null default now()
);
create index ledger_account_time_idx on core.ledger_entries (account_no, posted_at desc);
create index ledger_txn_idx on core.ledger_entries (txn_id);

create or replace function core.check_txn_balanced() returns trigger
language plpgsql as $$
declare
  diff bigint;
begin
  select coalesce(sum(case direction when 'D' then amount_paise else -amount_paise end), 0)
    into diff from core.ledger_entries where txn_id = new.txn_id;
  if diff <> 0 then
    raise exception 'transaction % is not balanced: debits minus credits = % paise', new.txn_id, diff;
  end if;
  return null;
end $$;

create constraint trigger ledger_balanced
  after insert or update on core.ledger_entries
  deferrable initially deferred
  for each row execute function core.check_txn_balanced();

create table core.beneficiaries (
  beneficiary_id  uuid primary key default gen_random_uuid(),
  customer_id     text not null references core.customers on delete cascade,
  nickname        text not null,
  account_no      text not null check (account_no ~ '^DEMO-[0-9]{10}$'),
  ifsc            text not null check (ifsc ~ '^DEMO[0-9]{7}$'),
  cooling_until   timestamptz not null default now() + interval '30 minutes',   -- new payees wait before large transfers
  created_at      timestamptz not null default now(),
  unique (customer_id, account_no)
);

create table core.service_requests (
  request_id   text primary key check (request_id ~ '^DEMO-SR-[0-9]{8}$'),
  customer_id  text not null references core.customers on delete cascade,
  kind         text not null check (kind in ('cheque_book', 'card_block', 'card_replace', 'address_change', 'statement', 'other')),
  status       text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  created_at   timestamptz not null default now(),
  closed_at    timestamptz
);
create index service_requests_customer_idx on core.service_requests (customer_id);

-- ── identity: login and sessions ─────────────────────────────────────────

create table identity.customer_auth (
  customer_id      text primary key references core.customers on delete cascade,
  password_hash    text not null,                        -- Argon2id; the password itself is never stored or logged
  failed_count     smallint not null default 0,
  locked_until     timestamptz,                          -- set after 3 wrong passwords
  last_login_at    timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create trigger customer_auth_touch before update on identity.customer_auth for each row execute function core.touch_updated_at();

-- Refresh tokens: only a hash is stored. Each use issues a new token in the same family; reusing an
-- old one means it was stolen, and the whole family is revoked.
create table identity.sessions (
  session_id    uuid primary key default gen_random_uuid(),
  family_id     uuid not null,
  customer_id   text not null references core.customers on delete cascade,
  refresh_hash  text not null unique,
  user_agent    text,
  ip_hash       text,                                    -- hashed, never the raw IP
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null,
  rotated_at    timestamptz,
  revoked_at    timestamptz
);
create index sessions_customer_idx on identity.sessions (customer_id);
create index sessions_family_idx on identity.sessions (family_id);
create index sessions_expires_idx on identity.sessions (expires_at);

create table identity.otp_challenges (
  challenge_id  uuid primary key default gen_random_uuid(),
  customer_id   text not null references core.customers on delete cascade,
  purpose       text not null check (purpose in ('login', 'transfer', 'add_beneficiary')),
  attempts      smallint not null default 0 check (attempts <= 3),
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null,
  consumed_at   timestamptz
);
create index otp_customer_idx on identity.otp_challenges (customer_id, created_at desc);

-- ── channel: audit and customer messages ─────────────────────────────────

create table channel.audit_log (
  audit_id     bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  request_id   text,
  actor        text,                                     -- customer id, "system" or a service name
  action       text not null,                            -- login.success, login.failed, transfer.create, ...
  target       text,
  outcome      text not null check (outcome in ('ok', 'denied', 'error')),
  ip_hash      text,
  detail       jsonb not null default '{}'::jsonb        -- never passwords, OTPs or tokens
);
create index audit_at_idx on channel.audit_log (at desc);
create index audit_actor_idx on channel.audit_log (actor, at desc);

create table channel.notifications (
  notification_id  uuid primary key default gen_random_uuid(),
  customer_id      text not null references core.customers on delete cascade,
  kind             text not null check (kind in ('transaction', 'security', 'offer', 'service')),
  title            text not null,
  body             text,
  created_at       timestamptz not null default now(),
  read_at          timestamptz
);
create index notifications_customer_idx on channel.notifications (customer_id, created_at desc);

create table channel.preferences (
  customer_id       text primary key references core.customers on delete cascade,
  language          text not null default 'en' check (language in ('en', 'hi')),
  marketing_opt_in  boolean not null default false,
  updated_at        timestamptz not null default now()
);
create trigger preferences_touch before update on channel.preferences for each row execute function core.touch_updated_at();

-- ── Access: backend only ────────────────────────────────────────────────

do $$
declare
  t record;
begin
  for t in select schemaname, tablename from pg_tables where schemaname in ('identity', 'core', 'channel') loop
    execute format('alter table %I.%I enable row level security', t.schemaname, t.tablename);
  end loop;
end $$;

revoke all on schema identity, core, channel from public, anon, authenticated;
revoke all on all tables in schema identity, core, channel from public, anon, authenticated;
revoke all on all functions in schema core from public, anon, authenticated;

grant usage on schema identity, core, channel to service_role;
grant all on all tables in schema identity, core, channel to service_role;
grant all on all sequences in schema identity, core, channel to service_role;
grant execute on all functions in schema core to service_role;
