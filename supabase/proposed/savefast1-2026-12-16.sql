-- SAVEFAST1 (2026-12-16), objective B6 (server calls p95 <= 500 ms, no UI wait on a save). Status: APPLIED 2026-12-16 17:00 SGT (owner 16:57 "Apply.").
-- Waits for the owner's "apply it" (decision SAVEFAST1-1). Notes: supabase/proposed/savefast1-2026-12-16.md.
-- Tested on a local Postgres 16 only: bash tools/savefast1/check_local.sh (results in docs/design/savefast1-log-2026-12-16.md).
--
-- What: one light function. A progress save today is two requests: a read of the merged lists (~42 KB for the largest player), then
-- the whole blob (up to 82 KB) uploaded again. From the edge logs, each ~15 KB costs one more ~240 ms round trip from Singapore.
-- With this function, a save sends only the keys that changed, in one request (a fight: ~5-25 KB; a Codex visit: the seen list).
--
-- Safety:
--   * security invoker: it runs as the player, so the RLS policy "update own progress" and the guard_progress_shrink trigger apply
--     exactly as for the client's own update (a lower score is refused and logged in player_progress_refused).
--   * only the caller's own row: profile_id = (select auth.uid()).
--   * conditional on updated_at = p_expect: a row another device moved is not written (null comes back; the client then reads, merges and
--     writes as before).
--   * anon and public cannot call it; authenticated can.
-- No table, column, policy or row changes, so there is no backup table.
-- Client: SAVEFAST1 works before and after (rpcMissing: the whole blob goes as one conditional update, as today's fallback).

create or replace function public.progress_patch_v2(p_set jsonb, p_unset text[], p_expect timestamptz, p_at timestamptz)
returns timestamptz
language sql
security invoker
set search_path = ''
as $$
  update public.player_progress
     set data = (data || p_set) - coalesce(p_unset, '{}'::text[]),
         updated_at = p_at
   where profile_id = (select auth.uid())
     and updated_at = p_expect
     and jsonb_typeof(p_set) = 'object'
  returning updated_at;
$$;

revoke all on function public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz) from public, anon;
grant execute on function public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz) to authenticated;

comment on function public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz) is
  'SAVEFAST1 2026-12-16: a progress save sends only its changed keys; writes the caller''s row only while it still carries p_expect; returns the row''s updated_at (p_at when written), null when no row matched';

-- Read-back after apply (read-only):
--   select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public' and p.proname = 'progress_patch_v2';                          -- prosecdef false, {search_path=""}
--   select has_function_privilege('anon', 'public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz)', 'execute'),
--          has_function_privilege('authenticated', 'public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz)', 'execute'); -- false, true
-- Then get_advisors (security, performance) and the edge logs for POST /rest/v1/rpc/progress_patch_v2 (status 200, origin_time).
--
-- Rollback: drop function if exists public.progress_patch_v2(jsonb, text[], timestamptz, timestamptz);
