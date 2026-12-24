# EXFEEL1: the Expedition's big moments get their effect and sound
Owner 12-25 03:12: "seal the deal for expedition and rpg mechanics, ui". DoD criterion 7 (Feel): an effect / sound on the big moment, inside the guardrails (reduced motion, Effects Low / None).
Matrix rows X1, X3-X13, X15 Feel: /home/claude/briefs/dod-matrix.md. Finding: there is no FX or SoundKit call in the Expedition's blocks (arena_app.js ROGUE2_UI / EXPASYNC4 / EXPASYNC5L, L37072-37758).
**Agent:** ui-ux (add-effect skill). **Touches arena_app.js:** yes, the EXPASYNC5L block only; FX may go in bramblewood-fx-v.js (FX.V) and CSS in arena_template.html. Runs after EXPASYNC5L-2 merges (same block). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-exfeel1, branch exfeel1).
## Do (reuse before writing new: DOPA1 / DOPA2 looks and `dopaQueue`, CHEST4's `rewardRush`, `playRewardReveal`, SoundKit cues)
1. Artefact gained (pick, Shop, mission, boss goal): `FX.V.itemGet` with the artefact's icon and rarity colour.
2. Heart lost / heart back on the 3rd win / the 10th win: a heart that cracks / refills on the HUD; the 10th win a short gold moment (≤ 1.5 s, tap to skip).
3. Mission met; boss goal met (the checklist ticks with a stamp: DOPA2 `achvStamp`).
4. Expedition Level up and a leader / bundle unlocked: DOPA2 `levelGift` and DOPA1 `itemGet`, one at a time through `dopaQueue`.
5. An activity option chosen: a small confirm on the chosen line (≤ 300 ms); the boss's arrival reuses the road's `bossArrive` hook.
6. Every look: reduced motion = a quick fade, Effects None = no animation (text / number only), Low = no particles; never two at once; no layout shift.
## Tests
tests/exfeel1-2026-12-25.js: each moment fires once at its event, is skippable, respects reduced / Low / None (as dopa1 / dopa2 do); expasync5 still passes (one whole run with the moments on). Effects Lab entries (manifest) per add-effect. `--only 'expasync5|dopa1|dopa2|rogue6'` under the ui lock, smoke.
## Done looks like
Shots / short frame strips at 390 and 1366 in docs/screens/exfeel1/; the effects catalogue rows; CHANGELOG; the matrix's Feel cells for X1-X15 move to D.
