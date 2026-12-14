# BALROAD2 log (2026-12-14)

Re-tune Maps 0-20 after TILES1-FIELDS20. Brief: `/home/claude/briefs/balroad2.md`. Branch batch-1214, worktree /home/claude/b1214
(start HEAD 314f94988). Push after each commit, no force. Levers in order: (a) fight field choice from the map's pool, (b) deck swaps
from the map's own list (skir1 rules), (c) a field's own numbers only if clearly over-tuned across several fights.

## Steps
- [x] 0. Road before on GitHub: run 49220773626 (tag balroad2-0, 200 games, 314f94988): main 142: 80 in band / 92 within 10 / 12 beyond 20;
  side 15: 8 / 9 / 5 (docs/balance/skirmish-pass-balroad2-0.jsonl). Same as fields20-1 but 6-5 92.5 (-1.5) and 6-7 66.5 (+5).
- [x] 1. List the fights TILES1-FIELDS20 moved and those off band; read how fight fields are chosen
- [x] 2. Fixes: field choice (29 fights), then deck swaps (21 fights); each checked on fresh seeds locally
- [x] 3. Re-check BALROAD1-2's five fights (9-7, 9-1, 2-4, 10-7, 12-4); trench test only if touched (not touched: no raid data changed)
- [x] 4. Road after on GitHub (balroad2-4); smoke; tests naming changed decks / fields; card-matrix; CHANGELOG

## Notes
- 2026-12-14: restart right after start; nothing was done before this log (HEAD 314f94988, clean).
- Numbering: fight codes are the summaries' (code); the brief's moved list is in node keys (key 7-5 = code 8-5 The Oath Ring, key 10-8 = code 15-8).
- Field changes per fight (5d83a82e6 -> now, canonical/map-fields.json): most of the easier moves come from Swamp Fever leaving (6-1, 6-3, 6-5, 6-7,
  8-2, 8-5, 13-5, 13-6) and River Rapids leaving (15-2, 15-5, 15-8), not from the new tile fields; 12-7 harder with Timberfall.
- Tools (outside the repo, /home/claude/br2-scratch): probe.js = one fight through G.simulateReferenceFight with another field list (rules from
  tools/field3_apply.py fight_rules) and / or deck swaps; sweep.sh = every same-size field list of the map's pool. Tune seeds 7300, fresh 5100,
  GitHub measure 9100.
- Step 1 field sweeps (200 games, seeds 7300): sweep1.log / sweep2.log in /home/claude/br2-scratch (25 fights).
- Field sweeps (seeds 7300, 200 games), the field lever's reach: 9-7 dark+sulphurFumes 8.5 -> stalactites+echoes 52 / sulphurFumes+echoes 48 (t60);
  9-1 dark+stalactites 60 -> sulphurFumes+echoes 84.5 / stalactites+echoes 83.5 (t90): the Dark field is what the Roost's bats win in (BALROAD1-2's
  leader finding). 12-7 31.5 -> timberfall+fog 57 (t60). 20-3 82 -> desertChill+quicksand 71.5 (t71.4); 20-7 82.5 -> desertChill+heatwave2 64.5 (t64.3);
  20-8 40 -> desertChill+quicksand 61.5 (t60); 20-4 63 -> mirage+heatwave2 73.5 (t77.1). 15-2 99 -> tide 89 (t85.7). 18-4 43.5 -> highBranches+lianas 68 (t60).
  No field list reaches: Map 6 (6-3 >= 91, 6-5 >= 91.5, 6-7 >= 65.5), 8-5 >= 86.5, 8-2 >= 93, 13-4 >= 78, 13-6 >= 77, 12-4 >= 84.5, 10-7 >= 69.5,
  2-4 >= 87.5, 15-8 >= 70, 18-1 73.5-79.5: deck swaps next (lever b).
- Sweep 2 (67 more fights: every main fight 8+ off, and all of Maps 6, 8, 9, 12, 13, 15, 18, 20): sweep3.log / sweep4.log; matrix.js prints
  a map's fights x field lists. Field plan (31 fights, /home/claude/br2-scratch/fieldplan.json): kept each map's pool in use, the tile field in
  3+ fights, the tests' pinned fights (5-1, 9-8 boss, 12-2, 13-1, 18-1, 20-1, 20-2), the Tide-spout fight 3-4, bosses unchanged.
  Verifying on fresh seeds 5100 (ver0.log / ver1.log), then apply through docs/design/field3-2026-12-01.json + tools/field3_apply.py.
- Fresh seeds 5100 (ver0/ver1.log): 28 of 31 planned moves hold; 17-7 dropped (50 -> 51 fresh), 10-3 takes bishopPath+undergrowth (rookRow+undergrowth
  overshot to 57.5), 20-4 heatwave2+mirage and 20-8 desertChill+quicksand (desertChill+mirage overshot 20-4 to 86).
- Field commit: 30 fights (tools/balroad2_fields_2026_12_14.py, numbers in its comments); canonical/map-fields.json rewritten by field3_apply.py.
  GitHub measure of it started: run 49226255258 (tag balroad2-1). Next: tests that read fields; deck swaps (swapsearch.js, skir1 rules) for the
  fights the fields cannot reach: Map 6 (6-3, 6-5, 6-7), 8-5, 8-2, 13-4, 13-6, 12-4, 10-7, 10-4, 2-4, 15-8, 18-1, 18-2, 17-2, 17-3.
