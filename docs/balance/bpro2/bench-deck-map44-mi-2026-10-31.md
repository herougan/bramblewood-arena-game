# Focused decks: Map 44 The Ice Hollow (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mi --pool arc-bat,arctic-cod,arctic-fox-raider,badger-berserker,beluga,chipmunk-hoarder,dormouse,glacier-yak,glow-worm,greenland-shark,ice-crawler,ice-crevasse-wolf,ice-petrel,ice-worm,lemming-swarm,moon-jelly,pincushion-urchin,ringed-seal,riptide-eel,shoal-shark,snow-ermine --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:tide,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7060 games in 150 s.

- The list (21): Arc Bat, Arctic Cod, Arctic Fox, Badger, Beluga, Chipmunk Hoarder, Dormouse, Yak, Glow-worm, Greenland Shark, Ice Crawler, Ice-Crevasse Wolf, Snow Petrel, Ice Worm, Lemming, Moon Jelly, Pincushion Urchin, Ringed Seal, Riptide Eel, Shoal Shark, Snow Ermine.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 17-A-1 skirmish's deck; 17-A-2 skirmish's deck; 17-A-3 skirmish's deck; 17-A-5 skirmish's deck; 17-A-6 skirmish's deck; 17-A-7 elite's deck; 17-A-4 miniboss's deck; reference starter deck under 17-A-1's field; reference deck (Map 44) under 17-A-2's field; expected player deck (expectedPlayerDeck) under 17-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | swarm (16 copies at 0 Lumber); tide x12; swarm x9 | 82% (77%-87%) | 0.2 | 0: 16, 1: 4 | 4x Arctic Cod, 4x Ice Worm, 4x Moon Jelly, 4x Ringed Seal, 3x Snow Ermine, 1x Lemming | 8 |
| 2 | swarm | swarm (19 copies at 0 Lumber); swarm x12 | 80% (76%-85%) | 0.15 | 0: 19, 3: 1 | 4x Arctic Cod, 4x Glow-worm, 4x Ice Worm, 4x Lemming, 3x Snow Ermine, 1x Yak | 9 |
| 3 | family:evasion | evasion x10; swarm x7 | 68% (62%-73%) | 0.5 | 0: 10, 1: 10 | 4x Ice Worm, 4x Riptide Eel, 3x Arctic Cod, 3x Arctic Fox, 3x Snow Petrel, 3x Snow Ermine | 14 |
| 4 | open | swarm (19 copies at 0 Lumber); tide x9; swarm x8 | 64% (58%-69%) | 0.05 | 0: 19, 1: 1 | 4x Arctic Cod, 4x Dormouse, 4x Lemming, 4x Moon Jelly, 3x Snow Ermine, 1x Greenland Shark | 0 |

## Per opponent

| Deck | fight:17-A-1 | fight:17-A-2 | fight:17-A-3 | fight:17-A-5 | fight:17-A-6 | fight:17-A-7 | fight:17-A-4 | ref:starter | ref:road44 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 83% | 79% | 71% | 83% | 83% | 75% | 71% | 100% | 83% | 92% |
| 2 swarm | 79% | 79% | 75% | 83% | 83% | 71% | 83% | 100% | 54% | 96% |
| 3 family:evasion | 88% | 79% | 67% | 63% | 75% | 54% | 50% | 83% | 50% | 67% |
| 4 open | 79% | 63% | 42% | 67% | 54% | 63% | 75% | 100% | 21% | 75% |
