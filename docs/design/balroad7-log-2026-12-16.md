# BALROAD7 log (2026-12-16)

Brief: /home/claude/briefs/balroad7.md. Worktree /home/claude/b1214, branch balroad7, base main ef8a5d295.
Road before: balroad6-1 (GitHub 49578582648, 200 games): main 127 in band / 129 within 10 / 1 beyond 20 of 142; side 8 / 9 / 5 of 15
(docs/balance/skirmish-pass-balroad6-1.jsonl). Stop at main 130+ and side 11+ in band, or two rounds with no gain.
Owner rules: no enemy bramble Health lowered (11-04), Shields within 2x each fight's rule, swaps only from the fight's own list
(leaders, first-clear cards, deck size kept), SKSPREAD2's one-new-skill-in-the-first-fight rule (okDeck).

## Steps
- [x] 1 side 8 The Mycelium Deep (8-A-1..8-A-5 too easy)
- [x] 2 side 3 3-A-4 / 3-A-5 too hard: only a new lever
- [x] 3 main out: too easy 1-1, 1-2, 2-2, 6-1, 6-2, 6-4, 10-2, 11-4, 9-6, 2-4; too hard 4-1, 17-8; Map 6 legal swaps note
- [x] 4 verify on road seeds, apply, GitHub road (balroad7-N) until stop rule
- [x] 5 tests (fights / decks read, pale-desert if 18-A, skspread2, level-curve, unit-themes, card matrix, smoke), CHANGELOG, decisions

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
- 01:45 T2 / T3 (GitHub, 200 games; 9100 / fresh 5100 / 7300; base 9100 = balroad6-1, 5100 / 7300 = balroad7-t0*): "fresh" below = 9100 and
  5100 together (400 games), the 2+ rule on it. Kept: 16-7 Horse-Lord Shield 9 -> 16 (its rule 32): 50.5 -> 44.5 / 38 -> 34 / 41 -> 38;
  9-6 Glowworm Deep Shield 0 -> 7 (rule 10): 76 -> 67 / 67 -> 63 / 72.5 -> 68.5 (Shield 13 / 20 overshoot: 60 / 59); 6-1 Leech Pools Shield
  0 -> 12 + Bog Leech 3 -> 4, Raft Spider 2 -> 1 (a copy shift, the only deck move SKSPREAD2 leaves it): 99.5 -> 98 IN / 99.5 -> 96;
  6-4 Shield 6 -> 12: 88 -> 85 / 84.5 -> 82.5 (out, 2.5 closer); side 8-A-2 (step deck + 20) 93 -> 88 / 90.5 -> 84.5, 8-A-3 (32) 94.5 ->
  87.5 / 93.5 -> 86, 8-A-4 (32) 81.5 -> 71 / 75 -> 65.5, 8-A-5 (step deck + 60) 80 -> 66.5 / 83 -> 59 (all closer, none in band on 9100).
  Dropped (under 2 closer): 6-2 Shield 12 + Health back 15 (98.5 / 97), 10-2 Shield 20 (92.5 / 91), 11-4 Shield 24 (86 / 75.5), 2-2 / 2-4
  Shield 4 (no change), 8-A-1 Shield 20 (100), 17-8 r1h random deck (Badger Lumberjack, a Howdah -> Acacia Giraffe x2: 31 / 32.5 / 38 from
  25.5 / 35.5 / 32: 1.25 closer). 6-1's other copy shift (Planarian 4) 98 / 99: not taken.
