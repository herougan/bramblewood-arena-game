# Focused decks: Map 24 The Scout Camp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mv --pool acorn-pelter-squirrel,anhinga-spearbird,anvil-thrush,blue-ringed-octopus,dust-devil-kestrel,dust-hyena,field-mouse,firetail-trickster,gale-swift,kinkajou-lurker,owl-fletcher,pika-hoarder,pinecone-crossbill,quill-flinger-porcupine,raccoon-bandit,raccoon-warlord,razorbill,seed-cache-squirrel,siege-rhino,skunk-gasser,smoke-raccoon,snow-bunting-archer,snow-leopard,stoat-cutthroat,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acorn-pelter-squirrel,anvil-thrush,field-mouse,firetail-trickster,gale-swift,owl-fletcher,pika-hoarder,pinecone-crossbill,quill-flinger-porcupine,raccoon-bandit,raccoon-warlord,skunk-gasser,smoke-raccoon,snow-leopard --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13020 games in 156 s.

- The list (26): Acorn-pelter Squirrel, Anhinga, Song Thrush, Blue-ringed Octopus, Common Kestrel, Spotted Hyena, Field Mouse, Firetail Trickster, Common Swift, Kinkajou, Owl Fletcher, Pika, Red Crossbill, Quill-flinger Porcupine, Raccoon Bandit, Raccoon Warlord, Razorbill, Grey Squirrel, Armoured Rhino, Skunk Gasser, Smokescreen Raccoon, Snow Bunting Archer, Highland Snow Leopard, Stoat, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 11-A-1 skirmish's deck; 11-A-2 skirmish's deck; 11-A-3 skirmish's deck; 11-A-4 miniboss's deck; reference starter deck under 11-A-1's field; reference deck (Map 24) under 11-A-2's field; expected player deck (expectedPlayerDeck) under 11-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (9 copies at 1+ Lumber, average 0.5); ranged x8 | 86% (81%-91%) | 0.45 | 0: 11, 1: 9 | 4x Acorn-pelter Squirrel, 4x Song Thrush, 4x Quill-flinger Porcupine, 3x Pika, 3x Razorbill, 2x Highland Snow Leopard | 0 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); ranged x11; night x9 | 83% (77%-88%) | 0.4 | 0: 12, 1: 8 | 4x Acorn-pelter Squirrel, 4x Kinkajou, 4x Quill-flinger Porcupine, 3x Song Thrush, 3x Owl Fletcher, 2x Raccoon Bandit | 9 |
| 3 | swarm | swarm (14 copies at 0 Lumber); ranged x9; night x7 | 82% (76%-87%) | 0.3 | 0: 14, 1: 6 | 4x Acorn-pelter Squirrel, 4x Song Thrush, 4x Kinkajou, 3x Owl Fletcher, 3x Pika, 2x Red Crossbill | 9 |
| 4 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (7 resource makers); ranged x6; flying x6 | 73% (66%-79%) | 0.45 | 0: 11, 1: 9 | 4x Song Thrush, 4x Spotted Hyena, 4x Red Crossbill, 3x Blue-ringed Octopus, 3x Raccoon Bandit, 2x Common Kestrel | 16 |

## Per opponent

| Deck | fight:11-A-1 | fight:11-A-2 | fight:11-A-3 | fight:11-A-4 | ref:starter | ref:road24 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 open | 79% | 79% | 83% | 96% | 100% | 67% | 100% |
| 2 big | 79% | 79% | 88% | 83% | 96% | 54% | 100% |
| 3 swarm | 83% | 83% | 71% | 83% | 100% | 50% | 100% |
| 4 economy | 58% | 58% | 71% | 79% | 96% | 46% | 100% |
