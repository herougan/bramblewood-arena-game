# Test triage, 2026-12-08 b (package TESTFIX39)

Source: the 67 unit tests that fail on the batch head f693a149c and failed before the 12-07 push too (`/home/claude/testfix39-list.txt`, card-matrix left out: its golden was accepted tonight). Each was run alone through the runner's preload (`tests/lib/built-page.js`), two at a time, on branch pkg-testfix39; the package that broke a check was found from the card's dated creatorNote lines, the fight line's dated comments, `git blame` and a walk over the commits that touched the file.

**Verdicts.** **STALE**: the test pins a change that a later owner-ordered package superseded; re-pointed here with a dated `2026-12-08 (TESTFIX39)` comment, keeping what it protects (no bound loosened, no skip list, no test deleted). **DATA**: the test is right and data, balance or (marked "game code") the game is wrong; left failing for the balance / card-data / UI track, numbers below. **OWNER**: needs a design call. **FLAKE**: passes alone 3 times.

**Counts (67 tests).** STALE only, all fixed and passing: 22. STALE fixed + DATA left: 8. STALE fixed + OWNER left: 1. STALE fixed + DATA + OWNER left: 1. DATA only: 31. OWNER only: 2. FLAKE: 2.

**Shared causes fixed once** (`tests/lib/redesign.js`): `poolList(map)` (BIOME2-B made mn, mjd, mlb, mif side maps: their list is the parent's `submaps` entry); `oldName(card)` (NAME1's "was <old name>" line, for docs and decisions written before 12-06); `biomeMoved(card)` (BIOME2-B / C "moved:" / "placed on" lines); `shapedTo` also reads the dated "A/H -> A'/H'" lines after 12-03 (ROAD55's re-fit after MAPORDER3, BIOME2-C) through `restatedTo`. Other shared causes: MAPORDER3's renumbering (12-05: Pebble Beach 3, Lilypad Reach 4, Sable Swampmire 7, The Morel Hollow 8, the Old Bramble 11, the Sunken Grove opens at 14), AUDIT2's gated functions returning a promise (`startConquestMatch` with a refSet, `openCardEditor`), PERF1205d's runner preload.

## DATA (for the balance / card-data / UI track; nothing changed here)
1. **Skill prices behind the pipeline's 12-06 measures** (owner 12-06 11:43: prices follow the measures): Stealth 6.88 vs bramble-15 measure 10.15 [8.56, 12.07]; Remember 4.63 vs 5.46 (SE 0.62). 206 of 289 in-play skill items measured at bramble 15 (left: On Struck buff, On Perish draw, Sweep 1, Trap 2, On Struck Lumber ...) (bal12, bal14).
2. **BIOME2-B decks** (12-05): 22-A-5 The Floe Hunter (mif) holds a Siege Rhino x1, off mif's list and late-priced (bal13, bal21); 35-3 (mbb) Muntjac x5, over the copy cap 4 (bal13, bal2); 4-1 has 4 distinct cards (rule 5-7) after snapstick-turtle -> shoal-shark (bal3); 36-3 (mjr) Signal Crayfish x2 + River Mink x2 break K14 (bal7).
3. **Rewards**: Muntjac (mbb 35-2) and Boar Rampager (mbb 35-4), BIOME2-B rewards, are still in basic Packs 1 / 2 and 8 faction and bundle pools; Giant Otter (BIOME2-C) is an Otter-archetype wild pack card; The Glimmer Depths (glimmer-spider, 8-A-3) and The Deep Dark (blind-cave-fish, cave-centipede, 10-B-1) keep main-map rewards as side maps (rewards-pass). mi:17-A-1 pays the unattainable Arc Bat; mk:9-2 archerfish, m10:11-4 ossuary-lammergeier, m9:19-A-2 magma-salamander, m6:17-2 ur-elk (BIOME2-C exclusives) also pay a first-clear pack card (gd2). ml:15-3 pays Quarry Mole, first listed on mh (Map 9); Caldera Wyrm Heroic over its first list's Epic cap; road decks with cut cards: 11-R Wound Reaver x2, 20-4 Bramblewood Bonebreaker x4, plus 24 PRO / BPRO decks (bal9). No skirmish-exclusive on Maps 23 and 26 (rw3).
4. **Owner-cut cards re-listed by BIOME2-C** (owner cut them 11-01): Caiman Hatchling on mw, Archerfish on mk, no statusWhy (listfix2).
5. **Level tables after FOLD9's folds** (12-06): Adder Ambusher L7 Poison 2 under its Level 1 Poison 3, and Level 1 at 29.16 vs N(1) 22.21 (1.31, limit 1.3); Limpet L6 Armor 2 = Level 1; Red-backed Salamander L7 Nursing 2 = Level 1; Common Eider (BIOME2-C) L7 writes a whole triggers row (Grant Shield adjacent 2 -> 3; LVL10 rows are numbers); Crocodile Ambusher L5-L10 over N(L) (39.75 / 37.42 ... 47.83 / 43.27) (lvl10).
6. **Budget / band** (SHAPE1 / BUFF1 numbers, the post-flavour rebalance): Rafflesia 1/4 under band (use 0.55, fit 2/6) (bal12, bal9 JJ21, bf5); halved budget at Level 1: Ant Warrior 15.01 > N 14.09, War Hound 23.33 > 22.21, Armored Mastiff 37 > 34.47, Bramblewood Lynx 24.22 > 22.21, Tunnel Wyrm 27.33 > 25.42, Tide Spirit 20.56 > 19.05; Pincushion Urchin under 60% of N (bf5); Pond Algae 1/5 under 85% of N (bl); Greyplume Fledgling 99.2% of N vs Otter Kit 81.0% (bx); Tidefolk Harpooner 28.84 > N 28.69 at Map 9 (content17); Elephant 26.72 > N 24.37 at Map 14 (content18).
7. **Reference decks and measures**: WPRO decks hold 62 cards off their map's list (29 decks) (bal11-wk); PRO / BPRO decks: 266 checks over 133 decks (deck1), 789 checks (pro); ref5 progression decks at Lv 1 on Map 0 (bal14, bal9 JJ7); Otter Centurion at Lv 0 in 6 ref5 decks, saved Map 6 collection 71% of today's walk (floor 85%) (ref5); Otter Centurion (a faction card) in mo decks 1-5, mg / m2 / mi / m3 fights unmeasured (ref6); card-balance.json: 5 rows outside Maps 0-20, advanced pass 393 of 410, pool 154 of 403 (bal25); no card power row for hedgehog-scout, opossum-faker, spitfire-sawfly-grubs, buck-brawler, courier-pigeon (side1); 118 price lines lack their history (skill2); pvp test decks: chipmunk-skirmisher not in play, decks not legal (pvp1).
8. **Road numbers** (ROAD50-56 levers): Shield overrides over 2x the rule: 13-8 41 (rule 15), 14-A-3 40 (9), 34-7 79 (34); 38 fights with their own lower Health (at most 20); under 60% of the bramble: 4-1 3/11, 4-2 4/11, 4-4 4/13, 14-1 4/14, 14-2 4/14, 14-4 6/14, 14-6 5/16, 14-7 5/16, 14-8 6/16, 35-1 8/15, 35-3 8/15 (level-curve); tower floors 48 and 49 not harder than the floor below, worst floor 67 off its rating (bound 20) (keywords-w3); 47 Maps 21-40 fights under the Rare share (17-4 0/19, 22-A-1 0/16, 11-1 0/12 ...) (road-rarity); boss band 18-A-9, 20-A-4; 8 main fights unmeasured (m2-c1, 17-A-5/6/7, m3-c1, 34-1/2/3); the stored measure predates today's decks (thematic); trench left 43%, right 60%, core 7% overwhelmed (trench).
9. **Stale generated or proposal files** (regenerate with their tools; canonical/ and game files, not test files): map-swap-suggestions.json, 17 To remove + 2 To add items (mapswap1); pack-bonus-suggestions.json suggests 3 cards BIOME2-C placed: jay-pilferer, marmot-stonecutter, guano-beetle (packset1); pack-plan.json (CONTENT16) covers 918 of 942 live cards, 24 without a source (content16), so 36 pack-panel source-tag checks fail (ui29); bramblewood-taxonomy.js not what tools/type_taxonomy.py writes, BIOME2-C species not taxonomy nodes (tx); stored source.tier 4 on Maps 34-35, want 5: tusked-vanguard, snapstick-turtle, badger-sapper, woodland-brawler, porcupine-roller, box-turtle (n221).
10. **Themes and focus table**: Maps 34-36 (mwg, mbb, mjr, BIOME2-B) have no THEMES row in tools/thematic_pass_2026_10_19.js; off-theme 20-9 crocodile-ambusher / nightshade-moth, 23-1 proboscis-monkey, 23-2 / 23-6 / 23-7 bison-bulldozer (thematic). MAP_FOCUS_SKILLS (arena_app.js, game code) rows 18 packLeader / pack / siege, 32 fireArrow, 36 poisonGas / bloodlust: no first-listed card carries them at Level 1 (uifin).
11. **Game code (UI track)**: `@media (max-width:640px)` in arena_template.html 16396-16472 (UXD, UX1207, UXB, UXC, 12-07) breaks UISWEEP3's 560 / 900 breakpoints (uisweep3).

## OWNER
1. **Skill count**: BAL34-2 a's 2.5 or the 11-10 "2-3 skills, strictly": Owl Fletcher, Owl Sentinel, Great Horned Owl, Eagle Diver, Cave Flitter, Echo Screecher (4 with Flying + a day/night key), Snow Ermine 3, Dromedary 3, Puddle Hopper 2.5 (bf5 3, en6).
2. **CARRY1's picks** (docs/design/carry-picks-2026-11-20.json): 13 maps lack an entry, picks from later maps, after MAPORDER1-B / CARDMAP1: re-pick for the 0-50 order or retire CARRY1 under CARDMAP1 (carry1).
3. **Daunt before Eyrie Heights**: BIOME2-C gave Pistol Shrimp Daunt 2 and Flashlight Fish Daunt 2 (Level 2) on The Sea Grotto (m2, Map 13); owner 11-25 "daunt can stay, at eyrie heights" (Map 25): keep (Daunt premieres on Map 13) or swap their skills (daunt2 9).

## Every test
| Test | What fails | Cause (package, commit) | Verdict | Action |
|---|---|---|---|---|
| bal11-wk | WPRO decks hold 62 cards off their map's list | CARDMAP1 lists, SKDIST3 (bees to Map 1), BIOME2 moves | DATA | DATA 7 |
| bal12 | Nautilus Drifter's Forestry x home; Dune Packrat's gain 3 price; Stealth; band | SKDIST3 (12-05, 0a9f27e4d) took the Forestry; BUDGET3 RB3-1 a priced Delivery 2.5 x N^0.26, SHAPE1 set Delivery 2; Stealth / Rafflesia: DATA 1, 6 | STALE + DATA | re-pointed: every Lumber maker's Delivery = Delivery's price x its home multiplier; the Packrat's Delivery by its SHAPE1 line. Left: DATA 1, 6 |
| bal13 | late-priced card in mif:22-A-5; mbb:35-3 over its copy cap | BIOME2-B (75d2a82fb) | DATA | DATA 2 |
| bal14 | items unmeasured; Remember; ref5 decks at Lv 1; bpro2 / wpro | pipeline 12-06 re-measures; MAPORDER1-B Map 0 level 0 | DATA | DATA 1, 7 |
| bal2 | 35-3 Muntjac x5 off the copy ladder | BIOME2-B | DATA | DATA 2 |
| bal21 | mif:22-A-5 Siege Rhino | BIOME2-B | DATA | DATA 2 |
| bal25 | card power report scope, games, advanced pass, pool | BIOME2-B moves, RARPOW1's basic-only run | DATA | DATA 7 |
| bal3 | 4-1 has 4 distinct cards | BIOME2-B | DATA | DATA 2 |
| bal7 | K14: 36-3 | BIOME2-B (36-3 a new fight) | DATA | DATA 2 |
| bal9 | JJ24, JJ12 slot / cap, Ladybird Guard not the 12-5 reward, JJ21, JJ28 Gaboon Viper not a Guardian, JJ7 | MAPORDER1-D (570715702: 12-5 an elite, the Ladybird a pack card of mh); MAPORDER1-E re-fit (540392d0c) moved the Viper's Guardian to Level 2 | STALE + DATA | re-pointed: the Ladybird in play on mh's list; Guardian read by Level 10. Left: DATA 3, 6, 7 |
| bf5 | 3. skill count; 3. a BF5 cut back (European Lobster Armor 1); 4. budgets | the owner's SKILLVAR1-1 a line (MAPORDER1-E, 12-01) gave the Armor back | STALE + DATA + OWNER | re-pointed: a SKILLVAR1-1 a line may give a cut key back. Left: OWNER 1, DATA 6 |
| bl | Pond Algae under 85% of N | BUFF1 | DATA | DATA 6 |
| bx | Greyplume Fledgling vs Otter Kit | BUFF1 / FIXC2b | DATA | DATA 6 |
| carry1 | 13 maps without picks, later-map picks, index.html picks | the picks file predates MAPORDER1-B / CARDMAP1 | OWNER | OWNER 2 |
| content10 | 2-2's Starfish slots; m2:4-2's first-clear card | ROAD53 r1 re-picked 2-2 (its record), the helper read ROAD50 / 51 files only; BIOME2-B re-pointed 4-2 (lions-mane-jelly) | STALE | re-pointed: road5x records, a BIOME2-B dated row; passes |
| content16 | the CONTENT16 pack plan covers 918 of 942 | proposal predates CARDMAP1 / PACKS2 / BIOME2 | DATA | DATA 9 |
| content17 | Tidefolk Harpooner budget; Pinecone Crossbill's art prompt | NAME1 (Red Crossbill; the prompt keeps the old heading) | STALE + DATA | re-pointed: the prompt by the NAME1 old name. Left: DATA 6 |
| content18 | Elephant over budget at Map 14 | SHAPE1 / BUFF1 | DATA | DATA 6 |
| content2 | Gravel Mole / Badger Stonemason / Pumice Beetle pack slots; Gilded Roadwarden in 13 places | PACKS3b's Pack 5 (Map 32+), FIXC3's pack extras, CARDMAP1 (Pumice Beetle to m9); NAME1 (Barded Horse) | STALE | re-pointed: a pack card at its own list's pack (PACK_SCHEDULE) or a pack extra; NAME1's name in the 12 packs, Cataphract Destrier still gone; passes |
| daunt2 | Bittern Enfeeble; Intimidate carriers; Daunt before Eyrie Heights | FOLD9b (owner's Enfeeble 1); BIOME2-C (Red Panda Intimidate, Giant Otter); the early-map list in old numbers | STALE + OWNER | re-pointed: FOLD9b line, BIOME2-C lines, early maps by today's numbers. Left: OWNER 3 |
| decisions | Lilypad Reach is Map 6 | MAPORDER3 (23af046c8) | STALE | re-pointed: Map 4 after Map 3; passes |
| deck1 | PRO / BPRO decks (266) | CARDMAP1 lists, map order | DATA | DATA 7 |
| df3 | 20-B-1 leads with a card not in its deck | BIOME2-C repaired the deck to its pool; SKLEAD1 lets any card of the pool lead | STALE | re-pointed: a leader off the deck is on the fight's map list; passes |
| e5det | the game path did not start ([object Promise]), so 2 of 3 seeds | AUDIT2 (bwGate: a refSet start waits on the ref-decks file) | STALE | re-pointed: awaits the start; passes (300 s) |
| econ1 (10-30) | Murgle's host Map 8 | MAPORDER3 | STALE | re-pointed: Map 7; passes |
| econ1 (11-23) | the Sunken Grove pays like Map 15 | MAPORDER3: it opens at Map 14 (96 / 34) | STALE | re-pointed: pays like the map it opens at (40 + 4n, 20 + n); passes |
| econ3 | Murgle's line regex; crash `window is not defined` | MAPORDER3's comment after `mapNumber:7`; UXD's `window.matchMedia` in mapHeadFolded | STALE | re-pointed: the comment allowed, a `window` stub (desktop); passes |
| ed | B#10 Camp clicks 355 ms (two tests at once) | load | FLAKE | alone 3 of 3 pass (55, 55, 53 s) |
| en4 | Lodge Engineer's obtain map 6 | MAPORDER3 (Lilypad Reach Map 4) | STALE | re-pointed: the map's own number; passes |
| en6 | three cards over two skills | SKILLVAR1-1 a / BIOAUDIT1 lines | OWNER | OWNER 1 |
| en8 | Marmot Stonecutter's source and list | BIOME2-C placed it on mv | STALE | re-pointed: a BIOME2 placement on its source map's list; passes |
| eng10 | Electric Ray 2/7 | ROAD55's re-fit after MAPORDER3 (12-05) | STALE | re-pointed (shared `restatedTo`); passes |
| eng13 | Slow carriers | the owner's Grass Snake row (folded 11-24), BIOME2-C's Banana Slug | STALE | both pinned by id; passes |
| eng19 | Grant Shield carriers | BIOME2-C's Common Eider | STALE | pinned by id; passes |
| eng23 | 59 Rodents | BIOME2-C's Bamboo Rat (60) | STALE | count 60; passes |
| eng50 | cards carrying rend | SKDIST3: Obsidian Scorpion, Grindstone Boar, Walrus | STALE | pinned by id; passes |
| gd2 | crash: `pools[m].cards` of undefined | BIOME2-B made mn a side map of m4 | STALE + DATA | re-pointed (`poolList`). Left: DATA 3 (now visible) |
| keywords-r | Illuminate carriers; Quick on Mountain Hare | BIOME2-C's Flashlight Fish; FOLD9b (owner's Quick + Evasive) | STALE | re-pointed; passes |
| keywords-w3 | tower floors 48, 49; worst 67 | card re-fits | DATA | DATA 8 |
| level-curve | Shield overrides, lower Health count and floor | ROAD50-56 levers | DATA | DATA 8 |
| listfix2 | two owner-cut cards listed again | BIOME2-C | DATA | DATA 4 |
| lvl10 | level rows, caps, Level 1 reach | FOLD9 folds, BIOME2-C Eider, SHAPE1 | DATA | DATA 5 |
| mapexec1 | Proboscis Monkey / Clownfish moves; note format | BIOME2-C moved both again; writes "(BIOME2-C):" | STALE | re-pointed: a BIOME2 move supersedes the op; bracketed package names; passes |
| mapswap1 | 19 suggestions unresolved | stale generated file | DATA | DATA 9 |
| n221 | 6 stored tiers 4 on Maps 34-35 | BIOME2-B moved them past Map 32 | DATA | DATA 9 |
| packset1 | 3 suggested cards now placed | BIOME2-C placements | DATA | DATA 9 |
| pro | 789 PRO / BPRO / WPRO checks | CARDMAP1 lists, map order | DATA | DATA 7 |
| pvp1 | chipmunk-skirmisher out of play; decks | BIOAUDIT1 swaps | DATA | DATA 7 |
| ref5 | Otter Centurion Lv 0; Map 6 collection 0.71 | FACTION2-4 | DATA | DATA 7 |
| ref6 | Otter Centurion faction card; 4 maps unmeasured | FACTION2-4, MAPORDER1-A fights | DATA | DATA 7 |
| rewards-pass | pack pools hold two rewards; Giant Otter; two side maps' rewards; Smugglers' Grotto after Map 9 | BIOME2-B / C; MAPORDER3 (The Morel Hollow is Map 8) | STALE + DATA | re-pointed: the gate is mu, Map 8. Left: DATA 3 |
| road-rarity | crash: `reserved` of undefined | BIOME2-B: The Long Burrow is built at load (no source map) | STALE + DATA | re-pointed: no source map = no road fight. Left: DATA 8 (47 Rare shares, now visible) |
| rw3 | Maps 23 and 26 without an exclusive | BIOAUDIT1 / BIOME2-C moves | DATA | DATA 3 |
| shields | 0-B-x counted as Map 12; Murgle floor 10; Old Bramble totals | MAPORDER3 (the Old Bramble Map 11, Murgle off Map 7) | STALE | re-pointed: Map 11, floor 10 at Map 12.5 (25); passes |
| side1 | 5 cards without a power row | card power rows | DATA | DATA 7 |
| skill2 | 118 price lines without history | later price passes | DATA | DATA 7 |
| skir2 | Tasmanian Devil off mr; the decision names old names | BIOME2-C moved it; NAME1 renames | STALE | re-pointed (`biomeMoved`, `oldName`); passes |
| thematic | Long Burrow rewards "missing"; doc lacks Wavechaser Sanderling; themes, off-theme, bands, measures | BIOME2-B (mlb built at load); NAME1 (advanced name) | STALE + DATA | re-pointed: the built map, the NAME1 old name. Left: DATA 8, 10 |
| tools1 | the temp repo's runs fail (0/1/0) | PERF1205d: run.js preloads tests/lib/built-page.js | STALE | the temp repo gets the file; passes |
| trench | overwhelmed 43% / 60% / 7% | SHAPE1 / BUFF1 cards | DATA | DATA 8 |
| tu2 | Murgle's preview regex | MAPORDER3's comment | STALE | re-pointed; passes |
| tx | taxonomy not regenerated; species nodes | NEWCARDS / BIOME2-C species | DATA | DATA 9 |
| ui2 | none alone | load (CI shards) | FLAKE | alone 4 of 4 pass (232, 150, 154, 163 s) |
| ui29 | 36 pack-panel source tags | the CONTENT16 plan | DATA | DATA 9 |
| ui52 | crash: `n` of undefined; then #9 Shop row | BIOME2-C took the Tasmanian Devil off every list; AUDIT2's gated editor; NAV4's Shoppes Tier 2 row | STALE | re-pointed: a listed card (Gull Thief), await the editor, the Shop page's row is the Shoppes row; passes |
| uifin | MAP_FOCUS_SKILLS rows 18, 32, 36 | BIOME2-B / C moves (game table) | DATA | DATA 10 |
| uisweep3 | stray max640; 390 core order; curtain timings | UX1207 / UXB / UXC / UXD (12-07); NAV4's scrolling Tier 1 row (owner 12-06), TESTFIX33's pinned 🏠; timings: load | STALE + DATA | re-pointed: on a phone the 🗺️ by row order; the curtain checks pass alone 3 of 3 (55 s each). Left: DATA 11 |
