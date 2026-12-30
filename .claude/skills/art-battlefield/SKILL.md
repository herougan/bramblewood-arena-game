---
name: art-battlefield
description: Use when making, redoing or reviewing a Bramblewood Arena battle floor (art/battlefields/{map}.png and {map}-2.png, ART19_BF in arena_app.js) or a top-down ground (art/grounds). Exact size and the band the board shows, the calm play strip, camera, palette, the PixelLab route, a prompt template with the banned words built in, the import, the tools/art/qa.py gate and the owner's contact-sheet approval. Not for map backdrops (art-map) or ART16 scenes (art-scene).
---

# Battle floors and grounds

Package ARTSKILL1, 2026-12-09. The board shows a wide strip of a square picture, the cards stand on it, and the left and right edges always show. A grey gutter or busy clutter in the strip is the most common flaw today: 19 floors fail on a grey gutter.

## What the game draws
- **Files:** `art/battlefields/<map>.png`. A second take is `<map>-2.png`, listed in `ART19_BF_ALT`, one picked per fight. The map id must be in `ART19_BF` (`grep -n "const ART19_BF" arena_app.js`). Borrowed floors: `ART19_REUSE`. A built `ART_V` hash busts the cache.
- **Size:** **256 x 256**, palette PNG. Made as the 256 px PixelLab picture box-resized to 128, quantized to **64 colours**, doubled nearest to 256 (pixel grid x2).
- **Shown:** `.battlefield.has-floor-art.bf19`: `var(--bf-art) center 58% / cover` under two scrims (a radial vignette from .18 to .48 black and a vertical .28-.40 veil).
- **On a wide board** (desktop about 2.2:1) the picture is scaled to the board width (4-6x) and only a band shows: about **y 30-86 %**, centred at 58 %. Its **left and right edges are always visible**.
- **On a tall phone board** the sides are cut instead, so keep the action in the middle 60 % of the width.
- **Cards stand on y 48-80 %** of the picture: that strip must be flat and calm.
- **Grounds:** `art/grounds/<map>.png`, 256 x 256 top-down ground (`.bfg`), cover, pixelated, a light .10 veil. A ground replaces the angled floor where it exists.

## Look
- **Play strip:** a wide open flat ground across the lower middle (y 48-80 %, x 10-90 %), with fewer details than the rest. Detail goes to the sides and the top band.
- **Camera:** seen from slightly above, from creature height, with a visible far horizon at about 25-35 %. Owner precedent (ART26, Murgle Mayhem): the top-down take was rejected; "seen straight on from a low bank with a visible far horizon" was kept.
- **Light:** soft, from the upper left; warm, slightly muted, one bright accent. The scrims darken by up to 48 %, so do not start dark: a night map keeps lit lanterns, glow or moon.
- **Outline:** clean dark outlines on props; the ground itself is painterly.
- **Background:** the scene fills the whole square. **No creatures, no people**, no transparency, no text or banner writing.
- **Edges:** no grey gutter, no 1 px border line. The left and right edges are on screen.
- **Grounds:** flat top-down texture, even light, no horizon, no single focal object in the middle; slot glows must read on it.

## Generator route (no purchase, the owner's session)
PixelLab Pro in the owner's Chrome: **256 x 256 gives one picture per 10 generations** (ART26 route); 128 x 128 gives a 4-up sheet if a cheaper look is fine. Background removal off. Bring pictures in with the `pixellab-pull` skill (no download, no Save click); never print the token, never buy.

## Prompt template
```
Pixel art battle arena background, a wide open flat <GROUND: packed dirt | mossy flagstones | pale silt> in the lower middle seen from slightly above,
<SCENE AROUND THE EDGES: 3-5 props or plants, on the left and right and along the top>, <FAR HORIZON AND SKY OR CEILING>, <TIME OF DAY AND LIGHT, soft light from the upper left>,
clean dark outlines, rich readable palette, warm slightly muted colours, one bright accent,
no creatures, no people, a full scenic background filling the whole frame, no text
```
For a ground: `Pixel art flat top-down ground texture of <GROUND>, seen straight from above, even soft light, a few small <PEBBLES / LEAVES / SHELLS>, no horizon, no creatures, a full ground filling the whole frame, no text`.

**Banned words (CLAUDE.md, never in a prompt):** "no clothes", "spiked", "studded", "monitor", "sperm", "corpse" and every weapon word: weapon, sword, blade, dagger, knife, spear, lance, javelin, trident, axe, halberd, mace, bow, crossbow, arrow, gun, rifle, pistol, cannon, bomb, katana, scimitar, sabre, flail, whip.
- Write "straw dummies and target boards", not weapon racks; "banners without writing".
- Never the watermarked stock image.
- Lint: `python3 tools/art/qa.py --type battlefield --prompt "<prompt>"`.

## Steps
1. Prompt from the template, lint, generate, bring in with the `pixellab-pull` skill to `art/staging/<pkg>/raw/`.
2. **Crop off any gutter first** (the sheet's grey border), then finish: box to 128, 64 colours, nearest x2 to 256, palette PNG. Save `art/staging/<pkg>/<map>.png`.
3. **QA gate:** `python3 tools/art/qa.py --type battlefield art/staging/<pkg>/*.png --sheet art/staging/<pkg>/qa-sheet.png` (or `--type ground`). The sheet shows the picture as the board crops and darkens it.
   - Fail: regenerate or re-crop.
   - "busy play band" warn: the strip is too detailed for cards.
4. **Owner approval:** show the sheet. He picks.
5. **Import:** copy the picked file to `art/battlefields/<map>.png` (or `-2.png` plus an `ART19_BF_ALT` entry); add a new id to `ART19_BF`. Build, look at a fight on that map at 390 px and 1366 px (`python3 tools/shot.py`), add a CHANGELOG line. Prompts go in `docs/art/<pkg>-briefs.md`.

## QA gate: what qa.py measures for this type
Size; pixel grid x2; colour count (64 or fewer) and palette distance; full background and flat-backdrop test; **grey gutter** (fail when 3+ sides are flat and grey); stray pixels; banding; letter-like rows (weak: look yourself); **calm play strip** (detail in y 48-80 % against the rest); near-duplicates against other floors; style distance from the golden set.

## Golden sets (proposed, the owner confirms; `tools/art/qa_golden.json`)
- **battlefield:** md, ml-2, ms, mtut, mx, muc, m24, tw (no gutter, calm strip).
- **ground:** all four (m1, mb, md, mu); a small set, so its thresholds are loose.
