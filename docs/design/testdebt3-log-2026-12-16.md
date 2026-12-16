# TESTDEBT3 log (2026-12-16)
Brief: /home/claude/briefs/testdebt3.md. Branch testdebt3 (from batch-1023e f7d6357d0). SMART A7. Source list: GitHub run 49743860411 on live 564a5c5f8, 72 failing (`gh run view --log-failed`; artifacts blocked by the proxy).

## Progress
- 1a. res4 "Forge tabs: one tab a map": stale pin. ECON3 FINISH11 (ECON2B-2) set `RES3_FORGE_TAB_MAP.refine` 24 -> 11 on purpose (Foil and Hex open with the Forge). Re-pointed: Refine opens with Upgrade; every other tab still one a map. 55/55.
- 1b. reward-screens B1: stale pin. ECON3 ORE1 (ECON2B-3) labels the wallet's `metal` "Ore" (key unchanged). Probe of the claim screen: `w-3 is-currency|+3Ore`. Re-pointed to `+<paid> Ore` at the item's end. 130/130 (runner, 83 s).
- 2. bugs1: stale stub. CD1 (12-14) added `cd1TrapSnap(el)` to vis5HzSprung after BUGS1; the cut-out run lacked it (ReferenceError). Stub added. 18/18.
- 2. eng14 (2 checks): stale. (a) SKMAP1-CARDS (owner 12-12 01:56) moved the Bolas Spider's bola 2 to Tangle (strangle bind 1): Bola carriers net-thrower, yeti-snarer, yeti-tracker. (b) 8-7's fields: BALROAD2 d88010d9b (12-14) gave it Stalactites + Echoes from the pool (was Darkness + Sulphur Fumes); re-pointed to "every Map 8 fight whose canonical/map-fields entry lists Darkness plays 1 in 4, none Pitch Black but 8-8". 53/53.
- 2. eng19: stale. SKMAP1-CARDS (owner 12-12) dropped the Alpine Marmot's arrival Shield for Hibernate. 63/63.
- 2. fx3 / fx4: stale. BALROAD2 (d88010d9b / 83003898f, 12-14) moved Map 14's fields inside its pool: Wildfire Front 14-6 -> 14-7, 14-5 lost Scorching. Both now read the fights from canonical/map-fields.json (every Wildfire fight: no Scorched Ground or Scorching; every Scorching fight without either keeps it; Map 14 among them). 48/48, 96/96.
- 2. content10: crash fixed, still failing. MAPS2 charted Map 24 (23 main maps 2-24) and added mtg / mfs / mtp with no CONTENT10 plan or review row (TypeError on `r.chosen` hid the rest). Re-pointed both; 26 checks now show: archetype cards on MAPS3 lists (tithe-collector mcq, flagellant-vulture mtr / mbc and their decks), 2-x Sea Turtle / Rock Pool Starfish, 19-6 card, fiddler-crab-swarm (TESTDEBT1-1). Not cheap: left.
- 2. daunt2 (3 checks): stale. SKPREM1 (owner 12-14 15:32) took Daunt off the Whale Shark and moved the Bittern to a Map 30 basic-pack card; SKPREM1-1 a (BALDEC1) puts Daunt's row on The Scout Camp (Map 24, Golden Eagle). Re-pointed to the dated lines / the game's cardObtainMap / the map-skills row. 69/69.
- 2. dec1: stale. CONSIST1-3 (12-14) made Anvilwhisker Otter mbk 71-3's reward (Map 36); the obtain map is its source map's number. 20/20.
- 2. content18 (3 checks): stale. SKMAP1-CARDS (owner 12-12 01:56) gave the Acorn Pelter Serrated Arrow (the engine shoots it physical: BOLT_EL + serratedArrow) and re-made the Snapgun Shrimp as a Stun carrier (no shot): a shooter re-made by such a dated line must leave its element another in-play shooter (shock: coral-current-eel, electric-ray, electric-catfish). Check 4 (the build's hooks) fails only without the runner's built-page preload. 131/131 (preloaded).
- 2. packs3b (4 checks): stale. MAPS2 / MAPS3: Map 25 is Storm Reef, Map 35 The Cenote (m10 / mbb are Maps 46 / 47); the pins read the map by number. 18/18.
- 2. shields (11 checks): stale. MAPS2 / MAPS3 renumbered the Old Bramble (49), The Frozen Crown m21 (38), the Eye (55), the Sundered Peak (40); pins read mapNumberOf and the node's kind, the rule unchanged. 1932/1932.
- 2. faction2 (2 checks). (a) **Real bug (tool):** `tools/skill2_apply_cards_2026_10_31.py` (the pipeline's re-fit writer, tools/pipeline/refit.js; PRICE6 9967216be used it) stamps every line "2026-10-31" whatever the day, so PRICE6's 12-15 re-fit of Riverside Peddler (2/5 -> 2/3) read as an October line and the stat pin could not see it; and a re-run cut the note at the first older line of its label, dropping every later dated line (at risk today: 4 cards with a mid-note "SPEED1 refit" line, 47 with "SKILL2 re-fit"; none lost yet: the 17 PRICE6 notes only grew). Fixed: dated the day it runs (`--date`), a re-run replaces only its own same-day last line (scratch test: three runs, history kept, one line a day). tests/lib/redesign.js `pipelineRefitTo`: a "2026-10-31 SPEED1 refit / PRICE6 re-fit" line after a Nov / Dec line, the note's last A/H line, counts (owner 12-06 11:43 standing order). (b) stale: Reserved slots r23-r28 (Maps 57-62, no fights) ended the chain; "the last built map" skips reserved ones (Map 56). 82/82.
- 2. rw5: 1 of 2 re-pointed (mapUnlockNumberOf pins read today's numbers: MAPS2 / MAPS3). Left: 5 cards store a `source.tier` that is not their map's (armored-mastiff 1@mrf, bramblewood-macaque 1@mdv, webspire-sentinel 1@mdd, carrion-fly-swarm 2@mo, raccoon-warlord 1@mcm): inert data (the game deals by basicPackTierOf), a cards.json fix (tools/fixc3_tiers_2026_12_04.js), not this package's files.
- 2. econsk1 (3 checks): stale. The owner's 12-12 Maps 0-40 table (map-skills.json) features Forestry on The Pinewood Taiga (Map 21) and SKMAP1-CARDS placed Dam-keeper Beaver / Cone-cutter Squirrel there: carriers may sit on lists from Forestry's row on. Plunder (PRICE6 12-15) and Barter (PRICE1 12-13) are measured now (measuredConf high): an estimate or a dated measure. 109/109.
- en8: not cheap. Marmot Stonecutter (source mv, listed on mcq) and Carrion Crow (source mt, listed on mtr): source.map behind the SKMAP2 list moves (cards.json data); Salvage revived by the owner's table on mbk (Map 36): Anvilwhisker Otter, Woodpecker Finch. Left.
- 2. uiorder1 (5 checks): stale. CODEXDISC1 (owner 12-12 01:24) shows an unmet skill as (?): the probe marks its six skills met (coachSeen, as tipfix1). Passes (runner).
- 2. mapskill: stale. NEXTTURN1 (owner 12-14 15:32) made Suggest New full-strength blue #2f6fd0 | red #c62828 (was 40% mixes). Passes (runner).
- 2. pips2: **two real bugs (app, arena_app.js), one stale read.** Page probe: `eng28PipHandled('blind')` true, no pip: the source scan matched the string `'blind'` in the Blind-now pip's status lookup (`k.k === 'blind'`), so Blinding (SKMAP2-CARDS's Cenote carriers Margay, Cave Swiftlet) showed no pip; fix: the scan ignores `k.k === '...'` lookups (the only one in abilityBadges / triggerBadges). `leader` sat in ENG28_PIP_OPT_OUT ("leaders wear their own ring"), but since SKNEW1 it is the Natural Leader skill (17 cards; Loyal / Usurper count it) and boardIsLeader rings only the deck's leader: no ring, no pip; fix: off the opt-out list (generic pip; eng28's pin follows). Relict: the test read raw cards.json; the page loads through retireDef (Relict -> Mountain Climber), so the test now does too (and the speed allow entry, a retired key, left). Built; pips2, uiorder1, mapskill, eng28 pass (runner).
- Disk: 2.4-2.5 GB free (guard wants 3 GB; 16 GB loose git objects, other packages' worktrees): browser runs refused after 17:00. Not mine to clean.

## The sort: all 72 of run 49743860411 (test, cause, class, action)
Classes: **stale** = a later owner decision or package changed the rule (re-point to the canonical source with its id); **bug** = the game, its data or a tool is wrong; **owner** = an owner card outside the budget (record it in `tests/lib/known-out-of-band.js` once card power supports it, CLAUDE.md 12-06 11:30); **work** = stale, but the re-point needs a rebuild another track owns (reference decks, card power run, pipeline). Fixed = passes here now.

| Test | Cause | Class | Action |
|---|---|---|---|
| res4 | ECON3 FINISH11 (ECON2B-2): Refine opens Map 11 with Upgrade | stale | **fixed** |
| reward-screens | ECON3 ORE1 (ECON2B-3): wallet metal reads Ore | stale | **fixed** |
| bugs1 | CD1 (12-14) added cd1TrapSnap to the cut-out function | stale | **fixed** |
| eng14 | SKMAP1-CARDS took Bola off the Bolas Spider; BALROAD2 moved 8-7's fields | stale | **fixed** |
| eng19 | SKMAP1-CARDS took the Alpine Marmot's Grant Shield | stale | **fixed** |
| fx3 | BALROAD2: 14-5 lost Scorching | stale | **fixed** (reads map-fields.json) |
| fx4 | BALROAD2: Wildfire 14-6 -> 14-7 | stale | **fixed** (reads map-fields.json) |
| daunt2 | SKPREM1: Whale Shark Daunt off; Bittern a Map 30 pack card; SKPREM1-1 a Daunt row Map 24 | stale | **fixed** |
| dec1 | CONSIST1-3: Anvilwhisker Otter mbk 71-3 reward (Map 36) | stale | **fixed** |
| content18 | SKMAP1-CARDS: Acorn Pelter Serrated Arrow; Snapgun Shrimp Stun | stale | **fixed** |
| packs3b | MAPS2 / MAPS3: Map 25 Storm Reef, Map 35 The Cenote | stale | **fixed** |
| shields | MAPS2 / MAPS3 renumbered mo / m21 / me / m11 | stale | **fixed** |
| faction2 | PRICE6's re-fit line stamped 10-31 by the note writer; Reserved slots 57-62 | bug (tool) + stale | **fixed**: tools/skill2_apply_cards dates its lines, keeps history; tests/lib/redesign.js reads the old stamps |
| econsk1 | owner's 12-12 table features Forestry on Map 21; PRICE1 / PRICE6 measured Barter / Plunder | stale | **fixed** |
| uiorder1 | CODEXDISC1: unmet skills read (?) | stale | **fixed** |
| mapskill | NEXTTURN1: full-strength blue / red | stale | **fixed** |
| pips2 | Blinding hidden by a status-lookup false match; Natural Leader opted out; Relict retired | bug (app) x2 + stale | **fixed** (arena_app.js, rebuilt) |
| vfxd | SKPREM1 took Mountain Climber off the Snow Leopard | stale | re-pointed to the Chamois Leaper; browser run pending (disk guard) |
| content10 | MAPS2 charted Map 24 + 3 new maps (crash hid 26 checks); MAPS3 lists hold archetype cards (Tithe Collector, Flagellant Vulture) on Maps 26-31; 2-x / 19-6 road picks; Fiddler Crab Swarm | stale + work | crash fixed; the LIST-1104 archetype rule vs the owner's MAPS3 table needs a decision (card-data track) |
| rw5 | unlock pins (MAPS2 / MAPS3); 5 cards' stored source.tier off their map's | stale + bug (data, inert) | pins fixed; `source.tier` re-derive (tools/fixc3_tiers) on the card-data track |
| en8 | Marmot Stonecutter / Carrion Crow source.map behind SKMAP2 list moves; Salvage revived on mbk | bug (data) + stale | source.map re-derive (card-data); Salvage row re-point |
| reward3 | SKMAP1-CARDS put the Cottontail (T-1/T-2 base card) on mtg as a pack card: Pack 1 deals it | bug (data) | card-data: take it off mtg's pack list or mark it a reward (REWARD3 rule) |
| pips3 | page.evaluate null.style (an element the test drives is gone) | stale (likely) | browser root-cause, disk permitting |
| pips4 | Dry / Masonry / Momentum pips state | unknown | browser root-cause |
| ux1207 | profileGoogleBtn 85x23 under the 40 px tap rule | bug (app CSS) | give the profile Google button a 40 px target |
| mobile-nav | 360x640 admin on: buttons overlap | bug (app CSS) | admin row layout at 360 |
| hub4 | hub search index 2533 KB > 2.5 MB budget (docs growth) | bug (size) | hub search index trim (hub track) |
| lab-errors | Lab manifest registers st-bludgeon-hit (+7) without an inventory id | bug (data) | add the ids to docs/effects-inventory-2026-10-15.json (FX track) |
| tools1 | CI checkout: worktree cache checks; interrogate description 304 chars; retro names a file CI lacks | stale (CI env) | run its cache part only in a git worktree; shorten the description (config) |
| cardnew3 | Carrion Fly L1 / L10 out of band after PRICE6 re-prices | owner/work | pipeline re-fit or owner list |
| bf5 | >2 skills (SKCOUNT1-1); ants / owl over halved budget | owner (ants, owl: FOLD7 / owner edits) + work | SKCOUNT1-1; known-out-of-band after card power |
| budget2 | cinder-stoker, alpine-marmot, glass-frog, red-panda, salp, sabretooth-fossil out of band | work (pipeline re-fit; Salp / Cinder Stoker RD) | pipeline re-fit; owner list only for his designs |
| bal12 | Stealth price vs its measure; band list (DEC1 holds) | work | PRICE pipeline; band re-fit |
| bal9 | JJ12 reward slots, JJ21 band, JJ5 Grey Seal Bull, JJ28 defenders, JJ7 ref decks | work | reference decks rebake; lists |
| bal13 | late-priced cards in 18/19-PRO decks; mtg ladder | work | reference decks rebake |
| bal14 | 103 skill items unmeasured at bramble 15; Remember; progression decks Lv 1 on Map 0 | work | pipeline measures; ref decks |
| bal21 | PRO deck notes / removals | work | reference decks rebake |
| bal24 | pro-ease-skwk4-after.json has no ladder rows | work | ladder rebuild |
| bal25 | card power report scope / pool | work | next card power run |
| bal7 | M3 dung-beetle out-of-play flag; K14 on Maps 21+ (MAPS2 fights) | bug (flag) + work | flag the Dung Beetle; Maps 21+ parked (BAL17-2) |
| bx | Greyplume Fledgling / Otter Kit mirror pair off | work | re-fit the pair |
| en6 | Dromedary 3 skills, Ent 2.5; Gull Thief over (owner's, BUFF1b) | owner + work | SKCOUNT1-1; owner list |
| content17 | 11-11 list picks moved; Tidefolk Harpooner over at Map 9; Quill-flinger source | work | card-data |
| content19 | Map 7/10/14 pack pins (MAPORDER3 / MAPS2) | stale | re-point to numbers (cheap next) |
| content2 | THEME2 placements, Stone gatherers, Badger Stonemason | stale (SKMAP1 / DATAFIX) | re-point |
| content16 | CONTENT16 pack plan predates CARDMAP1 / MAPS2 | work | pack plan redo |
| ui29 | same pack plan (counts, suggestions) | work | pack plan redo |
| n221 | THEME2 lists; Kelpborn Otter; m21 Pack 5 cards revealed | stale + work | re-point to MAPS2 numbers |
| name1 | first sightings moved / new (Chuckwalla, Sea Cucumber, Snow Leopard ...) | work | DATA1214 rename table |
| node-ids | Undercroft (muc) keys 11-UC vs shown 25-UC (Map 46) | stale (decision) | key prefix vs host map: a call |
| field4 | fields name a skill before its premiere (twilight / nocturnal ...) | bug (data) | fields track: swap or premiere |
| biome3 | 17 maps without a unique field; renamed fields shared; Tunnel Wind | stale (BALROAD2 / MAPS2) | re-derive or re-point |
| uifin | MAP_FOCUS_SKILLS rows vs Level 1 carriers | bug (data, known) | re-derive rows from map-skills.json |
| carry1 | picks predate MAPS2 / MAPS3 order | stale | re-pick (CARRY1b again) |
| listfix2 | Caiman Hatchling / Archerfish re-listed; Fiddler Crab Swarm | bug (data, TESTDEBT1-1) | DATA1214 |
| lvl10 | Adder / Mole Cricket / Eider level tables; caps at N(L) | owner + work | his designs (FOLD9): owner list |
| level-curve | Shield overrides > 2x, lower Health fights | work | road re-tune (BALROAD) |
| road-rarity | Maps 25-40 / 71+ fights under the Rare share | work | Maps 21+ parked (BAL17-2) |
| rw3 | mcm / msn skirmishes pay nothing first; Maps 43-56 no exclusive | work | MAPS2 / MAPS3 new maps' rewards |
| thematic | off-theme 20-9 / 23-x; no theme rows; boss band; unmeasured | work | THEMES rows + road measure |
| rewards-pass | mbb rewards in basic packs and bundles | bug (data, known) | rewards (DATA track) |
| packset1 | 22 < 24 Hummingbird tutorial suggestions | work | owner's tutorial picks |
| pro | 49-x decks hold unobtainable cards | work | reference decks rebake |
| deck1 | 8-A PRO / BPRO hold later cards | work | reference decks rebake |
| pref | 1-PRO-3/4 unmeasured against both sets | work | pref measure |
| ref5 | Otter Centurion Lv 0; Map 6 collection 0.69 | work | ref5 rebuild |
| ref6 | 36 maps vs 25; faction card in mg decks | work | ladder rebuild |
| pvp1 | Chipmunk Skirmisher not in play | work | PvP decks re-tune |
| side1 | 5 cards without a card power row | work | next card power run |
| skir1 | 25-1..7 not in SKIR1 / SKDESIGN1 records (MAPS2's Map 25) | stale | record MAPS2's fights as a source |
| lead | 24 fights not in the saved plan (MAPS2 / MAPS3 fights) | work | leader plan rerun |
| winrate-panel | Maps 24, 38-44 report decks vs game decks | work | winrate report rerun |

**Totals (72, a row counted by its first class):** stale 27, bug 13, owner 4, work 27, unknown 1 (pips4). Fixed 17 (15 stale; faction2 and pips2 with 3 real bugs: the re-fit note writer, Blinding's and Natural Leader's pips). Still failing 55: stale 12, bug 11, owner 4, work 27, unknown 1. vfxd re-pointed, its browser run waits for disk (counted as stale, not fixed). Cheapest next: content19, skir1, content2, n221, carry1 (stale pins), ux1207 / mobile-nav (CSS), lab-errors (inventory ids), reward3 (Cottontail).

## Verification (17:05)
- Final tree, run directly with the built-page preload (the lock refused: disk 2.3 GB, guard 3 GB, from 16:50 to 17:00): bugs1, eng14, eng19, fx3, fx4, daunt2, dec1, content18, packs3b, shields, faction2, econsk1, res4, eng28 all pass.
- Browser, runner under the ui lock: reward-screens 130/130 (before the rebuild); pips2, uiorder1, mapskill pass on the rebuilt page.
- Not run: smoke and vfxd (disk guard). Next run: `bash tools/pipeline/locked.sh --class ui node tests/run.js --smoke` and `--only '^tests/vfxd-2026-12-07'` once 3 GB are free.

## Review fixes (coordinator, FIX FIRST)
1. tests/lib/redesign.js `pipelineRefitTo` reads any stamp (`<date> SPEED1 refit | SKILL2 re-fit | PRICE6 re-fit (decision PRICE6-1): A/H -> A/H`), the "after a Nov / Dec line" condition only for the old 2026-10-31 stamp; still only when it is the note's last A/H line. Loop: the 816321c9c helper read a new-stamped note false (red), now true.
2. arena_app.js `eng28DeckLeaderLive`: no generic Natural Leader pip on the board card boardIsLeader rings (looked up by bopts.live.uid through liveEngineCardByUid); hand, Codex and any other Natural Leader keep it. Check in pips2 (stand-in board: leader L1, second Natural Leader N2). Rebuilt.
3. tools/skill2_apply_cards_2026_10_31.py `--cards <path>`; tests/testdebt3-2026-12-16.js (in run-all.sh): copy of cards.json, runs on 12-16, 12-16 again, 12-17: every note before is the start of the note after (plains-zebra keeps its lines after an old SPEED1 line), one line a day, the real file's sha unchanged; plus the stat pin on old / new / October-only / superseded stamps. 15/15.
4. eng14 label names the three Bola carriers; the tool header says "on the same day".
- Backlog: TESTDEBT3-BUG1..7 (Cottontail in Pack 1, rw5 source.tier, en8 source.map, profileGoogleBtn 85x23 (A11Y2), admin buttons at 360 px, hub search index 2533 KB, effects inventory ids).

## Verification after the review (17:20-17:35, tests/run.js under locked.sh, disk ok)
- Smoke: 4 passed, 3 cached (passed before on identical inputs), 0 failed.
- 37 tests (vfxd, reward-screens, the 14, eng28, pips2, testdebt3, uiorder1, mapskill, the 19 shapedTo users): 33 passed; bf5 (30 / 4), bal9 (22 / 29), bal12 (23 / 25) fail exactly the checks they fail on CI run 49743860411 (known, in the sort); vfxd failed one timing check beside another test (five pops at 240 ms: tops 239-413, load 5-6), passed alone 48/48 (the climber check passes): flaky under load, not this change.
