# EXAI2: the Expedition bots choose sensibly everywhere else (leader, start, pick or pass, artefacts, fight facts)
Owner 12-25 03:12: "...Balance testing. AI". Owner 12-24 16:17: "For expedition, use AI decks going through the whole loop". DoD criterion 5: the sim bots use it sensibly (not random) and the measure shows it.
Matrix rows X1, X2, X3, X10, X12 AI: /home/claude/briefs/dod-matrix.md. Finding: `botAnswer` (bramblewood-rogue.js ~L627) picks the leader at random, takes `shuffle(p.o).slice(0, 3)` for the start, takes the highest-rank card and never passes, picks artefacts at random; `botFacts` draws a bot's fight facts at random. Every foe today is a bot walk (EXA-25), so this shapes every Expedition match.
**Agent:** engine-architect (top model) or balance-analyst. **Touches arena_app.js:** no (bramblewood-rogue.js, tools/rogue/sim.js / async.js, tests). Runs after LABDOD1-SIM merges (same function). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-exai2, branch exai2).
## Do
1. Leader: by the day's twist and field (a leader whose base suits it), spread across leaders so the pool stays mixed (seeded).
2. Start 3 of 6 and pick or pass: a card score (Level 10 power per cost from bramblewood-budget.js, synergy with the army's tribes / skills, curve gaps); pass when no offer beats the army's weakest card by a margin and Shells are short.
3. Artefacts: score by the army (an artefact for a tribe / skill the army holds, Health while hearts are low).
4. Keep it deterministic per (seed, log length), cheap (no fights inside a choice), and legal (`choose` refuses → next best).
5. Measure: policy bots vs random bots over 120+ runs on the same days (tools/rogue/async.js): mean wins, reach-10, boss won; record EXA-xx DONE with the numbers. If bot armies change, bump `RV` (snapshot rules).
## Tests
Extend expasync2b / expasync3 (policy deterministic, legal, never random-equal on a fixed seed; forgeries still refused), expasync4 (league runs through); smoke.
## Done looks like
The numbers file in docs/balance/rogue/; the decision; CHANGELOG; AI cells X1-X3, X10, X12 move to D. EXUI1's "Auto choose" calls this policy.
