# Focused decks: Map 37 The Frozen Fjord (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mfj --pool arctic-fox-raider,beluga,bowhead-whale,frostbitten-wolverine,gannet-nestweaver,glacier-wolf-pack,glasswing-moth,greenland-shark,ice-crawler,ice-worm,mammoth-fossil,old-sturgeon,ringed-seal,snow-ermine,walrus-icebreaker --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:tide,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7360 games in 375 s.

- The list (15): Arctic Fox, Beluga, Bowhead Whale, Frostbitten Wolverine, Gannet, Glacier Wolf Pack, Glasswing Moth, Greenland Shark, Ice Crawler, Ice Worm, Frozen Mammoth Calf, Sturgeon, Ringed Seal, Snow Ermine, Walrus.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 72-1 skirmish's deck; 72-2 skirmish's deck; 72-3 skirmish's deck; 72-4 skirmish's deck; 72-5 skirmish's deck; 72-6 elite's deck; 72-7 miniboss's deck; reference starter deck under 72-1's field; reference deck (Map 37) under 72-2's field; expected player deck (expectedPlayerDeck) under 72-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber) | 77% (72%-82%) | 0.25 | 0: 15, 1: 5 | 4x Glasswing Moth, 4x Ice Crawler, 4x Ice Worm, 3x Beluga, 3x Snow Ermine, 2x Walrus | 9 |
| 2 | open | midrange (average 0.3 Lumber) | 70% (64%-76%) | 0.35 | 0: 13, 1: 7 | 4x Ice Crawler, 4x Ice Worm, 4x Frozen Mammoth Calf, 3x Greenland Shark, 3x Snow Ermine, 2x Gannet | 0 |
| 3 | family:cleave | cleave x8 | 61% (55%-67%) | 0.4 | 0: 12, 1: 8 | 4x Frostbitten Wolverine, 4x Ice Crawler, 4x Sturgeon, 3x Glasswing Moth, 3x Snow Ermine, 2x Ice Worm | 11 |
| 4 | family:tide | economy (4 resource makers); tide x9 | 51% (45%-57%) | 0.45 | 0: 11, 1: 9 | 4x Gannet, 4x Glasswing Moth, 3x Beluga, 3x Greenland Shark, 3x Ringed Seal, 3x Snow Ermine | 12 |

## Per opponent

| Deck | fight:72-1 | fight:72-2 | fight:72-3 | fight:72-4 | fight:72-5 | fight:72-6 | fight:72-7 | ref:starter | ref:road37 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 75% | 63% | 92% | 75% | 67% | 71% | 88% | 96% | 58% | 88% |
| 2 open | 63% | 58% | 71% | 79% | 79% | 54% | 67% | 71% | 75% | 83% |
| 3 family:cleave | 50% | 58% | 54% | 58% | 54% | 63% | 54% | 79% | 58% | 83% |
| 4 family:tide | 46% | 46% | 46% | 54% | 54% | 38% | 42% | 83% | 46% | 58% |
