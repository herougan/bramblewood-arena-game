# Focused decks: Map 22 Frostbitten Shore (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mfs --pool arctic-tern,bearded-seal,beluga,cave-warlord,greenland-shark,grey-seal-bull,harbor-seal,ice-petrel,lemming-swarm,owl-sentinel,polar-bear,puffin-diver,ringed-seal,walrus-icebreaker --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6880 games in 203 s.

- The list (14): Arctic Tern, Bearded Seal, Beluga, Cave Warlord, Greenland Shark, Grey Seal, Harbor Seal, Snow Petrel, Lemming, Owl Sentinel, Polar Bear, Atlantic Puffin, Ringed Seal, Walrus.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 61-1 skirmish's deck; 61-2 skirmish's deck; 61-3 skirmish's deck; 61-4 skirmish's deck; 61-5 elite's deck; 61-6 elite's deck; 61-7 miniboss's deck; reference starter deck under 61-1's field; reference deck (Map 22) under 61-2's field; expected player deck (expectedPlayerDeck) under 61-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (12 copies at 1+ Lumber, average 0.6); tide x10 | 77% (72%-81%) | 0.6 | 0: 8, 1: 12 | 4x Arctic Tern, 4x Lemming, 4x Ringed Seal, 3x Harbor Seal, 3x Atlantic Puffin, 2x Walrus | 8 |
| 2 | open | big (12 copies at 1+ Lumber, average 0.6); flying x8; tide x6 | 75% (70%-80%) | 0.6 | 0: 8, 1: 12 | 4x Arctic Tern, 4x Bearded Seal, 4x Lemming, 4x Owl Sentinel, 2x Harbor Seal, 2x Walrus | 0 |
| 3 | family:tide | big (12 copies at 1+ Lumber, average 0.6); tide x8 | 73% (68%-79%) | 0.6 | 0: 8, 1: 12 | 4x Arctic Tern, 4x Bearded Seal, 4x Snow Petrel, 4x Lemming, 3x Ringed Seal, 1x Greenland Shark | 8 |

## Per opponent

| Deck | fight:61-1 | fight:61-2 | fight:61-3 | fight:61-4 | fight:61-5 | fight:61-6 | fight:61-7 | ref:starter | ref:road22 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 83% | 88% | 88% | 96% | 79% | 67% | 88% | 88% | 21% | 71% |
| 2 open | 79% | 58% | 63% | 96% | 88% | 79% | 79% | 88% | 33% | 83% |
| 3 family:tide | 58% | 79% | 50% | 88% | 83% | 75% | 75% | 100% | 54% | 71% |
