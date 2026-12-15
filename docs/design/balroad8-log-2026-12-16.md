# BALROAD8 log (2026-12-16)

Brief: /home/claude/briefs/balroad8.md. Worktree /home/claude/b1214, branch balroad8, base main 813dd2015.
Road before: balroad7-3 (GitHub 49630493152, 200 games): main 132 / 132 / 0; side 8 / 9 / 2 of 15.
Goal: side 8 The Mycelium Deep (8-A-1..8-A-5, too easy) into band by adding 3-6 themed cards (fungi, cave, decay; premiere at or
before Map 10-11) to its list, rebuilding the decks with skirmish_pass, measured on GitHub. Stop at side 11+ in band or two rounds with no gain.

## Steps
- [x] 1 read side 8's list, the pool rules (rarity / pack tier, SKPREM1, SKSPREAD2), candidates
- [x] 2 pick 3-6 cards, add to side 8's list (canonical/map-pools.json / fold tools)
- [x] 3 rebuild 8-A-1..8-A-5 decks (weak / curve / --random), GitHub measure (balroad8-N)
- [x] 4 apply, road, stop rule
- [x] 5 tests (skspread2, skir1, level-curve, map-pool tests, unit-themes, card matrix, smoke), CHANGELOG, decisions

## Notes
- 04:10 start: fresh (no log). Work dir /home/claude/work/balroad8.
- 04:20 side 8 = mz (parent mu, the Morel Hollow, Map 8; opens after Map 10, shieldMap 10). Before (balroad7-3, 9100): 8-A-1 100 (90),
  8-A-2 88 (70), 8-A-3 89 (70), 8-A-4 71 (60), 8-A-5 66.5 (40). K14 lets a card off another map's list in at 1 copy (6 such copies a deck);
  the mu-first cards (the parent's own) take full copies. Candidates (work/balroad8/cands.js, info.js): parent-own, themed, premiere <= 10,
  no other fight's reward: Burying Beetle (corpse-flower-beetle, decay), Honey Fungus (phoenix-mushrooms, fungus; Rare: elites / boss only),
  Fire Salamander, Bark Beetle (barkplate-beetle); Map 9 cave cards at 1 copy (Pseudoscorpion, Glowworm Cluster, Cave Flitter, Cave Bat Swarm,
  Cave Olm, Cave Cricket, Common Pill Bug (stalactite-golem), Cave Crayfish). Not: Cicada (7-2's reward), Bog Behemoth (off theme).
- 04:25 probe list on the working tree only (canonical/map-pools.json mz + the 12; the final pick replaces it). Legal decks: work/balroad8/gen.js
  (the weak tool's rules: pool, rarity, rewards, caps, rank, size, distinct, kept, skir1, SKSPREAD2 okDeck, K14). GitHub trials as BALROAD7
  (work/balroad8/ghtry.sh onto scratch branch balroad8-try, gscan.py / gcollect.py). Probe 1 (p1): each parent-own card as a whole swap for
  each movable card, 200 games, seeds 5100 (tune) -> docs/balance/balroad8-p1.jsonl.
- 04:33 probe 1 (5100, 200 games; balroad8-p1.jsonl): Fire Salamander (3/8 Nocturnal + Thorns: the dark helps it) is the lever; the others
  play easier. Best: 8-A-2 Leopard Slug -> FS 84.5 -> 75.5, 8-A-3 Bombardier -> FS 86 -> 70.5 (Hawthorn -> FS 66), 8-A-5 Plague Gnat -> FS
  59 -> 45, 8-A-4 Shrew -> FS 67 -> 64, 8-A-1 Blowfly Maggots -> FS 100 -> 98. skir1's reuse limit: a card in at most 4 of the map's 5 fights.
  Bark Beetle dropped: on mz it would take the card's first list from mh (Map 10, ties go to the first entry read), so mh's own decks lose it
  under K14 and its pack row moves. The other probe cards keep their first map (checked with base vs probe list).
- 04:35 stage 2 (5100): 8-A-1 / 8-A-4 two steps (from the FS deck: + one more card; pairs from the deck now; the cave cards at 1 copy) ->
  balroad8-s2.jsonl.
- 04:47 stage 2 partial (5100): from the FS decks, one cave card at 1 copy closes more: 8-A-1 (+ FS) + Glowworm Cluster 92 (Cave Cricket
  93.5, Pseudoscorpion 94.5); 8-A-4 (+ FS) FS 4 -> 3 + Pseudoscorpion 58.5, Fungus Gnat 3 -> 2 + Pseudoscorpion / Glowworm 61. FS fits 4 of
  the 5 fights (skir1 reuse limit), so one fight goes without it: the rest of s2 (multi-card cave decks without FS) decides which.
- 04:51 resumed after a session restart: the s2 scan (pid 18515) is still running (trial 32 of 51 dispatched); left to finish.
- 05:02 stage 2 (5100, balroad8-s2.jsonl): 8-A-1 needs FS (without it every deck 98.5-100; with it + Glowworm Cluster 92, + Cave Cricket
  93.5). 8-A-4 goes without FS: Puffball 2 -> 1 + Pseudoscorpion x1 67 -> 60.5. Verify (work/balroad8/combo.js: the five decks together
  pass skir1 incl. the reuse limit, K14, caps, size; SKSPREAD2 has no rule for mz): set A = 8-A-1 FS + Glowworm, 8-A-2 Leopard Slug -> FS,
  8-A-3 Bombardier -> FS, 8-A-4 Puffball -1 + Pseudoscorpion, 8-A-5 Plague Gnat -> FS; set B = 8-A-1 FS + Cave Cricket, 8-A-2 Shrew -> FS,
  8-A-3 Hawthorn -> FS, 8-A-4 A + Glowworm (Fungus Gnat -1), 8-A-5 Fungus Gnat -> FS; on 9100 (vA) and 7300 (vB), 200 games.
- 05:05 verify (200 games; balroad8-vA.jsonl 9100 against balroad7-3, balroad8-vB.jsonl 7300 with its own base): set A 8-A-1 100 -> 96.5 IN /
  100 -> 96 IN; 8-A-2 88 -> 82 / 88 -> 81 (out, 6-7 closer); 8-A-3 89 -> 66 IN / 90.5 -> 71 IN; 8-A-4 71 -> 70 / 70 -> 68 IN (5100 67 -> 60.5);
  8-A-5 66.5 -> 46 IN / 65.5 -> 53. Set B weaker everywhere (98 / 85 / 67 / 73 / 51 on 9100). Set A: side 8 + 3 in band on 9100.
- 05:08 stage 3 (5100, balroad8-s3.jsonl): from set A, one cave card more (1 copy) on 8-A-2 (16 decks), 8-A-4 (28), 8-A-5 (21).
- 05:20 stage 3 (5100, balroad8-s3.jsonl; set A there: 8-A-2 75.5, 8-A-4 60.5, 8-A-5 45): 8-A-2 no step gains (best 75 Cave Cricket for a
  Bombardier); 8-A-4 Fungus Gnat -1 + Cave Olm 57, Puffball -> Cave Olm 59; 8-A-5 Fungus Gnat -1 + Pseudoscorpion 42. Verify 2 on 9100 (vC)
  / 7300 (vD): set C = A + 8-A-2 Bombardier -1 + Cave Cricket, 8-A-4 Fungus Gnat -1 + Cave Olm, 8-A-5 Fungus Gnat -1 + Pseudoscorpion; set D =
  A + 8-A-2 Bombardier -1 + Glowworm, 8-A-4 Puffball -> Cave Olm, 8-A-5 FS -1 + Pseudoscorpion.
- 05:38 verify 2 (balroad8-vC 9100 / -vD 7300; gap to target): 8-A-2 set C (Bombardier 2 -> 1 + Cave Cricket) 82 -> 78.5 / 81 -> 77.5
  (5100 75.5 -> 75: fresh 7300 + 5100 2.0 closer): kept; D (Glowworm) 78 / 81.5 / 75.5: no. 8-A-4 C (Cave Olm) 70 / 66.5 / 57, D 68.5 /
  68.5 / 59: neither 2+ closer than A (70 / 68 / 60.5): A kept. 8-A-5 D (FS 4 -> 3 + Pseudoscorpion) 42 / 35 / 42 (A 46 / 53 / 45): kept.
- 05:42 applied: canonical/map-pools.json mz + Fire Salamander, Pseudoscorpion, Glowworm Cluster, Cave Cricket (tools/consist1/apply_2026_12_13.js
  --stamp '2026-12-16 (BALROAD8)', plan work/balroad8/plan-lists.json; 4 dated _changes lines; first maps unchanged: mu 8 / m4 9); decks
  docs/balance/balroad8-fixes.jsonl through skirmish_pass apply (dated note each); five decks together pass skir1 (reuse limit), K14, caps
  (work/balroad8/combo.js). Rebuilt; unit-themes regenerated (up to date on base; changes = these decks: fights per map, glowworm /
  plague gnat stage, one more Dire proposal, Dire Amber Cicada). Road balroad8-1 next (GitHub, 200 games, 9100).
- 05:50 road balroad8-1 (GitHub 49655067364, 200 games, 9100, at 83edd72a0): main 132 / 132 / 0 (= balroad7-3), side 11 in band / 13
  within 10 / 1 beyond 20 (was 8 / 9 / 2). Only side 8 moved, each = its trial: 8-A-1 100 -> 96.5 IN, 8-A-2 88 -> 78.5 (0.5 over), 8-A-3
  89 -> 66 IN, 8-A-4 71 -> 70 (2 over), 8-A-5 66.5 -> 42 IN. Stop: side 11+ in band. Tests next (work/balroad8/tests.regex, 49 names).
- 05:56 tests (49 names): 33 passed, 16 failed; each failing one diffed against base 813dd2015 (worktree /tmp/br8base, work/balroad8/tdiff.sh).
- 06:05 tests: the 16 failing ones fail on base 813dd2015 with the same failing checks (work/balroad8/tdiff: winrate-panel, bal7 24/26,
  skir1 15 (4002 passed, base 3990), content2, lead, en8, content18, carry1, pref, thematic, road-rarity, level-curve 31/34 both, ui30,
  listfix2, node-ids, shields 1921/1932). skspread2 322/322, unit-themes 15976/15976, pack1 30/30, side-maps 11/11, list1 413/414 (its
  "baked into the page with CLAUDE_NEW" fails on base too). Card matrix: 0 failures, 0 golden diffs, 61 stalemates (= before). Smoke 7 / 0.
  Scratch branch balroad8-try: the proxy refuses the ref delete (403), left on origin for the coordinator. DONE.
