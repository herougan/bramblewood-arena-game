-- DECKS2 (2026-12-17, owner 12-16 23:47: "here's optimised decks (by you), most of them use the same leader - the thistle baron"; rule
-- PHIL1-3: at most 3 of 10 decks a leader): new leaders for 4 of the owner's 10 "Claude N" decks, so The Thistle Baron leads 3 of 10, not 7.
-- Cards and brambles stay as they are. Player data: waits for the owner's "apply it". Record: decks2-2026-12-17.md beside this file.
-- Measures: /home/claude/decks1/decks2.json and state/decks2-confirm.json (outside the repo): each new leader against the Baron on the same
-- 100 games (DECKS1's 34 PRO / BPRO decks of Maps 15-20 + the bosses 20-9, 29-7, 20-10), with the plain castle and with the deck's bramble;
-- within noise in both.
-- Rows found as DECKS1's insert made them: his profile id + the deck name; only a row still led by the Baron changes.
-- Before (DECKS1 insert 12-15 08:45; BRPICK1 12-15 15:03 changed character_id only): leader_id 'thistle-baron' on all four. Not re-read
-- here (no database tool in the DECKS2 session): run the read-only check in the record first.
-- updated_at = now() so his devices take the new version on their next deck sync (the newest edit wins), as BRPICK1 did.
-- Rollback: update public.player_decks d set leader_id = b.leader_id, updated_at = now()
--           from public.player_decks_backup_decks2_20261217 b where d.id = b.id;
begin;

-- 1. backup: the four rows as they are now
create table if not exists public.player_decks_backup_decks2_20261217 as select * from public.player_decks where false;
alter table public.player_decks_backup_decks2_20261217 enable row level security;
revoke all on public.player_decks_backup_decks2_20261217 from anon, authenticated;
insert into public.player_decks_backup_decks2_20261217
  select * from public.player_decks p
   where p.profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid
     and p.name in ('Claude 2 · Cave Crawlers', 'Claude 3 · Frost Line', 'Claude 9 · Deep Ocean', 'Claude 10 · Ember and Ash')
     and not exists (select 1 from public.player_decks_backup_decks2_20261217 b where b.id = p.id);

-- 2. the new leaders
update public.player_decks d set leader_id = v.new_leader, updated_at = now()
from (values
  ('Claude 2 · Cave Crawlers',  'thistle-baron', 'old-willow-of-the-ford'),
  ('Claude 3 · Frost Line',     'thistle-baron', 'old-willow-of-the-ford'),
  ('Claude 9 · Deep Ocean',     'thistle-baron', 'old-shell'),
  ('Claude 10 · Ember and Ash', 'thistle-baron', 'old-willow-of-the-ford')
) as v(name, old_leader, new_leader)
where d.profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid and d.name = v.name and d.leader_id = v.old_leader;
-- expect: UPDATE 4

-- check: the 10 "Claude N" decks; expect Thistle Baron 3, Sunspire Sky-Sovereign 3, Old Willow of the Ford 3, The Old Shell 1
select name, leader_id, character_id, updated_at from public.player_decks
 where profile_id = 'c353ef78-3f33-41d5-a0a3-8a8c931addab'::uuid and name like 'Claude %' order by created_at, name;
commit;
