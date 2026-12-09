---
name: art-boardframe
description: Use when making, redoing or reviewing a Bramblewood Arena battlefield board frame (art/boardframes, a 9-slice ring, ART19_FRAME in arena_app.js), or checking the card frames (art/frames) and card backings (art/backings). Exact 9-slice geometry, how the ring repeats, palette, the PixelLab route, a prompt template with the banned words built in, the import, the tools/art/qa.py gate and the owner's contact-sheet approval.
---

# Board frames (and card frames, card backings)

Package ARTSKILL1, 2026-12-09. Owner 2026-12-06 (UIFIX5): "Remove the battlefield borders for now ... I liked morrel hollow's". Only The Morel Hollow (`mu`) wears a frame (`ART19_FRAME = {mu:'mushroom'}`). A new frame is switched on only with his word; the other 30 pictures wait in `art/boardframes/`.

## What the game draws
- **File:** `art/boardframes/<material>.png`, **256 x 256**, palette PNG of 64 colours or fewer, made as 128 doubled (pixel grid x2).
- **Shown:** `.battlefield.bff > .bf-frame{border:18px solid transparent; border-image:var(--bf-frame) 17% / 18px round; image-rendering:pixelated}`.
  - **9-slice at 17 %**: corners are the outer 43.5 px of each side, drawn at **18 px**. The picture is **shrunk to about 0.41x**, so a 1-2 px detail vanishes; motifs must be chunky (8+ px at 256).
  - **The centre is not drawn** (no `fill`); the board shows through.
  - **Edges repeat** with `round`: each edge strip between two corners is tiled along the board and stretched to whole copies. Its two ends must meet without a seam.
- **The painted border must end at the 17 % line.** A border thicker than that is cut by the slice (that looked fine on the mushroom frame). A thinner one drags a strip of the centre into the ring: `brick`, `acid` and `glow-moss` show dark or scene strips inside their ring.

## Look
- **Border:** one material all round (mushroom caps, lily pads, honeycomb, maple leaves), 15-17 % of the side thick. Corners hold the one ornament (a gem, a star, a big cap).
- **Seen straight on**, symmetric enough that the four edges match. **Light:** soft from the upper left, a dark outer outline 1 px at 128.
- **Centre:** a flat very dark empty square. It is never drawn, but it keeps the generator from painting a scene inside the ring.
- **Palette:** the map's biome colours, one bright accent; the ring sits around a dark board, so mid to light values read best.
- **Edges of the picture:** the outer pixels are the frame itself: no grey sheet gutter, no light corners (`bamboo`, `kelp`, `snow` and `sand` show grey outer corners).
- **No text, creatures or people.**

## Generator route (no purchase, the owner's session)
PixelLab Pro, 256 x 256 (one picture per 10 generations) or 128 x 128 (4-up), background removal off (ART26 route). Finish: box to 128, 64 colours, nearest x2 to 256.

## Prompt template (ART26)
```
Pokemon-style pixel art ornamental square picture frame seen straight on, a thick border all around made of <MATERIAL AND 2-3 MOTIFS>,
<CORNER ORNAMENT> in each corner, the border about one sixth of the width, the whole centre is a flat very dark empty square,
on a dark background, soft light from the upper left, clean dark outlines, rich readable palette, one bright accent, symmetrical, no creatures, no text
```
**Banned words (CLAUDE.md, never in a prompt):** "no clothes", "spiked", "studded", "monitor", "sperm", "corpse" and every weapon word: weapon, sword, blade, dagger, knife, spear, lance, javelin, trident, axe, halberd, mace, bow, crossbow, arrow, gun, rifle, pistol, cannon, bomb, katana, scimitar, sabre, flail, whip.
- Write "thorny" as "bramble with red berries", never "spiked".
- Never the watermarked stock image.
- Lint: `python3 tools/art/qa.py --type boardframe --prompt "<prompt>"`.

## Steps
1. Ask the coordinator whether a new frame is wanted at all (borders are off by the owner's call).
2. Prompt, lint, generate, finish to `art/staging/<pkg>/<material>.png`.
3. **QA gate:** `python3 tools/art/qa.py --type boardframe art/staging/<pkg>/*.png --sheet art/staging/<pkg>/qa-sheet.png`. The sheet renders the frame the way the board draws it (18 px 9-slice around a dark board).
   - "centre strip inside the drawn ring" warn or fail: the border is too thin; regenerate thicker.
   - "seam where the edge repeats": the edge strip does not tile.
4. **Owner approval:** show the sheet; he decides which frames go on.
5. **Import:** copy to `art/boardframes/<material>.png`. Only with his word, map it in `ART19_FRAME` (`<map id>: '<material>'`). Build, look at a fight on that map at 390 px and 1366 px, CHANGELOG line.

## Card frames and card backings (made by tools, not generated)
- **Card frames:** `art/frames/<kind>.png`, **378 x 468 RGBA**, drawn by `tools/make_card_frames.py`. `CARD_FRAMES` covers unit / structure / castle / field, plus the a- and s- variants. The window is fully transparent (checked: 100 % clear), and the soft outer edge is by design.
- **Card backings:** `art/backings/<kind>.png`, **256 x 360**, pixel grid x4, rounded transparent corners, drawn by `tools/make_card_backings.py`.
- Check after any change: `python3 tools/art/qa.py --type cardframe --all` and `--type backing --all`. The s- frames are recolours of one design, so near-duplicate warns are expected there.

## QA gate: what qa.py measures for this type
Size; pixel grid; colours; grey gutter on the outer edge; stray pixels; banding; letter-like rows (weak); **9-slice fit** (does the band just outside the 17 % line look like the border or like the centre); **edge seam** for `round`; near-duplicates; style distance from the golden set.

## Golden sets (proposed, the owner confirms; `tools/art/qa_golden.json`)
- **boardframe:** mushroom (his pick), lily-pond, honeycomb, autumn-leaf, gold, crystal, lava-rock, ice.
- **cardframe:** unit, castle, field, structure, a-grace, a-outer, a-ancient, s-ancient.
- **backing:** all four.
