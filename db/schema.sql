-- Tizy Leads: PostgreSQL schema v0.1 (draft, not yet run against a database)
-- Rules encoded here (from the approved plan):
--  * Plans, caps and limits live in tables, never hard-coded.
--  * A subscription row is one 30-day period. Renewing creates a new row, so counts reset.
--  * A carrier counts once per subscription period (download_items primary key).
--  * Limits are enforced inside request_download(), on the server, in one transaction.

create type user_role   as enum ('client', 'admin');
create type sub_status  as enum ('active', 'expired', 'disabled');
create type pay_status  as enum ('pending', 'paid', 'failed', 'refunded');
create type work_status as enum ('new', 'in_review', 'accepted', 'rejected', 'done');

-- ---------- plans and people ----------
create table plans (
  id              bigint generated always as identity primary key,
  code            text unique not null,
  name            text not null,
  price_pkr       integer not null,
  monthly_cap     integer not null,      -- carriers downloadable per period
  daily_limit     integer not null,      -- carriers downloadable per day
  research_access boolean not null default false,
  duration_days   integer not null default 30,
  is_active       boolean not null default true
);
insert into plans (code, name, price_pkr, monthly_cap, daily_limit, research_access) values
  ('basic',    'Basic',    15000, 10000, 1500, false),
  ('standard', 'Standard', 30000, 25000, 3000, false),
  ('premium',  'Premium',  45000, 50000, 5000, true);

create table users (
  id            bigint generated always as identity primary key,
  email         text not null,
  name          text,
  company       text,
  phone         text,
  role          user_role not null default 'client',
  password_hash text,                    -- null until the customer sets a password
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);
create unique index users_email_uq on users (lower(email));

-- Manual payments for now: customer pays into your account and uploads a screenshot.
-- user_id is empty until you approve and the account is created.
create table payments (
  id             bigint generated always as identity primary key,
  user_id        bigint references users(id),
  plan_id        bigint not null references plans(id),
  payer_name     text not null,
  payer_email    text not null,          -- the email access will be given to
  payer_phone    text,
  amount_pkr     integer not null,
  method         text not null default 'manual',   -- 'gateway' later, behind an adapter
  txn_reference  text,                   -- bank / wallet transaction id, if the customer enters it
  proof_path     text,                   -- screenshot stored in file storage, not in this table
  status         pay_status not null default 'pending',
  reviewed_at    timestamptz,
  review_note    text,
  created_at     timestamptz not null default now()
);
create index payments_status_idx on payments (status, created_at);

create table subscriptions (
  id                     bigint generated always as identity primary key,
  user_id                bigint not null references users(id),
  plan_id                bigint not null references plans(id),
  payment_id             bigint references payments(id),
  status                 sub_status not null default 'active',
  starts_at              timestamptz not null default now(),
  ends_at                timestamptz not null,
  monthly_cap_override   integer,        -- admin can change a single client's limits
  daily_limit_override   integer,
  created_at             timestamptz not null default now()
);
create index subscriptions_user_idx on subscriptions (user_id, status);

-- ---------- carriers ----------
create table data_sources (
  id                 bigint generated always as identity primary key,
  name               text not null,
  url                text,
  terms_checked      boolean not null default false,
  commercial_use_ok  boolean,
  notes              text,
  created_at         timestamptz not null default now()
);

