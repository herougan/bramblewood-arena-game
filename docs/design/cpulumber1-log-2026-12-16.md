# CPU-LUMBER1 log (2026-12-16)
Brief: /home/claude/briefs/cpulumber1.md. Worktree /home/claude/wt-cpu, branch cpulumber1 (from batch-1023e, HEAD 52991b66f).

## Steps
- [ ] 1 reproduce (dragon / high-cost leaders vs Maps 10-20 reference decks, CPU vs CPU, 200+/pair; Lumber held per turn, leader-down turn; vs cheap-leader control)
- [ ] 2 cause (one line)
- [ ] 3 fix (least code, deterministic)
- [ ] 4 measure again + road (gh workflow road-measure.yml --ref cpulumber1)
- [ ] tests, CHANGELOG, commit, push

## Notes
- 03:00 Read brief, engine AI (aiTakeTurnOnce, aiLeaderToGather, FIX6 / ENG14 save plans), DECKS1's driver (/home/claude/decks1/tools/d1.js: leader dealt with dealPlayerLeader = leaderPlan; screen: (none) 72.4, dragons 50-60, 1-Lumber leaders 83-94).
- 03:05 Harness tools/cpu/lumber1_2026_12_16.js (run / trace / show): test deck + leader vs PRO-1 of Maps 10-20, Level 6, Smart both, seats swapped, seed cpulumber1; logs Lumber after its turn, pitches, free-only (hold) turns, leader-down round. LUMBER_ENGINE=<file> plays a variant engine (trials).
- 03:10 First look (44 games): ref:20 none 50.0, green-dragon 4.5 (down 29.5% of games, round 4.2). Trace vs 15-PRO-1: dragon seat pitches r2, r3 (and plays nothing: hold), r4; hand empty by r5, Lumber peaks 2-3, dragon never comes down, loss r7.
- 03:15 Full before runs (200 games a pair, 11 opps): scripts /home/claude/cpulumber1/scripts/batch.sh <tag> <seat> <deck> <leaders...>; results /home/claude/cpulumber1/<tag>-<deck>-<seat>.json (resumable: done leaders skipped).
  ref:20 none = 43.6 (2200 games).
