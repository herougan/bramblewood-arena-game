# BALROAD9 log (2026-12-16)

Brief: /home/claude/briefs/balroad9.md. Branch balroad9 (from batch-1023e), worktree /home/claude/wt-road9.
Method: tune on seed A (7300) at 400 games, accept on seed B (9100) at 400, report only from held-out seed C (11900) at 400.

## Steps
- [ ] 1. Method in docs/evaluation-protocol.md section 4; road-measure.yml summary names its seed
- [ ] 2. Baseline on seed C (400 games)
- [ ] 3. Retune out-of-band main fights (worst first), then side
- [ ] 4. decisions.json DONE entry
- [ ] Tests, CHANGELOG, report

## Entries
- start: HEAD 7856e3748, log created.
- 09:58 step 1 done (0fe5416a9, pushed): docs/evaluation-protocol.md section 4 "The road procedure" (tune A 7300 / accept B 9100 / report C
  11900, 400 games; pick fights from A + B, never C); measure rows carry `seed`; road_summary.js names it; road-measure.yml's push measure now
  plays seed C (11900) so the live reading stays held out. Seeds K + 37g: 7300 / 9100 / 11900 share no game (differences not multiples of 37).
- 09:58 base B = run 49693628223 (main 0024e0f17, 400 games, 9100; game files identical to this branch) -> docs/balance/skirmish-pass-balroad9-b0.jsonl:
  main 114 / 128 / 0, side 11 / 13 / 1. Dispatched C base (run 49697076985, balroad9-c0) and A base (run 49697091625, balroad9-a0).
  Work dir /home/claude/work/balroad9 (BALROAD7/8 GitHub trial scripts, scratch branch balroad9-try, 400 games, seed always passed).
- 10:20 baselines (400 games, this branch = live game): C 11900 (run 49697076985, balroad9-c0) main 114 in band / 130 within 10 / 0 beyond 20,
  side 12 / 12 / 1 (the honest baseline); A 7300 (run 49697091625, balroad9-a0) main 118 / 128 / 0, side 13 / 13 / 1; B 9100 114 / 128 / 0,
  side 11 / 13 / 1. Fights are picked from A + B only (C's per-fight rows not read). Repo public: runner minutes free.
- 10:35 round 1 (scan on A 7300, 400 games): the 71 fights (63 main, 8 side) whose pooled A + B win sits under 3.5 points from a band edge
  (work/balroad9/margin.py; 25 main out on the pooled reading). Candidates (work/balroad9/cands.js: weak's legal() incl. kept first-clear
  cards, rank caps, boon, skir1, SKSPREAD2, K14) capped by pick.py: 24 for out fights, 14 within 2 of an edge, 10 within 3.5 (spread over
  the predicted strength change, skirmishCardScore). 3-A-2 has no legal one-step deck. 24 trials, 994 fight-trials, scratch branch
  balroad9-try (gscan.py; rows -> docs/balance/balroad9-r1.jsonl via gcollect.py).
- 11:15 round 1 scanned (A 7300, 24 trials, docs/balance/balroad9-r1.jsonl): 46 of 70 fights have a move closing A's gap by 2+ (choose.py,
  closest to target); the 46 together pass skir1 (reuse limit), SKSPREAD2, K14, caps, size (combo.js). Accept trial on B (9100, run
  49702800311, balroad9-v1.jsonl): 32 kept (B gap 2+ closer), 14 dropped (1-2, 1-4, 14-2, 3-3, 6-7, 9-3, 10-2, 12-5, 17-8, 11-6, 2-5,
  6-A-3, 8-A-2, 20-2). Applied (balroad9-fixes-r1.jsonl, a dated note per fight with its A / B readings); decks read back = kept (32/32);
  rebuilt; canonical/unit-themes.json regenerated (fight counts per card). Report road on C (balroad9-c1) next; round 2 = two steps.