- 01:55 round 1b (local): 3-A-4 / 3-A-5 random search (the new lever for BALROAD5-3's side fights): 3-A-4 has 20 legal decks, best 24
  (now 26.5 on 7300, band 59.5-75.5); 3-A-5 has 14, all harder (33-47 vs 53 now): its deck is already the list's weakest. No lever: left.
  4-1 / 17-8 read in band on 7300 (86 / 32 -> random 38), so no search there. The other chunks refused: disk under 3 GB (locked.sh guard,
  not this package's files; my trial copies removed). Local sims are off for now: everything else on GitHub.
- 02:00 round 2 = the GitHub scan (work/balroad7/gscan.py; cands.js): every legal one-step deck (whole swaps from the fight's list and 1-copy
  shifts, held to the weak tool's rules: rarity, rewards, Baby, copy caps, size, distinct, skir1, SKSPREAD2, K14), up to 28 a fight, trial i
  = each fight's i-th deck in one commit on balroad7-try, 200 games on seeds 5100 (tune); 13 fights (10-2, 11-4, 4-1, 17-8, 1-1, 1-2, 2-2, 2-4,
  6-4 Shield 12, 6-2 Shield 12 + Health 15, 8-A-1 Shield 20, 8-A-3 / 8-A-4 Shield 32). Rows: docs/balance/balroad7-gs1.jsonl.
- 02:35 round 2 verified (GitHub, 9100 / 7300; balroad7-vf1a / -vf1b.jsonl): 6-2 Raft Spider x3 -> Anhinga Spearbird x3 (+ Shield 12, Health 15)
  91 / 93.5 IN, but Raft Spider is 6-2's first-clear card (node firstCard): out. The tools missed it: lib_bramble has no
  nodeFirstClearCardIds, so --keep-first and weak kept only the exclusive cards (nodeRewardCardIds); skirmish_pass firstClearOf now adds the
  node's firstCard (else SKIRMISH_FIRST_PACK_CARDS). No fight since price6-3 lost its firstCard (checked); the owner's RW3 Reward picks live
  in Supabase (not checked offline). The rest under 2 closer: 6-4 (81 / 81 vs 85 / 80.5), 10-2 (93-94), 8-A-3 (84-88), 8-A-4 (69-74). Round 2: no gain.
- 02:45 applied (balroad7-fixes-kept.jsonl, 8 fights, a dated note each), rebuilt, pushed 7e96c2f34. Road balroad7-1 (GitHub 49610667348,
  200 games, 9100): main 130 in band / 131 within 10 / 1 beyond 20 (was 127 / 129 / 1), side 8 / 9 / 2 (was 8 / 9 / 5). Only the 8 fights
  moved, each = its trial: 16-7 50.5 -> 44.5 IN, 9-6 76 -> 67 IN, 6-1 99.5 -> 98 IN, 6-4 88 -> 85, 8-A-2 93 -> 88, 8-A-3 94.5 -> 87.5,
  8-A-4 81.5 -> 71, 8-A-5 80 -> 66.5. Main stop met; side 11+ not reachable (side 8's list, 3-A's weakest decks). Round 3: two steps.
- 03:05 round 3 = two steps (GitHub scan from each fight's best one-step deck, seeds 5100; balroad7-gs3.jsonl), verified on 9100 / 7300
  (balroad7-vf3a / -vf3b): kept 6-4 Snapping Reeds Raft Spider x3 -> Anhinga Spearbird x4, Nutria 2 -> 1 (+ Shield 12): 85 -> 78 IN /
  80.5 -> 80.5 (fresh 400 games 3.5 closer); 10-2 Quill Path Barkplate Beetle x4 -> Ladybird Guard x4, Cunning Vixen 2 -> 1, Robin 2 -> 3:
  92.5 -> 90 IN / 93 -> 91. Dropped: 2-4 (77-78 on 5100, verify next), 6-2 (95 keeping Raft Spider), 8-A-3 (83). Applied (fixes-kept, 9 fights).
- 02:40 resumed after a server restart (log times before this line ran ahead of the clock; from here they are the machine's). The 2-4
  verify ran before the restart (balroad7-vf4a / -vf4b): 2-4 Harvest Mice Skylark x4 -> Springtail Hopper x4 (its first-clear pack card,
  SKIRMISH_FIRST_PACK_CARDS), Cottontail -> Meadow Rabbit: 81 -> 79 / 82 -> 77 (3.5 closer; no longer beyond 20): kept. First-clear check
  redone with the 138-entry table too: no fight lost its card since price6-3. Applied (10 fights), rebuilt; road balroad7-2 next.
- 02:50 road balroad7-2 (GitHub 49617749263, 200 games, 9100, at 83b0c70db): main 132 in band / 132 within 10 / 0 beyond 20 (balroad6-1:
  127 / 129 / 1), side 8 / 9 / 2 (8 / 9 / 5). The 10 fights = their trials; nothing else moved. Stop: no round 4. Every fight still out
  sits 5+ points off its band at its best measured two-step deck on the tune seeds (2-4 77, 6-2 95, 8-A-3 83, 1-2 95.5, 2-2 96.5), and the
  one-step neighbourhood is flat for 1-1 / 8-A-1 (100), 8-A-4, 11-4 (in band on 5100 / 7300, out on 9100), 4-1 / 17-8 (every list step harder).
  Side 11+ is out of the allowed levers' reach (side 8: the list's strongest decks at 2x Shield; 3-A-4 / 3-A-5: BALROAD5-3's Health call).
- 02:50 unit_themes.js regenerated canonical/unit-themes.json; the named test set (work/balroad7/tests.regex: BALROAD6's 30 + unit-themes) running.
- 03:20 tests: named set (work/balroad7/tests.regex, 31): 19 passed, 12 failed; the 12 fail on base ef8a5d295 too with the same failing
  checks (work/balroad7/tdiff: winrate-panel, lead, thematic, en8, content18, skir1 24 / 24, content2, pref, road-rarity, level-curve 31/34
  both, node-ids, shields 1921/1932 both). skspread2 322/322, unit-themes 15953/15953. level-curve's Shield-above-the-rule count 42 -> 48
  (at most 50). Card matrix and smoke next.
- 03:35 card matrix: 0 failures, 0 golden diffs, 61 stalemates (= before). Smoke: 7 passed, 0 failed. The scratch branch balroad7-try could
  not be deleted (the proxy answers 403 to a ref delete): left on origin for the coordinator. CHANGELOG. DONE.
- 04:05 review fixes (coordinator): 10 fights, not 11 (CHANGELOG, log); BALROAD7-1's outcome -> balroad7-2; BALROAD5-3 trimmed (91 words
  with options). 8-A-3 / 8-A-4 Shield 32 passed level-curve only by rounding (2 x the stored rule 15 = 30): set 30, measured on GitHub
  (balroad7-s30-9100 / -5100): 8-A-3 94.5 -> 89 / 93.5 -> 86, 8-A-4 81.5 -> 71 / 75 -> 67 (both 2+ closer than before the package): 30 kept.
  Re-applied from ef8a5d295's arena_app.js, rebuilt.
- 04:20 road balroad7-3 (GitHub 49630493152, 200 games, at e371b5451): main 132 / 132 / 0, side 8 / 9 / 2; only 8-A-3 moved (87.5 -> 89, = its trial); skspread2 322/322; smoke 4 passed, 3 cached.
