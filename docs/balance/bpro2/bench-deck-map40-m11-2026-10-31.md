# Focused decks: Map 40 The Sundered Peak (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m11 --pool alpha-howler,arctic-tern,ash-cloud-condor,barrow-leech-bat,basalt-boar,berserker-boar,bogfire-newt,carrion-beetle,cataphract-destrier,cave-pseudoscorpion,crocodile-ambusher,deep-cave-troll,dhole-matriarch,ember-revenant,fire-chaser-beetle,fumarole-ibex,glacial-ape-king,granite-ox-golem,magma-titan,mountain-hare,nightshade-moth,obsidian-scorpion,pumice-beetle,quillback-elder,rimeheart-colossus,rockslide-ram,salamander-pyromancer,scree-goat,snow-owl-sentinel,stalactite-golem,ur-elk --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7228 games in 73 s.

- The list (31): Alpha Howler, Arctic Tern, Andean Condor, Common Vampire Bat, Wild Boar, Berserker Boar, Bogfire Newt, Carrion Beetle, Barded Horse, Pseudoscorpion, Nile Crocodile, Cave Bear, Dhole Matriarch, Cassowary, Fire-chaser Beetle, Fumarole Ibex, Glacial Ape-King, Gaur, Cape Buffalo, Mountain Hare, Nightshade Moth, Obsidian Scorpion, Pumice Beetle, Quillback Elder, Rimeheart Mammoth, Bighorn Sheep, Salamander Pyromancer, Mountain Goat, Snowy Owl, Common Pill Bug, Ür-Elk.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-1 skirmish's deck; 20-2 skirmish's deck; 20-3 skirmish's deck; 20-4 skirmish's deck; 20-5 elite's deck; 20-6 elite's deck; 20-7 elite's deck; 20-8 elite's deck; 20-9 boss's deck; 20-10 worldboss's deck; reference starter deck under 20-1's field; reference deck (Map 40) under 20-2's field; expected player deck (expectedPlayerDeck) under 20-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | economy (4 resource makers); poison x8 | 80% (76%-84%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Bogfire Newt, 4x Pseudoscorpion, 4x Pumice Beetle, 3x Berserker Boar, 3x Mountain Hare, 2x Fumarole Ibex | 0 |
| 2 | swarm | swarm (15 copies at 0 Lumber); poison x8 | 75% (70%-79%) | 0.25 | 0: 15, 1: 5 | 4x Arctic Tern, 4x Bogfire Newt, 4x Carrion Beetle, 4x Pseudoscorpion, 3x Mountain Hare, 1x Common Vampire Bat | 9 |
| 3 | family:flying | flying x12 | 73% (68%-78%) | 1 | 0: 8, 1: 4, 2: 8 | 4x Arctic Tern, 4x Berserker Boar, 4x Pseudoscorpion, 4x Nightshade Moth, 3x Andean Condor, 1x Snowy Owl | 13 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.8) | 46% (41%-52%) | 1.75 | 0: 7, 1: 3, 2: 2, 3: 4, 4: 4 | 4x Pseudoscorpion, 4x Cave Bear, 4x Glacial Ape-King, 3x Arctic Tern, 3x Carrion Beetle, 2x Cassowary | 16 |

## Per opponent

| Deck | fight:20-1 | fight:20-2 | fight:20-3 | fight:20-4 | fight:20-5 | fight:20-6 | fight:20-7 | fight:20-8 | fight:20-9 | fight:20-10 | ref:starter | ref:road40 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 83% | 83% | 63% | 88% | 96% | 83% | 96% | 79% | 71% | 58% | 96% | 58% | 83% |
| 2 swarm | 71% | 92% | 58% | 92% | 88% | 67% | 79% | 83% | 71% | 67% | 96% | 33% | 75% |
| 3 family:flying | 63% | 79% | 46% | 79% | 96% | 71% | 67% | 75% | 71% | 71% | 88% | 58% | 83% |
| 4 big | 50% | 54% | 38% | 58% | 63% | 38% | 46% | 38% | 46% | 42% | 79% | 29% | 25% |
