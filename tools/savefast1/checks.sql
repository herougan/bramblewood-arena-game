-- SAVEFAST1 (2026-12-16): checks for supabase/proposed/savefast1-2026-12-16.sql on the LOCAL mock (tools/savefast1/mock.sql). One "SAVEFAST1 ..." line each.
\set u1 '11111111-1111-1111-1111-111111111111'
\set u2 '22222222-2222-2222-2222-222222222222'
select 'SAVEFAST1 function present: ' || (to_regprocedure('public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz)') is not null)::text;
select 'SAVEFAST1 security invoker, fixed search_path: ' || coalesce((select (not prosecdef)::text || ' ' || coalesce(array_to_string(proconfig, ','), '-') from pg_proc where proname = 'progress_patch_v2'), 'n/a');
select 'SAVEFAST1 anon may execute: ' || coalesce(has_function_privilege('anon', 'public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz)', 'execute')::text, 'n/a')
  || ', authenticated may execute: ' || coalesce(has_function_privilege('authenticated', 'public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz)', 'execute')::text, 'n/a')
  where to_regprocedure('public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz)') is not null;
-- the rest only when the function is there
select to_regprocedure('public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz)') is not null as has_fn \gset
\if :has_fn
begin;
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', :'u1')::text, true);
-- 1. a fight's save: two keys changed, one dropped, conditional on the stamp the client holds (JS toISOString spelling)
select 'SAVEFAST1 patch with the right stamp returns p_at: ' || (public.progress_patch_v2(jsonb_build_object('bramblewood_quests_v1', 'Q2', 'bramblewood_stats', 'S2'), array['bramblewood_dialogue_flags_v1'],
  '2026-12-16T01:10:33.475Z', '2026-12-16T02:00:00.000Z') = '2026-12-16T02:00:00.000Z')::text;
select 'SAVEFAST1 merged: changed keys set, dropped key gone, untouched kept: ' || (data->>'bramblewood_quests_v1' = 'Q2' and data->>'bramblewood_stats' = 'S2' and not data ? 'bramblewood_dialogue_flags_v1'
  and length(data->>'bramblewood_arena_seen') > 10000 and length(data->>'bramblewood_cosmetics') = 13400)::text from public.player_progress where profile_id = :'u1';
-- 2. a stale stamp (another device wrote): nothing written, null back
select 'SAVEFAST1 a stale stamp writes nothing: ' || (public.progress_patch_v2('{"bramblewood_quests_v1":"Q3"}', '{}', '2026-12-16T01:10:33.475Z', '2026-12-16T03:00:00.000Z') is null)::text
  || ' (row still Q2: ' || ((select data->>'bramblewood_quests_v1' from public.player_progress where profile_id = :'u1') = 'Q2')::text || ')';
-- 3. another player's row: the caller's own row only
select 'SAVEFAST1 another player''s row is never touched: ' || (public.progress_patch_v2('{"bramblewood_quests_v1":"HACK"}', '{}', '2026-12-15T09:00:00.123456+00:00', '2026-12-16T03:00:00.000Z') is null)::text;
-- 4. the shrink guard: a blob with less progress keeps the old row (the old stamp comes back) and is logged as refused
select 'SAVEFAST1 shrink refused by guard_progress_shrink: ' || (public.progress_patch_v2(jsonb_build_object('bramblewood_conquest_progress_v1', '{"completed":["m1:0-1"]}'), '{}',
  '2026-12-16T02:00:00.000Z', '2026-12-16T04:00:00.000Z') = '2026-12-16T02:00:00.000Z')::text;
-- 5. a null or non-object set writes nothing
select 'SAVEFAST1 null / array set writes nothing: ' || (public.progress_patch_v2(null, '{}', '2026-12-16T02:00:00.000Z', '2026-12-16T05:00:00.000Z') is null
  and public.progress_patch_v2('[1]', '{}', '2026-12-16T02:00:00.000Z', '2026-12-16T05:00:00.000Z') is null)::text;
reset role;
select 'SAVEFAST1 after: u1 conquest still 40 cleared: ' || (jsonb_array_length(((data->>'bramblewood_conquest_progress_v1')::jsonb)->'completed') = 40)::text
  || ', u2 untouched: ' || ((select data->>'bramblewood_quests_v1' from public.player_progress where profile_id = :'u2') <> 'HACK')::text
  || ', refused logged: ' || (select count(*) from public.player_progress_refused)::text from public.player_progress where profile_id = :'u1';
rollback;
-- 6. anon is refused
begin; set local role anon;
do $$ begin perform public.progress_patch_v2('{}', '{}', now(), now()); raise notice 'SAVEFAST1 anon call: ALLOWED (bad)'; exception when insufficient_privilege then raise notice 'SAVEFAST1 anon call: permission denied (good)'; end $$;
rollback;
\endif
