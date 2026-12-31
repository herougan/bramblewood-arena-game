# Focused decks: Map 39 Ashen Slopes (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m3 --pool anvilwhisker-otter,armadillo-guard,basalt-boar,caldera-snow-leopard,caustic-scorpion,chilli-parrot,cinder-hornet,deep-cave-troll,dynamite-packrat,ember-revenant,ember-wisp,geode-scorpion,grindstone-boar,land-iguana,lava-lizard,magma-titan,malachite-golem,marsh-gas-toad,obsidian-scorpion,pinecone-sapper,pumice-beetle,quillback-elder,quillguard,woodpecker-finch --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus stone/metal,economy,big,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7280 games in 111 s.

- The list (24): Anvilwhisker Otter, Nine-banded Armadillo, Wild Boar, Snow Leopard, Scorpion, Chilli Parrot, European Hornet, Cave Bear, Packrat, Cassowary, Ember Firefly, Geode Scorpion, Grindstone Boar, Land Iguana, Lava Lizard, Cape Buffalo, Glyptodon, Marsh Gas Toad, Obsidian Scorpion, Pangolin, Pumice Beetle, Quillback Elder, Porcupine, Woodpecker Finch.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 19-1 skirmish's deck; 19-2 skirmish's deck; 19-3 elite's deck; 19-4 elite's deck; 19-5 elite's deck; 19-6 miniboss's deck; m3-c1 skirmish's deck; reference starter deck under 19-1's field; reference deck (Map 39) under 19-2's field; expected player deck (expectedPlayerDeck) under 19-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | economy (4 resource makers) | 78% (73%-83%) | 0.65 | 0: 7, 1: 13 | 4x Marsh Gas Toad, 4x Pangolin, 4x Pumice Beetle, 3x Ember Firefly, 3x Geode Scorpion, 2x Snow Leopard | 0 |
| 2 | big | big (8 copies at 2+ Lumber, average 1.3); economy (4 resource makers) | 57% (52%-63%) | 1.25 | 0: 3, 1: 9, 2: 8 | 4x Anvilwhisker Otter, 4x Land Iguana, 4x Marsh Gas Toad, 3x Ember Firefly, 3x Geode Scorpion, 2x Obsidian Scorpion | 10 |
| 3 | economy | big (4 copies at 2+ Lumber, average 1.2); economy (8 resource makers) | 57% (52%-63%) | 1.2 | 1: 16, 2: 4 | 4x Anvilwhisker Otter, 4x Grindstone Boar, 4x Woodpecker Finch, 3x Geode Scorpion, 3x Obsidian Scorpion, 2x Snow Leopard | 15 |
| 4 | stone/metal | stone / metal (7 copies); siege x8 | 48% (42%-53%) | 0.95 | 0: 7, 1: 7, 2: 6 | 4x Packrat, 4x Marsh Gas Toad, 3x European Hornet, 3x Geode Scorpion, 3x Glyptodon, 3x Pangolin | 10 |

## Per opponent

| Deck | fight:19-1 | fight:19-2 | fight:19-3 | fight:19-4 | fight:19-5 | fight:19-6 | fight:m3-c1 | ref:starter | ref:road39 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 71% | 54% | 96% | 92% | 96% | 88% | 75% | 96% | 63% | 50% |
| 2 big | 42% | 42% | 83% | 71% | 71% | 75% | 21% | 96% | 25% | 50% |
| 3 economy | 54% | 21% | 75% | 58% | 67% | 83% | 42% | 96% | 29% | 46% |
| 4 stone/metal | 38% | 33% | 75% | 42% | 67% | 75% | 33% | 63% | 21% | 29% |
