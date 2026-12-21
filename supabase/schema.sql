create table reports (
  id text primary key,
  lines jsonb not null,
  current_monthly numeric not null,
  optimised_monthly numeric not null,
  monthly_savings numeric not null,
  created_at timestamptz not null default now()
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  report_id text references reports(id) on delete set null,
  kind text not null check (kind in ('report', 'price_alert')),
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  created_at timestamptz not null default now()
);

create table ai_usage (
  day date primary key,
  calls integer not null default 0
);

create table rate_hits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);

-- No policies: the public (anon) key cannot read or write anything.
alter table reports enable row level security;
alter table leads enable row level security;
alter table ai_usage enable row level security;
alter table rate_hits enable row level security;

create or replace function take_ai_call(p_day date, p_cap integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  insert into ai_usage (day, calls) values (p_day, 1)
  on conflict (day) do update set calls = ai_usage.calls + 1
  where ai_usage.calls < p_cap
  returning calls into n;
  return n is not null;
end $$;

create or replace function hit_rate_limit(p_key text, p_window_start timestamptz, p_max integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if random() < 0.02 then
    delete from rate_hits where window_start < now() - interval '2 days';
  end if;
  insert into rate_hits (key, window_start, hits) values (p_key, p_window_start, 1)
  on conflict (key, window_start) do update set hits = rate_hits.hits + 1
  where rate_hits.hits < p_max
  returning hits into n;
  return n is not null;
end $$;

revoke all on function take_ai_call(date, integer) from public, anon, authenticated;
revoke all on function hit_rate_limit(text, timestamptz, integer) from public, anon, authenticated;
grant execute on function take_ai_call(date, integer) to service_role;
grant execute on function hit_rate_limit(text, timestamptz, integer) to service_role;