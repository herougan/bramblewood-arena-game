# Focused decks: Map 54 The Basalt Steps (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m9 --pool anvilwhisker-otter,ashwing-ptarmigan,badger-berserker,battlement-heron,cave-centipede,cinder-gecko,cinder-hornet,eagle-owl-quartermaster,ember-centipede,ember-revenant,fire-salamander,firefly-swarm,glass-octopus,golden-eagle-diver,grave-grin-hyena,grindstone-boar,honey-badger-fury,horned-lizard,kamchatka-bear,land-iguana,lava-lizard,magma-salamander,obsidian-scorpion,peak-condor,pumice-beetle,quarry-troll,scree-goat,stoat-cutthroat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor anvilwhisker-otter,cinder-gecko,cinder-hornet,ember-centipede,firefly-swarm,golden-eagle-diver,grindstone-boar,honey-badger-fury,kamchatka-bear,land-iguana,lava-lizard,magma-salamander,obsidian-scorpion,peak-condor,pumice-beetle,quarry-troll,stoat-cutthroat --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13338 games in 159 s.

- The list (29): Anvilwhisker Otter, Rock Ptarmigan, Badger, Grey Heron, Cave Centipede, Tokay Gecko, European Hornet, Eagle-Owl, Giant Centipede, Cassowary, Fire Salamander, Firefly Swarm, Glass Octopus, Golden Eagle, Grave-Grin Hyena, Grindstone Boar, Honey Badger, Horned Lizard, Kamchatka Bear, Land Iguana, Lava Lizard, Marine Iguana, Obsidian Scorpion, Peak Condor, Pumice Beetle, Quarry Troll, Mountain Goat, Stoat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 19-A-1 skirmish's deck; 19-A-2 skirmish's deck; 19-A-3 skirmish's deck; 19-A-4 skirmish's deck; 19-A-5 skirmish's deck; 19-A-6 skirmish's deck; 19-A-7 elite's deck; 19-A-8 elite's deck; 19-A-9 elite's deck; 19-A-10 miniboss's deck; reference starter deck under 19-A-1's field; reference deck (Map 54) under 19-A-2's field; expected player deck (expectedPlayerDeck) under 19-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); poison x11; strike-first x8 | 93% (90%-95%) | 0.25 | 0: 15, 1: 5 | 4x Cave Centipede, 4x Tokay Gecko, 4x Giant Centipede, 3x Grave-Grin Hyena, 3x Obsidian Scorpion, 2x Eagle-Owl | 7 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.5); strike-first x10; poison x8 | 89% (86%-92%) | 0.5 | 0: 12, 1: 6, 2: 2 | 4x Cave Centipede, 4x Tokay Gecko, 4x Giant Centipede, 3x Badger, 3x Stoat, 2x Cassowary | 10 |
| 3 | open | big (10 copies at 1+ Lumber, average 0.5); poison x11; strike-first x10 | 88% (85%-92%) | 0.5 | 0: 10, 1: 10 | 4x Cave Centipede, 4x Giant Centipede, 4x Lava Lizard, 3x Grey Heron, 3x Obsidian Scorpion, 2x Tokay Gecko | 0 |
| 4 | economy | big (8 copies at 1+ Lumber, average 0.5); economy (6 resource makers); poison x10 | 83% (79%-87%) | 0.5 | 0: 12, 1: 6, 2: 2 | 4x Cave Centipede, 4x Giant Centipede, 4x Grave-Grin Hyena, 4x Pumice Beetle, 2x Anvilwhisker Otter, 2x Obsidian Scorpion | 10 |

## Per opponent

| Deck | fight:19-A-1 | fight:19-A-2 | fight:19-A-3 | fight:19-A-4 | fight:19-A-5 | fight:19-A-6 | fight:19-A-7 | fight:19-A-8 | fight:19-A-9 | fight:19-A-10 | ref:starter | ref:road54 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 100% | 79% | 92% | 96% | 92% | 100% | 79% | 100% | 92% | 100% | 100% | 79% |
| 2 big | 92% | 96% | 79% | 83% | 100% | 79% | 100% | 83% | 96% | 92% | 100% | 88% | 71% |
| 3 open | 96% | 96% | 75% | 92% | 96% | 83% | 100% | 79% | 88% | 75% | 100% | 92% | 79% |
| 4 economy | 88% | 96% | 79% | 88% | 88% | 67% | 100% | 67% | 83% | 75% | 100% | 88% | 67% |
