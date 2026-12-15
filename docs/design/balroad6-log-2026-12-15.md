# BALROAD6 log (2026-12-15)

Brief: /home/claude/briefs/balroad6.md. Worktree /home/claude/b1214, branch balroad6, base main bba53cf06 (BALROAD5 merged).
Road before: balroad5-3 (GitHub 49534976575, 200 games): main 114 in band / 120 within 10 / 4 beyond 20 of 142; side 8 / 9 / 5 of 15
(docs/balance/skirmish-pass-balroad5-3.jsonl). Stop at 125+ in band, or two rounds with no gain.
Owner rules: no enemy bramble Health lowered (11-04), Shields within 2x each fight's rule, swaps only from the fight's own list,
SKSPREAD2's one-new-skill-in-the-first-fight rule. Leave BALROAD5-3's four (3-A-4, 3-A-5, 17-7, 17-1).

## Steps
- [x] 1 beyond 20: 6-4 Snapping Reeds, 6-5 Gator Slide, 10-7 Briar Queen, 2-4 Harvest Mice
- [x] 2 the other out-of-band main fights, worst first (within 10 first)
- [x] 3 verify on the road seeds, apply, road on GitHub (balroad6-N) until 125+ or two rounds no gain
- [x] 4 lever for BALROAD5-3's fights (5 lines below), add to its options if it works on the road seeds
- [x] 5 tests (fights / decks read, skspread2, level-curve, card matrix if decks changed, smoke), CHANGELOG, decisions

## Notes
- start: fresh (no log). Work dir /home/claude/work/balroad6.
- 22:20 tools/skirmish_pass.js: curve --hpup (a too-easy fight with a Health cut gets Health back toward its own, before the Shield;
  never lower), --only=map:key (key 6-4 and code 6-4 are two fights). Health cuts on too-easy fights: 6-4 (6/15, owner HPCUT1 cut),
  6-5 (9/15), 6-2 (7/15, HPCUT1), 1-2 (6/15), 1-5 (6/12), 1-1 (5/15). Restoring is the owner's 11-04 direction (an exception undone).
- 22:22 curve round 1 (100 games, seeds 7300; --strict --shieldx=2 --hpfloor=1 --hpup; keep leaders / first / size, pool, distinct) on
  the 26 main fights out but BALROAD5-3's: fixes docs/balance/balroad6-fixes1.jsonl, log /home/claude/work/balroad6/curve1.log.
- 22:35 round 1 done (18 min). Verified at 200 games on seeds 9100 (tag balroad6-v1): kept 5 (balroad6-fixes1-kept.jsonl, 2+ closer):
  6-4 Snapping Reeds 94.5 -> 88 (Health back 6 -> 15), 6-5 Gator Slide 88.5 -> 82.5 (2 swaps + Health 9 -> 15), 10-4 Thornvine Arch
  88.5 -> 85.5 (Shield 17), 13-2 Monitor Roots 93.5 -> 87 IN (Shield 23), 1-5 Thistle Baron 55.5 -> 52 (3 swaps). Dropped (under 2 points):
  1-2, 2-2, 6-1, 10-2, 9-6, 11-2 (93 -> 91.5, in band but 1.5 points). Seeds 7300 at 100 games read ~4 points harder than 9100 on the
  picks (winner's curse of the move search). Health on Maps 0-1 moves nothing (your bramble = the enemy's Health + Shield there);
  Shield 6-12 on Map 6 moves 0-2 points. Map 6 is easy since BALROAD5's Pond Skater refresh.
- 22:45 fresh seeds 5100 (200 games, balroad6-s5100) on the 25 still out: in band there 5-5 58.5, 9-6 67, 10-4 79.5, 16-7 38, 17-8 35.5,
  19-5 58 (9100 noise-out: not chased). Out on both: too easy 1-1, 1-2, 2-2, 2-4, 2-5, 6-1..6-5, 10-2, 10-7, 11-1, 11-2, 11-4, 1-5;
  too hard 4-1, 9-5, 20-8.
- 22:47 round 2: skirmish_pass weak gained --easy (a stronger deck from the fight's own list: the strongest legal deck, then a bisection)
  and checks skir1's deck rules (SK1) on every trial deck (BALROAD5's 3-A-4 weak deck broke skir1). weak --easy --gap=5 on the 17 too-easy
  fights, weak --gap=10 on 6 too-hard (200 games, seeds 5100): balroad6-strong2 / balroad6-weak2.jsonl, log work/balroad6/weak2.log.
