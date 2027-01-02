# Focused decks: Map 27 The Border Skirmish (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mbs --pool armored-mastiff,beetle-battering-ram,cape-buffalo-bulwark,dhole-runner,golden-pheasant,goose-sentry,rockslide-ram,squires-mount,trebuchet-crew,ur-elk,war-hound,warren-scout,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:bleed,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6880 games in 247 s.

- The list (13): Armored Mastiff, Beetle Battering-Ram, Cape Buffalo Bulwark, Dhole, Golden Pheasant, Goose Sentry, Bighorn Sheep, Squire's Mount, Trebuchet Crew, Ür-Elk, War Hound, Warren Scout, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 65-1 skirmish's deck; 65-2 skirmish's deck; 65-3 skirmish's deck; 65-4 elite's deck; 65-5 skirmish's deck; 65-6 elite's deck; 65-7 miniboss's deck; reference starter deck under 65-1's field; reference deck (Map 27) under 65-2's field; expected player deck (expectedPlayerDeck) under 65-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (17 copies at 1+ Lumber, average 1.1); bleed x6 | 68% (62%-73%) | 1.05 | 0: 3, 1: 13, 2: 4 | 4x Dhole, 4x Bighorn Sheep, 4x Woodpecker Sapper, 3x Golden Pheasant, 3x Warren Scout, 2x Beetle Battering-Ram | 0 |
| 2 | big | big (17 copies at 1+ Lumber, average 1.0); strike-first x7 | 57% (51%-64%) | 1 | 0: 3, 1: 14, 2: 3 | 4x Goose Sentry, 4x Woodpecker Sapper, 3x Cape Buffalo Bulwark, 3x Golden Pheasant, 3x Squire's Mount, 3x Warren Scout | 10 |
| 3 | family:bleed | big (17 copies at 1+ Lumber, average 1.1); bleed x8 | 49% (43%-55%) | 1.05 | 0: 3, 1: 13, 2: 4 | 4x Dhole, 4x Trebuchet Crew, 4x Woodpecker Sapper, 3x Squire's Mount, 3x Warren Scout, 2x Golden Pheasant | 7 |

## Per opponent

| Deck | fight:65-1 | fight:65-2 | fight:65-3 | fight:65-4 | fight:65-5 | fight:65-6 | fight:65-7 | ref:starter | ref:road27 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 83% | 88% | 75% | 71% | 79% | 83% | 75% | 46% | 25% | 50% |
| 2 big | 38% | 71% | 58% | 71% | 54% | 67% | 50% | 71% | 33% | 63% |
| 3 family:bleed | 42% | 71% | 50% | 63% | 50% | 63% | 46% | 42% | 17% | 50% |
