# BALROAD7 log (2026-12-16)

Brief: /home/claude/briefs/balroad7.md. Worktree /home/claude/b1214, branch balroad7, base main ef8a5d295.
Road before: balroad6-1 (GitHub 49578582648, 200 games): main 127 in band / 129 within 10 / 1 beyond 20 of 142; side 8 / 9 / 5 of 15
(docs/balance/skirmish-pass-balroad6-1.jsonl). Stop at main 130+ and side 11+ in band, or two rounds with no gain.
Owner rules: no enemy bramble Health lowered (11-04), Shields within 2x each fight's rule, swaps only from the fight's own list
(leaders, first-clear cards, deck size kept), SKSPREAD2's one-new-skill-in-the-first-fight rule (okDeck).

## Steps
- [ ] 1 side 8 The Mycelium Deep (8-A-1..8-A-5 too easy)
- [ ] 2 side 3 3-A-4 / 3-A-5 too hard: only a new lever
- [ ] 3 main out: too easy 1-1, 1-2, 2-2, 6-1, 6-2, 6-4, 10-2, 11-4, 9-6, 2-4; too hard 4-1, 17-8; Map 6 legal swaps note
- [ ] 4 verify on road seeds, apply, GitHub road (balroad7-N) until stop rule
- [ ] 5 tests (fights / decks read, pale-desert if 18-A, skspread2, level-curve, unit-themes, card matrix, smoke), CHANGELOG, decisions

## Notes
- 00:15 start: fresh (no log). Work dir /home/claude/work/balroad7.
- 00:35 side 8 (mz, The Mycelium Deep): it opens after Map 10, so it plays Map 10's reference deck against Map 8 level enemies (Lv 2,
  elite / boss Lv 3). Health at its own on all five; Shield (raw) 8-A-1 rule 10, 8-A-2 ov 9 / rule 10, 8-A-3 ov 3 / 15, 8-A-4 ov 13 / 15,
  8-A-5 ov 26 / 30. Shield at 2x the rule moves little (8-A-3 93 -> 88 at 100 games, seeds 7300; BALROAD5: 8-A-5 at 150 still 60).
- 00:38 new lever: skirmish_pass weak --random=K (K legal decks of the fight's list drawn at random, any strength, screened at --scan
  games ranked by gap + your bramble's damage, the best 6 at the full games, then the measured one-card steps). Earlier rounds only
  tried one-card steps or decks ordered by the predicted strength. Round 1: --random=120 --scan=40, 200 games, seeds 7300, on side 8
  (5), the brief's 10 too-easy main fights, 4-1 / 17-8, and 3-A-4 / 3-A-5 (the new lever): balroad7-r1e / -r1h.jsonl, work/balroad7/r1.log.
- 01:12 round 1 side 8 (random 120 + steps, 200 games, seeds 7300; balroad7-r1e.jsonl): every random legal deck of side 8's list plays
  easier than its deck now (97-100% at 40 games; 69-188 legal decks a fight under K14), so the decks there are already the list's strongest.
  Steps: 8-A-2 96 -> 89.5 (Plague Gnat Cloud x2 -> Hawthorn Shieldbug x2), 8-A-5 83.5 -> 78 (Puffball Bombardier x2 -> Plague Gnat Cloud);
  8-A-3 95, 8-A-4 78.5 unmoved. (A first try drew K14's 1-copy cap: decks of singles; fixed, file balroad7-r1e-k14cap.jsonl kept.)
  The machine is shared (load 6-9 on 2 cores: other agents' trials, perf scans under the lock), so a fight takes 6-9 min. Round 1b:
  the too-hard fights (random 120) then the too-easy main ones (random 60 + steps): run1b.sh, r1b.log.
- 01:20 Map 6 legal swaps (work/balroad7/why6.js: every whole one-card swap, what blocks it): 6-1 Leech Pools 0 of 22 (two movable cards,
  Nutria Reedcutter and Raft Spider; 10 bring a second new skill into Map 6's first fight (SKSPREAD2), 6 are other fights' rewards, 4 over
  the rarity cap, 2 skir1 reuse limit, 2 K14, 2 Baby); 6-2 Toad Hollow 6 of 50 (Cypress Root Lurker, Constrictor Coil, Anhinga Spearbird in;
  25 other fights' rewards, 10 rarity, 9 SKSPREAD2); 6-4 Snapping Reeds 12 of 30 (12 rewards, 6 rarity). BALROAD6 measured all of them:
  6-2 / 6-4 stay 97+ / 84+; Shield to 2x the rule (12) and 6-2's Health back to 15 move 6-1 / 6-2 1-2 points (96-98 / 97).
- 01:25 GitHub trials (the local lock is shared): a trial arena_app.js committed off the working tree (temporary index, work/balroad7/
  ghtry.sh) onto the scratch branch balroad7-try (fast-forward, deleted at the end), measured by road-measure.yml (200 games, --only).
  T1 = Shields at 2x the rule (level-curve 3's limit) on 14 fights + side 8's two step decks. 9100 / 7300 (base 7300 = balroad7-t0-7300):
  9-6 76 -> 59 / 72.5 -> 57 (Shield 0 -> 20: past the target), 16-7 50.5 -> 44.5 IN / 41 -> 38 (Shield 9 -> 16, its rule 32), 6-1 99.5 -> 98.5 /
  99 -> 96.5 (12), 6-4 88 -> 85 / 82 -> 80.5 (12), 6-2 98.5 (12 + Health back to 15), 10-2 92.5 / 92.5 (20), 11-4 86 / 77 (24), 2-2 / 2-4 none (4);
  side 8-A-2 93 -> 88 (deck + 20), 8-A-3 94.5 -> 87.5 (32), 8-A-4 81.5 -> 71 (32), 8-A-5 80 -> 66.5 (deck + 60), 8-A-1 100 (20): none in band.
- 01:30 T2 (seeds 5100 fresh + 9100): 9-6 Shield 13; 6-1 Shield 12 + Bog Leech 3 -> 4, Raft Spider 2 -> 1; T1's others again.
