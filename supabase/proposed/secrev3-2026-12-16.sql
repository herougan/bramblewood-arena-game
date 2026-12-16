-- PROPOSED, NOT APPLIED (package SECREV3, 2026-12-16: the economy and ranked mediums of the security review, docs/design/secrev2-2026-12-16.md M3).
-- Apply only after the owner's "apply it" (decision SECREV3-1; he may name sections). Record: secrev3-2026-12-16.md beside this file.
-- Rollback: secrev3-2026-12-16-rollback.sql beside this file (the live definitions of 2026-12-16; it hands escrowed copies back first).
--
-- Live state read 2026-12-16 (read-only: pg_proc bodies / ACLs / proconfig, pg_trigger, pg_constraint, pg_policies, pg_publication_tables,
-- row counts and maxima). market_listings 0 rows, live_matches 0, every player_currencies.raid_shards {}, gain_budgets empty.
-- No player row is changed by applying this file (functions, one column, one CHECK, one policy), so no backup table is needed; from then on
-- the functions move one card copy per listing between player_card_unlocks.copies lists (that is the escrow), under the same RLS.
-- Proof on a throwaway local Postgres 16 (never the live project): bash supabase/proposed/secrev3-2026-12-16-check/check_local.sh
-- The client (arena_app.js, package SECREV3) works before and after: it feature-detects create_listing_v3, the escrow column in the answers,
-- and dispute_live_match (rpcMissing -> the old calls).
--
-- Sections: E1 market escrow, E2 raid shards hourly budget (+ E2b the same upsert fix for blossoms), E3 ranked dispute. Each is idempotent.

