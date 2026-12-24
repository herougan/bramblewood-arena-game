# CARDNAME1-FIX: no card name below a readable size, in today's look
Owner 12-25 03:12: "I think UI is one major component, so is stylistic choice of what a card name is and how it lookslike."
Matrix row S2 (UI): /home/claude/briefs/dod-matrix.md. Evidence: docs/design/cardname1-2026-12-25.md section 1 — at 390 in the Codex / deck 308 of 1009 names fall under 8 px; Irradiated Couatl shrinks to 2.7 px on a 200 px card because the cost and wait pips share the top row and the scroll narrows to clear them.
**Agent:** ui-ux (cheaper model is fine; clear spec). **Touches arena_app.js:** yes (`nmHTML` L10661, `nmFitScale`, `nmPartsEm`, `nmWaitEm`) and the name CSS in arena_template.html. Workflow docs/workflows/ui.md; skills ship-change, ui-craft. Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-cardname1fix, branch cardname1fix from batch-1023e).
## Do
1. A floor: a card name never renders under 9 px at any size the name is shown (card, Codex / deck tile, hand at 1366, hover card, Detail). Where it cannot fit at the floor in two lines, let the scroll take the full width under the pips (the CARDNAME1 Look 1 / Look 2 direction) instead of shrinking the text; the hand at 390 keeps today's hidden name (tiny-tile rule).
2. Keep the parchment scroll (UI19) and the creature's head clear; no new box.
3. Check the longest real names (Crimson Wing Duelist Cadet, Old Willow of the Ford, Irradiated Couatl with two cost pips) and a translated long name (de, ta).
## Tests
A new tests/cardname1fix-2026-12-25.js measuring every in-play card's name font size on the built page at 390 and 1366 (Codex tile, hover card, hand at 1366): 0 under 9 px, 0 over 3 lines. Then `--only 'cs-b|uiux1b|ui20|cardstat2|codex3'` under `bash tools/pipeline/locked.sh --class ui`, and smoke.
## Done looks like
Shots before / after at 390 and 1366 (Codex grid, hover card, hand at 1366) in docs/screens/cardname1fix/; the new test passing fresh; CHANGELOG; CARDNAME2 (the chosen look) builds on this.
