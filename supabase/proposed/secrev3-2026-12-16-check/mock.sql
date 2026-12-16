-- LOCAL TEST ONLY, never the live project. SECREV3 (2026-12-16): a mock of the live parts supabase/proposed/secrev3-2026-12-16.sql touches
-- (columns, constraints, triggers, RLS policies and function bodies as read from the live project 2026-12-16, read-only). Fake ids only.
-- Used by check_local.sh beside this file. cheat2_count / cheat2_server_flag are stubs (the live ones only count and flag).
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role;

create table public.app_admins (user_id uuid primary key); alter table public.app_admins enable row level security;
create function public.is_app_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.app_admins where user_id = (select auth.uid())); $$;
create function public.is_server_grant() returns boolean language sql stable set search_path = '' as $$
  select coalesce(current_setting('bramblewood.server_grant', true), '') = 'on'; $$;
create table public.gain_budgets (user_key text not null, bucket text not null, window_start timestamptz not null, amount bigint not null default 0,
  primary key (user_key, bucket, window_start));
alter table public.gain_budgets enable row level security; revoke all on public.gain_budgets from anon, authenticated;
create function public.bump_gain_budget(p_key text, p_bucket text, p_max bigint, p_window interval, p_amount bigint)
returns void language plpgsql security definer set search_path = '' as $function$
declare
  secs double precision := extract(epoch from p_window);
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / secs) * secs);
  n bigint;
begin
  if coalesce(p_amount, 0) <= 0 or p_key is null then return; end if;
  insert into public.gain_budgets as b (user_key, bucket, window_start, amount) values (p_key, p_bucket, w, p_amount)
    on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount
    returning amount into n;
  if n > p_max then
    raise exception 'hourly % limit reached', p_bucket using errcode = 'P0001';
  end if;
end $function$;
revoke all on function public.bump_gain_budget(text, text, bigint, interval, bigint) from public, anon, authenticated;
create function public.cheat2_count(p_key text, p_bucket text, p_window interval, p_n bigint) returns bigint language sql as $$ select p_n $$;
create function public.cheat2_server_flag(p_who uuid, p_kind text, p_info jsonb) returns void language sql as $$ select $$;

create table public.profiles (id uuid primary key references auth.users(id), display_name text not null default 'Woodland Warrior',
  rating numeric not null default 1500, updated_at timestamptz not null default now());
alter table public.profiles enable row level security;
create policy "leaderboard read" on public.profiles for select using (true);

-- ---- cards
create function public.card_copies_ok(c jsonb) returns boolean language sql immutable set search_path = '' as $function$
  select c is null or (
    jsonb_typeof(c) = 'array' and jsonb_array_length(c) <= 200 and coalesce((
      select bool_and(jsonb_typeof(e) = 'object'
                      and length(coalesce(e->>'u', '')) <= 40
                      and case when coalesce(e->>'l', '') ~ '^[0-9]{1,2}$' then (e->>'l')::int <= 25 else false end)
      from jsonb_array_elements(c) e), true))
$function$;
create table public.player_card_unlocks (profile_id uuid not null references public.profiles(id) on delete cascade, card_id text not null,
  level integer not null default 0, unlocked_at timestamptz not null default now(), copies jsonb,
  primary key (profile_id, card_id), constraint player_card_unlocks_copies_ok check (public.card_copies_ok(copies)));
alter table public.player_card_unlocks enable row level security;
create policy "own unlocks write" on public.player_card_unlocks for all using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
create function public.guard_card_unlock_write() returns trigger language plpgsql security definer set search_path = '' as $function$
declare
  k text := new.profile_id::text;
begin
  if (select auth.uid()) is null or public.is_app_admin() or public.is_server_grant() then return new; end if;
  if tg_op = 'UPDATE' then
    if new.profile_id <> old.profile_id or new.card_id <> old.card_id then
      raise exception 'a card row keeps its card and owner' using errcode = '42501';
    end if;
    new.unlocked_at := old.unlocked_at;
    perform public.bump_gain_budget(k, 'card_levels_day', 300, interval '1 day', greatest(0, coalesce(new.level, 0) - coalesce(old.level, 0)));
    return new;
  end if;
  if exists (select 1 from public.player_card_unlocks u where u.profile_id = new.profile_id and u.card_id = new.card_id) then
    return new;
  end if;
  new.unlocked_at := now();
  if not exists (select 1 from public.player_card_unlocks u where u.profile_id = new.profile_id and u.unlocked_at < now()) then
    perform public.bump_gain_budget(k, 'cards_first_sync', 1500, interval '100 years', 1);
    perform public.bump_gain_budget(k, 'card_levels_first_sync', 3000, interval '100 years', greatest(0, coalesce(new.level, 0) - 1));
    return new;
  end if;
  perform public.bump_gain_budget(k, 'cards_new_day', 300, interval '1 day', 1);
  perform public.bump_gain_budget(k, 'card_levels_day', 300, interval '1 day', greatest(0, coalesce(new.level, 0) - 1));
  return new;
