---
name: art-icon
description: Use when making, redoing or reviewing a Bramblewood Arena icon - the painted area sprites on the conquest map (art/areas, drawn at 48 px) - or when a status chip or map stop needs a glyph (the Fluent emoji set, tools/emoji). Exact size and how it is shown, silhouette rules for 48 px, palette, the PixelLab route, a prompt template with the banned words built in, the import, the tools/art/qa.py gate and the owner's contact-sheet approval.
---

# Icons: area sprites, emoji and status chips

Package ARTSKILL1, 2026-12-09.

## What the game draws
- **Area sprites:** `art/areas/<name>.png` (arena, daily, dungeon, forge, gate, market, nest, raid, smith), **256 x 256**, palette PNG (60-96 colours), made as 128 doubled (pixel grid x2).
  - Drawn as `<img class="area-sprite" width="48" height="48">`, styled `object-fit:cover; image-rendering:pixelated; border-radius:12px` with an accent rim.
  - That is a **5.3x shrink** with pixelated sampling: a 1-3 px detail at 256 flickers or vanishes. The **12 px corner radius** (25 % of the side) cuts the corners.
  - A failed picture falls back to the emoji. `grep -n "area-sprite" arena_app.js` lists where each one is used.
- **Emoji (map stops, status chips, buttons):** the Fluent Flat set (third-party, licensed), bundled by `tools/emoji/build_sets.py` and drawn from one atlas (`tools/emoji/atlas/fluent.webp`, 64 px cells) built by `tools/emoji/build_atlas.py`.
  - Status chips draw an emoji at about 1.05 em of 70 % of the chip height: **about 12-16 px**.
  - Emoji are **not generated**. A new status picks an existing emoji that no other mechanic uses (style guide section 4: distinct per mechanic).
  - A custom glyph only with the owner's OK. It follows the area-sprite rules below at 64 px, readable at 16 px.

## Look (area sprites)
- **One object** (a ring, a nest, a furnace, a stall), centred, filling **60-75 %** of the frame, standing on a **small ground tile**. Keep the corners plain: the radius cuts them.
- **Silhouette first:** a clear dark outline (2 px at 256), big simple shapes (8+ px at 256), one bright accent that names the place (gold and red for the Arena, ember orange for the Forge).
- **Camera:** slight low angle, three-quarter view. **Light:** soft, from the upper left.
- **Palette:** warm, slightly muted, the house palette (`tools/art/palette.json`); value contrast between object and ground tile.
- **Background:** keep a simple background around the tile (CLAUDE.md: always a background). A transparent cut-out needs the coordinator's OK first. No text, no grey sheet gutter (`arena` and `forge` show a flat edge line today).

## Generator route (no purchase, the owner's session)
PixelLab Pro, **128 x 128, four variations per sheet**, background removal off (ART19 section 3). Finish: nearest x2 to 256, palette PNG of 64-96 colours.

## Prompt template (ART19)
```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, game map icon,
<ONE OBJECT AND 1-2 DETAILS>, one bright accent of <COLOUR>, small ground tile under it, centred, slight low angle, soft light from the upper left,
simple plain background, no creatures, no text
```
**Banned words (CLAUDE.md, never in a prompt):** "no clothes", "spiked", "studded", "monitor", "sperm", "corpse" and every weapon word: weapon, sword, blade, dagger, knife, spear, lance, javelin, trident, axe, halberd, mace, bow, crossbow, arrow, gun, rifle, pistol, cannon, bomb, katana, scimitar, sabre, flail, whip.
- For the Smith write "an anvil and a fitted breastplate on a stand".
- Never the watermarked stock image.
- Lint: `python3 tools/art/qa.py --type icon --prompt "<prompt>"`.

## Steps
1. Prompt, lint, one sheet, cells to `art/staging/<pkg>/raw/`, finish to `art/staging/<pkg>/<name>-<A..D>.png`.
2. **QA gate:** `python3 tools/art/qa.py --type icon art/staging/<pkg>/*.png --sheet art/staging/<pkg>/qa-sheet.png`. The sheet shows the 48 px rounded tile beside the 2x view. Readability is measured at 48 px; an off-centre object warns.
3. **Look at the 48 px tile yourself:** can you name the place without the label?
4. **Owner approval:** show the sheet; he picks.
5. **Import:** copy to `art/areas/<name>.png` (the build hashes it into `ART_V`); a new area also needs its `area-sprite` call. Build, look at the conquest map at 390 px (`tools/shot.py`), CHANGELOG line.

## QA gate: what qa.py measures for this type
Size; pixel grid x2; colours and palette distance; full background and flat-backdrop test; gutter; stray pixels; banding; letter-like rows (weak); subject sideways offset; **readability at 48 px** (strong edges left after the shrink); near-duplicates; style distance from the golden set.

## Golden set (proposed, the owner confirms; `tools/art/qa_golden.json`)
arena, daily, gate, market, nest, raid, smith (7 of the 9 area sprites; dungeon and forge are darker and busier).
