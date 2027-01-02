# Focused decks: Map 33 Kelp Forest (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mkf --pool beetle-battering-ram,cuttlefish-illusionist,glass-octopus,great-barracuda,harbor-seal,kelpborn-otter,leopard-seal,lionfish,megalodon-fossil,moray-ambusher,nautiloid,octopus-tactician,parrotfish,prospector-mole,purple-sea-urchin,river-mink,sea-bass,selkie-wavebinder,squires-mount,stoat-cutthroat,swordfish-spearman,walrus-icebreaker,whale-shark,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,family:tide,family:evasion,open --anchor cuttlefish-illusionist,glass-octopus,harbor-seal,kelpborn-otter,leopard-seal,megalodon-fossil,moray-ambusher,nautiloid,octopus-tactician,purple-sea-urchin,river-mink,sea-bass,selkie-wavebinder --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7400 games in 277 s.

- The list (25): Beetle Battering-Ram, Cuttlefish, Glass Octopus, Barracuda, Harbor Seal, Kelpborn Otter, Leopard Seal, Lionfish, Megalodon Tooth, Moray Eel, Nautiloid, Octopus, Parrotfish, Prospector Mole, Purple Sea Urchin, Mink, Sea Bass, Selkie Wavebinder, Squire's Mount, Stoat, Swordfish, Walrus, Whale Shark, Wolf Spider, Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 70-1 skirmish's deck; 70-2 skirmish's deck; 70-3 skirmish's deck; 70-4 skirmish's deck; 70-5 elite's deck; 70-6 elite's deck; 70-7 miniboss's deck; reference starter deck under 70-1's field; reference deck (Map 33) under 70-2's field; expected player deck (expectedPlayerDeck) under 70-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (13 copies at 1+ Lumber, average 0.7); tide x20 | 76% (71%-81%) | 0.65 | 0: 7, 1: 13 | 4x Cuttlefish, 4x Parrotfish, 4x Sea Bass, 3x Barracuda, 3x Kelpborn Otter, 2x Lionfish | 13 |
| 2 | family:evasion | big (17 copies at 1+ Lumber, average 0.8); tide x17; evasion x10 | 73% (68%-78%) | 0.85 | 0: 3, 1: 17 | 4x Cuttlefish, 4x Harbor Seal, 3x Barracuda, 3x Kelpborn Otter, 3x Leopard Seal, 3x Sea Snake | 13 |
| 3 | family:tide | big (10 copies at 1+ Lumber, average 0.5); tide x17 | 67% (62%-72%) | 0.5 | 0: 10, 1: 10 | 4x Parrotfish, 4x Sea Bass, 3x Barracuda, 3x Kelpborn Otter, 3x Leopard Seal, 3x Purple Sea Urchin | 14 |
| 4 | open | big (13 copies at 1+ Lumber, average 0.8); tide x17 | 63% (57%-69%) | 0.8 | 0: 7, 1: 10, 2: 3 | 4x Cuttlefish, 4x Purple Sea Urchin, 3x Kelpborn Otter, 3x Nautiloid, 3x Octopus, 3x Selkie Wavebinder | 0 |

## Per opponent

| Deck | fight:70-1 | fight:70-2 | fight:70-3 | fight:70-4 | fight:70-5 | fight:70-6 | fight:70-7 | ref:starter | ref:road33 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 83% | 50% | 71% | 75% | 67% | 92% | 88% | 100% | 58% | 75% |
| 2 family:evasion | 88% | 54% | 71% | 79% | 71% | 92% | 92% | 92% | 46% | 46% |
| 3 family:tide | 75% | 54% | 71% | 29% | 58% | 88% | 96% | 92% | 38% | 71% |
| 4 open | 67% | 50% | 58% | 71% | 46% | 58% | 79% | 100% | 38% | 63% |
