# EXUI1: the Expedition run screens in the house look, and an Auto for choices
Owner 12-25 03:12: "I think UI is one major component". Owner 12-23: "Boxes when absolutely necessary. Use the principles of UX design". DoD criteria 2 (UI) and 5 (player-only choices: the Auto pilot picks sensibly).
Matrix rows X2-X12 UI: /home/claude/briefs/dod-matrix.md. Today: the plainest board of each screen (EXA-27, "until the owner picks"); v4 shots at 1366 / dark missing for the start, pick or pass, boss, activities, army and history. Boards to pick from: /home/claude/d5canvas/a (ex-leader, ex-cards, ex-entry, ex-tutorial: 64), b (the six activities: 42), c (ex-missions, ex-track, ex-boss, ex-end, ex-foe: 60); UI glossary docs/design/ui-glossary-2026-12-24.md (D1-D23, P1-P18).
**Agent:** ui-ux (top model for picks, ui-craft skill). **Touches arena_app.js:** yes, the EXPASYNC5L block (`expStepHTML`, `expActHTML`, `expShopHTML`, `expCampHTML`, the HUD) and its CSS in arena_template.html. Runs after EXPASYNC5L-2 and EXFEEL1 (same block) and after EXAI2 (the Auto calls `botAnswer`). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-exui1, branch exui1).
## Do
1. Per screen (start 3 of 6, pick or pass, each activity, Shop, boss goals, the track HUD with missions, end, army): pick the strongest DESIGN5 board by the glossary (one primary action, few boxes, 44 px targets, readable at 390), build it, and record the pick as a decision DONE (<100 words, board names, why) for the owner to reverse.
2. An "Auto" on choice screens (start, pick or pass, activity, Shop, artefact steps) that applies the bots' policy for the player, one tap, with what it chose shown; off by default; never on the leader pick.
3. Keep the Expedition's own UI tree (no RPG tabs); Level 10 cards with no level badge; no currency of the main game.
4. ui-craft loop: tools/ui/squint.py and detect.py on each screen; fix findings.
## Tests
expasync5 (whole runs through the new screens, both widths), rogue5 / rogue6, a check that Auto picks a legal option on every choice kind; `--only 'expasync5|rogue5|rogue6|i18n-ui'` under the ui lock; smoke.
## Done looks like
Every run screen shot at 390 and 1366, light and dark, in docs/screens/exui1/, viewed; decisions DONE; CHANGELOG; UI cells X2-X12 to D.
