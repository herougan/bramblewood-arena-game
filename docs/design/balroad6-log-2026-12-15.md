# BALROAD6 log (2026-12-15)

Brief: /home/claude/briefs/balroad6.md. Worktree /home/claude/b1214, branch balroad6, base main bba53cf06 (BALROAD5 merged).
Road before: balroad5-3 (GitHub 49534976575, 200 games): main 114 in band / 120 within 10 / 4 beyond 20 of 142; side 8 / 9 / 5 of 15
(docs/balance/skirmish-pass-balroad5-3.jsonl). Stop at 125+ in band, or two rounds with no gain.
Owner rules: no enemy bramble Health lowered (11-04), Shields within 2x each fight's rule, swaps only from the fight's own list,
SKSPREAD2's one-new-skill-in-the-first-fight rule. Leave BALROAD5-3's four (3-A-4, 3-A-5, 17-7, 17-1).

## Steps
- [ ] 1 beyond 20: 6-4 Snapping Reeds, 6-5 Gator Slide, 10-7 Briar Queen, 2-4 Harvest Mice
- [ ] 2 the other out-of-band main fights, worst first (within 10 first)
- [ ] 3 verify on the road seeds, apply, road on GitHub (balroad6-N) until 125+ or two rounds no gain
- [ ] 4 lever for BALROAD5-3's fights (5 lines below), add to its options if it works on the road seeds
- [ ] 5 tests (fights / decks read, skspread2, level-curve, card matrix if decks changed, smoke), CHANGELOG, decisions

## Notes
- start: fresh (no log). Work dir /home/claude/work/balroad6.
- 22:20 tools/skirmish_pass.js: curve --hpup (a too-easy fight with a Health cut gets Health back toward its own, before the Shield;
  never lower), --only=map:key (key 6-4 and code 6-4 are two fights). Health cuts on too-easy fights: 6-4 (6/15, owner HPCUT1 cut),
  6-5 (9/15), 6-2 (7/15, HPCUT1), 1-2 (6/15), 1-5 (6/12), 1-1 (5/15). Restoring is the owner's 11-04 direction (an exception undone).
- 22:22 curve round 1 (100 games, seeds 7300; --strict --shieldx=2 --hpfloor=1 --hpup; keep leaders / first / size, pool, distinct) on
  the 26 main fights out but BALROAD5-3's: fixes docs/balance/balroad6-fixes1.jsonl, log /home/claude/work/balroad6/curve1.log.
