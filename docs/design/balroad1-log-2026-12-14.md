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