end $function$;
create trigger guard_card_unlock_write before insert or update on public.player_card_unlocks for each row execute function public.guard_card_unlock_write();
create function public.cheat2_card_burst() returns trigger language plpgsql security definer set search_path = '' as $function$
declare r record; total bigint;
begin
  if public.is_app_admin() then return null; end if;
  for r in select i.profile_id, count(*) as n from ins i group by i.profile_id loop
    continue when not exists (select 1 from public.player_card_unlocks u where u.profile_id = r.profile_id
      and not exists (select 1 from ins i2 where i2.profile_id = u.profile_id and i2.card_id = u.card_id));
    total := public.cheat2_count(r.profile_id::text, 'cards_new', interval '1 hour', r.n);
    if total > 60 then perform public.cheat2_server_flag(r.profile_id, 'card-burst', jsonb_build_object('n', total)); end if;
  end loop;
  return null;
end $function$;
create trigger cheat2_card_burst after insert on public.player_card_unlocks referencing new table as ins for each statement execute function public.cheat2_card_burst();

-- ---- currencies
create table public.player_currencies (profile_id uuid primary key references public.profiles(id) on delete cascade,
  gold integer not null default 200, gems integer not null default 20, dust integer not null default 60, metal integer not null default 0,
  updated_at timestamptz not null default now(), raid_points integer not null default 3, raid_points_updated_at timestamptz not null default now(),
  blossoms integer not null default 0, raid_shards jsonb not null default '{}'::jsonb,
  constraint player_currencies_blossoms_nonneg check (blossoms >= 0),
  constraint player_currencies_raid_shards_object check (jsonb_typeof(raid_shards) = 'object'));
alter table public.player_currencies enable row level security;
create policy "own currencies insert" on public.player_currencies for insert with check ((select auth.uid()) = profile_id);
create policy "own currencies read" on public.player_currencies for select using ((select auth.uid()) = profile_id);
create policy "own currencies write" on public.player_currencies for update using ((select auth.uid()) = profile_id);
create function public.guard_currency_insert() returns trigger language plpgsql security definer set search_path = '' as $function$
begin
  if public.is_app_admin() or public.is_server_grant() then return new; end if;
  if exists (select 1 from public.player_currencies c where c.profile_id = new.profile_id) then return new; end if;
  new.gold  := least(coalesce(new.gold, 0), 20000);
  new.gems  := least(coalesce(new.gems, 0), 2000);
  new.dust  := least(coalesce(new.dust, 0), 20000);
  new.metal := least(coalesce(new.metal, 0), 500);
  return new;
end $function$;
create function public.guard_currency_write() returns trigger language plpgsql security definer set search_path = '' as $function$
declare k text := new.profile_id::text;
begin
  if public.is_app_admin() or public.is_server_grant() then return new; end if;
  if new.gold - coalesce(old.gold, 0) > 2000 or new.gems - coalesce(old.gems, 0) > 200
     or new.dust - coalesce(old.dust, 0) > 2000 or new.metal - coalesce(old.metal, 0) > 50 then
    raise exception 'currency change too large' using errcode = '22023';
  end if;
  perform public.bump_gain_budget(k, 'gain_gold',  200000, interval '1 hour', greatest(0, coalesce(new.gold, 0)  - coalesce(old.gold, 0)));
  perform public.bump_gain_budget(k, 'gain_gems',   10000, interval '1 hour', greatest(0, coalesce(new.gems, 0)  - coalesce(old.gems, 0)));
  perform public.bump_gain_budget(k, 'gain_dust',  200000, interval '1 hour', greatest(0, coalesce(new.dust, 0)  - coalesce(old.dust, 0)));
  perform public.bump_gain_budget(k, 'gain_metal',   3000, interval '1 hour', greatest(0, coalesce(new.metal, 0) - coalesce(old.metal, 0)));
  return new;
end $function$;
create function public.guard_raid_shards() returns trigger language plpgsql set search_path = '' as $function$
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
create function public.guard_blossoms() returns trigger language plpgsql security definer set search_path = '' as $function$
declare gain bigint;
begin
  if public.is_app_admin() or public.is_server_grant() then return new; end if;
  gain := greatest(0, coalesce(new.blossoms, 0) - (case when tg_op = 'UPDATE' then coalesce(old.blossoms, 0) else 0 end));
  if gain > 2000 then raise exception 'blossoms grew by more than 2000 in one write'; end if;
  if gain > 0 then perform public.bump_gain_budget(new.profile_id::text, 'gain_blossoms', 50000, interval '1 hour', gain); end if;
  return new;
