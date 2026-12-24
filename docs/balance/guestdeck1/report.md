# GUESTDECK1: the road's reference deck vs what a new player owns (Maps 0-5)

2026-12-24. Read-only on game code: checkout `/home/claude/bramblewood-arena-game` @ 0415534e4. Every number below comes from runs in this session; data and scripts in `/home/claude/briefs/guestdeck1/` (`collections.json`, `map0.json` .. `map5.json`, `collect.js`, `search.js`, `walk20.js`, `decode.js`).

**Pilot (all three decks):** the game's `simulateReferenceFight` (Smart CPU on your side, the map's CPU level opposite, the Map reference's level: Lv 0 to Map 10, so each card at its own level; no leader), measured on seeds 9100 + 37g, 100 games a fight (Maps 4-5: 60; about ±10-12 points). Deck search: card-pass fill, stat fill, the e2e guest's deck and Map 1's best as starting decks, then 40 one-swap trials (Maps 4-5: 24) scored on seeds 4100, 12 games a fight (Maps 4-5: 10). `nice -n 10`; the machine ran at load 7-15 from other work.

## 1. What a new player holds (Otters, takes every reward)

Method: the economy walk (`tools/opt/ref5_prog.js walk`: first clears, reward cards, first-clear pack cards, base track, end-of-map and free packs, faction track, level track, Trail), 10 players (`bal24-1..10`), with three fixes in my process only: no Base card unless given (PG 2026-10-23: one copy each, `isUnlimitedCard` false, `deckCopyLimit` caps at owned copies); the real starting deck (`starterDeckParts('otters')`, the 14 cards the e2e guest got); the tutorial's 3 + 3 faction cards. Guest: no bought packs (REL1-2 / ECON2B-5); the walk buys none before Map 5 anyway.

| Arriving at | Copies (median, range) | Distinct |
|---|---|---|
| Map 0 | 20 (14 starter singles + Rivergate Recruit 2, Shell-Cracker 3, Otter Ferryman 1) | 17 |
| Map 1 | 39 (39-41) | 23 |
| Map 2 | 65 (64-67) | 42 |
| Map 3 | 81 (80-83) | 53 |
| Map 4 | 102 (101-105) | 70 |
| Map 5 | 125 (124-129) | 81 |

