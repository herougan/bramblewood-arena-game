# UISWARM1: tutorial (field and the shared dialogue dock), 2026-12-25

Boards on the table: `d3c-tut-1-m` / `-pc` (training yard), `d3c-tut-2-*` (sand table), `d3c-tut-3-*` (chalk meadow), `tutorial-notes` (canvas page "19 · Tutorial field").
Owner 12-23: "tutorial can stay as is, but make the field less boring - but somehow clear that its still a tutorial".

| Change | Source | Decided or my pick | Status |
|---|---|---|---|
| Field: fenced training yard, two straw targets, chalk rope on the middle line, "Training yard" sign (CSS, no art) | board d3c-tut-1; notes "I suggest field 1" | my pick (UISWARM1-TUTORIAL-1) | built |
| Board's "Skip practice" button, step dots, "Here" slot, drag arrow | d3c-tut-1 | my pick: not built; Quit, the coach tips and the golden card already do these | dropped |
| Board's targets as the enemy cards | d3c-tut-1 | my pick: decor behind the real enemy cards | built as decor |
| Tour lines sit at the top and the screen starts under them, never over a control | CRIT1-1 | decided | built |
| No "You: Got it" bubble, no idle line on tour lines | CRIT1-1 | decided | built |
| A line leaves with its screen; the next screen speaks its own (boss, end, one screen late) | CRIT1-1, critic-0750 | decided | built |
| No tour line during a match | CRIT1-1 | decided | built |
| The dock hides under an open window | E2E-RPG-5 | my pick (UISWARM1-TUTORIAL-2) | built |
| Toasts, guide bubbles and the sign-in banner: one at a time, moved clear of buttons where there is room; a hidden line's clocks hold | CRIT2-5, review | decided | built |
| Other NPC lines (map, Forge, Shop) still float over the page | critic-0620 | outside CRIT1-1 | not built |

Where: `playDialogue` / `dialogueDock` (a script `ex-tut:*`); no Expedition screen code changed, so EXSHELL1's `bramblewood-expedition-ui.js` needs no edit.
Missing art: none needed. A painted yard floor would be nicer than the CSS one (not made).
