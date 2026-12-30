-- OPT2 (2026-12-31). PROPOSED, NOT RUN: waits for the owner's "apply it" (decision OPT2-3). Rollback: 20261231_opt2_wallet_ops-rollback.sql.
-- Proof on a throwaway local Postgres, never the live project: bash supabase/proposed/opt2-wallet-check/check_local.sh
--
-- What: a wallet change with a number of its own. Today a save carries the whole wallet, so of two devices that both won without a connection only one can be right:
-- the game keeps the server's numbers and the other gain is lost (never paid twice). With this, a device sends "+40 Leaves, change no. X"; the server adds it to
-- whatever the wallet holds and remembers X. Sent again (a lost answer, a closed tab), X changes nothing. So each gain and each price counts exactly once.
--
-- Safety
--   * wallet_change_v1 runs as the caller (security invoker): the row rules of player_currencies and its guards (2,000 Leaves a write, the hourly budgets) stay as they
--     are; a change they refuse is not remembered and can be sent again.
--   * only the caller's own wallet and own numbers; anon cannot call it. search_path is fixed.
--   * wallet_epoch: a full reset raises it, and a change made before the reset no longer counts. The reset stays a reset.
--   * a price bigger than the wallet stops at 0 (two devices spent the same Leaves).
-- Adds one table and one column (default 0, 4 rows today). No number of any player changes, so there is no backup table.
-- The game works before and after: while the function is missing it saves the whole wallet as now.

alter table public.player_currencies add column if not exists wallet_epoch integer not null default 0;

create table if not exists public.wallet_ops (
  profile_id uuid not null references auth.users(id) on delete cascade,
  op uuid not null,
  at timestamptz not null default now(),
  primary key (profile_id, op)
);
alter table public.wallet_ops enable row level security;
revoke all on public.wallet_ops from public, anon, authenticated;
grant select, insert, delete on public.wallet_ops to authenticated;   -- a new table reaches the game only with its own grant (Supabase, since 2026-10-30)
grant all on public.wallet_ops to service_role;
drop policy if exists "own wallet ops" on public.wallet_ops;
create policy "own wallet ops" on public.wallet_ops for select to authenticated using (profile_id = (select auth.uid()));
drop policy if exists "own wallet ops insert" on public.wallet_ops;
create policy "own wallet ops insert" on public.wallet_ops for insert to authenticated with check (profile_id = (select auth.uid()));
drop policy if exists "own old wallet ops go" on public.wallet_ops;
create policy "own old wallet ops go" on public.wallet_ops for delete to authenticated using (profile_id = (select auth.uid()) and at < now() - interval '90 days');

-- p_op: the change's own number, made once on the device. p_delta: {gold, gems, dust, metal, raid_points, blossoms: whole numbers, raid_shards: {raid: number}}.
-- p_epoch: the wallet_epoch the device knew when the change was made. Answers the wallet as it is now, with counted: true / false.
create or replace function public.wallet_change_v1(p_op uuid, p_delta jsonb, p_epoch integer default 0)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  d jsonb := case when jsonb_typeof(p_delta) = 'object' then p_delta else '{}'::jsonb end;
  w public.player_currencies%rowtype;
  n integer := 0;
begin
  if uid is null then raise exception 'sign in required'; end if;
  if p_op is null then raise exception 'a change needs its number'; end if;
  select * into w from public.player_currencies where profile_id = uid for update;   -- one change at a time
  if not found then raise exception 'no wallet yet'; end if;
  if w.wallet_epoch = p_epoch then
    insert into public.wallet_ops (profile_id, op) values (uid, p_op) on conflict do nothing;
    get diagnostics n = row_count;
  end if;
  if n = 1 then
    update public.player_currencies c set
        gold = greatest(0, c.gold + coalesce((d ->> 'gold')::int, 0)),
        gems = greatest(0, c.gems + coalesce((d ->> 'gems')::int, 0)),
        dust = greatest(0, c.dust + coalesce((d ->> 'dust')::int, 0)),
        metal = greatest(0, c.metal + coalesce((d ->> 'metal')::int, 0)),
        raid_points = greatest(0, c.raid_points + coalesce((d ->> 'raid_points')::int, 0)),
        blossoms = greatest(0, c.blossoms + coalesce((d ->> 'blossoms')::int, 0)),
        raid_shards = c.raid_shards || coalesce((select jsonb_object_agg(s.key, greatest(0, coalesce((c.raid_shards ->> s.key)::int, 0) + (s.value #>> '{}')::int))
                                                   from jsonb_each(case when jsonb_typeof(d -> 'raid_shards') = 'object' then d -> 'raid_shards' else '{}'::jsonb end) s), '{}'::jsonb),
        updated_at = clock_timestamp()
      where c.profile_id = uid
      returning * into w;
    delete from public.wallet_ops o where o.profile_id = uid and o.at < now() - interval '90 days';
  end if;
  return to_jsonb(w) || jsonb_build_object('counted', n = 1);
end $$;
revoke all on function public.wallet_change_v1(uuid, jsonb, integer) from public, anon;
grant execute on function public.wallet_change_v1(uuid, jsonb, integer) to authenticated;
comment on function public.wallet_change_v1(uuid, jsonb, integer) is 'OPT2 2026-12-31: one wallet change, counted once by its own number, on the caller''s wallet; its guards apply';

-- Read back after applying (read-only):
--   select p.prosecdef, p.proconfig, p.proacl from pg_proc p where p.oid = 'public.wallet_change_v1(uuid, jsonb, integer)'::regprocedure;   -- false, {search_path=""}, authenticated
--   select relrowsecurity, relacl from pg_class where oid = 'public.wallet_ops'::regclass;                                                 -- true; authenticated: r, a, d
-- Then get_advisors (security): nothing new.
