# RD0 (2026-12-10): the redesign plan, Maps 0-40

Owner 12-10 00:23: "can you redesign, rebalance, reassign ALL the cards (and biomes if they need moving)?" Basis: SKDIST3 (12-09, under review) and your 12-08 design pass. Map numbers are your sheet's (game id beside them). Worklist: `worklist.tsv` (one row per card; built by `tools/rd0/worklist_2026_12_10.py` from `tools/rd0/facts_2026_12_10.js`, the game's own kind, lists, decks and budget band).

## Counts (501 rows: 477 cards + 24 new-needed)

| Band | keep | retune | retune (owner: flag) | redesign | move | move + redesign | new-needed | all |
|---|---|---|---|---|---|---|---|---|
| 0-10 | 110 | 2 | 16 | 20 | 2 | 0 | 2 | 152 |
| 11-20 | 79 | 1 | 1 | 21 | 2 | 0 | 9 | 113 |
| 21-30 | 85 | 8 | 1 | 20 | 13 | 3 | 5 | 135 |
| 31-40 | 65 | 1 | 0 | 10 | 11 | 6 | 8 | 101 |
| all | 339 | 12 | 18 | 71 | 28 | 9 | 24 | 501 |

- **redesign** = a skill learnt later than the card's map (SKDIST3), a retired skill (Corrode) or one with no 0-40 home. Target: drop it when 2+ learnt skills stay, else the first learnt skill of the same role. 24 cards also carry their map's premiere (no other card did).
- **retune** = skills fine, budget out of band. **owner: flag** = your card's skill premieres later: numbers only, never his skills. Move the card or move the premiere (RD0-2).
- **keep**: 37 of them need only SKDIST3-1's family rename (Snipe → Arrow {aim: open}, Fork → Cleave ...): an engine package, not card work.

## Biome moves
- **No main-map biome moves.** Your 12-08 sheet already matches the lists (BIOME2 / CARDMAP1 applied it); 17 of its names have no card yet (the "+" ones, new-needed).
- **The Fire Salamander stays on Map 8** (your sheet keeps it in the Morel Hollow): fire starts on 20, so its Arrow (Flaming) becomes Thorns {poison} (real fire salamanders are toxic). Fire elsewhere: Quillback Elder (37), Magma Salamander and Pumice Beetle (38), Firefly Swarm (34): all past 20.
- **The map order is the one structural move:** sheet 24 Rimefire (game 28), 28 Bamboo (35), 31-33 Caves / Waterfall / Jungle River (33-36), 37-40 the volcano (29-32), and five new maps (29 Caravan Market, 30 River Fort, 34-36 the jungle nights). Pools are keyed by map id, so the lists don't care; skill legality and the budget's Map term do. 28 move rows wait on it.

## Map pools changed in RD0 (only the sure ones)
Cards your sheet names by exact card name on an existing map, in band, with no test or deck holding them elsewhere: **Bramblewood Macaque** and **Wolfsbane Harrier** join Rimefire Springs' list (`m22`; both were on a special tier only). `canonical/map-pools.json`, `map-picks.json` (Yes). Held, each for its RD package: Myxozoan (7) and Salp (15) over band with no source; Purple Sea Urchin (3) carries Tide, an open "To remove tide" item on Map 3 (`tests/mapswap1`); Musk Ox Matriarch (22) kept off every list by PACKSET1 / LIST1 until Ring of Horns lands; Boreal Elk's pack source names Map 21, so RD3 moves source and list together; moves of cards in road decks wait for the deck swaps.

## Order of work
1. **RD1 Maps 0-10** (152 rows): the 16 owner flags first (they set what moves), then 20 redesigns, the Fire Salamander, the 2 new cards (Skylark optional, Roe Deer). The road measure of Maps 0-20 after it.
2. **RD2 Maps 11-20** (113): 21 redesigns (Expose 17-19 → 20, Intimidate pre-19, Daunt 12-15), 9 new-needed (Frigate Rock's four wait for that side map), Stun 15, Leech 16, Rage 20 carriers.
3. **RD3 Maps 21-30**: the map reorder first (decision), then 13 moves into Rimefire (24) / Caravan Market (29) / River Fort (30), 20 redesigns.
4. **RD4 Maps 31-40**: the jungle-night maps (34-36) get their lists (17 named cards wait there), 10 redesigns, Excavate / Masonry / Sentinel / Omega carriers.
Each package: the card-level-design skill per card (Level 10 first, skills early), `fit_2026_12_03.js --fill` for owner Level 1 / 10, then the checks below.

## Maps 41+ (names and merges only)
No redesign. Apply SKDIST3-1's merges as renames on their cards (Pickpocket → Plunder {gear}, Rend → Embrittle, Wound → Wither {1 round}, Dynamite → Immolation {fuse 3}, Lightning → Pounce {shock}, Bulwark → Spawn {Log Wall}, Puncture → Siege {every hit}, Lone Wolf → Formation {empty slots}, Coffee → Twin Strike); Corrode's last carriers (Black Dragon, Glass Octopus at Level 6) wait for CORRODE-RETIRE; Bounty's four stay (Delivery kind, 29).

## Open calls (for the owner)
- **RD0-1 Daunt:** SKDIST3 places no Daunt / Weaken. 5 cards on 12-15 carry it (Electric Ray, Flashlight Fish, Pistol Shrimp, Moon Jelly (yours), Cuttlefish). Proposal: it rides with Intimidate from 19; the 4 others drop it.
- **RD0-2 your early cards:** 18 of your cards carry a skill SKDIST3 premieres later (e.g. Lamprey and Mosquito Leech on 7, Leech 16; Marsh-mallow Hare and Mudpuppy Cure on 6, Cure 15; Swamp Alligator and Booming Bittern Intimidate on 6-7, Intimidate 19; Corpse-flower Beetle, Rootworm, Moon Jelly On Perish poison, Poisonous 34). Keep them as early previews, or move the premieres.
- **RD0-3 the map order** (sheet vs game numbers 24 and 28-40) and building the five new maps.
- 14 skills on 0-40 cards have no home anywhere (Invisible, Throng, Sunshy, Ghost, Storm, Confuse, Plenty ...): swapped in the targets; say if one should premiere.

## Risks
- The targets are a rough pass by rule (premiere map, role substitutes, fewest-skills carriers). Some carriers read off-theme (e.g. Piranha Shoal + Mimic, Berserker Boar + Earthquake): the RD packages pick by name and art.
- Strict legality flags 18 of your cards: owner calls first, or RD1 churns.
- Removing a skill moves road fights: Maps 6-9 and 12-19 carry most redesigns.
- Move rows into new maps can't land until those maps exist; their cards stay where they are.

## Checks that prove it
- Road: `node tools/skirmish_pass.js measure 40 0 2 --tag=rd1-after --maxmap=20` (+ shard 1 2), fights in band vs today's.
- Card power: `node tools/card_balance.js` v3 rating inside the rarity band (RARPOW1-1).
- Budget: `node tools/budget3/fit_2026_12_03.js --dry` (every in-play card in band at Levels 1, 3, 10, owner cards flagged).
- Rules: `node tests/run.js --only 'card-pass|card-pool|budget|lvl|skdist'`, `python3 tools/skdist2_premieres.py` (premieres match SKDIST3), `node tests/card-matrix.js`.
