-- SAVEFAST1 (2026-12-16): before / after plans and request sizes on the LOCAL mock, as the signed-in player u1 (RLS on).
\set u1 '11111111-1111-1111-1111-111111111111'
begin; set local role authenticated; select set_config('request.jwt.claims', json_build_object('sub', :'u1')::text, true) \g /dev/null
\echo '-- BEFORE (today) push step 1: read the merged lists'
explain (costs off) select data->>'bramblewood_arena_discovered' m0, data->>'bramblewood_raid_claims_v1' m1, data->>'bramblewood_card_stats_v1' m2, data->>'bramblewood_arena_seen' m3,
  data->>'bramblewood_cosmetics' m4, data->>'bramblewood_profile' m5, data->>'bramblewood_stats' m6 from public.player_progress where profile_id = :'u1';
\echo '-- BEFORE push step 2: the whole blob (PostgREST upsert)'
explain (costs off) insert into public.player_progress(profile_id, data, updated_at) values (:'u1', '{}', now()) on conflict (profile_id) do update set data = excluded.data, updated_at = excluded.updated_at;
\echo '-- AFTER: one statement (progress_patch_v2 body)'
explain (costs off) update public.player_progress set data = (data || '{}'::jsonb) - '{}'::text[], updated_at = now()
  where profile_id = (select auth.uid()) and updated_at = '2026-12-16T01:10:33.475Z' and jsonb_typeof('{}'::jsonb) = 'object';
select 'SAVEFAST1 bytes, before: merged-list read ' || length(json_build_object('m0', data->>'bramblewood_arena_discovered', 'm2', data->>'bramblewood_card_stats_v1', 'm3', data->>'bramblewood_arena_seen',
    'm4', data->>'bramblewood_cosmetics', 'm6', data->>'bramblewood_stats')::text) || ' down + whole blob ' || length(json_build_object('profile_id', profile_id, 'data', data, 'updated_at', updated_at)::text) || ' up (2 requests)'
  || '; after (a fight: conquest, card stats, xp, stats, quests changed): ' || length(json_build_object('p_set', jsonb_build_object('bramblewood_conquest_progress_v1', data->'bramblewood_conquest_progress_v1',
    'bramblewood_card_stats_v1', data->'bramblewood_card_stats_v1', 'bramblewood_player_xp_v1', data->'bramblewood_player_xp_v1', 'bramblewood_stats', data->'bramblewood_stats', 'bramblewood_quests_v1', data->'bramblewood_quests_v1'),
    'p_unset', '{}'::text[], 'p_expect', updated_at, 'p_at', updated_at)::text) || ' up (1 request)' from public.player_progress where profile_id = :'u1';
rollback;
begin; set local role anon;
\echo '-- card_overrides full read: BEFORE (with deleted_snapshot) and AFTER (without); same plan, the width is what changes'
explain (costs off, verbose) select id, data, deleted, deleted_snapshot, updated_at from public.card_overrides;
explain (costs off, verbose) select id, data, deleted, updated_at from public.card_overrides;
select 'SAVEFAST1 card_overrides response bytes: before ' || (select length(json_agg(t)::text) from (select id, data, deleted, deleted_snapshot, updated_at from public.card_overrides) t)
  || ', after ' || (select length(json_agg(t)::text) from (select id, data, deleted, updated_at from public.card_overrides) t);
rollback;
