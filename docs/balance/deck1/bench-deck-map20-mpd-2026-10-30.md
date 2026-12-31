# Focused decks: Map 20 The Pale Desert (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mpd --pool antlion-pit,banded-sea-krait,barrel-cactus,blue-ringed-octopus,caustic-scorpion,cottonmouth-matriarch,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,dust-hyena,fennec-fox,field-vole,fire-hawk,frillneck-duelist,hollow-belly-rat,hoopoe-herald,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,siege-rhino,spitting-cobra,stoat-cutthroat,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,family:poison,family:ranged,open --anchor antlion-pit,barrel-cactus,caustic-scorpion,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,fennec-fox,fire-hawk,hollow-belly-rat,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,spitting-cobra --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13392 games in 234 s.

- The list (27): Antlion, Banded Sea Krait, Barrel Cactus, Blue-ringed Octopus, Scorpion, Cottonmouth, Dromedary, Golden Jackal, Dune Jackal Scout, Dune Packrat, Common Kestrel, Spotted Hyena, Fennec Fox, Field Vole, Fire Hawk, Frilled Lizard, Brown Rat, Hoopoe, Horned Lizard, Arabian Oryx, Pyroclast Wyrm, Greater Roadrunner, Armoured Rhino, Spitting Cobra, Stoat, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-A-1 skirmish's deck; 18-A-2 skirmish's deck; 18-A-3 skirmish's deck; 18-A-4 skirmish's deck; 18-A-5 skirmish's deck; 18-A-6 skirmish's deck; 18-A-7 skirmish's deck; 18-A-8 elite's deck; 18-A-9 worldboss's deck; reference starter deck under 18-A-1's field; reference deck (Map 20) under 18-A-2's field; expected player deck (expectedPlayerDeck) under 18-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:poison | poison x10 | 82% (77%-86%) | 0.85 | 0: 3, 1: 17 | 4x Banded Sea Krait, 4x Brown Rat, 3x Dune Packrat, 3x Spotted Hyena, 3x Spitting Cobra, 3x Yellow-bellied Sea Snake | 17 |
| 2 | family:ranged | economy (4 resource makers); ranged x9 | 80% (75%-84%) | 0.8 | 0: 4, 1: 16 | 4x Dromedary, 4x Spotted Hyena, 4x Horned Lizard, 3x Dune Packrat, 3x Spitting Cobra, 2x Common Kestrel | 10 |
| 3 | open | rally x8; strike-first x6 | 76% (71%-81%) | 0.8 | 0: 4, 1: 16 | 4x Dromedary, 4x Hoopoe, 4x Greater Roadrunner, 3x Dune Packrat, 3x Horned Lizard, 2x Armoured Rhino | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.6); cleave x6 | 62% (56%-67%) | 1.6 | 1: 12, 2: 4, 3: 4 | 4x Frilled Lizard, 4x Brown Rat, 4x Pyroclast Wyrm, 3x Barrel Cactus, 3x Dune Packrat, 2x Stoat | 17 |

## Per opponent

| Deck | fight:18-A-1 | fight:18-A-2 | fight:18-A-3 | fight:18-A-4 | fight:18-A-5 | fight:18-A-6 | fight:18-A-7 | fight:18-A-8 | fight:18-A-9 | ref:starter | ref:road20 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:poison | 88% | 92% | 71% | 88% | 79% | 96% | 63% | 92% | 75% | 92% | 50% | 96% |
| 2 family:ranged | 88% | 96% | 71% | 83% | 96% | 88% | 67% | 75% | 71% | 96% | 33% | 92% |
| 3 open | 88% | 96% | 63% | 75% | 88% | 88% | 71% | 67% | 67% | 92% | 42% | 79% |
| 4 big | 71% | 75% | 67% | 50% | 75% | 88% | 54% | 63% | 38% | 71% | 29% | 63% |
