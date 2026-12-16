# PERFLAB1 log (2026-12-16)
Objectives B0 B1 B2 B3 B5. Branch perflab1 (from batch-1023e). Measures run on GitHub (workflow perf-lab.yml), local = smoke only.
- [start] read brief, found tools/perf/{startup3,perfcodex,played_turn3}.js to copy setup from.
- lab.js, perf-lab.yml, tests/perflab1 written + pushed; local desktop smoke runs all 15 steps (local numbers inflated: busy box). CI run 49707093628 = baseline.
- resumed after restart; run 49707719538 (annotations version) still in progress, waiting (do not restart)
- BASELINE (GitHub run 49707719538, 5 runs, p75; runner has no GPU: WebGL is SwiftShader so absolutes are pessimistic, compare before/after only). Result JSON can't be downloaded; read via check-run annotations (gh api .../check-runs/<job>/annotations).
  phone (390, 4x, Fast4G): LCP 1068 (ok) | Home interactive 8251 | TBT 3969 | cold CLS 0.041 (ok). Taps INP p75 / handler p75: open-play 2992/924, open-world 896/8, open-map 1528/563, select-node 2352/980, start-fight 3648/1754 (CLS .37), play-card 1112/569 (CLS .57), pass 432/9 (CLS .38), pitch 656/289 (CLS .32), quit 792/553, open-deck 1696/298, return-home 208/97, open-codex 2976/807, open-shop 2016/384, pack feedback 2249 / first card 5601 / all 9241.
  desktop: LCP 308 | cold CLS 0.1061 (miss) | Home interactive 3546 | taps INP 800-4200.
  Misses: 36/52 phone, 34/52 desktop. Worst: handler-bound open-play/select-node/start-fight/codex, in-fight CLS, Home interactive, pack first feedback.
- FIX1 (B5): coach tip measured docked -> flipped uxe-dock every 250 ms (CLS .054/flip); spotlight left/top/width/height transition removed. Local cls.js (phone, desktop SW GL): start-fight .09->.051, play .57->.096 (CI baseline), pass .37->0.
- FIX2 (B2): select-node click handler (EventDispatch click, local 1x, 7 runs): median 242 -> 148 ms (prefetchFightTicket's first sha256 of card data now 80 ms after the tap).
- FIX3 attempts: graveyard-aware dock width made it worse (reverted). Pre-existing: docked coach tip overlaps the Graveyard (tap hits Got it); lab dismisses tips before hand taps. After-run 49713718095: CLS pass .37->.011, play-card .57->.19 p75, start-fight .37->.25; CI timings noisy (+-2x run to run).
- FIX3 (B2): skillMetNow memo reused within one synchronous render (microtask flag): skillBookSeen runs during Quit-to-Home 8 -> 1 (A/B in one build, local box overloaded: 4740 -> 355 ms in that call). Same call hit every map-screen render (Play, map, quit, return).
