# Focused decks: Map 12 Redwood Giants (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,beaver-feller,grass-snake,green-shield-bug,grizzly-vanguard,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7348 games in 125 s.

- The list (11): Cicada, Badger Lumberjack, Banana Slug, Beaver Feller, Grass Snake, Green Shield Bug, Grizzly Vanguard, Monarch Butterfly, Pine Marten, Pileated Woodpecker, Roosevelt Elk.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (16 copies at 1+ Lumber, average 0.8); economy (8 resource makers) | 69% (64%-74%) | 0.8 | 0: 4, 1: 16 | 4x Badger Lumberjack, 4x Beaver Feller, 3x Cicada, 3x Monarch Butterfly, 3x Pine Marten, 3x Pileated Woodpecker | 7 |
| 2 | family:guard | big (19 copies at 1+ Lumber, average 1.1); economy (5 resource makers); guard x12 | 63% (58%-67%) | 1.15 | 0: 1, 1: 15, 2: 4 | 4x Badger Lumberjack, 4x Green Shield Bug, 4x Grizzly Vanguard, 4x Pileated Woodpecker, 3x Pine Marten, 1x Beaver Feller | 7 |
| 3 | open | big (20 copies at 1+ Lumber, average 1.1); economy (4 resource makers); guard x10 | 58% (53%-63%) | 1.1 | 1: 18, 2: 2 | 4x Cicada, 4x Badger Lumberjack, 4x Green Shield Bug, 3x Monarch Butterfly, 3x Pine Marten, 2x Grizzly Vanguard | 0 |
| 4 | big | big (16 copies at 1+ Lumber, average 0.9); economy (4 resource makers); guard x6 | 55% (50%-61%) | 0.95 | 0: 4, 1: 13, 2: 3 | 4x Cicada, 4x Beaver Feller, 3x Green Shield Bug, 3x Monarch Butterfly, 3x Pine Marten, 3x Roosevelt Elk | 7 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 96% | 50% | 83% | 92% | 67% | 75% | 33% | 92% | 63% | 13% | 96% |
| 2 family:guard | 79% | 42% | 88% | 88% | 54% | 75% | 13% | 92% | 63% | 4% | 96% |
| 3 open | 92% | 33% | 67% | 96% | 54% | 75% | 13% | 71% | 54% | 0% | 83% |
| 4 big | 71% | 50% | 58% | 67% | 58% | 50% | 25% | 79% | 63% | 8% | 79% |
