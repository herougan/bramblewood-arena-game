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
- 22:50 fresh seeds 5100 (fieldver.sh, 200 games): 0-3 67.5 -> 61 (60), 3-4 41 -> 70.5 (60), 4-3 94.5 -> 70.5 (78), 4-4 65.5 -> 70.5 (72),
  4-6 78.5 -> 66.5 (60), 7-7 45 -> 57.5 (60), 8-5 43 -> 55.5 (60), 9-4 93.5 -> 90 (75), 9-5 78 -> 49 (60), 9-7 76.5 -> 59.5 (60), 12-7 56.5 -> 62
  (60), 18-3 77 -> 65.5 (70), 18-4 71 -> 57 (60), 19-4 76.5 -> 67 (62); 20-8 49.5 -> 69 (60) closes only 1.5: dropped. tests/field3 then failed
  2: 4-6's stillWater+thunderstorm repeats the boss 4-7's set, and fog+rain both set the field (12-7). Replacements on fresh seeds next
  (fieldver2.sh): 4-6 rain+thunderstorm, 12-7 rain+timberFair; 17-1 thunderstorm (88.5 on 7300, t90) frees Windy for 17-2.
- 22:55 swap searches round 1 (seeds 7300, 200 games): 6-3 94 -> 67.5 (68; Constrictor Coil x3 -> Cottonmouth x3), 6-2 96 -> 90 (84), 6-5 92.5 ->
  84.5 (66), 18-5 68.5 -> 39.5 (40; Dhole Matriarch x2 -> Howler Monkey x2), 9-8 68.5 -> 39.5 (40; Ghost Crayfish x2 -> Cave Flitter x2);
  no move: 6-4 (9 legal moves), 14-5 72.5 -> 71.5. Round 2 queued (19 fights, --dir).
- 23:00 decision probes (seeds 7300, 200 games; dec-*.log): Lilypad Reach: River Dolphin is the only candidate that reaches both 4-3 (94 -> 84,
  t78) and 4-2 (96 -> 84, t84); Nutria 89-90, Planarian 90-91, Irradiated Axolotl 93, Glass Frog 93-95, Bog Behemoth 95. 10-7: leaders alone
  move little (Woodland Brawler 65, Hermann's Tortoise 64.5, Thornvine Lasher 58.5, from 65.5); Thornvine Lasher x3 + leading 55.5, Woodland
  Brawler x2 + leading 56. 17-2 (t85, 76 now): weaker leaders Bramble Sprout 82.5, Badger Lumberjack 82.5 (in its deck x1: SKLEAD1), Plains
  Zebra 80, Red Fox 75.5.
- 23:10 SKPREM1-3 applied: River Dolphin a basic-pack card of Lilypad Reach and on its list (docs/design/balroad3/plan-lilypad.json via
  tools/consist1/apply_2026_12_13.js; obtain maps regenerated: Map 1, a tier-1 pack card), re-fit to that budget 5/12 -> 5/9 (L1 97%;
  docs/balance/budget3/fixes-balroad3-lily-2026-12-03.json). The bake runs Lilypad Reach (mp) and Briar Garden (mh) last.
- 23:20 coordinator: owner rule 12-14 23:12 (a map's first fight shows exactly 1 new skill; later fights spread the rest; SKSPREAD1 enforces it
  after this package). This package touches no first fight (X-1) deck; field moves change no skill.
- 23:25 swap searches round 2 so far (seeds 7300): 15-7 79.5 -> 64.5 (64.3), 15-3 97 -> 80 (81.4), 15-5 85 -> 73 (72.9) (all three bring the
  Clownfish Scout: joint reuse check before applying), 14-6 75.5 -> 61.5 (60), 16-5 84.5 -> 69 (66), 13-7 58.5 -> 41.5 (40), 16-7 -> 41 (40),
  14-4 90.5 -> 83.5 (67.5); no move: 10-6 (83.5, t60).
- 23:45 10-7: the Thornvine Lasher on Briar Garden's list would need its budget fit at Map 7 (its tier-2 pack's map): 3/8 -> 2/6 (L1 106% ->
  82%), too weak to lift 10-7; reverted (nothing committed). Probing Hedgehog Matron (Rare, 3/10, Shield on spawn; in band at Map 10) and
  Monarch Butterfly (Rare, 2/10 Flying Poison) in 10-7's deck instead (dec107.sh).
