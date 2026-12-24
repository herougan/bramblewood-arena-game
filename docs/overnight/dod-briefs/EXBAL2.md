# EXBAL2: Expedition difficulty to its target (E3) and even boss goals
Owner 12-24 16:08: "winning it [the boss] is not easy, but very possible - but the main point is to accomplish this certain goals." Balance is Claude's (12-14 22:14). Target: docs/smart-objectives.md E3 — 20-30% of first runs reach 10 wins; match win rate 45-60%; boss won 35-55%; a goal met in ≥ 70% of boss fights.
Matrix rows X13 (hearts / 10 wins), X11 (goals), X12 (missions) Balance: /home/claude/briefs/dod-matrix.md. Readings: EXPASYNC4-SIM reach-10 12-15%; after EXPLEAD1 3-8% (field 6%); goals skewed (First Blood met 6%, Keep 3 met 99%); missions 3.3 a run with no stated target; RANK1-5 (the record ramp) YET.
**Agent:** balance-analyst (top model). **Touches arena_app.js:** no (bramblewood-rogue.js `EX`, `GOALS`, `MISSIONS`; tools/rogue; decisions; smart-objectives readings). Runs last in the rogue.js lane: after LABDOD1-SIM, EXRULES1 and EXAI2 merge (measure on settled rules and policy). Heavy sims go to GitHub (2 shared cores). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-exbal2, branch exbal2).
## Do
1. Re-measure the whole loop with the new policy (tools/rogue/async.js, 240+ runs a variant, pilot world 3:2 and the measured 54% edge).
2. Levers in order: the record ramp (RANK1-5 options; decide it, record DONE), bramble Health (`RD.HP`), heal (`HEAL_AT` / `HEAL_EVERY`), foe shares; never card stats.
3. Goals: retune each goal's threshold so every goal is met 25-75% of boss fights (First Blood, Keep 3, ...); missions: state a target (e.g. 2-4 a run) and fit it.
4. Record each change as EXA-xx DONE with before / after; update E3's reading.
## Tests
expasync2b / expasync4 pins read from `EX` (no hard-coded numbers); smoke.
## Done looks like
reach-10 inside 20-30% at the measured edge (or the gap and its cause stated), each goal 25-75%; results under docs/balance/rogue/; E3 row updated; CHANGELOG.
