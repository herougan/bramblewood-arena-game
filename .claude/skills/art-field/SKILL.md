---
name: art-field
description: Use when making, redoing or reviewing Bramblewood Arena field art, the scene on an Environment or weather card (art/fields, FIELD_ART in arena_app.js). Exact size and crop, focal motif, palette, light, the PixelLab route, a prompt template with the banned words built in, the import, the tools/art/qa.py gate and the owner's contact-sheet approval. Not for creature portraits (art-card) or battle floors (art-battlefield).
---

# Field art (Environment and weather cards)

Package ARTSKILL1, 2026-12-09. A field picture is a card picture with no creature: a place under a weather or terrain effect that a player reads in one glance at 68 px.

## What the game draws
- **File:** `art/fields/<key>.png`, named in `FIELD_ART` (`grep -n "const FIELD_ART" arena_app.js`). The build turns the path into a hashed asset. A key without a picture shows its icon.
- **Size:** **256 x 256**, made as 128 doubled nearest (pixel grid x2), palette PNG of **256 colours or fewer**. Today 26 fields have 7,000-44,000 colours (never through the finish) and look softer than the rest.
- **Shown:** through the card tile (Environment card, match field tile), `object-fit:cover`, pixelated, in a 4:5 tile. Only the **middle 80 % of the width** shows.
- **Overlays:** the name over the top 12 %, a scrim over the bottom 50 %.
- **Sizes on screen:** about 160 px tall in the Codex, down to **68 px** on small phones (readability is checked there).

## Look
- **One focal motif** that names the effect: the gale bending the pines, the hail on a pond, the lava spout, the fog bank. It sits in the middle 60 % of the width and the top two-thirds, and covers 25-50 % of the frame.
- **Horizon:** at 35-45 % of the height for open scenes. Close-up ground scenes (burrows, cracked earth) skip the horizon.
- **Camera:** eye level or slightly above, straight on. **Light:** soft, from the upper left; night fields keep a moon or glow so they stay readable.
- **Outline:** dark 1 px outlines on the motif. **Palette:** warm, slightly muted, one bright accent (`tools/art/palette.json`).
- **Readability:** a dark field (Darkness, Pitch, Absolute) still needs value contrast. `absolute` and `pitch` read at 16-28 against the golden 39.
- **Background:** the scene fills the frame. **No creatures, no people.** No transparency, no text, no frame or gutter.
- **Texture:** no script-made dithering noise. The ART13 script-drawn fields (wildfire, blindfury, thunderstorm, midsummer, wildrage) show 14-20 stray pixels per 1000 against the golden 4.

## Generator route (no purchase, the owner's session)
PixelLab Pro, **128 x 128, four variations per sheet**, background removal off (ART14 route). If PixelLab is out, NightCafe on the owner's free credits, then `python3 tools/art/pixelize.py in.png out.png --size 128 --outline`.

## Prompt template
```
Pokemon-style pixel art card illustration, clean dark outlines, rich readable palette, one bright accent, soft light from the upper left,
a <WEATHER OR TERRAIN EFFECT> scene: <FOCAL MOTIF, centred>, <PLACE>, <TIME OF DAY AND LIGHT>, <ONE OR TWO DETAILS THAT TELL THE RULE>,
no creatures, no people, a full scenic background filling the whole frame, no text
```
**Banned words (CLAUDE.md, never in a prompt):** "no clothes", "spiked", "studded", "monitor", "sperm", "corpse" and every weapon word: weapon, sword, blade, dagger, knife, spear, lance, javelin, trident, axe, halberd, mace, bow, crossbow, arrow, gun, rifle, pistol, cannon, bomb, katana, scimitar, sabre, flail, whip.
- Example: Arrow Slits is "narrow slots in a stone wall", not arrows.
- Never the watermarked stock image.
- Lint: `python3 tools/art/qa.py --type field --prompt "<prompt>"`.

## Steps
1. Only a field the owner rejected or named is redone (owner 2026-11-13; ART14 was "The windfall card's art is supremely ugly").
2. Prompt from the template, lint, one sheet, cells to `art/staging/<pkg>/raw/`.
3. **Finish:** 128 px nearest x2 to 256, palette PNG of 256 colours or fewer (the `tools/art14_import.py` finish). Save `art/staging/<pkg>/<key>-<A..D>.png`.
4. **QA gate:** `python3 tools/art/qa.py --type field art/staging/<pkg>/*.png --sheet art/staging/<pkg>/qa-sheet.png`. Fail: regenerate or re-finish. Warn: fix or say why it is fine.
5. **Owner approval:** show the sheet (game size, 2x, three golden references). He picks; nothing else is imported.
6. **Import:** `python3 tools/art14_import.py <key> <variant>` (copy it for a new package if it needs changes). It writes `art/fields/<key>.png`. A new key also needs its `FIELD_ART` row.
7. Build, look at the Environment card at 390 px (`tools/shot.py`), add a CHANGELOG line.

## QA gate: what qa.py measures for this type
Size; pixel grid or crisp edges; colour count and house-palette distance; full background (no transparency, no flat backdrop); grey gutters; stray pixels; JPEG blockiness; banding; letter-like rows (weak: look yourself); value contrast at 68 px; near-duplicates against cards and portraits; style distance from the golden set.

## Golden set (proposed, the owner confirms; `tools/art/qa_golden.json`)
canopy, haunted, landslide, lavaspout, undergrowth, hail, sulphurfumes, consternation.
