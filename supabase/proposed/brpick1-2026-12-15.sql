-- BRPICK1 (2026-12-15, owner 08:53: "Help me optimise [my] deck by picking the best bramble - include all brambles a player
-- wouldve unlocked from map0-20"): set the bramble (character_id) of the owner's 10 "Claude N" decks to each deck's measured best.
-- Player data: waits for the owner's "apply it". Measures: /home/claude/decks1/brpick1.md (outside the repo; 223,600 games,
-- 32-game confirm per entry, Level 6 cards, Level 0 brambles). All three brambles are unlocked on his account (Maps 1, 4 and 17
-- bosses beaten; read-only check 09:58). Every row's value before: 'castle' (read 08:55, unchanged since 00:39 UTC).
-- updated_at = now() so his devices take the new version on their next deck sync (the newest edit wins).
-- Revert: the same statement with character_id = 'castle'.
begin;
update public.player_decks d set character_id = v.pick, updated_at = now()
from (values
  ('8568716b-f4ce-474f-93d2-d994c47f5370'::uuid, 'Claude 1 · Open Skies',        'hidden-nest'),
  ('996a3033-35fa-4df4-b981-e023490efda6'::uuid, 'Claude 2 · Cave Crawlers',     'logjam'),
  ('229e19aa-e94b-48c5-9dff-8951af053df8'::uuid, 'Claude 3 · Frost Line',        'trojan-horse'),
  ('4395fb07-0a63-4824-b2b2-25414208c631'::uuid, 'Claude 4 · Fang and Claw',     'trojan-horse'),
  ('d4eef9dd-354a-4261-a2b6-091d67c96744'::uuid, 'Claude 5 · Rainforest Canopy', 'logjam'),
  ('6b5116d1-1639-4054-b251-5a0daa24d00b'::uuid, 'Claude 6 · Artillery',         'hidden-nest'),
  ('756d7e61-477f-445b-8cbe-d7b72742dc12'::uuid, 'Claude 7 · Otter Legion',      'hidden-nest'),
  ('cb58f4b8-921a-4c67-9243-33176dba5d43'::uuid, 'Claude 8 · Venom',             'logjam'),
  ('d5c5d686-e9dc-4fb5-81c7-176975b94128'::uuid, 'Claude 9 · Deep Ocean',        'trojan-horse'),
  ('e89b7b2e-9c1c-409e-96d3-dafe7c394199'::uuid, 'Claude 10 · Ember and Ash',    'trojan-horse')
) as v(id, name, pick)
where d.id = v.id and d.name = v.name and d.character_id = 'castle';
-- expect: UPDATE 10
commit;
-- APPLIED 2026-12-15 15:03 SGT (07:03 UTC) after the owner's "Apply it." (15:03): the rows were re-read first (all 'castle', unchanged
-- since 00:39 UTC); the update ran without begin / commit (one statement) and returned 10 rows: hidden-nest x3, logjam x3,
-- trojan-horse x4, updated_at 07:03:41 UTC.
