# BALROAD3 log (2026-12-14)

Re-tune after SKPREM1. Brief: `/home/claude/briefs/balroad3.md`. Branch batch-1214 in /home/claude/b1214 (start HEAD 132d59857). Push after each
commit, no force. Scratch (outside the repo): /home/claude/balroad3-work. If resumed after a restart: read this log, then `git log --oneline -15`.

## Items
1. PRO / BPRO / WPRO rebake for the maps whose lists changed (PRO by DECK1's search). — open
2. Reference decks (WINRATE_REF_DECKS) rebuilt with cards obtainable by each map. — open
3. Road re-tune (fields, then deck swaps under skir1 / lead rules, fresh seeds), GitHub before / after (balroad3-<n>). — open
4. Lilypad Reach: no cards added; say what it lacks. — open
5. Smoke, tests naming changed decks, card matrix (0 diffs), CHANGELOG. — open

## Steps (newest last)
- 20:30 start. Road before = GitHub skprem1-7 (run 49281367396 at 7aaab793e; HEAD 132d59857 changed only the card-matrix golden and docs, so it
  stands for HEAD, cached): main 142: 98 in band / 113 within 10 / 3 beyond 20 (docs/balance/skirmish-pass-skprem1-7.jsonl).
- 20:32 map rule check of every PRO / BPRO / WPRO deck of Maps 0-20 (/home/claude/balroad3-work/pro_check.js, no games): 74 of 234 decks break it
  (67 without mn, The Glimmer Depths, which opens at Map 21 and kept its 7 before). Lists changed since the DECK1 plan (listdiff.js, no games):
  mf mq mb mg mp mc mw ms m8 mu mh mtg mr mk m2 m7 ml (17 maps); held pools only: m5 md mpd (md / mpd PRO decks hold the Peregrine Falcon).
- 20:34 reference decks checked against the decks tool's road pool (Base + earlier maps' rewards; refcheck.js): stale cards on Map 1 (Soldier Ant x4,
  a Map 1 pack card), 6 (Common Starfish x4), 7 (Peregrine Falcon x4), 9 (all 15 cards: MAPS2's re-key moved a late map's deck onto Caves &
  Alcoves), 10-13 (Starfish / Peregrine x1), 14-19 (Barn Owl x3, now a Map 31 reward; 14 Peregrine x1; 17 Strangler Fig x1; 19 Starfish x1),
  20-21 (Starfish x1, Blue-ringed Octopus x1, a Map 23 reward). Maps 2-5 and 8 hold only obtainable cards.
- 20:36 `skirmish_pass.js decks --repair` added: keeps each map's deck and swaps only the stale cards, copy for copy, for the owned card (of the
  12 strongest) that scores best on the map's fights (24 games a fight, seeds 4100); a deck more than half stale (Map 9) is built anew by the
  tool's search.
- 21:45 server restart (about 20:45) stopped the repair; both records were valid (Maps 1-10, 16-19). Resumed (refrepair2.sh): Maps 11-15 and 20
  done; Map 21 (outside 0-20, but the brief's range) on its own (record ref-decks-c.json). Swaps (24 games a fight, seeds 4100, the map's own fights):
  1 Soldier Ant x4 -> Burrow Rabbit x4; 6 Common Starfish x4 -> Fleetfoot'd x4; 7 Peregrine Falcon x4 -> Otter Guard x4; 9 built anew (4 each:
  Fleetfoot'd, Bee Drone, Cobalt Talon Skirmisher, Pond Skater, Mudpuppy); 10 Starfish -> Rabbit Kit; 11 Peregrine -> Driftwood Crab; 12 Starfish ->
  Red-tailed Hawk; 13 Peregrine -> Wolf Spider; 14 Barn Owl x3 -> Wolf Spider x3, Peregrine -> Banded Sea Krait; 15-18 Barn Owl x3 -> Wolf Spider x3
  (17 Strangler Fig -> Fleetfoot'd); 19 Barn Owl x3 -> Echo Screecher x3, Starfish -> Pond Skater; 20 Blue-ringed Octopus -> Red-tailed Hawk,
  Starfish -> Echo Screecher. Records docs/balance/balroad3/ref-decks-{a,b,c}.json.
- 21:58 DECK1 plan refreshed for 19 maps (mf mq mb mg mp mc mw ms m8 mu mh mtg mr mk m2 m7 ml md mpd) and the bpro2 plan for Maps 1-8, 10-16
  (no games). Next: bake the reference decks, GitHub road measure balroad3-1, then the PRO / BPRO / WPRO runs.
- 22:00 reference decks baked (tools/road50/bake_ref_decks.js; dated note in arena_app.js above levelMixDeck), rebuilt, committed 15a24eebb, pushed.
  Maps 1-21 now hold only cards owned there (refcheck.js); Map 24's deck (beyond 20) still holds walk-pool cards: left.
- 22:03 GitHub road balroad3-1 (run 49304093459, 200 games, at 15a24eebb, new reference decks): main 142: 77 in band / 87 within 10 / 10 beyond 20
  (before 98 / 113 / 3). The honest decks are stronger on Map 6 (Fleetfoot'd x4: 6-2..6-5 +6 to +15), Map 9 (+5 to +35), Map 14 (+9 to +22),
  Map 18 (+3 to +24), 15-3 / 15-5 / 15-7, 13-5 / 13-7, 16-5 / 16-7; harder on 7-7 (56 -> 41.5), 17-7 (56 -> 34), 20-8, 19-5.
- 22:03 PRO bake started in the background: /home/claude/balroad3-work/bake.sh (per map DECK1 run, bpro2 run, wpro run, each under the lock;
  done list bake-done.txt; resume: re-run the script). Then: deck1 / bpro2 / wpro apply, checks, rebuild, tests 'pro' and bal11-wk.
- 22:10 field sweeps (lever a) for 44 off-band non-boss fights: sweep_run.sh (two lanes under the lock, logs sweeps/<code>.log, resumable).
