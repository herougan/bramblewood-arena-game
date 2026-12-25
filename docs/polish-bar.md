# The polish bar (2026-12-25, package POLISHBAR1)

One page: when is a screen ready for review? The rules behind each line are in `docs/style-guideline.md`; the critique rubric is in `.claude/skills/ui-craft/checklist.md`.

## Levels
| Level | In plain words | You see |
|---|---|---|
| **0 works** | It does the job, but something is broken to the eye. | Clipped or covered text, tiny taps, rows that wrap by accident, a sideways scroll. |
| **1 clean** | Nothing is broken. It still looks like a web page. | Boxes and text rows, emoji as pictures, several things of equal weight. |
| **2 painted** | It looks like a place in the game. | Game art carries the screen, one main action, few words. |
| **3 memorable** | A player would show it to a friend. | Level 2, plus one signature moment. |

## Level 2 references
Compare your screen beside these at 390: `docs/screens/uiswarm1/village-after-390.webp`, `docs/screens/uiswarm1/nest-after-390.webp`, `docs/screens/uiswarm1/shop-after-390.webp`.

## Level 2: every answer is yes
1. **Checker:** does `tools/ui/polish_check.py <screen>` report no faults (or only excepted ones with a reason)?
2. **Numbers:** does every number on screen match the rule that the game applies? Check each against the code or the data, not the mock-up.
3. **Shots:** are the committed pictures taken after the last change, and did you look at each one (390 and 1366, English and German)?
4. **One action:** in the squint sheet, is the main action found first?
5. **Art:** does real game art carry the screen, not boxes, emoji or CSS shapes?
6. **Calm text:** is every line on a flat surface or a scrim, never straight on busy art?
7. **Rows:** at 390, does every row fit as intended, in German too, with no accidental wrap or orphan?
8. **Thumb:** is the main action in the lower half on a phone?
9. **Pop-ups:** with a toast, the sign-in banner and a dialog open, is every button still reachable?
10. **Detector:** is each `tools/ui/detect.py` finding fixed or explained?

The checker covers 1 and parts of 3, 6, 7 and 9. The rest is by eye.

## Level 3 adds
**One signature moment per screen**: a single thing only this place does (the shop's packs on rails, the nest that needs you grown large), tied to the player's action or state, still under reduced motion (style guide section 3). One, not three.

## Running it
```bash
bash tools/pipeline/locked.sh --class ui python3 tools/ui/polish_check.py shop nest   # the screens you touched
bash tools/pipeline/locked.sh --class ui python3 tools/ui/polish_check.py             # all of them, one table
```
- A new screen gets one row in `SCREENS` (how to open it, what draws it, its CSS prefix, its picture names).
- An exception is one row in `EXCEPT` with its reason.
- `stale` looks at the newest commit among the lines that draw the page. It does not see deletions or shared helpers.
- Contrast is measured only on flat colour. Text on art or gradients is counted as "unmeasured": judge it by eye.
- First scores: `docs/release/polish-scores-2026-12-25.md`.
