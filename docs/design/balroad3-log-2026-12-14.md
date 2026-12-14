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
- 22:20 coordinator: the owner delegated balance calls (12-14 22:14); four decided rows copied from batch-1023e into docs/decisions.json and added
  to this package: BALROAD1-1 a (trench right part Health 1350), BALROAD1-2 a (stronger leader / list card for 10-7, weaker for 17-2),
  SKPREM1-3 (an existing card for Lilypad Reach within Map 4's premier skills, chosen by the road; brief item 4 superseded), PRICE2-2 b
  (Paper Wasp, Mayfly Dancer cost 1 Lumber, re-fit). Engine / data rulings (WEAKEN1-1, ECHO1-1, TILES1-6, SKMAP1-5, SKPREM1-1, CARDNEW3-1,
  SKMAP2-4) are for a follow-up package.
- 22:25 PRICE2-2 b applied: cost 0 -> 1, re-fit by tools/budget3/fit_2026_12_03.js --ids paper-wasp,mayfly-dancer --tag balroad3-tiny (fix list
  docs/balance/budget3/fixes-balroad3-tiny-2026-12-03.json): Paper Wasp 2/3 -> 3/3 (L1 65%), Mayfly Dancer 1/4 -> 2/6 (L1 82%). Both are
  Strangler Fig (Map 35) cards: no Maps 0-20 deck holds them. BALROAD1-1 a: canonical/raids.json right part trench castleHp 1250 -> 1350 (a note
  on the part). tests/trench to run after both (the Tiny cards are in the ghost decks).
- 22:30 field sweeps done (44 fights, sweeps/*.log, 200 games, seeds 7300; matrix.js). Out of the field lever's reach: Map 6 (6-2..6-5 every pair
  >= +12), 10-6 (>= +22), 14-4 (>= +19), 2-2 / 2-4, 1-2 (rain +11 clashes with 1-3), 11-2 / 11-4, 13-5, 15-3 / 15-7, 16-5 (midsummer+tallGrass
  repeats 16-4), 5-5, 9-2 (no Darkness: >= 95). Field plan (fresh seeds next, fieldver.sh): 0-3 rain+timberFair (-5), 3-4 midsummer+tideSpout
  (+9 from -19.5), 4-3 thunderstorm (-1), 4-4 fog+stillWater (+2), 4-6 stillWater+thunderstorm (-2), 7-7 eyesInWater+fog (-9 from -20.5),
  8-5 rain+sporeCloud (-1 from -17), 9-4 dark+stalactites (+12 from +21), 9-5 dark+echoes (-10 from +14), 9-7 stalactites+sulphurFumes (-2 from
  +18.5), 12-7 fog+rain (+4 from -12.5), 18-3 undergrowth (-1 from +13.5), 18-4 highBranches+undergrowth (+5 from +16.5), 19-4 heatwave+quicksand
  (+12 from +24.5), 20-8 mirage+quicksand (+4 from -13.5); gaps on seeds 7300. 17-2 windy (+5) and 17-7 heatwave+thunderstorm (-5) repeat the
  fight before: 17-1 / 17-6 swept to see whether they can move.
- 22:35 swap searches (swaps_run.sh, swapsearch.js now with --dir: only swaps toward the target by stat score) for 6-5 6-3 14-5 9-8 | 6-4 6-2 18-5;
  6-4: only 9 legal one-step moves under skir1 (all Nutria in), none closes 2+.
