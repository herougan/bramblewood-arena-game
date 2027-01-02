# Focused decks: Map 23 The Tide Pools (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtp --pool beluga,cleaner-wrasse,giant-clam,limpet-clinger,moon-jelly,pincushion-urchin,rock-pool-starfish,sea-cucumber,sea-hare,shingle-urchin,tide-pool-crab,tidepool-trapper-crab --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7200 games in 537 s.

- The list (12): Beluga, Cleaner Wrasse, Giant Clam, Limpet, Moon Jelly, Pincushion Urchin, Common Starfish, Sea Cucumber, Sea Hare, Shingle Urchin, Tide Pool Crab, Tidepool Trapper Crab.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 62-1 skirmish's deck; 62-2 skirmish's deck; 62-3 skirmish's deck; 62-4 skirmish's deck; 62-5 elite's deck; 62-6 elite's deck; 62-7 miniboss's deck; reference starter deck under 62-1's field; reference deck (Map 23) under 62-2's field; expected player deck (expectedPlayerDeck) under 62-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1 Lumber, average 0.5); tide x18; armor x8 | 78% (73%-82%) | 0.45 | 0: 11, 1: 9 | 4x Giant Clam, 4x Limpet, 4x Moon Jelly, 3x Beluga, 3x Common Starfish, 2x Cleaner Wrasse | 9 |
| 2 | open | tide x15 | 74% (70%-79%) | 0.35 | 0: 13, 1: 7 | 4x Giant Clam, 4x Moon Jelly, 4x Pincushion Urchin, 4x Sea Hare, 3x Beluga, 1x Tidepool Trapper Crab | 0 |
| 3 | swarm | swarm (15 copies at 0 Lumber); tide x20; armor x12 | 73% (69%-78%) | 0.25 | 0: 15, 1: 5 | 4x Giant Clam, 4x Limpet, 4x Moon Jelly, 4x Tide Pool Crab, 3x Pincushion Urchin, 1x Beluga | 8 |
| 4 | family:tide | big (11 copies at 1 Lumber, average 0.6); tide x11; heal x8 | 63% (58%-69%) | 0.55 | 0: 9, 1: 11 | 4x Cleaner Wrasse, 4x Giant Clam, 4x Common Starfish, 4x Sea Hare, 3x Beluga, 1x Tidepool Trapper Crab | 8 |

## Per opponent

| Deck | fight:62-1 | fight:62-2 | fight:62-3 | fight:62-4 | fight:62-5 | fight:62-6 | fight:62-7 | ref:starter | ref:road23 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 92% | 63% | 83% | 79% | 100% | 71% | 92% | 100% | 29% | 67% |
| 2 open | 96% | 71% | 88% | 92% | 88% | 50% | 88% | 92% | 4% | 75% |
| 3 swarm | 100% | 75% | 88% | 67% | 96% | 54% | 92% | 96% | 4% | 63% |
| 4 family:tide | 92% | 54% | 58% | 67% | 92% | 46% | 63% | 88% | 21% | 54% |
