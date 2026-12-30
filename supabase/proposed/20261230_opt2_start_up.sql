-- OPT2 (2026-12-30), burn-down O10. PROPOSED, NOT RUN: waits for the owner's "apply it" (decision OPT2-1).
-- Design: docs/design/opt2-2026-12-30.md. Rollback: 20261230_opt2_start_up-rollback.sql.
-- Proof on a throwaway local Postgres, never the live project: bash supabase/proposed/opt2-check/check_local.sh
--
-- What: one read function for the game's start and for coming back to the tab. Today a signed-in page load sends 19 requests, five of them in a
-- row (profile, wallet, cards owned, decks, progress); from Singapore each costs one to three trips of 240 ms. This answers them in one request.
-- p_have says which version the device already holds; a part that has not changed comes back as its version only.
--
-- Safety
--   * security invoker: it runs as the caller, so the row rules and column grants of today decide every row. It has no way to name another player.
--   * stable, no write. search_path is fixed. A broken p_have counts as "I have nothing", never as an error.
--   * a guest (anon) gets the card changes and the notices only: is_app_admin() is not callable by anon and is not called.
-- No table, column, policy, grant on a table or row changes, so there is no backup table.
-- The game works before and after: while the function is missing (PGRST202) it sends today's requests.
--
-- p_have: {cards: "<newest updated_at held>", notice: <last world_events id>, unlocks: "<h>", decks: "<h>", progress: "<updated_at>"}
-- p_want: null = every part, else some of cards, notices, me, unlocks, decks, progress, social
-- Answer: {v, now,
--   cards:   {at: newest updated_at, old: how many rows are not newer than p_have.cards, rows: [the newer ones]}
--            (the device knows how many rows it held: old + the returned ones it knew must equal that, else a row was removed: ask for all)
--   notices: [world_events rows]
--   me:      {profile, admin, wallet}
--   unlocks: {h, rows?}, decks: {h, rows?}: rows only when h differs. h is worked out the same way in bramblewood-start.js
--   progress:{at, data?} or null (no row), social: {rows, people, invites}}

create or replace function public.start_up_v1(p_have jsonb default '{}'::jsonb, p_want text[] default null)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  uid  uuid := auth.uid();
  have jsonb := case when jsonb_typeof(p_have) = 'object' then p_have else '{}'::jsonb end;
  res  jsonb := jsonb_build_object('v', 1, 'now', now());
  part jsonb;
  t    timestamptz;
  n    bigint;
  h    text;
