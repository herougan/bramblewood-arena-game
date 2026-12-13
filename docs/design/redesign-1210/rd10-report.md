# RD10 (2026-12-11): RD9's six cards past cap 1, fixed through skill prices; RD9's test exemption taken back

Branch `redesign-1210` (preview, not main). RD9 raised six cards past budget cap 1. It put them on `refit.ownerCards` (which is for the owner's own cards) and gave them an exemption in tests/budget2 and tests/card-pass. RD9's reading was that the skills' prices sit above what testing credits. RD10 measured those skills, applied the measured prices (owner 2026-12-06 11:43), and fitted every card that still broke a cap back under it.

## 1. Measures and prices
`tools/pipeline/run.sh measure --only-file tools/rd10/measure-keys.json` (global context, both brambles 15, game fingerprint 109730ff44b0), plus `--map 21` for Mountain Climber. Results: `docs/balance/pipeline/measures.json`. Each price is the price tool's own fit over the merged measures (`run.sh price --dry` plan). Only these skills were written (`tools/rd10/prices_2026_12_11.js`): a full price step would also rewrite about 120 entries that later packages priced by other measures.

| Skill | Measured (canon points, 95%) | Price old -> new |
|---|---|---|
| Overwhelm | 0.41 [0.22, 0.84], 400 fights | 0.33 -> 0.41 |
| Stun on Hit 1 | 2.51 [1.88, 2.74], 1,500 | 2.22 -> 2.51 (flat in N, as BAL32 set) |
| Pierce 3 | 0.31 [0.10, 1.11], 200 (+ stored N 1, 2) | 0.23 x N^0.362 -> 0.13 x N^0.758 |
| Pounce 1 / 3 / 4 / 5 | 1.65 / 4.87 / 6.53 / 8.17 (2,000 / 200 / 200 / 200) | 1.66 x N^0.833 -> 1.55 x N^0.93; the canon point Pounce 2 = 2.96 is kept |
| Siege 1 / 2 | 0.81 [0.39, 1.51] / 2.07 [1.57, 2.66] | 1.07 -> 0.99 (half scale) |
| Progeny (Anadromous Fry) | 2.76 [1.89, 3.29], 200 (+ 5 stored spawns) | onDeathSpawn 5.07 -> 4.69 |
| Mountain Climber | 0.26 [0.02, 0.64] global; -0.26 [-1.22, 0.44] on Map 21 (Frigid) | 4 -> 0.26 |
| Loyal [1,2] | 0 | 0 (unchanged) |
| Tide | 0.22 [-0.05, 0.60] | 0.5 kept: the owner's price (ENG25-8 c), inside the interval |
| Swift (Speed) | 5.34 [4.21, 6.86]; its x1.23 charges 4.20 | not moved: it is under-priced, and the multiplier is a budget constant (an owner call) |

- **Mountain Climber.** The price tool never lowers a skill that needs terrain on a low global reading (its CONDITIONAL rule). SKILL2-4 asks for a home-map measure instead. On its carriers' home map, where its terrain is in play, it reads no higher, so the global reading is applied. Maps 25, 26 and 32 were not measured.
- **The real cause.** RD9's diagnosis held for Mountain Climber, Siege and Progeny. It did not hold for Overwhelm or Stun on Hit: both measure above their prices, and Pounce 3+ does too.

## 2. The six cards (budget at Levels 1-10, card power 100 games, basic)
| Card | RD9 | RD10 | Use of N L1 / L3 / L10 | Power (band) |
|---|---|---|---|---|
| Fumarole Ibex | 3/13 | 3/13, kept | 93 / 90 / 96% | 65 (rare 52-75) ok |
| Conger Eel | 2/7 | 2/7, kept (Level 7 99%) | 96 / 89 / 91% | 53 (unc. 45-68) ok |
| Kamchatka Bear | 5/16 | 5/15 (Level 10 6/19) | 100 / 96 / 97% | 61.7 (v. rare 56-80) ok |
| Swift Fox (out of play) | 2/6 | 2/5; the Level 7 Attack step becomes Health (Level 10 2/9) | 94 / 95 / 93% | 44 (common 35-60) ok |
| Mantis Shrimp | 5/13 | 4/13 (Level 10 4/17) | 96 / 98 / 92% | 44.7 (rare 52-75) **weak** |
| Roosevelt Elk | 5/12 | 4/11 with its pre-RD9 level table (Level 10 5/13) | 89 / 97 / 99% | 36.2 (unc. 45-68) **weak** |

- **Elk.** 5/12 is over cap 1 on its stats alone (3A + H = 27 against N 26.3), so no price can fit it. Inspiring 1 at Level 3 limits the base to 23 points. Variants tried: 4/11 36.2, 5/8 34, 6/5 27.7. Moving Inspiring 1 to Level 5 would allow 4/13 or 5/10; that is a design call, not made here.
- **Shrimp.** 4/13 and 5/10 both read 44.7. 5/10 would turn its balanced body into a hitter (the refit rule's theme clash). 6/7 read 40.4.
- None of the six is on `refit.ownerCards` any more. tests/budget2 and tests/card-pass are back to 9f10957d0 (FOLD9B as it was), and both pass.

## 3. Other cards the prices moved
- The pipeline fit check (`run.sh refit --dry`, `docs/balance/pipeline/refit-2026-12-11-0343.json`) pushed out 0 cards and flagged 0.
- Across all levels (127 carriers), four in-play cards went 0.03-0.13 past N(L) at one later level, which would break tests/lvl10 check 2. Each step moved as the LVL10 rule moves a step that breaks a cap; Level 1 is unchanged for all four, and card power is unchanged:
  - Electric Catfish: Attack step from Level 7 to 8.
  - Tallgrass Serval: Attack step from Level 8 to 9.
  - Acacia Giraffe: Health step from Level 2 to 6.
  - Gloomcanopy Harpy: Level 10 Health step dropped (Level 10 6/20 -> 6/19).
- Wallcreeper (out of play) now fits, so it comes off `docs/balance/post-balance-queue.json` (tests/card-pool requires a queued card to still be over).
- Owner cards: none moved.

## 4. Road, Maps 0-20 (151 fights)
- **Measured:** the maps whose fights hold a changed card: Map 10 (the Elk, 5 fights), Map 15 (the Shrimp, 15-5) and Map 17 (the Acacia Giraffe). 100 games, seeds 9100, tag `rd10`. Every other map keeps its rd9 / rd8 / rd7 row. The Eel, Ibex and Bear are not in a road fight on Maps 0-20 with changed stats.
- **Result:** 115 / 132 / 3 -> **115 / 132 / 3** in band / within 10 / beyond 20 (`node tools/road50/status.js rd7 rd8 rd9 rd10 --maxmap=20`). Moves: 10-5 66 -> 71 (target 70), 15-5 32 -> 38 (target 40), 10-4 77 -> 70 (target 75). All stayed green, so no deck change was needed.
- **Worst maps (unchanged):** Clovermead (2) +15, Smugglers' Grotto (3) -15, The Mycelium Deep (8) +14, Thistlewood (1) +12, The Old Bramble (11) +11.

## 5. Checks
- **Build:** build pair ok; unit themes regenerated.
- **Card matrix:** 0 failures. Golden accepted once: 188 diffs, each a duel, squad or match holding a changed card, or an egg that hatches into the Elk.
- **Package set** (`--only 'budget|card-pass|en5|level-curve|skill|price|worth|lvl10|skir1|pale-desert'`): 21 passed, 3 failed:
  - level-curve: the 3 known Shield / Health checks;
  - lvl10: the known checks 1 and 5; check 2 passes;
  - skill2-2026-10-31: 117 checks fail (other skills' SKILL2-era prices and BPRO deck lists). On RD9's data, re-run in this session, it fails 118 checks, so it is not new.
- **Smoke:** passed.
- **Tests that name a changed card or skill** (30, plus card-pool, forge-curve, raid-rb and raid-br): only n221 fails (known). card-pool passes after the Wallcreeper queue fix.
