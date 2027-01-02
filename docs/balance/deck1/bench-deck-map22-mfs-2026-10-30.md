# Focused decks: Map 22 Frostbitten Shore (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mfs --pool anhinga-spearbird,arctic-tern,bearded-seal,beluga,blue-ringed-octopus,cave-warlord,dust-hyena,great-crested-grebe,greenland-shark,grey-seal-bull,harbor-seal,hoopoe-herald,ice-petrel,krill-swarm,lemming-swarm,owl-sentinel,polar-bear,puffin-diver,ringed-seal,siege-rhino,snow-bunting-archer,stoat-cutthroat,walrus-icebreaker,whale-shark,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor arctic-tern,bearded-seal,beluga,cave-warlord,greenland-shark,grey-seal-bull,harbor-seal,ice-petrel,lemming-swarm,owl-sentinel,polar-bear,puffin-diver,ringed-seal,walrus-icebreaker --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12920 games in 372 s.

- The list (26): Anhinga, Arctic Tern, Bearded Seal, Beluga, Blue-ringed Octopus, Cave Warlord, Spotted Hyena, Grebe, Greenland Shark, Grey Seal, Harbor Seal, Hoopoe, Snow Petrel, Krill, Lemming, Owl Sentinel, Polar Bear, Atlantic Puffin, Ringed Seal, Armoured Rhino, Snow Bunting Archer, Stoat, Walrus, Whale Shark, Wolf Spider, Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 61-1 skirmish's deck; 61-2 skirmish's deck; 61-3 skirmish's deck; 61-4 skirmish's deck; 61-5 elite's deck; 61-6 elite's deck; 61-7 miniboss's deck; reference starter deck under 61-1's field; reference deck (Map 22) under 61-2's field; expected player deck (expectedPlayerDeck) under 61-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); tide x9; swarm x8 | 94% (91%-97%) | 0.25 | 0: 15, 1: 5 | 4x Arctic Tern, 4x Krill, 4x Lemming, 3x Greenland Shark, 3x Hoopoe, 2x Bearded Seal | 9 |
| 2 | open | big (9 copies at 1+ Lumber, average 0.5); tide x11; swarm x10 | 90% (87%-94%) | 0.45 | 0: 11, 1: 9 | 4x Krill, 4x Lemming, 4x Ringed Seal, 3x Arctic Tern, 3x Sea Snake, 2x Wolf Spider | 0 |
| 3 | big | big (9 copies at 1+ Lumber, average 0.5); swarm x11; tide x8 | 88% (84%-92%) | 0.45 | 0: 11, 1: 9 | 4x Krill, 4x Lemming, 4x Ringed Seal, 3x Spotted Hyena, 3x Wolf Spider, 2x Walrus | 6 |
| 4 | family:tide | big (12 copies at 1+ Lumber, average 0.6); tide x14 | 83% (78%-87%) | 0.6 | 0: 8, 1: 12 | 4x Arctic Tern, 4x Harbor Seal, 4x Krill, 3x Beluga, 3x Greenland Shark, 2x Walrus | 13 |

## Per opponent

| Deck | fight:61-1 | fight:61-2 | fight:61-3 | fight:61-4 | fight:61-5 | fight:61-6 | fight:61-7 | ref:starter | ref:road22 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 88% | 92% | 100% | 100% | 100% | 96% | 100% | 71% | 96% |
| 2 open | 88% | 83% | 88% | 96% | 100% | 96% | 100% | 100% | 58% | 92% |
| 3 big | 96% | 88% | 88% | 96% | 92% | 96% | 92% | 96% | 42% | 96% |
| 4 family:tide | 83% | 92% | 83% | 96% | 88% | 92% | 92% | 79% | 33% | 88% |
