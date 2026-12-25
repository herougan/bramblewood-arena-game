# Overnight queue (the checker launches from the top of each lane; the critic and self-check append)
Briefs: docs/overnight/dod-briefs/<ID>.md (DOD1, 03:40) unless a path is given. Lanes run one package at a time; C / D items run alongside anything.

- [ ] SELF1-1 LANESPLIT (lane A, next after CARDNAME1-FIX; replaces LOAD3; brief /home/claude/briefs/selfcheck-0535.md): Expedition UI -> bramblewood-expedition-ui.js, puzzle screens -> bramblewood-puzzle-ui.js (hooks + ensureGroup), puzzle data lazy via setData; >= 400 K chars headroom; then EXUI1 / EXFEEL1 (lane E) and PUZZLE2-4 (lane P) run beside lane A. Was LOAD3: win back app-script headroom (perf1205d ceiling 9e6, now ~8.98e6): move rarely opened screens into split groups (tools/build/load_groups.json, LOAD2's ensureGroup) and puzzle data out of the app script (fetched or grouped on first open); target >= 400 KB headroom, no ceiling raise

## Critic 3 07:50 (brief /home/claude/briefs/critic-0750.md; the Expedition after tonight's merges), ranked
- [ ] CRIT3-1 (lane E/A): bramble Health is never on screen though 9+ options trade it; stated costs wrong under the 14 floor (Drain "-12" costs 7, then 0)
- [ ] CRIT3-2 (lane E/A): activity choices give no feedback (no result toast for 6 of 6 options)
- [ ] CRIT3-3 (sent to EXRULES1): raw keys ui.ex4-task-goals / ui.ex4-task-missions on Unlocks
- [ ] CRIT3-4 (lane A): pacing: matches 7-15 rounds (64-139 s at Fast auto), 2 of 4 ended with both decks empty; human round ~3+ min vs E2's 2.5 -> a Finish button when no cards are left, 3x Auto
- [ ] CRIT3-5 (E + C): option lines don't say which cards / how long (Whetstone, Cook vs Rest, Blood Price); Trim has no line; greyed options give no reason
- [ ] CRIT3-6 (E, with EXFEEL1): the run's end points nowhere (no Trail Tree / Unlocks / marks link; chips not tappable)
- [ ] CRIT3-7 (lane R, economy DONE): Shells pile up (290-446 unspent; sim 121-164); 32% of runs never see the Shop
- [ ] CRIT3-8 (E/A): Merge hidden behind the 🃏 pill, no cue when a twin can merge
- [ ] CRIT3-9 (C + 1 line A): Expedition vs RPG words ("Exploration" and "Expedition" boxes together; "card sets" vs "Card bundles"; nothing says the week's pick goes to the collection)
- [ ] CRIT3-10 (E + C): the won run: Endless can't lose the clear but doesn't say so; the week's pick sits under "Start a run"
- Note for EXRULES1 (sent): expTutMoment4 maps every activity to one tip line. Note for EXBAL2: heal-after-fight artefacts do little in v4

## Critic 2 06:20 (brief /home/claude/briefs/critic-0620.md), ranked by player impact
- [ ] CRIT2-1 (lane A): deck editor at 390: 7 controls (one says "Hold Shift"), first pool card ~2 screens down
- [ ] CRIT2-2 (card names, with CARDNAME2): evidence favours Look 2 + left-aligned names in the phone hand (only 33-42% of each name shows with 5 cards); CARDNAME1-1 needs the owner's confirm
- [ ] CRIT2-4 (lane A): pack summary at 390: 64 px cards, badges and confetti over names and buttons
- [ ] CRIT2-5 (with E2E-RPG-5): the guest sign-in banner covers the open card detail
- [ ] CRIT2-6 (lane A): silent taps: locked Claim all, bramble tiles, card tiles
- [ ] CRIT2-7 (lane A): card detail chip line repeats facts ("Faction Factions", a Heron chip on a willow)
- [ ] CRIT2-8 (lane A): Claim all waits for Map 15 -> 6 ready claims = 6 ceremonies
- [ ] CRIT2-9 (lane A): raid "Coming Up" boxes look like broken images
- [ ] CRIT2-10 (lane A, amends UIFILTER1-1): sub-tab labels hidden even at 1366
- [x] Harness: tools/shot.py threaded server (07:45, coordinator)
- CRIT1-2's test must also cover: Card Collector fires for a brand-new guest right after Tutorial I with 2 cards owned (g390d-06-node-picked.png)

## Critic 04:50 (brief /home/claude/briefs/critic-0450.md), ranked by player impact
- [ ] CRIT1-1 (lane A, with E2E-RPG-5): the Expedition tour's dialogue dock covers Start a run and every choice; stale bubbles reappear (boss match, end screen); tests run with the tour off
- [ ] CRIT1-3 (card names, lane E after LANESPLIT): Expedition small card pictures have no names (leaders, army + Merge, Choose 1, foe army)
- [ ] CRIT1-4 (card names, lane A): first-deck window says 'These 20 go with you' but shows 10 nameless tiles
- [ ] CRIT1-5 (lane E): the Expedition match result uses RPG text (deck advice, 'Rework my deck' leaves the run); never says a heart was lost or wins of 10
- [ ] CRIT1-6 (lane A): map stop names cut off at 390 ('The Thistle Ba…')
- [ ] CRIT1-7 (lane C, texts): the main mode has five names (Exploration, Map, Road, Conquest, skirmish); home tip 'S is the rarest' is wrong (SS / SSS)
- [ ] CRIT1-7B (lane A): arena_app.js / template literals still saying Conquest / skirmish (arena_app.js 5215, 8997, 9165, 15250, 17506, 20120, 21210, 25955, 54187, 71772; arena_template.html 17436, 17439, 17461)
- [ ] CRIT1-8 (lane A): phone fight: foe's Health / Lumber chip unlabeled beside yours under 'You'
- [ ] CRIT1-9 (lane C-D): Trail Tree has no December (months start 2027-01): ten plain +XP rows
- [ ] CRIT1-10 (lane E): Expedition Level reuses the main game's bare 'Level N' text: two 'Level N /200 XP' bars with different numbers
- [x] QA lead (checked 06:17): no player path to switchTab('deck') in a live match (result buttons endMatch first; nav hidden in fights); cause of the console freeze unknown -> fold the one-line guard `if(tab === 'deck' && matchState && !matchState.over) return;` into CRIT1-2

- [ ] SELF2-1 PUZZLE2 (lane P) RUNNING 08:02: puzzle screens in a new bramblewood-puzzle-ui.js loaded as a lazy group, <= 10 hook lines in arena_app.js; data via setData

## Lane A: arena_app.js (one at a time)

- [ ] SPREAD1-APP (+ lower spread1's Map 21 cap from 12 to 10): move the Stomping Grounds 21 -> 24 and the Test Lab 21 -> 27 (SPREAD1-1)
- [ ] E2E-RPG-5: the NPC dialogue dock tappable over the guest's sign-in window
- [ ] EXFEEL1: Expedition effects and sound (artefacts, hearts, the 10th win, missions, Level-up)
- [ ] PUZZLE2: puzzle frame + Look closer + Who goes there? (docs/design/puzzle1-2026-12-16.md section 7)
- [ ] EXUI1
- [ ] CARDNAME2
- [ ] PUZZLE3: Paths
- [ ] PUZZLE4: Next round + Drill
- [ ] JUNIOR1-FACTION3
- [ ] GUARDZ1-FIX
- [ ] RANK2

## Lane R: bramblewood-rogue.js
- [ ] EXAI2: sensible bot picks (leader, start, pick or pass, artefacts)
- [ ] EXBAL2: reach-10 to 20-30%; each boss goal met in 25-75%

## Lane B: cards.json / decks
- [ ] TESTDEBT6 (after gd4kit merges; + fieldperf2 frost check failing on the batch head): pref + bal24 (PRO-ease marks) fail on the batch head; ref6's index.html label check stale (labels live in asset files); winrate-panel 5 failures (Maps 51-56 report); road-rarity 49 (TESTDEBT4-B29, also on main)
- [ ] FACTIONKIT2: Hummingbirds at Map 0 need a 3-Attack card at Map 0's budget (card-stat change; owner cards: numbers only)
- [ ] GUESTDECK5: 14 fights 20+ too easy on the honest yardstick (30-4, 28-5, 28-7, 27-4, 25-7, 38-5, 41-5, 46-4, 46-10, 45-2, 45-3 + bosses 30-7, 37-7, 36-3); full curve pass
- [ ] SPREAD1-CUR: curiosities for Maps 22-38
- [ ] SPREAD1-PACK: free packs on boss maps after Map 20 (with the economy measures)
- [ ] FACTIONKIT1 + GUESTDECK4 RUNNING 03:15 (/home/claude/briefs/gd4kit.md)
- [ ] NAME2
- [ ] SKMEASURE4 (AI level 3)

## C / D (alongside)
- [ ] SELF2-4 TESTFIX-NIGHT RUNNING 08:02: sx (4 new failures pinning 'Conquest' after CRITC1), hubdec1 (EXPASYNC5L2-1 group), ui1; triage codeai1, df3, mk, pale-desert, ux6 (fix or item each)
- [ ] SPREAD1-PREM: PREMDENSITY-1 broken on Maps 40-49 (1.8 premier skills a map vs under 1): spread the premieres or record the exception
- Standing (SELF2-5): every merge log line carries the app-script headroom; gd4kit's re-review must cover b1f4ca245 (a deck change made after its FIX FIRST); EXRULES1 merges only with fresh rogue tests + decisions with numbers
- [ ] PZFOLLOW (lane P with PUZZLE4): drop the unused 'shocked' ask, setData ignores non-objects, run-all comment, PUZZLE4 lets the player tap only the enemy row (or reword ui.pz-mp-next-q)
- Standing (SELF1-2 / -5 / -6): perf1205d in every app-touching merge check + headroom in the log line; re-review after FIX FIRST; LABDOD1-SIM merges only with EXA-40..45 in decisions.json + CHANGELOG + RV check + fresh rogue tests; FACTIONKIT1 merges with a YET 'apply it' item for its tutorial SQL and the Maps 0-4 gap stated

- [~] ARTFIX1 HELD for the owner (04:10, branch artfix1 1ed9a1556, ARTFIX1-1 YET: 85 card arts changed, rule 11-13 'never replace card art unless rejected'); still to redo: oarfish, opah, obsidian-scorpion, savanna-cheetah, phoenix-fledgling, rockslide-ram, floors m21 / mt. Was (C): trim baked-in grey frames from scenes / battlefields and repaint flat grey card backgrounds (newt-doctor, river-carp) with the art workflow's tools; QA gate
- [x] LABDOD1-ART (03:55): 19 boards on the round-4 canvas, picks in LABDOD1-ART-1 (YET); art flaws seen: grey frames baked into art/scenes/mushroom-bg.png and some battlefields, flat grey background on art/cards/newt-doctor.png -> ARTFIX1 queued
- [x] SPREAD1 (04:00): chart docs/design/spread1-2026-12-25.png; puzzle placement after MAPSK3 (docs/design/spread1-puzzles-2026-12-25.json: PUZZLE2-4 build from it); SPREAD1-1 DONE, SPREAD1-2 / -3 YET
- [ ] CHEST4-FLAKE, NAME1, ALTART1-CODE (lane A when free)

## Done tonight
- EXRULES1 (09:26, merged; review SHIP; 7 Expedition tests fresh; headroom 26,524): v4 Campfire choices; EXA-CAMP a / EXA-BOSS b / EXA-ALTAR6 b DONE; Devour at Level 10 (RV 4); tips; follow-ups: stale 'Drill takes two' comments, Tales MISSIONS check, ja drops the shell emoji
- CRIT1-2 EXLEAK2 (09:40, merged; review SHIP; headroom 26,136): ownedCardIds() for the collector achievements + showcase; switchTab deck guard; follow-ups: guard -> switchTab('play'), 'First Steps in the Forge' claimable with no card levelled
- CHESTNAME1 (09:40, merged; review SHIP; headroom 22,321): names + NEW! on chest cards, tap opens the card; follow-up: hide 'Sign in to view stats' inside the chest pop
- CARDNAME1-FIX (08:52, merged; review SHIP; smoke 4 passed 3 cached; cardname1fix fresh pass on the batch, perf1205d / cardstat2 cached; headroom 28,499)
- FACTIONKIT1+GUESTDECK4 (08:35, merged after re-review SHIP; smoke 4 passed 3 cached; ref5 / ref6 / fieldkinds2 / card-pass / budget2 / tutorial / perf1205d / decisions / fave / prog 8 passed 1 cached; headroom 28,921 chars): honest PG-walk references, 26 + 1 fight-deck fixes, Hummingbird Base slots; FACTIONKIT1-2 YET (apply it)
- CRITC1 (07:05, merged after re-review SHIP; smoke 2 passed 5 cached; glossary1 / codex-book / z / expunlock1 / game-texts / perf1205d 3 passed 3 cached): 'road' in 38 texts x 12 packs; December tree reuses 2027-12's set; CRITC1-2 (rank tip) YET; arena_app.js literals -> lane A follow-up CRIT1-7B
- LABDOD1-SIM (06:54, merged after re-review SHIP; smoke 2 passed 5 cached; labdod1 / expasync2b / 3 / 4 / rogue2 / expunlock1 / spread1 / perf1205d 9 passed fresh): sim bot policy, activity options measured + retuned, the bag (RV 3), EXA-40..47; the heart rule not adopted -> EXBAL2; expasync5 e2e still to run
- FK2FIX (06:37, merged): fieldkinds2 green (GUESTDECK2 swapped 9-5's last Crab -> Crab Shells off 9-5, FK2FIX-1 DONE; TESTDEBT5's QUICK-2 wording -> log line re-pinned)
- SPREAD1-RULES (06:15, merged): checks for PREMDENSITY-1 (broken on Maps 40-49: 1.8 premier skills a map) and SKSPREAD2-1 (6 breaks, queued SPREAD1-SKS); clump / gap test; SPREAD1-1 now Stomping Grounds 23, Test Lab 28
- EXART1 (06:15, merged decisions; 17 boards on round-4 page 'Expedition items: art'): EXART1-1..4 YET; picked seals / emotes / pets fail qa.py stray pixels -> clean before import
- PUZZLE-CORE (05:58, merged a096dac7b; perf1205d fresh pass; headroom ~22 K chars -> LANESPLIT next): 43 puzzles + BramblewoodPuzzle (nextAnswer, pinned answers)
- EXPASYNC5L-2 (04:35, merged): Trail Tree + Unlocks (Level bar opens them; only Start a run on the home), 159 earned looks wearable, Expedition Level + badges on the profile card; light / dark shots
- [x] DOD1 (03:40): docs/overnight/dod-matrix.md — 387 cells: done 153, partial 96, missing 87, n/a 51
- [x] CARDNAME1 (03:35): 10 looks on the canvas, CARDNAME1-1 YET
