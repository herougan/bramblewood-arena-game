---
name: art-card
description: Use when making, redoing or reviewing Bramblewood Arena card portraits (creature cards in art/cards and canonical/cards.json) or the square portraits of castles, raid bosses and NPCs. Exact size and crop, palette, outline, light, camera, framing, the PixelLab route, a prompt template with the banned words built in, the import, the tools/art/qa.py gate and the owner's contact-sheet approval. Not for field / weather cards (art-field) or backgrounds.
---

# Card portraits (and castle, raid and NPC portraits)

Package ARTSKILL1, 2026-12-09. Owner 12-09 08:18: "art is quite random in quality or sometimes just has artefacts that don't suit my need." Every new picture passes the QA gate below, then the owner's sheet. Workflow: `docs/workflows/art.md`; direction: `docs/style-guideline.md` section 9.

## What the game draws
| | Creature card | Castle card | Raid boss / NPC |
|---|---|---|---|
| File | `art/cards/<id>.png`, the path `art/cards/<id>.png` in that card's `art` in `canonical/cards.json` (SHRINK4 2026-12-18: no data URI there; write art only through `tools/card_art.py` `set_art_file`, and `python3 tools/card_art.py --check` must pass), built `assets/cards/` | data URI in `canonical/characters.json`, built `assets/castles/` | `art/raids/<id>.png`, `art/npc/<speaker>.png` |
| Size | **256 x 256**, made as 128 x 128 doubled nearest (pixel grid x2) | 128 x 128 (64 px art doubled) | 128 x 128 (64 px art doubled) |
| Colours | palette PNG, **256 or fewer** (golden set 28-256) | 32 | 32 |
| Shown | `.card-tile .ico .card-art-img{object-fit:cover; image-rendering:pixelated}` in a 4:5 tile | the same card tile (`opts.isCastle`) | raid panel square; NPC `.dlg-portrait` a **40 px circle** (30 px in the dialogue dock) |

- **Crop:** the square fills the tile's height, so only the **middle 80 % of the width** shows (10 % cut each side). Art-extended tiles show 108 % width from the top and fade out from 74 % down.
- **Overlays:** the name sits over the top 12 %, the rarity scrim darkens the bottom 50 % (up to .58 black), the stats sit at the bottom.
- **Sizes on screen:** Codex and pool tiles about 160 px tall; in a match 119 x 149 (desktop) down to **54 x 68 on small phones**. Readability is checked at 68 px; NPC circles at 30-40 px need a face in the centre circle.

## Look (every portrait)
- **Safe area:** the whole subject inside x 16-84 %, y 10-80 % of the square; its centre near (50 %, 47 %); eyes in the upper-middle third (y 25-55 %).
- **Size in frame:** the full body fills 40-70 % of the frame height. One subject; siblings differ on two of pose, gear, scene and background.
- **Camera:** slight low angle, three-quarter view. **Light:** soft, from the upper left.
- **Outline:** dark 1 px outline at 128 px (2 px after doubling) around the subject.
- **Palette:** warm, slightly muted woodland colours (moss, bark, river teal, berry red) with one bright accent. House palette: `tools/art/palette.json` (48 colours).
- **Anatomy:** natural animal anatomy and the true body plan (style guide section 9). Genre by power: Attack + Health under about 15 Cute, 15-27 Brave, 28+ Menacing.
- **Background:** always a full scenic background filling the frame: simple, painterly, darker or calmer than the subject.
- **Transparency:** none. Every pixel is opaque. A cut-out sprite on a card is a fail: 33 cards today are 9-67 % transparent.
- **No text, marks, frames, grey gutters or borders** baked into the picture.

## Generator route (no purchase, the owner's session)
PixelLab Pro in the owner's Chrome: **128 x 128, four variations per sheet** (10 generations), background removal **off**. If PixelLab is out, NightCafe on the owner's free credits, then `python3 tools/art/pixelize.py in.png out.png --size 128 --outline`. Never buy credits, plans, PRO models or LoRAs; never print the PixelLab token; never vote or claim streaks.

