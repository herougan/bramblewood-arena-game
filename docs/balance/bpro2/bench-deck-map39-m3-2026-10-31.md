# Focused decks: Map 39 Ashen Slopes (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m3 --pool anvilwhisker-otter,armadillo-guard,basalt-boar,caldera-snow-leopard,caustic-scorpion,chilli-parrot,cinder-hornet,deep-cave-troll,dynamite-packrat,ember-revenant,ember-wisp,geode-scorpion,grindstone-boar,land-iguana,lava-lizard,magma-titan,malachite-golem,marsh-gas-toad,obsidian-scorpion,pinecone-sapper,pumice-beetle,quillback-elder,quillguard,woodpecker-finch --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus stone/metal,economy,big,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6760 games in 80 s.

- The list (24): Anvilwhisker Otter, Nine-banded Armadillo, Wild Boar, Snow Leopard, Scorpion, Chilli Parrot, European Hornet, Cave Bear, Packrat, Cassowary, Ember Firefly, Geode Scorpion, Grindstone Boar, Land Iguana, Lava Lizard, Cape Buffalo, Glyptodon, Marsh Gas Toad, Obsidian Scorpion, Pangolin, Pumice Beetle, Quillback Elder, Porcupine, Woodpecker Finch.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 19-1 skirmish's deck; 19-2 skirmish's deck; 19-3 elite's deck; 19-4 elite's deck; 19-5 elite's deck; 19-6 miniboss's deck; m3-c1 skirmish's deck; reference starter deck under 19-1's field; reference deck (Map 39) under 19-2's field; expected player deck (expectedPlayerDeck) under 19-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | stone / metal (4 copies); siege x6 | 64% (59%-69%) | 0.65 | 0: 11, 1: 5, 2: 4 | 4x European Hornet, 4x Packrat, 4x Pangolin, 3x Ember Firefly, 3x Geode Scorpion, 2x Marsh Gas Toad | 0 |
| 2 | economy | economy (8 resource makers); spite x6 | 62% (56%-67%) | 0.65 | 0: 7, 1: 13 | 4x Pangolin, 4x Pumice Beetle, 4x Woodpecker Finch, 3x Ember Firefly, 3x Geode Scorpion, 2x Porcupine | 10 |
| 3 | big | big (8 copies at 2+ Lumber, average 1.1) | 54% (48%-59%) | 1.05 | 0: 7, 1: 5, 2: 8 | 4x European Hornet, 4x Land Iguana, 4x Pangolin, 3x Packrat, 3x Geode Scorpion, 2x Pumice Beetle | 6 |
| 4 | stone/metal | stone / metal (7 copies); spite x7 | 47% (41%-52%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Packrat, 4x Pangolin, 3x Ember Firefly, 3x Geode Scorpion, 3x Glyptodon, 3x Porcupine | 6 |

## Per opponent

| Deck | fight:19-1 | fight:19-2 | fight:19-3 | fight:19-4 | fight:19-5 | fight:19-6 | fight:m3-c1 | ref:starter | ref:road39 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 63% | 54% | 83% | 79% | 92% | 54% | 38% | 100% | 13% | 67% |
| 2 economy | 67% | 33% | 71% | 71% | 75% | 75% | 50% | 96% | 25% | 54% |
| 3 big | 58% | 54% | 79% | 54% | 67% | 75% | 25% | 75% | 17% | 33% |
| 4 stone/metal | 50% | 25% | 79% | 54% | 54% | 38% | 29% | 79% | 8% | 50% |
