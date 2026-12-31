# Focused decks: Map 18 The Canopy (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map my --pool amber-cicada,bolas-spider,camouflage-frog,dhole-matriarch,dhole-runner,fishing-cat,glasswing-butterfly,gloom-gibbon,howler-monkey,ironback-gorilla,jaguar-stalker,kinkajou-lurker,mosquito-cloud,proboscis-monkey,silverback-brawler,velvet-worm --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6752 games in 96 s.

- The list (16): Cicada, Bolas Spider, Camouflage Frog, Dhole Matriarch, Dhole, Fishing Cat, Glasswing Butterfly, Gloom Gibbon, Howler Monkey, Ironback Gorilla, Jaguar, Kinkajou, Mosquito, Proboscis Monkey, Mountain Gorilla, Velvet Worm.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-A-1 skirmish's deck; 14-A-2 skirmish's deck; 14-A-3 skirmish's deck; 14-A-4 elite's deck; 14-A-5 miniboss's deck; reference starter deck under 14-A-1's field; reference deck (Map 18) under 14-A-2's field; expected player deck (expectedPlayerDeck) under 14-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (12 copies at 1+ Lumber, average 0.6); night x8 | 76% (70%-82%) | 0.6 | 0: 8, 1: 12 | 4x Howler Monkey, 4x Kinkajou, 4x Mosquito, 3x Glasswing Butterfly, 3x Velvet Worm, 2x Camouflage Frog | 10 |
| 2 | open | big (12 copies at 1+ Lumber, average 0.6) | 66% (60%-72%) | 0.6 | 0: 8, 1: 12 | 4x Bolas Spider, 4x Camouflage Frog, 4x Howler Monkey, 4x Mosquito, 2x Dhole, 2x Gloom Gibbon | 0 |
| 3 | family:cleave | big (16 copies at 1+ Lumber, average 0.9); cleave x8 | 60% (53%-66%) | 0.9 | 0: 4, 1: 14, 2: 2 | 4x Bolas Spider, 4x Kinkajou, 4x Mosquito, 3x Fishing Cat, 3x Jaguar, 2x Mountain Gorilla | 12 |

## Per opponent

| Deck | fight:14-A-1 | fight:14-A-2 | fight:14-A-3 | fight:14-A-4 | fight:14-A-5 | ref:starter | ref:road18 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 92% | 75% | 88% | 75% | 58% | 96% | 50% | 75% |
| 2 open | 96% | 63% | 75% | 42% | 46% | 96% | 42% | 67% |
| 3 family:cleave | 79% | 54% | 79% | 46% | 58% | 75% | 29% | 58% |