end $function$;
create trigger guard_blossoms before insert or update of blossoms on public.player_currencies for each row execute function public.guard_blossoms();
create trigger guard_currency_insert before insert on public.player_currencies for each row execute function public.guard_currency_insert();
create trigger guard_currency_write before update on public.player_currencies for each row execute function public.guard_currency_write();
create trigger guard_raid_shards before insert or update of raid_shards on public.player_currencies for each row execute function public.guard_raid_shards();
revoke all on function public.guard_currency_insert(), public.guard_currency_write(), public.guard_raid_shards(), public.guard_blossoms() from public, anon, authenticated;

-- ---- market
create table public.market_listings (id uuid primary key default gen_random_uuid(), seller_id uuid not null references public.profiles(id) on delete cascade,
  card_id text not null check (char_length(card_id) >= 1 and char_length(card_id) <= 80), foil boolean not null default false,
  price integer not null check (price >= 1 and price <= 100000), currency text not null default 'gold' check (currency = any (array['gold','gems'])),
  status text not null default 'active', buyer_id uuid references public.profiles(id) on delete set null, created_at timestamptz not null default now(),
  sold_at timestamptz, buyer_claimed boolean not null default false, seller_paid boolean not null default false,
  constraint market_listings_status_check check (status = any (array['active','sold','cancelled'])));
alter table public.market_listings enable row level security;
create policy "active listings are public; own listings visible" on public.market_listings for select to anon, authenticated
  using ((status = 'active') or seller_id = (select auth.uid()) or buyer_id = (select auth.uid()));
create function public.create_listing_v2(p_card text, p_foil boolean, p_price integer, p_currency text) returns public.market_listings
language plpgsql security definer set search_path = '' as $function$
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
create function public.create_listing(p_card text, p_foil boolean, p_price integer, p_currency text) returns public.market_listings
language plpgsql set search_path = '' as $function$
begin
  return public.create_listing_v2(p_card, p_foil, p_price, p_currency);
end $function$;
create function public.cancel_listing(p_id uuid) returns public.market_listings language plpgsql security definer set search_path = '' as $function$
declare l public.market_listings;
begin
  update public.market_listings set status = 'cancelled'
    where id = p_id and seller_id = auth.uid() and status = 'active'
    returning * into l;
  if not found then raise exception 'listing not found or already sold'; end if;
  return l;
end; $function$;
create function public.buy_listing_v2(p_id uuid) returns public.market_listings language plpgsql security definer set search_path = '' as $function$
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
create function public.claim_market_proceeds() returns setof public.market_listings language plpgsql security definer set search_path = '' as $function$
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
revoke all on function public.create_listing_v2(text, boolean, integer, text), public.create_listing(text, boolean, integer, text),
  public.cancel_listing(uuid), public.buy_listing_v2(uuid), public.claim_market_proceeds() from public, anon;

-- ---- live matches
create table public.live_matches (id uuid primary key default gen_random_uuid(), player1_id uuid not null references public.profiles(id),
  player2_id uuid not null references public.profiles(id), host_id uuid not null references public.profiles(id), status text not null default 'active'
  check (status = any (array['active','done','abandoned'])), winner_id uuid references public.profiles(id), created_at timestamptz not null default now(),
  ended_at timestamptz, ranked boolean not null default true, reports jsonb not null default '{}'::jsonb, result_note text);
alter table public.live_matches enable row level security;
create policy "live matches read participant" on public.live_matches for select using ((select auth.uid()) = player1_id or (select auth.uid()) = player2_id);
create function public.live_match_settle(p_match_id uuid, p_winner text, p_note text) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  m public.live_matches;
  w uuid;
  r1 numeric; r2 numeric; e1 numeric; d numeric := 0;
begin
  select * into m from public.live_matches where id = p_match_id for update;
  if not found or m.status <> 'active' then return null; end if;
  w := case when p_winner is null or p_winner = 'draw' then null else p_winner::uuid end;
  if m.ranked and w is not null then
    select coalesce(p.rating, 1500) into r1 from public.profiles p where p.id = m.player1_id;
    select coalesce(p.rating, 1500) into r2 from public.profiles p where p.id = m.player2_id;
    r1 := coalesce(r1, 1500); r2 := coalesce(r2, 1500);
    e1 := 1 / (1 + power(10::numeric, (r2 - r1) / 400));
    d := round(24 * ((case when w = m.player1_id then 1 else 0 end) - e1));
    update public.profiles set rating = r1 + d, updated_at = now() where id = m.player1_id;
    update public.profiles set rating = r2 - d, updated_at = now() where id = m.player2_id;
  end if;
  update public.live_matches set status = 'done', winner_id = w, ended_at = now(), result_note = p_note where id = m.id;
  return jsonb_build_object('status', 'done', 'note', p_note, 'winner_id', w,
    'player1_rating', case when m.ranked and w is not null then r1 + d end,
    'player2_rating', case when m.ranked and w is not null then r2 - d end);
