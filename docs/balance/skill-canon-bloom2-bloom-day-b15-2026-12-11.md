# Skill canon measure (global-b15, 2026-12-11)

`tools/skill_canon_2026_10_31.js 1.1.0 (2026-10-31, SKILL2)`; game fingerprint `4d9803cc3b76`; 400 paired fights a variant, slot of 6 copies, Level 1; carriers hollow-oath-keeper, riverwing-envoy, rivergate-recruit, antler-skirmisher.

- One canon point = 0.0239 [0.0205, 0.0272] win rate (fraction; the median of the anchors' gain / price; least squares 0.0237 [0.0209, 0.0266], R² 0.9683); one budget point of stats (3A + H) = 0.0253 [0.0181, 0.032]; κ = 1.057 [0.7703, 1.3314]; +1 Attack = 2.24 [1.625, 3.6129] Health measured.
- Placebo `{"skill2Placebo":true}` (a key the engine does not know; the CPU's cardValue counts keys): gain -0.1 win-rate points, -0.0494 [-0.8, 0.4221] stat points; every gain here is less it, once a key the variant adds.
- **Test** `{"bloomCopy":{"when":["day"]}}`: worth **6.6944 [5.7119, 8.0117]** canon points by the median rate, 6.0798 [5.3524, 7.0106] by the ruler (6.3333 [4.9216, 8.7931] by the stat yardstick); price on its carriers 28.13; over-priced; between onReadyGold 1 (6.65) and -.

| Anchor | Canon price | Gain (win rate) | Worth from the other anchors (95%) | | Worth by the stat yardstick, 3A + H (95%) |
|---|---|---|---|---|---|
| armor 1 | 2.33 | 5.7 | 2.3981 [1.9146, 2.8542] |  | 2.2469 [1.6854, 3.0261] |
| armor 2 | 3.7 | 11.8 | 4.9544 [4.4374, 5.6124] | outside | 4.642 [3.6636, 6.3248] |
| bleed 1 | 2.89 | 5.3 | 2.1713 [1.7154, 2.5737] | outside | 2.0741 [1.5829, 2.7961] |
| bleed 2 | 4.87 | 11.4 | 4.7304 [4.2292, 5.4144] |  | 4.5185 [3.6042, 6.1695] |
| fork | 4.95 | 10.0 | 4.1359 [3.4937, 4.8347] | outside | 3.9506 [2.988, 5.7091] |
| inspiring 1 | 3.96 | 7.3 | 3.0244 [2.4869, 3.61] | outside | 2.8889 [2.0995, 4.0672] |
| onReadyGold 1 | 6.65 | 17.9 | 7.5369 [6.6625, 8.7408] | outside | 7.0617 [5.6041, 9.8462] |
| poison 1 | 2.72 | 4.9 | 2.0421 [1.6556, 2.3856] | outside | 1.9506 [1.4792, 2.6875] |
| poison 2 | 4.75 | 11.4 | 4.7499 [4.2121, 5.4761] |  | 4.4938 [3.5595, 6.1157] |
| pounce 2 | 2.95 | 6.9 | 2.8434 [2.2377, 3.5546] |  | 2.716 [2, 3.7876] |
| quick | 2.23 | 6.2 | 2.6089 [2.064, 3.2242] |  | 2.4444 [1.7143, 3.513] |
| rage | 3.01 | 7.9 | 3.3205 [2.8696, 3.9294] |  | 3.1111 [2.3965, 4.4068] |
| regen 2 | 2.9 | 9.7 | 4.0715 [3.6249, 4.7299] | outside | 3.8148 [3.0391, 5.3675] |
| shell 2 | 0.57 | 1.8 | 0.7379 [0.4431, 1.0233] |  | 0.6914 [0.3801, 1.0598] |
| sweep 2 | 5.08 | 9.6 | 3.9549 [3.3328, 4.5746] | outside | 3.7778 [2.8458, 5.3097] |
