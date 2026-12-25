-- RANK2 rollback: takes supabase/proposed/20261225_rank2.sql back out. Every rank, group and month's record goes with it; nothing else is touched
-- (profiles.rating and live_matches are never written by RANK2). The client falls back to the rank on each device by itself.
drop trigger if exists rank_live_done on public.live_matches;
drop table if exists public.rank_events, public.rank_history, public.rank_groups, public.player_ranks, public.rank_config cascade;
do $$ declare f record; begin
  for f in select p.oid::regprocedure sig from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('rank_sig','rank_tier','rank_step_index','rank_floor','rank_expect','rank_fight','rank_run_dist',
    'rank_expect_run','rank_mean','rank_need','rank_target','rank_new','rank_shown','rank_apply','rank_season','rank_month','rank_row','rank_write','rank_lapse','rank_who','rank_start','rank_report','rank_home','rank_live_done') loop
    execute format('drop function if exists %s cascade', f.sig);
  end loop;
end $$;
delete from public.gain_budgets where bucket like 'rank-start-%';
