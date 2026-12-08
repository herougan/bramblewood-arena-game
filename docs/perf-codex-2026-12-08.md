# PERFCODEX (2026-12-08): opening the Codex

Owner 12-08 23:16: "Opening the Codex lags." Probe: `node tools/perf/perfcodex.js [--page <dir>] [--n 5] [--rates 1,4] [--vps 390x844,1366x768] [--profile --callers --incl --phase warm]`
(fresh page per sample; cold = first open after load, warm = Home then Codex; every card owned; tiles / images counted in `#view-codex`).

## Causes found (CPU profile, cold, 1366 px)
- The card face (`cardTileHTML`) dropped `opts.lazyArt`: every sleeve's painting was `decoding="sync" loading="eager"` although the Codex / Nest asked for lazy async art (the 2026-10-17 intent).
- `ui18SeenSkillKeys` (called per tile through `ui18LateSkillFlags`) built the whole skill book's text (`skillBookEntriesNow`, keywordize) on the first open just to learn skill keys; each call also recomputed the signature (parses saved map progress, about 9 ms a call on a phone).
- `skillBookSeen` tried every skill on every card (about 150 x cards) even after the skill was met.
- `txTypeGroups` called `taxIsA` for each type name x card pair; each call rebuilt the type-set memo key (strings).
- The card defs were rebuilt 8 times during one open (the 0 ms expiry, about 17 ms each) as each idle slice asked again.
- Not changed (needs a look next): a forced layout in `albumDraw` (sleeve aspect ratio), GSAP's page-swap reading computed style of the new view, `findOpen` / `visible` (getClientRects) from another module; 283 emoji `<img>` (9 per sleeve) are already atlas pictures. Tiles on open: 16 (390 px) / 32 (1366 px), as before (the album draws only its spread).

## Numbers (the box was at load 8-12 from other jobs, so wall time is 2-5x off; A/B pairs were run back to back, main-thread CPU = CDP ThreadTime)
| | before | after |
|---|---|---|
| 390, 1x cold: first frame / script / long tasks | 3513 ms / 684 / 3788 (10) | 533 ms / 288 / 462 (4) |
| 390, 1x warm | 1779 / 455 / 2046 (9) | 322 / 53 / 138 (1) |
| 390, 4x cold | 2450 / 797 / 3485 (14) | 2160 / 792 / 3355 (10) |
| 390, 4x warm | 1293 / 335 / 1860 (9) | 1164 / 302 / 1446 (11) |
| 1366, 1x cold: main-thread CPU (2 pairs) | 960, 956 ms | 707, 719 ms |
| 1366, 1x warm: main-thread CPU | 445, 490 | 339, 359 |
The 4x rows were taken under heavier load and moved little; script time at 4x did not drop in the 390 pair, so re-measure on a quiet box. Quiet-box 390 1x medians of 5 (before the art fix only): cold 783 ms first frame, warm 397.

## PERFCODEX2 (2026-12-09): the cold open on a 4x phone
Profile (390, 4x, cold, quiet box) before: script ~820 ms, of which `skillBookSeen` ~300 (ui18LateSkillFlags per tile), a forced layout in `albumDraw` (sleeve aspect, ~200-280), the story dialogue's `gsap.from` (`_parseTransform` reads the computed style: it is where the dirty style of the whole new view is paid, not an extra cost; not a page-swap animation), `wireCodexKindRow` offsetLeft (~45), `albumLayout` clientWidth (~55, left), card defs rebuilt by a toast / sign-in reminder.
Tried and dropped: lazy options for the type / animal selects (-300 nodes: no measurable change in style or layout, A/B x2); style selector cost is about 7% of style (SelectorStats; the worst are `:is(#myDeckList, ... #codexGrid ...)` and the input `:where(...:not())` chain, about 10 ms each at 4x), so the cost is per element, not selectors.
Changed: `skillBookSeen` (shared default getter, key test), the sleeve-AR read after the frame unless a slot waits, kind row skips the layout read for the first chip. The probe clears the packs `OWN` grants (their reveal opened over the Codex about 1.5 s in, ~280 ms at 4x): `--keep-packs` restores it; `--pre <js>` runs a script before the open.
Numbers, medians of 5, main-thread CPU (ThreadTime) with script / style / layout; the box ran at load 5-6 from other jobs, so wall time (first frame) is not comparable (2-3x off):
| | before | after |
|---|---|---|
| 390, 1x cold | 530 (434 / 454 / 182) | 474 (431 / 501 / 182) |
| 390, 1x warm | 362 | 323 |
| 390, 4x cold | 2221 (script 1961 / 1809 / 1041) | 2159 (1478 / 1847 / 747) |
| 390, 4x warm | 1074 | 878 |
| 1366, 1x cold | 553 | 485 |
| 1366, 1x warm | 289 | 229 |
| 1366, 4x cold | 2657 (1906 / 3672 / 1597) | 3006 (2509 / 3954 / 1584): noise, load 5-6; not an improvement here |
| 1366, 4x warm | 1341 | 1187 |
Next suspect: style of the 1000 nodes (about 1/3 of the cold CPU) and paint; a sleeve's mask / frame layers.
