---
name: art-scene
description: Use when making, redoing or reviewing a Bramblewood Arena ART16 battle scene pair (art/scenes/<slug>-bg.png backdrop and <slug>-floor.png, SCENE_OF_MAP in arena_app.js). Exact size, where the board shows each half, camera, palette, the PixelLab route, a prompt template with the banned words built in, the import, the tools/art/qa.py gate and the owner's contact-sheet approval. Not for ART19 battle floors (art-battlefield).
---

# Battle scenes (backdrop + floor)

Package ARTSKILL1, 2026-12-09. A scene shows only on a map without an ART19 battle floor, so most are fallbacks. It still has to look finished: 7 of 29 scenes fail on a grey sheet gutter today.

## What the game draws
- **Files:** `art/scenes/<slug>-bg.png` and `art/scenes/<slug>-floor.png`. Slugs: cave, kelp, reef, swamp, tundra, desert, volcano, canopy, meadow, river, seacliff, mushroom, savanna, springs, taiga. Maps: `SCENE_OF_MAP` (`grep -n "const SCENE_OF_MAP" arena_app.js`). The build ships them as lossless WebP.
- **Size:** **128 x 128**, one cell of a PixelLab 4-up sheet, at 128 native (pixel grid x1), 40-60 colours today.
- **Backdrop** (`-bg`): a pixelated band along the **top 44 %** of the board, `center bottom / cover`, faded out from 55 % of its height, darkened .30-.42 (plus `--scene-dim`). The **bottom half of the picture** shows: horizon, far trees, cliffs. The top of the sky is often cut.
- **Floor** (`-floor`): the whole board under the scrims (radial .18-.48, veil .28-.40, plus `--scene-dim` .22-.30 on bright floors: kelp, reef, tundra, desert), `center / cover`. On a wide board only the middle band shows; the cards stand on its middle.

## Look
- **Backdrop:** a wide view with its horizon at 45-65 % of the height, detail in the lower half, sky above; it must meet the floor's colours at its bottom edge. Eye level, straight on.
- **Floor:** a ground seen from a high three-quarter angle with **a flat open area in the middle** (x 25-75 %, y 25-75 %); props only around the edges. No horizon.
- **Light:** soft, from the upper left. **Outline:** clean dark outlines on props. **Palette:** warm, slightly muted, one bright accent; bright floors get a dim, so keep values mid.
- **Background:** both halves fill their square. **No creatures, no people**, no transparency, no text, no grey gutter or border line.
- **Pairing:** backdrop and floor share palette and biome (one prompt family, picked as a pair).

## Generator route (no purchase, the owner's session)
PixelLab Pro, **128 x 128, four variations per sheet** (one sheet for the backdrop, one for the floor); background removal off. Pick one cell (A-D) of each. Do not use the 344 x 192 option: it gives one picture per 10 generations.

## Prompt templates (ART16)
```
Backdrop: Pokemon-style pixel art battle backdrop of <BIOME>, <2-4 FAR FEATURES>, horizon in the lower middle, <TIME OF DAY>, soft light from the upper left,
clean dark outlines, warm slightly muted colours, one bright accent, an empty open middle ground left clear for a battle, no creatures, no people, a full scenic background filling the whole frame, no text
Floor: Pokemon-style pixel art battlefield ground texture seen from a high three-quarter angle, <GROUND OF THE BIOME>, a flat open area in the middle,
<SMALL PROPS AROUND THE EDGES>, soft light from the upper left, clean dark outlines, one bright accent, no creatures, no people, a full ground filling the whole frame, no text
```
**Banned words (CLAUDE.md, never in a prompt):** "no clothes", "spiked", "studded", "monitor", "sperm", "corpse" and every weapon word: weapon, sword, blade, dagger, knife, spear, lance, javelin, trident, axe, halberd, mace, bow, crossbow, arrow, gun, rifle, pistol, cannon, bomb, katana, scimitar, sabre, flail, whip.
- Never the watermarked stock image.
- Lint: `python3 tools/art/qa.py --type scene --prompt "<prompt>"`.

## Steps
1. Prompts from the template, lint, one sheet each, cells to `art/staging/<pkg>/raw/`.
2. **Cut the cell exactly** on the sheet's grid (no grey gutter left on any side), keep 128 px, palette of 64 colours or fewer. Save `art/staging/<pkg>/<slug>-bg-<A..D>.png` and `-floor-<A..D>.png`.
3. **QA gate:** `python3 tools/art/qa.py --type scene art/staging/<pkg>/*.png --sheet art/staging/<pkg>/qa-sheet.png`. The floor's "busy play band" checks the open middle. A grey-gutter fail means re-cut.
4. **Owner approval:** show the sheet with both halves; he picks the pair.
5. **Import:** copy to `art/scenes/<slug>-bg.png` and `-floor.png`. A new slug also needs its entry in `assemble_arena.py`'s scene list and `SCENE_OF_MAP`. Build, look at a fight on a mapped map (`tools/shot.py`), add a CHANGELOG line, record picks in `docs/art/<pkg>-briefs.md`.

## QA gate: what qa.py measures for this type
Size 128; colour count; full background and flat-backdrop test; **grey gutter** (fail at 2+ native px on 3 sides, 2 of them grey); stray pixels; banding; letter-like rows (weak: look yourself); floors: calm middle; near-duplicates; style distance from the golden set.

## Golden set (proposed, the owner confirms; `tools/art/qa_golden.json`)
desert-bg, meadow-bg, savanna-bg, taiga-bg, reef-bg, desert-floor, swamp-floor, volcano-floor.