- 23:45 round 2 searches done: 9-2 99.5 -> 82.5 (85), 9-6 76 -> 66.5 (65), 13-5 78.5 -> 72.5 (66), 11-4 90 -> 80 (72), 10-2 98 -> 88.5 (84);
  no move: 14-3 (85, t75), 1-5 (58, t40), 17-7 (35, t60), 17-8 (33, t40: in band on 7300), 20-9 (35.5, t40: in band on 7300). Fresh-seed
  checks of every RESULT queued (vs_run.sh: ver_swaps_0/1.sh, vs0/vs1.log); 4-2 search with the River Dolphin queued (swaps/4-2.log).
- 23:50 fieldver2 (fresh 5100): 4-6 rain+thunderstorm 78.5 -> 54 (60), kept; 12-7 rain+timberFair 56.5 -> 70 (60), worse: 12-7 left as it is;
  17-1 thunderstorm 94 -> 84.5 (90, in band) frees Windy for 17-2: 67.5 -> 89 (85) on 5100, 89.5 on 7300, leader kept (decision BALROAD1-2:
  the field, the smallest lever, reaches it; Bramble Sprout leading would give 82 / 93.5 with Windy). 10-7 Thornvine x3 + leading 59.5 -> 55 on
  5100 (not taken, see 23:45).
- 23:55 field plan applied (tools/balroad3_fields_2026_12_14.py -> docs/design/field3-2026-12-01.json -> canonical/map-fields.json): 16 fights
  (0-3, 3-4, 4-3, 4-4, 4-6, 7-7, 8-5, 9-4, 9-5, 9-7, 17-1, 17-2, 18-3, 18-4, 19-4); tests field3 3929/3929, tiles1-fields20 134/134.
  The lock is held by another agent's job (decks1 auto.sh) since 23:46; the swap checks, 10-7 probes and the bake wait.
