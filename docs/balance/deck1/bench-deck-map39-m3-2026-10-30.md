# Focused decks: Map 39 Ashen Slopes (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m3 --pool anvilwhisker-otter,armadillo-guard,ashwing-ptarmigan,basalt-boar,beetle-battering-ram,caldera-snow-leopard,caustic-scorpion,chilli-parrot,cinder-hornet,deep-cave-troll,dust-devil-kestrel,dynamite-packrat,ember-revenant,ember-wisp,frillneck-duelist,geode-scorpion,glass-octopus,glimmer-spider,grindstone-boar,horned-lizard,land-iguana,lava-lizard,magma-titan,malachite-golem,marsh-gas-toad,obsidian-scorpion,pinecone-sapper,prospector-mole,pumice-beetle,quillback-elder,quillguard,squires-mount,stoat-cutthroat,thorny-devil,wolf-spider-mother,woodpecker-finch --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus stone/metal,economy,big,open --anchor anvilwhisker-otter,armadillo-guard,basalt-boar,caldera-snow-leopard,caustic-scorpion,chilli-parrot,cinder-hornet,deep-cave-troll,dynamite-packrat,ember-revenant,ember-wisp,geode-scorpion,grindstone-boar,land-iguana,lava-lizard,magma-titan,malachite-golem,marsh-gas-toad,obsidian-scorpion,pinecone-sapper,pumice-beetle,quillback-elder,quillguard,woodpecker-finch --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13260 games in 144 s.

- The list (36): Anvilwhisker Otter, Nine-banded Armadillo, Rock Ptarmigan, Wild Boar, Beetle Battering-Ram, Snow Leopard, Scorpion, Chilli Parrot, European Hornet, Cave Bear, Common Kestrel, Packrat, Cassowary, Ember Firefly, Frilled Lizard, Geode Scorpion, Glass Octopus, Glimmer Spider, Grindstone Boar, Horned Lizard, Land Iguana, Lava Lizard, Cape Buffalo, Glyptodon, Marsh Gas Toad, Obsidian Scorpion, Pangolin, Prospector Mole, Pumice Beetle, Quillback Elder, Porcupine, Squire's Mount, Stoat, Thorny Devil, Wolf Spider, Woodpecker Finch.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 19-1 skirmish's deck; 19-2 skirmish's deck; 19-3 elite's deck; 19-4 elite's deck; 19-5 elite's deck; 19-6 miniboss's deck; m3-c1 skirmish's deck; reference starter deck under 19-1's field; reference deck (Map 39) under 19-2's field; expected player deck (expectedPlayerDeck) under 19-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | fire x7 | 77% (72%-82%) | 0.65 | 0: 7, 1: 13 | 4x Lava Lizard, 4x Pangolin, 3x Ember Firefly, 3x Horned Lizard, 3x Pumice Beetle, 3x Wolf Spider | 0 |
| 2 | economy | economy (7 resource makers) | 70% (64%-75%) | 0.85 | 0: 3, 1: 17 | 4x Marsh Gas Toad, 4x Woodpecker Finch, 3x Ember Firefly, 3x Geode Scorpion, 3x Pumice Beetle, 3x Wolf Spider | 11 |
| 3 | big | big (8 copies at 2+ Lumber, average 1.1); economy (4 resource makers) | 55% (49%-61%) | 1.15 | 0: 5, 1: 7, 2: 8 | 4x Anvilwhisker Otter, 4x Grindstone Boar, 4x Land Iguana, 3x Geode Scorpion, 3x Pangolin, 2x Ember Firefly | 15 |
| 4 | stone/metal | stone / metal (6 copies); fire x7 | 53% (48%-59%) | 0.95 | 0: 7, 1: 7, 2: 6 | 4x European Hornet, 4x Packrat, 4x Lava Lizard, 3x Ember Firefly, 3x Geode Scorpion, 2x Glyptodon | 13 |

## Per opponent

| Deck | fight:19-1 | fight:19-2 | fight:19-3 | fight:19-4 | fight:19-5 | fight:19-6 | fight:m3-c1 | ref:starter | ref:road39 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 79% | 75% | 79% | 79% | 83% | 83% | 67% | 92% | 63% | 71% |
| 2 economy | 88% | 50% | 88% | 58% | 83% | 67% | 71% | 100% | 38% | 54% |
| 3 big | 71% | 50% | 75% | 54% | 63% | 50% | 38% | 71% | 21% | 54% |
| 4 stone/metal | 71% | 21% | 75% | 58% | 63% | 63% | 33% | 96% | 13% | 42% |
