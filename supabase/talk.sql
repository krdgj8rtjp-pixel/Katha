-- Katha conversations. Run once: SQL Editor → New query → paste → Run. Safe to run again.
-- Counts use, so the "talk" function can stop at its daily and monthly limits.
create table if not exists public.talk_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null default current_date,
  turns   integer not null default 0,
  chars   integer not null default 0,
  primary key (user_id, day)
);
alter table public.talk_usage enable row level security; -- no policies: only the function reads or writes it
revoke all on public.talk_usage from public, anon, authenticated;

-- Adds this use if it fits under every limit. Returns 'ok', 'day' or 'month' (the limit that was reached).
create or replace function public.reserve_talk(uid uuid, add_turns integer, add_chars integer,
  day_turns integer, month_turns integer, month_chars integer)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare mine integer; all_turns bigint; all_chars bigint;
begin
  perform pg_advisory_xact_lock(4207311); -- one at a time, so two requests can't both take the last turn
  select coalesce(sum(u.turns), 0) into mine from public.talk_usage u where u.user_id = uid and u.day = current_date;
  select coalesce(sum(u.turns), 0), coalesce(sum(u.chars), 0) into all_turns, all_chars
    from public.talk_usage u where u.day >= date_trunc('month', current_date)::date;
  if add_turns > 0 and mine + add_turns > day_turns then return 'day'; end if;
  if (add_turns > 0 and all_turns + add_turns > month_turns) or (add_chars > 0 and all_chars + add_chars > month_chars) then return 'month'; end if;
  insert into public.talk_usage as t (user_id, day, turns, chars) values (uid, current_date, greatest(add_turns, 0), greatest(add_chars, 0))
    on conflict (user_id, day) do update set turns = t.turns + excluded.turns, chars = t.chars + excluded.chars;
  return 'ok';
end $$;
revoke all on function public.reserve_talk(uuid, integer, integer, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.reserve_talk(uuid, integer, integer, integer, integer, integer) to service_role;
