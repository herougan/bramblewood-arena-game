# Focused decks: Map 24 The Scout Camp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mv --pool acorn-pelter-squirrel,anvil-thrush,field-mouse,firetail-trickster,gale-swift,owl-fletcher,pika-hoarder,pinecone-crossbill,quill-flinger-porcupine,raccoon-bandit,raccoon-warlord,skunk-gasser,smoke-raccoon,snow-leopard --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7000 games in 102 s.

- The list (14): Acorn-pelter Squirrel, Song Thrush, Field Mouse, Firetail Trickster, Common Swift, Owl Fletcher, Pika, Red Crossbill, Quill-flinger Porcupine, Raccoon Bandit, Raccoon Warlord, Skunk Gasser, Smokescreen Raccoon, Highland Snow Leopard.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 11-A-1 skirmish's deck; 11-A-2 skirmish's deck; 11-A-3 skirmish's deck; 11-A-4 miniboss's deck; reference starter deck under 11-A-1's field; reference deck (Map 24) under 11-A-2's field; expected player deck (expectedPlayerDeck) under 11-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1+ Lumber, average 0.5); ranged x11; flying x7 | 79% (73%-84%) | 0.45 | 0: 11, 1: 9 | 4x Acorn-pelter Squirrel, 4x Song Thrush, 4x Red Crossbill, 3x Firetail Trickster, 3x Owl Fletcher, 2x Highland Snow Leopard | 8 |
| 2 | open | big (9 copies at 1+ Lumber, average 0.5); ranged x7 | 77% (72%-83%) | 0.45 | 0: 11, 1: 9 | 4x Song Thrush, 4x Field Mouse, 4x Quill-flinger Porcupine, 3x Firetail Trickster, 3x Owl Fletcher, 2x Highland Snow Leopard | 0 |
| 3 | swarm | swarm (15 copies at 0 Lumber); ranged x7 | 73% (68%-79%) | 0.25 | 0: 15, 1: 5 | 4x Acorn-pelter Squirrel, 4x Song Thrush, 4x Field Mouse, 3x Owl Fletcher, 3x Skunk Gasser, 2x Highland Snow Leopard | 7 |
| 4 | economy | big (9 copies at 1+ Lumber, average 0.6); economy (6 resource makers); ranged x7; economy x6 | 70% (63%-76%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Acorn-pelter Squirrel, 4x Song Thrush, 3x Firetail Trickster, 3x Quill-flinger Porcupine, 3x Raccoon Bandit, 3x Raccoon Warlord | 10 |

## Per opponent

| Deck | fight:11-A-1 | fight:11-A-2 | fight:11-A-3 | fight:11-A-4 | ref:starter | ref:road24 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 big | 75% | 79% | 92% | 75% | 100% | 33% | 96% |
| 2 open | 83% | 63% | 88% | 75% | 96% | 38% | 100% |
| 3 swarm | 71% | 46% | 79% | 92% | 100% | 33% | 92% |
| 4 economy | 58% | 67% | 71% | 58% | 96% | 42% | 96% |
