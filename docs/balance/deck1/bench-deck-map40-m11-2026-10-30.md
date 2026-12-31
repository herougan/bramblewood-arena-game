# Focused decks: Map 40 The Sundered Peak (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m11 --pool alpha-howler,alpine-swift,arctic-tern,ash-cloud-condor,ashwing-ptarmigan,barrow-leech-bat,basalt-boar,beetle-battering-ram,berserker-boar,bogfire-newt,caldera-snow-leopard,carrion-beetle,cataphract-destrier,cave-olm,cave-pseudoscorpion,crocodile-ambusher,deep-cave-troll,dhole-matriarch,ember-revenant,fire-chaser-beetle,fumarole-ibex,giant-cave-huntsman,glacial-ape-king,glass-octopus,granite-ox-golem,magma-titan,mountain-hare,nightshade-moth,obsidian-scorpion,pumice-beetle,quillback-elder,rimeheart-colossus,rockslide-ram,salamander-pyromancer,scree-goat,snow-owl-sentinel,squires-mount,stag-beetle,stalactite-golem,stoat-cutthroat,ur-elk,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor alpha-howler,arctic-tern,ash-cloud-condor,barrow-leech-bat,basalt-boar,berserker-boar,bogfire-newt,carrion-beetle,cataphract-destrier,cave-pseudoscorpion,crocodile-ambusher,deep-cave-troll,dhole-matriarch,ember-revenant,fire-chaser-beetle,fumarole-ibex,glacial-ape-king,granite-ox-golem,magma-titan,mountain-hare,nightshade-moth,obsidian-scorpion,pumice-beetle,quillback-elder,rimeheart-colossus,rockslide-ram,salamander-pyromancer,scree-goat,snow-owl-sentinel,stalactite-golem,ur-elk --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13416 games in 127 s.

- The list (43): Alpha Howler, Alpine Swift, Arctic Tern, Andean Condor, Rock Ptarmigan, Common Vampire Bat, Wild Boar, Beetle Battering-Ram, Berserker Boar, Bogfire Newt, Snow Leopard, Carrion Beetle, Barded Horse, Cave Olm, Pseudoscorpion, Nile Crocodile, Cave Bear, Dhole Matriarch, Cassowary, Fire-chaser Beetle, Fumarole Ibex, Huntsman Spider, Glacial Ape-King, Glass Octopus, Gaur, Cape Buffalo, Mountain Hare, Nightshade Moth, Obsidian Scorpion, Pumice Beetle, Quillback Elder, Rimeheart Mammoth, Bighorn Sheep, Salamander Pyromancer, Mountain Goat, Snowy Owl, Squire's Mount, Stag Beetle, Common Pill Bug, Stoat, Ür-Elk, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-1 skirmish's deck; 20-2 skirmish's deck; 20-3 skirmish's deck; 20-4 skirmish's deck; 20-5 elite's deck; 20-6 elite's deck; 20-7 elite's deck; 20-8 elite's deck; 20-9 boss's deck; 20-10 worldboss's deck; reference starter deck under 20-1's field; reference deck (Map 40) under 20-2's field; expected player deck (expectedPlayerDeck) under 20-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:flying | flying x10 | 85% (82%-89%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Alpine Swift, 4x Pseudoscorpion, 3x Rock Ptarmigan, 3x Carrion Beetle, 3x Bighorn Sheep, 3x Vampire Bat | 12 |
| 2 | swarm | swarm (15 copies at 0 Lumber); poison x8; flying x8 | 83% (79%-87%) | 0.25 | 0: 15, 1: 5 | 4x Bogfire Newt, 4x Cave Olm, 4x Pseudoscorpion, 3x Alpine Swift, 3x Rock Ptarmigan, 2x Andean Condor | 13 |
| 3 | open | flying x11; strike-first x9 | 81% (77%-85%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Alpine Swift, 4x Common Vampire Bat, 4x Pseudoscorpion, 3x Mountain Hare, 3x Nightshade Moth, 2x Snow Leopard | 0 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.6); strike-first x8; flying x6 | 64% (59%-69%) | 1.6 | 0: 8, 1: 4, 3: 4, 4: 4 | 4x Alpine Swift, 4x Barded Horse, 4x Pseudoscorpion, 4x Cape Buffalo, 2x Andean Condor, 2x Ür-Elk | 12 |

## Per opponent

| Deck | fight:20-1 | fight:20-2 | fight:20-3 | fight:20-4 | fight:20-5 | fight:20-6 | fight:20-7 | fight:20-8 | fight:20-9 | fight:20-10 | ref:starter | ref:road40 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:flying | 75% | 83% | 67% | 96% | 100% | 88% | 92% | 88% | 96% | 75% | 100% | 67% | 83% |
| 2 swarm | 75% | 88% | 63% | 92% | 100% | 79% | 96% | 92% | 83% | 75% | 92% | 67% | 83% |
| 3 open | 79% | 92% | 58% | 83% | 100% | 92% | 92% | 83% | 88% | 75% | 92% | 46% | 71% |
| 4 big | 71% | 83% | 38% | 67% | 83% | 71% | 75% | 58% | 58% | 67% | 67% | 21% | 71% |
