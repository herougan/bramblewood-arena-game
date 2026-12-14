-- APPLY1 (2026-12-14): the live definitions and the one live row that the APPLY1 steps replace, read 2026-12-14 ~15:20 UTC with
-- read-only SQL (pg_get_functiondef, pg_proc.proconfig / proacl, select on card_overrides). Run a section to roll that step back.
-- Plan and record: supabase/proposed/apply1-2026-12-14.md.

-- =====================================================================================================================================
-- Step 2 rollback (CHEAT2 C): submit_fight as live before APPLY1 (acl: postgres, authenticated, service_role; search_path '').
CREATE OR REPLACE FUNCTION public.submit_fight(p_session uuid, p_transcript jsonb, p_result jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  uid uuid := auth.uid();
  f public.fight_sessions%rowtype;
begin
  if uid is null then raise exception 'sign in required'; end if;
  select * into f from public.fight_sessions where id = p_session for update;
  if not found or f.user_id <> uid then return 'rejected: unknown fight'; end if;
  if f.status <> 'open' then return 'rejected: already handed in'; end if;
  if f.expires_at < now() then
    update public.fight_sessions set status = 'expired', reason = 'too late' where id = p_session;
    return 'rejected: expired';
  end if;
  update public.fight_sessions
    set status = 'submitted', transcript = p_transcript, result = p_result, submitted_at = now()
    where id = p_session;
  return 'accepted';
end $function$;
revoke all on function public.submit_fight(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.submit_fight(uuid, jsonb, jsonb) to authenticated;

-- =====================================================================================================================================
-- Step 3 rollback (CHEAT2 D): claim_fight_reward as live before APPLY1 (acl: postgres, authenticated, service_role; search_path '').
CREATE OR REPLACE FUNCTION public.claim_fight_reward(p_session uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  uid uuid := auth.uid();
  f public.fight_sessions%rowtype;
  r public.reward_rules%rowtype;
  won boolean;
  is_first boolean;
  mult numeric := 1;
  g int; gm int; d int; mt int;
  paid jsonb;
begin
  if uid is null then raise exception 'sign in required'; end if;
  select * into f from public.fight_sessions where id = p_session for update;
  if not found or f.user_id <> uid then raise exception 'unknown fight'; end if;
  if f.rewarded_at is not null then return coalesce(f.reward, '{}'::jsonb) || '{"already":true}'::jsonb; end if;
  select * into r from public.reward_rules
    where mode = f.mode and node_key in (coalesce(f.node_key, '*'), '*')
    order by (node_key = '*') limit 1;
  if not found then return '{"paid":false,"why":"no rule"}'::jsonb; end if;
  if not (f.status = 'verified' or (f.status = 'submitted' and r.trust_submitted)) then
    return jsonb_build_object('paid', false, 'why', 'fight is ' || f.status);
  end if;
  won := coalesce((f.result->>'won')::boolean, (f.result->>'winner') = '1', false);
  if not won then
    paid := '{"decided":true,"paid":false,"why":"lost"}'::jsonb;
    update public.fight_sessions set rewarded_at = now(), reward = paid where id = p_session;
    return paid;
  end if;
  is_first := coalesce((f.result->>'firstClear')::boolean, false)
    and not exists (select 1 from public.fight_sessions o where o.user_id = uid and o.mode = f.mode
        and o.node_key is not distinct from f.node_key and o.id <> f.id and o.rewarded_at is not null
        and coalesce((o.reward->>'first')::boolean, false));
  if is_first then
    g := r.first_gold; gm := r.first_gems; d := r.first_dust; mt := r.first_metal;
  else
    if r.rank_bonus then
      mult := case f.result->>'rank' when 'E' then 0.6 when 'D' then 0.8 when 'C' then 1 when 'B' then 1.05 when 'A' then 1.1
        when 'S' then 1.11 when 'SS' then 1.12 when 'SSS' then 1.13 else 1 end;
    end if;
    g := r.gold + floor(r.gold * (mult - 1) + 0.5)::int;
    d := r.dust + floor(r.dust * (mult - 1) + 0.5)::int;
    gm := r.gems; mt := r.metal;
  end if;
  g := greatest(0, g); gm := greatest(0, gm); d := greatest(0, d); mt := greatest(0, mt);
  if g > 0 or gm > 0 or d > 0 or mt > 0 then
    perform set_config('bramblewood.server_grant', 'on', true);
    insert into public.player_currencies as c (profile_id, gold, gems, dust, metal) values (uid, g, gm, d, mt)
      on conflict (profile_id) do update set gold = c.gold + excluded.gold, gems = c.gems + excluded.gems,
        dust = c.dust + excluded.dust, metal = c.metal + excluded.metal, updated_at = now();
    perform set_config('bramblewood.server_grant', '', true);
  end if;
  paid := jsonb_build_object('decided', true, 'paid', true, 'first', is_first, 'gold', g, 'gems', gm, 'dust', d, 'metal', mt);
  update public.fight_sessions set rewarded_at = now(), reward = paid where id = p_session;
  return paid;
end $function$;
revoke all on function public.claim_fight_reward(uuid) from public, anon;
grant execute on function public.claim_fight_reward(uuid) to authenticated;

-- =====================================================================================================================================
-- Step 5 rollback (CHEAT2 G): the search_path each function had before APPLY1.
alter function public.admin_user_list() set search_path = public;
alter function public.cancel_ranked_queue() set search_path = public;
alter function public.guard_progress_shrink() set search_path = public;
alter function public._admin_safe_jsonb(text) set search_path = public;
-- find_ranked_match(numeric, jsonb, text, text) and abandon_live_match(uuid) were already search_path '' before APPLY1: nothing to undo.

-- =====================================================================================================================================
-- Step 6 rollback (RB raid cap): join_raid_instance as live before APPLY1 (v_cap 100; acl: postgres, authenticated, service_role).
CREATE OR REPLACE FUNCTION public.join_raid_instance(p_raid_id text, p_cycle integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  me      uuid := auth.uid();
  v_week  integer := floor(extract(epoch from now()) / 604800)::int;
  v_cap   integer := 100;
  v_txt   text;
  v_guild uuid;
  v_inst  integer;
begin
  if me is null then
    raise exception 'sign in first';
  end if;
  if p_raid_id is null or char_length(p_raid_id) not between 1 and 80 or p_raid_id ~ '[:@]' then
    raise exception 'bad raid id';
  end if;
  if p_cycle is distinct from v_week then
    raise exception 'only this week';
  end if;
  select m.instance into v_inst from public.raid_instance_members m where m.raid_id = p_raid_id and m.cycle = p_cycle and m.owner_id = me;
  if v_inst is not null then return v_inst; end if;
  perform pg_advisory_xact_lock(hashtextextended('raid_instance:' || p_raid_id || ':' || p_cycle::text, 0));
  select m.instance into v_inst from public.raid_instance_members m where m.raid_id = p_raid_id and m.cycle = p_cycle and m.owner_id = me;
  if v_inst is not null then return v_inst; end if;
  select o.data->'def'->>'instanceCap' into v_txt from public.card_overrides o where o.id = '__cfg:raid:' || p_raid_id and not o.deleted;
  if v_txt ~ '^[0-9]{1,5}$' then v_cap := greatest(10, least(1000, v_txt::int)); end if;
  select g.guild_id into v_guild from public.guild_members g where g.profile_id = me;
  if v_guild is not null then
    select m.instance into v_inst from public.raid_instance_members m
      where m.raid_id = p_raid_id and m.cycle = p_cycle and m.guild_id = v_guild
        and (select count(*) from public.raid_instance_members x where x.raid_id = p_raid_id and x.cycle = p_cycle and x.instance = m.instance) < v_cap
      order by m.instance limit 1;
  end if;
  if v_inst is null then
    select s.i into v_inst
      from generate_series(1, coalesce((select max(x.instance) from public.raid_instance_members x where x.raid_id = p_raid_id and x.cycle = p_cycle), 0) + 1) as s(i)
      left join (select x.instance, count(*) as n from public.raid_instance_members x where x.raid_id = p_raid_id and x.cycle = p_cycle group by x.instance) c
        on c.instance = s.i
      where coalesce(c.n, 0) < v_cap
      order by s.i limit 1;
  end if;
  insert into public.raid_instance_members (raid_id, cycle, owner_id, instance, guild_id)
    values (p_raid_id, p_cycle, me, v_inst, v_guild)
    on conflict (raid_id, cycle, owner_id) do nothing;
  select m.instance into v_inst from public.raid_instance_members m where m.raid_id = p_raid_id and m.cycle = p_cycle and m.owner_id = me;
  return v_inst;
end;
$function$;
revoke all on function public.join_raid_instance(text, integer) from public, anon;
grant execute on function public.join_raid_instance(text, integer) to authenticated;

-- =====================================================================================================================================
-- Step 10 rollback (FACTION2-4 tutorial row): the live '__cfg:tutorial' row before APPLY1 (deleted false, deleted_snapshot null,
-- updated_at 2026-11-02 12:19:42.016191+00, md5(data::text) e7382f95ec5b42679ab4b6cd8d40a41d). The same row is also copied into
-- public.card_overrides_backup_apply1_20261214 by step 10 itself; either restores it.
update public.card_overrides
   set data = $j${"cfg": {"myHp": 8, "seed": 20261005, "steps": {}, "myDeck": {"duckling": 1, "pond-duck": 1, "cottontail": 1, "pond-trout": 1, "silver-minnow": 1, "acorn-chipmunk": 1, "chipmunk-forager": 1}, "myDeck2": {"duckling": 1, "pond-duck": 3, "cottontail": 2, "pond-trout": 3, "silver-minnow": 1, "acorn-chipmunk": 3, "chipmunk-forager": 2}, "rewards": [], "rivalHp": 12, "handSize": 3, "rewards2": {"both": ["riverwing-envoy", "sunspire-envoy"], "otters": ["river-warden", "otter-centurion"], "hummingbirds": ["sunspire-envoy", "crimson-wing-recruit"]}, "bothBonus": "meerkat-wayfarer", "rivalDeck": {"duckling": 3, "earthworm": 3, "harvest-mouse": 3, "silver-minnow": 3}, "highlight1": "pond-duck", "highlight2": "wandering-traveller", "rivalDeck2": {"duckling": 3, "earthworm": 3, "otter-kit": 1, "pond-duck": 1, "meadow-rabbit": 1, "silver-minnow": 2}, "rivalNames": {"both": "Sunfeather Fledgling Guard", "otters": "Sunfeather Fledgling Guard", "hummingbirds": "Rivergate Otter Scout"}, "starterBoth": {"dormouse": 1, "otter-kit": 2, "otter-paddler": 2}, "starterFiller": {"honey-bee": 3, "silver-minnow": 3, "sparrow-chick": 3}, "starterOtters": {"otter-kit": 2, "fleetfootd": 1, "otter-centurion": 2}, "starterShared": {"pond-trout": 3, "meadow-frog": 2, "crossed-eyes": 1, "duck-paddler": 2}, "starterHummingbirds": {"mosswing-laborer": 1, "crimson-wing-recruit": 2, "cobalt-talon-fledgling": 2}}, "kind": "tutorial"}$j$::jsonb,
       updated_at = '2026-11-02 12:19:42.016191+00'
 where id = '__cfg:tutorial';
