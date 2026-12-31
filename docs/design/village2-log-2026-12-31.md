# VILLAGE2 log (build of docs/design/village1-2026-12-30.md)
Branch `village2` from batch-1023e 585efaeaa. Brief: /home/claude/briefs/village2.md. Baseline build kept in /home/claude/village2-base.

**Before:** `weight.js`: script read at start 7.627 MB, first download 2.495 MB, index.html 0.373 MB.

## Plan, step 1 (the page)
- Art: `tools/art/village_pack.py` packs the kit into `art/village/` (day and night sheet, four grounds, lossless WebP) and writes sizes, outlines and layout into `bramblewood-village.js` (`vlKit`).
- `bramblewood-village.js` stays the late group `village` (entry `renderVillage`): the scene. The shell (ground colour, name plate, Fight bar) is in `arena_app.js` (block VILLAGE2) so it stands at the first paint.
- Bar: `NAV3_TABS` gets Village, Notice Board, Tavern, Expedition; in village mode only what is open shows. The avatar's menu takes Achievements, Friends, Ranking, Guild (and Expedition, Trek until their place stands).
- Flags: the synced dialogue flags (`vl:*`), one write.
- Setting: Main menu, Village / List (`bramblewood_main_menu`). List = the menu as it was. Layouts B and C keep the list.
- Gone: Camp > Village (`view-village`), `scene.webp` and `buildings.webp` leave `art/` (sources of the wayside art: `art_staging/village/`).

## Done
- Step 1, 12-31 20:55. In the batch up to b2bd3bde4 (merge dfeeed274); after it: 51438fddc, 25ac6cd34, f5d6f53d7, 6a06cfc25, the merge 393104765 and this note.
- Numbers against the batch before the village (dfeeed274^1): script at start 4.407 -> 4.419 MB, first download 1.382 -> 1.388 MB, scene file 9.6 KB, pictures 43 KB. At rest 0 script frames a second.
- `ensureGroup` holds every group script until the late texts are in (OPT15); `village` is exempt, its texts and styles stay in the start because the code composes their names (`'ui.vl-' + k`, `vl-${hour}`). Keep both, or Home stands empty for a second.
- Open: the road page reads a late file for its enemy cards on a lived-in save (`parseBloomCopyText`), not Home's. `docs/design/village2/sheet.webp` was taken before the dark energy coin, "Road" and the moved boat.
- Next: step 2, the moments (`vlPlay`, `vlSkip` and the flags `vl:*` are there; the welcome uses them).
