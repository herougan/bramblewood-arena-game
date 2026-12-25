# UISWARM1: Village page (2026-12-25)

Boards on the table (d4canvas/project): village-notes.dc.html, d3a-village-1..5-{m,pc}.dc.html; and the VILLAGE4b painted scene (docs/review/img/village-empty / full.webp). None was decided ("Nothing here hits yet" was about the earlier plot and panel boards). There was no Village in the game.

| Change | Source | Decided or my pick | Status |
|---|---|---|---|
| A Village page: the painted scene, no panels, one line of text | owner 12-23 "recall our village map exploration" | decided direction; scene is my pick over boards D3 1-5 (UISWARM1-VILLAGE-1) | built |
| Starts tiny, nothing to drag | owner 12-23 | decided | built (Map 11 cleared) |
| Ends big, drag with a finger | owner 12-23 | decided | built (at 390 it starts on the three doors and drags right from Map 13; at 1366 the whole map fits) |
| Grows with the road: Maps 11, 13, 15, 20 | steps7-8 "Unlocks by map" | my pick of which picture at which map | built |
| Door: a Village entry in the Camp row once Map 11 is cleared | Step 8 "the village grows out of the Nest" | my pick (UISWARM1-VILLAGE-2) | built |
| The Nest, Forge and Shop buildings open those pages | few words, no duplicate menus | my pick | built |
| Koin, costs, timers, masters, population, buying the estate | steps7-8 | Step 8 rules, not a UI change; player currency | not built |
| Scroll past the one screen (the "very big" map) | owner 12-13 "16x larger" | needs art | not built |

## Art missing (nothing bought or generated)
- A larger world than 1600x900 for the late village.
- Level 2 and 3 buildings drawn as upgrades of level 1; building pixels matched to the landscape.
- Fishery, ropewalk, kiln, tavern, apiary, guild hall: the doors and buildings shown reuse the 2026-12-13 sprites.

## Code
`bramblewood-village.js` (its own load group, so about 2 KB leaves the app script again), `villageStage()` in arena_app.js, `.vl*` CSS, art/village/ (scene + buildings layer cut from the two review pictures).

The UI catalogue (ui-catalogue-2026-12-25.md) leans to board D3 Village 3 (islands). Not built: its islands and bridges have no art in the repo.
