# EXRULES1: settle the Expedition's open rules and give the Campfire real choices
Owner 12-16 23:51: "you can change almost everything. It will go by me in the end anyway." Modes are Claude's (12-16 08:20); record each as DONE with the reason so he can reverse it.
Matrix rows X7 (Campfire), X6 (Altar), X11 (boss) Rules: /home/claude/briefs/dod-matrix.md.
Finding: in v4 every Campfire is Rest + Cook + Kindle: `POOLS.camp` = train / cook / kindle, `NO_LEVEL` drops Train for v4 runs, `EX.ACT_N.camp` = 2 (bramblewood-rogue.js `actOffers`). Open decisions: EXA-CAMP (what Rest does), EXA-BOSS (does the boss cost a heart / count), EXA-ALTAR6 (a heart for a T3 artefact).
**Agent:** creative-director for the choices, engine-architect for the model (one agent is fine). **Touches arena_app.js:** only if a Camp option needs a new line in `expCampHTML` / `expOptText` (EXPASYNC5L region; then after EXPASYNC5L-2). Runs after LABDOD1-SIM merges (both edit rogue.js). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-exrules1, branch exrules1).
## Do
1. Campfire: 2 of 4-5 options a visit so it varies. Use the DESIGN5 boards' ideas (Drill: one card +1/+1 for the run's next fight; Tales: swap a secondary mission; Scout: see the next foe or the boss's goals) next to Cook and Kindle; v4-safe (no levels). Rest stays (+10 Health next fight, EXA-18).
2. Decide EXA-CAMP (recommended a), EXA-BOSS (recommended b, built), EXA-ALTAR6 (recommended b) as DONE with reasons, or differently if play / sim says so.
3. Texts for any new option (add-texts skill, 12 packs) and a Campfire / Lab / Forge / Altar / Temple tip line each for the Traveller's tips (`ui.ex-tut-*`) so Texts cells X4-X9 close.
## Tests
rogue2 (each option works) extended to the new Camp options; expasync2b (v4 offers vary across seeds: at least 3 distinct Camp pairs in 50 seeds); i18n-ui; smoke.
## Done looks like
Decisions EXA-CAMP / EXA-BOSS / EXA-ALTAR6 DONE; CHANGELOG; Rules cells X6, X7, X11 move to D; EXBAL2 measures on these rules.

## Also (SELF1-7 TREETIP)
Add one Expedition tip line, "Tap your Level to open the Trail Tree", next to the Lab / Forge / Altar / Temple tips (add-texts, 12 packs). Test: i18n-ui, rogue6.