- 22:55 round 2 (weak, 200 games, seeds 5100): weak --easy's "strongest legal" decks (by the card pass's predicted strength) played EASIER
  (2-4 82.5 -> 87, 10-7 51.5 -> 67.5, 6-5 80 -> 96, 10-4 79.5 -> 98): the predictor misleads on enemy decks; weak (too hard) bisections
  worked. Verified at 200 games on 9100 (balroad6-v2): kept 4 (balroad6-fixes2-kept.jsonl): 5-5 Eagle Stoop 52.5 -> 71.5 IN, 9-5 Sulfur
  Vent Path 48 -> 55.5 IN, 20-8 The Dry Well 49 -> 60 IN, 2-2 Wing Lines 100 -> 97.5 (out); 6-1 Leech Pools 99.5 -> 96.5 IN but breaks
  SKSPREAD2 (Anhinga Spearbird brings Ambush to Map 6's first fight: 2 new skills): dropped; 2-5 worse (50 -> 55): dropped.
  Projected main in band 118 (balroad6-b3).
- 23:00 tools: skspread1 okDeck (a trial deck adds no SKSPREAD2 break), checked by curve and weak beside SK1; weak --scan=K: the one-card
  steps by measure (every movable card x every list card, whole swaps, K games each, the best 4 again at the full games).
- 23:02 round 3: weak --scan=40 (200 games, seeds 5100) on the 22 main fights still out but BALROAD5-3's: balroad6-scan3e / -scan3h.jsonl.
- 23:08 round 3 (weak --scan=40, seeds 5100) verified at 200 games on 9100 (balroad6-v3): kept 4 (balroad6-fixes3-kept.jsonl): 10-4
  Thornvine Arch 85.5 -> 78.5 IN, 10-7 The Briar Queen 62.5 -> 43 IN (Field Crow x4 -> Garden Tiger Moth x4), 11-1 Clover
  Path 100 -> 93 IN, 11-2 Nursery Warren 93 -> 89 IN; dropped 2-5 (50 -> 49, in band but 1 point), 10-2 (worse), 1-5 (worse).
  skspread2 322/322 with all seven. Projected main in band 122 (balroad6-b4).
- 23:15 BALROAD5-3 levers (200 games, 9100 / fresh 5100; work/balroad6/lever.js, BALROAD3's probe.js for fields):
  17-1: Windy 79.5 -> 88 / 75.5 -> 87 (band 82-98), but it repeats 17-2's set (field3 rule 2) and 17-2 without Windy plays 68.5 / 67.5 (77-93): net 0.
  17-7: its Wildfire is the weight (Thunderstorm alone 81 / 80); Wildfire+Windy 44 -> 51 / 40.5 -> 49.5 (52-68): within 10, not in band.
  3-A-5 / 3-A-4: a side-map deck rule (the Map 9 deck once Map 8 is cleared) puts 3-A-5 in (40.5 -> 59.5 / 50 -> 63.5) but 3-A-2 / 3-A-3 out
  (75 -> 94.5 / 95): side in band 8 -> 8; 3-A-4 reaches 21 / 27 at best (no Ink Cloud: 13.5). No lever works cleanly: options unchanged, a line added.
- 23:20 round 4: curve 200 games, seeds 5100, --wide --steps=3 (+ strict, shieldx 2, hpup) on the 16 main fights still out but the noise
  ones (9-6, 16-7) and BALROAD5-3's: balroad6-fixes4.jsonl, log work/balroad6/curve4.log.
- 23:36 round 4 (curve, 200 games, seeds 5100, --wide) verified on 9100 (balroad6-v4): kept 6 (balroad6-fixes4-kept.jsonl): 1-5 Thistle
  Baron 52 -> 40.5 IN (a swap + Health 6 -> 12, its own), 2-5 Old Hare 50 -> 46.5 IN (a swap + Shield 5), 6-3 Cypress Roots 81.5 -> 76 IN
  (a swap + Shield 11), 6-5 Gator Slide 82.5 -> 68.5 IN (2 swaps + Shield 17), 19-5 Obsidian Nest 54.5 -> 59 IN (2 swaps), 11-4 Dewfall
  Meadow 89 -> 85.5 (Shield 21; out); dropped 6-1 (1 point), 6-2, 6-4, 10-2, 2-4. skspread2 322/322. Projected 127 in band (b5).
- 23:40 final: arena_app.js from the round-0 copy, the 4 rounds' kept fixes merged into docs/balance/balroad6-final.jsonl (16 fights, one
  dated note each; work/balroad6/final.py) and applied; local check balroad6-fin (200 games, 9100) = every projected row. Rebuilt.
  Stop rule met (125+). GitHub road balroad6-1 next.
- 23:50 road balroad6-1 (GitHub 49578582648, 200 games, at 5cf170630): main 127 in band / 129 within 10 / 1 beyond 20 (balroad5-3:
  114 / 120 / 4), side 8 / 9 / 5 (same). Every row = the local projection (balroad6-b5). Came in: 20-8, 5-5, 11-2, 19-5, 2-5, 6-3, 6-5,
  9-5, 10-4, 13-2, 1-5, 10-7, 11-1; none left. Beyond 20: 2-4 Harvest Mice +21.
- 00:05 tests: named set (work/balroad6/tests.regex, 30): 17 passed, 13 failed; the 13 fail on base bba53cf06 too (/tmp/br6base), every
  failing check the same (work/balroad6/tdiff) but level-curve's "fights with a lower Health" 38 -> 35. skspread2 322/322. Card matrix:
  0 failures, 0 golden diffs, 61 stalemates. Smoke: 4 passed, 0 failed, 3 cached. Decision BALROAD6-1 DONE; BALROAD5-3 body + one line.
  CHANGELOG. DONE.