- GitHub balroad2-1 (run 49226255258, first plan of 30 fights): main 100 in band / 111 within 10 / 6 beyond 20 (from 80 / 92 / 12).
  tests/field3 then failed 4 checks (no two fights in a row on one set: 15-2/15-3, 16-5/16-6, 17-4/17-5; 9-2 must stay without Darkness): plan
  revised to 29 fights (9-1 echoes+sulphurFumes 82 fresh, 9-2 / 15-2 unchanged, 16-6 midsummer+tallGrass 65 / 65, 17-5 thunderstorm+windy 56 / 56);
  field3 passes; field4 (2) and biome3 (3) fail as at TILES1's baseline (pre-existing). Committed with the rebuild.
- 18-4 overshot on GitHub (73.5, t60; tune 66, fresh 68.5): deck swap to look at.
- Deck swaps next: swapsearch.js (every one-step swap skir1_rules.ok allows; screen at 60 games, top 6 at 200, seeds 7300; then fresh 5100).
- Swap searches running: /home/claude/br2-scratch/swaps_run.sh (two lanes, 30 fights, 4 greedy steps each, logs swaps/<code>.log; resumable:
  re-run the script, fights with a RESULT line are skipped). Then fresh seeds 5100, skirmish_pass apply, GitHub balroad2-2.
- Swap searches done (30 fights, swaps/*.log); fresh seeds 5100 (vs0/vs1.log): 22 kept (1-4, 2-4, 2-5, 6-3, 6-5, 6-7, 7-6, 8-5, 9-3, 10-4, 10-7, 11-4,
  11-6, 13-3, 13-4, 13-6, 15-2, 15-8, 17-2, 18-1, 18-2, 18-4; 15-8 / 18-4 overshoot on 5100 alone, checked on 6100 / 9100 too: they close 6 / 3 on
  average); dropped 0-4, 1-2, 1-3, 2-2, 8-2, 11-2, 17-3 (under 2 points fresh), 7-5 (no move). Joint skir1 check: Raft Spider in 6 of Map 6's fights
  (at most 5): 6-7 left out of the apply; 21 applied (docs/balance/balroad2-fixes.jsonl, skirmish_pass apply). skir1 check: no new break, two old
  ones gone (11-6 Fruit Bat off its pool, 13-3 Electric Ray + Sawfish). Next: 6-7 search without Raft Spider; 10-7, 2-4, 17-2 a further 4 steps.
- GitHub checkpoint balroad2-2 (run 49236027035; revised fields + 21 swaps): main 113 in band / 124 within 10 / 3 beyond 20.
- Round 2 (swaps2/*.log): 6-7 without Raft Spider: Planarian x3 + Alligator x1 -> Anhinga x3 + Cottonmouth x1, 65.5 -> 52.5 fresh (41.5 tune);
  2-4 Field Mouse x1 -> Cottontail x1, 76.5 -> 73 fresh; 10-7 and 17-2 no further move. Applied (docs/balance/balroad2-fixes2.jsonl); skir1 check: no new break.
  17-2 on 9100 did not move (68 GitHub before, 62.5 after); over four seed sets the swap averages +4.4 toward the target: kept. Note: a probe's
  rebuilt "old" deck plays other games than the file's (deck key order changes the draw order), so per-seed old/new pairs are noise-equivalent only.
- Lever (c) not used: no field is over-tuned one way across fights (Thunderstorm makes 2-3 / 4-5 / 17-x much harder but 15-2 easier).
- GitHub balroad2-3 (run 49237757117): main 115 in band / 126 within 10 / 2 beyond 20 (6-7 66.5 -> 45, 2-4 76 -> 67.5).
- Package tests vs the base 314f94988 (worktree /home/claude/br2-base, same tests): pale-desert 1, rw3 2, biome3 3, field4 2, forge-curve 1,
  level-curve 3, node-ids 100, thematic 7, content10 1 fail identically; skir1 31 -> 30 (9-3's two-card family gone); unit-themes regenerated
  (node tools/unit_themes.js; the swaps moved its road counts), passes; lead 13 -> 14: 11-4's swap left its Fox Kit leader at 1 copy (SKLEAD1).
  11-4 back to its own deck (balroad2-fixes3.jsonl): under SKLEAD1 the best swap is 87.5 -> 86 on fresh seeds (no move); lead 13 again.
  swapsearch.js now skips SKLEAD1 breaks. Smoke 7/7.
- Final road, GitHub run 49240510582 (balroad2-4, 200 games): main 142: 114 in band / 125 within 10 / 2 beyond 20 (before 80 / 92 / 12);
  side 15: 8 / 9 / 5 (unchanged). 45 fights moved, 42 closer; further: 15-4 (0.9 -> 3.6 off), 15-5 (7.6 -> 8.1), 17-2 (-17 -> -22.5 on 9100;
  +4.7 pooled over 7300 / 5100 / 6100 / 9100, kept). Beyond 20: 10-7 The Briar Queen 63.5 (40), 17-2 Hyena Chorus 62.5 (85).
  BALROAD1-2's five: 9-7 11.5 -> 51.5, 9-1 58.5 -> 86, 2-4 100 -> 67.5, 12-4 92 -> 82.5, 10-7 75.5 -> 63.5. Decision BALROAD1-2 rewritten to
  the two left (10-7, 17-2); decisions.md regenerated. Card matrix: 0 failures, 0 golden diffs (207 s). CHANGELOG entry. DONE.