end $function$;
revoke all on function public.live_match_settle(uuid, text, text) from public, anon, authenticated;
create function public.report_live_match_result_v2(p_match_id uuid, p_winner_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  me uuid := auth.uid();
  m public.live_matches;
  other uuid;
  mine jsonb;
  theirs jsonb;
begin
  if me is null then raise exception 'sign in required'; end if;
  select * into m from public.live_matches where id = p_match_id for update;
  if not found then raise exception 'match not found'; end if;
  if me <> m.player1_id and me <> m.player2_id then raise exception 'not a participant in this match'; end if;
  if m.status <> 'active' then
    return jsonb_build_object('status', m.status, 'note', m.result_note, 'winner_id', m.winner_id, 'already', true);
  end if;
  if p_winner_id is not null and p_winner_id <> m.player1_id and p_winner_id <> m.player2_id then
    raise exception 'winner must be one of the two match players';
  end if;
  if not m.ranked then
    return public.live_match_settle(m.id, coalesce(p_winner_id::text, 'draw'), 'friendly');
  end if;
  other := case when me = m.player1_id then m.player2_id else m.player1_id end;
  mine := m.reports -> me::text;
  if mine is null then
    mine := jsonb_build_object('w', coalesce(p_winner_id::text, 'draw'), 'at', now());
    update public.live_matches set reports = m.reports || jsonb_build_object(me::text, mine) where id = m.id;
  end if;
  theirs := m.reports -> other::text;
  if theirs is not null then
    if theirs->>'w' = mine->>'w' then return public.live_match_settle(m.id, mine->>'w', 'agreed'); end if;
    return public.live_match_settle(m.id, 'draw', 'disputed');
  end if;
  if (mine->>'at')::timestamptz <= now() - interval '120 seconds' then
    return public.live_match_settle(m.id, mine->>'w', 'single');
  end if;
  return jsonb_build_object('status', 'waiting');
end $function$;
create function public.abandon_live_match(p_match_id uuid) returns void language plpgsql security definer set search_path = '' as $function$
declare
  me uuid := auth.uid();
  m public.live_matches;
  theirs jsonb;
begin
  select * into m from public.live_matches where id = p_match_id for update;
  if not found or m.status <> 'active' then return; end if;
  if me is null or (me <> m.player1_id and me <> m.player2_id) then raise exception 'not a participant in this match'; end if;
  theirs := m.reports -> (case when me = m.player1_id then m.player2_id else m.player1_id end)::text;
  if m.ranked and theirs is not null then
    perform public.live_match_settle(m.id, theirs->>'w', 'left-after-report');
    return;
  end if;
  update public.live_matches set status = 'abandoned', ended_at = now(), result_note = 'abandoned' where id = p_match_id;
end $function$;
revoke all on function public.report_live_match_result_v2(uuid, uuid), public.abandon_live_match(uuid) from public, anon;

-- ---- fake players: p1 seller (admin: no), p2 buyer, p3 a stranger, pa an admin
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003'), ('00000000-0000-0000-0000-00000000000a');
insert into public.profiles (id) select id from auth.users;
insert into public.app_admins values ('00000000-0000-0000-0000-00000000000a');
insert into public.player_currencies (profile_id, gold, gems) select id, 5000, 50 from auth.users;
-- the seller's otter-kit: 3 copies, a marked SYNC2 list (best first); bog-shrew: an older row without a list; frog: a single copy
insert into public.player_card_unlocks (profile_id, card_id, level, copies) values
  ('00000000-0000-0000-0000-000000000001', 'otter-kit', 3, '[{"u":"cA","l":3,"v":1},{"u":"cB","l":1},{"u":"cC","l":1,"f":"pearl"}]'),
  ('00000000-0000-0000-0000-000000000001', 'bog-shrew', 1, null),
  ('00000000-0000-0000-0000-000000000001', 'meadow-frog', 1, '[{"u":"cF","l":1,"v":1}]'),
  ('00000000-0000-0000-0000-000000000002', 'otter-kit', 1, '[{"u":"bA","l":1,"v":1}]');
