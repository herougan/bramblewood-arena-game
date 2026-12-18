# BALWALL1 working log (2026-12-19)
- Base = balwall1 HEAD a1d3d22d0 (RELEASE1218H + CARDFIX-B). Runs: A0 7300 50356579213 (tag balwall1-a0-7300), B0 9100 50356584082 (balwall1-a0-9100).
- A0 vs r1218h-7300: Maps 21-40 rows identical except 9-A-1 49.8 -> 86 (CARDFIX-B), 9-B-2 88 -> 92. Main 21-40 115/118/10; Maps 0-20 main 133/138/0.
- cands5: MET=1 (BALLIST1-4 reading: met skills may come in), ANYMAP=1 (skir1 rules incl. the reuse line on 21-40). GREEDY 10 / RANDOM 20 / SALT bw1.
- r1: 24 fights, 270 fight-trials, 15 runs (trial 0 = now), 100 games A 7300.
- r1 (100 g A, runs in r1-runs.txt): rows docs/balance/balwall1-r1.jsonl. r1s (400 g A, 57 trials in 3 runs 50364288780 / 50364326454 / 50364367061): picks 21-4 46->69.8, 23-7 18.5->39.5, 26-6 80.8->53.5, 27-5 74->63, 29-3 50.5->62, 30-1 91.5->68.8, 30-6 61.5->41, 30-7 86.5->76.3, 32-5 66.3->54.8, 32-6 83.3->53.3, 35-7 45.8->25.5, 36-2 87->59.3, 37-1 87->70.8, 37-5 57.8->51.3, 39-7 76.5->69.5, 9-A-3 38->44.8, 9-B-1 76->70.5; no gain: 22-1, 31-2, 9-B-2, 9-B-4.
- r2 (100 g A, from r1 bests: 21-2, 30-7, 31-2, 37-1, 39-7, 9-B-2, 9-B-4) and r2s (400 g A): no r2 deck beat its r1s pick but 9-B-4 (mantis-shrimp -1 -> giant-clam x1: 59.3 -> 54); 31-2 1.8 closer (drop).
- B1 (run 50368951481, 9100, 400 g, 15 r1s picks, tag balwall1-b1-9100): 14 close 2+ (9-B-2 0.0 dropped). 30-1 overshoots: B 94 -> 67.3 (band 68.5-84.5; A 68.8): too hard by 9 after too easy by 17.5.
- r3 (100 g A): 21-2 and 22-1, untested legal decks (grizzly-vanguard out / more arctic terns). r4 (400 g A): 30-1 without the skull vulture (beetle -> fossils).
- r3 (100 g A): 21-2 grizzly-vanguard -> mallard-halberdier (spill weak) 64 -> 77; 22-1 nothing (best 66 vs 77 now). r3s (400 g A): 21-2 59.8 -> 76.5.
- r4 (400 g A): 30-1 without the skull vulture: corpse-flower-beetle -> sabretooth-fossil x3 91.5 -> 85 (in reach of band, no crossing). Picked over the skull vulture (B1 67.3, below band).
- B2 (run 50374299408, 9100): 30-7 85.5 -> 74.3, 9-B-4 60.3 -> 51.0, 37-1 89.5 -> 72.0, 39-7 73.5 -> 70.8: all keep.
- 30-1 retrial B on a new seed 13100 (one B per fight per package): base 90.8 (run 50374380014) -> 86.8 (run 50374348905): closes 4.0, keep.
- Rule check on all picks (scratch tree /home/claude/wt-bw1-check): chk2140 135 -> 129 fights with breaks, no new break; philosophy check identical; skspread2 identical (321 / 1 failed, Map 40 20-1, base).
- B3 (run 50375916044, 9100): 21-2 59.3 -> 71 (closes 11.7). Final reads dispatched: A 50376447125, B 50376474273, C 191919 50376501304, base C 50376528579 (server restart meanwhile; runs kept).
- Final reads: A 50376447125, B 50376474273, C 191919 50376501304, base C 50376528579 (merge jobs re-run after a GitHub 503; base C's 13 measure shards too). Maps 21-40 main 115/118/10 -> 125/130/3 (A), 110/113/11 -> 120/124/3 (B), 106/113/9 -> 113/123/3 (C); Maps 0-20 rows identical. Apply checked on /home/claude/wt-bw1-check: decks equal the measured ones; tests bal7|skir1|skspread2|winrate-panel fail on base and proposal alike (bal7's K14 list 3 shorter).

## Review (coordinator 12-19, FIX FIRST)
- 39-7 (m3-c1) dropped: its swap took Map 39's Rare share 2/10 -> 0/10 (tests/road-rarity, skirmish_pass rareQuarterOk). The scratch cands5.js now refuses a Maps 21-40 skirmish deck under the test's share (25-40 a quarter, 21-24 5%) that lowers its share (39-7: 31 of the old candidates stay legal). Tables use final2-* (the final reads with 39-7's base row, same seed). Totals unchanged (39-7 beyond 20 either way).
- chk2140.js folded into tools/road4160/chk41.js (optional map range; the default Maps 41-49 output unchanged; `21-40` equals chk2140's output). Scratch scan tools stay in /home/claude/work/balwall1; RELEASE1218H's copied rows removed (runs named instead).
- Applied on balwall1 after merging batch-1023e (e6dbc8172; docs only since the measured base): apply.sh, 18 decks read back equal to fixes.jsonl, 39-7 unchanged; chk41 21-40 129 with breaks (base 135); tests as apply.sh's header (base worktree compared line by line).
