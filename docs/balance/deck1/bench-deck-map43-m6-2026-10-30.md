# Focused decks: Map 43 Wolfsbane Tundra (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m6 --pool arctic-fox-raider,arctic-tern,ashwing-ptarmigan,battlement-heron,beetle-battering-ram,beluga,common-eider,frostbitten-wolverine,frostmoon-howler,glass-octopus,harbor-seal,harp-seal-pup,hedgerow-shrew,icefletch-fox,krill-swarm,mountain-hare,musk-ox-calf,musk-ox-matriarch,polar-bear,ringed-seal,snow-bunting-archer,snow-ermine,snow-owl-sentinel,snowshoe-hare,squires-mount,stoat-cutthroat,trickster-fox,ur-elk,walrus-icebreaker,wolf-spider-mother,wolfsbane-harrier,woodland-caribou,yeti-tracker --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:evasion,open --anchor arctic-fox-raider,arctic-tern,ashwing-ptarmigan,common-eider,frostbitten-wolverine,frostmoon-howler,hedgerow-shrew,icefletch-fox,musk-ox-calf,musk-ox-matriarch,polar-bear,ringed-seal,snow-bunting-archer,snow-owl-sentinel,snowshoe-hare,trickster-fox,ur-elk,walrus-icebreaker,wolfsbane-harrier,woodland-caribou,yeti-tracker --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13574 games in 183 s.

- The list (33): Arctic Fox, Arctic Tern, Rock Ptarmigan, Grey Heron, Beetle Battering-Ram, Beluga, Common Eider, Frostbitten Wolverine, Frostmoon Howler, Glass Octopus, Harbor Seal, Harp Seal, Common Shrew, Icefletch Fox, Krill, Mountain Hare, Musk Ox Calf, Musk Ox Matriarch, Polar Bear, Ringed Seal, Snow Bunting Archer, Snow Ermine, Snowy Owl, Snowshoe Hare, Squire's Mount, Stoat, Trickster Fox, Ür-Elk, Walrus, Wolf Spider, Wolfsbane Harrier, Woodland Caribou, Yeti Tracker.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 17-1 skirmish's deck; 17-2 skirmish's deck; 17-3 skirmish's deck; 17-4 skirmish's deck; 17-5 elite's deck; 17-6 elite's deck; 17-7 elite's deck; 17-8 miniboss's deck; reference starter deck under 17-1's field; reference deck (Map 43) under 17-2's field; expected player deck (expectedPlayerDeck) under 17-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:evasion | swarm (14 copies at 0 Lumber); evasion x10; strike-first x7 | 87% (84%-91%) | 0.3 | 0: 14, 1: 6 | 4x Frostbitten Wolverine, 4x Krill, 4x Snowshoe Hare, 3x Mountain Hare, 3x Snow Ermine, 2x Wolfsbane Harrier | 13 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.5); evasion x7; flying x7 | 83% (79%-87%) | 0.45 | 0: 11, 1: 9 | 4x Common Eider, 4x Snowshoe Hare, 4x Woodland Caribou, 3x Rock Ptarmigan, 3x Harp Seal, 2x Walrus | 8 |
| 3 | open | big (9 copies at 1+ Lumber, average 0.5); strike-first x10; evasion x7 | 82% (78%-86%) | 0.45 | 0: 11, 1: 9 | 4x Common Eider, 4x Snowshoe Hare, 4x Woodland Caribou, 3x Mountain Hare, 3x Squire's Mount, 2x Grey Heron | 0 |
| 4 | swarm | swarm (14 copies at 0 Lumber) | 82% (78%-86%) | 0.3 | 0: 14, 1: 6 | 4x Common Eider, 4x Harp Seal, 4x Yeti Tracker, 3x Frostmoon Howler, 3x Snow Ermine, 2x Walrus | 16 |

## Per opponent

| Deck | fight:17-1 | fight:17-2 | fight:17-3 | fight:17-4 | fight:17-5 | fight:17-6 | fight:17-7 | fight:17-8 | ref:starter | ref:road43 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:evasion | 100% | 75% | 88% | 100% | 100% | 96% | 92% | 71% | 100% | 42% | 96% |
| 2 big | 100% | 67% | 88% | 96% | 100% | 96% | 96% | 54% | 100% | 38% | 79% |
| 3 open | 100% | 88% | 92% | 92% | 96% | 100% | 79% | 54% | 100% | 46% | 58% |
| 4 swarm | 100% | 63% | 88% | 92% | 88% | 100% | 88% | 71% | 100% | 31% | 83% |