begin
  if p_want is null or 'cards' = any(p_want) then
    begin t := (have ->> 'cards')::timestamptz; exception when others then t := null; end;
    select jsonb_build_object(
             'at', max(c.updated_at),
             'old', count(*) filter (where c.updated_at <= t),
             'rows', coalesce(jsonb_agg(
                 jsonb_build_object('id', c.id, 'data', c.data, 'deleted', c.deleted, 'updated_at', c.updated_at)
                 || case when c.deleted and not starts_with(c.id, '__cfg:') then jsonb_build_object('deleted_snapshot', c.deleted_snapshot) else '{}'::jsonb end
                 order by c.id) filter (where t is null or c.updated_at > t), '[]'::jsonb))
      into part from public.card_overrides c;
    res := res || jsonb_build_object('cards', part);
  end if;

  if p_want is null or 'notices' = any(p_want) then
    begin n := nullif((have ->> 'notice')::bigint, 0); exception when others then n := null; end;
    select coalesce(jsonb_agg(to_jsonb(w) order by w.id), '[]'::jsonb) into part
      from (select e.id, e.kind, e.title, e.body, e.created_at, e.expires_at from public.world_events e
             where (n is not null and e.id > n) or (n is null and e.created_at > now() - interval '24 hours')
             order by e.id limit 10) w;
    res := res || jsonb_build_object('notices', part);
  end if;

  if uid is null then return res; end if;

  if p_want is null or 'me' = any(p_want) then
    res := res || jsonb_build_object('me', jsonb_build_object(
      'profile', (select to_jsonb(p) from public.profiles p where p.id = uid),
      'admin', public.is_app_admin(),
      'wallet', (select to_jsonb(w) from public.player_currencies w where w.profile_id = uid)));
  end if;

  if p_want is null or 'unlocks' = any(p_want) then
    select encode(sha256(convert_to(coalesce(string_agg(
             left(encode(sha256(convert_to(u.card_id || '|' || u.level || '|' || coalesce(u.copies::text, '-'), 'UTF8')), 'hex'), 16),
             '' order by u.card_id collate "C"), ''), 'UTF8')), 'hex')
      into h from public.player_card_unlocks u where u.profile_id = uid;
    part := jsonb_build_object('h', h);
    if h is distinct from have ->> 'unlocks' then
      select part || jsonb_build_object('rows', coalesce(jsonb_agg(jsonb_build_object('card_id', u.card_id, 'level', u.level, 'copies', u.copies) order by u.card_id), '[]'::jsonb))
        into part from public.player_card_unlocks u where u.profile_id = uid;
    end if;
    res := res || jsonb_build_object('unlocks', part);
  end if;

  if p_want is null or 'decks' = any(p_want) then
    select encode(sha256(convert_to(coalesce(string_agg(d.id::text || ':' || floor(extract(epoch from d.updated_at) * 1000)::bigint, ','
             order by d.id::text collate "C") filter (where d.deleted_at is null), ''), 'UTF8')), 'hex')
      into h from public.player_decks d where d.profile_id = uid;
    part := jsonb_build_object('h', h);
    if h is distinct from have ->> 'decks' then
      select part || jsonb_build_object('rows', coalesce(jsonb_agg(to_jsonb(d)), '[]'::jsonb)) into part from public.player_decks d where d.profile_id = uid;
    end if;
    res := res || jsonb_build_object('decks', part);
  end if;

  if p_want is null or 'progress' = any(p_want) then
    begin t := (have ->> 'progress')::timestamptz; exception when others then t := null; end;
    part := null;
    select jsonb_build_object('at', g.updated_at) || case when g.updated_at is distinct from t then jsonb_build_object('data', g.data) else '{}'::jsonb end
      into part from public.player_progress g where g.profile_id = uid;
    res := res || jsonb_build_object('progress', part);
  end if;

  if p_want is null or 'social' = any(p_want) then
    with f as (select * from public.friendships x where uid in (x.requester_id, x.addressee_id)),
         i as (select * from public.match_invites m where m.to_id = uid and m.status = 'pending' and m.created_at >= now() - interval '15 minutes'),
         who as (select case when f.requester_id = uid then f.addressee_id else f.requester_id end as id from f union select i.from_id from i)
    select jsonb_build_object(
             'rows', coalesce((select jsonb_agg(to_jsonb(f)) from f), '[]'::jsonb),
             'people', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'display_name', p.display_name, 'rating', p.rating, 'friend_code', p.friend_code, 'last_seen_at', p.last_seen_at))
                                   from public.profiles p where p.id in (select who.id from who)), '[]'::jsonb),
             'invites', coalesce((select jsonb_agg(to_jsonb(i) order by i.created_at desc) from i), '[]'::jsonb))
      into part;
    res := res || jsonb_build_object('social', part);
  end if;

  return res;
end $$;

revoke all on function public.start_up_v1(jsonb, text[]) from public;
grant execute on function public.start_up_v1(jsonb, text[]) to anon, authenticated;

comment on function public.start_up_v1(jsonb, text[]) is
  'OPT2 2026-12-30: everything the first screens read, in one answer; runs as the caller (row rules decide), an unchanged part returns its version only';

-- Read back after applying (read-only):
--   select p.prosecdef, p.provolatile, p.proconfig, p.proacl from pg_proc p where p.oid = 'public.start_up_v1(jsonb, text[])'::regprocedure;
--     -- false, s, {search_path=""}, execute for anon and authenticated and not for public
--   select octet_length(public.start_up_v1(null, null)::text);   -- run as postgres: no player, so the card changes and the notices only
-- Then get_advisors (security: nothing new, it is not a security definer) and the edge logs for POST /rest/v1/rpc/start_up_v1.
