# Focused decks: Map 37 The Frozen Fjord (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mfj --pool arctic-fox-raider,ashwing-ptarmigan,beetle-battering-ram,beluga,bowhead-whale,frostbitten-wolverine,gannet-nestweaver,glacier-wolf-pack,glass-octopus,glasswing-moth,great-barracuda,greenland-shark,ice-crawler,ice-worm,krill-swarm,mammoth-fossil,mountain-hare,old-sturgeon,parrotfish,prospector-mole,ringed-seal,snow-bunting-archer,snow-ermine,squires-mount,stoat-cutthroat,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus economy,swarm,family:tide,open --anchor arctic-fox-raider,beluga,bowhead-whale,frostbitten-wolverine,gannet-nestweaver,glacier-wolf-pack,glasswing-moth,greenland-shark,ice-crawler,ice-worm,mammoth-fossil,old-sturgeon,ringed-seal,snow-ermine,walrus-icebreaker --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7180 games in 311 s.

- The list (27): Arctic Fox, Rock Ptarmigan, Beetle Battering-Ram, Beluga, Bowhead Whale, Frostbitten Wolverine, Gannet, Glacier Wolf Pack, Glass Octopus, Glasswing Moth, Barracuda, Greenland Shark, Ice Crawler, Ice Worm, Krill, Frozen Mammoth Calf, Mountain Hare, Sturgeon, Parrotfish, Prospector Mole, Ringed Seal, Snow Bunting Archer, Snow Ermine, Squire's Mount, Stoat, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 72-1 skirmish's deck; 72-2 skirmish's deck; 72-3 skirmish's deck; 72-4 skirmish's deck; 72-5 skirmish's deck; 72-6 elite's deck; 72-7 miniboss's deck; reference starter deck under 72-1's field; reference deck (Map 37) under 72-2's field; expected player deck (expectedPlayerDeck) under 72-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); swarm x8; tide x8 | 78% (74%-83%) | 0.3 | 0: 14, 1: 6 | 4x Ice Worm, 4x Krill, 4x Ringed Seal, 3x Mountain Hare, 3x Snow Ermine, 2x Arctic Fox | 13 |
| 2 | open | swarm (15 copies at 0 Lumber); economy (7 resource makers); tide x7 | 78% (73%-83%) | 0.25 | 0: 15, 1: 5 | 4x Gannet, 4x Glasswing Moth, 4x Krill, 3x Barracuda, 3x Snow Ermine, 2x Walrus | 0 |
| 3 | family:tide | swarm (17 copies at 0 Lumber); tide x10; evasion x6 | 73% (68%-78%) | 0.15 | 0: 17, 1: 3 | 4x Glasswing Moth, 4x Krill, 3x Greenland Shark, 3x Mountain Hare, 3x Parrotfish, 3x Snow Ermine | 9 |
| 4 | economy | swarm (14 copies at 0 Lumber); economy (7 resource makers); evasion x6 | 72% (66%-77%) | 0.3 | 0: 14, 1: 6 | 4x Gannet, 4x Ice Worm, 3x Barracuda, 3x Mountain Hare, 3x Snow Ermine, 3x Stoat | 10 |

## Per opponent

| Deck | fight:72-1 | fight:72-2 | fight:72-3 | fight:72-4 | fight:72-5 | fight:72-6 | fight:72-7 | ref:starter | ref:road37 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 79% | 63% | 88% | 71% | 92% | 42% | 83% | 96% | 79% | 92% |
| 2 open | 92% | 67% | 83% | 67% | 75% | 67% | 83% | 88% | 63% | 100% |
| 3 family:tide | 75% | 58% | 83% | 67% | 83% | 58% | 71% | 88% | 54% | 92% |
| 4 economy | 71% | 54% | 71% | 71% | 75% | 71% | 92% | 79% | 67% | 67% |
