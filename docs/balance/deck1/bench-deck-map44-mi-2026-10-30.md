# Focused decks: Map 44 The Ice Hollow (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mi --pool arc-bat,arctic-cod,arctic-fox-raider,badger-berserker,battlement-heron,beetle-battering-ram,beluga,chipmunk-hoarder,dormouse,frostmoon-howler,glacier-yak,glass-octopus,glow-worm,greenland-shark,harbor-seal,harp-seal-pup,ice-crawler,ice-crevasse-wolf,ice-petrel,ice-worm,krill-swarm,lemming-swarm,lone-grey-wolf,moon-jelly,musk-ox-calf,pincushion-urchin,ringed-seal,riptide-eel,shoal-shark,snow-ermine,squires-mount,stoat-cutthroat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus swarm,family:tide,family:evasion,open --anchor arc-bat,arctic-cod,arctic-fox-raider,badger-berserker,beluga,chipmunk-hoarder,dormouse,glacier-yak,glow-worm,greenland-shark,ice-crawler,ice-crevasse-wolf,ice-petrel,ice-worm,lemming-swarm,moon-jelly,pincushion-urchin,ringed-seal,riptide-eel,shoal-shark,snow-ermine --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13120 games in 226 s.

- The list (33): Arc Bat, Arctic Cod, Arctic Fox, Badger, Grey Heron, Beetle Battering-Ram, Beluga, Chipmunk Hoarder, Dormouse, Frostmoon Howler, Yak, Glass Octopus, Glow-worm, Greenland Shark, Harbor Seal, Harp Seal, Ice Crawler, Ice-Crevasse Wolf, Snow Petrel, Ice Worm, Krill, Lemming, Lone Grey Wolf, Moon Jelly, Musk Ox Calf, Pincushion Urchin, Ringed Seal, Riptide Eel, Shoal Shark, Snow Ermine, Squire's Mount, Stoat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 17-A-1 skirmish's deck; 17-A-2 skirmish's deck; 17-A-3 skirmish's deck; 17-A-5 skirmish's deck; 17-A-6 skirmish's deck; 17-A-7 elite's deck; 17-A-4 miniboss's deck; reference starter deck under 17-A-1's field; reference deck (Map 44) under 17-A-2's field; expected player deck (expectedPlayerDeck) under 17-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | swarm (18 copies at 0 Lumber); swarm x11; tide x8 | 86% (82%-90%) | 0.1 | 0: 18, 1: 2 | 4x Krill, 4x Lemming, 4x Moon Jelly, 3x Frostmoon Howler, 3x Snow Ermine, 2x Squire's Mount | 7 |
| 2 | open | swarm (17 copies at 0 Lumber); swarm x11 | 85% (81%-90%) | 0.15 | 0: 17, 1: 3 | 4x Ice Crawler, 4x Krill, 4x Lemming, 3x Frostmoon Howler, 3x Ice-Crevasse Wolf, 2x Snow Ermine | 0 |
| 3 | swarm | swarm (15 copies at 0 Lumber); swarm x8; tide x8 | 85% (81%-89%) | 0.25 | 0: 15, 1: 5 | 4x Ice Crawler, 4x Krill, 4x Lemming, 4x Ringed Seal, 3x Snow Ermine, 1x Grey Heron | 6 |
| 4 | family:evasion | swarm (15 copies at 0 Lumber); tide x9; swarm x8 | 77% (71%-82%) | 0.25 | 0: 15, 1: 5 | 4x Arctic Cod, 4x Harp Seal, 4x Ice Worm, 3x Harbor Seal, 3x Snow Ermine, 2x Riptide Eel | 18 |

## Per opponent

| Deck | fight:17-A-1 | fight:17-A-2 | fight:17-A-3 | fight:17-A-5 | fight:17-A-6 | fight:17-A-7 | fight:17-A-4 | ref:starter | ref:road44 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 92% | 88% | 71% | 79% | 88% | 83% | 92% | 100% | 75% | 92% |
| 2 open | 75% | 83% | 83% | 79% | 79% | 79% | 96% | 100% | 83% | 96% |
| 3 swarm | 92% | 75% | 79% | 83% | 88% | 83% | 83% | 100% | 67% | 100% |
| 4 family:evasion | 83% | 75% | 79% | 71% | 79% | 71% | 67% | 100% | 58% | 83% |
