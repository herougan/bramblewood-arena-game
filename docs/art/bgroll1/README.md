# BGROLL1 (2026-12-15): tentative scene art rolled out

All files are **tentative art 2026-12-15** (owner 12-15 08:40). The old files stay in `art/`; the owner's later picks swap these by replacing the file named here (same name) or removing the id from `TENT_BG` / `TENT_FLOOR` (arena_app.js) or deleting `art/tentative/map-<id>.png` (assemble_arena.py then falls back to `art/maps/<id>.png`).

| Kind | Files | Where it shows | Source |
|---|---|---|---|
| Battle background (eye level) | `art/tentative/bg-<id>.png`, 41 maps (m1 m4 m7 are the ART32 pilots, 384x216 re-quantized to 64 colours; the other 38 are ART30, 344x192) | `body.fight-art.pg-in-match::before`, the page around the board, under a .55-.72 veil graded by the picture's own top / bottom colours (`syncFightBackdrop`) | /home/claude/art30/fin, /home/claude/art32/fin |
| Battle floor (top-down, wide) | `art/tentative/floor-m1|m4|m7.png` (353x160) | `.bfg` ground of those three maps (`TENT_FLOOR`); the other maps keep today's floor and ground | ART32 pilot |
| Map art (near-isometric) | `art/tentative/map-m1|m4|m7.png` (384x216) | `--map-art` for those maps (map, map card, results banner); the maps derived from m4 (mn, mlb, muc) still derive from the old `art/maps/m4.png` | ART32 pilot |
| Field art | `art/fields/{desertchill,gatorchannels,highbranches,mudflats,stalactites,timberfall}.png` (256x256) | FIELD_ART entries that were waiting for a picture (they showed the icon) | ART31 |

QA (tools/art/qa.py, 2026-12-15): fields 6 x pass on every check (the only "fail" is the duplicate check against its own copy). Backgrounds (type scene): every check passes except size (344x192 / 384x216 vs the scene type's 128x128, which is not the new kind); text-like marks warn on 9 pictures (looked at in the fight shots, no writing seen). Floors (type ground): size only; stray pixels warn on m1, m7, banding on m4. Pilot map art (type map): size; m1 banding fail (3.44/1000), calm band warn/fail on all three (the trail and nodes are drawn over the middle band: look at them on the real map before picking).

## Babies (item 6)
Card tiles of all 21 Baby-kind cards, the egg cards and hatchling tokens already show their art (checked at 390 and 1366). The gaps were the Nest slots (emoji only: 7 egg kinds, 7 baby types, nurtured cards), the hatch animation's egg (emoji) and the results' baby reward card (art set to null). Now: egg kind -> egg card art; baby type -> woodland fox-kit, bird sparrow-chick, otter otter-kit, scaly snapper-hatchling, bug compost-grub, water shallows-fry, beast bear-cub (`NEST_BABY_ART`, arena_app.js). Owner picks swap the map there.

## Re-finish (2026-12-16, AICAP2)
The 17 pictures made from large generator images (the ART32 pilots bg / floor / map of m1, m4, m7 and the Gemini backgrounds m3, m11, m21, mbk, mcq, mfj, msr, mtp) were finished again from their raw sources with `python3 tools/art/pixelize.py <raw> art/tentative/<file> --size <h> --width <w> --colours 64` (libimagequant, its own 64 colours, default dither) instead of the house-palette snap or a plain median cut. Same file names and sizes. QA (qa.py measures, size check left out, all 47): pass 27 -> 30, fail 3 -> 2, stray pixels 2.11 -> 1.53 /1000, banding 1.60 -> 0.96 /1000 (worst large-source picture 5.81 -> 1.44), colour error against the source dE 3.21 -> 0.99; files 936 -> 1078 kB. The 30 PixelLab backgrounds made at their final size are unchanged (any quantiser leaves them as they are). The map art keeps its calm-band warnings (the trail is drawn there).

