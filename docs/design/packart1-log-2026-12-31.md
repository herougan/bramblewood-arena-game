# PACKART1 log (branch packart1 from batch-1023e)

- Base build kept in /home/claude/packart1-base; work files in /home/claude/packart1-work (shots.js, squint15.py).
- Base: first download 2.495 MB, index.html 0.373 MB (tools/perf/weight.js). Tear to first card 650 ms.
- Plan: art/packs/web/ holds what the game loads: `<id>.webp` (256x400, opener), `<id>-s.webp` (144x225, shelf; all 15 = 133 KB), `<id>-b.webp` (back), `plain*` for a pack with no picture, `foil.webp` (inside). Strip and open front are cut from the front by one shared tear line (clip-path), so they cost no file.
- The model is the Detail card's own turning engine (`mountDetailCard`) with a pack's faces, thickness by two edge planes.
- Name band: the opener's label only; one pack on a shelf keeps no band (owner P24-4, PL1), its paper tape names it.
