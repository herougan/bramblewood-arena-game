# LABDOD1-SIM (pointer: running since 03:35) — DoD check for the six activities' AI and Balance
Brief in force: /home/claude/briefs/labdod1.md (items 2-3). This file only says what the checker should see before calling the cells done. Matrix rows X4-X9: /home/claude/briefs/dod-matrix.md.
Owner 12-25 03:12: "For examp, what is DoD for lab? Alot indeed. Art, 10~ possible choices. Balance testing. AI".
## Cells it must close
- **AI (X4-X9):** `botAnswer` (bramblewood-rogue.js ~L627) stops taking options and targets at random for `p.k === 'act'`, `'camp'`, `'shop'`: a policy by the run's state (hearts, bramble Health, army size vs floor, which cards benefit). Measured: the policy bot beats a random-pick bot over 120+ runs on the same days (mean wins, reach-10), numbers in a decision (EXA-xx DONE).
- **Balance (X4-X9):** each option's value under the policy (pick rate and mean wins with vs without), always-right / never-right options retuned in `EX.ACT` / `ACT_N` / prices only; each retune an EXA-xx DONE decision with before / after.
## Done looks like
- tests: rogue2, expasync2b, expasync3, expasync4 pass (fresh; say "cached" if so); a new test pins the policy's determinism and that it never picks a closed option.
- The bot snapshot rules version (`RV`) bumped if bot armies change (expasync3's forgeries still refused).
- A results file under docs/balance/rogue/ with the per-option table; CHANGELOG entry; review commit.
## Not in scope (other briefs)
Leader / 3-of-6 / pick-or-pass / artefact-step choices: EXAI2. The Campfire's fixed pair and EXA-CAMP: EXRULES1. Reach-10 (E3): EXBAL2. Art: LABDOD1-ART.
