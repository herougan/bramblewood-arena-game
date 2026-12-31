# Focused decks: Map 40 The Sundered Peak (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m11 --pool alpha-howler,alpine-swift,arctic-tern,ash-cloud-condor,ashwing-ptarmigan,barrow-leech-bat,basalt-boar,beetle-battering-ram,berserker-boar,bogfire-newt,caldera-snow-leopard,carrion-beetle,cataphract-destrier,cave-olm,cave-pseudoscorpion,crocodile-ambusher,deep-cave-troll,dhole-matriarch,ember-revenant,fire-chaser-beetle,fumarole-ibex,giant-cave-huntsman,glacial-ape-king,glass-octopus,granite-ox-golem,magma-titan,mountain-hare,nightshade-moth,obsidian-scorpion,pumice-beetle,quillback-elder,rimeheart-colossus,rockslide-ram,salamander-pyromancer,scree-goat,snow-owl-sentinel,squires-mount,stag-beetle,stalactite-golem,stoat-cutthroat,ur-elk,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor alpha-howler,arctic-tern,ash-cloud-condor,barrow-leech-bat,basalt-boar,berserker-boar,bogfire-newt,carrion-beetle,cataphract-destrier,cave-pseudoscorpion,crocodile-ambusher,deep-cave-troll,dhole-matriarch,ember-revenant,fire-chaser-beetle,fumarole-ibex,glacial-ape-king,granite-ox-golem,magma-titan,mountain-hare,nightshade-moth,obsidian-scorpion,pumice-beetle,quillback-elder,rimeheart-colossus,rockslide-ram,salamander-pyromancer,scree-goat,snow-owl-sentinel,stalactite-golem,ur-elk --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13598 games in 187 s.

- The list (43): Alpha Howler, Alpine Swift, Arctic Tern, Andean Condor, Rock Ptarmigan, Common Vampire Bat, Wild Boar, Beetle Battering-Ram, Berserker Boar, Bogfire Newt, Snow Leopard, Carrion Beetle, Barded Horse, Cave Olm, Pseudoscorpion, Nile Crocodile, Cave Bear, Dhole Matriarch, Cassowary, Fire-chaser Beetle, Fumarole Ibex, Huntsman Spider, Glacial Ape-King, Glass Octopus, Gaur, Cape Buffalo, Mountain Hare, Nightshade Moth, Obsidian Scorpion, Pumice Beetle, Quillback Elder, Rimeheart Mammoth, Bighorn Sheep, Salamander Pyromancer, Mountain Goat, Snowy Owl, Squire's Mount, Stag Beetle, Common Pill Bug, Stoat, Ür-Elk, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-1 skirmish's deck; 20-2 skirmish's deck; 20-3 skirmish's deck; 20-4 skirmish's deck; 20-5 elite's deck; 20-6 elite's deck; 20-7 elite's deck; 20-8 elite's deck; 20-9 boss's deck; 20-10 worldboss's deck; reference starter deck under 20-1's field; reference deck (Map 40) under 20-2's field; expected player deck (expectedPlayerDeck) under 20-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); strike-first x9; flying x7 | 80% (76%-84%) | 0.3 | 0: 14, 1: 6 | 4x Alpine Swift, 4x Carrion Beetle, 4x Pseudoscorpion, 3x Mountain Hare, 3x Vampire Bat, 2x Squire's Mount | 6 |
| 2 | family:flying | flying x14 | 79% (75%-83%) | 1 | 0: 4, 1: 12, 2: 4 | 4x Alpine Swift, 4x Nightshade Moth, 3x Andean Condor, 3x Rock Ptarmigan, 3x Obsidian Scorpion, 3x Wolf Spider | 13 |
| 3 | open | strike-first x7; flying x7 | 76% (72%-80%) | 0.95 | 0: 10, 1: 7, 4: 3 | 4x Alpine Swift, 4x Carrion Beetle, 3x Glacial Ape-King, 3x Mountain Hare, 3x Vampire Bat, 3x Wolf Spider | 0 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.6) | 54% (48%-59%) | 1.6 | 0: 10, 2: 2, 3: 4, 4: 4 | 4x Pseudoscorpion, 4x Cave Bear, 4x Glacial Ape-King, 3x Mountain Hare, 3x Vampire Bat, 2x Cassowary | 11 |

## Per opponent

| Deck | fight:20-1 | fight:20-2 | fight:20-3 | fight:20-4 | fight:20-5 | fight:20-6 | fight:20-7 | fight:20-8 | fight:20-9 | fight:20-10 | ref:starter | ref:road40 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 79% | 88% | 42% | 88% | 83% | 83% | 96% | 88% | 75% | 79% | 88% | 67% | 88% |
| 2 family:flying | 71% | 92% | 46% | 92% | 83% | 83% | 79% | 75% | 88% | 83% | 96% | 67% | 71% |
| 3 open | 75% | 71% | 29% | 88% | 92% | 75% | 79% | 88% | 83% | 79% | 92% | 58% | 79% |
| 4 big | 58% | 67% | 21% | 50% | 88% | 54% | 50% | 42% | 63% | 46% | 79% | 25% | 54% |
