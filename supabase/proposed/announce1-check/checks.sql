-- LOCAL TEST ONLY, never the live project. ANNOUNCE1 checks (2026-12-24, review fixes ANNOUNCE1B). Each line "tNN label | result"; the expected
-- result is in the label or in check_local.sh's EXPECT list. Fake ids only.
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set C '00000000-0000-0000-0000-00000000000c'
\set D '00000000-0000-0000-0000-00000000000d'
\set E '00000000-0000-0000-0000-00000000000e'
\set F '00000000-0000-0000-0000-00000000000f'
\set G '00000000-0000-0000-0000-0000000000ff'
insert into auth.users values (:'A'),(:'B'),(:'C'),(:'D'),(:'E'),(:'F'),(:'G');
-- A's name carries a right-to-left override, a zero-width space and a control character: the posted name must come out "Mossback"
insert into public.profiles (id, display_name) values (:'A', 'Moss' || chr(8238) || 'back' || chr(8203) || chr(1)),
  (:'B','Reedwhisker'),(:'C','Tansy'),(:'D','Nettle'),(:'E','Newbie'),(:'F','Pinecone'),(:'G','Guest');
insert into public.player_card_unlocks (profile_id, card_id, level, unlocked_at, copies) values
  (:'A','alley-cat',3, now() - interval '10 days', '[{"u":"c1","l":3}]'),
  (:'A','armory',2, now() - interval '10 days', '[{"u":"c2","l":2}]'),
  (:'B','alley-cat',3, now() - interval '10 days', '[{"u":"c1","l":3}]');
insert into public.player_progress (profile_id, data) values (:'A', jsonb_build_object(
  'bramblewood_avatar', '{"character":"otter","color":"acorn","title":"newcomer","x":"<script>"}',
  'bramblewood_cosmetics', '{"v":1,"owned":{"card-skin:dormouse-alt1":{"at":1,"kind":"achievement","ref":""}}}',
  'bramblewood_exprogress_v1', '{"v":1,"xp":10,"n":{"wins":12,"finished":3,"clears":0,"bestWins":4}}'));
