# WORLDMAP1 log (2026-12-16)
- Found: world map = renderConquestWorld (arena_app.js); popup = .world-card with .wc-mini dots plot; side nav = .world-edge chips (conquestKeyNav block, ~line 31614).
- Changed: removed plot (+CSS); added .wd-num on nodes, .wc-num in cards, .world-band tier labels, tier-2 trail path (--wait token); 20->21 gap = 3 rows with wandering path (maps from 21 shift down by GAP); edge chips show numbers (.we-n) and a centre .world-edge-here pill (Map N + region). Texts ui.wm1-* in 12 packs (tools/i18n_2026-12-16_wm1.json). Built index.html.
- Shots viewed: wm-world-390/1366 (ok), wm-nav (showed Map 0 - tutorial gate forced mtut; test sets TUTORIAL2_KEY).
- Test tests/worldmap1-2026-12-16.js added to run-all.sh; first runs failed only on nav (tutorial gate), fixed; rerun in progress (/tmp/wm.out, waits on the ui lock, slow).
- TODO: confirm test green, smoke, nav shots at map 21, CHANGELOG, commit by path, push worldmap1, report.
- Test green (20 checks), smoke 4 passed / 3 cached. Nav shots blocked by disk guard (2.7 GB free); nav verified by DOM test only. Done; pushed.
- Review fixes (world-hidden pill, tier-1 band, left list number + 21+ divider, pinned tokens, mapsk-map reuse, tier 3 after 40) coded + built; shots/tests re-running (/tmp/wmshots.sh). Restart-safe: rerun it, then node tests/run.js --only 'worldmap1|nv-|uifx2|nav1|mobile-nav'.
- Tier-1 band moved into the heading (overlapped Map 0 card). worldmap1+nv+uifx2+nav1+mobile-nav+i18n-ui 6/6 passed; smoke 3 passed 4 cached. Shots in docs/screens/worldmap1. Done.
