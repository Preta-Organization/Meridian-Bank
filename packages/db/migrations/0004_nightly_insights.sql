-- Meridian Demo Bank: the nightly analytics batch.
--
-- A real bank recomputes customer insights overnight in its data warehouse and loads them into the
-- CRM, where personalisation and offers read them the next day. Here that batch is one SQL function,
-- crm.compute_insights(), which fills crm.customer_insights for every customer (or one), and
-- crm.batch_runs keeps a log of each run.
--
-- Scheduled with pg_cron at 02:00 IST (20:30 UTC) where pg_cron exists (Supabase). Elsewhere, run
-- `select crm.compute_insights();` by hand (`npm run insights -w @meridian/db`).
--
-- The propensity scores are simple, readable rules ("model" demo-rules-1), not machine learning.

create table crm.batch_runs (
  run_id       bigint generated always as identity primary key,
  job          text not null,
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  rows_written integer,
  status       text not null default 'running' check (status in ('running', 'ok', 'failed')),
  error        text
);
create index batch_runs_job_idx on crm.batch_runs (job, started_at desc);

create or replace function crm.compute_insights(p_customer text default null) returns integer
language plpgsql as $$
declare
  v_run bigint;
  v_rows integer;
begin
  insert into crm.batch_runs (job) values ('compute_insights') returning run_id into v_run;

  with
  cust as (
    select c.customer_id, c.date_of_birth, c.marital_status, c.occupation, c.income_band,
           extract(year from age(c.date_of_birth))::int as age,
           array_position(array['<3L','3-5L','5-10L','10-25L','25-50L','50L-1Cr','1Cr+'], c.income_band) as income_rank
    from core.customers c
    where p_customer is null or c.customer_id = p_customer
  ),
  -- Every ledger line on the customer's own accounts in the last 90 days.
  lines as (
    select h.customer_id, l.direction, l.amount_paise, l.posted_at, t.kind, t.channel, t.category, a.kind as account_kind
    from core.ledger_entries l
    join core.transactions t using (txn_id)
    join core.accounts a on a.account_no = l.account_no
    join core.account_holders h on h.account_no = a.account_no and h.role = 'primary'
    join cust on cust.customer_id = h.customer_id
    where l.posted_at > now() - interval '90 days' and t.status = 'posted'
  ),
  activity as (
    select customer_id,
           count(*) filter (where posted_at > now() - interval '30 days') as lines_30d,
           count(*) filter (where direction = 'D') as debits,
           count(*) filter (where direction = 'D' and channel = 'upi') as upi_debits,
           bool_or(direction = 'D' and kind = 'card_spend' and category = 'travel') as travel_card_spend
    from lines group by customer_id
  ),
  spend as (
    select distinct on (customer_id) customer_id, category
    from lines where direction = 'D' and category is not null
    group by customer_id, category
    order by customer_id, sum(amount_paise) desc
  ),
  -- Salary: large credits (₹10,000 or more) landing on the same day of the month in two or more months.
  salary as (
    select distinct on (customer_id) customer_id, extract(day from posted_at)::smallint as day
    from lines where direction = 'C' and amount_paise >= 1000000 and kind in ('deposit', 'transfer')
    group by customer_id, extract(day from posted_at)
    having count(distinct date_trunc('month', posted_at)) >= 2
    order by customer_id, count(*) desc
  ),
  money as (
    select h.customer_id,
           coalesce(sum(a.balance_paise) filter (where a.kind in ('savings', 'salary', 'current', 'nre', 'nro')), 0) as liquid,
           coalesce(sum(a.balance_paise) filter (where a.kind in ('fd', 'rd')), 0) as deposits,
           bool_or(a.kind = 'salary') as salary_account,
           bool_or(a.kind = 'fd' and a.status = 'active') as has_fd
    from core.account_holders h join core.accounts a on a.account_no = h.account_no
    join cust on cust.customer_id = h.customer_id
    where h.role = 'primary' and a.status <> 'closed'
    group by h.customer_id
  ),
  products as (
    select cust.customer_id,
           exists (select from core.cards k where k.customer_id = cust.customer_id and k.kind = 'credit' and k.status = 'active') as has_cc,
           (select max(k.outstanding_paise * 100.0 / k.limit_paise) from core.cards k
             where k.customer_id = cust.customer_id and k.kind = 'credit' and k.status = 'active') as util,
           exists (select from core.loans n where n.customer_id = cust.customer_id and n.kind = 'home' and n.status <> 'closed') as has_home,
           exists (select from core.loans n where n.customer_id = cust.customer_id and n.status <> 'closed' and (n.dpd > 0 or n.asset_class <> 'standard')) as overdue,
           (select max(n.bureau_band_at_sanction) from core.loans n where n.customer_id = cust.customer_id) as bureau,
           exists (select from core.holdings g where g.customer_id = cust.customer_id and g.kind = 'sip' and g.status = 'active') as has_sip,
           exists (select from core.holdings g where g.customer_id = cust.customer_id and g.kind like 'insurance%' and g.status = 'active') as has_ins,
           (select a.last_login_at from identity.customer_auth a where a.customer_id = cust.customer_id) as last_login
    from cust
  ),
  scored as (
    select c.customer_id,
      -- Propensities, 0 to 1. Each line is one plain reason.
      least(0.95, case when p.has_home then 0.02 else
        0.05 + case when c.age between 25 and 44 then 0.35 else 0 end
             + case when c.income_rank >= 4 then 0.25 else 0 end
             + case when c.marital_status = 'married' then 0.15 else 0 end
             + case when m.salary_account or c.occupation like 'salaried%' then 0.10 else 0 end end) as p_home,
      least(0.95, case when p.overdue then 0.02 else
        0.10 + case when p.util > 70 then 0.20 else 0 end
             + case when c.age between 25 and 44 then 0.15 else 0 end
             + case when coalesce(m.liquid, 0) < 1000000 then 0.10 else 0 end end) as p_personal,
      least(0.95, case when p.has_cc then 0.02 else
        0.10 + case when c.income_rank >= 3 and c.age >= 21 then 0.40 else 0 end
             + case when coalesce(a.upi_debits, 0) >= 10 then 0.15 else 0 end end) as p_card,
      least(0.95, 0.10 + case when coalesce(m.liquid, 0) >= 10000000 then 0.40 else 0 end
                       + case when c.age >= 60 then 0.20 else 0 end
                       + case when m.has_fd then 0.10 else 0 end) as p_fd,
      least(0.95, case when p.has_ins then 0.05 else
        0.10 + case when c.marital_status = 'married' then 0.30 else 0 end
             + case when c.age between 30 and 50 then 0.20 else 0 end end) as p_ins,
      least(0.95, case when p.has_sip then 0.10 else
        0.10 + case when coalesce(m.liquid, 0) >= 10000000 then 0.30 else 0 end
             + case when c.age between 25 and 44 and c.occupation like 'salaried%' then 0.20 else 0 end end) as p_invest,
      case
        when p.last_login < now() - interval '60 days' then 'high'
        when p.last_login < now() - interval '30 days' or coalesce(a.lines_30d, 0) = 0 then 'medium'
        else 'low'
      end as churn,
      case
        when coalesce(m.liquid, 0) + coalesce(m.deposits, 0) >= 100000000 then 'top'
        when coalesce(m.liquid, 0) + coalesce(m.deposits, 0) >= 10000000 then 'high'
        when coalesce(m.liquid, 0) + coalesce(m.deposits, 0) >= 1000000 then 'mid'
        else 'low'
      end as value_band,
      coalesce(p.bureau, 'ntc') as bureau,
      s.day as salary_day,
      sp.category as top_spend,
      case when coalesce(a.lines_30d, 0) < 10 then '<10' when a.lines_30d <= 50 then '10-50' else '50+' end as txn_band,
      case when coalesce(a.debits, 0) = 0 then null
           when a.upi_debits * 100 / a.debits < 20 then 'low'
           when a.upi_debits * 100 / a.debits < 60 then 'mid' else 'high' end as upi_band,
      coalesce(a.travel_card_spend, false) as intl
    from cust c
    join products p using (customer_id)
    left join money m using (customer_id)
    left join activity a using (customer_id)
    left join salary s using (customer_id)
    left join spend sp using (customer_id)
  )
  insert into crm.customer_insights as ci (
    customer_id, computed_on, model_version,
    propensity_home_loan, propensity_personal_loan, propensity_credit_card, propensity_fd, propensity_insurance, propensity_investment,
    churn_risk, value_band, bureau_band, next_best_offer,
    salary_credit_day, top_spend_category, txn_30d_band, upi_share_band, international_spend_90d)
  select customer_id, current_date, 'demo-rules-1',
         round(p_home, 3), round(p_personal, 3), round(p_card, 3), round(p_fd, 3), round(p_ins, 3), round(p_invest, 3),
         churn, value_band, bureau, null,
         salary_day, top_spend, txn_band, upi_band, intl
  from scored
  on conflict (customer_id) do update set
    computed_on = excluded.computed_on, model_version = excluded.model_version,
    propensity_home_loan = excluded.propensity_home_loan, propensity_personal_loan = excluded.propensity_personal_loan,
    propensity_credit_card = excluded.propensity_credit_card, propensity_fd = excluded.propensity_fd,
    propensity_insurance = excluded.propensity_insurance, propensity_investment = excluded.propensity_investment,
    churn_risk = excluded.churn_risk, value_band = excluded.value_band, bureau_band = excluded.bureau_band,
    salary_credit_day = excluded.salary_credit_day, top_spend_category = excluded.top_spend_category,
    txn_30d_band = excluded.txn_30d_band, upi_share_band = excluded.upi_share_band,
    international_spend_90d = excluded.international_spend_90d;

  get diagnostics v_rows = row_count;
  update crm.batch_runs set finished_at = now(), rows_written = v_rows, status = 'ok' where run_id = v_run;
  return v_rows;
end $$;

comment on function crm.compute_insights(text) is
  'Nightly batch: recompute crm.customer_insights for every customer, or one. Logged in crm.batch_runs.';

-- ── Schedule (Supabase has pg_cron; plain Postgres may not) ─────────────

do $$
begin
  if exists (select from pg_available_extensions where name = 'pg_cron') then
    begin
      create extension if not exists pg_cron;
      perform cron.schedule('meridian-nightly-insights', '30 20 * * *', 'select crm.compute_insights()');
      raise notice 'scheduled meridian-nightly-insights at 20:30 UTC (02:00 IST)';
    exception when others then
      raise notice 'pg_cron could not be set up (%): run crm.compute_insights() by hand or enable pg_cron', sqlerrm;
    end;
  else
    raise notice 'pg_cron not available here: run crm.compute_insights() by hand';
  end if;
end $$;

-- ── Access: backend only ────────────────────────────────────────────────

alter table crm.batch_runs enable row level security;
revoke all on crm.batch_runs from public, anon, authenticated;
revoke all on function crm.compute_insights(text) from public, anon, authenticated;
grant all on crm.batch_runs to service_role;
grant execute on function crm.compute_insights(text) to service_role;
