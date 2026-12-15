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
