# Focused decks: Map 43 Wolfsbane Tundra (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m6 --pool arctic-fox-raider,arctic-tern,ashwing-ptarmigan,common-eider,frostbitten-wolverine,frostmoon-howler,hedgerow-shrew,icefletch-fox,musk-ox-matriarch,polar-bear,ringed-seal,snow-bunting-archer,snow-owl-sentinel,snowshoe-hare,trickster-fox,ur-elk,walrus-icebreaker,wolfsbane-harrier,woodland-caribou,yeti-tracker --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7546 games in 128 s.

- The list (20): Arctic Fox, Arctic Tern, Rock Ptarmigan, Common Eider, Frostbitten Wolverine, Frostmoon Howler, Common Shrew, Icefletch Fox, Musk Ox Matriarch, Polar Bear, Ringed Seal, Snow Bunting Archer, Snowy Owl, Snowshoe Hare, Trickster Fox, Ür-Elk, Walrus, Wolfsbane Harrier, Woodland Caribou, Yeti Tracker.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 17-1 skirmish's deck; 17-2 skirmish's deck; 17-3 skirmish's deck; 17-4 skirmish's deck; 17-5 elite's deck; 17-6 elite's deck; 17-7 elite's deck; 17-8 miniboss's deck; reference starter deck under 17-1's field; reference deck (Map 43) under 17-2's field; expected player deck (expectedPlayerDeck) under 17-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1+ Lumber, average 0.5); flying x10; evasion x7 | 84% (80%-87%) | 0.45 | 0: 11, 1: 9 | 4x Common Eider, 4x Snow Bunting Archer, 4x Snowshoe Hare, 3x Arctic Tern, 3x Rock Ptarmigan, 2x Walrus | 13 |
| 2 | family:evasion | big (9 copies at 1+ Lumber, average 0.5); evasion x10; tide x7 | 77% (73%-81%) | 0.45 | 0: 11, 1: 9 | 4x Common Eider, 4x Snowshoe Hare, 3x Arctic Fox, 3x Rock Ptarmigan, 3x Frostmoon Howler, 3x Ringed Seal | 13 |
| 3 | swarm | swarm (14 copies at 0 Lumber); evasion x7; strike-first x7 | 75% (71%-79%) | 0.3 | 0: 14, 1: 6 | 4x Common Eider, 4x Common Shrew, 4x Snowshoe Hare, 3x Arctic Fox, 3x Woodland Caribou, 2x Arctic Tern | 11 |
| 4 | open | big (13 copies at 1+ Lumber, average 0.7); evasion x9; flying x7 | 66% (61%-71%) | 0.65 | 0: 7, 1: 13 | 4x Common Eider, 4x Frostbitten Wolverine, 4x Icefletch Fox, 3x Arctic Fox, 3x Arctic Tern, 2x Polar Bear | 0 |

## Per opponent

| Deck | fight:17-1 | fight:17-2 | fight:17-3 | fight:17-4 | fight:17-5 | fight:17-6 | fight:17-7 | fight:17-8 | ref:starter | ref:road43 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 83% | 96% | 96% | 100% | 96% | 75% | 71% | 100% | 13% | 92% |
| 2 family:evasion | 96% | 71% | 92% | 92% | 96% | 96% | 71% | 58% | 96% | 4% | 79% |
| 3 swarm | 96% | 63% | 83% | 92% | 100% | 96% | 67% | 54% | 100% | 0% | 79% |
| 4 open | 92% | 54% | 83% | 79% | 83% | 83% | 54% | 46% | 100% | 0% | 50% |
