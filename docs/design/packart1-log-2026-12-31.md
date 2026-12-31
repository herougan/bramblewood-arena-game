# PACKART1 log (branch packart1 from batch-1023e)

- Base build kept in /home/claude/packart1-base; work files in /home/claude/packart1-work (shots.js, squint15.py).
- Base: first download 2.495 MB, index.html 0.373 MB (tools/perf/weight.js). Tear to first card 650 ms.
- Plan: art/packs/web/ holds what the game loads: `<id>.webp` (256x400, opener), `<id>-s.webp` (144x225, shelf; all 15 = 133 KB), `<id>-b.webp` (back), `plain*` for a pack with no picture, `foil.webp` (inside). Strip and open front are cut from the front by one shared tear line (clip-path), so they cost no file.
- The model is the Detail card's own turning engine (`mountDetailCard`) with a pack's faces, thickness by two edge planes.
- Name band: the opener's label only; one pack on a shelf keeps no band (owner P24-4, PL1), its paper tape names it.
- 17:40: `platform1` said no: itch.io takes 1000 files, 49 more made 1013. Now 27: one grey back the page tints, no shelf size for the seven faction packs.
- Found by the package's test: the Mystery Booster's first-draw odds (75 / 25) are not its five cards' (72 / 28), since no card comes twice; the back shows the second (`packDrawOdds`).
- Found on the film: the edge planes made the browser's 3D sorter cut everything that left the pack (strip, cards, light); they go once it tears.
- 4x slower processor, 390 px, 12 packs each, median: longest task as the pack arrives 160 -> 143 ms, in the tear 338 -> 288; tear to first card 1156 -> 1019 ms (650 of them planned); after 11 s three loops still ran, now none.
- Waiting: smoke and the browser tests that name packs.
