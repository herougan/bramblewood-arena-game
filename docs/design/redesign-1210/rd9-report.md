# RD9 (2026-12-11): the redesigned cards outside their card power band, by numbers only

Branch `redesign-1210` (preview, not main). Input: `docs/balance/card-balance.json` (full run 2026-12-11, 100 games) and `card-power-rd-2026-12-11.txt` (82 changed cards: 40 in band, 20 strong, 21 weak). Rules: the owner's redesigns are gameplay-first; skills stay, numbers move; the budget is a guide (owner 2026-12-06 11:30, FOLD9-1).

Method: `tools/card_balance.js --only=<ids>`, 100 games, basic win rate against the rarity band (seeds 7700 + 131g, the full run's). Variants were tried side by side, then the final set was re-measured on the real cards (with the advanced pass): `docs/balance/rd9/card-balance-rd9-final-2026-12-11.json`. Moves, history and every variant tried: `tools/rd9/retunes_2026_12_11.json`, applied by `tools/rd9/apply_2026_12_11.js`, which writes a dated history line on each card. The tool refuses a card under 60% of N at any level, and refuses a cap break without a recorded reason.

Lever order:
1. A stat cut, if the card stays inside the budget band (60-100% of N) at Levels 1-10.
2. Otherwise Cost +1 with the card's stats. The duel test and the budget then agree.
3. Level 10 moves with Level 1, because the levelBonus steps are deltas.

## Too strong -> in band (18 of 20)
| Card | Power | Change |
|---|---|---|
| Hoatzin (unc.) | 100 -> 59 | Cost 0 -> 1 (stat cuts in band fell under 60% of N) |
| Spectral Tarsier | 99 -> 49 | Cost 1, 3/10 -> 3/8 (2/6 at Cost 0 read 52 but sat at 59% of N at Level 5) |
| Prospector Mole | 99 -> 57 | Cost 0 -> 1 |
| Aye-aye Prowler | 99 -> 49 | Cost 1, 3/8 -> 3/6 |
| Cave Olm | 98 -> 51 | 3/8 -> 2/6 |
| Tusked Vanguard (rare) | 95 -> 59 | 4/8 -> 2/8 |
| Rockslide Ram (unc.) | 91 -> 51 | Cost 1 -> 2 (every stat or Wait cut read 76-86) |
| Ember Jackal (rare) | 91 -> 70 | 3/8 -> 2/8 |
| Bullet Ant Sentry | 91 -> 44 | Cost 0 -> 1 |
| Pinecone Crossbill | 88 -> 43 | Cost 0 -> 1 (Arrow 1 / Freeze 25% read 67-80) |
| Frostbitten Wolverine (unc.) | 78 -> 53 | 3/10 -> 2/10 |
| Red-backed Salamander (owner) | 76 -> 58 | 2/5 -> 2/4, Nursing 2 kept |
| Myxozoan | 74 -> 47 | 2/4 -> 1/6 |
| Roadrunner Courier | 73 -> 57 | 2/6 -> 2/4 |
| Cinder Stoker | 72 -> 50 | 3/6 -> 2/7 |
| Glow-worm | 65 -> 46 | 3/7 -> 3/6 |
| Swift Fox | 61 -> 47 | 3/6 -> 2/6 (out of play; over cap 1 before and after: 125% -> 95-114%) |
| Mangrove Mudskipper | 61 -> 54 | 2/7 -> 2/6 |

**Put back after the road check (2):**
- **Bog Leech** (75%, uncommon 45-68). Only Attack moves it: 1/7-1/16 read 46-56%, Cost 1 reads 34%. It is the Map 6 boss reward, held in the road's reference decks (Maps 7-11, 1 copy) and in Map 6 / 6-A enemy decks (2-4 copies). At 1/11, on both seed sets (9100 / 5100), 6-A-2 and 6-A-3 turned easy (+12.5 / +15) and 7-2, 7-5, 7-7 and 7-8 turned too hard (-5 to -7). The v3 measure (400 games, RD5) reads it in band (67.5%). Nerf it together with a retune of those fights.
- **Wolf Spider Mother** (owner, 78%, rare 52-75). 1/8 read 66%; 2/8 with Brood 1 read 50%. It is within noise of the band (v3: 76.3%). The reference decks hold 3 copies (Maps 9-11, 19), and at 1/8, 9-5 and 9-6 turned too hard on both seed sets.

## Too weak -> in band (10 of 12 asked)
| Card | Power | Change | Budget |
|---|---|---|---|
| Pale Oryx (unc.) | 32 -> 46 | 2/10 -> 3/9 | inside (91-100%) |
| Roosevelt Elk (unc.) | 36 -> 47 | 4/11 -> 5/12; Inspiring 2 at Level 9, Level 10 step Health | over cap 1 (98-111%) |
| Mantis Shrimp (rare) | 38 -> 53 | 4/12 -> 5/13; Level 6 Attack step dropped | over (99-108%) |
| Electric Ray (unc.) | 42 -> 46 | 2/7 -> 2/8; Electricity 3 at Level 8, Health step at 9 | inside (90-99%) |
| Scree Goat (unc.) | 43 -> 51 | 4/12 -> 4/13 | inside |
| Willow-o'-wisp (unc.) | 43 -> 47 | 2/9 -> 2/10 | inside (87-100%) |
| Conger Eel (unc.) | 44 -> 53 | 2/6 -> 2/7 | over at Level 7 only (102%: its Fry grows there) |
| Fumarole Ibex (rare) | 44 -> 65 | 3/10 -> 3/13; Pounce 4 at Level 5 | over (98-107%) |
| Kamchatka Bear (v. rare) | 45 -> 62 | 4/16 -> 5/16; Level 4 Attack step dropped (Level 10 stays 6/20) | over at Level 1 (103%), inside after |
| Lone Grey Wolf (v. rare) | 55 -> 63 | 5/12 -> 5/13 | inside |

- Cost-2 cards (Elk, Shrimp, Bear) are played in 47 of 100 test games, so their rates carry about ±14.
- The over-cap cards are recorded on the pipeline's owner-card list (`tools/pipeline/config.json`, refit.ownerCards and ownerWhy) so no refit takes them back. `tests/budget2` and `tests/card-pass` honour RD9's `over` entries on that list, as they do FOLD9b's. Why the budget misses them: the duel test credits Overwhelm, Stun on Hit + Pierce, Pounce / Mountain Climber / Loyal and Pounce / Siege below their prices.
- No skill price moved: no measure was run for these skills.

**Left (asked):**
- **Thunder Lizard:** 0% is a test artefact. The v2 filler has no Lumber, so the cost-3 card was played in 2 of 100 games. The v3 test (Lumber filler, 400 games) plays it 177 times and reads 44.4% (epic band 62-87), in line with the other cost-3+ cards there (median about 50, nearly all under their bands). Not changed (`docs/balance/rd9/card-power-v3-thunder-lizard-2026-12-11.json`).
- **Compost Grub (owner, baby):** the test plays its printed Level 0 card (1/5, 33%). Its Level 1 form (2/5 + Hatchling) reads 62%. Not changed.

**Not touched (test-board limits):** Stealth cards (Cuttlefish Illusionist, Leaf Chameleon, Leafy Sea Dragon, Roe Deer, Glasswing Butterfly) and Guardian walls (Border Collie, Cypress Root Lurker, Musk Ox Matriarch, Coral Polyp Colony). They read weak on the 30-Health test board but are priced on the road (RD5).

## Owner cards
- Red-backed Salamander: one Health off; Nursing 2 kept.
- Wolf Spider Mother: put back (above).
- Compost Grub: no change.
- No band needed a skill change.

## Road, Maps 0-20 (151 fights)
- **Measured:** the maps whose fights hold a changed card (mtut, 2, 10, 11, 12, 13, 15, 19, 20), at 100 games on seeds 9100 (tag `rd9`, the status) and 5100 (`rd9-s5100`, against `rd9-old5100` with the pre-RD9 cards). Every other map is unchanged and keeps its rd8 / rd7 row.
- **Result:** 114 / 132 / 3 -> **115 / 132 / 3** in band / within 10 / beyond 20 (`node tools/road50/status.js rd7 rd8 rd9`).
- **Moves from the cards (2-seed mean):** 10-4 69.5 -> 75 (into the middle of its band); 20-4 75.5 -> 68.5 and 20-5 74.5 -> 67.5 (Pale Oryx 3/9); 12-3 and 12-4 harder (Electric Ray 2/8).
- **Enemy decks (RD7's rules: swaps from the fight's list; leaders, showcase, first-clear cards and size kept; kept only if 120 games on 9100 and 5100 both close the gap by 2+):**
  - 12-3 Kingfisher Dive: Electric Ray -1, Leafy Sea Dragon +1. 68.3 / 73.3 -> 70.8 / 79.2 (target 78).
  - 12-4 Root Curtains: Electric Ray -1, Horseshoe Crab +1. 55 / 51.7 -> 60.8 / 60.8 (target 62). Nutria or Ironclaw x2 read closer but break K14.
  - Final decks: `docs/balance/rd9-fixes-final.jsonl`.
- **Noted, not moved:** 20-4 Meerkat Warrens reads 69 at 100 games (band from 69.1) but 71.7 / 70.8 at 120 games on both seeds; Pale Oryx -1 made it worse.
- **First try (with Bog Leech and Wolf Spider Mother cut):** 106 / 123 / 4 (`skirmish-pass-rd9-try1*.jsonl`, `-bl*` with the Leech put back).
- **Worst maps:** Clovermead (2) +15, Smugglers' Grotto (3) -15, The Mycelium Deep (8) +14, Thistlewood (1) +12, The Old Bramble (11) +11.

## Checks
- Build pair ok. Unit themes regenerated.
- Card matrix: 0 failures. Golden accepted once: 1,305 diffs, every one a duel, squad or match that holds a retuned card, or an egg that hatches into the Roosevelt Elk.
- `--only 'en5|budget|level-curve|skir1|skspread1|list1|pale-desert|keywords|eng'`: 67 passed, 3 failed. All three fail with the same lines on the pre-RD9 data (re-run in this session):
  - level-curve: the 3 known Shield / Health checks;
  - eng23: Haste's Speed +2;
  - keywords-w3: tower floors 48-49.
- Pale Desert's stored measure was re-run for 18-A-1..7.
- Smoke: passed. `card-pass|card-pool|forge-curve|raid-rb|raid-br|lvl10|cardpow`: lvl10 checks 1 and 5 fail as before RD9 (Adder, Common Eider, Level 1 re-fits); its check 2 passes after the level-table shifts.
- Other tests that name the changed cards fail the same way on the pre-RD9 data:
  - n221: Salp, tier checks;
  - en6: Snow Ermine / Dromedary skill count;
  - bx: the budget helper;
  - vfxf: the Swarm family list.
