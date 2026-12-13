# BALROAD1 log (2026-12-14)

Brief: /home/claude/briefs/balroad1.md. Branch batch-1214 in /home/claude/b1214 (start HEAD fcbaaaa06). Push after each commit, no force.

## Items
1. tests/trench "right: overwhelmed too often (37%)": find the card changes, fix within the rules. — open
2. canonical/unit-themes.json regenerate + tests/unit-themes*. — DONE 01:58 (node tools/unit_themes.js; unit-themes-2026-10-19 passes)
3. PRO / BPRO rebake for the 35 re-keyed maps (consist1.offList), Maps 0-20 first. — open
4. Road swaps for the worst Maps 0-20 fights. — open
5. Road measure on GitHub before / after; card-matrix; smoke; CHANGELOG. — open

## Steps (newest last)
- 01:43 start; machine idle.
- 01:45 road before on GitHub: gh run 49142243045 (games 200, tag balroad1-1, ref batch-1214 @ fcbaaaa06).
- 01:50 trench bisect (tests/trench.js population, HEAD engine, /tmp/balroad1/trench_probe.js): right part 27% (8/30) at 956bee84f, 0f94d29bb, 1ec9d3931; 37% (11/30) from 21b3ed9ec (PRICE2 step 2: Honey Bee 0/5->1/2, Mayfly Dancer 1/7->1/4, Paper Wasp 3/4->2/3) and at every CONSIST1 commit. Each of the three alone: 33 / 33 / 37%. Population (150 seeds): 30.7% before, 33.3% now; 400 seeds now 33.3%. The 30-seed check sits on its 30% line; any ghost re-draw flips it.
- 01:55 eligibility probes (400/300 seeds): leaving out unobtainable cards makes ghosts stronger (fitDeckToRankCaps filter 39.7%, `unattainable` flag 43.7%): the left-out cards are weak ones. Not the fix.
- 02:00 road before fetched: docs/balance/skirmish-pass-balroad1-1.jsonl (+ -summary.md): main 142 fights, 79 in band, 90 within 10, 11 beyond 20 (same as consist1-final).
- 02:05 item 3 started: /home/claude/balroad1-work/bake_bpro.sh (outside the repo; resumable, done list bake-done.txt): bpro2 `run --map <id> --force` then wpro `run --map <id> --force`, one map a process under tools/pipeline/locked.sh, for the 21 offList maps of Maps 0-20 (m1 mf mq mb mg mp mc mw ms m8 mu m4 mh mr mk m2 m7 ml m5 my md). bpro2 plan refreshed for Maps 0-20 (new numbering). After: `bpro2 apply --maps <nums>`, `wpro apply`, checks, rebuild, tests 'pro'. Resume: re-run the script (it skips the done maps).
- (times from here are the machine clock) 01:58 item 4 queued: /home/claude/balroad1-work/curve.sh (skirmish_pass curve 50 --from=balroad1-1 --fixes=balroad1-fixes, the brief's flags, --only=9-7,9-1,9-8,15-5,2-4,10-7,12-8,16-7,16-3; the brief's "13-8" is key 13-8 = code 12-8 The Stag-Lord, "15-7 / 15-3" are keys = codes 16-7 The Horse-Lord / 16-3 Stoat Ambush, both carry Warhorse Charger (Recoil 1)). Resumable: the fixes file skips tuned fights.
- 02:05 PRO decks checked against the map rule (/home/claude/balroad1-work/pro_check.js, no games): 148 of 189 PRO / BPRO / WPRO decks of Maps 0-20 break it (PRO: cards first obtainable on Maps 24-46 after MAPS3, e.g. Alley Cat 41, Ibex Rockcaller 46, Balloon Archer 42). So PRO decks need the map-true optimizer too: /home/claude/balroad1-work/pro_maptrue.sh (deckopt --map <id> --budget 16000 --ladder none --workers 2 --tag 2026-12-14-balroad1-maptrue, 24 maps), then pro_skirmishes.js --kind pro. All three queues take the pipeline lock per map, so sims never overlap.
- 02:00 curve tool (docs/balance/balroad1-fixes.jsonl; --only matched keys too, so 3-4 / 13-7 / 16-5 came along): 9-8 70.5 -> 38, 16-3 91.5 -> 74, 16-7 62.5 -> 42 green on tune seeds; 16-5 84.5 -> 72; no move found for 2-4, 9-7, 10-7, 12-8, 15-5; 9-1 60 -> 74 (still off).
- 02:12 manual swaps (/home/claude/balroad1-work/fightprobe.js = G.simulateReferenceFight with a trial deck; road_batch1.log, 100 games, seeds 7300): 9-7 5-17% for every swap (even huntsman out 17%, bat out 25%), 9-1 57-65%, 2-4 100% for every Map 2 card, 10-7 82-88% with the list's strongest cards, 15-5 11-33% (weaker cards made it harder). 12-8 Grizzly Vanguard x4 -> Green Shield Bug x4: 31 -> 37. These five do not move by deck swaps: a leader / rule / bramble call (diagnostics next).