create table carriers (
  id                    bigint generated always as identity primary key,
  company_name          text not null,
  mc_number             text,
  dot_number            text,
  phone                 text,
  email                 text,
  website               text,
  state                 char(2),
  city                  text,
  zip                   text,
  physical_address      text,
  mailing_address       text,
  authority_status      text,
  dot_status            text,
  authority_type        text,
  mc_activated_on       date,
  registered_on         date,
  insurance_company     text,
  insurance_status      text,
  insurance_coverage_usd integer,
  filing_status         text,
  filing_date           date,
  insurance_expires_on  date,
  equipment_types       text[] not null default '{}',
  truck_count           integer,
  driver_count          integer,
  fleet_size            integer,
  source_id             bigint references data_sources(id),
  collected_on          date,
  last_updated_at       timestamptz not null default now(),
  last_verified_at      timestamptz,
  quality_status        text not null default 'unverified',
  duplicate_of          bigint references carriers(id),
  is_published          boolean not null default false,   -- only verified records are shown to clients
  created_at            timestamptz not null default now(),
  check (mc_number is not null or dot_number is not null)
);
-- duplicate detection: MC first, then DOT
create unique index carriers_mc_uq  on carriers (mc_number)  where mc_number  is not null and duplicate_of is null;
create unique index carriers_dot_uq on carriers (dot_number) where dot_number is not null and duplicate_of is null;
create index carriers_state_idx     on carriers (state);
create index carriers_equipment_idx on carriers using gin (equipment_types);
create index carriers_mc_date_idx   on carriers (mc_activated_on);
create index carriers_cover_idx     on carriers (insurance_coverage_usd);
create index carriers_auth_idx      on carriers (authority_status);

create view carriers_public as
  select c.*,
         (extract(year from age(now(), c.mc_activated_on)) * 12
          + extract(month from age(now(), c.mc_activated_on)))::int as mc_age_months
  from carriers c
  where c.is_published and c.duplicate_of is null;

-- ---------- research-based leads (Premium) ----------
create table research_categories (
  id            bigint generated always as identity primary key,
  slug          text unique not null,
  name          text not null,
  criteria_text text,
  data_ready    boolean not null default false,   -- goes live when its data exists
  is_visible    boolean not null default true
);
create table carrier_research (
  category_id bigint not null references research_categories(id) on delete cascade,
  carrier_id  bigint not null references carriers(id) on delete cascade,
  primary key (category_id, carrier_id)
);

-- ---------- client activity ----------
create table saved_leads (
  user_id    bigint not null references users(id) on delete cascade,
  carrier_id bigint not null references carriers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, carrier_id)
);
create table saved_searches (
  id         bigint generated always as identity primary key,
  user_id    bigint not null references users(id) on delete cascade,
  name       text not null,
  filters    jsonb not null,
  created_at timestamptz not null default now()
);
create table search_log (                        -- feeds "most used filters"
  id           bigint generated always as identity primary key,
  user_id      bigint references users(id),
  filters      jsonb not null,
  result_count integer,
  created_at   timestamptz not null default now()
);

-- ---------- downloads ----------
create table download_batches (
  id               bigint generated always as identity primary key,
  subscription_id  bigint not null references subscriptions(id),
  user_id          bigint not null references users(id),
  format           text not null check (format in ('csv', 'xlsx')),
  filters          jsonb not null default '{}',
  records_selected integer not null,
  records_counted  integer not null,
  created_at       timestamptz not null default now()
);
-- one row per carrier per subscription period: this is what makes repeats count once
create table download_items (
  subscription_id bigint not null references subscriptions(id),
  carrier_id      bigint not null references carriers(id),
  batch_id        bigint not null references download_batches(id),
  created_at      timestamptz not null default now(),
  primary key (subscription_id, carrier_id)
);

