-- ROLLBACK for supabase/proposed/secrev3-2026-12-16.sql (package SECREV3, 2026-12-16). Run only if that file was applied and must be undone,
-- after the owner says so. It restores the live definitions read on 2026-12-16 (pg_get_functiondef, pg_policies, pg_constraint).
-- Copies held by active listings go back to their sellers first (a listing that loses its escrow would sell a copy nobody gave up).

-- E1: hand escrowed copies back, then the old shapes
do $$
declare x public.market_listings;
begin
  for x in select * from public.market_listings where status = 'active' and escrow is not null for update loop
    perform public.market_copy_put(x.seller_id, x.card_id, x.escrow);
    update public.market_listings set status = 'cancelled' where id = x.id;
  end loop;
end $$;
update public.market_listings set status = 'cancelled' where status = 'expired';
alter policy "active listings are public; own listings visible" on public.market_listings
  using ((status = 'active') or seller_id = (select auth.uid()) or buyer_id = (select auth.uid()));
alter table public.market_listings drop constraint if exists market_listings_status_check;
alter table public.market_listings add constraint market_listings_status_check check (status in ('active', 'sold', 'cancelled'));
alter table public.market_listings drop constraint if exists market_listings_escrow_ok;

create or replace function public.create_listing_v2(p_card text, p_foil boolean, p_price integer, p_currency text)
returns public.market_listings language plpgsql security definer set search_path = '' as $function$
declare me uuid := auth.uid(); l public.market_listings; n int; cur text := coalesce(p_currency, 'gold');
begin
  if me is null or coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) then raise exception 'sign in required'; end if;
  if cur not in ('gold', 'gems') then raise exception 'unknown currency'; end if;
  if p_price is null or p_price < 1 or p_price > 100000 then raise exception 'price out of range'; end if;
  if not exists (select 1 from public.player_card_unlocks u where u.profile_id = me and u.card_id = p_card) then
    raise exception 'you do not own this card';
  end if;
  select count(*) into n from public.market_listings where seller_id = me and status = 'active';
  if n >= 20 then raise exception 'you can have at most 20 active listings'; end if;
  insert into public.market_listings (seller_id, card_id, foil, price, currency)
    values (me, p_card, coalesce(p_foil, false), p_price, cur)
    returning * into l;
  return l;
end $function$;

create or replace function public.cancel_listing(p_id uuid)
returns public.market_listings language plpgsql security definer set search_path = '' as $function$
declare l public.market_listings;
begin
  update public.market_listings set status = 'cancelled'
    where id = p_id and seller_id = auth.uid() and status = 'active'
    returning * into l;
  if not found then raise exception 'listing not found or already sold'; end if;
  return l;
end; $function$;

create or replace function public.buy_listing_v2(p_id uuid)
returns public.market_listings language plpgsql security definer set search_path = '' as $function$
declare me uuid := auth.uid(); l public.market_listings; bal int;
begin
  if me is null or coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) then raise exception 'sign in required'; end if;
  select * into l from public.market_listings where id = p_id for update;
  if not found or l.status <> 'active' then raise exception 'this listing is no longer available'; end if;
  if l.seller_id = me then raise exception 'you cannot buy your own listing'; end if;
  select case when l.currency = 'gems' then c.gems else c.gold end into bal
    from public.player_currencies c where c.profile_id = me for update;
  if bal is null or bal < l.price then raise exception 'not enough Leaves'; end if;
  if l.currency = 'gems' then
    update public.player_currencies set gems = gems - l.price, updated_at = now() where profile_id = me;
  else
    update public.player_currencies set gold = gold - l.price, updated_at = now() where profile_id = me;
  end if;
  update public.market_listings
    set status = 'sold', buyer_id = me, sold_at = now(), buyer_claimed = true
    where id = p_id returning * into l;
  return l;
end $function$;

create or replace function public.claim_market_proceeds()
returns setof public.market_listings language plpgsql security definer set search_path = '' as $function$
declare me uuid := auth.uid(); rows public.market_listings[]; g bigint; gm bigint;
begin
  if me is null then return; end if;
  with paid as (
    update public.market_listings set seller_paid = true
      where seller_id = me and status = 'sold' and not seller_paid
      returning *
  ) select coalesce(array_agg(paid), '{}') into rows from paid;
  if coalesce(array_length(rows, 1), 0) = 0 then return; end if;
  select coalesce(sum(case when x.currency = 'gold' then greatest(1, (x.price * 95) / 100) else 0 end), 0),
         coalesce(sum(case when x.currency = 'gems' then greatest(1, (x.price * 95) / 100) else 0 end), 0)
    into g, gm from unnest(rows) as x;
  perform set_config('bramblewood.server_grant', 'on', true);
  insert into public.player_currencies as c (profile_id, gold, gems) values (me, g, gm)
    on conflict (profile_id) do update set gold = c.gold + excluded.gold, gems = c.gems + excluded.gems, updated_at = now();
  perform set_config('bramblewood.server_grant', '', true);
  return query select * from unnest(rows);
end $function$;

drop function if exists public.create_listing_v3(text, boolean, integer, text, text);
drop function if exists public.market_copy_put(uuid, text, jsonb);
alter table public.market_listings drop column if exists escrow;

-- E2
create or replace function public.guard_raid_shards() returns trigger
language plpgsql security invoker set search_path = '' as $function$
declare k text; v_new numeric; v_old numeric;
begin
  for k in select jsonb_object_keys(coalesce(new.raid_shards, '{}'::jsonb)) loop
    if jsonb_typeof(new.raid_shards -> k) <> 'number' then raise exception 'raid_shards.% must be a number', k; end if;
    v_new := (new.raid_shards ->> k)::numeric;
    if v_new < 0 or v_new <> floor(v_new) then raise exception 'raid_shards.% must be a whole number >= 0', k; end if;
    v_old := coalesce((case when tg_op = 'UPDATE' then (old.raid_shards ->> k)::numeric end), 0);
    if v_new - v_old > 200 then raise exception 'raid_shards.% grew by more than 200 in one write', k; end if;
  end loop;
  return new;
end $function$;

create or replace function public.guard_blossoms() returns trigger
language plpgsql security definer set search_path = '' as $function$
declare gain bigint;
begin
  if public.is_app_admin() or public.is_server_grant() then return new; end if;
  gain := greatest(0, coalesce(new.blossoms, 0) - (case when tg_op = 'UPDATE' then coalesce(old.blossoms, 0) else 0 end));
  if gain > 2000 then raise exception 'blossoms grew by more than 2000 in one write'; end if;
  if gain > 0 then perform public.bump_gain_budget(new.profile_id::text, 'gain_blossoms', 50000, interval '1 hour', gain); end if;
  return new;
end $function$;

-- E3
drop function if exists public.dispute_live_match(uuid);