Of the Map reference's 20 copies, the middle player holds: Map 1: 2 (Fleetfoot'd 1, Burrow Rabbit 1); Maps 2-4: 2; Map 5: 3; Map 10: 4; Map 15: 6; Map 20: 9 (`walk20.js`, bought packs included from Map 5). Crimson Recruit (the Hummingbirds' starter; an Otters pick never gets it), Tunnel Ant (Rare, cap 3) and Bee Drone are on no map list: 0 of 10 players hold them at Map 5 (one Bee Drone in one player). Bee Drone x4 sits in every reference deck of Maps 1-21 and no player holds one at Map 20.

**The e2e flow** (save at Map 1's boss, copies dated by their uid): 20 after the tutorial, 40 on reaching Map 1 (the walk: 39-41), so the reward plumbing matches. What it missed:
- House Cat: 0-2's first clear pays the faction pack instead (`firstFactionPack`); the card pays on a replay at rank B. The flow never replayed.
- 1-2 (rank E) and 1-3 (rank C) paid no first-clear card (a Common asks B); 1-3's bug egg is unhatched.
- 536 Maple Leaves unspent: a guest can't buy packs (signed in: about 6 Hedgerow Pouches, random Pack 1 cards, never the three reference cards above).
- Its deck: the starter with one Camp swap (2 of 5 Rivergate Recruits, 1 of 3 Ferrymen, no Grebes, Shrews, Elder Willow, Thorn Shrike or Cricket Drummer). Its 1.5% is the starter's number, not the collection's.
- It did collect the tutorial grants, the 0-2 faction pack, Map 0's end rewards, the faction track and the level track.

## 2. How the protocol builds the reference, and what it assumes

`docs/evaluation-protocol.md` section 2: Maps 1-24 are "Base cards plus every earlier main map's rewards, no packs", built by `skirmish_pass.js decks --pool=road`. `ownedAt` (lines 140-146) counts every Base-source card as owned, and `cap` (line 152) allows 4 copies of anything owned. So a one-copy reward counts 4 times. That was the rule before PG (2026-10-23); since then Base cards come one copy each and only the 14 starter cards are given. Map 1's deck also breaks the copy ladder (4 Tunnel Ants, a Rare, cap 3). Map 0 plays `WINRATE_REF_DECKS.starter` (Otter Centurion, Sparrow Chick, 3 Honey Bees, 3 Minnows), not the starting deck PG builds. Every other reference inherits the same walk: BAL24 ladder, REF6, prog, pool, Fave, and `--pool=walk` for Maps 25-50 (`ref5_prog.js` lines 144-149: "every Base card unlimited"). SKPREM1-2 (12-14) still says "Base cards every player already holds". **So yes: the yardstick assumes cards a player can't have.**

## 3. Win rates: the real collection's best deck / Map reference / e2e guest deck (target)

| Map | Fights |
|---|---|
| 0 | 0-1 100/93 (90); 0-2 82/63 (75); 0-3 65/56 (60); 0-4 22/31 (45) |
| 1 | 1-1 98/100/94 (90); 1-2 79/95/60 (80); 1-3 47/81/10 (85); 1-4 36/84/12 (80); 1-5 Thistle Baron 9/38/3 (40) |
| 2 | 2-1 26/90/39 (90); 2-2 45/79/9 (80); 2-3 Hermit Row 10/73/3 (70); 2-4 22/58/4 (60); 2-5 Old Shell 6/45/0 (40) |
| 3 | 1-A-1 69/88/26 (90); 1-A-2 92/86/86 (80); 1-A-3 17/82/3 (70); 1-A-4 88/54/49 (60); 1-A-5 14/45/6 (40) |
| 4 | 2-A-1 92/93; 2-A-2 63/93 (84); 2-A-3 53/80 (78); 2-A-4 55/80 (72); 2-A-5 30/68 (66); 2-A-6 53/55 (60); 2-A-7 20/40 (40) |
| 5 | 3-1 72/95 (90); 3-2 72/88 (84); 3-3 33/78 (78); 3-4 28/75 (72); 3-5 13/60 (66); 3-6 10/65 (60); 3-7 Gannet Queen 2/35 (40) |

All 33 fights on Maps 0-5: the Map reference has 28 in band and 0 beyond 20 (as tuned). The real best deck has **6 in band, 7 within 10 and 21 beyond 20** (20 of those too hard), with a mean gap of -24 points. The e2e numbers reproduce: Thistle Baron ref 38 (theirs 36.5), guest deck 3 (1.5). A collection's best deck lifts it to 9.

Caveats: the search is short, so better decks may exist, but the gaps are 20-60 points on 20 fights. The collection is an upper bound for a struggling player: it assumes every rank gate is passed (Map 1's elite cards ask S, and this deck wins 1-5 9%) and the 0-2 replay. It is the consensus of 10 walks (cards at least 6 hold, the middle copies; Map 2: 59 copies against a median of 65 per player). Side maps are not measured.

## 4. The cheapest fix that keeps the bands meaningful

- **(a) Give the reference cards earlier: no.** Map 1 alone would need 18 extra copies, including 4 of the other faction's starter and 4 of a Rare capped at 3. Every later deck holds 4 copies of one-copy rewards (Driftwood Crab, Lodge Engineer, Salvager...). That breaks PG's one-copy start and the faction split.
- **(c) Soften the early fights alone: no.** Measured against the old deck, the next road pass reads them as too easy and hardens them back; tuned by hand, the bands stop describing any deck.
- **(b) Fix the reference to the real collection, then retune: yes.** Steps:
  1. `ref5_prog.js` walk: Base cards only as given, plus the PG starting deck and the tutorial's faction cards.
  2. Rebuild Maps 0-24 with `skirmish_pass decks --pool=walk`, the copies-held method already used for Maps 25-50.
  3. Road check Maps 0-20, then the usual curve retune for the fights that come out too hard (expect about 20 of Maps 0-5's 33 beyond 20).

  The owner's bands stay as set and finally read a deck a player can build. Flag: gaps of 40-60 points (1-A-3, 2-3, 3-6) may not close with swaps alone, so Shield / Health or deck-size moves need a call. Later: rebuild the BAL24 / REF6 / prog / Fave pools on the fixed walk.

### Proposed decision (DONE, Claude's balance call)

**GUESTDECK1-1. The road's new-player deck becomes one a player can build.** Maps 0-24's reference decks predate PG (10-23): every Base card counted as owned, 4 copies of each one-copy reward. A new player holds 2-3 of their 20 copies on Maps 1-5, and nobody holds Bee Drone (x4 on Maps 1-21). A real collection's best deck misses 20 of Maps 0-5's 33 fights by 20+ points (too hard). Chosen: fix the walk (Base cards as given, the real starting deck), rebuild Maps 0-24 with `decks --pool=walk`, retune what comes out too hard. Not chosen: 4 copies early, or softening fights against the old deck.