-- =====================================================================================================================================
-- E1. One card copy backs one listing (medium).
--   Evidence: create_listing_v2 only checks that a player_card_unlocks row exists; the copy stays in the collection (the client removes it
--   locally), so one owned copy could back 20 listings and every sale paid the seller. Listings never expire (status active/sold/cancelled).
--   Change: create_listing_v3 takes the named copy (the client's pick, by uid) out of the seller's SYNC2 copies list into
--   market_listings.escrow; cancel, a 14-day expiry and a sale put it in the seller's / buyer's list under a NEW uid (a copy no device has
--   seen, so the SYNC2 three-way merge adds it exactly once on every device; the list keeps its v:1 mark so other devices drop the taken copy).
--   The seller's last copy never goes, nor the account's single best copy (the row's `level` would lift another copy to it on the next pull).
--   A listing made before this file (escrow null) behaves as before: no expiry, nothing moves on the server.
alter table public.market_listings add column if not exists escrow jsonb;
alter table public.market_listings drop constraint if exists market_listings_escrow_ok;
alter table public.market_listings add constraint market_listings_escrow_ok
  check (escrow is null or (jsonb_typeof(escrow) = 'object' and public.card_copies_ok(jsonb_build_array(escrow))));
alter table public.market_listings drop constraint if exists market_listings_status_check;
alter table public.market_listings add constraint market_listings_status_check check (status in ('active', 'sold', 'cancelled', 'expired'));
-- an escrow listing past 14 days is no longer offered to others (its seller's next market visit marks it expired and takes the copy back)
alter policy "active listings are public; own listings visible" on public.market_listings
  using ((status = 'active' and (escrow is null or created_at > now() - interval '14 days'))
         or seller_id = (select auth.uid()) or buyer_id = (select auth.uid()));

-- Puts a copy into an account's list for a card under a new uid; returns the copy as stored. Server-only (the escrow functions call it).
-- A row without a list (copies null: an older build's row) is left alone: the owner's client adds the returned copy and sends its list.
create or replace function public.market_copy_put(p_owner uuid, p_card text, p_copy jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  c jsonb := (p_copy - 'v') || jsonb_build_object('u', 'm' || substr(md5(gen_random_uuid()::text), 1, 15));
  r public.player_card_unlocks;
begin
  select * into r from public.player_card_unlocks where profile_id = p_owner and card_id = p_card for update;
  perform set_config('bramblewood.server_grant', 'on', true);   -- not a player's gain: the card budgets (guard_card_unlock_write) skip it
  if not found then
    insert into public.player_card_unlocks (profile_id, card_id, level, copies)
      values (p_owner, p_card, coalesce((c->>'l')::int, 0), jsonb_build_array(c || '{"v": 1}'::jsonb));
  elsif r.copies is not null then
    if jsonb_array_length(r.copies) >= 200 then raise exception 'you hold the most copies of this card'; end if;   -- card_copies_ok: 200
    update public.player_card_unlocks
      set copies = case when jsonb_array_length(r.copies) = 0 then jsonb_build_array(c || '{"v": 1}'::jsonb) else r.copies || jsonb_build_array(c) end,
          level = greatest(level, coalesce((c->>'l')::int, 0))
      where profile_id = p_owner and card_id = p_card;
  end if;
  perform set_config('bramblewood.server_grant', '', true);
  return c;
end $function$;
revoke all on function public.market_copy_put(uuid, text, jsonb) from public, anon, authenticated;

-- p_copy: the uid of the copy to list (the client's pick: plain, never above its starting level); null (an older client): the weakest plain
-- copy (no finish, Shiny or inherited levels), the newest first. 'you do not own this card' also when the saved list lacks the copy or holds
-- a single copy: the client then saves its collection and tries once more (as before).
create or replace function public.create_listing_v3(p_card text, p_foil boolean, p_price integer, p_currency text, p_copy text default null)
returns public.market_listings language plpgsql security definer set search_path = '' as $function$
declare
  me uuid := auth.uid(); l public.market_listings; n int; cur text := coalesce(p_currency, 'gold');
  r public.player_card_unlocks; k int; e jsonb; rest jsonb;
begin
  if me is null or coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) then raise exception 'sign in required'; end if;
  if cur not in ('gold', 'gems') then raise exception 'unknown currency'; end if;
  if p_price is null or p_price < 1 or p_price > 100000 then raise exception 'price out of range'; end if;
  select count(*) into n from public.market_listings where seller_id = me and status = 'active';
  if n >= 20 then raise exception 'you can have at most 20 active listings'; end if;
  select * into r from public.player_card_unlocks u where u.profile_id = me and u.card_id = p_card for update;
  if not found or r.copies is null or jsonb_typeof(r.copies) <> 'array' or jsonb_array_length(r.copies) < 2 then
    raise exception 'you do not own this card';
  end if;
  select (x.i - 1)::int into k from jsonb_array_elements(r.copies) with ordinality as x(e, i)
    where case when p_copy is not null then x.e->>'u' = p_copy else not (x.e ? 'f' or x.e ? 's' or x.e ? 'i') end
    order by coalesce((x.e->>'l')::int, 0), x.i desc limit 1;
  if k is null then raise exception 'you do not own this card'; end if;
  e := r.copies -> k;
  rest := r.copies - k;
  if coalesce((e->>'l')::int, 0) > (select max(coalesce((x->>'l')::int, 0)) from jsonb_array_elements(rest) x) then
    raise exception 'your best copy stays in your collection';
  end if;
  if r.copies->0->>'v' = '1' and not (rest->0 ? 'v') then rest := jsonb_set(rest, '{0,v}', '1'::jsonb); end if;   -- SYNC2: still a marked list
  perform set_config('bramblewood.server_grant', 'on', true);
  update public.player_card_unlocks set copies = rest where profile_id = me and card_id = p_card;
  perform set_config('bramblewood.server_grant', '', true);
  insert into public.market_listings (seller_id, card_id, foil, price, currency, escrow)   -- foil: the copy's own (p_foil is not trusted)
    values (me, p_card, e ? 'f', p_price, cur, e - 'v')
    returning * into l;
  return l;
end $function$;
revoke all on function public.create_listing_v3(text, boolean, integer, text, text) from public, anon;
grant execute on function public.create_listing_v3(text, boolean, integer, text, text) to authenticated;

-- v2 (and v1, which calls v2) now escrow too: an older client's listing takes the server's pick
create or replace function public.create_listing_v2(p_card text, p_foil boolean, p_price integer, p_currency text)
returns public.market_listings language plpgsql security definer set search_path = '' as $function$
begin
  return public.create_listing_v3(p_card, p_foil, p_price, p_currency, null);
end $function$;

create or replace function public.cancel_listing(p_id uuid)
returns public.market_listings language plpgsql security definer set search_path = '' as $function$
declare l public.market_listings;
begin
  update public.market_listings set status = 'cancelled'
    where id = p_id and seller_id = auth.uid() and status = 'active'
    returning * into l;
  if not found then raise exception 'listing not found or already sold'; end if;
  if l.escrow is not null then   -- SECREV3: the copy goes back (a new uid); the answer carries it so the client adds the same one
    l.escrow := public.market_copy_put(l.seller_id, l.card_id, l.escrow);
    update public.market_listings set escrow = l.escrow where id = l.id;
  end if;
  return l;
end $function$;

create or replace function public.buy_listing_v2(p_id uuid)
returns public.market_listings language plpgsql security definer set search_path = '' as $function$
declare me uuid := auth.uid(); l public.market_listings; bal int;
begin
  if me is null or coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) then raise exception 'sign in required'; end if;
  select * into l from public.market_listings where id = p_id for update;
  if not found or l.status <> 'active' or (l.escrow is not null and l.created_at <= now() - interval '14 days') then
    raise exception 'this listing is no longer available';
  end if;
  if l.seller_id = me then raise exception 'you cannot buy your own listing'; end if;
  select case when l.currency = 'gems' then c.gems else c.gold end into bal
    from public.player_currencies c where c.profile_id = me for update;
  if bal is null or bal < l.price then raise exception 'not enough Leaves'; end if;
  if l.currency = 'gems' then
    update public.player_currencies set gems = gems - l.price, updated_at = now() where profile_id = me;
  else
    update public.player_currencies set gold = gold - l.price, updated_at = now() where profile_id = me;
  end if;
  if l.escrow is not null then l.escrow := public.market_copy_put(me, l.card_id, l.escrow); end if;   -- SECREV3: the copy is the buyer's
  update public.market_listings
    set status = 'sold', buyer_id = me, sold_at = now(), buyer_claimed = true, escrow = l.escrow
    where id = p_id returning * into l;
  return l;
end $function$;

-- The seller's market visit (the client calls this on every market load): escrow listings past 14 days end as 'expired' and their copies
-- come back (new uids; the client merges them in). The answer is unchanged: the sold rows paid now (an older client credits each one).
create or replace function public.claim_market_proceeds()
returns setof public.market_listings language plpgsql security definer set search_path = '' as $function$
declare me uuid := auth.uid(); rows public.market_listings[]; g bigint; gm bigint; x public.market_listings;
begin
  if me is null then return; end if;
  for x in select * from public.market_listings
      where seller_id = me and status = 'active' and escrow is not null and created_at <= now() - interval '14 days' for update loop
    update public.market_listings set status = 'expired', escrow = public.market_copy_put(me, x.card_id, x.escrow) where id = x.id;
  end loop;
  with paid as (
    update public.market_listings set seller_paid = true
      where seller_id = me and status = 'sold' and not seller_paid
      returning *
  ) select coalesce(array_agg(paid), '{}') into rows from paid;
  if coalesce(array_length(rows, 1), 0) = 0 then return; end if;
  select coalesce(sum(case when y.currency = 'gold' then greatest(1, (y.price * 95) / 100) else 0 end), 0),
         coalesce(sum(case when y.currency = 'gems' then greatest(1, (y.price * 95) / 100) else 0 end), 0)
    into g, gm from unnest(rows) as y;
  perform set_config('bramblewood.server_grant', 'on', true);
  insert into public.player_currencies as c (profile_id, gold, gems) values (me, g, gm)
    on conflict (profile_id) do update set gold = c.gold + excluded.gold, gems = c.gems + excluded.gems, updated_at = now();
  perform set_config('bramblewood.server_grant', '', true);
  return query select * from unnest(rows);
end $function$;

-- =====================================================================================================================================
-- E2. Raid trophy shards: an hourly budget, as guard_currency_write has (medium).
--   Evidence: guard_raid_shards caps +200 per raid per write and has no hourly budget, so a modified client adds 200 a write without end.
--   Also found: a currency save is an upsert, and Postgres fires the BEFORE INSERT trigger before the UPDATE one; the INSERT branch measured
--   the whole balance as the gain (old = 0), so every save of a player holding more than 200 shards of a raid is refused. The client then
--   sends the row again without raid_shards (cloudShardsColumnMissing; APPLY1 record, client notes): the currencies save, but that raid's
--   shards past 200 never sync. An honest claim already reaches 204 (Leading, 40 fights: 5 x 40 + 4, bramblewood-raid.js raidReward).
--   Numbers from the live maxima: no player holds shards yet (every raid_shards {}; raid_attempts 0); the longest raid life on live is 182
--   fights in one owner-cycle (an admin, goliath:core) = 5 x 182 + 4 = 914 shards in one claim -> 1,000 a raid a write; a player can claim
--   this cycle's and the last cycle's lives together -> 2,000 an hour over all raids. Admins and server grants are exempt (as for currencies).
--   The client (SECREV3) holds the shards back for 10 minutes after a refusal and saves the rest of the row meanwhile.
create or replace function public.guard_raid_shards() returns trigger
language plpgsql security definer set search_path = '' as $function$
declare k text; v_new numeric; v_old numeric; gain numeric := 0; exempt boolean := public.is_app_admin() or public.is_server_grant();
begin
  -- an upsert of an existing row: its UPDATE pass checks the change
  if tg_op = 'INSERT' and exists (select 1 from public.player_currencies c where c.profile_id = new.profile_id) then return new; end if;
  for k in select jsonb_object_keys(coalesce(new.raid_shards, '{}'::jsonb)) loop
    if jsonb_typeof(new.raid_shards -> k) <> 'number' then raise exception 'raid_shards.% must be a number', k; end if;
    v_new := (new.raid_shards ->> k)::numeric;
    if v_new < 0 or v_new <> floor(v_new) then raise exception 'raid_shards.% must be a whole number >= 0', k; end if;
    v_old := coalesce((case when tg_op = 'UPDATE' then (old.raid_shards ->> k)::numeric end), 0);
    if not exempt and v_new - v_old > 1000 then raise exception 'raid_shards.% grew by more than 1000 in one write', k; end if;
    gain := gain + greatest(0, v_new - v_old);
  end loop;
  if not exempt and gain > 0 then
    perform public.bump_gain_budget(new.profile_id::text, 'gain_raid_shards', 2000, interval '1 hour', gain::bigint);
  end if;
  return new;
end $function$;
revoke all on function public.guard_raid_shards() from public, anon, authenticated;

-- E2b. guard_blossoms has the same upsert flaw: its INSERT pass took the whole balance as the gain (every save over 2,000 blossoms refused, so
--   the client resends without blossoms and they stop syncing; and each save adds the whole balance to the hourly budget; live max 385, so
--   nobody has hit it yet). Only that line changes.
create or replace function public.guard_blossoms() returns trigger
language plpgsql security definer set search_path = '' as $function$
declare gain bigint;
begin
  if public.is_app_admin() or public.is_server_grant() then return new; end if;
  if tg_op = 'INSERT' and exists (select 1 from public.player_currencies c where c.profile_id = new.profile_id) then return new; end if;   -- SECREV3
  gain := greatest(0, coalesce(new.blossoms, 0) - (case when tg_op = 'UPDATE' then coalesce(old.blossoms, 0) else 0 end));
  if gain > 2000 then raise exception 'blossoms grew by more than 2000 in one write'; end if;
  if gain > 0 then perform public.bump_gain_budget(new.profile_id::text, 'gain_blossoms', 50000, interval '1 hour', gain); end if;
  return new;
end $function$;

-- =====================================================================================================================================
-- E3. Ranked: a result reported while the other board still runs can be disputed (medium).
--   Evidence: report_live_match_result_v2 settles a lone report after 120 s ('single'), and abandon_live_match gives the reporter the win
--   ('left-after-report'): a host who reports a win and never ends the peer's board wins.
--   Change: dispute_live_match. A participant whose board has not ended, seeing the other side's report (the client reads the row every 25 s
--   and waits 15 s more for a final state that may be on its way), disputes it: the match settles 'disputed', no winner, no rating change
--   (the note the results line already shows). Only before the caller's own report and after the other's; the report row keeps
--   {"w": "dispute"} so an admin can see who disputed. The honest path (both report the same winner) is unchanged.
--   Before this file the client sends a draw report instead (report_live_match_result_v2 with no winner): a mismatch settles 'disputed' too.
create or replace function public.dispute_live_match(p_match_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare me uuid := auth.uid(); m public.live_matches; other uuid;
begin
  if me is null then raise exception 'sign in required'; end if;
  select * into m from public.live_matches where id = p_match_id for update;
  if not found then raise exception 'match not found'; end if;
  if me <> m.player1_id and me <> m.player2_id then raise exception 'not a participant in this match'; end if;
  if m.status <> 'active' then
    return jsonb_build_object('status', m.status, 'note', m.result_note, 'winner_id', m.winner_id, 'already', true);
  end if;
  other := case when me = m.player1_id then m.player2_id else m.player1_id end;
  if not m.ranked or (m.reports ? me::text) or not (m.reports ? other::text) then
    return jsonb_build_object('status', 'active', 'refused', true);
  end if;
  update public.live_matches set reports = m.reports || jsonb_build_object(me::text, jsonb_build_object('w', 'dispute', 'at', now()))
    where id = m.id;
  return public.live_match_settle(m.id, 'draw', 'disputed');
end $function$;
revoke all on function public.dispute_live_match(uuid) from public, anon;
grant execute on function public.dispute_live_match(uuid) to authenticated;

-- =====================================================================================================================================
-- After applying (live, read-only):
--   select column_name from information_schema.columns where table_name = 'market_listings' and column_name = 'escrow';     -- 1 row
--   select pg_get_constraintdef(oid) from pg_constraint where conname in ('market_listings_status_check', 'market_listings_escrow_ok');
--   select proname, prosecdef, proconfig from pg_proc where proname in ('market_copy_put', 'create_listing_v3', 'dispute_live_match',
--     'guard_raid_shards', 'guard_blossoms');                                       -- 5 rows, all prosecdef true, search_path=""
--   select has_function_privilege('anon', 'public.dispute_live_match(uuid)', 'execute'),
--          has_function_privilege('authenticated', 'public.market_copy_put(uuid, text, jsonb)', 'execute');                  -- false, false
-- Then get_advisors security + performance, and the API logs for 4xx on create_listing_v3, cancel_listing, buy_listing_v2,
-- dispute_live_match and player_currencies.