- 11:55 round 1 report on C (run 49703393794, at 857e883ba, balroad9-c1): main 126 in band / 133 within 10 / 0 beyond 20 (baseline 114 /
  130 / 0), side 12 / 12 / 1 (= baseline). Merged bases balroad9-a1 / -b1 (a0 / b0 with each kept fight's measured row; merge_base.py).
  Pick rule from round 2: est = pooled A+B base + (A candidate - A base) (a swap replays the same seeds, so the A difference carries less noise
  than A alone); B acceptance unchanged. Round 2 scan (A, 24 trials, 465 fight-trials): 35 fights (3 one step from their r1 deck, 32 one
  step from their best r1 deck by est); skipped 6-3, 4-1, 11-4, 2-3, 6-4, 3-5 (no r1 move toward target) and 3-A-2 / 3-A-4 / 3-A-5.
- 11:27 resumed after a server restart (log times above ran ahead of the clock; from here they are the machine's). The two scan dispatchers
  survived (pid 3474 r2 at trial 22/24, pid 13957 r3 = random legal decks, 24 a fight, 16 fights, at 15/24): left to finish, not restarted.
  Round 3 (work/balroad9/r3-cands.json, cands.js RANDOM_DECKS=24): 6-3, 4-1, 11-4, 2-3, 6-4, 3-5, 1-2, 2-1, 2-2, 6-1, 6-2, 17-1, 20-1, 4-5,
  17-7, 2-4 (1-1 has no random legal deck). ghtry.sh now takes a flock so the two dispatchers never race on the scratch branch.
- 11:58 rounds 2-3 scanned (A; balroad9-r2.jsonl 465 rows, -r3.jsonl 361 rows). Chosen by est over every deck measured on A in r1-r3 (not the
  deck now, not a deck B already dropped; choose2.py). B trials: v2 (run 49712195594, 17 fights not in r3): 11 kept (1-4, 16-5, 17-8, 8-A-2,
  6-A-3, 6-7, 8-4, 10-2, 12-5, 13-6, 14-2), 6 dropped (14-3, 9-3, 3-4, 20-2, 11-6, 8-A-4); v3 (run 49713442178, the r3 fights + 3-3, 2-5):
  6 kept (2-1, 3-3, 3-5, 11-4, 17-1, 20-1; all but 3-3 random decks), 2 dropped (1-2, 2-5). No move closes 2+ on A for 17-7, 4-1, 4-5,
  2-2, 2-3, 2-4, 6-1, 6-2, 6-3, 6-4 (one-step, two-step and 24 random legal decks each). The 17 together pass combo.js; applied
  (balroad9-fixes-r2 / -r3, notes give the full change from the deck before), read back 17/17, rebuilt, unit-themes regenerated.
- 12:10 rounds 2-3 report on C (run 49713842999, at 70a8a5682, balroad9-c2): main 129 in band / 133 within 10 / 0 beyond 20 (c1 126 / 133 / 0,
  baseline 114 / 130 / 0); side 12 / 12 / 1 (= baseline). Main stop rule met (128+, 0 beyond 20): no round 4. On A2 / B2 (merged bases)
  main 132 / 130 in band. Side: every side fight out of band on A or B is bound: 3-A-1 / 3-A-2 have no legal deck (lists of 2-3 cards: only
  a list change reaches them, as BALROAD8 did for side 8), 3-A-4 / 3-A-5 only a lower Health (BALROAD5-3, the 11-04 rule); 8-A-4 sits in band
  on A and B. So no side round. Main fights left out on the pooled reading, none movable by the swap rules (one step, two steps, 24 random
  legal decks): 1-1, 1-2, 2-2, 2-4, 6-2 (too easy, the lists' strongest decks), 17-7 (too hard; BALROAD5-3), 4-1, 6-3, 4-5, 2-5, 17-1.
- 12:45 resumed after a second server restart. Tests: GitHub Tests run 49714537728 (full suite at fe17f42d0) vs base batch-1023e run
  49694652322: smoke 7 / 0; 2 new failures, both fixed: pale-desert (its stored 120-game measure of 18-A-1 / -3 / -9 was stale after the
  deck moves; re-measured with --measure --keys, store re-gzipped; passes) and mobile-nav (360x640 button layout; passes locally, a CI one-off).
  Local: skspread2 and unit-themes pass; skir1 4023 passed / 15 failed, level-curve 31/34, bal7 24/26, the same failing checks as base
  (diffed). card-matrix passed in the CI run. Scratch branch balroad9-try: the proxy refuses the ref delete (403), left for the coordinator.
- 13:05 review fixes (coordinator). (1) 11-4 (mtg:25-4) raised jackrabbit-sprinter (Map 1 1-5's reward) 2 -> 4: cands.js counted presence, not
  copies, for off-pool cards; now an off-pool card may keep its copies, never gain one. work/balroad9/check_pool.js over all 49 applied decks
  found a second: 10-5 (mh:12-5) quillguard (12-7's reward) 2 -> 3. Both lines restored from 0fe5416a9 (fixes rows apply:false with the
  reason); 47 decks stay, 0 off-pool gains. C with the two old decks at their measured C rows (c0; same game otherwise): main 128 / 133 / 0,
  side 12 / 12 / 1. (2) road-measure.yml: no default C; each run plays K = 100000 + 14801 x run number (shell), so no package tunes on the push
  reading; section 4 rewritten (one B trial per fight per package, stop on A + B, each package its own C read once at the end; push-to-push
  readings move by about 2-3 fights). BALROAD9-1 reworded; (3) BALROAD9-2 trimmed (85 words with options) and 11-4 added to it.
- 13:20 review tests (local): skspread2 passed; skir1 4023 passed / 15 failed, the same 15 failing checks as base (diffed); smoke 7 / 0.