-- A-B friends; D blocked A (the reader made the block); A blocked F (the poster made the block)
insert into public.friendships (requester_id, addressee_id, status) values (:'A', :'B', 'accepted'), (:'D', :'A', 'blocked'), (:'A', :'F', 'blocked');
select 't00 default word for existing rows', string_agg(distinct announce, ',') from public.profiles;
set role authenticated; set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a"}';
insert into public.player_card_unlocks (profile_id, card_id, level, copies) values (:'A', 'beluga', 1, '[{"u":"c3","l":1}]');
select 't01 found rare        ', public.announce_event('card_found', 'beluga');
select 't02 again             ', public.announce_event('card_found', 'beluga');
select 't03 common card       ', public.announce_event('card_found', 'alley-cat');
select 't04 old rare (10 days)', public.announce_event('card_found', 'armory');
select 't05 level 10 not yet  ', public.announce_event('card_level', 'beluga', 10);
update public.player_card_unlocks set level = 11, copies = '[{"u":"c3","l":11}]' where profile_id = :'A' and card_id = 'beluga';
select 't06 level 12 unknown  ', public.announce_event('card_level', 'beluga', 12);
select 't06b level 15 unknown ', public.announce_event('card_level', 'beluga', 15);
select 't07 not owned card    ', public.announce_event('card_level', 'blizzard', 10);
select 't08 level 10 ok       ', public.announce_event('card_level', 'beluga', 10);
select 't09 altart bad name   ', public.announce_event('altart', 'card-skin:house-cat-hearth-glow');
select 't10 altart ok         ', public.announce_event('altart', 'card-skin:dormouse-alt1');
select 't11 leader 4th: rate  ', public.announce_event('leader', 'wolfsbane-alpha');
select 't12 leader free: unkn ', public.announce_event('leader', 'gold-throat-elder');
select 't13 bad ref           ', public.announce_event('card_found', 'x''; drop table x;--');
select 't13b dropped catalog card', public.announce_event('card_found', 'missingno');
select 't14 direct insert (denied)';
insert into public.announcements (profile_id, kind, ref, tier, scope, name) values (:'A','card_found','beluga','rare','all','x');
select 't15 direct update (denied)';
update public.announcements set name = 'Hacked' where profile_id = :'A';
select 't15b names after      ', string_agg(distinct name, ',') from public.announcements;
select 't15c name length      ', max(char_length(name)) from public.announcements;
select 't16 avatar kept clean ', avatar from public.announcements order by id limit 1;
with u as (update public.profiles set announce = 'all' where id = :'A' returning 1) select 't17 own switch update ', count(*) from u;
select 't17b rating update (denied)';
update public.profiles set rating = 9999 where id = :'A';
reset role; reset request.jwt.claims;
-- readers
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b"}'; select 't20 friend sees       ', count(*) from public.announcements;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c"}'; select 't21 stranger sees     ', count(*) from public.announcements;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000d"}'; select 't22 blocker sees      ', count(*) from public.announcements;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000f"}'; select 't22b blocked-by-poster sees', count(*) from public.announcements;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000f"}'; select 't22c helper on self   ', public.announce_blocked('00000000-0000-0000-0000-00000000000a');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000ff","is_anonymous":true}'; select 't23 guest sees        ', count(*) from public.announcements;
select 't24 guest posts       ', public.announce_event('card_found', 'beluga');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c"}'; delete from public.announcements; select 't25 stranger deleted, A rows left', count(*) from public.announcements;
-- the switch
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a"}'; update public.profiles set announce = 'friends' where id = :'A';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c"}'; select 't26 friends-only: stranger', count(*) from public.announcements;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b"}'; select 't27 friends-only: friend  ', count(*) from public.announcements;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a"}'; update public.profiles set announce = 'off' where id = :'A';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b"}'; select 't28 off: friend sees     ', count(*) from public.announcements;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a"}'; select 't29 off: own rows seen   ', count(*) from public.announcements;
select 't30 off: posting      ', public.announce_event('leader', 'wolfsbane-alpha');
select 't31 bad switch value (denied by check)';
update public.profiles set announce = 'loud' where id = :'A';
update public.profiles set announce = 'all' where id = :'A';
delete from public.announcements where id = (select min(id) from public.announcements); select 't32 own delete, left  ', count(*) from public.announcements;
reset role; reset request.jwt.claims;
select 't33 anon execute (denied)';
set role anon; select public.announce_event('card_found', 'beluga'); reset role;
select 't34 anon read (denied)';
set role anon; select count(*) from public.announcements; reset role;
select 't34b anon helper (denied)';
set role anon; select public.announce_blocked('00000000-0000-0000-0000-00000000000a'); reset role;
set role authenticated; set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a"}';
select 't35 catalog read (denied)'; select count(*) from public.announce_catalog;
select 't36 ledger read (denied)'; select count(*) from public.announce_ledger;
reset role; reset request.jwt.claims;
-- first sync: a guest's collection arriving at sign-up is not news
set role authenticated; set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000e"}';
insert into public.player_card_unlocks (profile_id, card_id, level) values (:'E', 'alley-cat', 1), (:'E', 'beluga', 1);
select 't40 first sync found  ', public.announce_event('card_found', 'beluga');
select 't41 leader no save    ', public.announce_event('leader', 'wolfsbane-alpha');
reset role; reset request.jwt.claims;
-- cheat flags: one in the last 7 days holds the player; an older one does not
insert into public.cheat_flags (user_id, kind, created_at) values (:'B', 'card-burst', now() - interval '1 day'), (:'C', 'card-burst', now() - interval '8 days');
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b"}'; select 't42 flagged 1 day ago ', public.announce_event('card_found', 'alley-cat');
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c"}'; select 't43 flagged 8 days ago', public.announce_event('card_found', 'alley-cat');
reset role; reset request.jwt.claims;
-- an empty name after stripping falls back
update public.profiles set display_name = chr(8203) || chr(8238) || ' ' where id = :'A';
-- retention in the read policy, before any cleanup; then the global cap, the cleanup and the counters
delete from public.gain_budgets where bucket = 'announce_day';
insert into public.gain_budgets values ('all', 'announce_all', to_timestamp(floor(extract(epoch from now()) / 3600) * 3600), 240)
  on conflict (user_key, bucket, window_start) do update set amount = 240;
insert into public.gain_budgets values (:'A', 'announce_day', now() - interval '3 days', 3), ('all', 'announce_all', now() - interval '3 days', 9),
  (:'A', 'card_levels_day', now() - interval '3 days', 5);
insert into public.announcements (profile_id, kind, ref, tier, scope, name, created_at) values (:'A','card_found','ent','rare','all','Old', now() - interval '8 days');
set role authenticated; set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a"}';
select 't50 own read hides 8-day-old', count(*) from public.announcements where created_at < now() - interval '7 days';
select 't51 over global cap   ', public.announce_event('leader', 'wolfsbane-alpha');
select 't51b fallback name    ', name from public.announcements where kind = 'leader';
reset role; reset request.jwt.claims;
select 't52 8-day-old gone    ', count(*) from public.announcements where created_at < now() - interval '7 days';
select 't53 old announce counters gone', count(*) from public.gain_budgets where bucket like 'announce%' and window_start < now() - interval '2 days';
select 't54 other old counters kept', count(*) from public.gain_budgets where bucket = 'card_levels_day' and window_start < now() - interval '2 days';
