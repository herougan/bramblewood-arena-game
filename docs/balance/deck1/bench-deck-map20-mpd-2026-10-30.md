# Focused decks: Map 20 The Pale Desert (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mpd --pool antlion-pit,banded-sea-krait,barrel-cactus,caustic-scorpion,cottonmouth-matriarch,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,dust-hyena,fennec-fox,field-vole,fire-hawk,frillneck-duelist,hollow-belly-rat,hoopoe-herald,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,siege-rhino,skull-vulture,spitting-cobra,stoat-cutthroat,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,family:ranged,family:poison,open --anchor antlion-pit,barrel-cactus,caustic-scorpion,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,fennec-fox,fire-hawk,hollow-belly-rat,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,spitting-cobra --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13272 games in 212 s.

- The list (28): Antlion, Banded Sea Krait, Barrel Cactus, Scorpion, Cottonmouth, Dromedary, Golden Jackal, Dune Jackal Scout, Dune Packrat, Common Kestrel, Spotted Hyena, Fennec Fox, Field Vole, Fire Hawk, Frilled Lizard, Brown Rat, Hoopoe, Horned Lizard, Arabian Oryx, Pyroclast Wyrm, Greater Roadrunner, Armoured Rhino, Skull Vulture, Spitting Cobra, Stoat, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-A-1 skirmish's deck; 18-A-2 skirmish's deck; 18-A-3 skirmish's deck; 18-A-4 skirmish's deck; 18-A-5 skirmish's deck; 18-A-6 skirmish's deck; 18-A-7 skirmish's deck; 18-A-8 elite's deck; 18-A-9 worldboss's deck; reference starter deck under 18-A-1's field; reference deck (Map 20) under 18-A-2's field; expected player deck (expectedPlayerDeck) under 18-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:poison | poison x10 | 79% (75%-83%) | 0.85 | 0: 3, 1: 17 | 4x Banded Sea Krait, 4x Brown Rat, 3x Dune Packrat, 3x Spotted Hyena, 3x Spitting Cobra, 3x Yellow-bellied Sea Snake | 10 |
| 2 | open | rally x6 | 76% (71%-80%) | 0.7 | 0: 6, 1: 14 | 4x Brown Rat, 4x Greater Roadrunner, 3x Dune Packrat, 3x Spotted Hyena, 3x Fennec Fox, 3x Hoopoe | 0 |
| 3 | family:ranged | big (4 copies at 2+ Lumber, average 1.2); economy (4 resource makers); ranged x10; poison x6 | 67% (62%-72%) | 1.2 | 0: 4, 1: 12, 3: 4 | 4x Spotted Hyena, 4x Pyroclast Wyrm, 3x Dune Packrat, 3x Fire Hawk, 3x Spitting Cobra, 3x Yellow-bellied Sea Snake | 14 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.4); cleave x6 | 57% (51%-62%) | 1.4 | 0: 4, 1: 8, 2: 4, 3: 4 | 4x Frilled Lizard, 4x Hoopoe, 4x Pyroclast Wyrm, 3x Scorpion, 3x Dune Packrat, 2x Stoat | 14 |

## Per opponent

| Deck | fight:18-A-1 | fight:18-A-2 | fight:18-A-3 | fight:18-A-4 | fight:18-A-5 | fight:18-A-6 | fight:18-A-7 | fight:18-A-8 | fight:18-A-9 | ref:starter | ref:road20 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:poison | 100% | 96% | 75% | 79% | 96% | 79% | 75% | 67% | 71% | 88% | 38% | 88% |
| 2 open | 92% | 92% | 75% | 75% | 92% | 75% | 67% | 75% | 58% | 83% | 38% | 88% |
| 3 family:ranged | 96% | 83% | 46% | 63% | 96% | 50% | 79% | 50% | 50% | 92% | 25% | 75% |
| 4 big | 88% | 83% | 54% | 46% | 92% | 67% | 67% | 33% | 38% | 42% | 21% | 50% |
