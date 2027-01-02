# Focused decks: Map 33 Kelp Forest (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mkf --pool cuttlefish-illusionist,glass-octopus,harbor-seal,kelpborn-otter,leopard-seal,megalodon-fossil,moray-ambusher,nautiloid,octopus-tactician,purple-sea-urchin,river-mink,sea-bass,selkie-wavebinder --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7200 games in 301 s.

- The list (13): Cuttlefish, Glass Octopus, Harbor Seal, Kelpborn Otter, Leopard Seal, Megalodon Tooth, Moray Eel, Nautiloid, Octopus, Purple Sea Urchin, Mink, Sea Bass, Selkie Wavebinder.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 70-1 skirmish's deck; 70-2 skirmish's deck; 70-3 skirmish's deck; 70-4 skirmish's deck; 70-5 elite's deck; 70-6 elite's deck; 70-7 miniboss's deck; reference starter deck under 70-1's field; reference deck (Map 33) under 70-2's field; expected player deck (expectedPlayerDeck) under 70-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (13 copies at 1+ Lumber, average 0.8); tide x14 | 65% (59%-71%) | 0.8 | 0: 7, 1: 10, 2: 3 | 4x Cuttlefish, 4x Purple Sea Urchin, 3x Kelpborn Otter, 3x Leopard Seal, 3x Nautiloid, 3x Octopus | 0 |
| 2 | big | big (15 copies at 1+ Lumber, average 0.8); tide x20 | 61% (55%-66%) | 0.75 | 0: 5, 1: 15 | 4x Cuttlefish, 4x Moray Eel, 4x Sea Bass, 3x Kelpborn Otter, 3x Selkie Wavebinder, 2x Purple Sea Urchin | 11 |
| 3 | family:tide | big (13 copies at 1+ Lumber, average 0.7); tide x16 | 57% (51%-62%) | 0.65 | 0: 7, 1: 13 | 4x Cuttlefish, 4x Megalodon Tooth, 4x Purple Sea Urchin, 3x Kelpborn Otter, 3x Selkie Wavebinder, 2x Moray Eel | 9 |
| 4 | family:evasion | big (14 copies at 1+ Lumber, average 0.7); tide x18; evasion x10 | 56% (51%-62%) | 0.7 | 0: 6, 1: 14 | 4x Harbor Seal, 4x Moray Eel, 4x Sea Bass, 3x Kelpborn Otter, 3x Purple Sea Urchin, 2x Leopard Seal | 12 |

## Per opponent

| Deck | fight:70-1 | fight:70-2 | fight:70-3 | fight:70-4 | fight:70-5 | fight:70-6 | fight:70-7 | ref:starter | ref:road33 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 71% | 67% | 75% | 42% | 67% | 58% | 88% | 79% | 29% | 75% |
| 2 big | 79% | 54% | 58% | 50% | 46% | 71% | 88% | 96% | 17% | 50% |
| 3 family:tide | 83% | 54% | 54% | 54% | 38% | 58% | 67% | 88% | 8% | 63% |
| 4 family:evasion | 79% | 42% | 42% | 42% | 42% | 46% | 83% | 100% | 17% | 71% |
