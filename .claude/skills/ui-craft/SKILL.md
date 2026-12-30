---
name: ui-craft
description: Use when designing, redesigning or reviewing a Bramblewood Arena screen or mockup (a page of the game, a design canvas board, a panel, a menu), or when the owner says a screen looks flat, busy, generic or "AI-made". A plan, build, look, scan, critique loop with two tools that run here (tools/ui/squint.py, tools/ui/detect.py), a craft floor for a phone-first card game and a scored critique. Works with the frontend-design skill (taste) and tools/shot.py (pictures of the built game). Not for card portraits or scene art (the art-* skills).
---

# UI craft: plan, build, look, scan, critique

Package UITOOLS1 (2026-12-14). The rules are ours, distilled from open-source design kits (credits: `CREDITS.md`, Design tools). The brief and `docs/style-guideline.md` win over anything here: tokens, the three fonts (Nunito, Baloo 2, MedievalSharp for the wordmark only), the one top bar, the hex rank emblem, the copy rules.

## 0. Load
- The `frontend-design` skill (taste, plan-first, restraint) and `checklist.md` beside this file (the floor and the critique rubric).
- What the screen is for: the player's job on it and the one thing they should do next. Write it in one line before drawing.

- `references.md` beside this file: pick (a) one best-in-breed game and (b) one or two named principles that answer this screen's problem.

## 1. Plan (before any code)
Start with `Refers to: (a) <game, what it does> · (b) <principle by name>` (owner 2026-12-30: always shown, with names). Then write five lines, then check them against the brief:
1. **Primary action**: one per screen (Home: the next fight). It gets the lantern treatment: the biggest, brightest control, placed in the lower half where the thumb is.
2. **Groups**: at most four things the eye should find, in order. Everything else folds into a drawer, a row of small icons or another page.
3. **World**: which real game art carries the screen (`art/areas/*.png` place sprites, `art/battlefields/<map>.png`, `art/scenes/*-bg.png`, card portraits in `art/cards`). Use art before emoji; emoji are for chips and inline glyphs only, from the game's Fluent set.
4. **Ladders**: type 12 / 15 / 18 / 22 / 30 / 40 px (every step 1.2x or more), space 4 / 8 / 12 / 16 / 24 / 32 / 48 px. Tight inside a group, generous between groups.
5. **Density and thumb**: what sits in the bottom 40% of the screen (reachable with one thumb) and what sits in the top (status, read-only).
If a line reads like what you would draw for any app, change it and say why.

## 2. Build
Mockups: one board per idea, 390 x 844, real copy and numbers from the game (`canonical/cards.json`, the map's fight names and flavour in `arena_app.js`). Game code: the `ship-change` skill. Hold the floor in `checklist.md` while building; do not announce it.
Lessons from the Home v2 set (2026-12-14):
- Look in `art/` before drawing anything: the place sprites and battle floors made the biggest single difference over emoji tiles.
- Tappable things are real `<button>`s, also in mockups, so squint.py can measure them.
- Text over art needs a scrim that is about 80% dark by its middle (the detector caught 3:1 on a lighter one).
- Card faces: names only at 104 px wide or more (name 12 px); smaller cards drop the name strip and keep it in `aria-label`.
- Pixel art at whole-number scales (2x, 3x), `image-rendering: pixelated`.
- DESIGNS5 (2026-12-30): measure digits on the real phone board (about 9 px today), not on a full card scaled down; colour plus shape plus place, never colour alone; a wireframe of another game says which part was read and which is from memory.
- Names for our parts: `tools/ui/label.py` (pictures with numbered pins, `docs/design/designs5/label-*.webp`). Use those names in briefs and reports: "Results, number 12".
- The game's pressable buttons carry a solid 3-4 px base; the detector lists it as advisory `hard-offset-shadow`. That is house style: keep it.

## 3. Look (every pass)
```bash
python3 tools/ui/squint.py <board files or tools/shot.py pictures> --out /tmp/squint.png   # then Read the png
```
Each screen sits beside a grey, blurred copy. In the blur you must still find the primary action first, then the groups in order. If two things tie, or the eye lands on decoration, fix hierarchy before anything else (size, weight, contrast, space; colour last). It also prints the type sizes in use, steps flatter than 1.2x, text under 12 px and tap targets under 44 x 44 px.

## 4. Scan (every pass)
```bash
python3 tools/ui/detect.py <board files> [--viewport 390x844]       # or the built game: index.html, a URL
```
The Impeccable detector (Apache-2.0, pinned `impeccable@4.13.14`, via npx, no account) reads the rendered page: contrast, tiny text, flat type, monotonous spacing, cramped padding, overflow, nested cards, glow and gradient-text tells. Fix every finding or write one line why it stays (for example: the game's card-name strip is drawn at card scale on purpose). Exit 0 is clean.

## 5. Critique (before you hand back)
Score the screen with the rubric in `checklist.md` (four personas, cognitive load, six heuristics, 0-4 each). Look first, scan second, so the detector does not steer your judgement. Fix the three worst items, then look and scan again. Report the before and after scores, the detector counts and a before / after sheet.

## 6. Gate (before review)
A page needs a passing check: `bash tools/pipeline/locked.sh --class ui python3 tools/ui/polish_check.py <screen>` and the level 2 questions of `docs/polish-bar.md`.

## Output
- The `Refers to: (a) ... · (b) ...` line in the brief, the CHANGELOG entry and the report, and what each one changed on the screen.
- What you learned goes back into the skill: a new row in `references.md`, or one dated line under "Lessons".
- Mockup sets: a contact sheet of before and after (`docs/design/uisweep-mock/shoot.py` style: 390 x 844 shots, two rows) and the detector totals for both.
- Game changes: the `ship-change` loop, with squint and detect run on `tools/shot.py` output at 390 and 1366.