- 03:20 Determinism: ref:20 none twice (two files) = 43.6 both. Opponents' leaders all cost 0-1 (quillguard, antler-skirmisher, pine-marten, electric-catfish, dolphin-knight, border-collie, savanna-cheetah, siege-rhino, spitting-cobra).
- Road note: the Map reference (road measure) deals no leader (fix6 test checks it), and the CPU's own leaders are LEAD-4 (no leaderPlan). A change limited to leaderPlan seats should leave the road identical; the GitHub road run confirms.
- Cause (draft): aiLeaderToGather lets a leaderPlan seat pitch and hold (free cards only) for a leader up to AI_PLAN_REACH = 3 Lumber away, but the hold lasts AI_PLAN_TURNS = 2 turns and the gather pitch has no limit: a 4-Lumber dragon starts the hold at gap 3 (after any pitch), the hold runs out before it is paid, it spends again, and keeps pitching every turn (even its last card) -> hand gone, leader down in ~30% of games.
- Variants (engine copies in /home/claude/cpulumber1/variants, played with LUMBER_ENGINE): v1 reach AI_PLAN_TURNS (2) + not while aiLosingBadly; v2 no gather / hold at all (summon when payable); v3 reach 1 (pitch only when that pays it now; never hold).
- 04:25 Step 1 done (before, real engine, 200 games x 11 opps = 2,200 a row, seed cpulumber1, Level 6, Smart both):
  ref:20 (Map 20 reference deck): none 43.6 | thistle-baron (1) 76.1, sunspire (1) 76.7, down r1.0 in 100% | green 12.9, red 14.9, white 12.9, black 13.1, blue 12.9, fathom-leviathan 17.8 (all 4 Lumber: down r4.5 in ~29%, Lumber after its turn r1-4 0.7 1.6 1.6 1.2 vs none 0.0 0.0 0.2 0.4, pitches r1-8 3.8 vs 2.6, 1.9 free-only turns a game) | goliath-broodmother (3) 14.5 (down r3.0 in 93.5%: even down on time it loses: 2 free-only turns + 3 pitches + the turn's play).
  decks1-base (DECKS1's baseline deck, local only): none 63.6 | thistle 83.0 | green 46.1, black 44.3, blue 47.3, fathom 56.2 (down r5.6 in ~36%, 1.45 free-only turns).
  Same dragons dealt as the CPU's own leader (LEAD-4: no saving, 35% roll; --seat cpu, ref:20): green 45.4, fathom 44.6 (down 4%) = none +1-2.
- Screens (ref:20, 100 games x 11 = 1,100 a row; the first 100 seeds, none there reads 46.1 under v1): v1 green 42.7 black 41.3 fathom 43.9 (down ~12%, 0.16 free-only turns); v3 green 44.1 black 43.0 fathom 44.5 (down ~9%, 0 free-only turns). v2 and cost-2/3 leaders (alpha-howler, caldera-wyrm, goliath) for v0 / v1 / v3 queued.
- 04:45 Screens (ref:20, 1,100 a row, none = 46.1): v2 (no gather / hold at all) none 49.7 (opponents' cheap leaders slowed too), thistle 71.7 (was 76.0: a cost-1 leader needs its pitch), dragons none -1 to -3: dropped.
  Cost 2-3 leaders: alpha-howler (2, Wait 3) v0 32.0 / v1 32.5 / v3 31.7 (down r2.0-2.4 in 92-100%, 1.0 free-only turn); caldera-wyrm (3) v0 32.5 / v1 28.3 / v3 45.4; goliath (3) v0 15.2 / v1 15.5 / v3 45.0.
  Trace alpha-howler v3 vs 15-PRO-1 g1: r1 a normal pitch (nothing payable) leaves it 1 short -> the hold keeps the Lumber, the turn plays nothing (no free card); the hold costs the turn's play whenever the hand has no free card.
  => the hold is the loss (a turn with no play), not only the reach. New variants: v4 = v3 without the hold; v5 = v3, hold only when a free card is playable; v6 = v1, hold only when a free card is playable. Screening on ref:20 and decks1-base (100 games a pair).
- Background drivers started with nohup + a pgrep wait loop died twice (no output); now run with the tool's background mode.
- 04:50 (resumed after the server restart; the screen batch kept running, not restarted) ref:20 screens: v4 (v3, no hold) alpha-howler 36.9 (down 57%, r4.4), goliath 45.0, green 44.1; v5 (hold only with a free card) alpha 32.8 (0.93 held turns): the hold itself costs, with or without a free card. v6 and the decks1-base screens running.
- 05:10 decks1-base screens (1,100 a row): none 62.6, thistle 82.0 (v0 = v3 = v4) | v0 alpha 60.9, goliath 44.5, green 46.7 | v3 alpha 57.8, goliath 60.0, green 60.8 | v4 alpha 62.6, goliath 61.5, green 61.1. v6 on ref:20: alpha 33.3, goliath 36.1, green 43.7.
- Chosen: v4 (best on both decks; cost-1 leaders unchanged). Cause (final): aiLeaderToGather + the FIX6 hold: a leaderPlan seat pitched for a leader up to 3 Lumber away and kept its Lumber (free cards only) up to 2 turns; the held turns cost the turn's play and the dragon still came down in only 29%.
  Fix in the engine: aiLeaderToGather gap <= 1 (this turn's pitch pays) and !aiLosingBadly; the hold block removed. Trace check: engine = variants/v4.js on 12 games (identical lines). Comments in arena_app.js (dealPlayerLeader, autoplayLeaderOn) updated.
- 05:05 Pushed b0709d4d2; road measure started on GitHub: run 49646648293 (games 200, tag cpulumber1). After batch (real engine, 200 games) running: /home/claude/cpulumber1/after-*.json.
- Tests: fix6, fix7, ai3, e5det, eng27, codeai1 passed; eng14 51/53 (Bola card list, Map 8 Darkness) and lead-2026-10-23 731/745 ("not in the saved plan") fail the same on the base's CI run 49611874859 (card data, not the AI).
- 05:20 Road (GitHub run 49646648293, 200 games, seed 9100, tag cpulumber1): main 127 in band / 129 within 10 / 1 beyond 20, side 8 / 9 / 5; all 164 rows identical (win / loss) to BALROAD6's 200-game run 49578582648 (no road input changed since). As expected: the Map reference deals no leader and the CPU's leaders are LEAD-4. Files kept outside the repo (/home/claude/cpulumber1/).
- 05:25 tests/cpulumber1-2026-12-16.js (12 checks; in run-all.sh): on the old engine (variants/v0.js via node -r preload) the 4-Lumber-3-short checks fail (nothing played, a pitch for the dragon), on the new one they pass. After batch so far (2,200 a row): none 43.6, thistle 76.1, sunspire 76.7 (all identical to before), green 12.9 -> 44.5, red 14.9 -> 44.2. Engine checks set running in the background (/home/claude/cpulumber1/tests-engine.out).
- 05:35 Screens done (ALLDONE). decks1-base (none 62.6, thistle 82.0 in every variant): alpha / goliath / green: v0 60.9 / 44.5 / 46.7, v1 61.3 / 50.2 / 57.5, v3 57.8 / 60.0 / 60.8, v4 62.6 / 61.5 / 61.1, v5 59.2 / 61.6 / 61.2, v6 61.5 / 59.1 / 61.5. v4 best or tied on both decks: confirmed.
- Engine checks set (scenarios|card-matrix|two-player|async-raid|raid|keywords): 1 passed (card-matrix: 0 failures, 0 golden diffs, 61 stalemates as at base), 22 cached. Full unit tier started (/home/claude/cpulumber1/tests-full.out).
- 06:00 After batch done (real engine, 2,200 a row): ref:20 none 43.6, thistle 76.1, sunspire 76.7 (identical), green 44.5, red 44.2, white 43.0, black 42.7, blue 43.2, fathom 45.5, goliath 43.9 (down ~9%, r6; 0 held turns). decks1-base none 63.6, thistle 83.0 (identical), green 63.2, black 63.3, blue 63.6, fathom 65.5.
- Decision CPULUMBER1-1 (DONE) added; project-state CPU line; CHANGELOG entry. New test 12/12. Full unit tier running.
- 06:25 Full unit tier still running (started 05:31, shared machine).
- 06:58 Full unit tier still running (now on browser tests under the ui lock); base list for comparison: CI run 49611874859, 70 failing tests (/home/claude/cpulumber1/base-ci-failures.txt).
- 07:32 The local full unit tier was killed at its time limit (no results). Per the coordinator: full suite on GitHub (tests.yml), compared with base CI run 49611874859; locally only smoke and the affected tests.
- 07:40 Local: smoke 0 failed (re-run: 7 cached); affected set 5 passed, 2 failed (eng14 51/53, lead 731/745: both on the base CI list), 2 cached. GitHub full suite: tests.yml run 49674644692. Restored two tracked BALROAD6 measure files I had removed by mistake (never committed); reverted a test-regenerated decisions.md.
- 07:52 GitHub tests.yml run 49674644692 on cd3b0f1bb: smoke 7 passed; 543 passed, 68 failed across 8 shards; failing list vs base 49611874859 (70): 0 new, 2 fewer (adminreq1, mobile-nav). The new test is not on the failing list.
- Done: steps 1-4, tests, CHANGELOG, decision CPULUMBER1-1. Report sent.
