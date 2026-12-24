# GUARDZ1-FIX: the raid reserve row's deck widget never paints over a card at 390
Matrix row R9 (dungeons / raids / co-op) UI and Tests: /home/claude/briefs/dod-matrix.md. Item TESTDEBT5-B11 in docs/action-items.md: tests/guardz1-2026-12-16.js at 390 (light and dark): in a scaled reserve row (raid rows) the deck widget (`.deck-widget.bw-back`, arena_template.html ~L5862) paints over the neighbour card's bottom at (145, 541); reproduced locally in TESTDEBT5. Players meet raids from Map 13.
**Agent:** ui-ux (root-cause skill: find the layout change first). **Touches arena_app.js:** maybe (the raid row layout); mainly arena_template.html CSS. Runs in the arena_app lane (small). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-guardz1fix, branch guardz1fix).
## Do
1. Build a pass / fail loop with guardz1 at 390; find the commit that made the widget overlap (git bisect over the CSS / layout changes since 12-16); fix the stacking or the row's scale without moving other rows.
2. Check 390 light and dark, 1366, and a raid with 3 rows of allies; the guardz2 raid shot.
## Tests
guardz1 passing fresh at 390 and 1366 under the ui lock; ts-status-chips, raid-rows, uiux1e2 checks that touch rows; smoke.
## Done looks like
Before / after shots in docs/screens/guardz1fix/; the cause named in the CHANGELOG entry; TESTDEBT5-B11 ticked.
