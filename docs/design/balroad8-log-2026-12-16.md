# BALROAD8 log (2026-12-16)

Brief: /home/claude/briefs/balroad8.md. Worktree /home/claude/b1214, branch balroad8, base main 813dd2015.
Road before: balroad7-3 (GitHub 49630493152, 200 games): main 132 / 132 / 0; side 8 / 9 / 2 of 15.
Goal: side 8 The Mycelium Deep (8-A-1..8-A-5, too easy) into band by adding 3-6 themed cards (fungi, cave, decay; premiere at or
before Map 10-11) to its list, rebuilding the decks with skirmish_pass, measured on GitHub. Stop at side 11+ in band or two rounds with no gain.

## Steps
- [ ] 1 read side 8's list, the pool rules (rarity / pack tier, SKPREM1, SKSPREAD2), candidates
- [ ] 2 pick 3-6 cards, add to side 8's list (canonical/map-pools.json / fold tools)
- [ ] 3 rebuild 8-A-1..8-A-5 decks (weak / curve / --random), GitHub measure (balroad8-N)
- [ ] 4 apply, road, stop rule
- [ ] 5 tests (skspread2, skir1, level-curve, map-pool tests, unit-themes, card matrix, smoke), CHANGELOG, decisions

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
