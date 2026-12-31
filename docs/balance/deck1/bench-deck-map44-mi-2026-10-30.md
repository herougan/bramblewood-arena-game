# Focused decks: Map 44 The Ice Hollow (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mi --pool arc-bat,arctic-cod,arctic-fox-raider,badger-berserker,battlement-heron,beetle-battering-ram,beluga,chipmunk-hoarder,dormouse,frostmoon-howler,glacier-yak,glass-octopus,glow-worm,greenland-shark,harbor-seal,harp-seal-pup,ice-crawler,ice-crevasse-wolf,ice-petrel,ice-worm,krill-swarm,lemming-swarm,lone-grey-wolf,moon-jelly,musk-ox-calf,pincushion-urchin,ringed-seal,riptide-eel,shoal-shark,snow-ermine,squires-mount,stoat-cutthroat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus swarm,family:tide,family:evasion,open --anchor arc-bat,arctic-cod,arctic-fox-raider,badger-berserker,beluga,chipmunk-hoarder,dormouse,glacier-yak,glow-worm,greenland-shark,ice-crawler,ice-crevasse-wolf,ice-petrel,ice-worm,lemming-swarm,moon-jelly,pincushion-urchin,ringed-seal,riptide-eel,shoal-shark,snow-ermine --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13060 games in 283 s.

- The list (33): Arc Bat, Arctic Cod, Arctic Fox, Badger, Grey Heron, Beetle Battering-Ram, Beluga, Chipmunk Hoarder, Dormouse, Frostmoon Howler, Yak, Glass Octopus, Glow-worm, Greenland Shark, Harbor Seal, Harp Seal, Ice Crawler, Ice-Crevasse Wolf, Snow Petrel, Ice Worm, Krill, Lemming, Lone Grey Wolf, Moon Jelly, Musk Ox Calf, Pincushion Urchin, Ringed Seal, Riptide Eel, Shoal Shark, Snow Ermine, Squire's Mount, Stoat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 17-A-1 skirmish's deck; 17-A-2 skirmish's deck; 17-A-3 skirmish's deck; 17-A-5 skirmish's deck; 17-A-6 skirmish's deck; 17-A-7 elite's deck; 17-A-4 miniboss's deck; reference starter deck under 17-A-1's field; reference deck (Map 44) under 17-A-2's field; expected player deck (expectedPlayerDeck) under 17-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber); swarm x9; tide x8 | 87% (83%-91%) | 0.2 | 0: 16, 1: 4 | 4x Ice Crawler, 4x Krill, 4x Lemming, 4x Ringed Seal, 3x Snow Ermine, 1x Ice Worm | 13 |
| 2 | family:tide | swarm (18 copies at 0 Lumber); swarm x12; tide x8 | 80% (76%-85%) | 0.1 | 0: 18, 1: 2 | 4x Arctic Cod, 4x Krill, 4x Lemming, 3x Harp Seal, 3x Snow Ermine, 2x Beetle Battering-Ram | 11 |
| 3 | family:evasion | swarm (14 copies at 0 Lumber); evasion x9; swarm x8 | 78% (73%-83%) | 0.3 | 0: 14, 1: 6 | 4x Ice Worm, 4x Krill, 3x Arctic Fox, 3x Harbor Seal, 3x Harp Seal, 3x Snow Ermine | 11 |
| 4 | open | swarm (17 copies at 0 Lumber) | 74% (69%-79%) | 0.15 | 0: 17, 1: 3 | 4x Chipmunk Hoarder, 4x Glow-worm, 4x Krill, 3x Glass Octopus, 3x Snow Ermine, 2x Harp Seal | 0 |

## Per opponent

| Deck | fight:17-A-1 | fight:17-A-2 | fight:17-A-3 | fight:17-A-5 | fight:17-A-6 | fight:17-A-7 | fight:17-A-4 | ref:starter | ref:road44 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 79% | 88% | 83% | 92% | 75% | 83% | 100% | 71% | 100% |
| 2 family:tide | 75% | 71% | 58% | 83% | 79% | 79% | 88% | 100% | 71% | 100% |
| 3 family:evasion | 75% | 79% | 71% | 50% | 88% | 75% | 71% | 100% | 75% | 100% |
| 4 open | 67% | 75% | 54% | 71% | 71% | 58% | 83% | 100% | 58% | 100% |
