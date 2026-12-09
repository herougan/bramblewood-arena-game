---
name: art-map
description: Use when making, redoing or reviewing a Bramblewood Arena map backdrop (art/maps/<id>.png, 256x144, the conquest map view and the battlefield fallback; MAP_ART_IDS in arena_app.js). Exact size and crop, the calm trail band, camera, palette, the generator route, a prompt template with the banned words built in, the import, the tools/art/qa.py gate and the owner's contact-sheet approval. Map stops draw emoji, not art (see art-icon).
---

# Map backdrops

Package ARTSKILL1, 2026-12-09. `assets/maps/` holds these backdrops, not icons: the map stops on the world and conquest maps draw each map's emoji. Most of the 48 backdrops are procedural stand-ins from `tools/make_map_backgrounds.py`: speckled flat colour, far from the painted look. Three pairs are the same picture reused: m10 = mv, m6 = mi, mf = mo.

## What the game draws
- **File:** `art/maps/<id>.png`, **256 x 144** (16:9), palette PNG, 20-60 colours. The build embeds it as `--map-art`. A map with art must be in `MAP_ART_IDS` (the build stops otherwise); `MAP_ART_ALIAS` borrows art.
- **Shown:**
  - `.conquest-layout.has-map-art`: `var(--map-art) center / cover` behind the map's trail and battle nodes. Full width, scaled 4-7x, so the whole picture shows on a wide screen; a phone crops the sides.
  - The battlefield of a map without an ART19 floor (`.battlefield.map-<id>`), under the dark scrims.
- **The trail and nodes are drawn over the middle band (y 36-64 %).** That band must stay calm.

## Look
- **Camera:** top-down three-quarter map painting, as seen from a hill: ground features, no horizon, no sky.
- **Layout:** a calm open middle band for the trail and nodes; detail (trees, rocks, water, ruins) toward the top and bottom edges and the corners. One readable landmark per map is welcome (the volcano rim, the frozen lake).
- **Light:** soft, from the upper left. **Outline:** clean dark outlines on landmarks. **Palette:** the map's biome with one bright accent, close to the house palette (`tools/art/palette.json`); the stand-ins sit 27-36 dE away.
- **Texture:** painted shapes, not random speckle noise (the stand-ins' look).
- **Background:** the ground fills the frame. No creatures or people, no buildings unless they are the map's landmark, no text or UI, no transparency, no gutter.

## Generator route (no purchase)
- PixelLab Pro in the owner's Chrome (ART19 section 2 prompts): 128 x 128 4-up or 256 x 256, background removal off. Crop a 16:9 band (the full width, the middle 56 % of the height of a square), then finish to 256 x 144 with 64 colours or fewer.
- `tools/gen_map_bg_ai.py` (OpenRouter) costs money per image: never run it without the owner's key and his OK on the amount.

## Prompt template (ART19)
```
Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent,
wide top-down-three-quarter map painting of <BIOME>, <2-4 GROUND FEATURES>, <ONE LANDMARK near an edge>, <LIGHT AND SEASON>, soft light from the upper left,
a calm open middle band for a trail and nodes, details only along the top and bottom edges, no creatures, no people,
a full scenic background filling the whole frame, no text
```
**Banned words (CLAUDE.md, never in a prompt):** "no clothes", "spiked", "studded", "monitor", "sperm", "corpse" and every weapon word: weapon, sword, blade, dagger, knife, spear, lance, javelin, trident, axe, halberd, mace, bow, crossbow, arrow, gun, rifle, pistol, cannon, bomb, katana, scimitar, sabre, flail, whip.
- Never the watermarked stock image.
- Lint: `python3 tools/art/qa.py --type map --prompt "<prompt>"`.

## Steps
1. Re-art only maps the owner names. The QA list (stand-ins, duplicates) is a proposal for him.
2. Prompt, lint, generate, crop and finish to `art/staging/<pkg>/<id>.png`.
3. **QA gate:** `python3 tools/art/qa.py --type map art/staging/<pkg>/*.png --sheet art/staging/<pkg>/qa-sheet.png`.
   - "busy play band": the trail band is cluttered.
   - Style fail: the picture is far from the painted set.
4. **Owner approval:** show the sheet; he picks.
5. **Import:** copy to `art/maps/<id>.png`; add a new id to `MAP_ART_IDS`. Build, look at the conquest map and a fight on it (`tools/shot.py`), CHANGELOG line, prompt in `docs/art/<pkg>-briefs.md`.

## QA gate: what qa.py measures for this type
Size 256 x 144; colours and house-palette distance; full background and flat-backdrop test; gutter; stray pixels (speckle); banding; letter-like rows (weak); **calm middle band** (detail in y 36-64 % against the rest); near-duplicates against the other maps; style distance from the golden set.

## Golden set (proposed, the owner confirms; `tools/art/qa_golden.json`)
mj1, mj2, mj3, mj4, mfr: the painted maps. Only 5 exist; the stand-ins are what this gate is meant to replace.
