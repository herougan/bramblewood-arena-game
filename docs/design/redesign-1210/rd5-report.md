# RD5 (2026-12-10): balance pass after the redesign

Owner 12-10 00:23: "redesign, rebalance, reassign ALL the cards". Branch `rd5` (from `redesign-1210`). Cards: the 71 that RD1 / RD2 / RD34 changed or created with obtain map 20 or none (`canonical/cards.json` diffed against batch-1023e; 6 of them are RD34 cards with no list yet). Power = `tools/card_balance.js --v3`, 400 games, basic win rate against the rarity band (RD1's measure), all measured in this session. Results: `docs/balance/rd5/card-power-rd5-2026-12-10.json`; moves `tools/rd5/retunes_2026_12_10.json` (applied by `tools/rd5/apply_2026_12_10.js`, which refuses a cap break at any level).

## Card power: in band / weak / strong
- 71 cards: **24 / 37 / 10 -> 34 / 32 / 5**. In play (65): 22 / 34 / 9 -> 32 / 29 / 4. For scale, all Maps 0-20 cards: 178 / 113 / 120 (the redesign came out weak).

## Retunes (13; stats only, skills kept, inside both caps at Levels 1-10, history line on each card)
- Cut (strong): Myxozoan 2/6 -> 2/4, 72.1 -> 50.5% · Roadrunner 2/7 -> 2/6, 67.8 -> 54.1 · Flashlight Fish 3/8 -> 3/7, 66.5 -> 59.3 · Leopard Slug 2/9 -> 2/8, 67 -> 50
- Lifted (weak): Puddle Hopper 2/4 -> 2/6, 20.8 -> 47.1 · Thorn Shrike 3/4 -> 3/7 (Level 10 Attack step now Health), 23 -> 39.9 · Millipede 3/12 -> 3/14, 40.3 -> 50 · Orb-weaver 2/10 -> 2/11, 37.5 -> 47.5 · Jackrabbit 2/6 -> 2/7, 30.9 -> 35.1 · still weak at the cap: Blowfly Maggots 3/11 -> 5/13, 18.6 -> 25.9 · Border Collie 3/13 -> 3/14, 33.5 -> 37.8 · Bison 3/10 -> 3/11, 37.5 -> 42.6
- Tried and put back: Arabian Oryx (2/9 22%, 2/10 24.5, 2/11 14: Health works against its Desperado), Banana Slug (2/7 / 2/8 / 3/7 all 28-30%: Slow + Taunt), Fungal Colossus (3/15 20.5%).
- Weak with no room under cap 1 (92-100% use), left: Stealth (Roe Deer 11.1, Cuttlefish 12.6, Leafy Sea Dragon 13.6, Glasswing 19.3; see prices), walls (Elder Willow 9.9, Bog Behemoth 25.1, Briarback 33.8), Roosevelt Elk 25.9, Buck Brawler 30.1, Mantis Shrimp 30.7, Conger Eel 35.6, Fiddler Crab 45.5, Cottonmouth 45.8. Within 2 points of the band (noise at 400 games is about 5): Stoat, Electric Ray, Scorpion, Pistol Shrimp; Mudskipper, Kestrel.

## Owner cards (skills kept)
- Tuned: **Red-backed Salamander** 2/6 -> 2/5 (your Nursing 2 kept; the stats were SHAPE1's), 66.9 -> 56.4%.
- Flagged, not tuned: Water Shrew 19.8, Chafer Grub 23, Limpet 24, Black Caiman 30.8, American Alligator 33.3, Nile Crocodile 34.9 test weak at 94-100% of N (the budget prices their skills above what the duel test credits); Wolf Spider 76.3 and Mosquito 62.8 are strong by less than the noise.

## Skill prices: no move
- `run.sh measure` at the road's bramble Health (15): **Stealth 7.27 [5.76, 8.82]** (200 fights) against its price 6.88; **Foraging 1 1.97 [1.44, 2.55]** (700) against 1.68. Both priced right.
- Why Stealth cards test weak: card power plays 30-Health brambles, and a Stealth swing goes to the bramble (worth about x3 at 15: BAL11). On the road Stealth enemies got harder: Strangler Arch (18-2, Glasswing x3) 96 -> 59 (target 80), The Undertow (15-4, Cuttlefish x3) 57 -> 33 (60). Don't buff Stealth cards from card power.
- Flag: `run.sh price` would rewrite 119 entries from older measures (Flying 0 -> 2.96, Speed 2.33 -> 4.14, Shield 0 -> 2.56 ...): not applied.

## Road, Maps 0-20 (151 fights: in band / within 10 / beyond 20)
- rel1209 (before the redesign) **78 / 90 / 24** · rdafter (RD1 + RD2) **76 / 91 / 20** · rd5 (100 games) **77 / 90 / 19**; RD5 moved fights by 1.0 point on average (noise).
- Worst maps (rd5): Smugglers' Grotto (3) -15, Coral Current (14) -13, Clovermead (2) +15, The Mycelium Deep (8) +15.
- Worst fights (rel1209 -> rdafter -> rd5, target): Current Split 14-5 19 -> 16 -> 18 (73) · The Grotto Keeper 3-A-4 21 -> 19 -> 19 (68) · Harvest Mice 2-4 100 -> 100 -> 100 (60) · Sea Turtle Elder's Court 14-8 18 -> 24 -> 24 (60) · The Alligator King 7-8 4 -> 4 -> 7 (40). All were as far off before the redesign. Their enemy decks: 14-5 / 14-8 no redesigned card; 3-A-4 Limpet x4 (owner card, only a Level 6 step changed); 2-4 Buck Brawler x3 + Red-backed Salamander x2; 7-8 Blowfly Maggots x2. Their reference decks: Millipede x1 (Map 14), Medicinal Leech x1 (Map 7), none on Maps 2-3. These need deck swaps (not in this brief).
- The redesign's own moves: Map 9 harder (Quillback Hold 79 -> 35, Rodent Court 74 -> 48, Briar Queen 68 -> 42: enemy Briarback (Taunt -> Guardian), Porcupine, Bison; the reference's Wolf Spider x3 went 3/10 -> 2/8 in RD2); Map 6 easier by 19-22 points (Black Caiman and Nile Crocodile cut in RD1).

## Checks
- Smoke 7 passed. Package (`card-pass|card-pool|budget|lvl|cardpow|skill-cost`): 3 passed, 3 cached, 1 failed as on `redesign-1210` (lvl10 checks 1 and 5: Adder, Common Eider, Level 1 re-fits). cardpow1's budget-fill check (6 cards, failing on `redesign-1210` too) passes after its report was regenerated (`tools/cardpow1/cardpow1_2026_11_16.js`). Card matrix: 0 failures, 68,426 golden diffs (the golden predates the redesign; not updated).
- The 71 cards' ratings (both passes) are folded into `docs/balance/bal25/card-power.json` (`--scope=all --only`), and the build carries them.
