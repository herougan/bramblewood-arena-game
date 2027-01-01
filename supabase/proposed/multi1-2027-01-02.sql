-- PROPOSAL, NOT RUN (2027-01-02, package MULTI1). Waits for the owner's "apply it".
-- Why: the ranked search cannot say whether anybody else is there. With this it can: "2 players looking" or "nobody now", before you wait 17 s.
-- What it gives away: one number. No id, no name, no rating. Signed-in players only, as the queue itself.
-- FIRST check the queue's table and its time column (read only): the name below is a guess from cancel_ranked_queue; the live definition is not in this repository.
--   select pg_get_functiondef('public.find_ranked_match'::regproc);
create or replace function public.ranked_queue_size() returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.ranked_queue q where q.updated_at > now() - interval '15 seconds' and q.profile_id <> (select auth.uid());
$$;
revoke all on function public.ranked_queue_size() from public, anon;
grant execute on function public.ranked_queue_size() to authenticated;
-- Undo: drop function public.ranked_queue_size();
