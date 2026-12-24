# RANK2: the rank in the page (Expedition and the Ranking page)
Owner 12-24 17:09 items 1-5 (Elo for the 3 kinds of PvP; the Expedition never resets; 10 ranks x 10 steps plus a top band), verbatim in docs/action-items.md line 11. Design and module: docs/design/rank1-2026-12-24.md, bramblewood-rank.js, canonical/ranks.json (RANK1 review 9b11a152f). Today nothing in the page loads the module.
Matrix rows X17 (UI, Texts, Art), R19 (UI, Texts): /home/claude/briefs/dod-matrix.md. Open: RANK1-N (names: Acorn, Grove, Ironbark, Moonwood, Evergreen) YET; RANK1-5 decided in EXBAL2.
**Agent:** ui-ux (backend-supabase review if any save / cloud path changes). **Touches arena_app.js:** yes (load the module, the Expedition home / end, the Ranking page, `RANK_TIERS` / `rankForRating` callers) and arena_template.html. Runs late in the arena_app lane (after EXUI1); after EXBAL2 (the ramp). No server or live data writes; anything the server needs goes to supabase/proposed/ as SQL with its record. Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-rank2, branch rank2).
## Do
1. Decide RANK1-N (names; owner 12-16 23:51 lets Claude decide names, record DONE so he can reverse).
2. The Expedition: placement runs, the soft display (bottom 45% plain Acorn), the rank chip on home / end and on the shared profile card, ranked runs once the rank ships (casual stays the default).
3. The Ranking page: the tier ladder from DESIGN2B / owner picks Ranking 1/2 (rankv2-01/02 in /home/claude/canvas), next-tier rewards visible.
4. Art: emblems for the four new tiers and the top band (existing emblem style; ~10 candidates if the look is a choice; free credits only). Texts in 12 packs; DOPA1 `rankUp` on a climb.
## Tests
rank1 (module), a page test: placement, the soft display, a climb shows rankUp once, the Expedition never resets; i18n-ui; smoke.
## Done looks like
Shots at 390 and 1366, light and dark, in docs/screens/rank2/; decisions; CHANGELOG; X17 UI / Texts to D.
