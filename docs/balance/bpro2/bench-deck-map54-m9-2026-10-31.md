# Focused decks: Map 54 The Basalt Steps (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m9 --pool anvilwhisker-otter,cinder-gecko,cinder-hornet,ember-centipede,firefly-swarm,golden-eagle-diver,grindstone-boar,honey-badger-fury,kamchatka-bear,land-iguana,lava-lizard,magma-salamander,obsidian-scorpion,peak-condor,pumice-beetle,quarry-troll,stoat-cutthroat --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:strike-first,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7982 games in 134 s.

- The list (17): Anvilwhisker Otter, Tokay Gecko, European Hornet, Giant Centipede, Firefly Swarm, Golden Eagle, Grindstone Boar, Honey Badger, Kamchatka Bear, Land Iguana, Lava Lizard, Marine Iguana, Obsidian Scorpion, Peak Condor, Pumice Beetle, Quarry Troll, Stoat.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 19-A-1 skirmish's deck; 19-A-2 skirmish's deck; 19-A-3 skirmish's deck; 19-A-4 skirmish's deck; 19-A-5 skirmish's deck; 19-A-6 skirmish's deck; 19-A-7 elite's deck; 19-A-8 elite's deck; 19-A-9 elite's deck; 19-A-10 miniboss's deck; reference starter deck under 19-A-1's field; reference deck (Map 54) under 19-A-2's field; expected player deck (expectedPlayerDeck) under 19-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:strike-first | big (12 copies at 1+ Lumber, average 0.6); strike-first x8; poison x7 | 79% (75%-83%) | 0.6 | 0: 8, 1: 12 | 4x Tokay Gecko, 4x Giant Centipede, 4x Grindstone Boar, 4x Lava Lizard, 3x Obsidian Scorpion, 1x Marine Iguana | 13 |
| 2 | economy | big (16 copies at 1+ Lumber, average 0.9); economy (6 resource makers); poison x7 | 78% (73%-82%) | 0.9 | 0: 4, 1: 14, 2: 2 | 4x Giant Centipede, 4x Grindstone Boar, 4x Pumice Beetle, 3x Lava Lizard, 3x Obsidian Scorpion, 2x Anvilwhisker Otter | 9 |
| 3 | open | big (16 copies at 1+ Lumber, average 0.8); economy (4 resource makers); poison x7; strike-first x6 | 74% (69%-78%) | 0.8 | 0: 4, 1: 16 | 4x Giant Centipede, 4x Pumice Beetle, 3x Golden Eagle, 3x Obsidian Scorpion, 3x Peak Condor, 3x Stoat | 0 |
| 4 | big | big (16 copies at 1+ Lumber, average 1.1) | 69% (64%-74%) | 1.15 | 0: 4, 1: 9, 2: 7 | 4x European Hornet, 4x Giant Centipede, 4x Grindstone Boar, 4x Lava Lizard, 3x Anvilwhisker Otter, 1x Obsidian Scorpion | 15 |

## Per opponent

| Deck | fight:19-A-1 | fight:19-A-2 | fight:19-A-3 | fight:19-A-4 | fight:19-A-5 | fight:19-A-6 | fight:19-A-7 | fight:19-A-8 | fight:19-A-9 | fight:19-A-10 | ref:starter | ref:road54 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:strike-first | 88% | 96% | 58% | 79% | 88% | 63% | 96% | 79% | 83% | 50% | 100% | 88% | 63% |
| 2 economy | 88% | 88% | 42% | 79% | 92% | 67% | 96% | 67% | 88% | 50% | 92% | 96% | 67% |
| 3 open | 71% | 88% | 29% | 67% | 92% | 63% | 100% | 46% | 92% | 63% | 96% | 88% | 67% |
| 4 big | 79% | 83% | 63% | 67% | 71% | 50% | 100% | 58% | 58% | 29% | 100% | 71% | 67% |
