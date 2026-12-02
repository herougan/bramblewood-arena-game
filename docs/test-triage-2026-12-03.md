# Unit test triage, 2026-12-03 (package TESTFIX24)

Source: the GitHub run on a4fa49e0c, 111 failing names (`/tmp/ci-fail-1202.txt`). Already fixed since then: skin3, perf2 (TESTFIX22), skir1, skir2, mapexec1 (TESTFIX23), rewards-pass (REWFIX1). `20-1` is no test. The other 104 were run one at a time on batch-1023e at b16f42308 (full logs, two cores shared). `ed` passes alone (125 s), so its CI failure was load.

Most failures come from the 2026-11-30 to 12-02 redesigns: MAPORDER1 (Maps 0-50 in the MAPORDER2 order: -A folded the owner's live layouts, links and picks, -B renumbered and promoted side maps, -D the CARDMAP1 lists and rewards, -E the SKILLVAR1 lines and re-fit), FIELD3 (field pools per map), BIOAUDIT1, FACTION2, NEWCARDS3/4, SKLEAD1, SKDESIGN1 (flavour decks). The owner put flavour first and the rebalance later (12-02 20:27), so balance numbers are expected to be off until then.

**Classes.** **A** stale pin: the test froze data or wording that a later owner-ordered package changed on purpose; re-pointed in TESTFIX24 with a dated comment. **B** a balance number expected off during flavour-first (win rates, budgets, curve fits, power ratings, road bands, reference decks); left failing for the post-flavour rebalance (no package id yet: it follows the owner's playtests). **C** a real bug or a broken durable rule; the test is left as it is.

**Counts** (104 tests; the fixes uncovered checks a crash or an earlier failure had hidden, so some rows moved): A 46, A + B 7, A + C 9, B 17, B + C 3, C 21, none 2 (`20-1`, `ed`). "re-point" in a row is done in the TESTFIX24 commits; "left" names what still fails.

**After the fixes** (each re-pointed test run alone; final runner pass in a worktree at f4091f26c, see the CHANGELOG entry): the re-pointed checks pass; what still fails is class B or C. Not fixed here: card-matrix's golden (the release re-makes it, release.md step 2). Load-sensitive: `ed` (B#10 Camp clicks 402 ms under the shared runner; passes alone), card-matrix (killed at 600 s under load).

## C: bugs and broken rules (one line each; not fixed here)
1. **Cocoon (egg-bug) has Hatchling at Level 0**: MAPORDER1-E's SKILLVAR1 line moved it from `levelSkills[1]` into plain effects; owner rule ENG25 "only appear at level 1 and up" (eng17, eng18, eng25; eng17 crashes on it).
2. **cards.json is not in fused form**: 6 cards keep old-key kinds the fold tool would fuse (cuttlefish-illusionist, moon-jelly, electric-ray, fumarole-ibex, naked-mole-rat-digger, ford-wels-catfish); ENG39 (eng35, eng39).
3. **Glowworm Cluster awaits a source but is not flagged `unattainable`** (REWFIX1); LISTFIX1 rule: out of play carries the flag (bal7 M3). One line in cards.json.
4. **Four fight boons never turn on**: 12-3 Second Burrow (4/14), 13-4 Wild Rage (8/20), 11-A-1 Sky Ambush (6/15), 20-4 Restless Dead (0/20); SKDESIGN1 decks (bal3, df3).
5. **0-3 pays Farm Dog, a starter top-up card** (`'m1:0-3': 'farm-dog'`, MAPORDER1-D); EB rule (eb 1). One line.
6. **Reward table breaks GD-5 / JJ12**: raft-spider paid by mw:5-2 and mp:2-A-4, howdah-archers by m5:14-1 and m23:23-3; md:18-4 pays an exclusive and a pack card; m7:10-1 coral-current-eel and mu:7-4 puffball-bombardier are not basic-pack cards of their map; mlb:22-LB-3/4/5 pay cut cards; 7 more first-clear slots pay a card first listed on an earlier map (`node tools/bal9/cards_2026_11_02.js rewards --check`) (gd2, bal9).
7. **10-B-3 / 10-B-4 have no Pitch Black + Crushing Depths** since FIELD3 (RAIDGATE's rule; FIELD3's comment leaves it to the owner) (raidgate 5).
8. **50 live cards over BAL34-2 a's 2.5 skill count** (Owl Fletcher 4, Owl Sentinel 4, Echo Screecher 4, White Dragon 4.5, Snow Ermine 3, Dromedary 3 ...), mostly SKILLVAR1-1 a / BIOAUDIT1 lines; needs an owner call: BAL34-2 a's 2.5 or the 11-10 "2-3 skills, strictly" (bf5 3, en6).
9. **tools/rw5_faction_pacing_2026_10_23.js crashes**: it names `FACTION_SIDE_WEIGHT`, which FACTION2-build removed; the Lab journey and ref5 stop (lab1, ref5).
10. **docs/decisions.json**: UIFX1-1 filed twice (11-19 and 12-01 21:40); ARENA10-1..3 in group `async-arena` (not game / architecture / finance) (hubdec1, listfix2).
11. **ui.eng20-water-tip is 21 words** (tooltips at most 20, GUIDE1); SKILLS3-B (tip1).
12. **cards.json `source.tier` is stale** after MAPORDER1-B / CARDMAP1 moved first maps (alley-cat, crocodile-ambusher, carrion-fly-swarm, silverback-brawler, raccoon-bandit, scraper-of-skies, webspire-sentinel, gorge-wyrm, petrified-tree); the game takes a basic pack from the first list, so it is data only (rw5, n221).
13. **Stale generated or design files**: carry-picks-2026-11-20.json (CARRY1: 13 maps lack entries, 8 picks now from later maps) (carry1); animal-tags.json (+ the 5 NEWCARDS4 animals missing from tools/animal_tags.py) and bramblewood-taxonomy.js (animal-tags, tx); unit-themes.json (no biome for mjd, tw, muc; new cards) (unit-themes); map-swap-suggestions.json (mapswap1); pack-bonus-suggestions.json, where 3 suggested cards are placed now and the game's own "no suggestion in a skirmish deck" check fails (packset1); pack-plan.json, CONTENT16's proposal, which the pack panels read for source tags (content16, ui29).
14. **The hub's library panel is 6,363 KB** (budget 6,000 KB): trim, or raise the budget now that it is a lazy file (hub4).
15. **docs/feelings.md quotes the Siege Rhino's old line** (feel1).
16. **Hedgerow Shrew and Dormouse share a whole line again** (2/5 Foraging 1): SKILLVAR1-1 a set the Shrew's line; CONTENT11-1 rule, CARDFIX1 had split them (content12).
17. **Raid status chips**: 19 px chips on 78 px raid cards (limit 24% = 18.7 px), and one run measured the raid board's cards 1 px wide; needs a look (ts-status-chips).

## Every test
| Test | Failing checks (short) | Cause | Class | Note / action |
|---|---|---|---|---|
| 20-1 | not a test: no file of that name in tests/run-all.sh (a stray token in the CI summary list) | none | - | - |
| animal-tags | 1. cards.json / animal-tags.json not current; 2. 5 creatures have no animal (lava-lizard, land-iguana, kamchatka-bear, nene-goose, fire-chaser-beetle) | NEWCARDS4-apply (12-02) added the volcanic animals without rows in tools/animal_tags.py | C | missing data: add the 5 animals to the tool's table and re-run it |
| bal11-wk | WPRO decks hold cards off their map's list (1-WPRO-1, 15-WPRO-1, 14-A-WPRO-1 ...) | CARDMAP1 lists (MAPORDER1-D, 12-01) | B | WPRO reference decks are rebuilt by the rebalance |
| bal12 | Dune Packrat's On Ready gain price; in-play cards outside the band | SKILLVAR1 lines / MAPORDER1-E re-fit | B | rebalance re-fit |
| bal14 | 84 of 270 skill items unmeasured at bramble 15 (SKILLVAR1's Expose, Ambush, Dogfighter ...); ref5 progression decks at Lv 1 on Map 0 (level 0 now); bpro2 / wpro checks (82 / 48 deck problems) | SKILLVAR1 (MAPORDER1-E), MAPORDER1-B map order, CARDMAP1 lists | B | rebalance: skill measures, reference-deck rebuild |
| bal2 | 1. Map 20's boss at Lv 5 (none found); 3. Map 5's boss holds one Rare that leads; 7. Caldera Wyrm the 20-B-4 leader | MAPORDER1-B (Map 20 is The Pale Desert, its last fight the finale, worldboss), SKDESIGN1 (3-7: Commons), REWFIX1 (the Wyrm moved to 22-7); RELPREP1 / ROAD1202 set 18-A-9 to enemyLevel 3 | A + B | re-pointed 1, 3, 7; left: Map 20's finale at Lv 3 (B, road tune) |
| bal20 | 14-3: hoopoe-herald is another fight's reward | SKDESIGN1 re-carded 14-3 (tests/skir1 checks it; 14-3 fielded it before SKIR1) | A | SKDESIGN1 fights are checked by skir1, as BAL33 / BAL35 ones are |
| bal23 | plan: Poison at 1-2, wanted a ladder to 3 or 4 | SKILLVAR1 (MAPORDER1-E): no Maps 0-20 card has Poison 3+ now | A | the ladder top follows the cards (1 or more) |
| bal25 | card power report: rows outside Maps 0-20, scope, advanced pool | MAPORDER1-B renumbered the maps; card-obtain-maps re-written | B | card power v3 re-measure with the rebalance |
| bal3 | 5. 12-3 boon Second Burrow off; 13-4 boon Wild Rage off | SKDESIGN1 re-carded both decks | C | the fight's boon never turns on (DF-3 rule): 12-3 Second Burrow 4/14, 13-4 Wild Rage 8/20 |
| bal33 | 14-A-1 / 14-A-3 / 14-A-4 name and requires | SKDESIGN1-1 a renamed Sloth Boughs to Kinkajou Boughs; MAPORDER1-A folded the owner's live link edits (14-A-3 needs 14-A-2, 14-A-4 needs 14-A-3) | A | re-point |
| bal7 | CONTENT4-4 frost off on 9 fights; 23 Frigid fights; M3 glowworm-cluster out of play without the flag; K14 on 8 side fights; CONTENT4-1 lists not the 11-13 picks | FIELD3 (map-fields.json fights win over mapField), REWFIX1 (glowworm-cluster awaiting, unattainable not set), SKDESIGN1 (Carried x2 on side maps, which SIDE2-2 e allows), CARDMAP1 lists | A + C | re-point CONTENT4-4 to FIELD3, K14 to SIDE2-2 e's side cap, CONTENT4-1 to lists CARDMAP1 does not record; C: glowworm-cluster lacks unattainable (one line) |
| bal9 | JJ24 cut cards in 38 PRO / BPRO decks and 1 road deck; JJ12 10 reward slots pay a card first listed on an earlier map, 3 empty; Caldera Wyrm over its first list's cap; Ladybird Guard not the 12-5 reward; JJ21 band; JJ28 walls; JJ7 ref decks | CARDMAP1 lists and MAPORDER1-D rewards, SKILLVAR1 | B + C | B: reference decks, band; C: reward slots (below) |
| bf5 | 3. cards over two skills (Owl Fletcher, Owl Sentinel, Great Horned Owl ...); the 99 cuts; 4. cards over the halved budget; re-derived cards under 60% | SKILLVAR1-1 a lines (owner 12-01, up to 3 counted skills: "2-3 skills, strictly", owner 11-10) and the MAPORDER1-E re-fit | B + C | budget fits: rebalance; C: skill count over BAL34-2 a (see the C list) |
| bp | the Flyer's pips come from flyerWindPips | UIORDER1 (11-28): abilityBadges puts them through put('flying', ...) | A | regex re-point |
| budget2 | re-fit cards out of band (mountain-hare, village-miller ...) | SKILLVAR1 lines, MAPORDER1-E re-fit | B | rebalance |
| bv | the card and the mid-replay sync draw the same pips | UIORDER1 (as bp) | A | regex re-point |
| bx | budget helper: Greyplume Fledgling 69.5% of N | MAPORDER1-E re-fit | B | rebalance |
| card-matrix | 69,693 golden diffs | every card change since the golden (SKILLVAR1 lines, MAPORDER1-E re-fit, NEWCARDS3/4, FACTION2, BIOAUDIT1) | A | golden re-made at the release (release.md step 2), not here |
| cardpow1 | 38 playable cards have no power number / budget fill (wolfsbane-harrier, naked-mole-rat-digger, the Rivergate faction cards ...) | FACTION2-build (faction cards), NEWCARDS3/4, SKILLVAR1-3 swaps | B | CARD_POWER re-measure with the rebalance |
| carry1 | 1. 13 maps lack a carry entry (m4 m10 mt m6 ...); 8 picks now come from a later map (balloon-archer on ml, lotus-frog on mp / mw / m8 ...) | docs/design/carry-picks-2026-11-20.json predates MAPORDER1-B's order and CARDMAP1's carried lists | C | stale design file (as mapswap1 / packset1): regenerate the picks for the 0-50 order, or retire CARRY1 under CARDMAP1 |
| content10 | 2. 22 main maps in 2-24, CONTENT10 plan counts and targets; 3. named swaps / rewards, first-clear rows, Pelican Point, muc's list | MAPORDER1-B (Map 24 reserved), CARDMAP1 lists, MAPORDER1-D / PACKS2 rewards, the endless dungeon; SKDESIGN1 put Tide Pool Crab x4 back in 2-4 | A + B | re-pointed; left: FIX8-1 (owner "Ease 2-4 slightly", a balance fix): the rebalance |
| content12 | Field Mouse Pickpocket 1; Driftwood Crab's On Attacked Lumber; Dormouse / Hedgerow Shrew identical; crash at 7 (mb.submaps.mp) | SKILLVAR1 lines; MAPORDER1-B promoted Lilypad Reach | A + C | re-pointed; C: SKILLVAR1 set the Hedgerow Shrew to 2/5 Foraging 1, the Dormouse's line (CONTENT11-1 rule; CARDFIX1 had split them) |
| content13 | 5 CONTENT13 cards on no map list, 4 over budget | CARDMAP1 lists (MAPORDER1-D) left them off: 4 flagged out of play, the rest pack cards | A | re-point: on a list, a pack's extras or flagged out of play; budget for cards in play |
| content15 | oathsworn-legionary / cobalt-talon-honour-guard at Map 5 in card-obtain-maps | FACTION2-build / MAPORDER1-B: the faction cards' map is 8 now | A | re-point to the other faction cards' map |
| content16 | pack-plan.json (CONTENT16 proposal) covers 836 of 915 live cards; 79 without a source in it; skirmish rewards in packs; budget fits | the proposal predates CARDMAP1 / PACKS2 / NEWCARDS3/4 / FACTION2 | C | stale proposal file canonical/pack-plan.json (not player-visible): re-run tools/content16_pack_plan_2026_11_07.js or retire it (PACKS2 decided the packs) |
| content17 | proposed cards later placed (shell-drop-gull, pinecone-crossbill by BIOAUDIT1; marula-monkey, owl-fletcher listed); two skills (tidefolk-harpooner, stonecracker-vulture); budget (tidefolk-harpooner 28.73 / 28.69); dry run | BIOAUDIT1 dated swaps, SKILLVAR1 lines, MAPORDER1-E re-fit | A + B | re-point placements and SKILLVAR1 lines; budget left (B) |
| content18 | 3 cards over budget at their suggested map; 14-A fights' canopy fields | MAPORDER1-E re-fit; FIELD3 (map-fields.json) set the Canopy fights' fields | A + B | fields re-point to FIELD3; budget left (B) |
| content2 | new cards should await a source (hollow-belly-rat, gnawed-matriarch, conger-eel); Conger Eel 3 skill keys; Gannet Nestweaver Lumber; gatherer strengths; rodent-king's source | CARDMAP1 / PACKS2 placed them (MAPORDER1-D), SKILLVAR1 lines | A | re-point |
| content4 | 1. map fields per fight (mf undergrowth, mq thunderstorm, m9 ashy, mu sporeCloud ...); 4. live lists vs LIST1 picks | FIELD3 (map-fields.json, owner FIELD3-1 a), CARDMAP1 lists | A | re-point to FIELD3 / lists CARDMAP1 does not record |
| cut3 | 17-1 / 17-3 / 17-A-1 rebuilt by BAL16, led by beluga / polar-bear / badger-berserker | SKDESIGN1 re-carded them | A | re-point: a SKDESIGN1 fight is skir1's |
| daunt2 | Frillneck Daunt at Level 3; Intimidate on 13 cards; Intimidate / Daunt rows by number; Bittern's first map | SKILLVAR1 lines; MAPORDER1-D focus table by MAPORDER2 number (Intimidate Map 7, Daunt Map 25 = Eyrie Heights m10) | A | re-point; Daunt still on Eyrie Heights' row |
| decisions | 8. Dromedary: existing skills only (triggers) | SKILLVAR1-1 a gave it an On Ready trigger | A | the trigger list counts as existing (it is no skill key) |
| deck-sync | 6. sync-ind phone breakpoint 600px | UISWEEP3 (11-27): breakpoints 560 / 900 | A | regex re-point |
| deck1 | PRO / BPRO decks: cards off the map's pool, not obtainable, over the rarity cap (227) | CARDMAP1 lists, MAPORDER1-B order | B | reference decks rebuilt with the rebalance |
| df3 | 18 fights lead with a card not in their deck; boons off (12-3, 13-4, 11-A-1, 20-4); 2 challenge fights on Maps 7 and 14; 4. 5-3 / 13-4 boons on the DF-4 maps | SKLEAD1 (owner 12-01 22:43: any card may lead, avoid holding it); MAPORDER1-A folded the owner's challenge fights; MAPORDER1-B renumbered DF-4's maps (mu, m10, m5); SKDESIGN1 decks | A + C | re-point leaders, challenge count, DF-4 map ids; C: four boons never turn on |
| eb | 1. farm-dog is 0-3's first-clear card; 4. 1-5's Thistle Baron / reward cards in 1-1 and 1-5; 6. ten first-clear capsules | MAPORDER1-D (m1:0-3 pays farm-dog), SKDESIGN1 decks, MAPORDER1-B keys | A + C | re-point 4 and 6; C: 0-3 pays a starter top-up card |
| econ3 | 7. 8-H / 13-J line regex | MAPORDER1-A added requires / linksAsWritten fields to the lines | A | regex re-point |
| ed | none: passes on batch-1023e (125 s alone) | - | - | the CI failure did not reproduce (slow under the 8-shard load) |
| edit1 | @1366 / @390: Regeneration 3 row on its example card (it has Regeneration 1) | SKILLVAR1-1 a re-set the example card's line | A | example re-point |
| en | TR-4: only the Magnate Duck is a King (Rivergate Consul, Imperator of Rivergate, Sunfeather Matriarch are Kingly) | FACTION2-build (owner FACTION2 all a, 12-01: its design table gives the three band-finale leaders Kingly) | A | re-point; project-state's "Kings: only the Magnate Duck" (TR-4) needs the FACTION2 exception written in |
| en3 | Riverworks Bastion: Rampart, 0/30; budget | SKILLVAR1-1 a: Guardian, Armor 1, Rampart by Level 5, 0/35 | A | re-point |
| en4 | Great Skua: Pack 1 @ mc (Map 3) | BIOAUDIT1: mc 3-7's reward; mc is Map 5 (MAPORDER1-B) | A | re-point |
| en6 | two skills at most: snow-ermine 3, dromedary 3, puddle-hopper 2.5 | SKILLVAR1-1 a / BIOAUDIT1 lines | C | skill count over BAL34-2 a (see the C list) |
| en7 | Harbor Seal: Tide + Evasive, 2/13, in its budget | SKILLVAR1-1 a added an On Ready +0/+1 trigger: 23.37 over N 19.87 | B | rebalance (its skills still match the pin) |
| en8 | Prospector Mole's source m4 | BIOAUDIT1: mlb (Map 35) | A | re-point |
| eng10 | Armor 3 on Barnacle Fortress; Throng on Carrion Fly Swarm / Wolf Pack Runner | SKILLVAR1-1 a lines | A | re-point (the Armor 5 / 4 on a Common rule kept) |
| eng16 | JJ19 field hazard; JJ18 no two maps share a field; the one vanilla map | FIELD3 (owner FIELD3-1 a, 12-01: 3-4 fields a map, 1-2 a fight) | A | re-point to FIELD3's pools |
| eng17 | every Baby card has Hatchling at Level 1 (egg-bug); none in plain effects; crash at line 138 (no levelSkills) | MAPORDER1-E (SKILLVAR1 line): the Cocoon's Hatchling moved to its plain effects | C | owner rule ENG25 ("only appear at level 1 and up") broken by egg-bug |
| eng18 | Hatchling at Level 1 on every Baby card | as eng17 | C | as eng17 |
| eng22 | 3: Dune Packrat Delivery 3 | MAPORDER1-E re-fit: Delivery 1 | A | re-point |
| eng23 | 6: 57 cards keep species Rodent (59) | NEWCARDS3 / FACTION2 cards | A | count re-point |
| eng24 | 2-3: CONTENT12's new skills on its carriers only | SKILLVAR1-1 a spread them | A | SKILLVAR1 carriers accept |
| eng25 | every Baby card's Hatchling at Level 1 | as eng17 | C | as eng17 |
| eng33 | Poisonous is on no card | SKILLVAR1-1 a: Poison Dart Frog | A | SKILLVAR1 carriers accept |
| eng35 | fuse not idempotent (6 cards in old-key form: cuttlefish-illusionist, moon-jelly, electric-ray, fumarole-ibex, naked-mole-rat-digger, ford-wels-catfish); Leech 3 heals 3 a hit (3,1) | the redesign packages wrote unfused kinds into cards.json; SKILLVAR1 made the test's Vampire Bat Evasive | A + C | Leech fixture: isolate it; C: cards.json not in fused form (ENG39) |
| eng39 | old kinds in cards.json; fuse idempotent; nothing left to fold | as eng35 | C | as eng35 |
| eng50 | osprey-plunger within budget | MAPORDER1-E re-fit (it is out of play now) | B | rebalance |
| eng51 | Archerfish carries Water Bolt 1 only | SKILLVAR1-1 a: + Dogfighter 1 | A | re-point |
| eng52 | crash: Rootworm Colony has no Level 2 skill | SKILLVAR1-1 a re-set its line | A | example re-point |
| feel1 | feelings.md quotes the Siege Rhino as the card stands | SKILLVAR1 re-set the card | C | docs/feelings.md quote out of date (doc, not player-visible) |
| fix9 | the 💧± floats only while Shift is held | SKILLS3-B (11-27): Wet is yes / no, one 💧 float | A | regex re-point |
| fixpack1 | crash: BramblewoodCosmetics is not defined in the harness | PERSONAL2 added a cosmetics line between the PROGRESS_KEYS markers the test cuts | A | stub in the harness |
| focus2 | 6. existing cards per skill; 7. Map 5 carries Leech, Map 6 Bleed | MAPORDER1-D focus table by MAPORDER2 number, SKILLVAR1 lines | A | re-point |
| fork-family | Open Ocean Hermit Crab: Crab Claws | SKILLVAR1-1 a: Tide, Armor 1 (+ BIOAUDIT1 Shield 1) | A | re-point |
| fx11 | Meiosis death draws / is handled | SKILLVAR1-1 a: Planarian Splitter (the test's unit) lost Meiosis; no card has it | A | the test gives its unit Meiosis |
| gd2 | GD-5: first-clear pack cards not in-play basic-pack cards of their map (m7:10-1 coral-current-eel, mu:7-4 puffball-bombardier, mlb:22-LB-3/4); raft-spider and howdah-archers paid twice; md:18-4 pays an exclusive and a pack card | MAPORDER1-D / BIOAUDIT1 first-pack table | C | reward rules GD-5 broken (see the C list) |
| hub4 | library panel 6,363 KB (budget 6,000) | the redesign docs | C | size budget: trim or raise (it is a lazy file since HUB4) |
| hubdec1 | ARENA10-1..3 group "async-arena"; UIFX1-1 duplicate id | ARENA10 filing (12-01), UIFX1-1 filed twice (11-19 and 12-01 21:40) | C | decisions.json data |
| keywords-r | 6. the Illuminate carriers list | SKILLVAR1 / BIOAUDIT1 added Illuminate (Glowworm Cluster ...) | A | re-point |
| keywords-w3 | tower floors 48 / 49 not harder; floors off their battle rating (67) | card re-fits (MAPORDER1-E) | B | rebalance |
| lab1 | the Lab journey crashes (kit.js) | FACTION2-build removed FACTION_SIDE_WEIGHT; tools/rw5_faction_pacing_2026_10_23.js still names it | C | tool crash (also ref5) |
| lead | 2-A-5 leader not in its deck; the lead tool's check (10-B-3 / 10-B-4 not in its plan); 20-1 showcase leader | SKLEAD1 (owner 12-01 22:43), SKDESIGN1 decks | A | re-point |
| level-curve | enemy level rises along the road / the schedule; 1-A-3 Shield override 6 | RELPREP1 / ROAD1202 fight levels and Shield levers | B | rebalance |
| lightning | Chain Lightning chip | UIORDER1: put('chainLightning', ...) | A | regex re-point |
| list1 | 6 lists differ from CARDMAP1's (mc, m2, m5, mt, m3, m11) | BIOAUDIT1 / NEWCARDS4 / REWFIX1 dated swaps | A | dated swaps applied, as skir1 (TESTFIX23) |
| listfix2 | cut hoopoe-herald on my SPECIAL; cut ashwing-ptarmigan listed on m22; decision ids unique | CARDMAP1 (MAPORDER1-D) and BIOAUDIT1 re-listed both; UIFX1-1 twice | A + C | re-point; C: decision ids (as hubdec1) |
| mapswap1 | 38 To add / To remove items per map | canonical/map-swap-suggestions.json predates BIOAUDIT1's focus table (TESTFIX23 note) | C | stale generated file: re-run its tool |
| n221 | N221 check; CONTENT2-3 cards; m23 pool 28; Maps 25-40 "not built" | MAPORDER1-B built Maps 25-36 (37-40 reserved), CARDMAP1 pools, SKILLVAR1 (Poisonous on Map 25), MAPORDER1-D / BIOAUDIT1 placed the CONTENT2-3 cards, MAPEXEC1 moved 5 cards to Map 23 | A + C | re-pointed; C: the tool's stored-tier lines (scraper-of-skies, silverback-brawler, webspire-sentinel, gorge-wyrm, petrified-tree), as rw5 |
| node-ids | m3:19-3 requires 19-J; m2-c1, m3-c1, mg-c1, mg-c2 keys | MAPORDER1-A: 19-3's links as written include the jumper 19-J; the owner's challenge fights | A | re-point |
| opt | maps by number and id (mc is Map 3) | MAPORDER1-B: mc is Map 5 | A | re-point |
| opt2 | Map 3 wind / terrain / BPRO; Alley Cat off Map 0's list | MAPORDER1-B, CARDMAP1 | A | re-point |
| packset1 | squires-mount, cane-toad, inkcoat-jaguar suggested but placed; Map 12 suggestions; the game's own check: no suggestion in a skirmish deck | canonical/pack-bonus-suggestions.json predates CARDMAP1 / SKDESIGN1 | C | stale suggestion file; the game check fails |
| pale-desert | 18-A-x: no card reward, first-clear Gold and Dust (side-map rules) | MAPORDER1-B: The Pale Desert is main Map 20 | A | main-map rules |
| pro | 736 PRO / BPRO / WPRO deck checks | CARDMAP1 lists, MAPORDER1-B order | B | reference decks rebuilt with the rebalance |
| pvp1 | chipmunk-skirmisher, platypus-spur not in play; decks legal | BIOAUDIT1 swaps | B | pvp-test-decks re-baked with the rebalance |
| raidgate | 2. 10-B-3 / 10-B-4 hold Cuttlefish Illusionist, off The Deep Dark's list; 5. their fields | SKDESIGN1 led both with it (a fight's leaders are in its pool: SKIR1, SKLEAD1); FIELD3 left 5 for the owner | A + C | 2 re-pointed; C: 10-B-3 / 10-B-4 have no Pitch Black + Crushing Depths since FIELD3 (its comment leaves it to the owner) |
| ref5 | otter-centurion at Lv 0 in 4 decks; crash (FACTION_SIDE_WEIGHT) | FACTION2-4 / FACTION2-build | B + C | B: decks; C: the tool crash (as lab1) |
| ref6 | otter-centurion is a faction card in mo decks; mg / m2 / m3 fights unmeasured | FACTION2-4, MAPORDER1-A fights | B | reference decks with the rebalance |
| review2 | B7 the layout editor never saves an Ambush spot (regex) | MAPORDER1-A: `if(n.ambush \|\| lay[n.key]) return;` | A | regex re-point |
| road-rarity | reward nodes mlb/22-LB-1/2/50 not found; Rare share of Maps 21-40 decks | MAPORDER1-B promoted The Long Burrow (main Map 35); SKDESIGN1 decks | A + B | node lookup re-point; Rare shares left (B) |
| rw3 | 5. a main map with no skirmish-exclusive (The Babel Spire); 48. 8-1 / Thistlewood decks | MAPORDER1-B (the Tower is a main map slot, no skirmishes); SKDESIGN1 | A | re-point |
| rw5 | stored pack tier vs map band: alley-cat 1@mw, silverback-brawler 3@m11, carrion-fly-swarm 2@m4, raccoon-bandit 3@ml, crocodile-ambusher 1@mw | MAPORDER1-B / CARDMAP1 moved their first maps; cards.json `source.tier` was not updated | C | stale `source.tier` (the game takes a basic pack from the first list, so not player-visible) |
| side1 | crash: pools[...].submaps; then 6. card power rows (hedgehog-scout, opossum-faker, spitfire-sawfly-grubs, buck-brawler, courier-pigeon) | MAPORDER1-B promoted side maps; CARDMAP1 lists | A + B | re-pointed (CARDMAP1 maps are list1's); card power rows: rebalance re-measure |
| skfin | 5. the Armoured Shield chip | UIORDER1 put() | A | regex re-point |
| skill2 | 98 price lines "written with its history" | later price passes / SKILLVAR1 | B | rebalance re-prices |
| thematic | THEMATIC placements (skirmish-only rewards, packs, 5-10 new cards, GI examples), endless floors, rarity caps, off-theme cards, themes; boss band; measures | MAPORDER1-D sources and PACKS2 extras, MAPORDER1-B order and promotions, SKDESIGN1 decks; road tune | A + B | re-pointed; left: boss band and measures (B), and 23-1..23-8 Bison Bulldozer "off theme" for Map 41 (unchanged decks; the audit no longer finds a siege type on it since SKILLVAR1 / MAPORDER1-E re-set its line) |
| tip1 | ui.eng20-water-tip is 21 words | SKILLS3-B (11-27) | C | tooltip over 20 words (GUIDE1 rule): one TX line x 13 |
| ts-status-chips | browser part: TypeError in debugSpawnCard; then a raid chip-size check | the test spawns by slot number; today's Arena ruleset (Collapse) is a gravity mode, so no slots (date-dependent) | A + C | harness fixes the Standard ruleset; C: raid status chips 19 px on 78 px cards (limit 18.7), and one run measured the raid cards 1 px wide: needs a look |
| tx | bramblewood-taxonomy.js not what tools/type_taxonomy.py writes | animal-tags.json changed (NEWCARDS4) without a regenerate | C | generated file stale (with animal-tags) |
| ui21 | nests unlock on Maps 4..24 (25) | MAPORDER1-B: Map 24 is reserved, the 7th nest waits on Map 25 | A | re-point |
| ui29 | pack panels: cards without a source tag; 66 cards | the panels read CONTENT16's stale pack-plan.json | C | as content16 |
| unit-themes | unit-themes.json stale; mjd, tw, muc have no biome; new cards missing | MAPORDER1-B promoted maps; NEWCARDS3/4, FACTION2 | C | generated data: tools/unit_themes.js needs the maps' biomes |
| ux6 | browser part: TypeError in debugSpawnCard | as ts-status-chips | A | as ts-status-chips |
| winrate-panel | Maps 15-18 / 23 report decks; road curve targets; boss band | the road report predates SKDESIGN1 / ROAD1202 | B | road report regenerated with the rebalance |
