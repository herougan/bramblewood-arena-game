# RD8 (2026-12-10): a Web carrier on Map 18, and the road fights still 10+ off

Branch `redesign-1210` (preview, not main). Two parts: the Bolas Spider joins The Canopy (Map 18) as its Web carrier (SKDIST3 row 18 "Pack, Sturdy, Web", RD2's open item), and enemy-deck levers on the 7 road fights RD7 left 10+ off.

## Part 1: Bolas Spider on The Canopy (Map 18)
- **List:** `canonical/map-pools.json` my (Map 18) + bolas-spider, dated note "2026-12-10 RD8 my (Map 18) cards: + bolas-spider ..." (tests/list1 and skir1 read it). It was a Pack 5 extra on no list; it is now a Pack 3 card, obtain map 32 -> 13 (`canonical/card-obtain-maps.json` regenerated). The Pack 5 extras entry stays; a map list wins over it. Not in any enemy deck, so no road fight changed.
- **Card:** it already carried Bola 2 (ENG15, owner "Bola Spider OK"), not "no skills". Bola stays its core skill; Web 1 is learnt at Level 2. Web is a 'half' price row with no measured higher numbers, so it stays at 1 (SHAPE1).
  - Level 1: 2/8, Bola 2 (was 3/9). Level 10: 3/10, Bola 3, Web 1 (was 4/13, Bola 3).
  - Levels: L2 Web 1, L4 +1 Health, L6 +1 Attack, L7 Bola 3, L8 +1 Health (`tools/budget3/fit_2026_12_03.js --fill`, `docs/balance/buff1/fill-rd8-2026-12-03.json`).
  - Budget (cap 1 at Map 13): L1 93%, L3 90%, L10 93%; every level 88-99% and inside both caps (the old 3/9 read 109-110% at Map 13). Shape 1 : 4.0 at L1, 1 : 3.3 at L10.
- **Card power** (`tools/card_balance.js 400 --v3 --only=bolas-spider --basic-only`, Level 1, uncommon band 45-68%): 3/9 at Map 32 **89.3% (strong)** -> 2/8 at Map 13 **61.8% (in band)**. `docs/balance/rd8/card-power-bolas-spider-2026-12-10.json`.
- **Premieres** (`tools/skdist2_premieres.py`): Bola now premieres on Map 18 (its SKDIST3 special). Web still premieres on Map 8 through the Fungus Gnat, so Web is not New! on 18 until the Gnat moves (RD1 / RD0-2).
- **Biology:** an adult bolas spider spins no capture web. It swings one sticky line (the bola) and lures moths with a scent. Bola is its true skill. Web as "the sticky line binds the prey" (no dodge, no flight) is a fair stretch, but an orb-weaver would be the truer Web carrier (the Gallery Orb-weaver sits on Map 19's list). Its type is still Cave (from ENG15), so unit-themes reads its biome as caves.
- NAME1: it is the first bolas spider on the road, so the table gains a "kept-real" row (`docs/design/name1-2026-12-06.json`). Name and flavour are already in all 12 packs, and the Web line is generated. No new text.

## Part 2: road fights (enemy decks only)
Rules as RD7: swaps from each fight's own list, plus a smaller side deck (BALREL1, SIDE2-2 e). Leaders, showcase and first-clear cards kept. No card, Shield, Health or Enemy level change. tests/skir1 (K14, copy caps, map reuse, the map's mix, two-card families, boon), skspread1 and the theme check kept (thematic 6 of 596, the same failures as before). Each trial ran 120 games on seeds 9100 and 5100 against a fresh baseline (`skirmish-pass-rd8-b9100` / `-b5100`; trials `rd8-t1..t9`). A trial was kept only if both seeds moved toward the band. Final decks: `docs/balance/rd8-fixes-final.jsonl`.

### Moved (120 games, 9100 / 5100; target)
- **19-6 Komodo Wallow** 75 / 77.5 -> 61.7 / 56.7 (60): Komodo Warlord -1, Sand Cat +1. The cost-3 Komodo was the slow card. Adding Komodos made it easier (90.8 / 93.3).
- **5-7 The Gannet Queen** 29.2 / 27.5 -> 39.2 / 36.7 (40): Hawk Arrowkeeper -3, Cormorant -1, Grey Seal Bull x4 (the Arrow cards were its edge).
- **8-1 Spore Drift** 80 / 85 -> 90 / 85.8 (90): Leopard Slug x2 -> Baby Horned Capybara.
- **3-3 Hermit Row** 77.5 / 80.8 -> 76.7 / 70.8 (70): Open-ocean Hermit Crab -3 (the showcase copy kept), Oystercatcher +2, Sea Turtle Elder +1.
- **6-6 Behemoth Bog** 90 / 90 -> 85.8 / 81.7 (60): Bog Leech x4 -> Crocodile Ambusher, Raft Spider -> Mudpuppy. Still beyond 20.
- **3-A-3 The Glowing Pool** 52.5 / 60.8 -> 60.8 / 67.5 (75): side deck 13 -> 11 (Gull Thief -1, Hermit Crab -1).

### Not moved
- **8-A-2 Glowcap Grotto (87, target 70):** Rot-swollen Carcass x2 / x3, Puffball x2, Fungus Gnat x5 (15 cards), Hawthorn Shieldbug x2 and Earthworm x2 all read flat or easier on one seed or both. The cheap Nocturnal cards carry the deck, and each is at its copy cap. Plague Gnat x2 is the only spare slot, and the boon keeps its themed cards.
- Tried and put back: 3-3 Robin -> Anvil Thrush (breaks Map 3's mix: 2 plain cards) and Purple Urchin -> Anvil Thrush (Robin + Thrush, a two-card family); 3-A-3 Limpet -> Driftwood Crab (Driftwood + Hermit, a two-card family; also harder); 5-7 size 16 (a main-map boss keeps its SKDESIGN1 size). 6-6: Swamp Alligator, Cypress Root Lurker, Bog Behemoth x4 and a cost-0 deck all read flat or easier.

## Road, Maps 0-20 (151 fights; the changed maps 3, 3-A, 5, 6, 8, 19 at 100 games on seeds 9100, tag `rd8`; the rest rd7)
- **111 in band / 128 within 10 / 4 beyond 20 -> 114 / 132 / 3** (`node tools/road50/status.js rd7 rd8`). Unchanged fights on those maps read the same as rd7 (0.0).
- Road rows: 3-3 81 -> 79, 5-7 29 -> 36, 6-6 89 -> 85, 8-1 78 -> 89, 19-6 72 -> 58, 3-A-3 50 -> 57; 8-A-2 87 (unchanged).
- Beyond 20: 2-4 +40, 3-A-4 -48.5, 6-6 +25. Worst maps: Clovermead (2) +16, Smugglers' Grotto (3) -15, The Mycelium Deep (8) +14, Thistlewood (1) +12, The Old Bramble (11) +10.

## Checks
- Build pair ok. `canonical/unit-themes.json` regenerated (fight counts); `animal_tags.py` left animal-tags.json unchanged (spider).
- `--only 'skir1|skspread1|list1|pale-desert|animal-tags|unit-themes|name1|en5|budget|card-matrix'`: 9 passed, 1 failed. card-matrix has 0 failures and 81 golden diffs: 80 Bolas Spider duels, plus match83, whose random deck holds a Bolas Spider. The golden is not updated (accepted at release).
- `level-curve|forge-curve|card-pass|raid-rb|raid-br|card-pool|skir2|side-maps|shields|winrate-panel|i18n-cards|integrity|packs3b|packs4a|pack1`: 14 passed, 1 failed, 2 skipped. level-curve fails 3 Shield / Health checks (13-8, 14-A-3, 34-7; lower Health) with the same lines on the pre-RD8 arena_app.js (re-run in this session).
- Smoke: 7 passed.
