-- Katha daily reminders. Run once: SQL Editor → New query → paste → Run. Safe to run again.
-- Deploy the "remind" function (supabase/functions/remind) with "Verify JWT" turned off.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- One row per device that asked for reminders.
create table if not exists public.push_subscriptions (
  user_id     uuid not null references auth.users (id) on delete cascade,
  endpoint    text not null check (char_length(endpoint) <= 1000 and endpoint ~
    '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'),
  p256dh      text not null check (char_length(p256dh) between 80 and 100),
  auth        text not null check (char_length(auth) between 20 and 30),
  tz          text not null check (char_length(tz) <= 64),
  remind_hour smallint not null default 19 check (remind_hour between 0 and 23),
  last_sent   date, -- in the device's own time zone
  updated_at  timestamptz not null default now(),
  primary key (user_id, endpoint)
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "reminders: own rows" on public.push_subscriptions;
create policy "reminders: own rows" on public.push_subscriptions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.push_subscriptions from anon;
grant select, insert, update, delete on public.push_subscriptions to authenticated, service_role;

-- Keys only the function can read: row-level security is on and there is no policy.
create table if not exists public.app_secrets (name text primary key, value text not null);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from public, anon, authenticated;
grant select, insert on public.app_secrets to service_role;
insert into public.app_secrets (name, value)
  values ('cron', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
  on conflict (name) do nothing;

-- Devices whose reminder hour has come and whose owner hasn't practiced today. Marks each as sent, so one a day at most.
create or replace function public.take_due_reminders()
returns table (user_id uuid, endpoint text, p256dh text, auth text, course text, streak integer)
language sql volatile security definer set search_path = '' as $$
  with here as (
    select s.user_id, s.endpoint, (now() at time zone z.name) as t
    from public.push_subscriptions s
    join pg_catalog.pg_timezone_names z on z.name = s.tz
    where extract(hour from now() at time zone z.name) = s.remind_hour
      and s.last_sent is distinct from (now() at time zone z.name)::date
  ),
  days as (
    select h.user_id, h.endpoint, h.t::date as day, p.data #>> '{profile,course}' as course,
      exists (select 1 from jsonb_each(case when jsonb_typeof(p.data -> 'log') = 'object' then p.data -> 'log' else '{}' end) d
        where case when jsonb_typeof(d.value -> (h.t::date)::text -> 'xp') = 'number'
          then (d.value -> (h.t::date)::text ->> 'xp')::numeric > 0 else false end) as today,
      exists (select 1 from jsonb_each(case when jsonb_typeof(p.data -> 'log') = 'object' then p.data -> 'log' else '{}' end) d
        where case when jsonb_typeof(d.value -> (h.t::date - 1)::text -> 'xp') = 'number'
          then (d.value -> (h.t::date - 1)::text ->> 'xp')::numeric > 0 else false end) as yesterday
    from here h left join public.progress p on p.user_id = h.user_id
  )
  update public.push_subscriptions s set last_sent = d.day
  from days d left join public.profiles f on f.id = d.user_id
  where s.user_id = d.user_id and s.endpoint = d.endpoint and not d.today
  returning s.user_id, s.endpoint, s.p256dh, s.auth, d.course, case when d.yesterday then coalesce(f.streak, 0) else 0 end;
$$;
revoke all on function public.take_due_reminders() from public, anon, authenticated;
grant execute on function public.take_due_reminders() to service_role;

-- Every 15 minutes, because some time zones sit on the half or quarter hour.
select cron.schedule('katha-reminders', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://tfnvhmuqqhukqgvylwti.supabase.co/functions/v1/remind',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select value from public.app_secrets where name = 'cron')),
    body := '{"action":"run"}'::jsonb)
$$);
