-- PROPOSED, NOT APPLIED (package TRACK1, 2026-12-09: first-party player analytics; owner 12-09 17:46 "Where can a human view this ... we
-- will do targeted advertising (internal products)"). Apply only after the owner's "apply it" (decision TRACK1-1). Design and client plan:
-- docs/design/track1-2026-12-09.md (consent TRACK1-2, offer guardrails TRACK1-3 shape the client, not this file).
--
-- Live state read 2026-12-09 (read-only: pg_available_extensions, pg_default_acl, pg_proc ACLs, pg_namespace, gain_budgets' key, auth.users
-- counts, database size, the client's initCloudSync):
--   * Anonymous sign-in is OFF (0 anonymous users of 5; initCloudSync, arena_app.js:14971-14979, keeps a guest local-only). Guests call with
--     the public anon key and no JWT, so the insert RPC is granted to anon as well, and user_id is null for them (set only from auth.uid()).
--   * Default privileges in schema public still give every new TABLE to anon / authenticated (arwdDxtm). So nothing here is a table in
--     public: raw events, daily totals and the dashboard views live in a new schema "analytics" that anon / authenticated have no USAGE on
--     (PostgREST and GraphQL can't reach it, even if a grant slips). RLS is on for both tables anyway, with no policy (default deny).
--   * New functions are closed by default since SECDB1 #20 (public: postgres + service_role; global: postgres only): each RPC below is
--     granted explicitly; the analytics.* functions are revoked from everyone but postgres.
--   * pg_cron 1.6.4 is available, NOT installed; section E installs it and schedules the nightly rollup and purge. Without E nothing rolls up.
--   * Database 35 MB (Supabase free plan: 500 MB). A storage brake stops new events once analytics.events passes 200 MB.
--   * public.gain_budgets (primary key user_key, bucket, window_start) is reused for the all-guests counters, under user_key 'track1'.
--
-- Players' rows: none touched (new objects only), so no backup table. Order: A, B, C, D, E (one script, top to bottom); idempotent (safe to
-- run twice). Advisors after apply: 0028 lists track_events_v1 / analytics_forget_v1 (security definer, executable by anon): intended, the
-- guest path; 0008 lists analytics.events / analytics.daily (RLS on, no policy): intended, server-only.

-- =====================================================================================================================================
-- A. Raw events: schema "analytics", table analytics.events (the plan's "analytics_events"). Kept 90 days (section D).
--   Players reach it only through public.track_events_v1 (B), which stamps user_id from the JWT and ts from the server clock, and through
--   public.analytics_forget_v1 (D). No select for players, ever: insert-only for the caller's own rows is enforced by the one door.
create schema if not exists analytics;
revoke all on schema analytics from public, anon, authenticated;
comment on schema analytics is
  'TRACK1 2026-12-09: first-party analytics. Not exposed by the API. Players write only through public.track_events_v1; read by postgres (the Data dashboard) and admins (public.analytics_dashboard_v1).';

create table if not exists analytics.events (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),                                -- the server's clock, never the client's
  anon_id uuid not null,                                                -- random, made on the device at consent; dropped when consent is withdrawn
  user_id uuid references auth.users (id) on delete cascade,            -- auth.uid() of a signed-in caller; null for guests; account deletion erases
  session_id uuid not null,
  name text not null constraint events_name_ok check (name ~ '^[a-z][a-z0-9_]{1,31}$'),
  props jsonb not null default '{}'::jsonb
    constraint events_props_ok check (jsonb_typeof(props) = 'object' and octet_length(props::text) <= 2048),
  app_version text constraint events_version_ok check (char_length(app_version) <= 24)
);
alter table analytics.events enable row level security;   -- no policy on purpose: only postgres-owned functions touch it
revoke all on analytics.events from public, anon, authenticated;
create index if not exists events_ts_brin on analytics.events using brin (ts);                          -- rollup and purge by day
create index if not exists events_anon_ts on analytics.events (anon_id, ts);                            -- rate limits, cohorts, forget
create index if not exists events_user_ts on analytics.events (user_id, ts) where user_id is not null;  -- account limit, forget, the FK
-- Rollback: see "Rollback (all sections)" at the end.

-- =====================================================================================================================================
-- B. The insert RPC: public.track_events_v1(anon_id, session_id, app_version, events) -> how many were stored.
--   events = [{"n": "<name>", "p": {...}}, ...]. Unknown names are dropped; props keep only the keys listed for their name, strings cut to
--   40 characters (control characters and any value containing "@" dropped: no emails), numbers kept if |x| < 1e9 (3 decimals), booleans
--   kept, anything else dropped. Over a limit the extra events are dropped silently (never an error: analytics must not break a save path).
--   Limits: 50 a call; per device (anon_id) 60 a minute and 5,000 a day; per signed-in account 120 a minute; all guests together 600 a
--   minute and 50,000 a UTC day (anon_id is the caller's word, so the guest budget is shared; raise it with the audience); storage brake
--   200 MB. Honest play peaks near 20 a minute (a pack spree, a fast tutorial).
create or replace function public.track_events_v1(p_anon_id uuid, p_session_id uuid, p_app_version text, p_events jsonb)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  TRACK1_BATCH_MAX   constant int := 50;
  TRACK1_DEVICE_MIN  constant int := 60;
  TRACK1_DEVICE_DAY  constant int := 5000;
  TRACK1_ACCOUNT_MIN constant int := 120;
  TRACK1_GUEST_MIN   constant int := 600;
  TRACK1_GUEST_DAY   constant int := 50000;
  TRACK1_MAX_BYTES   constant bigint := 200 * 1024 * 1024;
  -- The allow-list: event name -> the props keys it may carry (docs/design/track1-2026-12-09.md, "Events").
  ALLOW constant jsonb := '{
    "session_start":  ["first", "lang", "platform", "ref"],
    "session_end":    ["secs"],
    "screen_view":    ["screen"],
    "fight_start":    ["mode", "map", "node", "resumed"],
    "fight_end":      ["mode", "map", "node", "result", "turns", "secs"],
    "tutorial_step":  ["flow", "step", "done", "skip"],
    "pack_open":      ["pack", "source", "count"],
    "shop_view":      ["tab"],
    "offer_eligible": ["offer", "product", "arm"],
    "offer_view":     ["offer", "product", "arm", "slot"],
    "offer_click":    ["offer", "product", "arm"],
    "purchase":       ["product", "offer", "currency", "price"],
    "consent":        ["v"]
  }'::jsonb;
  me uuid := auth.uid();
  v_take bigint;
  v_min bigint;
  v_day bigint;
  n bigint;
begin
  if p_anon_id is null or p_session_id is null or jsonb_typeof(p_events) is distinct from 'array'
     or jsonb_array_length(p_events) > 200 then
    return 0;
  end if;
  if pg_total_relation_size('analytics.events') > TRACK1_MAX_BYTES then return 0; end if;
  select count(*) into v_take from jsonb_array_elements(p_events) as t(ev)
    where jsonb_typeof(t.ev) = 'object' and ALLOW ? (t.ev->>'n');
  v_take := least(v_take, TRACK1_BATCH_MAX);
  if v_take = 0 then return 0; end if;

  perform pg_advisory_xact_lock(hashtextextended('track1:' || p_anon_id::text, 0));   -- one device's calls in turn
  select count(*) filter (where e.ts > now() - interval '1 minute'), count(*) into v_min, v_day
    from analytics.events e where e.anon_id = p_anon_id and e.ts > now() - interval '1 day';
  v_take := least(v_take, TRACK1_DEVICE_MIN - v_min, TRACK1_DEVICE_DAY - v_day);
  if v_take > 0 and me is not null then
    select count(*) into v_min from analytics.events e where e.user_id = me and e.ts > now() - interval '1 minute';
    v_take := least(v_take, TRACK1_ACCOUNT_MIN - v_min);
  elsif v_take > 0 then
    insert into public.gain_budgets as b (user_key, bucket, window_start, amount)
      values ('track1', 'guest_min', date_trunc('minute', now()), v_take)
      on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount
      returning amount into n;
    v_take := v_take - greatest(0, least(v_take, n - TRACK1_GUEST_MIN));
    if v_take > 0 then
      insert into public.gain_budgets as b (user_key, bucket, window_start, amount)
        values ('track1', 'guest_day', date_trunc('day', now(), 'UTC'), v_take)
        on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount
        returning amount into n;
      v_take := v_take - greatest(0, least(v_take, n - TRACK1_GUEST_DAY));
    end if;
  end if;
  if v_take <= 0 then return 0; end if;

  insert into analytics.events (anon_id, user_id, session_id, name, props, app_version)
  select p_anon_id, me, p_session_id, x.n, c.props, left(p_app_version, 24)
    from (select t.ev->>'n' as n, t.ev->'p' as p, t.ord
            from jsonb_array_elements(p_events) with ordinality as t(ev, ord)
           where jsonb_typeof(t.ev) = 'object' and ALLOW ? (t.ev->>'n')
           order by t.ord limit v_take) x
    cross join lateral (
      select coalesce(jsonb_object_agg(kv.k, case jsonb_typeof(kv.v)
                when 'string' then to_jsonb(left(regexp_replace(kv.v #>> '{}', '[[:cntrl:]]', '', 'g'), 40))
                when 'number' then to_jsonb(trim_scale(round(kv.v::numeric, 3)))
                else kv.v end), '{}'::jsonb) as props
        from jsonb_each(case when jsonb_typeof(x.p) = 'object' then x.p else '{}'::jsonb end) as kv(k, v)
       where (ALLOW -> x.n) ? kv.k
         and case jsonb_typeof(kv.v)
               when 'string' then position('@' in kv.v #>> '{}') = 0
               when 'number' then abs(kv.v::numeric) < 1e9
               when 'boolean' then true
               else false end) c
   order by x.ord;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.track_events_v1(uuid, uuid, text, jsonb) from public;
grant execute on function public.track_events_v1(uuid, uuid, text, jsonb) to anon, authenticated;   -- guests have no JWT (anonymous sign-in off)

-- =====================================================================================================================================
-- C. Daily totals for the dashboard: analytics.daily (kept for good: counts only, no ids), analytics.rollup(day), the tile views, and the
--   admin RPC. analytics.daily is tall: one row per (day, metric, dim). Rows a later day writes (ret_*, funnel_*, conv_*) sit on their
--   cohort's day. Metrics:
--     day totals    dau, dau_accounts, new (first event ever, within the 90 days kept), sessions, session_secs_p50, consents,
--                   screen_views (screen:<s>), fights / wins / quits (mode:<m>, map:<n>, node:<key>; fights = win + loss + draw),
--                   pack_opens (pack:<id>), shop_viewers, shop_views, offer_eligible / offer_views / offer_clicks (<offer>|<arm>, players),
--                   purchases (product:<id>), buyers, spend (currency:<c>), segment (<segment>: today's players by their last 28 days)
--     cohort rows   ret_d1 / ret_d7 / ret_d30 (new players of that day seen again on day N), funnel_d1 / _d7 / _d30 (steps reached by day N:
--                   cohort, tutorial_start, tut:<flow>/<step>, skip:<flow>/<step>, tutorial_done, first_win, map:<n>, pack, shop, purchase),
--                   conv_d7 / conv_d7_n (<offer>|<arm>: eligible players who bought the offer's product within 7 days / eligible players)
--   Limits: a player back after more than 90 days counts as new; consent off -> on makes a new device id (new player); per-day player counts
--   summed over days are player-days.
create table if not exists analytics.daily (
  day date not null,
  metric text not null,
  dim text not null default '',
  value numeric not null,
  primary key (day, metric, dim)
);
alter table analytics.daily enable row level security;   -- no policy on purpose
revoke all on analytics.daily from public, anon, authenticated;

create or replace function analytics.rollup(p_day date)
returns integer
language plpgsql set search_path = ''
as $$
declare
  today date := (now() at time zone 'UTC')::date;
  t0 timestamptz := p_day::timestamp at time zone 'UTC';
  t1 timestamptz := (p_day + 1)::timestamp at time zone 'UTC';
  VERSUS constant text[] := array['liveRanked', 'pvp', 'async', 'gauntlet', 'raidOffline', 'raidOnline'];
  k int;
  c date;
  c0 timestamptz;
  n bigint;
  total bigint := 0;
begin
  if p_day is null or p_day >= today then raise exception 'track1 rollup: % has not ended (UTC)', p_day; end if;
  if p_day < today - 59 then raise exception 'track1 rollup: % is too old (its 30-day cohort nears the 90-day purge)', p_day; end if;
  delete from analytics.daily where day = p_day and metric !~ '^(ret|funnel|conv)_';

  with d as (
    select e.anon_id, e.user_id, e.session_id, e.name, e.props,
           case when jsonb_typeof(e.props->'map') = 'number' then (e.props->>'map')::numeric::int end as map,
           case when e.props->>'node' ~ '^[a-z0-9]{1,6}-[0-9]{1,3}$' then e.props->>'node' end as node,
           case when e.props->>'mode' ~ '^[a-zA-Z]{1,16}$' then e.props->>'mode' end as mode
      from analytics.events e where e.ts >= t0 and e.ts < t1
  ), m (metric, dim, value) as (
              select 'dau'::text, ''::text, count(distinct d.anon_id)::numeric from d
    union all select 'dau_accounts', '', count(distinct d.user_id) from d
    union all select 'sessions', '', count(distinct d.session_id) from d
    union all select 'session_secs_p50', '', (percentile_cont(0.5) within group (order by s.secs))::numeric
                from (select d.session_id, max(case when jsonb_typeof(d.props->'secs') = 'number' then (d.props->>'secs')::numeric end) as secs
                        from d where d.name = 'session_end' group by d.session_id) s
    union all select 'new', '', count(*) from (select distinct d.anon_id from d) a
                where not exists (select 1 from analytics.events o where o.anon_id = a.anon_id and o.ts < t0)
    union all select 'consents', '', count(*) from d where d.name = 'consent'
    union all select 'screen_views', 'screen:' || (d.props->>'screen'), count(*) from d
                where d.name = 'screen_view' and d.props->>'screen' ~ '^[a-zA-Z0-9_-]{1,24}$' group by d.props->>'screen'
    union all select r.metric, g.dim, count(*) from d
                cross join lateral unnest(array['mode:' || d.mode,
                  case when d.mode = 'conquest' and d.map is not null then 'map:' || d.map end,
                  case when d.mode = 'conquest' and d.node is not null then 'node:' || d.node end]) as g(dim)
                cross join lateral unnest(array[
                  case when d.props->>'result' in ('win', 'loss', 'draw') then 'fights' end,
                  case when d.props->>'result' = 'win' then 'wins' end,
                  case when d.props->>'result' = 'quit' then 'quits' end]) as r(metric)
               where d.name = 'fight_end' and g.dim is not null and r.metric is not null
               group by r.metric, g.dim
    union all select 'pack_opens', 'pack:' || (d.props->>'pack'),
                     sum(case when jsonb_typeof(d.props->'count') = 'number' then greatest(1, least(100, (d.props->>'count')::numeric)) else 1 end)
                from d where d.name = 'pack_open' and d.props->>'pack' ~ '^[a-zA-Z0-9_:.-]{1,40}$' group by d.props->>'pack'
    union all select 'shop_viewers', '', count(distinct d.anon_id) from d where d.name = 'shop_view'
    union all select 'shop_views', '', count(*) from d where d.name = 'shop_view'
    union all select case d.name when 'offer_eligible' then 'offer_eligible' when 'offer_view' then 'offer_views' else 'offer_clicks' end,
                     (d.props->>'offer') || '|' || (d.props->>'arm'), count(distinct d.anon_id)
                from d where d.name in ('offer_eligible', 'offer_view', 'offer_click')
                 and d.props->>'offer' ~ '^[a-zA-Z0-9_:.-]{1,40}$' and d.props->>'arm' in ('show', 'holdout')
               group by 1, 2
    union all select 'purchases', 'product:' || (d.props->>'product'), count(*) from d
                where d.name = 'purchase' and d.props->>'product' ~ '^[a-zA-Z0-9_:.-]{1,40}$' group by d.props->>'product'
    union all select 'buyers', '', count(distinct d.anon_id) from d where d.name = 'purchase'
    union all select 'spend', 'currency:' || (d.props->>'currency'),
                     sum(case when jsonb_typeof(d.props->'price') = 'number' then (d.props->>'price')::numeric end)
                from d where d.name = 'purchase' and d.props->>'currency' ~ '^[a-z]{1,12}$' group by d.props->>'currency'
    union all select 'segment', s.segment, count(*) from (
                select case
                  when count(distinct e.session_id) < 3 then 'new'
                  when count(*) filter (where e.name = 'fight_end' and e.props->>'mode' = any (VERSUS)) >= 5
                   and count(*) filter (where e.name = 'fight_end' and e.props->>'mode' = any (VERSUS))
                       >= 0.3 * count(*) filter (where e.name = 'fight_end') then 'competitor'
                  when count(*) filter (where e.name = 'pack_open') >= 5
                    or count(*) filter (where e.name = 'screen_view' and e.props->>'screen' in ('codex', 'deck', 'nest', 'inventory')) >= 15
                    then 'collector'
                  when count(distinct e.props->>'map') filter (where e.name = 'fight_start') >= 6
                    or count(distinct e.props->>'mode') filter (where e.name = 'fight_start') >= 4 then 'explorer'
                  else 'casual' end as segment
                  from analytics.events e
                 where e.ts >= t1 - interval '28 days' and e.ts < t1 and e.anon_id in (select d.anon_id from d)
                 group by e.anon_id) s
               group by s.segment
  )
  insert into analytics.daily (day, metric, dim, value)
  select p_day, m.metric, m.dim, m.value from m where m.value is not null
  on conflict (day, metric, dim) do update set value = excluded.value;
  get diagnostics n = row_count; total := total + n;

  -- Cohorts whose day-N window ends today: retention and the funnel at N = 1, 7, 30.
  foreach k in array array[1, 7, 30] loop
    c := p_day - k;
    c0 := c::timestamp at time zone 'UTC';
    with cohort as (
      select distinct a.anon_id from analytics.events a
       where a.ts >= c0 and a.ts < c0 + interval '1 day'
         and not exists (select 1 from analytics.events o where o.anon_id = a.anon_id and o.ts < c0)
    ), steps as (
      select distinct e.anon_id, s.step
        from analytics.events e
        join cohort on cohort.anon_id = e.anon_id
        cross join lateral (select case when e.props->>'flow' ~ '^[a-zA-Z0-9_-]{1,16}$' then e.props->>'flow' else 'main' end
                                   || '/' || (e.props->>'step') as label) l
        cross join lateral unnest(array[
          case when e.name = 'tutorial_step' then 'tutorial_start' end,
          case when e.name = 'tutorial_step' and e.props->>'step' ~ '^[a-zA-Z0-9_.-]{1,24}$' then 'tut:' || l.label end,
          case when e.name = 'tutorial_step' and e.props->'skip' = 'true'::jsonb and e.props->>'step' ~ '^[a-zA-Z0-9_.-]{1,24}$'
               then 'skip:' || l.label end,
          case when e.name = 'tutorial_step' and e.props->'done' = 'true'::jsonb then 'tutorial_done' end,
          case when e.name = 'fight_end' and e.props->>'result' = 'win' then 'first_win' end,
          case when e.name = 'fight_start' and e.props->>'mode' = 'conquest' and jsonb_typeof(e.props->'map') = 'number'
               then 'map:' || ((e.props->>'map')::numeric::int) end,
          case when e.name = 'pack_open' then 'pack' end,
          case when e.name = 'shop_view' then 'shop' end,
          case when e.name = 'purchase' then 'purchase' end]) as s(step)
       where e.ts >= c0 and e.ts < t1 and s.step is not null
    ), r (metric, dim, value) as (
              select 'ret_d' || k, '', count(*)::numeric from cohort
                where exists (select 1 from analytics.events x where x.anon_id = cohort.anon_id and x.ts >= t0 and x.ts < t1)
    union all select 'funnel_d' || k, 'cohort', count(*) from cohort
    union all select 'funnel_d' || k, steps.step, count(*) from steps group by steps.step
    )
    insert into analytics.daily (day, metric, dim, value)
    select c, r.metric, r.dim, r.value from r
    on conflict (day, metric, dim) do update set value = excluded.value;
    get diagnostics n = row_count; total := total + n;
  end loop;

  -- Offer A/B (the holdout is the control): of the players eligible for an offer on day p_day - 7, how many bought its product within 7 days.
  c := p_day - 7;
  c0 := c::timestamp at time zone 'UTC';
  with el as (
    select e.anon_id, (e.props->>'offer') || '|' || (e.props->>'arm') as dim,
           exists (select 1 from analytics.events p
                    where p.anon_id = e.anon_id and p.name = 'purchase' and p.props->>'product' = e.props->>'product'
                      and p.ts >= e.ts and p.ts < t1) as bought
      from analytics.events e
     where e.name = 'offer_eligible' and e.ts >= c0 and e.ts < c0 + interval '1 day'
       and e.props->>'offer' ~ '^[a-zA-Z0-9_:.-]{1,40}$' and e.props->>'arm' in ('show', 'holdout')
  ), r (metric, dim, value) as (
              select 'conv_d7_n', el.dim, count(distinct el.anon_id)::numeric from el group by el.dim
    union all select 'conv_d7', el.dim, count(distinct el.anon_id) filter (where el.bought) from el group by el.dim
  )
  insert into analytics.daily (day, metric, dim, value)
  select c, r.metric, r.dim, r.value from r
  on conflict (day, metric, dim) do update set value = excluded.value;
  get diagnostics n = row_count; total := total + n;
  return total;
end $$;
revoke all on function analytics.rollup(date) from public, anon, authenticated;

-- The dashboard tiles (docs/design/track1-2026-12-09.md, "Dashboard"). The Data dashboard artifact's numbers come from
-- "select * from analytics.tile_<name>", run read-only by Claude; admins can also call public.analytics_dashboard_v1.
create or replace view analytics.tile_activity with (security_invoker = true) as
select day,
       max(value) filter (where metric = 'dau')              as players,
       max(value) filter (where metric = 'dau_accounts')     as accounts,
       max(value) filter (where metric = 'new')              as new_players,
       max(value) filter (where metric = 'sessions')         as sessions,
       max(value) filter (where metric = 'session_secs_p50') as session_secs_p50,
       max(value) filter (where metric = 'consents')         as consents
  from analytics.daily
 where dim = '' and metric in ('dau', 'dau_accounts', 'new', 'sessions', 'session_secs_p50', 'consents')
 group by day;

create or replace view analytics.tile_retention with (security_invoker = true) as
select day as cohort_day,
       max(value) filter (where metric = 'new')     as new_players,
       max(value) filter (where metric = 'ret_d1')  as d1,
       max(value) filter (where metric = 'ret_d7')  as d7,
       max(value) filter (where metric = 'ret_d30') as d30,
       round(100 * max(value) filter (where metric = 'ret_d1')  / nullif(max(value) filter (where metric = 'new'), 0), 1) as d1_pct,
       round(100 * max(value) filter (where metric = 'ret_d7')  / nullif(max(value) filter (where metric = 'new'), 0), 1) as d7_pct,
       round(100 * max(value) filter (where metric = 'ret_d30') / nullif(max(value) filter (where metric = 'new'), 0), 1) as d30_pct
  from analytics.daily
 where dim = '' and metric in ('new', 'ret_d1', 'ret_d7', 'ret_d30')
 group by day;

create or replace view analytics.tile_funnel with (security_invoker = true) as      -- cohorts of the last 60 days
select metric as funnel, dim as step, sum(value) as players,
       round(100 * sum(value) / nullif(sum(sum(value)) filter (where dim = 'cohort') over (partition by metric), 0), 1) as pct_of_new
  from analytics.daily
 where metric in ('funnel_d1', 'funnel_d7', 'funnel_d30') and day >= (now() at time zone 'UTC')::date - 60
 group by metric, dim;

create or replace view analytics.tile_winrate with (security_invoker = true) as     -- road fights, last 28 days
select split_part(dim, ':', 2) as node,
       coalesce(sum(value) filter (where metric = 'fights'), 0) as fights,
       coalesce(sum(value) filter (where metric = 'wins'), 0)   as wins,
       coalesce(sum(value) filter (where metric = 'quits'), 0)  as quits,
       round(100 * coalesce(sum(value) filter (where metric = 'wins'), 0) / nullif(sum(value) filter (where metric = 'fights'), 0), 1) as win_pct
  from analytics.daily
 where dim like 'node:%' and metric in ('fights', 'wins', 'quits') and day >= (now() at time zone 'UTC')::date - 28
 group by dim;

create or replace view analytics.tile_shop with (security_invoker = true) as
select day,
       max(value) filter (where metric = 'shop_viewers') as shop_viewers,
       max(value) filter (where metric = 'buyers')       as buyers,
       sum(value) filter (where metric = 'purchases')    as purchases,
       sum(value) filter (where metric = 'pack_opens')   as packs_opened,
       round(100 * max(value) filter (where metric = 'buyers') / nullif(max(value) filter (where metric = 'shop_viewers'), 0), 1) as buyer_pct
  from analytics.daily
 where metric in ('shop_viewers', 'buyers', 'purchases', 'pack_opens')
 group by day;

create or replace view analytics.tile_offers with (security_invoker = true) as      -- last 28 days; compare an offer's show arm with its holdout
select split_part(dim, '|', 1) as offer, split_part(dim, '|', 2) as arm,
       sum(value) filter (where metric = 'offer_eligible') as eligible_player_days,
       sum(value) filter (where metric = 'offer_views')    as viewer_days,
       sum(value) filter (where metric = 'offer_clicks')   as clicker_days,
       sum(value) filter (where metric = 'conv_d7_n')      as eligible_d7,
       sum(value) filter (where metric = 'conv_d7')        as bought_d7,
       round(100 * sum(value) filter (where metric = 'conv_d7') / nullif(sum(value) filter (where metric = 'conv_d7_n'), 0), 2) as conv_d7_pct
  from analytics.daily
 where metric in ('offer_eligible', 'offer_views', 'offer_clicks', 'conv_d7_n', 'conv_d7')
   and day >= (now() at time zone 'UTC')::date - 28
 group by dim;

create or replace view analytics.tile_segments with (security_invoker = true) as
select day, dim as segment, value as players from analytics.daily where metric = 'segment';

create or replace function public.analytics_dashboard_v1(p_days integer default 35)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  d0 date := (now() at time zone 'UTC')::date - least(greatest(coalesce(p_days, 35), 1), 400);
begin
  if not public.is_app_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return jsonb_build_object(
    'activity',  (select coalesce(jsonb_agg(to_jsonb(t) order by t.day), '[]'::jsonb) from analytics.tile_activity t where t.day >= d0),
    'retention', (select coalesce(jsonb_agg(to_jsonb(t) order by t.cohort_day), '[]'::jsonb) from analytics.tile_retention t where t.cohort_day >= d0),
    'funnel',    (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from analytics.tile_funnel t),
    'winrate',   (select coalesce(jsonb_agg(to_jsonb(t) order by t.node), '[]'::jsonb) from analytics.tile_winrate t),
    'shop',      (select coalesce(jsonb_agg(to_jsonb(t) order by t.day), '[]'::jsonb) from analytics.tile_shop t where t.day >= d0),
    'offers',    (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from analytics.tile_offers t),
    'segments',  (select coalesce(jsonb_agg(to_jsonb(t) order by t.day), '[]'::jsonb) from analytics.tile_segments t where t.day >= d0));
end $$;
revoke all on function public.analytics_dashboard_v1(integer) from public, anon;
grant execute on function public.analytics_dashboard_v1(integer) to authenticated;   -- refuses everyone but admins (is_app_admin)

-- =====================================================================================================================================
-- D. The 90-day purge and "Delete my stats".
--   analytics.purge(): raw events older than 90 days, and the 'track1' guest counters older than 2 days. Daily totals stay (counts only).
--   public.analytics_forget_v1(anon_id): deletes this device's events and, for a signed-in caller, every event of the account. A guest
--   can name only its own device id (a random uuid kept on the device, never shown to anyone). Totals already rolled up stay (no ids in them).
create or replace function analytics.purge()
returns integer
language plpgsql set search_path = ''
as $$
declare n bigint;
begin
  delete from analytics.events where ts < now() - interval '90 days';
  get diagnostics n = row_count;
  delete from public.gain_budgets where user_key = 'track1' and window_start < now() - interval '2 days';
  return n;
end $$;
revoke all on function analytics.purge() from public, anon, authenticated;

create or replace function public.analytics_forget_v1(p_anon_id uuid)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  n bigint;
begin
  if p_anon_id is null and me is null then return 0; end if;
  delete from analytics.events e where e.anon_id = p_anon_id or (me is not null and e.user_id = me);
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.analytics_forget_v1(uuid) from public;
grant execute on function public.analytics_forget_v1(uuid) to anon, authenticated;

-- =====================================================================================================================================
-- E. Nightly jobs with pg_cron (available 1.6.4, not installed: read 2026-12-09). Jobs run as postgres, times in UTC; a named job is
--   replaced when scheduled again. A missed night: run "select analytics.rollup('<day>');" for it (up to 59 days back; days run in order).
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
select cron.schedule('track1-rollup', '20 0 * * *', $job$select analytics.rollup((now() at time zone 'UTC')::date - 1)$job$);
select cron.schedule('track1-purge', '40 0 * * *', $job$select analytics.purge()$job$);

-- =====================================================================================================================================
-- The rollback drops every collected event and daily total (export the tiles first if they matter). pg_cron stays installed;
-- "drop extension pg_cron;" only if cron.job holds no other job.
-- Rollback (all sections):
--   select cron.unschedule('track1-rollup');
--   select cron.unschedule('track1-purge');
--   drop function if exists public.track_events_v1(uuid, uuid, text, jsonb);
--   drop function if exists public.analytics_forget_v1(uuid);
--   drop function if exists public.analytics_dashboard_v1(integer);
--   drop schema if exists analytics cascade;
--   delete from public.gain_budgets where user_key = 'track1';

-- Check (read-only, after apply):
--   select has_function_privilege('anon', 'public.track_events_v1(uuid, uuid, text, jsonb)', 'execute') as guest_track,        -- true
--          has_function_privilege('anon', 'public.analytics_dashboard_v1(integer)', 'execute') as guest_dashboard,            -- false
--          has_function_privilege('authenticated', 'analytics.rollup(date)', 'execute') as player_rollup,                    -- false
--          has_schema_privilege('anon', 'analytics', 'usage') as guest_schema,                                                -- false
--          has_schema_privilege('authenticated', 'analytics', 'usage') as player_schema,                                      -- false
--          (select relrowsecurity from pg_class where oid = 'analytics.events'::regclass) as events_rls,                     -- true
--          (select count(*) from cron.job where jobname like 'track1-%') as cron_jobs;                                        -- 2

-- The write check below: a guest batch (allow-list, props cleaning, no read, no direct insert), the per-device limit, a signed-in row
-- (user_id from the JWT), the admin RPC refusing a player, Delete my stats, the rollup on back-dated probe rows (day totals, D1 retention,
-- funnel, win rate), the purge, and a refused rollup of today. Probe ids are fresh uuids; the final raise undoes everything it wrote.
-- Check (rolled back: ends in an exception):
--   do $$
--   declare
--     a uuid := gen_random_uuid(); s uuid := gen_random_uuid(); b uuid := gen_random_uuid(); old uuid := gen_random_uuid();
--     u uuid; n int; j jsonb; res text := '';
--     d2 timestamptz := ((now() at time zone 'UTC')::date - 2)::timestamp at time zone 'UTC' + interval '12 hours';
--     d1 timestamptz := ((now() at time zone 'UTC')::date - 1)::timestamp at time zone 'UTC' + interval '12 hours';
--   begin
--     perform set_config('request.jwt.claims', '', true);
--     set local role anon;
--     n := public.track_events_v1(a, s, 'probe', '[{"n":"session_start","p":{"first":true,"lang":"en","email":"x@y.z","platform":"web"}},
--       {"n":"evil_event","p":{"x":1}},
--       {"n":"fight_end","p":{"mode":"conquest","map":3,"node":"3-2","result":"win","turns":9,"note":"free text","who":"a@b.c"}},
--       {"n":"screen_view","p":{"screen":"abcdefghijabcdefghijabcdefghijabcdefghijabcdefghij"}},
--       {"n":"session_end","p":{"secs":1e30}}]'::jsonb);
--     res := res || 'guest batch stored ' || n || ' (want 4); ';
--     begin perform count(*) from analytics.events; res := res || 'guest READ events (open!); ';
--     exception when insufficient_privilege then res := res || 'guest read refused (ok); '; end;
--     begin insert into analytics.events (anon_id, session_id, name) values (a, s, 'consent'); res := res || 'guest direct insert ACCEPTED (open!); ';
--     exception when insufficient_privilege then res := res || 'guest direct insert refused (ok); '; end;
--     n := public.track_events_v1(a, s, 'probe', (select jsonb_agg(jsonb_build_object('n', 'screen_view', 'p', jsonb_build_object('screen', 'home'))) from generate_series(1, 70)));
--     res := res || 'batch of 70 stored ' || n || ' (want 50); ';
--     n := public.track_events_v1(a, s, 'probe', (select jsonb_agg(jsonb_build_object('n', 'screen_view', 'p', jsonb_build_object('screen', 'home'))) from generate_series(1, 20)));
--     res := res || 'next call stored ' || n || ' (want 6: 60 a minute); ';
--     reset role;
--     select e.props into j from analytics.events e where e.anon_id = a and e.name = 'session_start';
--     res := res || 'session_start props ' || j::text || ' (no email); ';
--     select e.props into j from analytics.events e where e.anon_id = a and e.name = 'fight_end';
--     res := res || 'fight_end props ' || j::text || ' (no note, no who); ';
--     res := res || 'screen cut to ' || (select char_length(e.props->>'screen') from analytics.events e where e.anon_id = a and e.name = 'screen_view' order by e.id limit 1) || ' (want 40); ';
--     res := res || 'huge number dropped ' || (select (e.props = '{}'::jsonb)::text from analytics.events e where e.anon_id = a and e.name = 'session_end') || ' (want true); ';
--     res := res || 'guest user_id null ' || (select bool_and(e.user_id is null)::text from analytics.events e where e.anon_id = a) || '; ';
--     select x.id into u from auth.users x where not exists (select 1 from public.app_admins ad where ad.user_id = x.id) limit 1;
--     if u is not null then
--       perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
--       set local role authenticated;
--       n := public.track_events_v1(b, s, 'probe', '[{"n":"consent","p":{"v":"2026-12"}}]'::jsonb);
--       begin j := public.analytics_dashboard_v1(7); res := res || 'dashboard READ by a non-admin (open!); ';
--       exception when insufficient_privilege then res := res || 'dashboard refused a non-admin (ok); '; end;
--       reset role;
--       res := res || 'account row user_id from JWT ' || exists (select 1 from analytics.events e where e.anon_id = b and e.user_id = u)::text || '; ';
--     end if;
--     perform set_config('request.jwt.claims', '', true);
--     set local role anon;
--     n := public.analytics_forget_v1(a);
--     res := res || 'forget deleted ' || n || ' (want 60); ';
--     reset role;
--     a := gen_random_uuid();
--     insert into analytics.events (ts, anon_id, session_id, name, props) values
--       (d2, a, s, 'session_start', '{"first":true}'), (d2, a, s, 'tutorial_step', '{"flow":"main","step":"1"}'),
--       (d2, a, s, 'fight_start', '{"mode":"conquest","map":1,"node":"1-1"}'), (d2, a, s, 'fight_end', '{"mode":"conquest","map":1,"node":"1-1","result":"win"}'),
--       (d1, a, s, 'fight_start', '{"mode":"conquest","map":2,"node":"2-1"}'), (d1, a, s, 'fight_end', '{"mode":"conquest","map":2,"node":"2-1","result":"loss"}'),
--       (now() - interval '91 days', old, s, 'session_start', '{}');
--     n := analytics.rollup((now() at time zone 'UTC')::date - 2);
--     n := n + analytics.rollup((now() at time zone 'UTC')::date - 1);
--     res := res || 'rollups wrote ' || n || ' rows; ';
--     res := res || 'node 1-1 wins ' || coalesce((select value::text from analytics.daily where day = (now() at time zone 'UTC')::date - 2 and metric = 'wins' and dim = 'node:1-1'), 'none') || '; ';
--     res := res || 'D1 retention row ' || coalesce((select value::text from analytics.daily where day = (now() at time zone 'UTC')::date - 2 and metric = 'ret_d1' and dim = ''), 'none') || ' (>= 1); ';
--     res := res || 'funnel_d1 map:2 ' || coalesce((select value::text from analytics.daily where day = (now() at time zone 'UTC')::date - 2 and metric = 'funnel_d1' and dim = 'map:2'), 'none') || ' (>= 1); ';
--     res := res || 'tile_winrate 2-1 fights ' || coalesce((select fights::text from analytics.tile_winrate where node = '2-1'), 'none') || '; ';
--     n := analytics.purge();
--     res := res || 'purge removed ' || n || ' (>= 1), probe rows left ' || (select count(*) from analytics.events where anon_id = a) || ' (want 6); ';
--     begin perform analytics.rollup((now() at time zone 'UTC')::date); res := res || 'rollup of today ACCEPTED; ';
--     exception when others then res := res || 'rollup of today refused (ok); '; end;
--     raise exception 'TRACK1: %', res;
--   end $$;
