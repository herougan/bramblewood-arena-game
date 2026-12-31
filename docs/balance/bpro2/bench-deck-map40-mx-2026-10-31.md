# Focused decks: Map 40 Volcano Lair (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mx --pool barrow-leech-bat,basalt-boar,caldera-wyrm,cataphract-destrier,cave-pseudoscorpion,cinder-hornet,eagle-sharpshooter,ember-revenant,granite-ox-golem,komodo-warlord,magma-titan,obsidian-scorpion,quarry-mole,thunder-lizard,ur-elk,vampire-bat --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:flying,family:bleed,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6650 games in 93 s.

- The list (16): Common Vampire Bat, Wild Boar, The Caldera Komodo, Barded Horse, Pseudoscorpion, European Hornet, Quivered Eagle, Cassowary, Gaur, Komodo Dragon, Cape Buffalo, Obsidian Scorpion, European Mole, Thunder Lizard, Ür-Elk, Vampire Bat.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-B-1 skirmish's deck; 20-B-2 skirmish's deck; 20-B-3 skirmish's deck; 20-B-4 worldboss's deck; reference starter deck under 20-B-1's field; reference deck (Map 40) under 20-B-2's field; expected player deck (expectedPlayerDeck) under 20-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | poison x7; flying x7 | 69% (63%-75%) | 0.85 | 0: 7, 1: 9, 2: 4 | 4x Pseudoscorpion, 4x European Hornet, 4x European Mole, 3x Obsidian Scorpion, 3x Vampire Bat, 2x Wild Boar | 0 |
| 2 | family:flying | flying x11; poison x7 | 61% (55%-68%) | 0.95 | 0: 7, 1: 7, 2: 6 | 4x Common Vampire Bat, 4x Pseudoscorpion, 4x European Hornet, 3x Obsidian Scorpion, 3x Vampire Bat, 2x Cassowary | 6 |
| 3 | big | big (8 copies at 3+ Lumber, average 1.8); poison x11; cleave x9 | 52% (45%-59%) | 1.75 | 0: 7, 1: 3, 2: 2, 3: 4, 4: 4 | 4x Barded Horse, 4x Pseudoscorpion, 4x Komodo Dragon, 3x Obsidian Scorpion, 3x Vampire Bat, 2x Cassowary | 10 |
| 4 | family:bleed | big (9 copies at 3+ Lumber, average 1.8); poison x8; bleed x8 | 39% (32%-46%) | 1.75 | 0: 7, 2: 4, 3: 9 | 4x Pseudoscorpion, 4x European Hornet, 4x Komodo Dragon, 4x Cape Buffalo, 3x Vampire Bat, 1x The Caldera Komodo | 9 |

## Per opponent

| Deck | fight:20-B-1 | fight:20-B-2 | fight:20-B-3 | fight:20-B-4 | ref:starter | ref:road40 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 open | 67% | 67% | 58% | 88% | 100% | 25% | 79% |
| 2 family:flying | 63% | 75% | 42% | 75% | 92% | 21% | 63% |
| 3 big | 58% | 58% | 38% | 63% | 88% | 25% | 38% |
| 4 family:bleed | 38% | 38% | 29% | 46% | 71% | 4% | 46% |
