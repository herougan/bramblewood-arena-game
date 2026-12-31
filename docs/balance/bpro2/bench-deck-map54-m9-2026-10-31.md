# Focused decks: Map 54 The Basalt Steps (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m9 --pool anvilwhisker-otter,cinder-gecko,cinder-hornet,ember-centipede,firefly-swarm,golden-eagle-diver,grindstone-boar,honey-badger-fury,kamchatka-bear,land-iguana,lava-lizard,magma-salamander,obsidian-scorpion,peak-condor,pumice-beetle,quarry-troll,stoat-cutthroat --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:strike-first,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7748 games in 136 s.

- The list (17): Anvilwhisker Otter, Tokay Gecko, European Hornet, Giant Centipede, Firefly Swarm, Golden Eagle, Grindstone Boar, Honey Badger, Kamchatka Bear, Land Iguana, Lava Lizard, Marine Iguana, Obsidian Scorpion, Peak Condor, Pumice Beetle, Quarry Troll, Stoat.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 19-A-1 skirmish's deck; 19-A-2 skirmish's deck; 19-A-3 skirmish's deck; 19-A-4 skirmish's deck; 19-A-5 skirmish's deck; 19-A-6 skirmish's deck; 19-A-7 elite's deck; 19-A-8 elite's deck; 19-A-9 elite's deck; 19-A-10 miniboss's deck; reference starter deck under 19-A-1's field; reference deck (Map 54) under 19-A-2's field; expected player deck (expectedPlayerDeck) under 19-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (16 copies at 1+ Lumber, average 1.1); economy (6 resource makers); strike-first x6 | 68% (63%-72%) | 1.1 | 0: 4, 1: 10, 2: 6 | 4x European Hornet, 4x Giant Centipede, 4x Lava Lizard, 4x Pumice Beetle, 2x Anvilwhisker Otter, 2x Honey Badger | 10 |
| 2 | big | big (12 copies at 1+ Lumber, average 0.6); poison x7; strike-first x7 | 68% (63%-72%) | 0.6 | 0: 8, 1: 12 | 4x Tokay Gecko, 4x Giant Centipede, 4x Grindstone Boar, 3x Lava Lizard, 3x Obsidian Scorpion, 2x Quarry Troll | 9 |
| 3 | open | big (16 copies at 1+ Lumber, average 0.8); ranged x6; strike-first x6 | 67% (62%-71%) | 0.8 | 0: 4, 1: 16 | 4x Giant Centipede, 4x Firefly Swarm, 4x Grindstone Boar, 4x Lava Lizard, 2x Honey Badger, 2x Marine Iguana | 0 |
| 4 | family:strike-first | big (17 copies at 1+ Lumber, average 0.8); economy (4 resource makers); strike-first x10 | 34% (30%-38%) | 0.85 | 0: 3, 1: 17 | 4x Lava Lizard, 4x Pumice Beetle, 3x Tokay Gecko, 3x Golden Eagle, 3x Grindstone Boar, 3x Stoat | 13 |

## Per opponent

| Deck | fight:19-A-1 | fight:19-A-2 | fight:19-A-3 | fight:19-A-4 | fight:19-A-5 | fight:19-A-6 | fight:19-A-7 | fight:19-A-8 | fight:19-A-9 | fight:19-A-10 | ref:starter | ref:road54 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 88% | 50% | 54% | 92% | 29% | 54% | 96% | 58% | 63% | 58% | 100% | 63% | 75% |
| 2 big | 96% | 50% | 50% | 88% | 17% | 29% | 100% | 63% | 88% | 50% | 100% | 88% | 63% |
| 3 open | 96% | 46% | 42% | 96% | 42% | 38% | 96% | 54% | 63% | 67% | 100% | 58% | 71% |
| 4 family:strike-first | 83% | 4% | 33% | 54% | 8% | 4% | 54% | 33% | 13% | 0% | 100% | 4% | 54% |
