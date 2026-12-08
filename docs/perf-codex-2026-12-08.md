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
