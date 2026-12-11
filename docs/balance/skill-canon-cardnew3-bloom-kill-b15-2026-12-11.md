# Skill canon measure (global-b15, 2026-12-11)

`tools/skill_canon_2026_10_31.js 1.1.0 (2026-10-31, SKILL2)`; game fingerprint `61d36fee9062`; 400 paired fights a variant, slot of 6 copies, Level 1; carriers hollow-oath-keeper, riverwing-envoy, rivergate-recruit, antler-skirmisher.

- One canon point = 0.0239 [0.0203, 0.0278] win rate (fraction; the median of the anchors' gain / price; least squares 0.0239 [0.0212, 0.0271], R² 0.9697); one budget point of stats (3A + H) = 0.0263 [0.0197, 0.0327]; κ = 1.0962 [0.8313, 1.3521]; +1 Attack = 2.1698 [1.5556, 3.3667] Health measured.
- Placebo `{"skill2Placebo":true}` (a key the engine does not know; the CPU's cardValue counts keys): gain 0.0 win-rate points, 0 [-0.6525, 0.4944] stat points; every gain here is less it, once a key the variant adds.
- **Test** `{"bloomCopy":{"when":["kill"]}}`: worth **2.3098 [1.5123, 3.0635]** canon points by the median rate, 2.5088 [1.607, 3.1102] by the ruler (2.1071 [1.3034, 3.12] by the stat yardstick); price on its carriers 16.7325; over-priced; between quick (2.23) and armor 1 (2.33).

| Anchor | Canon price | Gain (win rate) | Worth from the other anchors (95%) | | Worth by the stat yardstick, 3A + H (95%) |
|---|---|---|---|---|---|
| armor 1 | 2.33 | 5.8 | 2.4114 [1.9067, 2.9131] |  | 2.1905 [1.6716, 2.9254] |
| armor 2 | 3.7 | 11.9 | 4.9801 [4.4246, 5.6851] | outside | 4.5238 [3.6142, 5.824] |
| bleed 1 | 2.89 | 5.4 | 2.2365 [1.81, 2.6389] | outside | 2.0714 [1.5721, 2.7651] |
| bleed 2 | 4.87 | 11.6 | 4.7557 [4.2496, 5.4743] |  | 4.4048 [3.5529, 5.8125] |
| fork | 4.95 | 10.3 | 4.2416 [3.5424, 4.9176] | outside | 3.9286 [2.9733, 5.5304] |
| inspiring 1 | 3.96 | 7.5 | 3.0848 [2.4964, 3.6502] | outside | 2.8571 [2.1576, 3.9195] |
| onReadyGold 1 | 6.65 | 17.9 | 7.5226 [6.681, 8.7781] | outside | 6.8333 [5.3407, 9.3333] |
| poison 1 | 2.72 | 5.0 | 2.0565 [1.6562, 2.456] | outside | 1.9048 [1.4091, 2.6377] |
| poison 2 | 4.75 | 11.4 | 4.6984 [4.0737, 5.4061] |  | 4.3333 [3.4136, 5.9063] |
| pounce 2 | 2.95 | 6.9 | 2.8277 [2.2494, 3.4772] |  | 2.619 [1.8864, 3.6291] |
| quick | 2.23 | 6.2 | 2.5949 [2.0305, 3.2631] |  | 2.3571 [1.6136, 3.3826] |
| rage | 3.01 | 8.0 | 3.355 [2.7979, 3.9768] |  | 3.0476 [2.2933, 4.0945] |
| regen 2 | 2.9 | 9.7 | 4.0758 [3.5764, 4.6386] | outside | 3.7024 [2.9429, 4.7407] |
| shell 2 | 0.57 | 1.9 | 0.8125 [0.5103, 1.1642] |  | 0.7381 [0.4444, 1.1275] |
| sweep 2 | 5.08 | 9.6 | 3.9588 [3.2913, 4.5824] | outside | 3.6667 [2.8308, 5.0685] |