## Prompt template
Fixed style block, then the slots in order (`<...>`):
```
Pokemon-style pixel art card illustration, clean dark outlines, rich readable palette, one bright accent, soft light from the upper left,
<GENRE: Cute: big sparkling eyes, round chubby shapes | Brave: confident eyes, sturdy shapes, dynamic pose | Menacing: narrowed glowing eyes, angular silhouette, dramatic low light>,
full-body character in a small scene, centred, slight low angle,
natural animal anatomy, not anthropomorphic, no hands, never standing upright like a human,
anatomically correct <ANIMAL>: <SEGMENTS, LEG COUNT, WHERE THE LEGS ATTACH>,
<SUBJECT + POSE>, <GEAR: none | fitted armour shaped to the body | a strapped pack | a banner>, <SCENE: what it is doing>,
<BACKGROUND: place and time of day>, a full scenic background filling the whole frame, no text
```
**Banned words (CLAUDE.md, never in a prompt):** "no clothes", "spiked", "studded", "monitor", "sperm", "corpse" and every weapon word: weapon, sword, blade, dagger, knife, spear, lance, javelin, trident, axe, halberd, mace, bow, crossbow, arrow, gun, rifle, pistol, cannon, bomb, katana, scimitar, sabre, flail, whip.
- Write gear as fitted armour, a banner, a horn or a strapped pack.
- Never the watermarked stock image. No brands, existing characters or living artists.
- Lint before generating: `python3 tools/art/qa.py --type card --prompt "<prompt>"` (fails on banned words or a missing background).

## Steps
1. **Only rejected art is replaced** (owner 2026-11-13): the card has `artReview {status:'rejected', reason}` or the owner named it. The QA report's worst list is a proposal for him, not a licence.
2. Write the prompt from the template, lint it, generate one sheet, bring it in with the `pixellab-pull` skill to `art/staging/<pkg>/raw/` and cut the four cells.
3. **Finish** each cell like the newest import tool (`ls -t tools/art/art*_import_*.py | head -1`): 128 px, nearest x2 to 256, palette PNG of 256 colours or fewer. Save to `art/staging/<pkg>/<id>-<A..D>.png`.
4. **QA gate:** `python3 tools/art/qa.py --type card art/staging/<pkg>/*.png --sheet art/staging/<pkg>/qa-sheet.png`. For portraits use `--type portrait`.
   - Fail: regenerate. Size, gutter or colour fails are fixed by re-finishing.
   - Warn: read the reason on the sheet and either fix it or say in one line why it is fine.
   - A near-duplicate of existing art fails.
5. **Body-plan check by eye** (qa.py cannot count legs): legs, segments, wings, no hands, no upright stance.
6. **Owner approval:** show him the sheet (game size, 2x, three golden references). He says which pass his bar. Import only those.
7. **Import:** copy the newest import tool to `tools/art/art<N>_import_<date>.py`, add the prompt and picked variant to its `PROMPTS`, run `python3 tools/art/<tool>.py --src art/staging/<pkg> <ids>`. It writes `art/cards/` and the `cards.json` art; never hand-edit `cards.json`. Clear the rejection.
8. Build (`python3 assemble_arena.py && mv bramblewood-arena.html index.html`), look in the game (`python3 tools/shot.py --js "openCardDetail('<id>')" --name <id> --widths 390`), add a CHANGELOG line.

## QA gate: what qa.py measures for this type
Size; pixel grid x2 (or crisp edges); colour count; house-palette distance; full background (no transparency, no flat backdrop); grey gutters; stray pixels; JPEG blockiness; banding; letter-like rows (weak: look for text yourself); subject sideways offset (advisory); readability at 68 px; near-duplicates (perceptual hash, cards + portraits + fields); style distance from the golden set.

## Golden sets (proposed, the owner confirms; `tools/art/qa_golden.json`)
- **card:** acorn-pelter-squirrel, dormouse, drongo-mocker, secretary-bird-stomper, opossum-faker, banana-slug, magma-titan (Menacing, ART25), ent (night barn owl, ART25).
- **portrait:** raids/the-glacial-ape-king, raids/the-drowned-colossus, raids/the-deep-troll-king, castle:bog-stilt-house, castle:herb-refinery, castle:spore-tower, castle:willow-hut, castle:mossy-stump. NPCs are left out: they stand upright, against the body-plan rule.
