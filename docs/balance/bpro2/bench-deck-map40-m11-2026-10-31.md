# Focused decks: Map 40 The Sundered Peak (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m11 --pool alpha-howler,arctic-tern,ash-cloud-condor,barrow-leech-bat,basalt-boar,berserker-boar,bogfire-newt,carrion-beetle,cataphract-destrier,cave-pseudoscorpion,crocodile-ambusher,deep-cave-troll,dhole-matriarch,ember-revenant,fire-chaser-beetle,fumarole-ibex,glacial-ape-king,granite-ox-golem,magma-titan,mountain-hare,nightshade-moth,obsidian-scorpion,pumice-beetle,quillback-elder,rimeheart-colossus,rockslide-ram,salamander-pyromancer,scree-goat,snow-owl-sentinel,stalactite-golem,ur-elk --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7748 games in 77 s.

- The list (31): Alpha Howler, Arctic Tern, Andean Condor, Common Vampire Bat, Wild Boar, Berserker Boar, Bogfire Newt, Carrion Beetle, Barded Horse, Pseudoscorpion, Nile Crocodile, Cave Bear, Dhole Matriarch, Cassowary, Fire-chaser Beetle, Fumarole Ibex, Glacial Ape-King, Gaur, Cape Buffalo, Mountain Hare, Nightshade Moth, Obsidian Scorpion, Pumice Beetle, Quillback Elder, Rimeheart Mammoth, Bighorn Sheep, Salamander Pyromancer, Mountain Goat, Snowy Owl, Common Pill Bug, Ür-Elk.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-1 skirmish's deck; 20-2 skirmish's deck; 20-3 skirmish's deck; 20-4 skirmish's deck; 20-5 elite's deck; 20-6 elite's deck; 20-7 elite's deck; 20-8 elite's deck; 20-9 boss's deck; 20-10 worldboss's deck; reference starter deck under 20-1's field; reference deck (Map 40) under 20-2's field; expected player deck (expectedPlayerDeck) under 20-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:flying | flying x9 | 75% (70%-80%) | 0.9 | 0: 6, 1: 10, 2: 4 | 4x Carrion Beetle, 4x Pseudoscorpion, 4x Nightshade Moth, 3x Andean Condor, 3x Fumarole Ibex, 2x Arctic Tern | 11 |
| 2 | swarm | swarm (15 copies at 0 Lumber); poison x8 | 73% (69%-78%) | 0.25 | 0: 15, 1: 5 | 4x Arctic Tern, 4x Bogfire Newt, 4x Carrion Beetle, 4x Pseudoscorpion, 3x Mountain Hare, 1x Common Vampire Bat | 13 |
| 3 | open | economy (4 resource makers) | 67% (62%-72%) | 0.8 | 0: 4, 1: 16 | 4x Bogfire Newt, 4x Pumice Beetle, 3x Andean Condor, 3x Wild Boar, 3x Carrion Beetle, 3x Fumarole Ibex | 0 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.8) | 45% (40%-50%) | 1.75 | 0: 7, 1: 3, 2: 2, 3: 4, 4: 4 | 4x Pseudoscorpion, 4x Cave Bear, 4x Glacial Ape-King, 3x Arctic Tern, 3x Carrion Beetle, 2x Cassowary | 17 |

## Per opponent

| Deck | fight:20-1 | fight:20-2 | fight:20-3 | fight:20-4 | fight:20-5 | fight:20-6 | fight:20-7 | fight:20-8 | fight:20-9 | fight:20-10 | ref:starter | ref:road40 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:flying | 63% | 88% | 54% | 75% | 92% | 88% | 79% | 83% | 75% | 71% | 79% | 54% | 75% |
| 2 swarm | 71% | 92% | 46% | 92% | 88% | 67% | 79% | 83% | 71% | 67% | 92% | 33% | 75% |
| 3 open | 54% | 75% | 58% | 54% | 79% | 83% | 79% | 54% | 58% | 54% | 96% | 58% | 63% |
| 4 big | 50% | 58% | 25% | 58% | 63% | 38% | 46% | 38% | 46% | 42% | 67% | 29% | 25% |