-- ---------- requests, uploads, credits ----------
create table consultation_requests (
  id            bigint generated always as identity primary key,
  name          text not null,
  company       text,
  email         text not null,
  phone         text,
  business_type text,
  message       text,
  status        text not null default 'new',    -- new, contacted, booked
  created_at    timestamptz not null default now()
);
create table lead_uploads (
  id               bigint generated always as identity primary key,
  user_id          bigint not null references users(id),
  filename         text not null,
  rows_total       integer,
  rows_new         integer,
  rows_duplicate   integer,
  rows_rejected    integer,
  status           work_status not null default 'in_review',
  credits_awarded  integer not null default 0,
  reviewed_at      timestamptz,
  created_at       timestamptz not null default now()
);
create table lead_upload_rows (
  id         bigint generated always as identity primary key,
  upload_id  bigint not null references lead_uploads(id) on delete cascade,
  raw        jsonb not null,
  mc_number  text,
  dot_number text,
  outcome    text                                -- new, duplicate, rejected
);
create table credits_ledger (                    -- points per lead and point value: still to be decided
  id            bigint generated always as identity primary key,
  user_id       bigint not null references users(id),
  delta         integer not null,
  reason        text not null,
  ref_upload_id bigint references lead_uploads(id),
  created_at    timestamptz not null default now()
);
create table suggestions (
  id         bigint generated always as identity primary key,
  user_id    bigint not null references users(id),
  kind       text,
  body       text not null,
  status     work_status not null default 'new',
  created_at timestamptz not null default now()
);
create table service_requests (
  id         bigint generated always as identity primary key,
  user_id    bigint not null references users(id),
  service    text not null,
  details    text,
  status     work_status not null default 'new',
  created_at timestamptz not null default now()
);

-- ---------- public demo and settings ----------
create table demo_carriers (
  carrier_id bigint primary key references carriers(id) on delete cascade,
  position   integer not null
);
create table settings (key text primary key, value jsonb not null);
insert into settings values ('demo_size', '300'), ('credit_points_per_lead', 'null'), ('credit_point_value_pkr', 'null');

-- ---------- download limits, enforced on the server ----------
-- Counts each carrier once per subscription period. Daily limit counts newly counted carriers
-- (assumption: re-downloading a carrier already counted this period is free).
create or replace function request_download(
  p_sub bigint, p_carriers bigint[], p_format text, p_filters jsonb default '{}'
) returns table (o_batch_id bigint, o_selected int, o_already int, o_counted int)
language plpgsql as $$
declare
  s subscriptions%rowtype;
  pl plans%rowtype;
  cap int; daily int; used_month int; used_today int; remaining int;
  selected int; new_ids bigint[]; b bigint;
begin
  select * into s from subscriptions where id = p_sub for update;   -- serialises concurrent downloads
  if not found then raise exception 'subscription not found'; end if;
  if s.status <> 'active' or now() < s.starts_at or now() >= s.ends_at then
    raise exception 'subscription is not active';
  end if;
  select * into pl from plans where id = s.plan_id;
  cap   := coalesce(s.monthly_cap_override, pl.monthly_cap);
  daily := coalesce(s.daily_limit_override, pl.daily_limit);

  select count(*) into used_month from download_items where subscription_id = p_sub;
  select count(*) into used_today from download_items
    where subscription_id = p_sub and created_at >= date_trunc('day', now());

  select count(*) into selected from carriers_public where id = any(p_carriers);
  select coalesce(array_agg(c.id), '{}'::bigint[]) into new_ids
    from carriers_public c
    where c.id = any(p_carriers)
      and not exists (select 1 from download_items d
                      where d.subscription_id = p_sub and d.carrier_id = c.id);

  remaining := least(cap - used_month, daily - used_today);
  if cardinality(new_ids) > greatest(remaining, 0) then
    raise exception 'limit reached: % new carriers can be downloaded now', greatest(remaining, 0);
  end if;

  insert into download_batches (subscription_id, user_id, format, filters, records_selected, records_counted)
    values (p_sub, s.user_id, p_format, p_filters, selected, cardinality(new_ids))
    returning id into b;
  insert into download_items (subscription_id, carrier_id, batch_id)
    select p_sub, x, b from unnest(new_ids) as x;

  return query select b, selected, selected - cardinality(new_ids), cardinality(new_ids);
end $$;

-- run every few minutes from a scheduler
create or replace function expire_subscriptions() returns int
language plpgsql as $$
declare n int;
begin
  update subscriptions set status = 'expired' where status = 'active' and ends_at <= now();
  get diagnostics n = row_count;
  return n;
end $$;

-- one-time links for setting a password (sent by you after approving a payment)
create table password_tokens (
  token_hash text primary key,           -- store only a hash of the token
  user_id    bigint not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  used_at    timestamptz
);
