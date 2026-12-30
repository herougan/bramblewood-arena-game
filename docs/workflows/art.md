# Workflow: art generation and visual review

For card art, map and raid backgrounds, frames, briefs and art review.

## Start with the skill for the art type (ARTSKILL1, 2026-12-09)
Each skill gives the exact size and crop the game uses, the look rules, the generator route, a prompt template with the banned words built in, the import, the QA gate and the owner's sheet:
| Art type | Skill | Files |
|---|---|---|
| Card portraits; castle, raid and NPC portraits | `.claude/skills/art-card/` | `art/cards`, `canonical/cards.json` art, `canonical/characters.json`, `art/raids`, `art/npc` |
| Environment / weather card scenes | `.claude/skills/art-field/` | `art/fields` |
| Battle floors and top-down grounds | `.claude/skills/art-battlefield/` | `art/battlefields`, `art/grounds` |
| ART16 scene pairs (backdrop + floor) | `.claude/skills/art-scene/` | `art/scenes` |
| Board frames (9-slice); card frames and backings | `.claude/skills/art-boardframe/` | `art/boardframes`, `art/frames`, `art/backings` |
| Map backdrops (256x144) | `.claude/skills/art-map/` | `art/maps` |
| Area sprites (48 px); emoji and status chips | `.claude/skills/art-icon/` | `art/areas`, `tools/emoji` |

**QA gate, every new picture:** `python3 tools/art/qa.py --type <type> <files> --sheet <sheet.png>` (pass / warn / fail per check, a score, and a contact sheet: game size, 2x, three golden references). Lint a prompt first: `python3 tools/art/qa.py --type <type> --prompt "<prompt>"`. Thresholds come from the golden sets in `tools/art/qa_golden.json` (proposed, the owner confirms). The owner sees the sheet and picks; only what passes his bar is imported. Whole-library report: `python3 tools/art/qa.py --all-types --md docs/art/qa-<date>.md --sheets docs/art/qa-sheets/` (about 2 minutes).
- qa.py cannot count legs or judge a story beat: the body-plan check and the look stay by eye. Its text detector is weak (it warns, never fails).

## Files you need
- Direction: `docs/style-guideline.md`. Prompt patterns: `docs/art-style-prompts.md`. Briefs: `docs/art/*-briefs.md`.
- Card art:
  - `art/cards/<id>.png`: square, 256 px, quantized to 256 colours;
  - the path `art/cards/<id>.png` in that card's `art` field in `canonical/cards.json` (SHRINK4, 2026-12-18: never a data URI; `tools/card_art.py` reads and writes it, `--migrate` repairs an old tool's URI);
  - built copies in `assets/cards/*.webp`.
- Reuse map: `tools/art_reuse_map.py`, `docs/art/art-reuse-map.md`.
- Rejected art: a card's `artReview {status:'rejected', reason}` (set in the in-game card editor) is the review queue.
- Owner 2026-11-13 11:22: never replace a card's art unless it is rejected with a reason. After the new art is in, clear the rejection and its reason (the editor does this on any art change from UI51; a live `card_overrides` row needs the owner's "apply it").

## Rules
- NightCafe: generate with the owner's credits. Never buy plans, PRO models or LoRAs. Never vote, claim streaks or act for the owner; just close popups.
- PixelLab pictures come in with the `pixellab-pull` skill (read from the page; never a download, the owner is never asked to press Save).
- PixelLab: never buy credits, and never print the bearer token. Never use the watermarked stock image.
- Every prompt has a background. Avoid the banned prompt words listed in `/CLAUDE.md`.
- Art jobs are isolated (no shared code), so they can run in parallel with code work.

## Review
- Look before shipping. `python3 tools/shot.py --screen codex` (or `--js` to open a card) gives 390 px and 1366 px shots in `tests/out/shots/`. View them, don't just generate them.
- For many images, build one contact sheet (a grid PNG) and view that once instead of each image.

## Art audit (ARTAUDIT1, 2026-12-14)
Run before each release, and after any art batch: `nice -n 19 python3 tools/art/audit.py` (about 3 minutes; `--no-qa --no-sheets` is 5 seconds). It reuses `tools/art/qa.py` for the measures, then checks the data (art the game names but the repo lacks, shared or identical pictures, orphans), the kind fit of docs/style-guideline.md section 10 (floors that look eye-level, map art with a centre road or a repeated layout) and writes contact sheets to `docs/art-audit/sheets/`. Then look at every sheet and write what is wrong, per picture, to `docs/art-audit/vision-<date>.json` (`{path: {kind, note, action: redo|keep|review}}`); run the audit again to merge it into `audit-<date>.json` / `.md`. The hub's Art tab shows the flags (Audit flags, read-only). Say which sheets you could not judge (cards at 96 px cannot show leg counts).

## Done when
The picture passed `tools/art/qa.py` (any warn explained), the owner picked it from the sheet, the art is in place in all three spots, the brief is updated, the shot is viewed, and rejected cards are cleared or re-queued.
