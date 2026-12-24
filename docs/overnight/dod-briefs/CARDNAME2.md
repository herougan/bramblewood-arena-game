# CARDNAME2: build the card-name look (CARDNAME1's default, the foot scroll)
Owner 12-25 03:12: "...so is stylistic choice of what a card name is and how it lookslike." Plan, Style row: "10 options on the canvas, a naming guide proposal, the best default built."
Design: docs/design/cardname1-2026-12-25.md section 3 (Look 2 "foot scroll": full card width under the art, the pips can't squeeze it, the head stays clear; open items listed under "Open before building"). Decision CARDNAME1-1 is YET: build the recommended default behind one CSS switch so the owner's pick is a one-line change, and say so in the decision's answer.
Matrix row S2 UI / Art / Review: /home/claude/briefs/dod-matrix.md.
**Agent:** ui-ux (ui-craft skill). **Touches arena_app.js:** yes (`nmHTML` and the tile markup in `cardTileHTML` ~L10698) and arena_template.html (name CSS). Runs after CARDNAME1-FIX (same code). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-cardname2, branch cardname2).
## Do
1. Build Look 2 on every card size that shows a name (card, Codex / deck tile, hover card, Detail, hand at 1366; the hand at 390 shows it only when it fits in two lines, else hidden as today). Keep the parchment texture (UI19).
2. Check translated names (de, ta, tl run longer), dark mode, crowded board rows, Level 10 / alt-art frames.
3. Keep CARDNAME1-FIX's floor test green.
## Tests
cardname1fix test (no name under 9 px), cs-b, uiux1b, ui20, cardstat2, codex3, card2 under the ui lock; smoke.
## Done looks like
Shots at 390 and 1366 (Codex grid, hand, hover card, Detail, a fight board), light and dark, in docs/screens/cardname2/, viewed; CARDNAME1-1's answer notes the built default; CHANGELOG.
