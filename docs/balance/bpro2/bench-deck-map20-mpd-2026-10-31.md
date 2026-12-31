# Focused decks: Map 20 The Pale Desert (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mpd --pool antlion-pit,barrel-cactus,caustic-scorpion,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,fennec-fox,fire-hawk,hollow-belly-rat,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,spitting-cobra --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:ranged,family:strike-first,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7728 games in 124 s.

- The list (16): Antlion, Barrel Cactus, Scorpion, Dromedary, Golden Jackal, Dune Jackal Scout, Dune Packrat, Common Kestrel, Fennec Fox, Fire Hawk, Brown Rat, Horned Lizard, Arabian Oryx, Pyroclast Wyrm, Greater Roadrunner, Spitting Cobra.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-A-1 skirmish's deck; 18-A-2 skirmish's deck; 18-A-3 skirmish's deck; 18-A-4 skirmish's deck; 18-A-5 skirmish's deck; 18-A-6 skirmish's deck; 18-A-7 skirmish's deck; 18-A-8 elite's deck; 18-A-9 worldboss's deck; reference starter deck under 18-A-1's field; reference deck (Map 20) under 18-A-2's field; expected player deck (expectedPlayerDeck) under 18-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:ranged | swarm (20 copies at 1 Lumber); ranged x10 | 69% (64%-74%) | 1 | 1: 20 | 4x Brown Rat, 4x Horned Lizard, 3x Barrel Cactus, 3x Dune Packrat, 3x Fire Hawk, 3x Spitting Cobra | 14 |
| 2 | family:strike-first | swarm (20 copies at 1 Lumber); strike-first x8 | 69% (64%-74%) | 1 | 1: 20 | 4x Golden Jackal, 4x Brown Rat, 4x Greater Roadrunner, 3x Dune Packrat, 3x Spitting Cobra, 2x Dromedary | 12 |
| 3 | open | swarm (20 copies at 1 Lumber) | 69% (64%-74%) | 1 | 1: 20 | 4x Antlion, 4x Dromedary, 4x Dune Jackal Scout, 3x Dune Packrat, 3x Brown Rat, 2x Common Kestrel | 0 |
| 4 | swarm | swarm (20 copies at 1 Lumber); rally x8; ranged x6 | 68% (63%-73%) | 1 | 1: 20 | 4x Dromedary, 4x Fennec Fox, 3x Barrel Cactus, 3x Dune Packrat, 3x Fire Hawk, 3x Spitting Cobra | 13 |

## Per opponent

| Deck | fight:18-A-1 | fight:18-A-2 | fight:18-A-3 | fight:18-A-4 | fight:18-A-5 | fight:18-A-6 | fight:18-A-7 | fight:18-A-8 | fight:18-A-9 | ref:starter | ref:road20 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:ranged | 92% | 79% | 46% | 67% | 83% | 79% | 58% | 75% | 50% | 88% | 29% | 83% |
| 2 family:strike-first | 96% | 75% | 54% | 67% | 88% | 79% | 46% | 83% | 50% | 92% | 42% | 58% |
| 3 open | 83% | 88% | 50% | 75% | 79% | 79% | 54% | 79% | 67% | 83% | 25% | 67% |
| 4 swarm | 75% | 83% | 54% | 75% | 92% | 75% | 42% | 71% | 71% | 88% | 21% | 71% |