- 00:05 (12-15) the lock is held by DECKS1 (another agent's one-hold run, about 1.75 h from 23:46), so the fresh-seed checks of the swaps moved to
  GitHub: balroad3-f1 (run 49328823443, seeds 5100, 200 games, at a40f2e802: fields only) and balroad3-f2 (run 49329099530, the same seeds, at
  a1bc4facd: the 20 trial swaps). Kept (closes 2+ on fresh seeds; docs/balance/balroad3-fixes.jsonl, applied with dated notes): 10-2 98.5 -> 87.5
  (84), 11-4 87 -> 81 (72), 13-7 61.5 -> 44 (40), 14-4 89 -> 85 (67.5), 14-6 71 -> 56.5 (60), 15-3 96.5 -> 75.5 (81.4), 15-7 81.5 -> 60.5 (64.3),
  16-5 84.5 -> 71.5 (66), 16-7 51 -> 38 (40), 18-5 57.5 -> 31 (40), 6-3 90.5 -> 64.5 (68), 6-5 92 -> 90 (66), 9-2 98 -> 80 (85), 9-8 69 -> 39.5
  (40), 4-2 96.5 -> 83 (84; River Dolphin x2 for Green Frog x2, decision SKPREM1-3). Dropped: 13-5 (74.5 -> 77.5), 14-5 (+1), 6-2 (+1), 9-6 (+1.5).
  15-5's Clownfish move (85.5 -> 69.5) would put the Clownfish in 7 of Map 15's fights (skir1: 6): Reef Shark x1 -> Giant Clam x1 instead
  (seeds 7300 85 -> 73; fresh check in the next GitHub run). skir1_rules: no new break, Map 18's 5 mix breaks gone; lead 732/745 as before.
  The local queue (vs_run.sh, the 4-2 search) was stopped as GitHub did its work.
- 00:15 GitHub balroad3-2 (run 49330413473, 200 games, seeds 9100, at 0688ba874: new reference decks + 15 field moves + 16 swaps + River
  Dolphin): main 142: 98 in band / 110 within 10 / 7 beyond 20 (balroad3-1 77 / 87 / 10; skprem1-7 98 / 113 / 3 on the stale decks). Fresh
  seeds 5100 (balroad3-f3, run 49330424561): 102 / 117 / 4 (balroad3-f1, fields only: 89 / 103 / 8). 15-5's Giant Clam: 85.5 -> 78.5 fresh
  (72.9), kept (note filled in). Beyond 20 on 9100: 14-5 +32.5, 10-7 +29, 10-6 +25.5, 17-7 -26, 6-5 +25, 2-4 +21, 14-4 +20.5.
  (The 23:55 line's "16 fights" is 15.)
- 00:40 CI tests at 7c00f8914 (run 49331570779): 92 failing vs 87 at 7aaab793e; new: bal2 (6-3's Cottonmouth x3 is a Rare in a normal skirmish
  before Map 10), unit-themes (regenerated now), e5det / fx1206 / adminreq1 (browser checks on index.html, not rebuilt since the data changes:
  rebuild queued under the lock). 6-3 now takes the search's other move, Raft Spider x4 -> Fire Ant x4 (seeds 7300 93.5 -> 85; fresh check on
  GitHub, only=6-3); bal2 208/208, skir1_rules no new break.
- 00:45 6-3 Fire Ant x4 on fresh seeds (GitHub balroad3-f4, run 49336469728, only 6-3): 90.5 -> 83 (68), kept.
- 01:25 (12-15) DECKS1 released the lock at 01:21; the session was interrupted at 01:24 but no background job was lost (uptime 3:41). Done in the
  bake: PRO / BPRO / WPRO Map 1, PRO + BPRO Map 3 (docs/balance/bpro2/bench-deck-map03-mb-2026-10-31.*: bake output, kept). The bake runs as
  phases (bake2.sh JOBS=..., phases.txt): phase A = every map whose PRO / BPRO / WPRO decks break the map rule after SKPREM1 and Lilypad Reach;
  phase B = the rest of the changed lists (decks still legal).
- 01:25 10-7 (decision BALROAD1-2): Hedgehog Matron x3 65 (leading 61.5), Monarch Butterfly x3 64 (leading 57), both 72 (seeds 7300, from 65.5);
  with Thornvine Lasher's Map 7 fit (2/6) no existing card within Map 10's skills and budget lifts The Briar Queen: left as it is (say so).
  Round 3 searches (no --dir): 17-7 no legal move closes 2+; 6-5 and 14-4 finishing; the rest of round 3 stopped to wrap up (owner: release
  when done).
- 01:35 round 3: 6-5 and 14-4 no further move. Final road on GitHub (balroad3-3, run 49348497898, 200 games, seeds 9100, at c48032df0): main 142:
  97 in band / 109 within 10 / 7 beyond 20 (side 15: 8 / 9 / 6); only 6-3 moved against balroad3-2 (the bal2-safe Fire Ant: 66 -> 86.5, t68).
  Beyond 20: 14-5 72.5 (40), 10-7 69 (40), 17-7 34 (60), 10-6 85.5 (60), 6-5 91 (66), 2-4 81 (60), 14-4 88 (67.5). Worst maps by mean gap:
  6 Gatorback Swamp 13.4, 14 The Sea Grotto 13.0, 10 Briar Garden 12.8, 2 Clovermead 12.0, 1 Thistlewood 10.5.
- 01:35 decisions.json: outcomes on BALROAD1-1 / BALROAD1-2 / SKPREM1-3 / PRICE2-2, new DONE row BALROAD3-1 (the reference-deck repair, under the
  owner's 22:14 delegation); decisions.md regenerated (tools/hub/build_hub.py's _dec_md).
- 02:00 CI at 1e826f5a0 (rebuilt; run 49349346435): 87 failing, as at 7aaab793e (docs/design/skprem1/ci-fails-head-7aaab793e.txt); new only
  unit-themes (6-3's Fire Ant moved its counts: regenerated again), mobile-nav passes now. Card matrix (local, 215 s): 0 failures, 201 golden
  diffs, every one from the three re-fit cards (their duels; the Cocoon's random Insect hatch; 10 random-deck matches), 61 stalemates as the
  golden had: golden updated (tests/golden/card-matrix.json; before kept at /home/claude/balroad3-work/card-matrix-golden-before.json).
- 02:05 phase B reduced to the lists that gained cards (Briar Garden +Robin, Redwood Giants +Water Shrew, Sea Grotto +Lamprey, Clovermead +Terrier
  Pup's WPRO, Windfall Orchard's first BPRO / WPRO): bake2.sh JOBS=PHASE_B2 (log bake-b.log), alongside phase A. Lists that only lost cards
  their decks did not hold (Mangrove Shallows, The Long Grass, Gatorback Swamp, Sunken Grove, Gannet Cliffs, Sable Swampmire, Morel Hollow,
  Coral Current) keep their legal decks.
- 02:55 bake done (39 runs; bake-done.txt). Applied: deck1 apply (14 maps: mf mb mg mp mc m8 mq m7 m2 md mpd mh mr mtg), bpro2 apply (Maps 1-5, 7,
  8, 10-12, 14, 15; Windfall Orchard's first BPRO), wpro apply (12 maps incl. Windfall Orchard's first WPRO); skill2_pro_rebake (14 fields, 4
  leaders). Checks: deck1 check / pro_check: only mn (The Glimmer Depths, opens at Map 21) keeps its 7 problems (was 74 of 234 decks with
  problems, now 7 of 233); bpro2 check ok; wpro check ok. Maps 0-20: PRO 89, BPRO 82, WPRO 41 decks.
- 03:00 rebuilt; smoke 7/7; package tests: pro 120 sub-checks failing (SKPREM1 left 266; 131 at its base), deck1 12 (as after BALROAD1),
  bal11-wk crashes as before BALROAD1 (pre-existing), skir1 26 (SKPREM1 28), lead 13 (as base), field3 / tiles1-fields20 / bal2 / trench /
  unit-themes pass; field4 had a third failure: 19-4's Sand Veil boon needs the Sandstorm (my heatwave+quicksand dropped it): 19-4 back to
  sandstorm+heatwave (field4 2 failures, as before); PRO fields re-baked again; rebuilt. Final GitHub road and CI next.
- 03:05 final road on GitHub (balroad3-4, run 49367185306, 200 games, seeds 9100, at 17cbd1946): main 142: 96 in band / 108 within 10 / 7 beyond
  20; side 15: 8 / 9 / 6. Only 19-4 moved against balroad3-3 (its Sandstorm back: 67.5 -> 79.5, t62). CHANGELOG entry written; CI on 17cbd1946
  pending for the checks line.
- 03:35 CI at 17cbd1946 (run 49367187983): 85 failing vs 87 at 7aaab793e; nothing new; bal11-wk and card-matrix pass again
  (docs/design/balroad3-ci-fails-17cbd1946.txt). CHANGELOG checks line filled. DONE. Next (not this package): the fights no field or legal
  swap reaches (14-5, 10-7, 10-6, 6-5, 14-4, 2-4 too easy; 17-7 too hard) want a Shield / Health lever or list cards; phase B's legal-deck maps
  (Mangrove Shallows, Long Grass, Gatorback Swamp, Sunken Grove, Gannet Cliffs, Sable Swampmire, Morel Hollow, Coral Current) could be re-searched;
  PRO marks (pro_ease) and the BAL13 summary not re-run; Map 24's reference deck still holds walk-pool cards (beyond 20).
