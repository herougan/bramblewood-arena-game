# Action items

## Where docs live

Every document in `docs/` is read in the master hub's 📖 Library tab (owner, 10-23 00:10, item 71: everything within the master hub). It shows the canonical docs and the still-relevant reference docs in full, with each file's path and last-changed date, and keeps the dated snapshots in a collapsed History group that opens on demand. Docs that already have a tab (this list, the Changelog, Decisions, the Progression plan, the Design sheets, Claude's guide) are linked to their tab, not repeated. The files stay on disk because agents and tools read them; the hub is where the owner reads them, and its search covers all of them.

## How this file is arranged
Open items only: one short line each, with its package id, under the roadmap milestones (owner 12-06 11:43: "split hte action items by Roadmap milestone"). Decisions live in `docs/decisions.json`; architecture and tech notes in `docs/architecture/notes.md`; parked design ideas in `docs/design/parked-ideas-2026-12-14.md`. The dated sections under History keep the owner's messages word for word and the finished items. TRIAGE1 (12-14, owner 23:12 "Clear up all items that have already been discussed and decided") cleared and condensed this list; the list as it stood before is in History, word for word.

## 📌 Now (12-14 night): the owner's latest asks
- [x] DESIGN3 (done 12-23 18:27: new canvas "Bramblewood designs: round 3 (12-23)", https://claude.ai/artifact/8aoMJFiqMBTrGz5PsecyjL, slug 3d681446-d080-4922-9005-e49764899fff: 19 pages, 19 "your notes so far" boards + 88 design boards; village 5, raid 4, ranking 4, battle 4, card detail 4, deck editor 4, forge 4, inventory 4, Codex skills 3+3, tutorial 3, main menu 5, shop 3, nest 3, profile 3) (owner 12-23 17:33, verbatim: "Also by then, please generate more diversified UI samples (BUT STILL FOLLOWING UIUX principles). Esp those I disliked. You can show aggregated comments for each page, between me and you. (Show my ultimate feelings for this page so far. Eg you like these 2, but are looking for an improvement in x, y, z.)"): a new design canvas (the fused one is at 511 of 512 files), one page per screen with a "your notes so far" board (docs/design/page-feelings-2026-12-23.md) and new diverse designs, by 20:00; brief /home/claude/briefs/design3.md.
- [ ] Owner 12-23 16:51 (verbatim): "continue. release work done so far at 8pm." -> RELEASE1223B at 20:00 SGT with every package merged and reviewed by then (send_later set).
- [ ] Owner 12-23 15:02 (verbatim): "1. Considering Maleficia as the counterpart name to Ecclesia, instead of devilry. 2. There will be cults based on both as well, maybe introduced 70+ and 80+ - maybe something like Cult of Diablo for Maleficia and maybe Cabal for Ecclesia. Other fun words from Gemini are threnody, flagellant, hierophant. 3. We don't have a keyword for 'inflict damage' generally. Just arrow. So like, on play, Arrow <Target(s)> <N>. Do we need a Inflict Damage <Target(s)> <N>? Or maybe just use Bolt (no element) <Target> <N> 4. The top nav bar is redundant, I think can live without it. Just the controls hanging at the top is okay. However, when going into each option, the side nav bar randomly collapses. I think, just use a central main menu style, look through what we talked about for main menus (mobile and PC), then within the 2nd level pages, they should have a consistent nav bar that doesnt change when navigating 5. Armor: Instead of writing "Armor 3", just put 3 armor symbols in the middle, between HP and ATT. Then, for added on armor, colour them based on our rules. 6. Green = amended value, higher; Red = amended value, lower. This applies for everything. additional armour icons are green as they were added onto existing (0 or otherwise)." (with a PC Home screenshot: side nav, top bar)
  - 1-2 done 12-23: lore bible + LORE0100-1 (Maleficia). 3: KEYWORD-DMG1 (his call, options a-d). 4: NAV5. 5-6: CARDSTAT2.
- [ ] Owner 12-23 15:03 (verbatim): "After this series of balances (41-49) - no need to continue. Let's think together on what these maps will be first." -> ROAD4160-D is the last 41-49 round; no Maps 50+ balancing until the maps are designed together (MAPS50-DESIGN).
- [x] NAV5 (owner 12-23 15:02 #4): done 12-23: no top strip (floating controls), Home is a central main menu (Exploration, Ascend, 8 places), one nav bar on every second-level page; the collapse was Conquest's 64 px rail. `tests/nav5-2026-12-23.js`.
- [x] POLISH1223 (12-23): NAV5 and CARDSTAT2 review follow-ups (title lines up, Ascend lock, B / C "Home", one Armor text) and the daunt2 / ui2 CI failures (ui2: 7 units no longer shrink).
- [x] CARDSTAT2 (owner 12-23 15:02 #5-6): done 12-23: Armor shields in the stat row, green higher / red lower everywhere (CARDSTAT2-1).
- [x] ARMOR1 (CARDSTAT2 review): done 12-23: one Armor sum (`nominalArmorOf`) for swings, shots and the shields; Corrode's Tempered part in the replay; engine script ceiling 3.5 MB.
- [ ] MAPS50-DESIGN (owner 12-23 15:03): think the Maps 50+ through together first (font of magic at 50, 50-60 civilisation and basic magic, fossils convert 60+, Maleficia 66, undead 70+, Ecclesia 77, cults 70+ / 80+).
- [ ] MAP50-SLOT (owner 12-23 16:01, verbatim: "Note Babel Spire can be found in 50. But the map itself IS NOT the Babel Spire. Daily dungeons etc are only dungeons within the map. Never the map itself. Babel Spire, Murgle etc. are like that"): Map 50 gets a map of its own (the desert font, from MAPS50-DESIGN); the Babel Spire becomes a dungeon entered from Map 50 (today it fills Map 50's slot, MAPORDER1-B, mo1FillSlot(buildTower())). Murgle, the Long Burrow and the Undercroft already open from maps. MAPDUNGEON-1; the planner doc fixed 12-23.
- [ ] FXMOVE1 (ARMOR1 review, 12-23): the engine script bundle is 3.43 MB (perf1205d ceiling raised 3.4 -> 3.5 MB; growth since 12-19 is ~26 KB DOPA1 FX.V + ~13 KB texts, the engine itself <1 KB). Move the Lab-only FX module (bramblewood-cinematic.js, fx-ideas) from the engine script to the app script as STORY1-STAGE did (assemble_arena.py), then put the ceiling back to 3.4 MB.
- [ ] UIUX1E-FLAKE (12-23): uiux1e "the board is centred (frame -8 / -10 / -13 px off)" fails now and then under a loaded box at 1366 / 1920 / 2560 and passes alone (twice each, 12-23 18:00 and 23:58); the hand hover check at 1024 / 390 flakes the same way. Wait for the board fit and the hand transition to settle before measuring (a settle helper), not a wider tolerance.
- [x] PIPSIG1 (done in POLISH1223, 12-23): cardSigPiece (arena_app.js ~45349) leaves out helmetGone, rememberSpent, enduranceUsed, inkUsed, so a block keeps the old card and the helmet pip never greys (eng27 #32, failing since PIPS3). In POLISH1223 if it lands; else its own fix.
- [x] TESTFIX1223 (2026-12-23): 11 CI failures after 1223A / DECK2: phone top bar and shortcuts tap sizes, deck swipe throttle, Poison Needle / Gland texts fixed; ui1203, uxd, uiux1d re-pointed; mk, a11y1208, uiux1e pass here.
- [ ] Owner 12-23 10:52 (verbatim): "Oh, im just thinking about map 0-100. In 40-60, 40-45 is like a long walk, pensive - like we described before, through Death Valley. Then you start to see more civilisation stuff. At 50, you stumble upon a font of magic in the desert. Anyway, 50-60 is more civilisation, very basic magic. Scrap is introduced somewhere from 40-50. Fossils in 35 is okay, but converting them takes 60+. Undead and ghosts... maybe 70+. 66 is still devilry, 77 still ecclesia. Is there a rare word for devils - that sounds unique, like 'ecclesia' for holy things? Subfactions along the way: Sometimes the skirmish drops items based on their subfaction e.g. Tainted Shard or something. Exchanging 5 of them grants you a booster will only those subfaction's cards (exclusive)."
- [x] LORE0100 (owner 12-23 10:52): fold the Maps 0-100 arc into docs/lore-bible.md and docs/design/maps4060-plan-2026-12-18.md: 40-45 the long pensive walk through Death Valley; then signs of civilisation; Map 50 a font of magic in the desert; 50-60 more civilisation, very basic magic; Scrap introduced in 40-50; fossils from 35, converting them from 60+; undead and ghosts 70+; Devilry stays 66, Ecclesia 77. The word for the devils' side: his call (options in the 12-23 report: Goetia, Diablerie, Pandaemonium, Malebolge). Done 12-23: lore bible "The road, Maps 0-100", maps4060 plan section 0, decision LORE0100-1; conflicts below.
- [ ] LORE0100-F1 (undead / ghosts 70+): Pall Wraith plays in fights on Maps 40 and 55, Obsidian Lich on 55 (enemies only, unobtainable). Swap them out (card data).
- [ ] LORE0100-F2 (Devilry 66): devilry-line cards obtainable earlier: Tithe Collector (lists 26, 48), Flagellant Vulture (30, 31, 46), Fruit Bat Familiar (9, 35); Chained Binturong (35) has the Devil tag only. The subfaction doc's Hollow Tithe "main 40-60" moves to 66+.
- [ ] LORE0100-F3 (Ecclesia 77): Glowworm Cluster (grace line, Maps 8-9), Golden Magpie (a fight on 48), Cathedral Eagle (boss fight on 38).
- [ ] LORE0100-F4 (fossils from 35): Sabretooth and Dire Wolf Fossil sit on Maps 30-31; Trilobite, Ammonite, Raptor Fossil on 31; Megalodon on 33 (his 12-13 table put Fossil at 30; 12-23 is newer). No fossil conversion exists (Excavate and Unearth are not read as conversion); build none before 60.
- [ ] LORE0100-F5 (Scrap 40-50): Salvage cards already on Woodpecker Finch (36, 39) and Anvilwhisker Otter (36, 39, 54); map-skills row 36 says "scrap starts". Move it to the Goldfeather Siege.
- [ ] LORE0100-F6 (40-45 pensive walk): 41-42 are still the war camp and castle (needs the MAPS4 rotation), and the 41-45 biomes in either order (tundra, ice, springs, bamboo) are not a desert valley. Map 29 is already named Death Valley.
- [ ] LORE0100-F7 (font at 50, civilisation 50-60): Map 50 is the Babel Spire with no desert or font, and 51-56 are wild biomes (MAPS51). No magic card is placed before 50 (the Wizard is the known exception).
- [ ] SUBDROP1 (owner 12-23 10:52, economy: ours to design): skirmishes sometimes drop a subfaction token (e.g. "Tainted Shard"); 5 tokens of one subfaction exchange for a booster of only that subfaction's cards (exclusive). Design doc first (drop rates per map band, which subfactions, the exchange screen, how it sits with packs and ECON plans, SMART row), then build; record as DONE in decisions.json.
  - Design done 12-23 (docs/design/subdrop1-2026-12-23.md, SUBDROP1-1). Left to build: clan cards and art, then the drop and the Forge's Clans tab.
- [ ] Owner 12-23 07:37 (verbatim in docs/design/owner-picks-2026-12-23.md): battle fixes, the UI picks for every screen, the dopamine cycles, the main-menu framing, the roguelite v0.2 system; "Work on all these items once the tokens come back." Packages below (OWNER1223-*).
- [x] OWNER1223-BATTLE2: (1) Settings opens nothing; (2) hand cards one size, centred with the board, may overlap it; hand retreats when the mouse is over the board, rises when over the hand; on touch devices it rises only while a hand card is touched; neutral otherwise; retreated during the battle (resolve); (3) field VFX always below the cards, only gentle vetted effects above (a light cloud drift); stronger below; (4) a max zoom-out that just fits 9 units across a row, zoom-out slowing as it nears the max and outer units covered; plus BATTLE390 (a 390 board card 3 px off the edge, coop3 hand 865 > 860).
- [ ] OWNER1223-DESIGN2A (canvas): Home 10 more designs from 1A "Stack of three" (PC + phone), the right list dynamic (what you likely do next), a Dailies page of its own; Conquest map mixing 20c, 12-18c "boss as...", 20b (the path sometimes traces the circumference) on the new maps (caves, alcoves), phone + PC; Battle board from 21.1 with the Brambles as big as the board cards, no centre rectangle, the centre a pip / info strip justified outwards (10 options); the main-menu framing (Play? Exploration (RPG) and Ascend (roguelite) always clickable, Ascend's Play Demo, USD 9.99 for the full roguelite) as 10 options for his call.
- [ ] OWNER1223-DESIGN2B (canvas): Ranking (1 podium + 2 tier ladder, monthly tier groups + a global board, big visible next-tier rewards, more art); Profile (5 Favourite Card as the profile card: icon, card background, page background; options below; "How others see you" on tapping the preview; pick the shown achievement badges); Nest (1 Nest Scene, background by the nesting ground, how it grows from 1-2 to 6+); Village (a small fixed map growing into a big scrollable one); Raid (4 One raid at a time, evolved, not a carousel); Shop (Pixel JRPG crossed with today's big shop art); Forge (today's, with each mechanic in sub-sub-tabs; 7 too); Inventory (never a full page: a drawer, item detail window, richer background, less text and boxes); the tutorial field less plain but clearly a tutorial.
- [x] OWNER1223-CODEX2: Codex Skills (today's page cleaned: only the main info per skill; tapping opens a new "Skill details" subwindow with parameters, long description, counters, combos, cards, enhancers; the A-Z simplicity of 1); Codex Brambles (1 Grid and Filters, today's CSS); Codex Maps (4 One map at a time); Hall of Fame (1, low priority); Codex Cards stays as is; fewer boxes (UX principles).
- [x] OWNER1223-CARD2: card detail: improve the original (not the new variants): tap the card to flip it slowly with its shaders, no Spin / Flip buttons (the booster-opening enhanced view keeps spin); generic detail (Codex: the card's base stats, levels toggle up to your highest unlocked) vs specific detail (THAT owned card's exact stats); in battle, the opponent's card with its original stats, socket, level, alt-art; better centring on phone; boxes only where needed; no dated designer notes for players; quick view like E.
- [x] OWNER1223-DECK2 (branch deck2, 12-23): deck list from 22.4 (phone) and its PC analogue: swipe actions Delete and Share, the Bramble shown as one of the 4 cards, no circle around the star; deck editor: a search for new cards, a Stats toggle (default off) above the deck's cards, candidates in big view, Suggest swap as a simple programmatic swap.
- [x] OWNER1223-ACHV2: Achievements (5 grid, not card format: squares or two columns of rows by screen size, descriptions, tiers and rewards, filters); bottom sub-nav and top info bar very slightly smaller; PLAYRAIL1 (play pages under the left rail).
- [x] OWNER1223-ROGUE2 (built 12-23, branch rogue7: 111 artefacts, six activities, ROGUE7-1; FOE re-tune next, sim clear 36% vs 26%): the roguelite basic system v0.2: 100+ artefacts in five tiers (T1 30+, T2 25+, T3 20+, T4 15+, T5 10+); six activities (Laboratory 2 of 10+, Forge 3 of 10+, Altar 2 of 10+ (Bestow, Sacrifice, Consume), Campfire heal + 2 of 3, Shop (reduce min deck size random, destroy a card, buy 3 cards, another 3 random), Temple / Field Enhancer); editable targets: deck properties, Bramble, cards in the deck, the player, field effects.
- [x] OWNER1223-DOPA1: perfect the dopamine cycles: packs, dungeon rewards, getting and using items, levelling up, puzzle completion, collecting quests / notices and achievements, ranking up (plan, then the biggest wins first). Done 12-23 (branch dopa1): audit `docs/design/dopa1-audit-2026-12-23.md`; built the three weakest: rank up, item found, achievement unlocked (FX.V.rankUp / itemGet / achvPop). Next in the audit: level-up payoff, puzzle "Solved!" (with PUZZLE2), claim medal (with ACHV2).
- [x] REWARDS4160-F1 (ROAD4160-B review, 12-23; done 12-23 in ROAD4160-C): 22-6 holds Sulfur Vent Crab x4, but since REWARDS4160 that card is 22-5's first-clear card and off 22-6's pool; swap it out of 22-6's CPU deck (skirmish_pass, keep the deck rules) and measure 22-6. Done: Sulfur Vent Crab x4 -> Pumice Beetle x1 + Scree Goat x3 (deck rules kept); 45-6 Ashfall Cornice reads easier, A 7300 82 -> 94, B 9100 88.8 -> 95 (target 58.1): the crab was its strongest card. 17-6 / 17-7 dropped Common Eider (17-2's exclusive) the same way.
- [ ] Owner 12-19 14:22 (verbatim): "continue" (with the fused designs canvas open on 1 · Home) -> the next UIUX1 screens from docs/design/uiux1-plan-2026-12-18.md in parallel: UIUX1-F (deck list + deck editor pages), UIUX1-K (card detail tabs), UIUX1-J (shop odds rows); plus UIFIX1219, LVLCAP1, ROAD4160-B running.
- [ ] Owner 12-19 12:50 (verbatim): "Continue. Thanks. Improve." -> ROAD4160-B (second Maps 41-49 retune), REWARDS4160 (Maps 41-56 first-clear rewards and exclusives), UIUX1-E2 fixes, SWEEP1219; next: LVLCAP1, UIUX1-D3, PRICESTEP1.
- [ ] Owner 12-19 11:50 (verbatim): "Continue on other stuff in the menatime." -> SWEEP1219 (every mode and the engine re-swept after today's engine / UI changes, bugs fixed with tests, SMART A1 / A3 / A5 / A6 "Now" updated); Maps 41-60 series and LVLCAP1 wait for REPRICE1219 (both touch card data).
- [ ] Owner 12-19 10:04 (verbatim): "continue till 4PM for me, thank you. Have you fused the UI yet? - the UI design for subpages and pages" -> hourly batches booked 10:50-15:50 (wrap-up 15:50); the fused canvas "Bramblewood designs: every screen" (DESIGNFUSE, DESIGNFUSE2) is the single designs file.
- [x] Owner 12-19 03:06 (verbatim): "do the chest opeing animation for dungeons - then depending on the size (and design) of the chest, it shows, 1x3, 2x3, 3x4... etc size of slots." -> CHEST3.
- [x] Owner 12-19 03:03 (verbatim): "why is there a case that this happens? I suspect its because it CAN gain life at the end of turn. That doesn't matter. If a creature reaches 0hp or below (e.g. during the simulation), it dying is queued as next 'event'." (a Puffball at 0 Health on the board) -> DEATH0.
- [x] Owner 12-19 03:02 (verbatim): "please organise the columns - each side starts at the same horizontal position" (the fight's ... menu) -> UIUX1-E.
- [x] Owner 12-19 03:01 (verbatim): "That label is not required "Skirmish Leader". It's supposed to be listed in its skills..." -> PIPS5.
- [x] Owner 12-19 03:01 (verbatim): "These context symbols are not centered on their 'activated encircling'. 2nd. If there are N context symbols, and a_1...a_n of them are 'active' like Tide, Diurnal, Swarm, Carnage, Ritual (Success) etc, they will appear beside each other instead (in order), surrounded by a 'activated encircling pill'. Swarm and similar: numbers go below the swarm, half the size. Swarm will never be greyed out and faded off even when no similar-types. But, it will be greyed out if no other ally similar-types." -> PIPS5.
- [x] Owner 12-19 02:58 (verbatim): "Make all the Nx speeds look like one column. At >2x, the speed arrows just shows 3 at max, never more. I think, if you unlock 5x, remove 4x as an option. 0.5x unlocks at map 1 completion, 2x at map 5, 3x at map 20, 4x at map 40, 5x at map 100. 6x at map 200. (at 6x, it becomes 0.5x, 1x, 1.5x, 3x, 6x instead) Battlefield is not centered - center it. Controls go over. The battlefield is overly zoomed out. At >7 cards per side, just zoom out enough to see all cards. In fact, the last col(s) on both side can be slightly covered up (e.g. 10%) In terms of hand, use the UI i told you about earlier - with the card spread out. Okay, fuse the UI first, before we continue discussing. Powder attacks btw, are different from bolts - they attack surrounding enemies. (aka front 3)" -> UIUX1-E addendum (speed column, gates, centring, zoom, hand fan); POWDER2 (front 3, reprice, re-measure).
- [x] Owner 12-19 02:42 (verbatim): "In conquest mode, don't show the nav bar windows like so. The mini-fied UI is preferred. Conquest world map: Map 20-21 separator has an error. And to me, don't need a separator, just separate their nodes physically by 2x & windy path. Update the map layout as well, something like conquest map 2b type 1 w/ fog of war 7." / "Please fuse page designs and subpge designs into a single designs file" -> UIUX1-D2 (mini rail + map-name pill picker in conquest, no separator with a 2x windy gap, board 1 layout + board 7 fog of war); DESIGNFUSE2 (the fused canvas brought up to date; it is the single file).
- [x] FIELDKINDS2 (12-18, done: placement A in canonical/map-fields.json via field3_apply.py; 22 kinds' names, rules and log lines in 12 packs; Environment rows (known from the start, a `when` kind only where it can hold); 24 no-fit fights left; engine trims (statuses but Wet, count / odds / once ...); seed C 129/135/0, 105/110/10; FIELDKINDS2-2) (12-18, owner picked A, FIELDKINDS2-1): apply docs/balance/fieldkinds2m/placement.json (fold into tools/field3_apply.py so field3 --check holds; `fieldKinds` in canonical/map-fields.json keys; an apply --check test), TX keys for the 21 kinds used (name, rule line, whose units) and log lines in 12 packs, Environment card rows (fieldConditionRows reads rules.fieldKinds; show a `when` kind only where it can hold; drop kinds that fit no card), the FIELDKINDS1 review notes (fkStatus, flatAtt wording, once on resume); the Expedition plays the both-sides kinds on Maps 1-20 too; read a held-out seed C once. No CPU valuation (measured without it).
- [x] ROAD4160-APPLY (12-18): apply docs/balance/road4160/apply.sh (the REF4160 series-line patch + 32 Maps 41-49 deck / Shield fixes) when arena_app.js is free (after UIUX1-D); then re-measure 41-49 on 3 seeds and record. Next lever for the 19 fights still 30+ over (mostly bosses): CARDS4160 (card numbers). Applied 12-18 (coordinator, apply.sh): skir1 8 / winrate-panel 10 failures, the same as the batch before; re-measure running.
- [x] ROAD4160-D (12-23, branch road4160d; ROAD4160-D-1): fourth and last Maps 41-49 round for now (owner 12-23 15:03: think about what these maps are first). Levers ROAD4160-C left: decks grown toward 20 (ROADFIX8-1 a), Health back, Frostmoon Howler / Cinder Stoker lifts (measured, dropped: no card changed). 9 fixes (7 growths or Shields, 49-3 Health back, Trickster Fox into 43-3 so Scurry debuts there again); 72 fights in band / within 10 / beyond 20: 7300 55/58/7 -> 56/59/6, 9100 49/55/8 -> 53/56/7 (runs 51264622752 / 51264626584 base, 51274448694 / 51274453015 after); Maps 0-40 rows identical. Target beyond 20 under 4 not met. Left on 41-49, all too easy: 45-2, 45-4, 45-6, 43-4, 43-6, 46-4 (43-1 on 9100); next lever: stronger cards on those lists, with the Maps 41+ rethink. Log docs/design/road4160d-log-2026-12-23.md.
- [x] ROAD4160-C (12-23, branch road4160c; ROAD4160-C-1): third Maps 41-49 round, 47 fixes (46 deck swaps, 20 Shields at 1.5-2x the rule), seven maps one fight over the reuse line (SKIR3 slack), skill rule read as SKSPREAD2 on 41-49; 72 fights in band / within 10 / beyond 20: 7300 24/27/26 -> 55/58/7, 9100 27/28/28 -> 49/55/8 (runs 51241896323 / 51241904655 base, 51256374592 / 51256382685 after); Maps 0-40 rows identical. Still beyond 20, all too easy: 45-2, 45-4, 45-6 (Rimefire's list is thin: its own cards at their copy caps, K14 holds the rest to 1), 43-1, 43-4, 43-6, 46-4, 46-10. Next lever: deck size (kept by the swap rule) or Rimefire / Wolfsbane card numbers. Log docs/design/road4160c-log-2026-12-23.md.
- [x] ROAD4160-B (12-23, branch road4160b; ROAD4160-B-1): second Maps 41-49 round, 21 CPU deck swaps; 72 fights in band / within 10 / beyond 20: 7300 17/20/32 -> 24/27/26, 9100 19/21/33 -> 27/28/28; Maps 0-40 rows unchanged. Next lever for the 26-28 still beyond 20 (all too easy on 7300: 47-7, 46-10, 43-6, 48-6, 43-A-4 ...): card numbers (CARDS4160) or Shields toward the rule.
- [ ] U4E2E-A (12-18): tests/e2e/u4_2026_10_19.py fails 9 checks a width on batch-1023e since UIUX1-A (layout A is the default): "the core is Home, Map, Settings, Energy, Account" and "🗺️ is in the core" read layout B's page bar (`pb-sc`). Re-point to layout A's bar or pin B around those checks (as mx does). Not in the run-all e2e set. 2026-12-18 (TESTDEBT4): done for the page-bar checks: layout B is pinned around cluster_part (as mx), the core-order and 🗺️ checks pass. Left: 8 "the whole bar is on screen" at 360 / 390 in layout B (TESTDEBT4-B41), and sort_part crashes on #dbpSort, which the deck builder no longer has (its sort is the filter sheet's cf.sort): re-point it to the sheet's sort control.
- [ ] TESTDEBT4 (12-18): the 70 older CI failures triaged in docs/testdebt4-2026-12-18.md (one row a failing check: class, cause, fix); class A / D fixed in the tests; the class B items below are game or data faults for their owners (not fixed in TESTDEBT4).
- [x] TESTDEBT4-B1 (12-18, bal12 / bal9 JJ21 / bf5 / cardnew3): 7 in-play non-owner cards sit outside their budget band with no hold or decision: under 60% of N carrion-fly-swarm 1/2, tusked-vanguard 2/8 (lost Devour, SKMAP1), rafflesia 1/4, sparrow-chick 1/4; over cave-centipede 2/8, subterraneaner 3/11, cave-pseudoscorpion 3/9 (145%); canonical/cards.json; re-fit them (tools/bal12/refit_2026_11_02.js --check lists the fits) or put each on refit.heldUnder / roadLifts with its reason.
- [ ] TESTDEBT4-B2 (12-18, bal13 / bal24 / ref6): Windfall Orchard (mtg, Map 11 since the map order) has no reference ladder, so the game deals it no ladder decks, and 16 ladder maps now sit past Map 20; the REF6 ladder-100 is older than MAPS3 / FACTION2 (crashes on a missing map); docs/balance/ref/ref-ladder.json, docs/balance/ref6/; rebuild the BAL24 ladder for mtg (and the 0-20 set) and the REF6 walk.
- [x] TESTDEBT4-B3 done 12-23 (SKMEASURE2: all 110 measured at 400 fights, bramble 15; 19 prices set after the 12-24 review re-run, decision SKMEASURE2-1 c; docs/balance/pipeline/price-2026-12-24-0019.json). What is left is SKMEASURE3. (12-18, bal14; 12-23 SKMEASURE1: 5 of 110) 105 of 324 in-play skill items had no bramble-15 measure; docs/balance/pipeline/measures.json; queue docs/balance/pipeline/state/skmeasure1/shard01-11.json.
- [ ] SKMEASURE3 (12-24, SKMEASURE2 review): what SKMEASURE2's prices left. (a) Refit the 5 cards now over their band (tests/lib/known-out-of-band.js SKMEASURE2; run.sh refit --dry: Nightgrazer Tapir, Sperm Whale Elder, Snow Ermine rule-clean; Ice Fish, Malachite Golem flagged), then drop them from the list. (b) `ambush: true` (Subterraneaner, Trojan Raider) plays as Ambush 3 (engine AMBUSH_DEF) but the table prices it as Ambush 1: a payDefault 3 on the ambush row, or `ambush: 3` on the cards; then take it off tools/pipeline/config.json price.skipReadings; Ambush 3 / 4 read 2.61 / 3.12 vs 1.21 / 1.74, but no Ambush curve holds Ambush 1's 0.30 too (refused). (c) Re-measure at 800 the 22 readings left wide at 400 (converged false in docs/balance/pipeline/measures.json: On Spawn add Wait, On Ready buff (also held in config price.holdEntries), On Ready heal 1, Haste, Ink, Gash ...), then price them. (d) Five readings the table prices at 0 that are not 0: On Ally Played grant Flying 2.94, Chained -1.68, Bloodlust -0.37, Rainmaker 3 0.42, Shield 2 2.54. (e) Refused by the price tool (its readings disagree): Bounty, Brittle, Embolden, Enfeeble, Fire Arrow, Fire Dart, Harden, Kin Rally, On Death damage, Per Turn spawn, Trap: old '=N' readings far from their prices (Brittle 2 2.97 vs 12.66); re-measure the old ones or set the curve by hand.
- [ ] TESTDEBT4-B4 (12-18, bal14 / bal9 JJ7 / ref5): the progression and reference collections are stale: Map 0-1 starters at Level 1 (CARDS1 made them Level 0), the Otter Centurion at Level 0 in seed collections (a faction card since FACTION2-4), Map 6's saved collection 66% of today's walk; docs/balance/ref/ref5-prog*.json, ref5 collections; re-run tools/opt/ref5_prog.js and the walk.
- [x] TESTDEBT4-B5 (12-18, bal24 / pref): Admin's PRO marks are wrong for most Maps 0-20: assemble_arena.py globs pro-ease-*.json only, and 65a99e958 (12-17) gzipped the newest ladder file, so the page bakes the 5-map skwk2-2-after-e1 file; the newest ladder measure (11-19) also predates BALROAD1's PRO decks (12-14); assemble_arena.py _bal24_marks + docs/balance; read .json.gz there (gzip.open) and run pro_ease with the ladder on today's PRO decks. done 12-18 (FIXB-TOOLS): _bal24_marks reads .json.gz too (newest ladder file by date: skwk4-after, 11-19); re-running pro_ease on today's PRO decks is a follow-up (not run here: the box is shared and the run is long).
- [ ] TESTDEBT4-B6 (12-18, bal25 / side1): the card power report is stale: 43 Maps 0-20 rows now obtained past Map 20, 16 rarities changed, 14 rows written at 100 games outside the `merged` record (BUDGET11, RD1), 5 in-play cards with no row (hedgehog-scout, opossum-faker, spitfire-sawfly-grubs, mole-cricket-megaphone, buck-brawler); docs/balance/bal25/card-power.json; fold them with tools/card_balance.js --scope=all --only=<ids> (records `merged`), or a full re-run.
- [ ] TESTDEBT4-B7 (12-18, bal7 K14 / skir1 / skir2): road decks break the settled deck rules: 79 of 419 fights over K14 (non-map cards 1 copy, 6 in all; 61-1 Puffin Diver x5 is past the 4-copy cap too), 9-3 keeps its first-clear card, 14-2 / 14-3 field an off-pool Spitting Cobra, 2-A-1 / 2-A-4 / 8-7 pair a two-card family, m4 has no Lumber card and md one plain card in its decks, Map 19's decks drop its listed Guardian; arena_app.js CONQUEST_MAPS decks (BALROAD rounds, BALLIST1); run tools/bal7_k14_decks_2026_10_28.js's fix and the SKIR1 rules over the re-picked decks, then a road re-measure.
- [ ] TESTDEBT4-B8 (12-18, bal9 JJ24): 7 decks hold cards on no list (PRO / BPRO of Maps 49 and 55: brimstone-hound, quill-thorn-boar, bramblewood-lynx; node m10:11-R wound-reaver); canonical/pro-skirmishes.json, arena_app.js; apply tools/bal9/decks_2026_11_02.js cuts (it lists each swap).
- [ ] FIXB-DATA-F1 (12-18): about 180 pack cards still name a source.map whose list no longer holds them (game unaffected: it reads basicPackTierOf); re-point with cardFirstMapList in a card-data package, keeping THEME2 tests (en8 / content2) in step.
- [ ] FIXB-DATA-F2 (12-18, bal9 JJ24): PRO decks 6-PRO-3 and 7-PRO-1 hold Caiman Hatchling (arena_app.js; rebuilt by the PRO-deck package).
- [ ] TESTDEBT4-B9 (FIXB-DATA 12-18 left it: re-filling the 4 exclusive slots releases War Elephant, Spitting Cobra and Thunder Lizard as pack cards that fail budget2 / card-pass (7/22), and the 22 first-clear slots live in SKIRMISH_FIRST_PACK_CARDS in arena_app.js; do both in one package that owns arena_app.js and fits the released cards) (12-18, bal9 JJ12): 26 reward slots give a card first listed on a later map or on none (m5:14-4 spitting-cobra first on Map 20, m6:17-1 snow-bunting-archer Map 21, m23:23-8 war-elephant on no list ...): a player wins a card before its map offers it; canonical/cards.json sources; re-fill them with tools/bal9/cards_2026_11_02.js rewards.
- [x] TESTDEBT4-B10 (12-18, bf5 / en6): 15 non-owner cards carry 3 skills, over the two-skill rule (HB2-1; BAL34-2 a allows 2.5): great-horned-owl, eagle-diver, tundra-musk-ox, arctic-fox-raider, golden-eagle-diver, nightshade-moth, talon-archer, ash-moth, static-bat, oilbird, dromedary, fumarole-ibex, cottonmouth-matriarch, pale-oryx, giant-water-bug; canonical/cards.json (BUFF1, SKMAP1/2, SKPREM1, BALROAD12); trim one skill each (or name them thematic exceptions with a decision).
- [x] TESTDEBT4-B11 done 12-19 (FIELDFIX1, decision FIELDFIX1-1): every Maps 0-40 map and side map has a field of its own, none names a skill early (biome3 / field4 pass); renamed fields on one map each; 11 stand-ins until the TILES1 fields; Tunnel Wind on Painted Canyon; fights that left their band took measured gentler fields: Maps 0-20 in band unchanged (133 / 128), 21-40 115 -> 116 (7300), 110 -> 109 (9100). (12-18, biome3 / field4): road fields break two owner rules: 17 maps play no field of their own and 6 renamed fields are shared (BIOMESURVEY1-3, owner 12-06 11:43 "there must be 1 unique one"); 22 fights and several pools play a field naming a skill before its premiere (owner 12-03 15:18; Map 1 twilight names Nocturnal, first on Map 7); Tunnel Wind is on no map; canonical/map-fields.json (BALROAD2 / BALROAD3 / RULES2 moves); re-place fields per map pool with both rules, then re-measure.
- [ ] TESTDEBT4-B12 (12-18, carry1): the Carried picks follow the 11-20 map order: mb / mw / my / md show picks first listed on later maps (field-crow, pond-algae, strangler-vine, spitting-cobra) and maps mtg, mjd ... have no entry; docs/design/carry-picks-2026-11-20.json; re-pick for the MAPS3 order.
- [ ] TESTDEBT4-B13 (12-18, content10 / rewards-pass): Devilry / Ecclesia cards meet the player long before their archetype (gates: Devilry Map 66, Ecclesia 77): Tithe Collector (exile a card from hand to play) on Maps 26 and 48, Flagellant Vulture / Fruit Bat Familiar on Maps 30-46 lists and 12 road decks, Glowworm Cluster (Ecclesia) on Map 7; SKMAP1-CARDS skill carriers; clear their mechanicLine / costs (plain Devil-type animals) or swap them off those lists.
- [x] TESTDEBT4-B14 (12-18, content16 / ui29): canonical/pack-plan.json (the admin Pack editor's suggestions, packset1's zones) is stale since 11-07: 5 new cards without a source, the 12 achievement cards now listed elsewhere (CONTENT16-3 a said found nowhere else), 15 suggested adds over budget, the editor's counts differ (bronze 62 vs 71); re-run tools/content16_pack_plan_2026_11_07.js and decide whether achievement cards stay exclusive. done 12-18 (FIXB-TOOLS): regenerated with tools/content16_pack_plan_2026_11_07.js; the proposal still lists 3 achievement cards (their 12 are in packs today), so the exclusive-or-not call stays open as a follow-up.
- [x] TESTDEBT4-B15 done 12-18 (FIXB-DATA): Ember Revenant gets its pack source (m3, Pack 5), flag cleared. (12-18, content17): Ember Revenant is flagged unattainable (NEWCARDS4 12-02) while on the lists of m3, m11 and mx (a BALROAD14 road lift): a list card a player can never get; canonical/cards.json; clear the flag (and give it its pack source) or take it off those lists.
- [x] TESTDEBT4-B16 done 12-18 (FIXB-DATA): 251 pack tiers re-derived, 2 source maps moved. (12-18, n221 / rw5 / content2 / en8): 40+ cards store a pack tier or source map that no longer matches their map (tier 1 or 4 on Maps 23-39 that want Pack 4-5, m21 / m22 pack cards at 4 not 5 / 6, Pumice Beetle tier 4 on Map 54, Marmot Stonecutter source mv but listed on m22 / mcq, Carrion Crow source mt but on mtr) since MAPS3 renumbered maps; canonical/cards.json; re-derive source.tier / source.map from the lists (FIXC1's tool) and regenerate card-obtain-maps.
- [ ] TESTDEBT4-B17 (12-18, deck1 / pro): 173 PRO / BPRO checks: decks hold cards first obtainable later (vampire-bat Map 32 on Maps 5-12, eagle-owl-quartermaster Map 24, alpine-marmot) or off the BPRO list (fruit-bat, whip-spider, brimstone-hound, magma-salamander), m1 has one PRO deck, mq / mk showcase leaders differ from the rule; canonical/pro-skirmishes.json (SKMAP1 / CONSIST1 moved the cards, PRICE6 re-fits); re-run DECK1 / bpro2 for those maps and re-apply.
- [x] TESTDEBT4-B18 (12-18, hub4): the hub's search index is 2,701 KB, over its 2,500 KB budget (slower hub load); tools/hub/build.py; cap snippet length or drop dated docs' body text from search. done 12-18 (FIXB-TOOLS): history sections in the search 400 -> 200 chars (tools/hub/library.py); search 2,702 -> 2,196 KB.
- [ ] TESTDEBT4-B19 (12-18, lagscan1): 12 new hot-path findings not reviewed: infinite box-shadow keyframes on board cards (raidTele, phaseAuraPulse, sfxW2Gold = repaint every frame), storyWindowUp getClientRects / getComputedStyle in a loop, shake offsetWidth, renderConquestSubTab localStorage + JSON.parse, filterSheet / codex sort queries; arena_template.html, bramblewood-skillfx.js, arena_app.js; animate opacity of a pre-shadowed layer, hoist the reads, then node tools/perf/lagscan.js --write-baseline.
- [ ] TESTDEBT4-B20 (12-18, lead): 18 skirmishes hold their leader at 1-2 copies (1-A-1 Jay Pilferer x2, 2-A-2, 5-4, 25-1, 15-2, 16-4 ...), against SKLEAD1 (owner 12-01 22:43: the deck avoids holding its leader, or 3+ copies); arena_app.js decks; swap those copies out (or up to 3).
- [ ] TESTDEBT4-B21 (12-18, level-curve): road fights use Shield and bramble Health past the level-curve rules: 13-8 Shield 41 (rule 12), 14-A-3 40 (rule 9); 35 lowered-Health fights (at most 20); 11 under 60% of the bramble's own (4-1 3 of 11 ...); arena_app.js nodes; put them back inside the rules and re-tune with decks.
- [x] TESTDEBT4-B22 done 12-18 (FIXB-DATA): statusWhy for 4 re-adds; Caiman Hatchling off mw, unattainable. (12-18, listfix2): five cut cards are back on their lists with no statusWhy (mw caiman-hatchling and mk archerfish by BIOME2-C 12-06 with no record, reversing the owner's 11-01 cut; mo owl-sentinel, m22 permafrost-mammoth, mb fiddler-crab-swarm by SKMAP1 / MAPS4060); canonical/map-review.json; give each a statusWhy (or clear its cut), and confirm the two owner cuts with him.
- [x] LVLCAP1 (12-23: 22 re-fit, 41 listed, LVLCAP1-1; branch lvlcap1; 12-18, CARDFIXB follow-up of TESTDEBT4-B23, lvl10 check 2): 62 cards sit over the caps at Levels 2-10 (the test prints only the first 6: chipmunk-stockpiler, sand-widow, eagle-sharpshooter ...); list them with a full print of the check, re-fit their level tables (tools/budget3/fit_2026_12_03.js --ids, budget3's table fits), keep owner cards flagged.
- [x] TESTDEBT4-B23 (12-18, lvl10): level tables broken: a skill's number drops at a higher level (adder-ambusher L7 Poison, mole-cricket-megaphone L8 Inspiring, common-eider L7 trigger), raccoon-bandit L4-10 and eagle-diver L10 over the caps, adder-ambusher 131% at Level 1, five new cards with no Levels 2-10 (raccoon-burglar, firehawk, owl-scholar, tithe-taker, barking-gecko-elder); canonical/cards.json levelBonus / levelSkills; run the LVLFILL1 fill and re-fit.
- [x] TESTDEBT4-B24 (12-18, game-texts): ui.nav3-cards is in the text table but no code uses it since UIUX1-A (cb6fc4fc6); bramblewood-texts.js; remove the key (tools/i18n_add.py) or use it. done 12-18 (FIXB-TOOLS): the key is removed from bramblewood-texts.js (the 'Cards' pack row is shared, kept).
- [ ] TESTDEBT4-B25 (12-18, node-ids): The Long Burrow (Map 9) shows its floors as 33-LB-k and The Undercroft (Map 46) as its old number: node.code kept the pre-MAPS3 map number (100 floors); arena_app.js endless floor codes; re-derive node.code from mapNumberOf.
- [ ] TESTDEBT4-B26 (12-18, name1): 33 animals' first sighting moved (field-mouse -> land-tiller, dolphin-knight -> river-dolphin, rock-pool-starfish -> crown-of-thorns-star, common-wasp new ...), so the plain name sits on a later card; NAME1's table + card names; re-run the NAME1 pass (plain name to the new first card).
- [x] TESTDEBT4-B27 (12-18, pvp1): PvP test deck 19 holds the Chipmunk Skirmisher, a card out of play; canonical/pvp-test-decks.json; swap it for an in-play card and re-bake. done 12-18 (FIXB-TOOLS): tools/listfix3/pvp_2026_11_11.js --apply swapped it for the Acorn Pelter Squirrel (gauntlet 64.4 -> 55.8 measured), pvp1 apply re-baked.
- [ ] TESTDEBT4-B28 (12-18, rewards-pass): skirmish rewards also drop from packs and bundles (Boar Rampager, Talon Archer, Muntjac Barker in Pack pools 1-2 and seven bundles), the Giant Otter is a pack card though an Otter faction card, The Glimmer Depths / The Deep Dark give two unique rewards and The Deep Dark opens late; BASIC_PACK_POOLS / bundles, canonical/cards.json; take reward cards out of the pack pools, fix the two side maps' rewards.
- [ ] TESTDEBT4-B29 (12-18, road-rarity): 55 skirmishes of Maps 25-40 hold no Rare-or-better card (the owner's 10-16 economy wants a quarter from Map 25): SKMAP1 / SKMAP2-CARDS re-ranked many cards down by card power (RARITY1-1); decide which rule wins (record it), then re-pick the decks or the rule.
- [x] TESTDEBT4-B30 (done 12-19, REWARDS4160) (12-18, rw3): Maps 41-56 skirmishes pay nothing on first clear (mcm 26-1..5, msn 30-1..5) and Maps 43, 44, 45, 48, 53, 56 have no skirmish-exclusive card since MAPS4060-DATA1's decks; canonical/cards.json sources / arena_app.js; give each a first-clear card and one exclusive per map.
- [ ] TESTDEBT4-B31 (12-18, thematic): 21 maps (mtg, mfs ... msn) have no theme in tools/thematic_pass_2026_10_19.js, five fights hold off-theme cards (20-9 crocodile-ambusher / snow-owl-sentinel, 23-1 proboscis-monkey, 23-6..8 bison-bulldozer), boss bands on 18-A-9 / 20-A-4, and the thematic road measure predates today's decks; add the themes, swap the cards, re-measure.
- [ ] TESTDEBT4-B32 (12-18, uifin): MAP_FOCUS_SKILLS (the map's focus skills) names skills that no card first listed on that map carries at Level 1 (Map 4: delivery, waterBolt, wet, thanatosis; Map 13: shockBolt, pierce, sweep ...); arena_app.js MAP_FOCUS_SKILLS; rebuild it from canonical/map-skills.json (the owner's 12-13 table).
- [ ] TESTDEBT4-B33 (12-18, winrate-panel): the win-rate report's decks for Maps 43-56 are not the game's since MAPS4060-DATA1 (12-18); docs/balance win-rate report; re-run the road measure for Maps 41-56.
- [ ] TESTDEBT4-B34 (12-18, packset1): seven pack-bonus suggestions are now list or fight cards (praying-mantis-striker, sulfur-vent-crab, ice-crevasse-wolf, musk-ox-matriarch, buzzed-chipmunk, crown-pretender, yeti-tracker), 22 hummingbird tutorial suggestions (24 wanted); canonical/pack-bonus-suggestions.json (the game reads it); re-run tools/packset1_suggest.js.
- [x] TESTDEBT4-B35 done 12-19 (FIELDFIX1): the Salamander Pyromancer is off m3 (stays on Map 40); skalign before-premiere 0; road deck 19-5 (Sky Scraper Sentinel) still holds one, for BALWALL1 / the next deck package. (12-18, skalign1): Map 39 (Ashen Slopes, m3) carries Fire Blast before its premiere on Map 40 (the owner's table): BALROAD15 (12-17) swapped the Horned Lizard for the Salamander Pyromancer there; canonical/map-pools.json m3; pick a Map 39 card without Fire Blast (or move the Pyromancer to Map 40).
- [x] FIELDFIX1-19-5 done 12-19 (REPRICE1219): 19-5 salamander-pyromancer -1, obsidian-scorpion +1 (A 39.5 -> 36.3, B 41 -> 41.5, target 37.3). (12-19): road deck 19-5 (Sky Scraper Sentinel, Ashen Slopes, Map 39) holds 1 Salamander Pyromancer, off its pool since TESTDEBT4-B35 (Fire Blast premieres on Map 40); arena_app.js deck; swap it for a Map 39 list card (skirmish_pass curve --keep-leaders --keep-first --keep-size --pool), re-measure 19-5.
- [x] TESTDEBT4-B36 (12-18, fxlayer1): at 1366 a resting card effect paints over its row-mates again (Invincible 84 px, Guard 88 px, Wings 105 px deep; CI 50251646850); arena_template.html / bramblewood-skillfx.js layers; put those layers under the FXLAYER1 rule (level 0 in the row). 2026-12-23 (FIXB-UI1): passes on this head (fxlayer1 2122/2122, 390 and 1366, light and dark); no change.
- [x] TESTDEBT4-B37 done 12-18 (FIXB-DATA): Cottontail pack source removed (list kept). (12-18, reward3): the Cottontail, a tutorial base card (T-1 / T-2), also drops from Pack 1 since SKMAP1-CARDS placed it on Windfall Orchard's list (12-12), against REWARD3's rule (tutorial base cards come from no pack); canonical/cards.json / map-pools.json; take it off the pack list (another Windfall card) or record a decision that allows it.
- [x] TESTDEBT4-B38 (12-18, lab-errors): nine Effects Lab entries fail to register, so they do not show in the Lab ("st-bludgeon-hit" + 8 more): VFXFIX1 (12-13) registered them in tools/effects-lab/manifest/b.js without adding them to docs/effects-inventory-2026-10-15.json; add the nine ids to the inventory (the add-effect skill's step). done 12-18 (FIXB-TOOLS): the nine ids added to the inventory (st-bludgeon-hit, story-stage, tile-laid-status-wind, 6 fx-tf20-*).
- [x] TESTDEBT4-B39 (12-18, perf2): a board-card selector ends `:is(..., :has(> .cd1-tile)):not(...) > *`, so every child of every board card re-checks :has on each style pass (frame cost on big boards); arena_template.html (GUARDZ1 / FXLAYER1, 12-17); give the cd1 carrier a class (set where the tile is added) and drop :has from the list. 2026-12-23 (FIXB-UI1): the cell gets .has-cd1 in slotRowHTML; :has() gone, perf2 passes.
- [x] TESTDEBT4-B40 (12-18, uisweep3): three width breakpoints outside UISWEEP3's 560 / 900 rule: min-width 820 (STORY1-LINES dialogue portrait), max-width 640 (TESTFIX1218B energy pill), min-width 768 (UIUX1-A sign-in banner); arena_template.html; move each to 560 or 900 (or list it as a kept big-screen one). 2026-12-23 (FIXB-UI1): 820 to 900, 640 to 560; 768 / 767 kept (layout A's bar / rail), listed in the style guide.
- [x] TESTDEBT4-B41 (12-18, e2e/u4): in layout B (still offered in Settings > Layout) the phone top bar runs off the left edge at 360 / 390 on Conquest, Arena, Raid and Dungeons (the Map button sits at x -78 / -105), so a player who picks B cannot reach it; arena_template.html layout B bar; let the page shortcuts (.pb-sc) scroll or wrap instead of pushing the core off screen. 2026-12-23 (FIXB-UI1): layout B phone core is one row, the Tier 1 places wrap under it.
- [x] TESTDEBT4-B42 (12-18, content17): the Yeti Tracker (own) and the Musk Ox Matriarch (carried) sit on Wolfsbane Tundra's list (m6, Map 43) with no dated per-card placement: MAPS4060-DATA1 (12-18) set the whole list from docs/design/maps4060-lists-41-49-2026-12-18.json and its _changes line is cut short (the Yeti Tracker's note still reads as a CONTENT17 proposal awaiting a source); canonical/cards.json, map-pools.json _changes; give both a dated placement note (and the Tracker its source), and write MAPS4060's adds per map in _changes. Done 12-18 (coordinator): MAPS4060-DATA1's whole m6 change written as a dated map-pools _changes record; content17 passes.
- [ ] TESTDEBT4-SWEEPA (12-18): a layout A page sweep: tests/uisweep3 and u4 now pin layout B for their top-bar checks, so nothing checks layout A's Rail + Sheet page by page; add a sweep (every page at 1366 and 390: one Home, one back, the fixed core reachable, no sideways scroll), as uisweep3 did for B.
- [x] FIELDKINDS2 (12-18, superseded by the item above, done; CPU valuation left out: A was measured without it) (after the owner sees docs/design/fieldkinds1-2026-12-18.md): place the two field kinds (25 / 30 / 32 / 36 first, 26 both-sides only, one biome-true both-sides effect elsewhere on 0-40); texts in 12 packs, Environment card rows, log line and look (`field:'fieldKind'`), CPU valuation of fitting cards, `fieldKinds` in canonical/map-fields.json keys; measure Map reference + Fave before / after. From the FIELDKINDS1 review: fkStatus (only Wet tested; Stun misses `_stunnedJustSet`, Freeze stacks `+= n` on a single counter: cut to the statuses used or add a scenario each); the hit hook also adds to area skills (`flatAtt`): word it or guard it; `once` state (fkOnceDone) resets on a resumed fight; trim unused options (vs, of, stone, resist, fog, count / odds / once); the 20-line spec comment above FIELD_KINDS to one line + the doc.
- [ ] Owner 12-18 13:43 (verbatim): "Balance method - wel take it series by series. 0-20 as is, 21-40 using best decks from 0-20, 40-60 using best decks from 21-40 and so on. That's why, in every 20 games, the targeted win rate increases by abit. Oh lastly, to aid our friends, i know we are balancing the game based on the past map's cards considered, within every 20 maps. So 1-20 starts to get easier and easier. So don't be too strict, win rate linear drop should be slight from 0-20th. (Think like this, if target is 30%, the final map is super difficult if you were a player and building a deck by yourself) No change for now, just for 41 onwards balancing" -> SERIES1-1 (method + draft line for 41-60); REF4160 / ROAD4160 build it; Maps 0-40 unchanged.
- [ ] Owner 12-18 11:32 (verbatim): "while my PC is on, you can run some subtasks on my PC too. I understand card balancing is done? just skirmish balancing not? 1) Let's have sub-notes in the roadmap image you always publish, under balancing node. So we can see which stage it is at? 2) We need a better way to measure skirmish difficulty. ... Players DONT make optimised decks. They make decks they like to play with. But some players do - so we can't balance for both. Next, some asymmetric zones are actually significantly defanged if you play to it e.g. lava w/ fire resistant creatures, or poison w/ poison resistant creatures." -> roadmap --sub done; EVAL2 (Fave set); the Mac workspace stops jobs at each command end (3 min), so long runs stay on GitHub.
- [ ] Owner 12-18 (answers, verbatim): fun-deck difficulty: "Nothing changes. It's just a different way for us to measure balance. Obviously they get the same enemies as any other player" / fields: "nono, not barely. Just create asymetric symetric effects AND complete asymetric effects like opposing field gets +1 def or somthing. asym sym are like "beavers get 1 lumber on spawn" or etc." -> EVAL2 reframed as a second lens; FIELDKINDS1 (design + engine for both kinds; placement after his review).
- [ ] Owner 12-18 01:03 (verbatim): "Music from the music artefact is okay. Two notes: The polished version, when playing multiple notes in quick succession, still sound abit AI-y, as the floutist simply plays each note flat - starts flat, ends flat, except the last note. Could enhance that abit. 2ndly, make sure as we cross into different biomes, or into major 'sectors' of biomes, the instruments introduce or swap out for differently themed ones. In the desert of bones, I can imagine more tribal instruments." -> MUSIC8 done 12-18 ~02:30: leads phrased in B, a palette per biome (every Map 0-20 border adds a voice), 3 desert options (1 Ney and frame drum default, 2 Sitar caravan, 3 Bone wind) on the listening page https://claude.ai/artifact/UM2Gek1s3ykTH3vvrzCRgy; Maps 21-40 palettes proposed in docs/design/music8-palettes-2026-12-18.md. Waits on him: pick a desert option.
- [ ] Owner 12-18 01:04-01:08 (verbatim): "Regarding page designs - please fuse into 1. So its easy to reference. I think for the super-core pages, maybe even including how it looks when people magnify on a card (card details - can spin the card page) - include 5 more variations. Anyway, please just fuse them." / "Execute on the choices we made on the UI so far (it was only like 20% way)" / "I htink for all our major screens, add 3 variations that are DSRASTICALLY different. for example, a maximilist one, where each button is art - like a crumbling stone etc. Then a cyberpunk-y one (but maintaining our colours)." / "Anyway please continue till Morning. I understand we are still balancing." / "https://interfaceingame.com/games/slay-the-spire/ using this as personal reference." -> DESIGNFUSE1 done 12-18 ~02:25: one canvas "Bramblewood designs: every screen" https://claude.ai/artifact/YMfUAjrg8JArABWupSxgqZ (30 pages, 504/512 files: 417 kept boards, 324 in the two old canvases as the archive with a link on each page; 86 new: 5 more directions x phone + PC for Home, Map, Battle, Deck editor, Card detail (A and B flip the card), and Maximalist / Cyberpunk / Pixel JRPG looks for 12 screens), UIPLAN1 then UIUX1 packages, balance continues.
- [ ] Owner 12-18 01:08 (verbatim): "Oh regarding events that happen, that 'disrupt' gameplay such as story beats with on-screen character dialogue - make sure we take care of eventualities like a refresh, connection cut-out, or disable UI so they can't go into a match while the dialogue UI is still there. I don't wnat the dialogue UI to be 'stuck' also." -> STORYSAFE1 (with STORYHOLD1, STAGEFLAKE1).
- [ ] Owner 12-18 01:11 (verbatim): "Im looking at RE:Requiem, and when I see our way of filtering etc - which contains lots of bubbles of text - it looks like AI slop, and even if not, it doesn't look the best. Maybe iconography is the key, and also knowing the 'flow'. less used flows will be deemphasized from the real estate. Make your own choices on this." -> UI rule in docs/workflows/ui.md; decision UIFILTER1-1 (DONE, Claude); UIPLAN1 and DESIGNFUSE1 told.
- [ ] Owner 12-17 20:46 (verbatim, answering the 20:35 list): "1. Retry 2. Works 3. Ok please go to the link - ill click it myself 4. Hmm, maybe one option is for there to be no admin when live. There will be a separate site maybe - a desktop application? But if it requires too many resources on my part (i dontwant to keep hosting things - its limited for me), then we can just do on the same site. I will do google auth. Remove all other entries in. Also, when live, we'll mostly remove admin capabilities anyway, and also harden our api endpoints on the serverside. 5. 5 pictures a day + use nano banana 3 till no more free credits" -> 1: DECKS3 applied 20:47 (12 fingerprints match the reviewed file; 10 old rows in player_decks_backup_decks3_20261217). 2: CSP verified (his check + the built-in browser, 0 violations). 3: the Supabase Email-provider page opened in his browser pane (the docs say leaked-password protection needs the Pro plan). 4: both admins already sign in with Google only (Jay, Tutorial Jay); asked which "other entries" to remove; no answer yet, nothing changed. Launch plan: LIVEADMIN item. 5: PIXELLAB-1 b, ART-NB1 item.
- [ ] Owner 12-17 20:50 (verbatim, with a fight screenshot and a map screenshot): "There's still this weird lined version of the rain that i told you multiple times about. Remove it. Leave the nicer rain left. Actually, even normally, there's two rains (diff directions) stacked together. if hard to solve, nvm. It looks chaotic. / Field effect vfx lag the game. / The map is slightly blocked by the UI. I think make it rule to separate both of them in chunks. Anyway, as we discussed regarding the new UIUX, the new design is nicer. / I think opening a new map should be slightly more triumphant. When you exit back to the map, you like 'travel into' the new map like how we zoom into submaps, but translation instead of zoom. / Notices that can be cleared aren't obvious enough. 1) rank them to the top 2) change their colour abit, and shake them abit. Maybe make them green-er or something." -> RAINFX1 (perf: five rain systems found; the lined one is FX.V.lowRain; one rain per level; field effects to about 3 ms a frame); MAPUI1 after STORY1-LINES (the map never under the UI, the faded admin buttons in the top bar, the travel-into-the-new-map pan, clearable notices first / greener / a small shake); docs/workflows/ui.md rule.
- [ ] RETRO 12-17: rain reported three times (12-03 tide low-res, 12-06 flashing, 12-17 lined + doubled). Each fix touched one of five rain systems. RAINFX1 adds tests/rainfx1 (one rain layer per Effects level, one angle) so it cannot come back.
- [ ] LIVEADMIN (owner 12-17 20:46): at launch, admin tools leave the public site (or a separate desktop admin app if it costs him no hosting; else the same site, admin hidden), admins sign in with Google only, and the server RPCs are hardened (the 36 "callable security definer" functions reviewed one by one). Plan before Closed playtest.
- [ ] ART-NB1 (owner 12-17 20:46): art keeps going at PixelLab's free 5 a day, plus Nano Banana 3 (Gemini image) on its free credits until they run out; never buy. Needs his Google sign-in in the browser the art agent drives. Style guide, banned words and the qa gate as for PixelLab.
- [ ] Owner 12-17 ~14:20 (verbatim, on BALROAD14's per-fight Enemy levels for Maps 38-40): "No, follow the level philosophy, skirmish choice philosophy. Instead you can try to overbalance the cards there abit. Remember, the power of a card is scaled tinily by the map progression where it unlocks. 2ndly, again it is ok to be weak as the player's deck gets insanely strong as you progress. You can compare to instead, a map 10 deck of comparable level." -> BAL2-1 holds: BALROAD14 reverts its 27 Enemy levels, lifts the Maps 38-40 list cards a bit (BUFF1, no Maps 0-20 leak), and reads 38-40 against a Map 10-built deck at Map 38's level as a second yardstick.
- [ ] Owner 12-17 08:22 (verbatim, answering the waiting list): "1. OK. This topic was not about making new leaders or picking new leaders for my deck. It was about - why thistle baron always became leaders in your optimised decks? Was this an accident - or are they overpowered (i understand its higher in rarity than our natural leaders) a. lower the amount of natural leaders from Map0-40 to about 3-4. Next, in the next optimisation, also pick brambles in the mix. So total of 12 optimised decks (replacing my 10) w/ cards i have, brambles i have, all at equivalent to level 6. 2. 27 Nov - no pause -> continue 3. You can use generic first. While we brew the story behind the scenes. There should also be the wandering traveller and wandering magician talking to you as you explore 0-40 and 50+ 4. ApplyIt 5. I use Crossover to play PC games on Mac- unless that file is not useful. 6. Regarding balancing: push whatever you have, the "new numbers" - and let's use that for me to analyse. I assume oyu are doing fine balancing in the background. That's okay. Balancing skirmishes etc. Next, for Skirmishes, it is expected that player decks get very strong in higher maps because the decks become super optimised. However, if you used a lower map# ref deck, and fought against a higher map# deck, even levels matching, the % rate will probably drop. At some point, at Map >100, the player's deck will be so strong, it wil be undefeatable - just because of her collection" -> 1: LEAD1 (balance-analyst; the Baron question, natural leaders on Maps 0-40 to 3-4, 12 decks from his collection read live 08:30 with his own brambles at Level 6 as DECKS3, a proposal waiting for "apply it"); DECKS2 dropped. 2: the 11-27 pause lifted (continue skill). 3: BIGITEMS1-8 d; STORY1-LINES gets the Wandering Traveller and the Wandering Mage. 4: SECREV2 applied 08:35; PERFTEL1 applied 08:51 on his "Try again." (08:50); SECREV3 applied 19:06 (a day after its client). 5: CrossOver.app stays (the only copy is the one in Downloads; /Applications has none). 6: the next release carries BALROAD13 as soon as it is reviewed; his reference-deck note is in docs/evaluation-protocol.md section 2.
- [ ] Owner 12-17 07:35 (verbatim): "I saw that you are fixing guardians and leaders. Yes, their effects shouldn't overlay atop of their adjacent allies' cards basically. Continue in the meantime" -> GUARDZ1/2 live 07:15 (RELEASE1217A); FXLAYER1 makes it a rule for every resting card effect; BALROAD13 and STORY1-CUT started.
- [ ] Owner 12-16 23:47 (verbatim, screenshot: a Helmeted Dolphin Guardian's plates over its neighbours): "1. Guardian's shield effect should go [behind] cards. 2. The target for this premier layout, card choices, card balancing, skirmish selection and balancing - is to have a balanced fun, and thematically balanced game. Not suddenly too much of special animals or archetypal units (like why are there two war elephants on the war map!) Then balanced reasonably. 3. For example, for my jayzhang.here's optimised decks (by you), most of them use the same leader - the thistle baron. 4. So you must be clear on my card design philosophy (e.g. try not to have too many skills while Tide and Natural leader don't count for much.), card selection philosophy, skirmish deck(s) philosophy, etc. 5. With this new notes in mind, I hope not, but you might have to update the balancing chart again. (Map0-20 should be fine) 6. Can you spin off a new agent to define and cut down the different activities done to achieve this, cutting the time down to 1h max. 7. Other note - for UI, make a recommendation for each subpage as well like codex-bramble, codex-skills etc." -> GUARDZ1 (1), PHIL1 (2-6: philosophy as checks, the 1-hour 21-40 cycle; BALROAD11 told to hold new rounds), PAGEDES3 (7: our pick on every canvas page, 10 directions per subpage in a second canvas; the first canvas is at its 512-file limit).
- [ ] Owner 12-16 08:20 (verbatim): "ok mid-stretch (again since 2 weeks ago. I've spent my claude budget unwell!). Ill focus again, on card redesign - make sure gmaeplay is fun given the constraints we set, like premier skills. You focus on EVERYTHING else, including economy design, UIUX, etc. keep improving. If don't know how, generate 10 examples, leaving for me to review, like the page redesigns. Make sure every mechanic in the game is bug free, interactions are bug free, game modes are all bug free. And prep for the roguelite version, which is available to any user, even if not signed up. (how to access - I think play through the tutorial first). Then there's a separate roguelite tutorial + tips just for the roguelite. (<1 min)" -> CLAUDE.md "Split of work" line; packages BUGSWEEP1 (mechanics and interactions), MODESWEEP1 (every game mode end to end), ROGUE2 (roguelite MVP: guest access after the tutorial, its own tutorial under 1 min), ECON2 (economy design, options for his review).
- [ ] Owner 12-16 08:27 (verbatim): "maste rhub should hae now two tabs, one for live data, one for thinking (current). The tab for exampe, should contain user data, sla data like how long diff pages load, packs load etc." -> LIVEHUB1 (running): 📡 Live (his own Supabase / Vercel connectors when he opens it: players, play, server SLA from API logs, deploys) and 🧠 Thinking (today's tabs); player-side timings need a table (PERFTEL1-1, his "apply it"); Vercel Web Analytics is off on the project (his setting).
- [ ] Owner 12-16 08:34 (verbatim): "coordinate agents all the way through today till 10PM when I arrive home" -> 2-hour check-ins continue all day (each starts the next item when fewer than 4 packages run); a day summary is scheduled for 21:45 SGT.
- [ ] Owner 12-16 09:16 (verbatim, screenshot docs/screens/owner-2026-12-16-0916-skills-panel.webp: a map's "Skills on these cards" panel with 3 New and 9 "Suggest New"): "1. Your card design has not been aligned to our premier skill sheet yet. Please, starting from Map 0, make sure the cards have the skills that premier in that map. 2. I might move some skills out to Faction only. Like espirit, loyal and boomerang. When clicking the pack cards, in the factions section, also list to me all unique faction skills for that faction + all skills being carried (use the same kind of coloring) 3. Collector packs and normal packs should have no difference. World 1 pack now contains all 5 packs from Map 0-20's 3 and Map 21-40's and abit more. This will be the main pack featured in the shop after Map 41 is complete" -> SKALIGN1 (cards carry their map's premier skills, Map 0 up), PACKFAC1 (faction skills in the pack editor's faction sections; Collector = normal; the World 1 pack).
- [ ] Owner 12-16 09:26 (verbatim): "ECON decisions - you made alot of these inquiries yourself. I give you permission to solving them yourself too - w the target of making a differentiated product that's not confusing. In that case, the roguelite rewards shouldnt be related except for maybe a card reward or two and cosmetics. Why are there failed signed-ins. Anyway regarding my previous asks, dont rush into things, build a whole big list of activities w SMART targets and dont relent until your objectives that meet or surpass field benchmarks are completed." -> ECON2B-1..3 decided (Expedition: weekly card pick + cosmetics only; Dust finishes at Map 11; Metal -> Ore); failed sign-ins answered (100% headless test browsers, refused because anonymous sign-ins are off; 0 since TESTNET1 went live 07:45); docs/smart-objectives.md (SMART targets with field benchmarks, canonical; CLAUDE.md row).
- [ ] Owner 12-16 12:43 (verbatim): "Let me know (repeatedly) if there are no major tasks left. Could you please update all the map, battlefield, battlefield background art? The profile art looks good though. Anyway we need this card changes done so i can start reviewing while you continue eith targeted then when done, general improvements." and "The conquest map icons: can they be without background. So a anvil looks just like an avil in the map. Prep all the other required icons for future ideas too. Or if alr decided, put it inside for me, somewhere" -> ART20 (map icons without background + every map-stop icon incl. future ones, shown in the hub; prompts and a pilot for all map / battlefield / battlefield-background art, generated in his Chrome when his computer is on: PixelLab is at its limit, NightCafe uses his credits); card side: our premier alignment is done and live, SKALIGN1-1 / SKALIGN1-2 are his, no card changes from Claude while he reviews (FREECARD2 waits for his pass).
- [x] TESTDEBT-ECON3 (12-16, full run 49743860411 on RELEASE1216G, 72 failing, was 73): two new, both from ECON3: reward-screens-2026-10-19 B1 (the paid line carries `metal`, the screen now says Ore) and res4-2026-10-26 'Forge tabs one a map' (upgrade and refine both open on Map 11). Re-point to ECON3's rules or fix. Fixed since run 49728729250: eng39-2026-11-09, fixpack1-2026-11-26. Done (TESTDEBT3, branch testdebt3): both re-pointed (ECON2B-2 / ECON2B-3), plus 15 more fixed; all 72 sorted in docs/design/testdebt3-log-2026-12-16.md (55 left: stale 12, bug 11, owner 4, work 27, unknown 1).
- [x] TESTFIX1216E (12-16, run 49811030597 on 2fe3a545d, 58 failing): five new. Two real bugs fixed: emoji-atlas (ROGUE5's Expedition Rest 🛏️ was in no emoji set, drew as the system emoji; sets and sheets rebuilt, only 1f6cf added) and lagscan1 (ROGUE6's 200 ms poll for the tutorial's ❤ light; now one reaction on the dialogue queue, rogue6 72/72). Two stale pins re-pointed: agent2s2 (engine-architect named `tests/golden/card-matrix.json`, gzipped in 0c3619196) and audit2 (8.2e6 constant passed by ROGUE5's budgeted growth; now reads tools/audit/budget.json). One flaky: adminreq1 (its admin flag raced the page's cloud start-up; waits for ui12CloudInitDone, 5/5). Log `docs/design/testfix1216e-log-2026-12-16.md`.
- [x] TESTFIX1216D (12-16, run 49779950460 on 6b44785b7, 57 failing): two new, both test-side. mobfix1 check 1: stale pin (ROGUE4 review 01849bdbd put the run rng line between the derived cards and the engine; order unchanged; e2e part B 14/14). tipfix1 @390 popups: flaky by the dealt card (Mosswing comes as the derived copy mosswing-laborer@p1, not in the Codex, so the Thorns / Snipe the test writes onto it read (?)); the scene now meets them (coachSeen). Branch testfix1216d; log docs/design/testfix1216d-log-2026-12-16.md.
- [ ] TESTDEBT3-BUG1 (12-16, reward3): SKMAP1-CARDS put the Cottontail (a T-1 / T-2 base card, starter) on Tranquil Glade's (mtg) list as a pack card, so Pack 1 deals it; REWARD3's rule: base cards in no pack. Take it off the pack list or make it a reward (card-data track).
- [ ] TESTDEBT3-BUG2 (12-16, rw5): 5 cards store a `source.tier` that is not their map's (armored-mastiff 1@mrf, bramblewood-macaque 1@mdv, webspire-sentinel 1@mdd, carrion-fly-swarm 2@mo, raccoon-warlord 1@mcm) after MAPS2 / MAPS3; inert (packs deal by basicPackTierOf): re-derive with tools/fixc3_tiers_2026_12_04.js (card-data track).
- [ ] TESTDEBT3-BUG3 (12-16, en8): Marmot Stonecutter (source.map mv, listed on mcq) and Carrion Crow (source.map mt, listed on mtr): `source.map` trails the SKMAP2 list moves; re-derive (card-data track). Also en8's Salvage check: the owner's table revives Salvage on mbk (Map 36): re-point.
- [x] TESTDEBT3-BUG4 (12-16, ux1207, A11Y2): the profile's Google button (profileGoogleBtn) is 85 x 23 at 390 px, under the 40 x 40 tap rule (light and dark).
- [ ] A11Y2-LEFT (12-17): the "? [Lvl 7]" pill in the dark Codex reference page reads 3.6:1 in `tools/ui/a11y.js`; cause not found.
- [x] TESTDEBT3-BUG5 (12-16, mobile-nav): at 360 x 640 with Admin on, the top buttons overlap (⛶ not on the 🧭 row, 🚨 not under ⛶).
- [ ] TESTDEBT3-BUG6 (12-16, hub4): the hub's search index is 2533 KB, over its 2.5 MB budget (docs growth): trim the index (hub track).
- [ ] TESTDEBT3-BUG7 (12-16, lab-errors): the Effects Lab manifest registers st-bludgeon-hit and 7 more ids that docs/effects-inventory-2026-10-15.json lacks: add them (FX track).
- [ ] TESTDEBT-COOP2 (12-16, MODESWEEP1): tests/e2e/coop2_2026_10_28.py throws `TypeError ... 'uid'` in its race step when the random hand has no playable card (seen on GitHub after the batch merge); not in the sweep's multi job; fix = a fixed cheap deck or a guard.
- [ ] TESTDEBT-RES3E2E (12-16, ECON3): tests/e2e/res3_2026_10_26.py fails G12, G15 (x2) and R6 on the econ3 branch (G18 fixed there); compare with the base before fixing; not in run.js.
- [ ] SAVEFAST1-FOLLOW (12-16, SAVEFAST1 review): a server-paid Conquest reward (submit_fight, then claim_fight_reward) is not retried on the next load if the tab closes before both answer (the 10 s browser safety net dies with the tab). Pre-existing; the window is a little wider now that the results' buttons no longer wait (SAVEFAST1-2). Fix: keep the unsettled session in storage and hand it in again at load.
- [ ] PUZZLE1 (12-16, owner 22:39): five puzzle kinds, 43 placements on Maps 1-40, the World 1 reward pool (59 of 189 unassigned cards) and 21 junior achievements, faction stacking rule: `docs/design/puzzle1-2026-12-16.md`, mockups `docs/design/puzzle1-mock/`; waiting on his review (PUZZLE1-1..4).
- [ ] MODESWEEP1 (queued, brief /home/claude/briefs/modesweep1.md): every game mode end to end at 390 / 1366, with the 12-15 mobile stress cases; fix each bug with a test.
- [x] RELEASE1214 (approved, owner 23:30 "Release when done, esp after the map card changes"): batch-1214 goes live once BALROAD3 (the map card lists and the road re-tune) is done, with BALDEC1 if ready; then the hub. -> RELEASED 12-15 03:43 (main 34c41f891, deploy success): SUBFAC1/1b, TILES1-CORE, TILES1-FIELDS20, CD1, PERFCD1, NEXTTURN1, PRICE2, SKPREM1, BALROAD1-3, plus UIFIX1214, PACKFIX2, HOOKS1, HUBACT1, HUBDEC2, ARTAUDIT1, MUSIC7 tools, AGENTTOOLS1, UITOOLS1. Smoke 7/7; package tests 11 passed, packs3b / packset1 / reward3 failing as on CI before (pre-existing), cd1 passed alone. Full suite on GitHub after.
- [ ] BALROAD3 (running, batch-1214): reference decks rebaked and the road re-tuned after SKPREM1's map card changes.
- [x] APPLY1 (running): the SQL waiting on "apply it" (TRACK1-1 analytics tables; CHEAT2-1 blocks B-E and G, never F), checked against live and backed up; the database steps wait for the owner's in-app confirmations. -> 12-15 08:45: steps 1-10 applied and verified (CHEAT2 B-E + G flag-only, raid cap 250, raid shards, deck sync, free_coop_code, Otter starter); advisors as expected; TRACK1 held for the consent client (TRACK1C). Record: supabase/proposed/apply1-2026-12-14.md.
- [ ] HOOKS1: Claude Code guard hooks and checks (IMPROVE1B-1 a, GUIDE1-1 a): block hand edits to generated files, pushes outside a release, token reads and live writes; a JS syntax check after each edit; a skill-file check; a security-review skill; one agent report format.
- [ ] DECKS1: 10 strong decks from the owner's own collection, every card at Level 6, Vulnerable benched.
- [ ] UIFIX1214 (running): the pack-opening copies hidden behind the main card; the deck "synced" pill removed.
- [ ] UITOOLS1 (running): GitHub UI / UX tools found, tried and kept in the toolbelt; then PAGE10's page designs redone with them.

## 🎨 Design now: skills, biomes, creatures, cards (the current step)
- [x] BALDEC1 (after BALROAD3): Guard, Armourer and Weaponsmith as the owner wrote them (ARMOURER2-1); WEAKEN1-1, ECHO1-1 b, TILES1-6, SKMAP1-5, SKPREM1-1 a, CARDNEW3-1 b, SKMAP2-4; prices by measure, then the road. -> running 12-15 03:55 (engine-architect, batch-1215 in /home/claude/b1214, brief /home/claude/briefs/baldec1.md). Done 12-15 08:20 (batch-1215 cc64b7b48, not live): Guard / Armourer / Weaponsmith as the owner wrote them, Weaken floor 1, Ink through the next round, Fragile priced -1.94, his extra skills in the Maps 0-40 table, Maps 22 / 24 / 34 / 39 at 12 new cards; CANOPY_SHARE stays 0.20 (today's lists 0.198); CARDNEW3-1 not built (premise gone: Carrion premieres on Map 31). Prices: Guard 3.91, Armourer 2.03, Weaponsmith 5.99, Ink 2.38 (Drowned Matriarch 4/15 -> 4/13). Road 97 / 108 / 6. Follow-ups: PRICE6 (the price run wanted to move 132 other entries from stored measures: apply by the repricing rule after a fresh measure), Fragile 800-fight re-measure.
- [ ] RULES2 (engine): Swift's label becomes Quick (QUICK-1 a); Vulnerable benched, Rend gives Fragile (FRAG1-1 a); the element extras: fire thaws Frozen, frost puts out Burn, shock arcs through Wet, decay stops healing (ELEM1-1); texts x12.
- [ ] SKSPREAD2 (data): a map's first fight shows exactly 1 new skill, the rest spread over its later fights (SKSPREAD2-1, owner 23:12); ends SKSPREAD1's showcase exceptions on Maps 1, 2 and 8; road check of the moved fights.
- [ ] DATA1214 (data): 32 first sightings renamed to plain names, x12 (SKMAP1-4 a); the Caiman Hatchling off Gatorback Swamp, the Archerfish stays (TESTDEBT1-1); ~spot rows moved to their new maps (IMPORT1-1); the skill-count test skips day / night keys (SKCOUNT1-1 c); shop-pool cards count as seen (CODEXDISC1-1).
- [ ] TILES1 packages in order (docs/design/tiles-fields-plan-2026-12-13.md): FIELDS20b (Map 11 orchard trio: TILES1-8, TILES1-9), CLEAVE (TILES1-3 b), STATUS (Smoke / Haze, Soaking / Blinding, Lure: TILES1-4, TILES1-5), TILES40, SKILLS40, REWORK40 (Counterattack: TILES1-2 a), FIELDS40 (TILES1-7 a), BRAMBLE20 (with the 5 weak starters; TILES1-10..12 a), BRAMBLE40; then the new brambles' art; parked TILES1-EVENT.
- [ ] SKSPEC1 (later): the special and Lord skills pass: the LORD1 set as the start (LORD1-1 a), Ring of Horns On Emerge (LORD1-3 a), the Frigate Rock side map (LORD1-2 a), homes for Hush, Clean Kill and Muffle (NULLIFY1-1 a).
- [ ] MAPS41 (later, once Maps 0-40 settle): the Maps 41-50 pass: alchemy, tech, the cities, Brew (BAND1-1..3); the pensive 41-45 and the Wandering Wizard (BIOME4-2 a, BIOME4-3 b); Islands from the nature pass.
- [ ] EGG1 (minor, owner 15:09 item 6): an easter-egg card for the game "Peak" (an original nod, maybe a Bing Bong-like plush; not a copy of its art or character).
- [ ] DECIDE1 → SKALIGN1-1: Fork off Map 16's row in canonical/map-skills.json (MAP_FOCUS_SKILLS rebuilt, tools/skalign/check.js); it joins Map 14's row once a Sea Grotto octopus carries it (the owner's card pass).
- [ ] DECIDE1 → BUGSWEEP1-1: picked heals (bramble mend, Nurse, Herb Refinery) skip the healer side's own Undead in bramblewood-engine.js (an enemy's Undead still take the harm); rule text x12, a test, road check.

## ⚖️ Balance (Maps 0-20 first; ROAD56-1)
- [x] REPRICE1219 done 12-19 (decisions REPRICE1219-1..3): the 118 were the price step re-deriving every price from its October base (docs/balance/reprice1219/why-118-2026-12-19.json); six re-measured prices set (Prepare, Tiny, Fortify, Hype, Sturdy, Thorns), three cards refit (Shellwright Apprentice held), 20-1 shows one premiere. (POWDER2 report 12-19): the pipeline's price step wants to reprice 118 skills beyond the three Powders; POWDER2 applied only Sleeping, Poison and Paralysis. Own package: see what moved since the last applied prices (a pipeline drift or a real change), apply the measured prices (owner 12-06 11:43 "just update"), refit, re-bake PRO / BPRO, road re-measure Maps 0-40, report what moved.
- [x] PRICESTEP1 done 12-23 (PRICESTEP1-1, docs/balance/pipeline/price-2026-12-23-1326.json): tools/pipeline/price.js prices only the entries new readings name, from today's table (the 12-19 batch re-judged: 4 moves, no drift on the other 29 entries it named); at 400+ fights Daunt 1.72 -> 2.14, Daunt (lasting) 2.64 -> 2.97, Kin Rally 1 3.19 -> 2.60, Water Bolt 1 3.39 -> 4.05; Esprit's Health kept (reads nothing); no card pushed out of its band. (12-19, REPRICE1219): tools/pipeline/price.js cannot be run as is (PRICE6 and REPRICE1219 put its extra moves back by hand): it re-derives every entry from the SKILL2-era base (skill2Was) and every reading back to 10-31, lumps typed arrows into Arrow and Daunt (lasting) into Daunt, re-scales shorthands from SKILL2 multipliers, skips paramOf entries, and labels its writes SKILL2 2026-10-31. Make it price only the entries a new reading names, from the current table. Measured off on the batch and left for it: Daunt 2 3.47 [2.93, 4.18] vs 2.56, Daunt (lasting) 3.10 vs 2.64, Kin Rally 1 2.37 [1.36, 2.75] vs 3.19, Esprit Health 0.24 vs 0.88, Water Bolt 4.05 [3.53, 4.57] vs 3.39 (docs/balance/pipeline/measures.json).
- [x] TESTFIX1219 (12-19, branch testfix1219: 6 tests re-pointed, pale-desert re-measured, lagscan +14; trench, engprev1 and sfx3 / uifix3 / uxc did not reproduce, flaky) (CI after RELEASE1219A, run 50355263599 vs 1218H's 50346277309): newly failing pale-desert-2026-10-19, sfx3-2026-12-07, skspread2-2026-12-15, trench, uifix3-2026-12-03, uxc-2026-12-07 (sfx3 / uifix3 known flaky under PERFLABFLAKE1); re-read on run 50391972721, root-cause the rest (CARDFIX-B card changes likely for pale-desert / skspread2 / trench). After 1219B (run 50391972721): engprev1-2026-12-07 newly fails; sfx3, uifix3, uxc passed again.
- [x] BUDGETSTALE1 (BALROAD15 review, 12-17): canonical/card-obtain-maps.json is stale on 6 cards (saiga, musk-ox-matriarch, fruit-bat-familiar, vampire-bat, frost-thistle-lynx, harp-seal-pup); `node tools/forge_curve_2026_10_19.js maps` fixes it, and then Fruit Bat Familiar (obtainable from Map 21 all along, the file said 32) sits outside its budget band: measure it (card power at Map 21) and refit or record it as held. bal2 and pack1 pass once the file is fresh. **Done 12-18:** file regenerated (6 moves); Fruit-bat Familiar measured at Map 21 (power 36.1 vs 37.9 expected) and re-fit 4/12 -> 4/11 (L10 5/15); bal2 and pack1 pass; The Cenote (Map 35) still too easy (35-7 +62, 35-5 +28): next deck round.
- [ ] REF6-RELEAD (LEAD1 12-17): REF6's ladder-100 (Admin's "Ref 100" label) still names the old leaders on 2,300 of 3,600 decks after 8 cards lost Natural Leader; re-walk its 100 players and re-measure. Also re-measure the BAL24 ladder and Reference (Random) win rates (338 decks re-led, mostly to the Traveller), since the PRO 15-30% band reads them.
- [ ] RAIDRETUNE1 (BALROAD12 scope check 12-17): lifting 95 Maps 21-40 cards made the Goliath raid (opens after Map 21) easier at the Map 21 gate: left 78 -> 92%, right 47 -> 63%, tail 68 -> 88%, core 85 -> 88% (targets 60% warm-ups / 40% core), because its CPU ally decks hold lifted cards (Owl Fletcher, Timber Wolf Pack). Retune after BALROAD12 merges; the 8 rotating raid bosses also hold lifted cards (no road target yet). PRO on Maps 21, 24 and 38-40: the reference wins about 7 points less on average.
- [ ] VARIETY-MAP3 (BALROAD10 review 12-17; owner 12-17 00:18 "a good variation of creatures"): the Oystercatcher is now in 9 of the 11 fights across Map 3 (Pebble Beach) and Smugglers' Grotto; the Grotto's Hermit Crab fell from 4 fights to 1. Rebalance creature variety there in the next Maps 0-20 pass without moving the road.
- [x] FLY1 (balance): mass cheap Flying is not under-priced; Flying stays x1.38, nothing changed (FLY1-1 a; docs/design/fly1-log-2026-12-16.md).
- [ ] LEADSKILL1 (balance, with BALROAD4's Maps 21-40 pass): price leader skills on leaders; the Sky-Sovereign's Esprit + Kinship read 17 points over their price (canon: 2.27 at Esprit 1).
- [x] FREECARD1 (balance): the 0 -> 1 Lumber step is worth 7.4 stat points on the road (2.3x the budget's 3.2; bench 7.8); FREECARD1-1 a: a first-Lumber term +3.5 Base, after the owner's card pass (docs/design/freecard1-log-2026-12-16.md).
- [ ] FREECARD2 (balance, after the owner's card pass is folded; FREECARD1-1 a): bramblewood-budget.js gets a first-Lumber term (+3.5 Base on cards costing 1+, dated comment; skill-costs.json budget too), then refit (tools/budget3/fit_2026_12_03.js), a buff pass for the ~150 Lumber 1+ cards under 85% fill, PRO / BPRO re-bake, road re-measure; re-read the step with tools/freecard1/twins_2026_12_16.js first if his pass moved many Lumber 0-1 cards.
- [ ] CPU-LUMBER1 (CPU, from DECKS1): dragons led badly in the leader screen (about 50%); the CPU seems to hold Lumber back to summon them. Check the leader-summon logic in the engine AI.
- [x] DECKS1 (owner 23:12): 10 decks from his collection at Level 6, Vulnerable benched; files /home/claude/decks1/ (private, not in the repo); insert of 10 new deck rows prepared, added 12-15 08:45 (owner "Try again."): 10 new decks "Claude 1-10" in his account, 20 cards each; his 9 existing decks untouched (19 in all).
- [ ] CPU2 (after the next balance package): the turn planner on the Basic CPU, noise kept, then a road re-tune (CPU2-1 a).
- [ ] RARPOW2: every in-play Maps 0-40 card on the 0-100 power scale against its rarity band (RARPOW1-1, RARPOW1-2, RARITY1-1); rarity moves or number tunes by measure.
- [ ] PRICE5: the prices still estimated, measured where they act: Wound, Masonry, Delivery {Stone / Uranium}, Huge (PRICE3b), Prepare N (PREPARE1), indirect skills in context (RESBENCH3), a field mix in the measure (FIELDMIX); applied by the repricing rule.
- [ ] BALROAD4 (after Maps 0-20 hold): Maps 21-40 on the road curve (ROAD50, owner 12-03 08:25: reference decks never tend to 0%; 20-30% skirmishes, 10-15% bosses from Map 50), with a Shield rule (SHIELD1, REFIT17-2), two strong decks per too-easy fight (REFIT19), cards redesigned where no legal deck reaches the band, the Babel Spire floors 47-49.
- [ ] DECIDE1 → BALROAD5-3: re-measure 17-7, 3-A-4 and 3-A-5 on the current road; cut bramble Health only where still out of band (12-15 sizes: 5 → 3, 12 → 3, 15 → 9), dated comments, road check.

## ✨ Content and polish: UI / UX, VFX, hub, personalisation
- [x] UIUX1-E2 (12-19, review of UIUX1-E): castle images into the rails (Castle Health shows twice now: board tile and rail); the top row limits card height at 1366x860.
- [x] UIUX1-D3 (12-19, my look at UIUX1-D2's lift-after-1366): on PC the sticky map-name pill sits over the top stop's portrait (the boss, The Gannet Queen on Map 5); keep a stop out from under the pill (the scroll cap counts only stops still to fight), and the windy 20→21 path is faint at 1366.
- [x] PLAYRAIL1 (12-19, found by SWEEP1219; the fix is CSS in arena_template.html, outside SWEEP1219's files): in layout A at 768 px and wider, the Arena, Practice, Raid, Dungeons and Test Lab pages put their left edge under the left nav rail (at 1366: 91 px of panel text, the Goliath card's art and Test Lab's "Open Test Kit" button covered; the Expedition is centred and clear). Cause: `body.play-full #playSubBody` is `position:fixed; inset:0`, so it ignores `#appWrap`'s `padding-left:var(--n3-rail)`. Fix (checked in the browser with the rule injected: at 1366 the pages start at 357 px, nothing under the rail, "Open Test Kit" tappable): in the `@media (min-width:768px)` layout-A block, `html[data-layout="A"] body.play-full #appWrap.tab-play:not(.in-match) #playSubBody{left:var(--n3-rail);}` (and its side padding from `100vw - var(--n3-rail)`, so the 1100 px column keeps its width), then the screens sweep (`node tools/modesweep/sweep.js --group screens --widths 1366 --only sandbox`; its "Open Test Kit under #nav3Tabs" finding goes away) and shots of the five pages at 1366.
- [x] BATTLE390 (fixed 2026-12-23 by OWNER1223-BATTLE2; sweep 0 findings, coop3 passes) (12-19, battle screen, found by SWEEP1219 while UIUX1-E2 had it; still there after UIUX1-E2 merged, Modesweep run 50448453650): (1) at 390 px a board card sits 3 px off the left edge (`.card-tile.fr-unit x -3..104 of 390`) in every fight (conquest, Tower, dungeons, Arena, raids, Expedition): `node tools/modesweep/sweep.js --group fights --widths 390 --only conquest-skirmish`; (2) the co-op e2e at 390 (`python3 tests/e2e/coop3_2026_10_30.py`, Modesweep runs 50440056893 / 50443603307): "the hand inside the window (865 <= 860)" both runs, the hand check in all three runs (--gd-k 1.019 after UIUX1-E2), plus "my card tapped into 1:-3 landed there (None)" and "W10 allowed: a '+' in the ally's row behind my own card" in the second (an outer '+' tapped at the screen's edge).
- [ ] STORYHOLD1 (MAPUI1 review, 12-17): under load, the map title hold can end about 0.2 s before the title card shows (seen at 820), so a STORY1 arrival line can start a beat early. Make the title card itself set the hold until it finishes (not a timer).
- [ ] SLIPTXT1 (STORY1-GUIDES fact check, 12-17): Slippery's player text says attacks miss 1 in 2, but the Maps 21-40 Slippery fights run at 30% in the engine. The field row and tooltip should show each fight's real odds (a TX key with the number, all 12 packs). Player-visible: the text promises more misses than happen.
- [ ] BRUNLOCK2 (from the BRUNLOCK1 review, 12-17): (1) a "New bramble: <name>" toast or reward tile when a map's ender opens its bramble (18 now open without a word); (2) the lock hint "Beat the boss of Map N to unlock" (arena_app.js ~18539, plain English) as a TX key in all 12 packs, worded "Beat Map N's last fight to unlock" (Map 0's ender is a skirmish).
- [ ] RAIDFRAME (GUARDZ2 review 12-17): at 1366 px the battlefield frame cuts off the lower half of a raid's reserve (middle / back) row (shots /tmp/gz2rev/out/*-1366*.png, Goliath). Player-visible: fit the raid rows inside the frame at desktop sizes; check 1024 / 1366 / 1920 and iPad.
- [ ] GUARDZ2 (GUARDZ1 review 12-17): Guardians in the scaled reserve row (4th card on, `transform:scale(.84)`) are still their own stacking context, so their plates can paint over neighbours there (pre-existing). Same fix pattern as GUARDZ1, plus a reserve-row case in tests/guardz1-2026-12-16.js.
- [ ] PAGEDES3-SHOTS (12-17): the subpage canvas ("Bramblewood subpage designs", artifact a12c2574-ffd8-473a-9007-c02c6f37eb9f) is published: 10 subpages x 10 directions, phone + PC, picks checked on iPad; every page of the main canvas has a ⭐ pick note. Open: the "today" shots of Forge Fuse / Refine / Reinforce / Upgrades show the main Forge, because tools/shot.py cannot open a Forge sub-tab (forgeMode + renderForge did not switch it); find the sub-tab switch and re-shoot, then swap the blobs in the fg-*-00 boards.
- [ ] CONQ1 (UI, queued after the release): the conquest map gets a 2.5D moving background per region; nothing stacked over anything; no skirmish-positions plot.
- [ ] CONQ2 (UI, follow-up to CONQ1): at 390 px the first-visit coach tips (three toasts) and the green map-title ribbon at the top of a map lie over the lower nodes and the Smugglers' Grotto label (seen in the CONQ1 before shots, so not caused by it): stack the tips into one, fold the ribbon sooner, keep the nodes clear.
- [ ] PROFILE1 (UI): a large profile card (Profile page, editable from the estate at Map 11) and a small one derived from it; the game grows it before then; only CPU rivals take the map's art, a portrait crop of its background (PROFILE-1..3 a).
- [ ] HUGELOOK1 (UI): a Huge card drawn as one wide card across its two slots (BLOOM2-2 a; owner 12-12 00:15).
- [ ] UISMALL1 (UI): the map node panel's "This map's cards" as name pills; the sign-in banner over the node panel at 390 px; the brand tile; the first 0.8 s dim when a page opens. Also (12-15 00:20, PACKFIX2 shots): a stray "T" in the pack opener's top-left corner (docs/screens/PACKFIX2/before-390.webp and after-390.webp); the bonus-copy path (.po2-bonus-copy) still uses the z-index -1 trick; ui2 "the first pack pops in" failed after PACKFIX2 (not checked on the tree before it).
- [ ] HUBDEC2 (hub): decision cards carry their pictures (the `images` lists in docs/decisions.json; the six UILAYOUT1 directions captured from their canvas), owner 23:12: "Please keep all context required to answer the card IN the card."
- [ ] UIUX1 (after the card design step): the UI / UX revamp on Rail + Sheet (UILAYOUT1-1 d: a side rail on iPad / PC, a bottom sheet on phone), every screen on phone, iPad and PC, from the PAGE10 picks and UITOOLS1's tools.
- [ ] CODEX3: the Codex as a book: collections unlock in order (Bestiary, Magus Spellbook, Hunter's Guide), a How-to chapter per map function, an items chapter.
- [ ] COLLECT1: collectathon challenges and puzzles, build packages A-F (docs/design/collect1-2026-12-06.md).
- [ ] VILLAGE5 (after Step 8 settles): the village as a game screen: the estate at Map 11, Koin (VILLAGE-1), the parallax scene and its 21 building spots, levels 2-3 redrawn as upgrades of level 1.
- [ ] SKINS1 (later): card skins as earned cosmetics: an animated premium skin (the ART17 / ART18 trial on the Golden Eagle) and a cheaper static skin with an effect (ART18b).
- [ ] CONQ2 (later, at Map 100+): the zig-zag map animates into a world map; nodes glide to their places, the string relaxes into natural paths.
- [ ] DECIDE1 → PUZZLE1-1, PUZZLE1-2: build the five kinds and the 43 placements in the order of docs/design/puzzle1-2026-12-16.md section 7: PUZZLE2 (frame, Look closer, Who goes there?), PUZZLE3 (Paths), PUZZLE4 (Next round, Drill).
- [ ] AV1-CINE (BIGITEMS1, plan docs/design/bigitems1-2026-12-17.md; first in line): FX8's 11 cinematic sequences play in real fights on the skill or field that owns them. Full length the first time, the Low cut after, none above 1x, the omen at Wait 1 (BIGITEMS1-6). Perf check.
- [ ] STORY1-CUT (BIGITEMS1): `tools/art/cutout.py` (rembg u2net + isnet-general-use, mask score, a dim copy, contact sheet) on the 16 speakers and the Maps 0-20 enders' leaders, into `art/portraits/` (BIGITEMS1-2). Can run beside AV1-CINE.
- [ ] STORY1-STAGE (BIGITEMS1): the big-portrait screen `StoryUI.stage()` (the Hades pick, BIGITEMS1-1), the Story scenes setting (Full / Short / Off), the pacing rules (BIGITEMS1-3), a Lab demo; texts x12.
- [ ] STORY1-LINES (BIGITEMS1): the 18 lines for Maps 0-5 and the Thistle Baron (plan section 1.7), including the forecast bark one turn before each Thistle Prick; texts x12.
- [ ] AV1-MAPMUSIC (BIGITEMS1): MUSIC7's Maps 0-20 themes pre-rendered on their maps; menu and camp pre-rendered; MP3 fallback; nothing loads before the first tap (BIGITEMS1-5).
- [ ] AV1-POP (BIGITEMS1, after STORY1-CUT): the first pull of an Epic- or Legendary-tier card steps out of its frame on the Detail card's 3D stage (BIGITEMS1-4).
- [ ] AV1-BOSS3D (BIGITEMS1, after STORY1-STAGE): a boss's first meeting in CSS 3D depth (its map's background in layers, a push-in), then its lines.
- [ ] STORY2 (BIGITEMS1): the Maps 6-20 enders speak (before the fight, the forecast bark, results). Only a plot thread waits on BIGITEMS1-8.
- [ ] AV1-MOTIF (BIGITEMS1): a motif of 3 s or less for each people on the big screen's first line (CC0 samples).
- [ ] AV1-FIGHTMUSIC (BIGITEMS1): the live CC0 sampler in fights, playing each map theme's fight version; perf check (B4).
- [ ] STORY3 (BIGITEMS1): arrivals for Maps 6-20, the raid bosses, the Expedition's cast, and a "Story so far" shelf in the Codex.
- [ ] STORY4 (BIGITEMS1, in the owner's Chrome): busts for the 9 core characters (prompts keep a background), cut with STORY1-CUT's tool.

## 🖼️ Art (PixelLab, Gemini, ChatGPT in the owner's Chrome)
- [ ] ARTRUN1: the scene-art run, three pictures a map (floor top-down and wide, background at eye level, map art near-isometric), a palette per biome, no card slots; Maps 0-20 floors first, on the free limits (ARTAUDIT1-1 a; a top-up is PIXELLAB-1, his); mfr and mj1-mj4 as map-art references (ARTAUDIT1-2 a).
- [ ] ARTFIX1: the art audit's fixes: the missing art/scenes/canopy-floor.png, 16 cards without a source art file, Lumber Rush's field art as a wide landscape, the 8 cards that hold a weapon or tool; tools/art/audit.py before each release.

## 🛠️ Tech: speed, tests, builds (notes: docs/architecture/notes.md)
- [ ] CARDNEW3-PIN (12-17): tests/cardnew3 fails 2 checks on batch-1023e since BALROAD12 (live since RELEASE1217B): Carrion Fly is 1/2 after the Maps 21+ lift, the test pins 1/1, and it reads Levels 1 and 10 outside its band. Measure its card power at its map; then either update the pin with a dated note (lift kept) or put 1/1 back. field4-2026-12-03 also fails 2 checks (skill premieres) on the base: check which package moved them.
- [ ] FIELDPERF2 (after RAINFX1, 12-17): snow, fog and heat field effects still cost well over the ~3 ms a frame target at 4x (style recalc 277 / 181 / 246 ms a second at 390 High; dropping their blur filters did not move fog or heat). Find the real cost (likely animated properties that restyle, or many animated nodes), fix to target, and run the 1366 table RAINFX1 skipped. Measure CPU time, best of 3, on a quiet box.
- [ ] PERFLABFLAKE1 (12-18): perflab1's "play-card" step failed once in GitHub run 50092866220 (RELEASE1217G) and passes locally; if it fails again in CI, make the step wait for the hand instead of a fixed time. 2026-12-18 (TESTFIX1218C): uifix3's "4. 1366px: past the 3 s, a repeat while the first crown is on screen draws nothing more (crowns 1 -> 1 -> 1)" failed in CI run 50251646850 (RELEASE1218E) and passes alone here 3 of 3 (72-100 s): a load flake of the same kind; if it fails again in CI, make its repeat wait on the crown, not the clock. 2026-12-18 (TESTDEBT4): fieldperf2's "freezing without the Frigid field still draws the pixel frost" (CI run 50251646850) is the same kind: a frame-timing check that run.js already runs solo, 32/32 alone at RELEASE1218D; here it did not finish inside the 5-minute cap beside other agents' sims, so it was not re-run to the end; if it fails again in CI, wait on the frost canvas's first drawn frame, not the clock. uisweep3's curtain timings ("swaps behind the closed curtain at about 400 ms", Shop to Premium, latest wins) read 1.3-2 s here beside other agents' sims and passed in CI run 50251646850: the same kind; if they fail in CI, wait on the curtain's transitionend, not the clock. sfx1207 #4 (loop seam 0.664 vs 0.595, CI 50273911835) passes alone 3 of 3 (12-18): load flake.
- [ ] FIELDPERF2-LOAD (12-18): tests/fieldperf2 failed once in a batch run with another agent's tests beside it, and passed 32/32 alone right after. If it fails again under load, widen its frame-cost check the way STAGEFLAKE1 does (best of 3 across fresh loads).
- [ ] TUT2-SLOTH (12-18, STORYSAFE1 review): tests/tut2-2026-10-30 fails 77/78 on batch-1023e: "ancient-sloth-titan (Level 1) 2A+H+S 65.1 <= N 64.65" (over its budget band at Level 1). Measure it (card power at its map) and refit or record it as held, as BUDGETSTALE1 did for Fruit-bat Familiar; owner card? check the owner-card list first.
- [ ] BUDGET11 (12-18): the 11 cards budget2 lists outside their band (cinder-stoker, glass-frog, red-panda, salp, sabretooth-fossil, dire-wolf-fossil; trilobite, ammonite, raptor, megalodon, mammoth fossils): for each, owner card? (owner-card list), else measure its card power at its map and refit to the band or hold it with the measure recorded (as BUDGETSTALE1 / TUT2-SLOTH did), so budget2 passes. Card data only.
- [ ] NOTELEAK1 (UIPLAN1, 12-18): a dated designer note ("2026-10-19 retune ...") shows to players in card detail. Find where creator / designer notes reach the card detail view, hide them outside admin mode, and add a check that no note text with a package date reaches a player screen. Fold into UIUX1-K (card detail) if that runs first.
- [ ] SHOTFIGHT1 (UIPLAN1, 12-18): `tools/shot.py --screen fight` no longer opens a fight for a fresh guest (the guest does not own the deck's Otter Centurions; toast "Your deck has 3 Otter Centurion, but you own 0", also on the release canary's fight screen). Give the shot a deck the guest owns, so the canary's fight screen shows a fight again.
- [ ] PAGEDES3-SHOTS recipe (UIPLAN1): the Forge sub-tabs open when the page's map reach is set to 40 (docs/design/uiux1-plan-2026-12-18.md).
- [ ] SHRINK4 (after SHRINK3 12-17: 485 / 500 MB): canonical/cards.json is 51.6 MB because card art sits inside it as base64 PNG (`"art": "data:image/png;base64,..."`). Moving each card's art to art/cards/<id>.png (cards.json keeps the path) would free about 40 MB and shrink every diff of the file; the build would inline or reference them as today's art/ files. Touches the fold tools, the hub and the build: plan first.
- [ ] STAGEFLAKE1 (12-17 release check): tests/story1stage-2026-12-17.js's 12.5 ms thread-CPU caps fail under box load (failed once in the release run with BALROAD14's sims beside it; 50/50 alone). Make the first-open check best-of-3 across fresh page loads (each load is a first open), as the later-open check already is, so CI stays honest without flaking.
- [ ] PERFBEACON1 (PERFTEL1 applied 12-17 08:51): the client beacon. Timings from performance.now() for page load, pack reveal and tab switch, batched, signed in or guest, a random 6-16 character browser id (never the account id), at most 60 rows an hour. The hub Live tab's three "waiting on PERFTEL1-1" cards then show p50 / p95.
- [x] PERFSCAN1 (stage 1 of the three asks below): an automatic slowdown finder: a headless run over every main screen at 4x CPU (long tasks, style and layout time, frame times, memory), plus Lighthouse / PageSpeed on the live site, one ranked report kept per release. -> stage 1 running 12-15 03:55 (perf agent, brief /home/claude/briefs/perfscan1.md). Stage 1 done 12-15 (416f05ea1): `bash tools/pipeline/locked.sh node tools/perf/scan.js` (25 min alone, sharded), report docs/perf/scan-2026-12-15.md.
- [ ] LAG1 (owner 12-05: "the game is very laggy ... Note the lag starts the moment you enter the game"): stage 1 PERFSCAN1 from boot to the first fight; stage 2 the fixes, each measured before / after. -> PERFSCAN1 (12-15, docs/perf/scan-2026-12-15.md, 390 px at 4x CPU): #1 pack opening CPU 7.6 s / TBT 5.9 s (the opener's sound synthesis: createPeriodicWave / createStereoPanner per note; focus() in showPack); #2 one played turn CPU 10.4 s / TBT 2.8 s, 26 long tasks (boardSnapGuard's per-frame tick reads rects with writes between); #7 Home first open TBT 1.2 s (checkGameVersion hashes card data with a JS sha256, mapCanvasGap 270 ms). STAGE 2 (12-15, CHANGELOG LAG1): snap guard reads batched, busy cards skipped, calm board every 3rd frame: resting-board rect time 229 -> 16 ms, played turn rect ms 6.9 -> 5.1 s / CPU 46 -> 40 s on a loaded box (total read time moved to the next reader); pack opener cues pre-baked, focus / innerWidth reads off the hot path, scan window unchanged (cost is the shop's style / paint under it); Home hash via SubtleCrypto (-30 ms of 129). Next: renderBoard / captureBoardCardRects / drawFlipVfx reads, fitTopRowControls, the opener's style recalcs.
- [ ] CODEXLAG1 (owner 12-08: Codex lag): stage 1 PERFSCAN1 on the Codex (style recalc still about 600 ms cold at 4x); stage 2 the fixes, measured before / after. -> PERFSCAN1: Forge TBT 3.1 s (scan calls getClientRects on every tile), Profile 2.7 s, Nest 2.3 s, Deck editor 1.5 s, Shop 1.4 s, Codex skills 0.67 s; shared suspect: the atmosphere particle loop (frame, arena_app.js ~69692) runs on every non-fight screen at Effects High.
- [ ] LOADCUT1 (owner 12-06 21:44 item 10: cut load time and size further): stage 1 tools/audit/run.js with PERFSCAN1 (first load 4.16 MB, 3 s goal missed); stage 2 the cuts (NET2's cached split included), measured before / after. -> PERFSCAN1: first screen 4.6 MB / 91 requests (app.js 1.7 MB, engine 0.8 MB, emoji atlas 0.65 MB); Lighthouse mobile 13 (LCP 9.5 s, TTI 20.9 s, CLS 0.34), about 1.4 MB unused JS; boot TBT 1.8 s.
- [ ] TESTDEBT2: the failing unit tests on GitHub (87 at batch-1214), each fixed or re-pointed with its cause (docs/test-debt-2026-12-11.md), the fresh-profile default deck included. Also (12-15 TESTFIX1215): perf1205 / perf1205c paint counts swing around their limits on GitHub runners (73 vs 60 once, then a pass; local 18-20): rewrite both to count the animation's extra paints over a baseline measured in the same fight (same intent, stable on shared runners). CI after TESTFIX1215: 86 = the 85 known + perf1205. Also (12-15 MOBFIX1 review): ui27 #11 fails on batch-1023e (not MOBFIX1): it expects Nocturnal among the un-gated early skills, and no early-owned card carries Nocturnal now (data drift, as TESTFIX7 saw): re-point it to a card that does; ed / uisweep3 click-timing checks fail under load 6-9 (make their timing relative to a baseline). And (12-15 23:25, CI run 49557919249 on bba53cf06: 85 = 83 known + unit-themes (BALROAD5 changed decks without regenerating: regenerated) + fx1206 (CI only: "a plain ranged blow keeps FX.A's missile ... (3 nodes, 1 missiles, 1 launches)"; 85/85 here: count over a settled board, as fx1207 was fixed). And (12-15 QUICK3 check) df3-2026-10-24 fails 4 checks on batch-1023e as well as batch-1215 (older than this batch): Snow Veil dodge reads 0.00, Sand Veil 0.23 vs 1 in 2, Restless Dead revive Health undefined, Map 2 has 2 challenge skirmishes; check first whether Snow Veil / Sand Veil / Revive are real rule regressions (engine-architect), then the road layout. (12-16 TESTDEBT2: df3, keywords-w3, ui27, ed done; uisweep3 open (the curtain stamps run late under load, not the page draw); CI cheap ten done; left: fx1206 intermittent, cause open (suspect: carry-over from the check before the plain count), skir1 road-deck checks, tools1 #5, node-ids, pvp1, side1; CHANGELOG 12-16.)
- [x] SECREV2: a fresh security review: row policies and RPCs, the CSP, saves and anti-cheat; dependency and secret scanning on the repo; the Supabase advisors (read-only). -> 12-16 branch secrev2 (docs/design/secrev2-2026-12-16.md): live PvP / group dungeon broadcast XSS fixed (netClean, liveKnownDeck); admin e-mails out of tracked files; SQL S1-S4 proposed (SECREV2-1, not applied); owner: leaked-password protection, admin MFA, CSP enforce, history rewrite.
- [ ] TESTNET1 (from SECREV2 12-16): tests and headless pages stop calling the live Supabase project (5,216 refused anonymous sign-ins in 24 h came from local test runs); a test flag that keeps the client offline, plus a check that fails on any request to the project host.
- [x] CSPENF1 (owner 12-17 12:47 "3,4 ok", SECREV2 M1): vercel.json's CSP is enforced (was report-only), policy text unchanged: measured 0 violations across the real flows with it enforced (tests/cspenf1-2026-12-17.js). Branch cspenf1.
- [ ] CSPENF2 (from CSPENF1): drop 'unsafe-inline' from script-src with nonces / hashes written by the build (inline script and on* handlers move out first); narrow img-src from https: to 'self' data: blob: https://*.googleusercontent.com (the Google photo is the only outside image); a report-to endpoint, if one is wanted.
- [ ] SECREV2 follow-ups (docs/design/secrev2-2026-12-16.md, M1-M5): ranked decks checked with Ghosts.validateDeck at match start (tokens, test / hero cards, rarity caps); a market listing holds its card; the ranked 120 s win claim; currency writes server-side (currencies are the owner's call: propose SQL only); Electron build tools' npm audit (build-time only).
- [x] STASH1 (12-16): two agents ran `git stash pop` in their worktrees and applied an old shared stash (pkg-chest2); the four old stashes now live under refs/saved/stash-{pkg-chest2,pkg-fold9,roaddrift1,ui2} (restore: `git stash apply refs/saved/stash-<name>`), so a stray pop finds nothing.
- [x] SYNC3 (12-16, after ENERGYSYNC1 / owner 19:01): 26 paid / built / claimed keys follow the account (Forge tier, Nest built count, deck slots, Prestige, bramble levels, achievements claimed, Level rewards paid, the faction pool and track ...), a merge each that never lowers a value; audit of all 244 keys in docs/design/sync3-log-2026-12-16.md. The Trail waits on SYNC3-3. Branch sync3.
- [ ] SYNC3-1 spendable stock follows the account: Energy Capsules, Forge credit, brambles' spares and credit, field kit items, free and faction packs, and the Kroon / Laurels / Kibble / Food / Beer fields need an earned / spent ledger (or server columns) first; a larger-wins merge would undo every spend (docs/design/sync3-log-2026-12-16.md).
- [ ] SYNC3-2 lists used up in play follow the account: Nest eggs, held packs, errands, pitch-held cards need a list of used ids, then a union (a union alone would hatch an egg or pay an errand twice).
- [ ] SYNC3-3 the Trail follows the account: its month turn (res4TrailState pays the old month's unclaimed tiers at start-up, before the first pull) waits for a signed-in account's first pull; then the Trail joins SYNC3 (its per-field merge is in sync3's history, commit 35b26c765; taken out in review: as is, both devices would pay last month's leftovers). Also the Forge, Nest and Codex screens redraw after a pull that changed what they show.
- [ ] SYNC3-4 (owner's tool, proposed): an admin "Reset all" / "Reset to Map" on a signed-in account does not zero the merged keys (the push takes the cloud's larger values back: Energy steps, Forge tier, Prestige ...). Skipping progressUnionCloud on the reset push is not enough while another device of the account is signed in: its next push merges its larger values back. A reset that sticks needs a reset stamp in the blob that every device's merge honours. Owner's call.
- [ ] SYNC3-5 (owner note) card rewards claimed now sync as a union: a device marks every fight it has cleared as claimed on its first read (the pre-10-22 rule), so a second device's list spreads to the main device and a fight cleared below the card's rank can no longer win that card there (before: only on the second device; in exchange a card can no longer be claimed twice on two devices). Fix if wanted: the first read starts from the account's list after the first pull.
- [ ] XPLAT1: the cross-platform builds updated with a release; the Steam demo is Maps 0-5 and their side maps (DESK2-1 a).

## 🤖 AI, agents and workflow
- [ ] AGENT2, one plan (proposal; it replaces IMPROVE-1, IMPROVE-2, AIPIPE1 and the "explore agent workflows / code" lines). 1) Rules in code, not memory: HOOKS1. 2) Tools that make agents better: AGENTTOOLS1's ast-grep commands (find functions, callers, the tests for a change: 60-85x fewer tokens in the 66k-line arena_app.js) in every agent's rules; next trials: a browser MCP for screenshots and a review pass over each package diff. 3) Survive restarts: the work queue in the repo, briefs private, resume.py, a log-per-package check, check-ins every 2 hours that resume stopped work and never merge, release or write live data (IMPROVE2-1 b; owner 23:14). 4) Bugs as GitHub Issues that an agent triages into packages (AIPIPE1-1 a). 5) The owner's free Gemini, ChatGPT and Grok, 15 minutes a day in his signed-in Chrome: art drafts, a second review of the day's biggest diff, lookups; no keys, nothing bought; OmniRoute not now (AIPIPE1-2 b). 6) Feature NPS phase 1 offline (AIPIPE1-3). 7) The retro turns a correction made twice into a test or a hook. Docs: docs/design/improve1b-agentic-open-source-2026-12-14.md, docs/design/improve2-memory-and-workflow-2026-12-14.md, docs/design/agenttools1-2026-12-14.md, docs/design/aipipe1-2026-12-09.md.
- [ ] AICAP1, AI capability: music, art, voice (proposal; it replaces IMPROVE-7 and the "explore AI music / AI art" lines). Music: themes per map from open-source models (ACE-Step, MusicGen, Stable Audio Open) run off-Claude on a free GPU space in the owner's browser, a prompt per biome, rated by him on a listening page; kept tracks are mastered and ship pre-rendered for menu, camp and maps, with the live CC0 sampler for fights (MUSIC4-1 c); MUSIC7's Maps 0-20 themes are the first set. Art: the art skills per kind and the qa / audit gates stay; PixelLab (if he tops it up, PIXELLAB-1), Gemini and ChatGPT in his Chrome, then tools/art/pixelize.py with a palette per biome; style references per kind; image-to-image upgrade chains for village buildings; the PixelLab MCP if he adds his key in Claude desktop. Voice: none in the game today; if wanted, short creature calls and a tutorial narrator from open-source text-to-speech and sound models, CC0 libraries first, no clone of a real person's voice. First step: the Maps 0-20 music rating page. Docs: docs/design/music4-2026-12-09.md, docs/design/improve1-better-coders-2026-12-14.md, docs/art-audit/audit-2026-12-14.md.

## 📊 Players: statistics and friction
- [ ] TRACK1C: the statistics client: game statistics on without consent, device statistics asked for by each region's rules (TRACK1-2, the owner's split), a batched beacon, the 13 events, plus `screen_open` and `filter_used` (UIUX1-B, to check the flow guesses of the UIUX1 plan), the Data dashboard; offers keep TRACK1-3's guardrails.
- [ ] FRICTION1 (owner 23:12: "measure friction in users. That's the objective, determine what is needed to be measured, then displayed to me, for this to be decided"). Stage 1, what to measure (game statistics, no consent needed): time from first open to the first win; the tutorial step where players leave; two losses in a row and quits after a loss; retries per fight and per map; time in the deck editor and deck changes after a loss; screens left within 3 s; taps per action on the main paths (play a card, open a pack, level a card); waits over 1 s; error toasts and crashes; sessions a day, day-1 and day-7 return. Stage 2, the display: a Friction tab in the hub from TRACK1's daily rollups: a funnel, the top 10 friction points with counts, a trend per release. Stage 3: the owner decides what to fix. Needs APPLY1 (TRACK1-1) and TRACK1C; until real players, the road runs and a persona panel stand in (AIPIPE1-3).

## 🎮 Modes and multiplayer
- [ ] MODES1: quick, group PvE and PvP in stages 0-4, with the PvP ranking design (IMPROVE-8); ranked play is unblocked once the cheat checks are applied (docs/design/modes1-2026-12-06.md).
- [ ] ARENA10: the async 10- and 20-player arena on its rules module (step 1 built).
- [ ] ROGUE1 (later): the roguelite deck-builder mode with its boons; Leaders get their own pool and never rejoin the army (LEADBUFF-1) (docs/design/boons-2026-12-13.md).
- [ ] EXDOCK (follow-up of ROGUE6): an Expedition dock position: at 1366 the dialogue dock sits over the top bar and hides the lit ❤ of tutorial line 5; at 390 it covers the main button until you tap Got it (docs/design/rogue6-log-2026-12-16.md).
- [ ] DECIDE1 → ROGUE2-3: stage 8 ships the Awakenings under the spec's placeholder names (docs/design/rogue2-spec-2026-12-16.md section 4 b), listed for the owner to rename.

## 💰 Economy (owner 23:12: "condense everything into just one item including your proposal")
- [ ] ECONPLAN1, one economy (proposal; it replaces IMPROVE-9 and the parked economy items). Currencies, each shown only where it matters: Maple Leaves (packs, the Forge), Magic Dust (levels), Briar Blossoms (brambles), Gold Leaves (a premium anchor, never needed to buy a pack: ECON1-1 a), Koin (village only, turned into Maple Leaves one way with a daily cap: VILLAGE-1), Energy, Raid Tickets; Lumber, Stone, Metal and Gold stay inside fights. Sources: first clears in full and repeats at half, the two daily dungeons, achievements, the level track, village taxes from the estate (Map 11). Sinks: packs (Super Pack, then Subpacks after Map 45: PACKS4), Forge levels, Reinforce, the collection's augment slots and spirit attunement (BOON1), sockets later (SOCKETS2: dear to open, cheap to fill), village buildings in Koin plus Stone and Metal, last the player's own map with farms and mines. Rules: a free player can buy every pack on the road; cosmetics are earned, never sold; offers keep TRACK1-3; each new feature brings one sink, checked against the "grinding week" (a Common Level 0 to 10 a week) before it ships. First step: a flow table per day at Maps 5, 15 and 30. Docs: docs/design/econ1-2026-11-22.md, docs/balance/econ1-2026-10-30.md, docs/design/packs4-2026-12-06.md, docs/design/steps7-8-2026-12-13.md, docs/design/boons-2026-12-13.md, docs/design/track1-2026-12-09.md.
- [ ] DECIDE1 → PUZZLE1-3: JUNIOR1: the 42 puzzle cards and 17 junior-achievement cards get their sources (`source.kind` puzzle / achievement) and the 21 junior achievements are built; the 53 wait on the owner's skill call.
- [ ] DECIDE1 → PUZZLE1-4: FACTION3: a faction draw that finds no copy is counted ("🚩 n waiting") and paid from the next faction cards, on Map 41 at the latest; the player line in 12 packs.

## 🧪 Closed playtest and beta
Nothing open yet (roadmap: closed playtest, user-testing forums, open beta).

## 📣 Marketing and launch
- [ ] MKT1: drafts per release and per calendar post: X posts and threads, an email newsletter, forum posts, disclosed developer replies; posting needs the owner's OK each time; a newsletter sign-up is a Supabase table (his "apply it"). 3D clips wait for this step (3D1-1 d).

## History: the owner's messages and finished items, newest first

## 12-14 23:30 Owner: release when done
Verbatim (23:30): "Release when done, esp after the map card changes"
- [x] Recorded as RELEASE1214 (open list, Now): the batch-1214 release is approved; it goes out once BALROAD3 (the map card lists and the road re-tune) is done, with BALDEC1 if ready.
- [x] APPLY1 note: its CHEAT2 proposal had a bug ("strict" used as a plpgsql variable name), renamed v_strict (commit 023767431); the database steps wait for the owner's in-app confirmations.

## 12-14 23:12-23:14 Owner: TRIAGE1 (decide every decision, condense and clear the Actions list)
The owner's two messages are kept word for word below, in "the open list as it stood before the triage" (the 📌 section, its first two lines).
- [x] TRIAGE1 (12-14): all 70 open decisions closed in docs/decisions.json: 62 decided by Claude under the owner's 23:12 rule ("Think about each action before choosing your default, then choose the default you arrive at"), 8 recorded as his own answers (TRACK1-1 and CHEAT2-1 "Apply it"; IMPROVE1B-1 and GUIDE1-1 "Claude hooks OK"; TRACK1-2 his statistics split; ARMOURER2-1 Guard / Armourer / Weaponsmith; FRAG1-1 "Bench Vulnerable, leave Fragile"; IMPROVE1-1 no courses, 23:14). New records: SKSPREAD2-1 (his skirmish rule), SUBFAC1-1, NATURE1-1, CODEXDISC1-1, IMPORT1-1, CARDNEW2-1 (Claude's), and two left open because only he can answer: IMPROVE1-2 (where "4 horsemen of Claude" comes from) and PIXELLAB-1 (a PixelLab top-up is a purchase). Art and UI decisions carry `images` lists (HUBDEC2 shows them in the card). The open list went from 177 unchecked lines to 48 items, each with a package id; the build order is /home/claude/briefs/triage1-queue.md.
- [x] Graphic choices made (owner 23:12: "Graphic related ones - remove from action items. Merely make the choice. Then Ill look at our VFX library to see if we have alternates, otherwise ill ask to generate a new one."), one line each:
  - Scene art (ART32 pilot): the direction is kept: floors top-down and wide, backgrounds at eye level, map art near-isometric, a palette per biome (the house 48-colour palette muddies meadow greens), no card slots in any picture; floors first (ARTRUN1).
  - Wide battlefields (ART30, 41 eye-level pictures): not floors (BF2 stays held); candidates for backgrounds in ARTRUN1.
  - Board frames: only the Morel Hollow frame on (ART26-1 a); the 30 unused frames and the 5 stray map pictures stay as references (ARTAUDIT1-2 a).
  - Battle floors (ART21, ART24) and Frostfen / Deep Jungle backgrounds (ART19): replaced by ARTRUN1's floors and backgrounds for today's maps.
  - New species and re-arts (ART16), content14 / content15 art (ART13): covered by the portrait runs (ART27b, ART29) and the audit's list (ARTFIX1).
  - Lumber Rush's field art: a wide landscape like the other fields (ARTFIX1).
  - Village (VILLAGE4): levels 2-3 redrawn as upgrades of level 1 (image to image), building pixels matched to the landscape's grain, when the village becomes a screen (VILLAGE5).
  - Living card art and skins (ART17, ART18, ART18b): one Golden Eagle trial when SKINS1 starts, not before.
  - 3D (3D1-1 d): not now. VFX: no pick waits; the owner browses the hub's VFX tab for alternates.
  - Profile card art: a CPU rival's card shows a portrait crop of the map background (PROFILE-3 a).
- [x] Architecture and tech notes moved to docs/architecture/notes.md (owner 23:12: "Architecture, tech etc - put as docs."): the diagrams and the no-gateway note (IMPROVE-4), memory and workflow (IMPROVE-2), the code-health packages OBS1 / LOAD2 / MAINT1 / FOLD (CODEAI1), load and speed facts, hosting (NET1, NET2, DEC19 builds), database notes (SECDB1 left-overs, APPLY1), test and CI commands, builds, security.
- [x] Design notes parked in docs/design/parked-ideas-2026-12-14.md (not open items): COMBO2, future cards, attack again, items, hyraxes, Warning Colours carriers (NEWCARDS2), the later side-map and faction-card passes, the standing card checks (MAGIC0, REAL1).
- [x] Proposals condensed to one item each: economy (ECONPLAN1), AI / agents / workflow (AGENT2), AI capability: music, art, voice (AICAP1); optimisation one staged item per owner ask (PERFSCAN1, then LAG1, CODEXLAG1, LOADCUT1); friction one item (FRICTION1).

## 12-14 TRIAGE1: the open list as it stood before the triage (moved word for word; every line ticked: decided, done, or folded into an item of the new list)
### 📌 Owner asks 12-14 15:09: suggestions on how to improve
- [ ] Owner 12-15 08:49 (phone, verbatim except his account name): "Mobile experience: 1. You put some cards that i didnt have enough of. Eg ember jackal. I used get all to get it 2. The conquest map does not remember where i left off. If i click a certain map's skirmish, it should define that as my last position 3. Music cut offs when i go out of the safari page - takes a refresh to reset. 4. Cannot close the settings menu 5. When i refresh in, even tho im admin, i lose the admin controls 6. When you return to the game after looking at another tab, the game is stuck. For example, the context pip animations where a pip is hidden keeps replaying. Pressing pass doesnt do anything 7. Oh in (6) the game actually was permanently stuck after refreshing. It's the same issue where ive pitched and played but the game doesnt move on. Pressing pass does nothing 8. Maybe we should keep track of [my account]'s last game all the time, for debug reasons" -> MOBFIX1 running 09:00 (items 2-8: freeze first, settings, admin on reload, music resume, conquest last position, admin debug journal to the feedback table as 'debug-game' rows); item 1 = SYNC2 next (copies live per device and a pull never adds missing ones; his account row has 2 Ember Jackals).
- [ ] Owner 12-15 08:53 (verbatim except his account name): "1. Baby animals - some don't have art 2. Music doesnt automatically start playing on refresh 3. Help me optimise [my] deck by picking the best bramble - include all brambles a player wouldve unlocked from map0-20" -> 1 added to BGROLL1 (all 21 Baby cards have art data; the gap is in a view: find and fill with art we have); 2 added to MOBFIX1 (browsers allow sound only after the first tap: start on any first tap); 3 = BRPICK1 running (every bramble from Maps 0-20 on each of the 10 decks; the deck change needs his "apply it").
- [x] BGROLL1 (12-15 09:10, e82e7a711, batch-1023e): eye-level backgrounds around the board on 41 maps (veil graded from each picture), pilot top-down floors and near-isometric map art for Maps 1 / 4 / 7, the 6 ART31 fields, pictures for every Nest egg and baby and the results baby card (the gap behind "Baby animals - some don't have art": the Nest showed emoji). All tentative (docs/art/bgroll1/README.md). Choices made (owner: graphic calls are Claude's): keep all three pilots; woodland baby = Fox Kit. Tests: smoke 7 (cached), related 11 after uifx1's path fix, new babyart 8/8. Ships with the next release.
- [ ] Owner 12-15 09:37 (iPhone, with a fight screenshot, verbatim): "The leader on our side's rainbow aura overlaps over the adjacent cards'. It should go under like the opposing's." and "Scrolling to the left or up in the conquest map or in gameplay too easily refreshes or goes to previous page (in iphone)." -> MOBFIX1 items 9 and 10.
- [x] BRPICK1 (12-15 09:58): best bramble per deck measured (223,600 games; Hidden Nest for Open Skies / Artillery / Otter Legion, The Logjam for Cave Crawlers / Rainforest Canopy / Venom, Trojan Horse for Frost Line / Fang and Claw / Deep Ocean / Ember and Ash; +5 to +15 points over the plain Bramble). SQL supabase/proposed/brpick1-2026-12-15.sql APPLIED 12-15 15:03 after the owner's "Apply it." (10 rows, verified). Flags for BRAMBLE20: the plain Bramble ranks 14th-29th of 45, Farmstead last on every deck (45-61%); Banner Knoll, Whetstone Rise and Mossbed Hollow have no unlock rule (open from the start): check they are meant to be.
- [ ] Owner 12-16 00:15-00:22 (verbatim): "set a schedule to keep continuing and expanding the game if nothing else. But my understanding is there is still a huge tasklist. I hope that you are able to achieve a good result through making your own decisions for those items. Balancing is done right? So I should be able to see the updated cards etc and edit them if i so wish? Ill do the card pass again if so." / "you can do 30 minutes check in until this morning (as we will be resetting tokens at 5am)" / "Reduce the size of the game to 500MB. Check for any possible locations of lag, not by visually testing, but by scanning the code. In terms of the hard questions like pstack or improving music and visuals - by yourslef, determine the required packages, and download, try, and measure, and execute" / "I told you to change this as well. Remove the skirmish plot. And also, put the map number somewhere there, visibly. On both the side nav bar in the conquest map (press down and up to go prev/next map) and this world map view, map 0-20 should somehow be distinct from 21-40. Could you lengthen the path from 20 - 21, and show a wandering line from 20, before it hits 21?" -> CLAUDE.md "Keep going on your own"; 30-minute check-ins until 05:00; SHRINK2 (tracked < 500 MB), LAGSCAN1 (static lag scanner, then LAG3 fixes), WORLDMAP1 (CONQ1 part 1: no plot, map numbers, 0-20 vs 21-40, a wandering 20 -> 21 path) running 00:25; AICAP2 (music / visuals / agent tooling: pick open-source packages, try, measure, adopt) next; the owner's card pass: fold his card_overrides edits when he says he's done.
- [x] PHIL1 (owner 12-16 23:47 items 2-6): his design rules in docs/project-state.md "Design philosophy" (27, decisions PHIL1-1..3), checks `node tools/philosophy/check.js` (test philosophy1), the Maps 21-40 one-hour cycle in docs/workflows/balance.md; Thistle Baron: mostly the optimiser: a 5-leader shortlist, best leader per focus, no variety rule, on a top-2 leader (2nd of 31 on the screen).
- [ ] Owner 12-16 23:07 (verbatim): "ok, put more effort into 21-40 being even. These will be new to us - assignment of new cards and skills etc. rebalancing each, then balancing the skirmishes and applying my philoaophy such as not introducing all the premier skills in one. Currently, our Map0-40 premier skill layout leaves abit to be desired in that, some maps have no premier skills. if possible, help me equilibrate it out, so everyone at leasts has 1. You can also suggest max of 3 new skills or existing skills to put into 0-40. Check back every hour till 8AM tmr" -> PREMIER2 (layout: every map >= 1 premiere, none overloaded, <= 3 skill suggestions), then SKALIGN2 (21-40 cards to the layout), a 21-40 card-number pass, BALROAD11 (decks); hourly check-ins 00:10-07:10 + 08:00 summary (send_later).
- [ ] Owner 12-16 23:04 (verbatim): "ah regarding the 'bigger items' like music - add sound effects, visual effects and 3d inside. Add story telling to it too. Like having characters talk, blown up on screen. Usually just the card art without background, but there can be dedicated art too" -> BIG ITEMS (Content & polish step): music, sound effects, visual effects, 3D, storytelling (characters talk, shown large on screen: the card art cut out of its background, or dedicated art). Plan: a STORY1 design pass (who speaks where, the big-portrait screen, 10 options) and an AV1 plan (SFX / VFX / 3D) after tonight's packages.
- [ ] Owner 12-16 23:02 (verbatim): "are there card arts there are missing? if so please resolve too" -> art audit (tools/art/audit.py, data checks): 5 cards with no art (barking-gecko-elder, firehawk, owl-scholar, raccoon-burglar, tithe-taker; all `unattainable` / awaiting a source, not in play), 16 cards whose source PNG in art/cards is missing (the game draws them from cards.json), art/scenes/canopy-floor.png missing (SCENE_OF_MAP names it). Generation needs PixelLab (limit) or his Chrome (NightCafe).
- [ ] Owner 12-16 23:03 (verbatim): "how ready are we for me to test. why isn't the balance done. can we finish by 12am" -> Maps 21-40 baseline 14 / 19 / 88 beyond 20 of 139 (run 49825706497): never tuned (BAL17-2 was 0-20 only); BALROAD11 tunes them overnight; BALROAD10 holds 0-20.
- [ ] Owner 12-16 22:59 (verbatim): "1, 7, 8, 10 or 1b HOME v2 looks the best. 1 in 2b Conquest Map looks the best. But maybe when the boss is unlocked, the player can scroll down to show the boss in the centre like 8, otherwise, when unlocked, it shows up, menacingly at the top. (But this mapping area has a background AND fades off to not block the UI controls at the top) Existing battle board is good but, hand can be shown like 2. Deck editor and List of Decks - two separate pages. Deck editor should contain a "suggest swap" button as well. Could you do more suggestions for these pages and also the battleboard. For all please do PC and mobile layouts. iPad layout you can decide - no need for me to intercept - not the priority. But definitely check iPad size layout as well" -> UIPICK1-1..4 (DONE, his picks); PAGEDES2 (pages 19-24, mobile + PC, iPad checked); PAGEDES1 adds PC rows.
- [ ] Owner 12-16 22:52 (verbatim): "Carnage icon (and similar), Its context pip says <Meat>-N at the start. But this N drops to 0 slowly overtime as creatures die. When it hits 0, the meat glows like how tide glows. Other cards that activate under certain conditions follow the same philosophy" -> COUNTPIP1 (threshold skills show −N on their pip and glow at 0 like Tide; condition skills dim off / glow on).
- [ ] Owner 12-16 22:50 (verbatim): "Just to check on your balance road - this is for Map0-40 completely right!" -> the road was Maps 0-20 only (BAL17-2, 11-06); BALROAD10 adds a Maps 21-40 baseline measure; tuning 21-40 = BALROAD11 once he confirms the scope (then CLAUDE.md's "Tune and report Maps 0-20 only" line changes, his yes).
- [ ] Owner 12-16 22:47 (verbatim): "In bramblewood page designs, you didn't make 10 designs per page. Please do that, with references. Include the tutorial and roguelite tutorial screens. Then propose roguelite "event", "scrawling map", "activities" screen. Activities are like the next stage not being a fight but giving the player the ability to enhance a card with flying. Or duplicate a card etc. Or give potions." -> PAGEDES1 (5 new canvas pages x 10 with references; a Reference line on the 13 v2 pages' 130 directions).
- [ ] Owner 12-16 22:39 (verbatim): "In the meantime, can we design puzzles (maybe 5 different kinds) and we'll think about how to divvy them throughout the kingdom? We shall design or use unassigned cards as some of the reward pool for these puzzles AND achievements. (For all puzzles and junior achievements, they will count under World 1, 0-40). As in World 1 contains Pack 1-5 (and the overarching World 1 Pack), Skirmish cards, Mystery Pack 1 (or A), Faction cards earned 0-40 and starter cards. The 2nd faction pool only unlocks at Map 41 onwards. If somehow the player fully unlocks the pool, the rewards stack up first, until they unlock it at 41. One puzzle could be a 2D puzzle on screen. Another puzzle could be a technical challenge - giving the player a set deck to win a opponent given a certain field configuration. One puzzle could be clicking on things hidden in the map's image." -> PUZZLE1 (design + mocks + decisions for his review).
- [ ] Owner 12-16 22:36: Mac low on disk (9.1 GB free) "Please manage this for me." -> Downloads measured (1.1 GB, CrossOver.app 999 MB); read-only access to ~/Library etc. was blocked by auto mode; asked him. 12-17 08:22: CrossOver stays ("I use Crossover to play PC games on Mac"); it is the only copy (none in /Applications), so Downloads has little else to free (about 100 MB of art PNGs and spreadsheets). The rest needs his own look (System Settings > General > Storage).
- [ ] Owner 12-16 19:01 (verbatim): "Is my [account] on PC and mobile different? My max energy is 20 instead of 35" -> ENERGYSYNC1: the Nest / Forge / Tavern Energy steps never synced (0 of 5 account saves held them); fix on branch energysync1, ships after 20:00.
- [ ] Owner 12-16 19:02 (verbatim): "You can release at 8+ PM, btw." -> no release before 20:00 SGT today (RELEASE1216I went out ~18:55, before this message).
- [x] RELEASE1216L (12-16 ~21:50, main 2fe3a545d, Vercel production deploy success, canary PASS 6 screens, 0 new errors): ROGUE6 (the Expedition's tutorial: seven one-tap lines by the Wandering Traveller, 29 s at medium speed, Skip on every step, once per player and synced; tips on the hand-off and End screen; How it works replays). Smoke 4 passed / 3 cached; package tests 8 passed + audit1 27 checks after the +4.1 kB budget note. Full suite: run started on main after the push.
- [x] RELEASE1217A (12-17 ~07:15, main 6ade7ad42, Vercel production deploy success, canary PASS 6 screens, 0 new errors; GitHub full suite run 49928859275): the night batch: PHIL1 (the owner's design philosophy as checks), PREMIER2 + SKALIGN2 (every Map 0-40 premieres a skill but the Grotto, held; Maps 21-40 lists varied), BALROAD10 (Maps 0-20 128/126 of 142 in band on fresh seeds) + BALROAD11 (Maps 21-40 14 -> 35 in band, reference decks rebuilt), COUNTPIP1 (condition skills count down on their pip), GUARDZ1 + GUARDZ2 (Guardian plates behind every card, raids too), A11Y2 (contrast and tap targets), AV1-CINE (11 cinematic effects in real fights, omen a round ahead), DECIDE1 (14 decisions decided), BIGITEMS1 (story / sound / 3D plan), the Map 38 Scree Goat fix, size: app budget +8.6 kB, repo 504 -> 497 MB.
- [x] RELEASE1223B (12-23 20:00, owner 16:51 "release work done so far at 8pm"; main 16d247e23, Vercel production deploy success; canary, CI and the Maps 0-49 road measure started after the push): DECK2 (deck tiles with the Bramble, swipe Share / Delete, Add cards, Stats, Suggest swap), DOPA1 (rank up, achievement unlocked, item found, one moment at a time), CODEX2 (skills list + Skill details, brambles grid, one map at a time, Hall of Fame), BATTLE2 (fight Settings, centred hand and leader that rise / retreat, field effects under cards, zoom stops at 9; hand pose once a frame), NAV5 (no top bar, central main menu, one nav bar on every second-level page), CARDSTAT2 (Armor as shields, green higher / red lower everywhere), TESTFIX1223 (44 px tap targets on the smaller bars, 11 tests), FIXB-UI1 (no :has() on board cells, 560/900 breakpoints, layout B phone bar), PRICESTEP1 + SKMEASURE1 (price tool; Daunt, Daunt (lasting), Kin Rally, Water Bolt, Ambush, On Attacked +1 Health, On Death draw repriced), ROAD4160-C/D (Maps 41-49: 24/27/26 -> 56/59/6 on 7300, 27/28/28 -> 53/56/7 on 9100), LORE0100 docs. Hub updated (6 files).
- [x] RELEASE1223A (12-23 ~11:00, main 3c72180ec, Vercel production deploy success, canary PASS 6 screens, 0 new errors; pictures moved 3.5-19.8% from the smaller top and bottom bars, viewed): ROAD4160-B (21 Maps 41-49 CPU deck swaps; Maps 41-49 in band 17 -> 24 (7300), 19 -> 27 (9100); Maps 0-40 rows identical), LVLCAP1 (22 level tables re-fit, Level 1 unchanged, 41 cards kept over at Levels 2-10 in lvl10's list), CARD2 (card detail: tap flips slowly, no Spin / Flip; Codex level toggle to your highest; your copy's exact stats; an opponent's unit opens its own card; no dated notes for players; plain-text traits), ACHV2 (Achievements grid with descriptions, tiers, rewards, filters; bottom tab bar 56 -> 50 px, top strip 44 -> 40 px; play pages no longer under the left rail), ROGUE2 (roguelite v0.2: 111 artefacts in five tiers, Laboratory / Forge / Altar / Campfire / Temple / Shop activities, foe retune to 66% / 26%; ROGUE7-1, ROGUE7-2), MENUFRAME-1 (open). Full suite: GitHub tests.yml on main; live road measure Maps 0-49 r1223a-7300 / r1223a-9100.
- [x] RELEASE1219H (12-19 ~14:15, main 6782afd0e, Vercel production deploy success, canary PASS 6 screens, 0 new errors; codex 11.9% = the timed sign-in banner): UIUX1-D3 (the world map on PC drew no path and stood its stops in one column: the atlas now keeps its width, so the winding path and the Map 20-21 gap show; the trail starts under the map-name pill; the post-win XP bar no longer covers the pill at 390), SWEEP1219 (every mode at 390 / 1366: 0 console errors, 0 stuck states over 3 sweep runs; engine fuzzer 200,000 games on two seeds with 0 violations and exact replays; pairwise boards 152,801 x2 with 0 failures; the sweep follows the new battle screen; SMART A1 / A3-A6 at target; two layout bugs filed: PLAYRAIL1, BATTLE390 -> UIFIX1219).
- [x] RELEASE1219G (12-19 ~13:40, main ee39a4ef4, Vercel production deploy success, canary PASS 6 screens, 0 new errors, pictures 0%): UIUX1-E2 (both castles in the battle rails from 900 px, layouts A and C: your castle below your chips, the enemy's above the tools, Health tag at chip size, rails hug the board on wide screens; the duplicate Health chips gone; board cards ~145 px at 1366x860; castle hits land on the rail castle; the played-turn dim no longer moves your castle), REWARDS4160 (Maps 41-56: first-clear rewards on Maps 48 and 53, Crown Pretender on 26-1; exclusives Common Eider 17-2, Badger Berserker 17-A-3, Sulfur Vent Crab 22-5, Buzzed Chipmunk 26-5, Static Fennec 30-5, Salp 10-A-2; 17-A-1's pack card Arctic Cod; REWARDS4160-1; TESTDEBT4-B30). content10's 18 failures are the batch's own (identical before and after).
- [x] RELEASE1219F (12-19 ~12:45, main 1aa4f1f65, Vercel production deploy success, canary PASS 6 screens, 0 new errors, pictures 0%): REPRICE1219 (the 118 moves were price.js drift from the October base; six measured prices applied: Prepare 2 -> 0.48, Tiny 4.17 -> 2.59, Fortify 9.06 -> 11.19, Hype 2.25 -> 3.01, Sturdy 2.81 -> 3.41, Thorns 2.7^0.838 -> 2.78^0.879; refit Shieldbearer Hound 4/14, Great Gate 0/15, Crimson Wing Drumcaller 2/8; deck swaps 19-5 and 20-1 (one premiere); road unchanged or better on 3 seeds; REPRICE1219-1..3; PRICESTEP1 filed). Card matrix golden updated. Full suite: GitHub tests.yml on main; live road measure Maps 0-40 r1219f-7300 / r1219f-9100.
- [x] RELEASE1219E (12-19 ~12:20, main 3eaa043ab, Vercel production deploy success, canary PASS 6 screens, 0 new errors; codex 11.9% = the timed sign-in banner): UIUX1-D2 (conquest map like board 1 with board 7's fog: a winding trail, gold current stops, dim locked stops, fog over what is ahead that lifts one stop after a real win; the map-name pill centred with the map list; the docked sheet "Fight N of M" with one enemy card, flavour line, gold Fight; mini icon rail in conquest; no Map 20-21 separator, a 2x gap on a windier path; owner 12-19 02:42), TESTFIX1219 (6 stale test pins re-pointed, pale-desert re-measured, lagscan baseline 1066). Follow-up UIUX1-D3 (the pill over the top stop on PC).
- [x] RELEASE1219D (12-19 ~09:45, main 1288a90ae, Vercel production deploy success, canary PASS 6 screens, 0 new errors, pictures 0-0.2%): UIUX1-E (battle screen like the owner's pick: board cards as large as 7 a side allows, zoom out past 7 with outer columns up to ~10% cut; fanned hand with gold cost pips; left rail your Health / Lumber, right rail enemy Health, speed, log, settings, Quit, more; Pass 240x64 bottom right clear of the hand; speed one column, at most 3 arrows, gates 0.5x Map 1, 2x Map 5 clear, 3x Map 20, 4x Map 40, 5x Map 100 drops 4x, 6x Map 200 cycle 0.5/1/1.5/3/6; the ⋯ menu a two-column grid; board centred, camera still rests on the units). lagscan1 fails the same on batch-1023e before this (14 findings outside the baseline; TESTFIX1219).
- [x] RELEASE1219C (12-19 ~08:35, main 18d0e63b0, Vercel production deploy success, canary PASS 6 screens, 0 new errors; deck 10.5% / shop 10.9% = the timed sign-in banner): PIPS5 (lit skill symbols in one gold pill, counts under the glyph at half size, Swarm greyed only with no other ally of its kind, Skirmish Leader as a 🚩 pip and a line in the hover skills list; glow 3px to stay inside the card), FIELDFIX1 (a field of its own on every Maps 0-40 map, no field naming a skill before its premiere, Tunnel Wind on Painted Canyon, 12 stand-ins until TILES1, Salamander Pyromancer off Map 39's list; joint measure with BALWALL1: 21-2 and 26-6 re-fielded; FIELDFIX1-1), DEATH0 (a unit at 0 Health dies as the next event; coin-first ticks; per-unit death checks in field loops; Sap / Frostbite no longer save a fallen unit; DEATH0-1), POWDER2 (Powders hit the 3 enemies in front, one puff for all three; Sleeping / Poison / Paralysis repriced from measures; Fungus Gnat 1/1, Clouded Yellow / Garden Tiger Moth 1/1 at Wait 0 over budget from the road; 2 Map 8 deck swaps; POWDER2-1..3). Card matrix golden updated (167 diffs). Full suite: GitHub run 50419354716; live road measure Maps 0-40 runs 50419021014 / 50419022074.
- [x] RELEASE1219B (12-19 ~05:35, main f5a802ae0, Vercel production deploy success, canary PASS 6 screens, 0 new errors; codex 11.7% = the timed sign-in banner): CHEST3 (dungeon chests by size: Wooden 1x3, Iron-Bound 2x3, Gilded 3x4, Bramble 4x4, one size up for a boss / cleared group run / Legendary-tier item; chest lands, opens, loot flips into the grid; skip by tap / Enter / Space / Esc; fits landscape phones; rewards unchanged; CHEST3-1), BALWALL1 (18 CPU deck swaps on Maps 21-40; measured Maps 21-40 in band 115->125 / 110->120 / 106->113 on seeds 7300 / 9100 / 191919, beyond 20 down to 3 on each; Maps 0-20 unchanged; BALWALL1-1..3). Full suite: GitHub run 50391972721; live road measure Maps 0-40 runs 50391999850 / 50392003434. CI after 1219A (run 50355263599) newly failed vs 1218H: pale-desert, sfx3, skspread2, trench, uifix3, uxc (TESTFIX1219).
- [x] RELEASE1219A (12-19 ~02:10, main e50e6c011, Vercel production deploy success, canary PASS 6 screens, 0 new errors, pictures 0-1.2%): CARDFIX-B (level tables fixed and five filled; 6 of 7 out-of-band cards re-fitted, Cave Pseudoscorpion held at 3/9 over N, measured, CARDFIXB-2; 12 three-skill cards trimmed, 4 named exceptions incl. the owner's Giant Water Bug set; the Adder Ambusher keeps the owner's Poison 3, 4 at Level 7). Card matrix golden updated. Full suite: GitHub run 50355263599.
- [x] RELEASE1218H (12-19 ~01:20, main 584d44652, Vercel production deploy success, canary PASS 6 screens, 0 new errors; home 7.9% = the timed sign-in banner): FIELDKINDS2 (the owner's pick A: 22 field kinds on 183 Maps 1-40 fights, an Environment card per kind with a one-line rule, log lines, 56 texts in 12 packs; one-sided kinds only on CPU fights of Maps 23-40; measured Maps 21-40 112 / 116 / 105 in band of 139 on three seeds, was 66), ROAD4160-APPLY (the series line for Maps 41-60 and 32 Maps 41-49 deck / Shield fixes), CARDS4160 (12 Maps 46-49 cards lifted or fitted; Maps 41-49 about 18 in band of 72), the Expedition bog starter swap (Muskrat for the cut Caiman Hatchling), app budget +15.5 kB. Card matrix golden updated (CARDS4160). Full suite: GitHub run 50346277309; road measure Maps 0-49 runs 50346284293 / 50346290325. Live measure (runs 50346284293 / 50346290325): Maps 0-20 134/139/0 and 131/140/0, Maps 21-40 116/119/10 and 110/113/11.
- [x] RELEASE1218G (12-18 ~23:20, main 47c6ca68f, Vercel production deploy success, canary PASS 6 screens, 0 new errors; home / deck / shop 2-10% = the timed sign-in banner): UIUX1-D (the map: leader portraits on stops, ticks, the fight sheet shared with Home, the locked boss in mist with red eyes at the top, the unlocked boss lit and centred, the reveal once per map after story beats; a restored selection opens the sheet and never starts a fight), TESTFIX1218D (perflab / uifx1 / u4 re-points, the Codex seen-skill cache reset), TESTDEBT4 (36 stale tests re-pointed, 41 bugs triaged into items), FIXB-TOOLS (Admin PRO marks read .json.gz, hub search index 2.2 MB, 4 unused texts, PvP deck 19, Effects Lab ids), FIXB-DATA (251 pack tiers re-derived, Ember Revenant obtainable, Cottontail out of Pack 1, Caiman Hatchling cut restored), FIELDKINDS2-M / ROAD4160 / REF4160 proposals (docs and tools). Full suite: GitHub run 50320098298.
- [x] RELEASE1218F (12-18 ~19:00, main dcabde4e5, Vercel production deploy success, canary PASS 6 screens, 0 new errors; home 56.8% = the new Home, codex / deck / shop 11% = the timed sign-in banner): UIUX1-C (Home: road ribbon over the map, the next fight sheet with its three enemy cards (face-down "?" when hidden), reward and one Fight, live chips for raid / egg / claims, a tray of painted places with long-press names; the list of 7 in More in every layout; a paused fight keeps Continue; worded controls on the first phone screen 19 -> 6), TESTFIX1218C (the 8 new CI failures: app budget +11.8 kB, Root Gate 0-B-3 pays the Carrion-fly Swarm, Canopy share 0.19, test re-points), REF4160 (the Maps 41-60 series reference and line 80->75 / 55->50 / 45->40 / 35->30, proposals only). Full suite: GitHub run 50273911835. CI (run 50273911835): 75 failing; the 8 TESTFIX1218C ones fixed; 5 new (perflab1, uifx1 #3, u4 TX key, perfcodex2, sfx1207 loop seam), mostly the new Home: TESTFIX1218D.
- [x] RELEASE1218E (12-18 ~15:50, main 52406a3ae, Vercel production deploy success, canary PASS 6 screens, 0 new errors; codex 15.4% = the new filter bar, home 8.4% = the timed sign-in banner): UIUX1-B (Codex cards: the rarity ladder row with owned / total, search / sort / filters (badge) / more icons, every other filter in one sheet, section tabs as icons), MAPS4060-DATA1 (Maps 41-49 lists, premieres and all 72 decks; Dung Beetle 2/4 at Eyrie Heights, 7-2 still in band 78.8), BUDGET11 (Red Panda 3/9, Cinder Stoker 1/7; budget2 green, under-only exemptions), EVAL2 (the Fave lens, a second reading only), FIELDKINDS1 (two field kinds as engine data, on no map yet; catalogue for the owner), SERIES1-1 (the owner's series method for Map 41+, docs). Card matrix golden updated (127 diffs, all three changed cards). Full suite: GitHub run 50251646850. CI (run 50251646850): 78 failing; fixed budget2, mk; 8 new (audit1 / audit2 app size, content4 / gd2 / keywords-14e / tut2 from the Maps 41-49 lists, ui30 #16 from the Codex sheet, uifix3 crowns): TESTFIX1218C.
- [x] RELEASE1218D (12-18 ~13:30, main 612bb71a9, Vercel production deploy success, canary PASS 6 screens, 0 new errors, 0.5% picture change): TESTFIX1218B (fights get the full board width back in layout A: no 92 px rail gutter; the energy pill is a 44 px tap target on phones and touch screens; tests moved to layout A), BALLIST1 (Storm Reef, Map 25: the Leopard Seal and the Narwhal first met there, Pack 4; six decks use them; Map 25 about 12 points harder; the Snowy Owl on The Watchtowers list; Copper Quarry Pickaxe Row Marmots), unit-themes.json regenerated. No card numbers changed (card matrix not re-run). Full suite: GitHub run 50232213580. CI after it (run 50232213580): 72 failing (was 84 on the batch before): 14 fixed (guardz1, mx, nav2, nv, ux1207, perflab1, uifix3, mobile-nav, ui2, unit-themes, rel3, relprep1, lab1, keywords w3); 2 new, both pass alone here (mk 38/38, fieldperf2 32/32): load flakes, see PERFLABFLAKE1.
- [x] RELEASE1218C (12-18 ~09:40, main 035000f1b, Vercel production deploy success, canary PASS 6 screens, 0 new errors; every screen 14-46% changed = the new shell): UIUX1-A, the owner's UI picks begin: layout A (Rail + Sheet) is the default (B and C stay in Settings); phone bar Home, Map, Camp, Shop, More (More sheet: Codex, Arena, Dungeons, Profile, Settings); a rail from 768 px; one bwSheet that closes on Esc / scrim / Back / tab change / match start and never sticks after a reload; Camp's tabs as icons with the active one labelled; toasts and the dock above the bar. Full suite: GitHub run 50200415467.
- [x] RELEASE1218B (12-18 ~08:40, main e76bf70c7, Vercel production deploy success, canary PASS 6 screens, 0 new errors, 0.0% picture change): SHRINK4 (card art out of cards.json: 51.6 -> 2.6 MB, tracked repo 494 -> 445 MB, build byte-identical), TUT2-SLOTH (Ancient Sloth Titan Level 1 Health 32 -> 31; tut2 79/79), TESTFIX1218 (the six new CI failures: a leader's crown could draw twice on a slow device, fixed; en5 / tut2 / budget2 read the same recorded lifts; perf3 and fieldperf2 run alone). Full suite: GitHub run 50193216100.
- [x] RELEASE1218A (12-18 ~06:50, main 5f5aa48e9, Vercel production deploy success, canary PASS 6 screens, 0 new errors; codex 11.4% = the timed sign-in banner): FIELDPERF2 (snow and heat haze about a third of their cost, every field under 3 ms a frame at 4x; reduced motion and storms kept), STORYSAFE1 (story stage and dock close on every fight start incl. resume, PvP, raids, Expedition, dungeons; visible-time watchdog; seen flags at beat end with a true-wins sync merge for seen / s1l / boss / tw keys; training-wheels beat replays once if cut; STORYHOLD1, STAGEFLAKE1), BALROAD16 (decks 31-6, 35-3; 12 lifts on cards first met on Maps 26, 27, 35, 36 within +15% at every level; refit.roadLifts apart from ownerCards; Maps 21-40 fresh 55/62/51 -> 60/64/50, Maps 0-20 unchanged), UIUX1-G logic (Suggest-swap module, not yet called), MUSIC8 (tools only), UIPLAN1 and MAPS4060 (docs). Full suite: GitHub run 50175047686.
- [x] RELEASE1217G (12-17 ~23:50, main 2be8c1fc8, Vercel production deploy success, canary PASS 6 screens, 0 new errors; map / fight 4.3% = the map pane in its own space and the full-screen button showing): RAINFX1 (one rain layer per Effects level, no lined rain, no doubled directions; rain style recalc 278 -> 36 ms/s), MAPUI1 (map and UI in separate chunks, no node or path under a bar; admin row solid and in its own place in admin mode; map tokens). Full suite: GitHub run 50092866220.
- [x] RELEASE1217F (12-17 ~22:50, main 4765bfae1, Vercel production deploy success, canary PASS 6 screens, 0 new errors; codex 10.7% = the timed sign-in banner, cards identical): STORY1-LINES (117 story lines in 12 languages: Maps 0-5 locals, the Thistle Baron and his Prick warning outline, the Traveller / Mage along Maps 0-40 and 50+ with the Map 20->21 hand-off; storyWindowUp fixes the shipped talking-screen wait; BRUNLOCK2 "New bramble" card and the lock hint as a TX key; SLIPTXT1 real Slippery odds), BALROAD15 (Maps 38-40 lists and decks, 6 Maps 25-36 decks; fresh seed 13302492 Maps 21-40 53 / 64 / 49; Snowy Owl Pack 6 -> 5). Full suite: GitHub run 50076803702.
- [x] RELEASE1217E (12-17 ~16:25, main 6c426ad11, Vercel production deploy success, canary PASS 6 screens, 0 new errors under the enforced CSP): CSPENF1 (the CSP is enforced, policy text unchanged; 0 violations across the flows; CSPENF2 narrows img-src and drops unsafe-inline later), BALROAD14 (owner: levels stay on the schedule, no new Shields above the rule; 26 Maps 38-40 list cards lifted a bit, numbers only, none in Maps 0-20 content; 7 deck swaps; Map 29 elites Shield 0; fresh seed 13512347: Maps 21-40 54 / 61 / 57, Maps 0-20 129 / 135 / 0). Owner check wanted: the Google sign-in button in a private window. Full suite: GitHub run 50008576716. 12-17 20:50: checked in the owner's built-in browser (signed out): the real Google script, style and button frame load under the enforced CSP, 0 violations.
- [x] RELEASE1217D (12-17 ~13:45, main f4365d7ce, Vercel production deploy success, canary PASS 6 screens, 0 new errors, 0.0% pixels): LEAD1 (natural leaders on Maps 0-40 12 -> 4: Traveller, Legate / Gold-throat Elder, Yeti Chieftain; 338 reference and 8 PvP decks re-led; the Thistle Baron answer; DECKS3 SQL proposed, waits for the owner's confirmation in the database tool), STORY1-STAGE (the big-portrait talking screen at a boss's first meeting and the end of Tutorial II; Story scenes setting; Mage framed fallback), FXLAYER1 (about 26 resting effects and 40 status / target classes paint under neighbouring cards, front and reserve rows). Known: story1stage's CPU caps flake under load (STAGEFLAKE1). Full suite: GitHub run 49980094975.
- [x] RELEASE1217C (12-17 ~11:40, main 4c62f2a71, Vercel production deploy success, canary PASS 6 screens, 0 new errors, 0.0% pixels): BALROAD13 (Maps 21-40 road decks refilled on the lifted lists, 41 fights; Maps 38-40 references rebuilt on the walk; RAIDRETUNE1 Goliath part Shields 250 / 80 / 190 / 700; fresh seed 11319158: Maps 21-40 main 52 / 60 / 59, Maps 0-20 132 / 132 / 0), BRUNLOCK1 (18 map brambles now open on their map's ender). Owner 08:22: "push whatever you have, the new numbers". Known failures as on live (bal7 M3 + K14, shorter). Full suite: GitHub run 49969416940.
- [x] RELEASE1217B (12-17 ~07:55, owner 07:46 "if the cards and map skirmishes are already assigned, you may release"; main ec57890bb, Vercel success, canary PASS 6 screens, 0 new errors; GitHub full suite run 49935554611): BALROAD12 (95 Maps 21-40 cards stronger, Maps 21-40 35 -> 48 of 139 in band; Maps 0-20 and the tutorial untouched), STORY1-CUT (12 speaker cut-outs, 5 framed; not shown in game yet), app budget +27.4 kB.
- [x] RELEASE1216K (12-16 ~21:35, main 1ac04208a, Vercel production deploy success, canary PASS 6 screens, 0 new errors, <=1.3% pixels): PERF3 (WebGL contexts parked and reused, fight palette on a CPU canvas, native card-data hash, first battle layer after paint; same-input pair runs 49788823916 / 49788827555, phone p75 handler: start-fight 2114 -> 784 ms, open-world 622 -> 8 ms, open-map 399 -> 121 ms), TESTFIX1216D (mobfix1 and tipfix1 re-pointed: stale pin and a dealt-card flake; refresh mid-fight passes its browser e2e 14/14). Smoke 4 passed / 3 cached; package tests 9 passed. Full suite: run started on main after the push.
- [x] RELEASE1216J (12-16 ~21:05, main 0c3619196, after the owner's 20:00 window; Vercel production deploy success, canary PASS 6 screens, 0 new errors; Home +4.5% = the Expedition button): ENERGYSYNC1 (Nest / Forge / Tavern Energy steps follow the account: the owner's phone 20 vs PC 35), SYNC3 (26 more earned / paid things sync; Trail and spendable stock wait: SYNC3-1..5), ROGUE5 (the Expedition's eight screens, Play-bar item, Home note; paused-fight guard), UISWEEP4 (0 overlaps over 248 states; toast queue; map-stop labels; locked-map card), release check 2 (unused ui.ex-again, app budget +33.6 kB, card-matrix golden gzipped: repo back under 500 MB). Smoke 4 passed / 3 cached; package tests 21 passed + the 3 re-run fixed (6 passed); card-matrix 0 failures / 0 golden diffs. Full suite: GitHub run 49803194910.
- [x] RELEASE1216I (12-16 ~18:55, main 6b44785b7, Vercel production deploy success, canary PASS 6 screens, 0 new errors, <1% pixels changed): ROGUE4 (the Expedition fight, settle before the replay, per-round rng, resume rule, tuned: Act 1 66% / full clear 26% / 7 fights / 23 min; no screens yet), TESTDEBT3 (17 of 72 known failures fixed, all 72 sorted; Blinding and Natural Leader pips; the re-fit note writer), PERF2 (pack: press state in the tap, roll after paint, group prefetch, tear 0.65 s; same-input pair first feedback 1553 -> 685 ms, all cards 8531 -> 5022 ms), SECREV3 (client of market escrow, shard hold, ranked dispute; SQL waits on SECREV3-1, a day after this release). Smoke 4 passed / 3 cached; package tests 16 passed / 3 cached. Full suite: GitHub run 49779950460.
- [x] SAVEFAST1-1 APPLIED (12-16 17:00 SGT, owner 16:57 "Apply."): public.progress_patch_v2 on live (migration savefast1_progress_patch_v2); read-back ok (invoker, search_path '', anon no, authenticated yes); advisor nothing new. Check the edge logs for POST /rest/v1/rpc/progress_patch_v2 (status 200, origin_time) after the next real saves; rollback in supabase/proposed/savefast1-2026-12-16.sql.
- [x] RELEASE1216H (12-16 ~16:55, main 988cceee3, Vercel production deploy success, canary PASS 6 screens, 0 new errors; Codex 11% / deck 10% pixels = the sign-in banner's timing only): SAVEFAST1 (card data 274 -> 34 KB, one profile read, saves skip unchanged data, Results / Quit no longer wait on the server, melt / fuse read capped at 2 s then pushed after merging), ECON4 (Laurel shelf in the Arena tab: 6 titles / name effects, 40-150 Laurels, Map 11, sign-in to buy; guest Shop line "Sign in to spend your N Leaves"). Smoke 4 passed / 3 cached; package tests 10 passed / 3 cached. Full suite: GitHub run 49756452711.
- [x] RELEASE1216G (12-16 ~16:20, main 564a5c5f8, Vercel production deploy success, canary PASS 6 screens, 0 new errors, 0% pixels changed): ECON3 (packs on sale from Maps 3 / 7, Tidemire Chest no Metal, wallet Metal -> Ore 🔶, Foil 400 / Hex 430 Dust at Map 11, rising ladder), TESTFIX1216C (game-texts, fixpack1, eng39), PERFLAB1 (perf lab nightly / on demand, docs/perf/lab-2026-12-16.json; coach tip no longer flips (CLS) and docks clear of the Graveyard; card-data hash after the tap's paint; skill scan once per render). Full suite: GitHub run 49743860411.
- [x] RELEASE1216F (12-16 ~14:15, main 1296a9834, Vercel production deploy success, canary PASS 6 screens, 0 new errors; Home differs only by the guest sign-in banner): MODESWEEP1 (no browser pop-ups in player flows: on-page dialogs; copy fallback; sweep workflow), BALROAD9 (road on held-out seed 11900: Maps 0-20 main 114 -> 128 in band, 133 within 10, 0 beyond 20; 47 deck swaps; tune 7300 / accept 9100 / fresh held-out seed per package; push measure on a fresh seed each run), ART20 (5 map icons without background, 4 Fluent stand-ins; 23 map-stop icons in the hub; prompts and a pilot for all map / floor / background art), TESTFIX1216B (live bug: the active deck's leader was ignored at load since 1216E; eng27 not live; engine script cut 31 kB), repo back under 500 MB. Full suite: GitHub run 49728729250.
- [x] RELEASE1216E (12-16 ~12:25, main 753454247, Vercel production deploy success, canary PASS 6 screens, 0 new errors; Home and Codex changed only by the guest sign-in banner caught on screen): PACKFAC1 (faction skill panels; no Collector packs; World 1 featured after Map 41, the Hamper leaves then), ROGUE3 (Expedition run model, not visible yet), BUGSWEEP1 (4 engine bugs; leaders creatures only; 3 log lines translated), SKALIGN1 (the map panel shows the premier sheet, other tiles in a closed Ideas section; SKALIGN1-1 asks the owner about Fork on Map 16). Full suite: GitHub run 49709251409. Follow-up for UISWEEP4: the guest sign-in banner covers Home's bottom buttons at 390.
- [x] RELEASE1216D (12-16 09:50, main 0024e0f17, Vercel production deploy success, canary PASS 6 screens, 0 new errors): CONQ1 (conquest map mist and cloud-shadow drift; top bar no longer covers the list), CPU-LUMBER1 (Auto-play pitches for a leader only when the pitch pays; CPULUMBER1-2 asks the owner), RANKDECK1 (live decks checked both ways before a match), TESTFIX1216, FREECARD1 (measure only), LIVEHUB1 (hub Live / Thinking), ROGUE2 spec, ECON2 design (ECON2B-1..5 decided). Full suite: GitHub run 49693736000.
- [x] RELEASE1216C (12-16 07:45, main 73a0d247e, Vercel production deploy success, canary PASS 6 screens, 0 new errors): SHRINK2 (tracked 492 MB), PERFCI1 (perf1205 shaders pinned off, app budget +5.1 kB), SECREV2 (live-match and co-op messages cleaned, known-card decks; SQL SECREV2-1 waits for the owner), BALROAD8 (side 8 cards: side road 11 / 13 / 1), AGENT2-S2 (checkin.py, resume QUIET / grace, agent report format), TESTNET1 (automated browsers never call the live project), FLY1 (Flying x1.38 holds; LEADSKILL1, FREECARD1). Full suite: GitHub run 49675812845.
- [x] RELEASE1216B (12-16 04:05, main 813dd2015, Vercel success, canary PASS: 6 screens, 0 new errors, <= 1.2% pixels): BALROAD7 (road 132 / 132 / 0; side 8 / 9 / 2), WORLDMAP1 (no skirmish plot, map numbers on nodes / popups / the left map list / the side chips, Maps 0-20 vs 21-40 bands, a wandering 20 -> 21 road), LAGSCAN1 + LAG3 (static lag scanner, snap guard -31% CPU awake, 7 keyframes to translate, loops paused when hidden), AICAP2 (libimagequant finish on the tentative art, GM music render tools + the A/B page, canary, deslop, root-cause skill), TESTDEBT2 (CI 82 -> 70 known failures; df3's four were data moves, not rule breaks). Full suite started (49633046321). Not in it: SHRINK2 (fixing its review), CPU-LUMBER1 (running).
- [x] RELEASE1216 (12-16 00:20, main ef8a5d295, Vercel success): BALROAD6 (road 127 / 129 / 1; 13 fights into band, none out; three Health raises back to the bramble's own incl. 6-4 undoing HPCUT1, BALROAD6-1; no Health lowered), LAG2 (motes sleep on list screens, the map sway tick on Play only, the snap guard asks once for animations; Forge TBT 880 -> 379 ms), unit-themes regenerated, Pale Desert re-measured (193/193). Full suite started on GitHub (49584499965).
- [x] RELEASE1215B (12-15 22:03, main bba53cf06, Vercel production deploy success): BALROAD5 (road 114 / 120 / 4, no Health lowered, SKSPREAD2's two Health cuts undone), FREELV1 (owner 17:59 + 19:17: inherited levels are real levels; nothing destroys an enhanced copy), TESTFIX1215B (GitHub 95 -> 83 failures, all on the known list; 2 real bugs fixed), AGENT2 stage 1 (queue / resume / disk / locks / review step; 641 MB tracked). BALROAD5-3 kept YET (owner's 11-04 Health rule stands until he says otherwise). Found: branch pushes made Vercel preview builds and hit the free plan's daily deploy limit (a preview of bba53cf06 was refused at 21:10); vercel.json now deploys main only (git.deploymentEnabled).
- [x] RELEASE1215 (12-15 18:03, main fbbcb87cf, Vercel deploy success): the design & balance release: BALDEC1 (Guard / Armourer / Weaponsmith, Weaken floor, Ink, Fragile, the owner's skills in the Maps 0-40 table, Maps 22 / 24 / 34 / 39 trimmed), RULES2 (Vulnerable benched, Rend gives Fragile, element extras, Map 15 re-tune), SKSPREAD2 (one new skill in each map's first fight on 33 of 41 maps), PRICE6 (measured prices, 22 re-fits, shock term), QUICK3 (Swift back, Quick benched), MOBFIX1, SYNC2, BGROLL1 (tentative art, Nest babies), TESTFIX1215, PERFSCAN1, LAG1 stage 2. Road price6-3: 98 / 106 / 7. Smoke 7/7; package tests 12 passed, bal12 and budget2 failing as on the CI baseline. Full suite started on GitHub after the push.
- [x] MOBFIX1 (12-15 13:15, merged into batch-1023e 24c6f0fab, build 9071faf0696f, not live): the refresh freeze (the resume save dropped the fight's derived cards; old saves rebuilt) + a fight safety net; Settings closes by the X, a tap outside, Escape and back; admin re-checked after a reload; music resumes on return and starts on the first tap anywhere; the conquest map reopens at the last opened fight; an admin-only debug journal (feedback rows, kind debug-game, tools/debug/replay.js); the leader ring under its neighbours; overscroll / touch-action against iPhone pull-to-refresh and swipe-back. Review: fix first (9 items) -> fixed. Tests: mobfix1 85/85, e2e 49/49, smoke. Not testable here: WebKit; Safari's own edge swipe. Follow-up: the journal should show what kept fightAnimating() true in a 24 s hold (the net now covers it at 20 s).
- [ ] QUICK3 (12-15 15:30, branch quick3 bef204cf0 from batch-1215, merge at the release): owner 15:03 "I think bench quick. We can just use Swift for now." -> the skill reads Swift again (QUICK-1 label reverted), Hasten / Tailwind / Dive read "Speed 2", QUICK-2 DONE; 12 packs (tl / ta / ja / ko rows are drafts for a native read).
- [x] SYNC2 (12-15 15:20, merged into batch-1023e e74b879b3, build b2dda35e6aeb, not live): card copies follow the account across devices: a three-way merge on pull (base per account in localStorage, written only after a merge), read before push and before a spend, removal only between SYNC2-marked rows and only from the tab that saved last, free stand-in copies seeded once per device, the market keeps a card's last copy, no automatic deck trim. Two reviews (fix first, then 3 more fixes). Tests: sync2 77/77 (6 scenario checks fail before), e2e 21/21, deck-sync, nf, smoke. Known limits: the read-then-upsert race (fix = server per-uid merge, SECDB1 4b, needs the owner's "apply it"); a stale tab can double a refund on the market / Blacksmith / Castle-fuse paths; owner UI call later: a "game open in another tab" banner.
  - Known limit (FREELV1 12-15): a first sync that lifts this device's own paid copy merges its levels into the cloud copy (the higher wins); those levels are never refunded. A melted copy can still come back up from an older-build tab overwriting the row, a temper of the same copy on another device at once, a base dropped by a second tab, or two devices melting offline (docs/design/freelv1-log-2026-12-15.md).
- [ ] Owner 12-15 08:40 (verbatim): "How is design for 0-40? Let us start prioritising the claude agent improvements after this design & balance release. You may also roll out the new tentative art eg for backgrounds and such." and "These decks you created for me are optimised based on the cards i have?" -> status of Maps 0-40 design given in chat; RELEASE1215 = the design & balance release (BALDEC1 + RULES2 + SKSPREAD2 on batch-1215, with batch-1023e's TESTFIX1215 / PERFSCAN1 / LAG1 / BGROLL1); right after it, AGENT2 and the agent improvements go first in the queue; BGROLL1 running 08:50 (ART30 backgrounds around the board, ART32 pilot floors and map art for m1 / m7 / m4, ART31 fields; all marked tentative).
- [x] Owner 12-14 23:14 (verbatim): "schedule check ins every 2 hours to "continue" efforts. Don't ask me to go for free anthropic academy courses! Im talking about our claude agents to become better agents through use of open source tools or sw!" -> check-ins chained every 2 hours (each check-in runs the continue plan and schedules the next; first 00:14); IMPROVE-1 refocused: the courses are dropped; AGENTTOOLS1 (open-source tools and software that make our agents better, tried on our repo: code intelligence for the 66k-line arena_app.js, structural search, memory / resume, review) beside IMPROVE-1b's hooks.
- [x] Owner 12-14 23:12 (verbatim, screenshot: a pack opening, x4 copies drawn as blank cards over the main card): "For all actions: Apply it. - to all that needs "Apply it". Claude hooks OK. For user statistics - there are game statistics (no need for consent) and non-game statistics like what phone model they are using etc. Yes, sure, ask, but depend on reach region specifically. Think about each action before choosing your default, then choose the default you arrive at. This kind of wholesome thinking is better, rather than you using your previous "siloed" defaults OR making me go through hundreds of decisions. Looking at the design-related ones, I think you can make the call. Graphic related ones - remove from action items. Merely make the choice. Then Ill look at our VFX library to see if we have alternates, otherwise ill ask to generate a new one. Optimisation related - see if you can make a program or even use online tools to automatically find slow downs. Then optimise. This can be an action item that is resolved (in stages) with your changes and the improvements, each ask is separate) Friction: measure friction in users. That's the objective, determine what is needed to be measured, then displayed to me, for this to be decided. Do the same kind of thinking as above (graphic related ones) to remove items in "Actions". Economy related - can you condense everything into just one item including your proposal? AI/agentic/workflow related - same. AI-capability related like improving music generation - its own category, same. Architecture, tech etc - put as docs. Guard: Allies adjacent to it have +N armor and HP. Armourer: +Health every turn to random ally Weaponsmith: +Attack every turn to random ally UILAYOUT1-1: I noticed that the art is not captured INSIDE the decision card. Please keep all context required to answer the card IN the card. Clear up all items that have already been discussed and decided. Skirmishes - as much as possible, new skills appear in different maps, otherwise the player is plagued with >1 tutorial msges in the first skirmish of the map. DEFINITELY show 1 in the first map. Then maybe spread them out in the map. In my [owner's account] account, could you help me generate 10 really strong decks based on my collection? Assume that each card is at level 6. Bench Vulnerable, leave Fragile. Btw, in your pack opening animation, the copies still have nothing on them. (I think we meant to hide it behind the main card. Bramblewood Page UI samples, I see the first one, out of 10. So far, I think we need outsourced help. Can you search the internet for github tools to improve UIUX design? Then continue with that in your toolbelt. No need for the "synced" UI on the top right." -> TRIAGE1 (every open decision decided with whole-project reasoning; graphic items chosen and removed; economy, AI / agentic / workflow and AI-capability each condensed to one item with a proposal; architecture / tech moved to docs; decided and discussed items cleared; optimisation and friction as staged items); APPLY1 (every SQL proposal waiting on "apply it", checked against live first); HOOKS1 (IMPROVE1B-1 a); DECKS1 (10 decks from his collection, Level 6, Vulnerable benched); UIFIX1214 (pack-opening copies hidden behind the main card; the deck sync pill removed); UITOOLS1 (GitHub UI / UX tools, then PAGE10 redone with them); skirmish rule SKSPREAD1 (a map's first fight shows exactly 1 new skill, the rest spread over later fights); skill rules for Guard / Armourer / Weaponsmith go to BALDEC1. (The owner's email is not written here on purpose.)
- [x] Owner 12-14 22:11 (verbatim): "What is the status of my ask regarding UI revamp suggestions (x10) for each page of the app? Music, etc. Also on how to improve our agentic skills using open source tools" -> PAGE10 not started (his 15:09 sentence ended at "using"); asked: tool "you can decide how to generate mockups", pages "Can skip the unessentials, then do everything (cut to the 10+ most important UI pages)" -> PAGE10 on one Claude Design canvas, 13 pages x 10+ mockups (Home, Conquest map, Battle board, Deck editor, Codex cards, Codex skills, Shop and packs, Forge, Nest, Inventory, Profile, Ranking, Village); the rest of the PAGE10 list is skipped as unessential; PAGE10 done 22:45: canvas 'Bramblewood page designs' https://claude.ai/artifact/4xcHDgjcA2mnDFYyrb4kwM (143 boards; generator /home/claude/page10-canvas/gen). MUSIC7 running (a song for each map 0-20 on a listening page + the open-source generators with a prompt per map). IMPROVE-1b done (docs/design/improve1b-agentic-open-source-2026-12-14.md; decision IMPROVE1B-1).
- [x] Owner 12-14 22:14 (verbatim): "Action items: Help me consolidate the actions tab. Why are there open decisions, "for your review" and also a backlogs section? It should be one big section, with labels, so we can filter by label. for balancing related open decisions and what to choose, you can decide what to do, since ive already given you the skills, you can decide the balance and which one goes where." -> (1) HUBACT1 done 22:45 (79435c842): one Actions list (review items, open decisions and backlog items as one kind of row) with labels (area, kind: ask / decision / built / running / backlog, status) and a label filter. (2) Standing rule in CLAUDE.md; 20 balance decisions decided 22:20 (SKPREM1-1/2/3, BALROAD1-1/2, PRICE1-1, PRICE2-2 b, PRICEMC1-1, CONSIST1-1/2/3, ECHO1-1 b, SKMAP1-2, SKMAP1-5, TILES1-6, RARPOW1-2, BUDGETF1-1 c, WEAKEN1-1, SKMAP2-4, CARDNEW3-1 b). BALROAD3 takes BALROAD1-1, BALROAD1-2, SKPREM1-3, PRICE2-2; BALDEC1 (after BALROAD3) builds WEAKEN1-1, ECHO1-1, TILES1-6, SKMAP1-5, SKPREM1-1, CARDNEW3-1, SKMAP2-4.
- [x] Owner 12-14 15:09 (verbatim): "Now include the following work as action items: Suggestions on how to improve; 1. First and foremost, and reiterated time and time again, recommend online programmes, mcp, github projects, the \"4 horsemen of claude\", etc, to be better coders, then find ways to freely utilise my gemini & codex and maybe even grok (free version only) everyday, to maximise token usage. 2. Second, find ways to improve ourselves (a) improve the way you store memory, what's most important? What can be 'dumb' automated? (b) What kind of semi-agentic workflow can we get? With all those architecture diagrams 3. Each page of the app. (Each page is its own action item) - generate at least 10 different examples, using 4. Skill to create diagrams of our microservices and architecture and surfaces, and API gateway diagrams. And even use case diagrams of admin vs user. 5. Conquest Map format (+looking in the future, when Map 100+ unlocks, will there be an animation transforming the straight line/zig-zag down map to a world map with the nodes moving to their new locations and the string becoming very natural, Map Icons, Map art, Village art, Village icons, Battlefield art, battlefield background art (the art around the battlefield in the centre) 6. (Minor ones: a new easter egg card representing the game \"Peak\" - maybe bingbong) 7. Music suggestions - using what you have learned by investigating open source tools outside, and showing me examples of each map's song etc. 8. PVP system, ranking system etc 9. Currency flow system"
- [x] IMPROVE-1 Better coders: recommend online programmes, MCP servers, GitHub projects, the "4 horsemen of Claude" and the like (owner: "first and foremost, and reiterated time and time again"); then ways to use his Gemini, Codex and Grok (free tier only) every day to maximise token use (browser routes in his signed-in Chrome; no keys typed, nothing bought). -> researched 12-14 21:55: docs/design/improve1-better-coders-2026-12-14.md (top 5: Anthropic Academy courses; a browser MCP for a local Claude Code; 2 tools from awesome-claude-code; Gemini daily for art drafts and second looks; ChatGPT free as diff reviewer + Grok lookups, 15 min a day). "4 horsemen": no source found (guess: skills, subagents, hooks, MCP). Decision IMPROVE1-1.
- [x] IMPROVE-2a Memory: how Claude stores project memory today (CLAUDE.md, action-items, decisions.json, logs, the Project), what matters most, and what can be "dumb" automated (generated summaries, check-in scripts, stale-doc checks). -> done 12-14 22:10 (docs/design/improve2-memory-and-workflow-2026-12-14.md; .claude/skills/diagram; tools/diagram/render.sh; 5 diagrams in docs/architecture/); decision IMPROVE2-1.
- [x] IMPROVE-2b A semi-agentic workflow: what we can get (scheduled check-ins, auto-resume from logs, queues, review gates), drawn as architecture diagrams. -> done 12-14 22:10 (docs/design/improve2-memory-and-workflow-2026-12-14.md; .claude/skills/diagram; tools/diagram/render.sh; 5 diagrams in docs/architecture/); decision IMPROVE2-1.
- [x] IMPROVE-3 Each page of the app gets at least 10 different design examples (the owner's sentence ends at "using": Claude Design canvases assumed; ask which tool if he meant another). One item per page:
  - [x] PAGE10 Home (renderHome): 10+ design examples.
  - [x] PAGE10 Conquest map (Play) (renderConquestSubTab): 10+ design examples.
  - [x] PAGE10 Battle board (the battle screen): 10+ design examples.
  - [x] PAGE10 Deck editor (renderDeckSection): 10+ design examples.
  - [x] PAGE10 Codex: cards (renderCodex): 10+ design examples.
  - [x] PAGE10 Codex: skills (renderSkillBook): 10+ design examples.
  - [x] PAGE10 Codex: brambles (bramblesTabHTML): 10+ design examples.
  - [x] PAGE10 Codex: maps (mapCodexHTML): 10+ design examples.
  - [x] PAGE10 Codex: reference / Hall of Fame (referenceHTML, hallOfFameTabHTML): 10+ design examples.
  - [x] PAGE10 Shop and packs (renderShop): 10+ design examples.
  - [x] PAGE10 Nest (renderNest): 10+ design examples.
  - [x] PAGE10 Promotion / Forge (renderPromotionPage): 10+ design examples.
  - [x] PAGE10 Flea Market (renderFleaMarket): 10+ design examples.
  - [x] PAGE10 Inventory (renderInventory): 10+ design examples.
  - [x] PAGE10 Profile (renderProfile): 10+ design examples.
  - [x] PAGE10 Ranking (renderRanking): 10+ design examples.
  - [x] PAGE10 Achievements (renderAchievementsPage): 10+ design examples.
  - [x] PAGE10 Trail (renderTrailPage): 10+ design examples.
  - [x] PAGE10 Stomp (renderStomp): 10+ design examples.
  - [x] PAGE10 Wild Paths (renderWildpaths): 10+ design examples.
  - [x] PAGE10 Guild (renderGuild): 10+ design examples.
  - [x] PAGE10 Friends (renderFriends): 10+ design examples.
  - [x] PAGE10 Dungeons, Arena, Practice, Raid, Autobattle, Sandbox (Play sub-tabs) (renderPlay sub-tabs): 10+ design examples.
  - [x] PAGE10 Village (new, Step 8) (not built): 10+ design examples.
  - [x] PAGE10 Admin (renderAdmin): 10+ design examples.
- [x] IMPROVE-4 A diagram skill: our services and architecture, the surfaces (game, hub, Supabase, Vercel, GitHub Actions, Claude agents), an API-gateway view, and use-case diagrams of admin vs player. -> done 12-14 22:10 (docs/design/improve2-memory-and-workflow-2026-12-14.md; .claude/skills/diagram; tools/diagram/render.sh; 5 diagrams in docs/architecture/); decision IMPROVE2-1.
- [x] IMPROVE-5 Conquest map format, and the future Map 100+ moment: the zig-zag map animates into a world map, nodes glide to their places and the string relaxes into natural paths. Also map icons, map art, village art, village icons, battlefield art and the battlefield surround (the art around the central board).
- [x] IMPROVE-6 (minor) An easter-egg card for the game "Peak", maybe Bing Bong (an original nod, not a copy of its art or character design).
- [x] IMPROVE-7 Music suggestions from the open-source tools found earlier, with an example song for each map.
- [x] IMPROVE-8 PvP and ranking systems.
- [x] Owner 12-14 15:11 (verbatim): "1. How to do Art Audits? 2. \"NEXT TURN\" is not that visible. Maybe we add a lighter glow underneath, to highlight its dark blue text."
- [x] Owner 12-14 15:25 (verbatim, 3 screenshots: a battle on Coral Current, the Road map, the Windfall Orchard floor): "Just to add more credence to before: 1. SS#1: There is no 2.5D or 2D moving background for conquest map. Some of the elements inside stack over each other, and to be honest, I don't think there is a need to see the Skirmish positions plot. 2. SS#2: The coral background you see in that battlefield is more apt to be the overall background + styling/color grading. The battlefield itself should look like Art - \"Grounds\" except more \"wide\"> SS#3: It's not looking from top down, but straight ahead. (like the other \"Battlefloors\". 3. For art - \"Maps\", Map0-21, 24, 39-46, 49, 54-57, too low res but the nicer arts, some of them are too 'railroaded', looking like they have the same structure, with a road in the centre. Idk if you meant them to be the battlefield art, map art, or the battlefield background art? I like Map 32: The Watchtowers, Map 36: Broken Siege, and Map 33: Kelp Forest, The Jungle etc. (even though Kelp Forest has that typified road going through it). But I really dislike most of the rest, because they neither suit the battlefield art nor the map art nor the battlefield background art. Battlefield background art - kind of see the environment around you. Battlefield art - zoomed in, just looking at the floors, decorated thematically, for creatures to look like they literally are standing on the ground. Map art - High level view - almost like an isometric view. 4. I saw sheet-3.png -> why are there 5 card slots? there is no need for us to put slots on the art themselves. those can be done postfacto. In fact, it's better if they are separate doc items!" -> the three art kinds written into docs/style-guideline.md section 10; BF2 (importing ART30 as floors) HELD; ART32 pilot (floor top-down wide, background eye-level, map near-isometric, 3 maps, raw art and previews as separate items); CONQ1 (conquest map: a 2.5D moving background, no stacked elements, no skirmish-position plot).
- [x] Owner 12-14 15:32 (verbatim, 2 screenshots of the map skill panel, Maps 1 and 4): "1. To add: The pill's colours should use the strong red not the weak red colour. 2. Based on these list and others, have we (a) updated the new list of premier skills - not including special skills, we might have to run a special one for that. (b) assign cards FIRST, then redesign them according to our limitations - which is, at most these premier skills, but you can have carried skills" -> (a) yes: canonical/map-skills.json and MAP_FOCUS_SKILLS follow his Maps 0-40 table, specials excluded (a specials pass later); Maps 0-20 now: 51 ok, 1 one-carrier (Diurnal), 1 none (Fork, SKMAP1-2), 13 shown first on an earlier map. (b) not yet: SKPREM1 queued (/home/claude/briefs/skprem1.md: home map first, then each card within its map's premier + carried skills; his cards move rather than lose skills). The strong red pills join NEXTTURN1.
- [x] SKPREM1 (batch-1214 132d59857): 495 cards assigned to home maps; violations Maps 0-20 45 -> 6 (Map 0 starters, DESIGN1-2), 21-40 12 -> 0; early skills 13 -> 0 / 10 -> 0; 19 owner cards moved, 57 redesigned; road 114/125/2 -> 98/113/3. Decisions SKPREM1-1 (his skills not in the table), SKPREM1-2 (starters with later skills), SKPREM1-3 (a card for Lilypad Reach). -> BALROAD3 running (PRO / BPRO / WPRO rebake, ref decks, road re-tune). 12-14 21:45: server restart stopped it at the ref-deck repair; resumed.
- [x] SKSPEC1 (later): the special / lord skills pass (owner: "we might have to run a special one for that").
- [x] ART32 pilot (12-14 15:45, /home/claude/art32): 6 of 9 pictures (m1 floor, background, map; m7 floor, background; m4 floor); free limits stopped the rest (Gemini ~2 / day, resets 16:05; ChatGPT ~3 / day, resets 15:32; PixelLab spent). Floors read as top-down ground, backgrounds frame the board, m1 map is an isometric diorama. Owner asked: direction OK? All 41 maps (~120 pictures): top up PixelLab himself, or free limits (~5 a day), floors first? Remaining 3 scheduled after 16:05 with tools/art/pixelize.py.
- [x] Owner 12-14 19:25 (verbatim, 2 screenshots: a fight on The Singing Dunes, the 19-WK skirmish card): "I see your preview. Don't add the card slots inside! Next, I realised I missed SS#1's image. There is not just a map, battlefield, battlefield background, but also the profile card's art. There is a skirmish profile card but also, a PVP profile? I feel like maybe there's two kinds of profile cards: One larger, one smaller. You can edit the larger one, and this dictates the smaller one also. Anyway, which of them should be overiden by the map's art? Maybe only the enemy's. And these are all selectable to edit the player's. I wonder if profile card edits should be locked until at some point. At the start, the edits could be made by the game - like showing that your faction 'grew'." -> previews redrawn without card slots (art32/prev.py); style guide: no slots in any picture + profile card art as a fourth kind; decisions PROFILE-1 (map art only on CPU rivals), PROFILE-2 (editing unlocks at the estate; the game updates it before), PROFILE-3 (which map picture a rival card uses); PROFILE1 package (large + small card, game-driven growth) after the decisions.
- [x] CONQ1 (UI, queued): the conquest map gets a 2.5D / parallax moving background per region; fix the elements that stack over each other; remove the skirmish-positions plot (the dot strip in each map card).
- [x] IMPROVE-10 Art audits: (1) tools/art/qa.py over every art file by kind (size, palette, outline, banding, stray pixels, letter-like marks, style distance to the golden set) -> one report; (2) a vision pass by Claude on contact sheets per kind (true body plan, matches its card / map, near-duplicates, zoom / crop like the battlefields, watermark); (3) missing or placeholder art from the data; (4) the results as flags in the hub Art tab, the owner marks redo / keep; (5) redo lists become art packages. Tool: tools/art/audit.py (new), run before each release. -> ARTAUDIT1 done 12-14 22:30 (7127e4977): tools/art/audit.py + docs/art-audit/audit-2026-12-14.md, 331 flags (143 redo, 188 review), hub Art tab 'Audit flags'; decisions ARTAUDIT1-1/2. Follow-ups: the missing art/scenes/canopy-floor.png (SCENE_OF_MAP), 16 cards without a source art file, cards' body plans at full size (not checked), a redo / keep mark store in the hub.
- [x] NEXTTURN1 (UI, queued after BALROAD2): the "NEXT TURN" banner (.next-turn-sign, dark --wait blue on a dark board) gets a light halo underneath (a soft light glow / pill behind the text) so the dark blue reads; check on desktop and phone, light and dark, and the raid "last turn" variant.
- [x] IMPROVE-9 The currency flow system (sources, sinks, conversions; brings the 12-06 parked economy items back for this).

### 🎨 Design now: skills, biomes, creatures, cards (the current step)
- [x] Owner 12-11 22:31: "1. Add madhatter pillar, shield bug." -> two new cards on redesign-1210 (read as the Mad Hatterpillar, Uraba lugens, the caterpillar that stacks its old head capsules as a hat, and the Shield Bug, Pentatomidae; parent bugs guard their eggs and young). CARDNEW2 done (redesign-1210 b33455eab, 6c266570d): Mad Hatterpillar (common, cost 1, 3/11 Helmet -> 4/16 Helmet + Molting; Map 36 Jungle River, since Helmet premieres on Map 30; power 42%) and Green Shield Bug (common, cost 1, 3/7 Shield 2 -> 4/10 Shield 4 + Guardian; Map 9 The Briar Glade; power 41%; the Hawthorn Shieldbug already exists on Map 8). No art yet. Owner calls: Hatterpillar early with Molting + Swarm instead of Helmet? Did he mean the existing Hawthorn Shieldbug?
- [x] Owner 12-11 22:48: "add a carrion fly w/ bloom (when things die, that are not themselves*. The bloomed unit doesn't have bloom!)" -> asked (23:26 answers): "Wait I thought Bloom means to summon a copy?" (right: the game's Bloom is bloomCopy, a +1/+1 copy; the heal Bloom is a retired name; Claude's question quoted the wrong one) and "Give it to the Carrion Fly". CARDNEW3 (stopped by the owner 12-12 ~00:30, after 6 commits on redesign-1210 up to d1ea0357c: rule, card, card matrix, CHANGELOG, decision CARDNEW3-1; kept, not reverted, until he says): a new Bloom condition 'death' (another unit died since its last bloom), carrion-fly-swarm gains Bloom {death}, re-fit, Map 11 road re-measured.
- [x] Owner 12-12 00:15: "Huge: Takes up this turn's summon AND next turn's summon. Tiny: Doesn't take up a summon." -> asked: Huge "hm. ok pause. but how does the huge card look like. generate a .png for me to see. HOld on to the idea tho - i like a passive cost that takes up the next turn's summon"; Tiny: "As many as Lumber allows". Huge paused (today: two board slots, HUGE1; only the Sperm Whale Elder); the next-turn-summon passive cost kept as an idea; Tiny = needs no play, any number Lumber allows (not built yet). PNG of the Huge card sent 12-12 00:50 (Sperm Whale Elder in the mw 5-3 fight, desktop / close-up / phone): today it does not look Huge: one normal-width card shifted half a slot across its two slots (arena_template.html .is-huge-r), so it reads as a normal card in a wide gap. Option for him: a real two-slot look (a wide card).
- [x] Owner 12-12 00:20: "Quick is not registered in teh codex." -> cause: SKAUD1 (11-18, OWN-1117-3) retired Quick into Swift (bramblewood-skillparams.js RETIRE), so the Codex skips it even for admins; Hasten still grants Quick in the engine; his 12-11 sheet lists Quick, not Swift. Asked bring back / rename Swift / keep Swift: no answer yet. -> decision QUICK-1 (12-14).
- [x] Owner 12-12 00:30 (comments on biomes choice, the SKDIST3 map list): "9 The Briar Glade <- Caves an alcoves goes before this"; "11 The Old Bramble -> Moves to 21-40"; "13 The Sea Grotto -> Make one skirmish dark. (maybe it's the dark section w/ one bioluminescent creature)". -> for the map step with him (map order: Caves & Alcoves from 31 into 0-20 before the Briar Glade, the Old Bramble out to 21-40; a dark Sea Grotto skirmish with one bioluminescent creature).
- [x] Owner 12-12 00:30: "(Please generate me a copy pastable (not a literal .xlsx) onto google sheets of my skill name/desc/params)" -> a tab-separated block in the reply (his tabling skills: name, game key, params, description, action, token).
- [x] Owner 12-12 01:05: "Huge -> Takes up next turn's turn play as well. Tiny -> Doesn't take up a \"turn play\". Bloom -> Use the old definition, where under certain conditions stipulated in the parameters, the card clones itself (w/ its current health/attack & max health values). The parameters should be easily configurable AND addable/minusable in the card editor" -> BLOOM2 on redesign-1210 (engine + card editor): Huge also uses next turn's play (the two-slot rule untouched until he says), Tiny uses no play (any number Lumber allows), Bloom's copy = its current Attack / Health / max Health (no +1/+1), its conditions added / removed in the card editor; CARDNEW3's 'death' condition kept as one condition.
- [x] Owner 12-12 01:05: "Do the same 'copy-pastable' list of biomes and their field effects. The current order is [0-8, 31 Caves & Alcoves (from 33), 9, 10, 12, 13, 14, 16, 17, 18, 19, 20] for Map 0-20, but it is 1 map short. Please think of one more map, and where to fit it. Let it be unique from the ones already listed here. I thought of Butterfly patches, but the prairie nature might be too similar to lilypad reach." -> the TSV and a map proposal in the reply (his list also drops 15 The Open Blue: asked).
- [x] Owner 12-12 01:24: "1. Codex (cards) and (skills)'s skill filters should only see discovered skills. (?) don't count. The skill will also show up as (?) is not discovered in cards in the codex (and anywhere else)." -> CODEXDISC1 DONE (redesign-1210, 12-12 ~13:00): an unmet skill reads (?) on every card face, zoom, tooltip and list (maskHiddenSkills); cards whose skills still read (?) no longer count those skills as met; admin sees all; test codexdisc1 7/7. Open: shop-pool cards count as seen once the shop opens (owner call). Was: the skill pickers list only discovered skills (not name-only '?' ones), and an undiscovered skill reads (?) on every card everywhere (maskHiddenSkills); admins see all.
- [x] MAPS2 (redesign-1210 2734c516d + 72cc493ee, 12-12 ~14:00): Maps 0-43 in the owner's order (six new maps mtg 11, mcm 29, mrf 30, mdd 34, msf 35, msn 36 with placeholder fights and ART27a art; The Open Blue -> 43); old saves keep every cleared / open map (maps2 test 64/64); 120 obtain maps moved, 19 cards re-fit by formula, Echo Screecher and Corpse-flower Beetle Rare -> Uncommon (Rares start at Map 10). Follow-ups: MAPS2b re-key VFX7_MAPS and the ~spot: layout rows by map id; the Long Burrow opens after Jungle River (33).
- [x] ART27b (12-12 ~15:30): 71 card portraits for every art-less visible card on redesign-1210 (/home/claude/art27/cards, manifest + contact-1..3.png; qa 55 pass / 16 warn / 0 fail; ~720 PixelLab generations, Chrome downloads, no Save clicks). Import after SKMAP1-CARDS (cards.json busy).
- [x] SKMAP1-CARDS (redesign-1210 04beccc23, 12-13 00:30): 244 cards changed (about 130 newly on a list), the six new maps have full lists and 7 fights each; card power of the changed cards 106/76/59 -> 207/17/16 (in band / strong / weak); road Maps 0-20 (157 fights) 110/128/9 -> 88/102/17, misses mostly too easy (Mycelium Deep, Clovermead, Briar Garden, Thistlewood); no map under 10%, so no boosts. Owner designs restored (Booming Bittern, Slow-worm, Chipmunk Forager, Anvil Thrush, Lion's Mane Jelly). Decisions SKMAP1-2 (Fork octopus-only), SKMAP1-3 (budget vs card power; option c is under the repricing rule -> PRICE1), SKMAP1-4 (32 invented first-sighting names), SKMAP1-5 (Canopy share 0.21). Not done: Map 11 PRO/BPRO decks, card-matrix --update (Clover Butterfly 0-Attack stalemates) -> PRICE1.
- [x] Owner 12-13 00:13: "i was thinking about powerful fun things in our rogue lite deckbuilder. where we can grant some cards the ability to do something amazing on some trigger of their selection. These are exploratory, we should explore what amazing abilities and customisations we can give player. I was thinking as a rare reward sometimes, one of the options is to reduce the maximum hand size. (Starts at 16 + no leader). Many buffs dont work on Leader btw - only the Army. Leaders can be swapped, but can never join the crew once they are leaders. (Either that or all buffs can work on leaders and they can switch out their deck anyhow) We'll think of the format..." -> BOON1 brainstorm (docs/design/boons-2026-12-13.md): Awakenings (player picks trigger + effect, a gem beside the 2-3 skills), deck-shape rewards (Lean Army 16 -> 15, floor 12), card customising, run relics; decision LEADBUFF-1. Exploratory: format waits for the owner.
- [x] Owner 12-13 00:41: "So to be clear, we have \"collection battle\" card augmentations (like the augment slots) and the standalone \"roguelite deckbuilder\" card augmentations -> SIgnificantly stronger. Our collection battle also involves making our creatures stronger by getting our player stronger - getting intuned with the spirits" -> BOON1 doc split into two modes (collection: augment slots + spirit attunement, modest and budget-priced; roguelite: Awakenings etc., much stronger, run-only). Name clash flagged: Attunement is a card skill.
- [x] Owner 12-13 01:04: augment slot ideas (stat = a level up; deck set bonuses at 3/5/7; small status e.g. Bleed 1; element resist) and deck-builder questions (minimum deck size, no maximum; levels; spending on levels / augments / relics / items) -> proposals in docs/design/boons-2026-12-13.md section 7 (min 8, start 10 + Leader; cards that were played level up, capped by act; one status augment a card; one set can reach 7).
- [x] ECHO1 (redesign-1210 ef54ed6ce, 12-13 ~02:30): Echolocation (Darkness, Blind, Smoke, Fog, Shadow never make it miss; can't be Blinded; a Stealth enemy facing it can't slip past) and Ink (first hit each fight: it and its neighbours hide in Smoke until the next turn) built; carriers Echo Screecher, Cave Flitter (Map 9), Giant Pacific Octopus, Drowned Matriarch (Map 14), all in card-power band; prices 0.40 / 0.20; decision ECHO1-1 (Ink's Smoke: until next turn or through next round). Full tier at 04beccc23: 79 failing (43 before SKMAP1-CARDS) -> PRICE1 fixes the stale ones it touches, the rest next batch.
- [x] PRICE1 (redesign-1210 a412f6d62, 12-13 ~03:35): home-map prices applied (Flying x1.19 -> x1.38, Tiny 2.44 -> 0.43, Barter 1 -> 0.47, Spawner x1.03, Offspring 0.03); 87 cards re-fit; SKMAP1-3 DONE by the repricing rule (27 of 33 conflicts left: Tiny carriers now strong); Clover Butterfly 1/2; Map 14 premieres spread; MAP_FOCUS_SKILLS from canonical/map-skills.json; card-matrix golden updated (17,699 diffs, all from changed cards; 67 stalemates vs 62). Road Maps 0-20 (200 games) main in band 84 -> 80, beyond 20: 13. Decision PRICE1-1 (8 owner fliers over budget at x1.38). Next batch: 9-8 / 9-6 curve, Map 0 premiere spread, 10 new stalemates, 11 new test failures since SKMAP1.
- [x] IMPORT1 (redesign-1210 6d2052159, 12-13 ~04:10): 71 ART27b portraits in the game; VFX7_MAPS keyed by map id; ~spot: rows left (owner call: move them to each spot's new map?).
- [x] Owner 12-13 03:51: Maps 0-40 table "from claude chat #2" (docs/design/skmap2-owner-table-2026-12-13.tsv) + "the pale desert is sharp, frigid at night, and really sunny in the morning" -> SKMAP2 (docs/design/skmap2-2026-12-13.md): 0-20 touch-ups (Wet, Sweep, Recoil, Stampede, Dry; Windfall Orchard, Redwood Giants), 21-40 rebuilt to his maps (7 reused + renamed, 12 new; old ones after 40); decision SKMAP2-1. Owner answered "Hold the release" (ship after SKMAP2). Chain: ART28 (13 maps' art) + SKNEW2 (engine) -> MAPS3 -> SKMAP2-CARDS -> IMPORT2 -> release.
- [x] SKNEW2 (redesign-1210 411b4e7c0, 12-13 ~14:00): Wet (fire dries a Wet unit instead of halving: SKILLS3-7 rule kept), Sweep N (Cleave's wide kind), Excavate N (draws a Fossil-tagged card; the old raise rule is now Unearth), Counterattack (hold rule kept -> price -0.82, decision COUNTER2-1), Blind N back, Fragile (the on-hit Embrittle kind; the old always-double skill renamed Frail); Dry, Bludgeon, Immolation, Stampede, Recoil already listed. ART28 done (13 maps' art in /home/claude/art28). MAPS3 running.
- [x] VILLAGE4 (12-13 18:45, /home/claude/village4, outside the repos): 15 PixelLab Pro images in the owner's Chrome (150 of 890 generations, nothing bought): 8 layers + 21 building sprites (cottage / estate L1-3, plots x3, mill, well, market, workshop, barn, dock, lighthouse, mine, shrine stones, guildhall, bramble wall x2), x4 upscales, contact sheet sent. Preview was four paintings side by side -> VILLAGE4b done 12-13 19:00: one parallax scene (7 layers, one volcano, one sun), sprites scaled per type, slots.json (21 slots: 5 homes, hall, guildhall, mill, well, market, workshop, barn, shrine, 2 bramble, 6 plots), empty / full / dusk / night; 301 of 890 generations. Board "Your village in pixel art (PixelLab)" on the Your village canvas (click a spot to build / upgrade; start vs fully built; morning / dusk / night). Open: L2/L3 are new designs, not upgrades of L1; pixel grain differs (sprites finer than the world). Game screen after step 8.
- [x] Owner 12-13 17:55: STEP 7 SUBFACTIONS (rebuilt) + "Thoughts only. Can create skeleton but don't dedicate yet. (Create one card per clan, and create a grouping per clan, like faction)" -> docs/design/subfactions-2026-12-13.md (thoughts + the SUBFAC1 skeleton: a subfaction group per clan, one unplaced card per clan; after the release).
- [x] Owner 12-13 17:55: "then after this, continue work. Find ways to make the village game-ready, upscaled etc w/ good art. Do the pixellab ai using my chrome (link its mcp with the key, you have my permissio)" -> VILLAGE4 art via Chrome; the MCP key stays his to add (Claude never enters or copies API keys).
- [x] Owner 12-13 17:45: NATURE PASS (BBC) proposals + "Add this as TBC only, but I do like Lure for Map0-40. Don't use double word skills. put them into TBC + Rename section." -> docs/design/nature-pass-2026-12-13.md (TBC habitats and skills; Rename: Brood Parasite -> Cuckoo / Foist, Snap Trap -> Snap / Jaws, Tool Use -> Anvil / Tinker). Lure (Map 14, a Taunt kind) added to TILES1-STATUS; carriers after the rule.
- [x] Owner 12-13 17:42: 5 "WEAK STARTER BRAMBLES (maps 0-10; well under the 30-HP budget; stop being worth picking around level 11)" + "More brambles" -> appended to docs/design/brambles-2026-12-13.md and the plan 7.2 (111 brambles, 63 new); TILES1-BRAMBLE20.
- [x] TILESPLAN1 (12-13 17:55, docs/design/tiles-fields-plan-2026-12-13.md): tiles 27 (5 exist as EQ floors, 22 new: 15 put a built status / rule on a slot), tile skills 21 (17 new, 15 of them data), fields 0-40: 93 (53 exist, 26 new, 13 grades), the 6 reworks, brambles 106 (48 exist, 58 new: 49 on maps + 9 rewards). Decisions TILES1-1..12.
- [x] TILES1 packages, after the held release, in order: 1 TILES1-CORE (tile table over EQ floors; Maps 0-20 tiles), 2 TILES1-FIELDS20, 3 TILES1-CLEAVE, 4 TILES1-STATUS (Maps 0-20 complete), 5 TILES1-TILES40, 6 TILES1-SKILLS40, 7 TILES1-REWORK40 (Counterattack, linear Fragile), 8 TILES1-FIELDS40, 9 TILES1-BRAMBLE20, 10 TILES1-BRAMBLE40; parked TILES1-EVENT. Gates in the plan section 5.
- [x] Owner 12-13 17:26: "brambles list so far." (verbatim: docs/design/brambles-2026-12-13.md; design step 5): a bramble set per map 0-40 (NEW / BACK), 14 reward brambles (Otter, Hummingbird and Bandit ones), health on the plain-Bramble-30 scale, "FIELD CHANGE: Haunted removed from map 36 ... Map 36 fields: Bog*, Thick Fog II" (map-fields.json has no Haunted on 36: nothing to undo). Check: 48 "(game)" names = the 48 in characters.json; 56 new. Added to TILESPLAN1 as section 7. Art for the 56 new brambles after the list is final.
- [x] Owner 12-13 17:11: "Claude design sesh, step 1-3 out of 7:" + his design decisions (verbatim: docs/design/design-session-2026-12-13.md): tiles, tile-making skills, fields per map 0-40, frames (naming, civilization arc, civilized cards, factions, fossils, evolution / scrap), skill notes. Map names and skills = MAPS3 (checked 17:20, same). Card frames (5-12 new cards a map; civilized 0-1, 1-3 on 0/11/13, lizard tribe 2-3 on 19; 6-8 Fossil-tagged cards on 30-40) sent to SKMAP2-CARDS. COUNTER2-1 answered by his new Counterattack design. His Echolocation question: already its own skill on Map 9 (ECHO1, Echo Screecher + Cave Flitter); Keen Sense stays separate on 12. Sharpen vs Temper -> SKMAP2-2. TILESPLAN1 (engine-architect, docs only) running: tiles vs the EQ hazards, tile skills, fields per map, the reworks, package split -> docs/design/tiles-fields-plan-2026-12-13.md. Code packages after the held release.
- [x] SKMAP2-CARDS (redesign-1210 e9cfafcf2, 12-13 19:10): carriers for Wet (4), Sweep (13), Recoil (16), Stampede (17), Dry (19); Windfall Orchard and the Mangrove otter village; the 12 new maps' lists (11-14 cards) and 7 fights each; 12 new cards (7 Fossil-tagged, intended-weak); Watchtowers / Cenote fight renames in 12 packs. Card power of 182 cards 138 / 21 strong / 21 weak / 2 unplayed. Road 0-20 (GitHub, 200 games): 82/90/13 -> 79/90/12; Long Grass easier (Recoil: 15-7 62.5 vs 40, 15-3 91.5 vs 78). Decisions SKMAP2-3, SKMAP2-4, WEAKEN1-1. Next batch: Tiny repriced by the measure (Paper Wasp 89, Mayfly Dancer 93 at the budget floor; owner 12-06 rule), Honey Bee stalemate.
- [x] Owner 12-13 ~19:40 (AskUserQuestion, release with or without the 12 portraits): "Wait for the art" -> release after ART29 + its import, when Chrome is back.
- [x] VFXFIX1 (redesign-1210 63ce7048a): Bludgeon gets the stunStars hammer wheel + shake; vfxc 72/72. SEASON1 (956bee84f, by the coordinator): MAP_SEASON rows for the 18 maps MAPS3 added or renamed; uifx2 75/75 (was failing since MAPS3). GitHub full unit run on redesign-1210 956bee84f (49108526553): 83 failing, the same count as before MAPS3 / SKMAP2 (29762c5c4: 83).
- [x] SUBFAC1 (batch-1214 de112a315): 5 clans in a SUBFACTIONS registry, Codex "Clan" filter and groups, 5 unobtainable cards (raccoon-burglar 15, firehawk 17, owl-scholar 20, tithe-taker 30, barking-gecko-elder 19), the field on 5 Hollow Tithe + 3 Dune Chorus cards; texts x12; subfac1 51 checks; art list /home/claude/briefs/art-subfac1.json.
- [x] TILES1-CORE (batch-1214 a9c72bbfc): the tile table over the EQ floors (TILE_KINDS, layTile, Lay Tile {kind} N action: facing / own / trigger / row of 3); Maps 0-20 tiles Hot Coal (was Lava Floor), Poison Pool, Rubble, Deep Water, Mud, High Ground, Confusion Spores, Camouflage, Stage; Trap springs on any entry and lasts until sprung (Slash & Burn too); TILES1-1 default a used. tiles1-core 105/105; card matrix 0 fights moved, --update done. CI 87 vs 83: the 7 extra fail since SUBFAC1 -> SUBFAC1b running. Road check for the Trap carriers (Nightjar Drifter, Quicksand Queen, Sand-flinger Antlion) goes with PRICE2.
- [x] SUBFAC1b (batch-1214 35794c175 + 0f94d29bb): the 7 failures SUBFAC1 left fixed (animal tags, Marsupial theme family, card power of the 5, Codex-book stub, ne / keywords pins, ghost decks leave out the 5 skeleton cards by name). Each passes locally; smoke 7/7.
- [x] Next batch branch batch-1214 (from 956bee84f, worktree /home/claude/b1214): SUBFAC1, TILES1-CORE, SUBFAC1b done; PRICE2 done (5cab241ad): Tiny 0.43 -> 4.17 (measured on free carriers; global 2.49), Paper Wasp 2/3 (78), Mayfly Dancer 1/4 (72): still strong at the floor -> decision PRICE2-2 (on batch-1214); Honey Bee 1/2 (stalemates gone, 19.6). Road unchanged 79/90/12; Trap carriers moved 1 game in 200. Flagged: Evasive measures x1.23 vs the budget's x1.18 (owner constant); the canon carriers include Hollow Oath-Keeper and Mammoth Fossil. Next: deck swaps for Caves & Alcoves (21.1) and Clovermead (18.1) (/home/claude/briefs/tiles1core.md), PRICE2 (Tiny by the measure), SKMAP2-4 / WEAKEN1-1 as answered.
- [x] Owner 12-13 22:34: "retry, then when ready push. make sure to update everything, e.g. biomes, art, skirmishes, cards in them, balancing, map cards, pack cards, etc." -> ART29 resumed (Chrome back 22:30); AUDIT1 (read-only, every Maps 0-40 data source: pools, fights, rewards, PRO decks, packs, biome data, art, balance rows, old names) -> a fix package with IMPORT2 (/home/claude/briefs/import2.md) -> release (main + hub).
- [x] ART29 (12-13 22:45, Chrome back): 12 portraits, 120 PixelLab generations, QA 10 pass / 2 warn (chuckwalla banding, raptor crop; kept). IMPORT2 (redesign-1210 32649e143, 42e22e579): imported; smoke 7/7, art/codex set 8 passed.
- [x] AUDIT1 (docs/design/audit1-2026-12-13.md): late-obtain cards in 0-40 lists and decks (32 cards, 125 deck entries), 15 maps without rewards, PRO data on the old order, packs / map-picks / fields / intros / music gaps, 13 cards without balance rows, 4 old names in player text, hub Biomes tab on old numbers.
- [x] Owner 12-13 23:36: Steps 7 (final) and 8 (village, final draft) "This." (verbatim: docs/design/steps7-8-2026-12-13.md) -> SKMAP2-2 answered (Sharpen = village lord skill), VILLAGE-1 (Koin vs Maple Leaves). + "Then create an agent to continue improving the game. Being creative, like a creative diretor, doing balancing, you can surprise me ... making things seem fun and HUGE to players. Attention to detail." + a list of decide / surprise / definitely-do items for the next 8 hours (<300 words) + "Make no mistakes" -> .claude/agents/creative-director.md; the overnight plan in the reply.
- [x] Owner 12-14 00:23: "Could you help me generate more art of backgrounds, battlefields etc. My comment right now (i know the art isn't updated yet in game) - but the battlefield art is too \"zoomed-in\"" + "(Once oyu run out of pixellab.ai, you can use my gemini nano banana 3 and codex.)" -> cause: 256x256 floors drawn `cover` on a ~2.2:1 board (~5x, a y 30-86 % band). ART30 (/home/claude/briefs/art30.md): wide ~2.2:1 floors with a farther camera; pilot (m1, mb, m4) with in-game preview first, then 41 maps + backdrops for mbb, mwg, mjr; PixelLab to 400 generations, then Gemini / ChatGPT in his Chrome (no keys). Display change for wide floors in a batch-1214 package.
- [x] CONSIST1 (redesign-1210 6ddf311e2): rewards for Maps 22, 23, 25-37; 39 cards obtainable on their first 0-40 map (5 refit); 33 fights without late cards; fields for 16 maps; intros; PRO re-keyed (rebake needed for 35 maps); map-picks / pack bonus / pack plan; 4 old names; hub Biomes on map-skills.json. Road 79/90/11. Decisions CONSIST1-1..3. Open: Maps 41+ rewards (rw3 5-6), content16 26 new checks (pack picks over budget), side maps mg / mjd / mx / Tutorial late cards.
- [x] MERGE1214 (batch-1214 fcbaaaa06): main f834b6d merged into the next batch (SUBFAC1, TILES1-CORE, SUBFAC1b, PRICE2); smoke 7/7, package set 9 passed / 1 failed (trench: fails on main too since CONSIST1, 37 % vs 27 %) / 2 cached; card-matrix golden updated.
- [x] Overnight queue on batch-1214 (/home/claude/briefs/overnight-queue.md): BALROAD1 done (4a4c08d20): road 0-20 79/90/11 -> 87/98/5 (ten swaps); BPRO / WPRO for 21 maps, PRO for 24 (decks breaking the map rule 148/189 -> 7/234; 14 maps beyond 20 left); trench cause = PRICE2 refits (decision BALROAD1-1: right trench Health 1250 -> 1350); five fights swaps cannot reach (BALROAD1-2: 9-7, 9-1 leaders; 2-4, 10-7, 12-4) -> CD1 done (448fe3513..c24a7a90d): big blows (hit-stop 60-90 ms, white frame, board kick, number slam; felling blow at half speed 0.6 s with vignette / bars / push-in, Victory waits), boss entrance bands in the map's colours (every boss), living tiles (ripples, embers, spores, lift, leaves, spotlight, Mud splat + sound, Trap snap); cd1 57/57; no hit-stop at 1.5x. Already failing before CD1: keywords-2026-10-14e, uifin, uiorder1, ui27, ui29 -> PERFCD1 done (5d83a82e6): the big-blow look costs nothing measurable (phone, 4x CPU: p95 50 -> 49.9 ms, long tasks 23 -> 20, CPU 24.4 s both); FX.G colours for the 16 new maps -> TILES1-FIELDS20 done (314f94988): Gator Channels (6), Stalactites (9, replaces Cave-in), Timberfall (12), Mud Flats (13), High Branches (18), Desert Chill (20); pool edits; grade numerals; CPU avoids field Deep Water / Mud; tiles1-fields20 134/134; CI unit 82 failing (none new). Road 87/98/5 -> 79/92/12 (Swamp Fever / Sea Surge left). TILES1-8 default used; orchard trio waits for TILES1-8 / -9; TILES1-13 filed; 6 field pictures in /home/claude/briefs/art-fields20.json -> BALROAD2 done (d71954c6a): road 0-20 80/92/12 -> 114/125/2 (29 fights take other fields from their own pool, 21 deck swaps; 9-7 11.5 -> 51.5, 9-1 58.5 -> 86, 2-4 100 -> 67.5); left 10-7 and 17-2 (BALROAD1-2 rewritten) -> NEXTTURN1 done (ee0eacde5, d01bde57d): a light warm halo under NEXT TURN in every theme; strong red #c62828 in the map skill pills and legend; cd1, vfxf, ui54, uisweep3 pass alone; ui2 / ui27 / ui29 / uifin / uiorder1 failing as before -> SKPREM1 running -> BF2 (held for the scene art) (+ ART31: the 6 field pictures, /home/claude/art31, 5 PixelLab + 1 Gemini, QA 3 pass / 3 warn; PixelLab 9 generations left) -> TILES1-FIELDS20 -> CD2 -> TILES1-CLEAVE -> TILES1-STATUS (+ Lure). ART30 done 12-14 12:10: 41 wide floors (344x192, 64 colours; 33 PixelLab, 8 Gemini: mbk, mfj, m21, m3, m11, mtp, msr, mcq) + backdrops mbb, mwg, mjr (Gemini); none darker than 0.96 of today; PixelLab 400 generations used (spent). Gemini ones are softer (mtp, msr, m3 least crisp): a PixelLab redo if the owner adds credits. Second takes not done. -> BF2 HELD (owner 12-14 15:25: floors must look down at the ground like art/grounds; ART30 are eye-level scenes): ART32 pilot first.
- [x] RELEASE 12-14 01:15: main f834b6d (merge of redesign-1210 into batch-1023e: card redesign, Maps 0-40 rebuild, SKMAP2 cards, ART29, VFXFIX1, SEASON1, CONSIST1). Smoke 2 passed / 5 cached; package set 14 passed / 2 cached; build pair ok; GitHub Deploy check success (run 49138975313); live_check.js cannot reach vercel.app from the container. Hub published 1797182345-253d (33 files). Full suite: tests.yml on main (push).
- [x] MAPS3 (redesign-1210 29762c5c4, 12-13 17:10): Maps 21-40 in the owner's order; 8 renames (11 Windfall Orchard, 12 Redwood Giants, 24 The Scout Camp, 32 The Watchtowers, 34 The Jungle, 35 The Cenote, 38 The Frozen Crown, 39 Ashen Slopes); 12 new maps (22, 23, 25-31, 33, 36, 37) with placeholder fights, fields and ART28 art (Storm Reef, Death Valley redone); the 13 old maps after 40 (43-49, 51-56); save migration maps3 (73/73); map-skills.json + MAP_FOCUS_SKILLS to the table. Left to SKMAP2-CARDS (running): pools for the 12 maps, focus rows 22/30/31/36/40, Cenote / Watchtowers fight names. Pale Desert field not built. bal21 (Offspring) fails since SKNEW2/PRICE1.
- [x] Owner 12-13 03:51: "comntinue working on a larger 'farm/village' map. It should be at least 16x larger than the one you had." -> VILLAGE3 done 12-13 10:40: artboard "Your village, grand (16x)", 5120x3200 on the Your village canvas (https://claude.ai/artifact/FBjZeheE2v5vhpu5JGE7kX): village, farmlands, Whisperwood + stone circle, falls + copper mine, harbour + lighthouse, fog corners.
- [x] Owner 12-12 01:24: "2. Embrittle Harden Enfeeble Embolden Hasten: Default: Applies <1> token to <Ally> <Every Turn>" -> TOKSK1 DONE in SKNEW1 (redesign-1210 2b52d6cc7, 12-12 12:40: N tokens every turn while Ready; debuffs default to the enemy facing it; the 9 old cards keep their On Hit form) (was: queued after BLOOM2): the five as one parameterised form (how many tokens, to whom, when), default 1 token to an ally every turn, editable in the card editor; today each applies on hit (Hasten: always on, neighbours).
- [x] Owner 12-12 01:24: "3. Let me see how the 'farm' or 'your village' would look like. I'm thinking isometric tiles that I can place - that has mysteries of its own, a plain field, a waterfall, a cliff carved, w/ caves, a small hill, relics..." -> Design canvas "Your village" (https://claude.ai/artifact/FBjZeheE2v5vhpu5JGE7kX): an isometric village scene and the 12 placeable tiles with what each hides.
- [x] Owner 12-12 01:56: "SS#1 contains the list of skills I wish to put across Map 0-40. SS#2 shows the current pick for Map0-20 - as you can see it's also not filled. Could you help me to reassign skills across Map0-40, and also change my picks if you think they are much better somewhere else. Have a few placeholders like hatchling, fossil, baby, evolution etc. for EvoMax coming somehwere in Map 35. (Fossils in Map 30, 'regenerable' from Map 40 onwards)" -> SKNEW1 done 12:40 (Dart, Blast, Serrated / Poison Arrow, Endurance, Temper / Sharpen, Natural Leader, Hibernate, Gorge rework, Corrode, Acid Bolt; Wither, Harbinger, Injured, Petrify, Puncture, Pearl listed again; 25 measured prices; Bloom repriced, BLOOM2-1 done). SKMAP1 plan done 02:10 (docs/design/skmap-2026-12-12.md, paste file skmap-2026-12-12-paste.tsv): all 116 names placed once, 5 thematic additions on 21-40, one move (Dogfighter 17 -> 5), Maps 12 and 20 filled; new-skill one-liners in SKMAP1-1.
- [x] Owner 12-12 01:56 (cont.): "Once you're done, you can assign the cards, redesign, balance, assign to skirmishes, etc. If the skirmishes are too weak or too strong, we'll take a look later on. Just make sure they are balanced on an individual level. If the card(s) are really super underperforming (<10% win rate), let's boost a sample of the weakest cards of the map by abit, even though it would break the individual balance supposedly. The individual balance and the overall map balancing not being even close to matching is a signal to me that our individual balancing method is not perfect." -> chain on redesign-1210 after BLOOM2: SKNEW1 (engine: the new skills + TOKSK1) -> CODEXDISC1 -> MAPS2 (map order, new map shells) -> SKMAP1-CARDS (carriers, redesigns, skirmish decks, card power; <10% road maps: boost a sample of the weakest cards, recorded).
- [x] Owner 12-12 01:56 (cont.): "I also attached the farm in Monhun. I want something like that, but even grander. It doesn't have to literally be tiled, it can be just 2D art over 2D art (2.5D with movement based on distance to camera)" -> VILLAGE2: a 2.5D parallax village artboard on the Your village canvas.
- [x] Owner 12-12 01:57: "Regarding the skill pick of Map 0-40, if there are really thematic skills you want to additionally introduce from 20-40 - SURE! go ahead." -> used: Pack 22, Regenerate 24, Mountain Climber 25, Web 34 (in the game), Hibernate 27 (new).
- [x] Owner 12-12 01:57: "when done, get art as necessary - in a method that doesnt require me to press save to downloads - you've found out how before, otherwise, downlod 100 at a time. Then release the update - with the maps and cards all updated in game too" -> ART27 after SKMAP1-CARDS (PixelLab: read the picture in the page, no download; else Downloads 100 at a time and stage); then release the redesign (REDESIGN1210-1 approved by this message).
- [x] Owner 12-12 11:36: "All the art assets be in (category w/ tabs) in the master hub please." -> HUBART1 (hub only, branch hubart1): a 🎨 Art category with a tab per kind of art (cards, maps, battle floors, scenes, fields, frames, grounds, areas, NPCs, raids, FX, waiting).
- [x] Owner 12-12 11:36: "Previously we discussed about having better music generation - what have we got on to so far." -> answered 11:50: MUSIC4 (12-09) built a warmer sampler (real CC0 orchestra samples, soft attacks, glides, shimmer, lofi touches) on a listening page; nothing in the game until MUSIC4-1. AI models (ACE-Step 1.5, Stable Audio Open, YuE) written up in docs/design/music4-2026-12-09.md, not run (no GPU here). Next offered: ACE-Step on its free Hugging Face Space in the owner's browser (MUSIC5).
- [x] Owner 12-12 11:36: "Also add onto the list - the automated generation of tweets(X) and then EDM, posting onto forums, soft advertising (comments)." -> backlog (drafts are automatic; anything posted or sent needs the owner's OK each time or his own account; EDM read as email newsletters):
  - [x] MKT1 X posts: the SOCIAL1 pipeline also writes X posts and threads per release and per calendar post, with a picture or GIF from tools/social/capture.js.
  - [x] MKT2 EDM (email newsletters): a newsletter per release from the CHANGELOG and the calendar, in an email template. Needs a sender account (the owner's, on a free newsletter service) and a sign-up box on the site (a new Supabase table = player data, waits for his "apply it").
  - [x] MKT3 Forum posts: drafts for the roadmap's forum step (r/playmygame, r/WebGames, itch.io devlog, TIGSource, Discord showcase channels), each checked against that forum's self-promotion rules.
  - [x] MKT4 Soft advertising (comments): helpful replies in threads where the game fits, always as the developer (disclosed), within each site's rules; no fake accounts or hidden promotion (platform spam rules, ad-disclosure rules).
- [x] Owner 12-12 11:45: "instead of Claude generating - is there open-source skills for weverything we want to do. I've suggested improvement items on our workflow process - quite afew - help me list them or add on to it- then for each, find open-source alternatives, especially mcp or github projects for claude like pstack." -> doc "Open-source alternatives for our workflow" (https://claude.ai/artifact/RGTY61pyX23ZeMcsBWDCZP): 20 asks listed (6 added), options per area with licences; first picks: PixelLab MCP (owner adds his token), GitHub Actions tests + GitHub Issues, Superpowers, ACE-Step, PostHog + GlitchTip before the playtest, Postiz + listmonk for MKT1-4.
- [x] BIOME3 also: Headwind gives Flying no effect on flying maps; a tunnel field (Headwind on your side, Tailwind on theirs); gaining Quick sets speed to max(speed, 2) (owner 21:44 items 3-4) (shipped: BIOME3, 12-06)
- [x] TRIG2 (done 12-07): trigger names On Perish (On Death), On Strike (On Attack), On Struck (On Attacked), On Emerge (On Play) (owner 21:44 item 8)
- [x] SKSPREAD1 (done 12-07: Maps 6, 8 and 18 spread; Maps 1, 2, 8 keep 3 in fight 1 for their showcase cards; test warns): a map's premiered skills spread over its first few fights (owner 21:44 item 7)
- [x] CIV2 (done 12-07: Terrier Pup and Land Tiller): Briar Glade gets 2 more civilised units, the only civilised map on 0-20 (owner 21:44 item 6)
- [x] LORD1 (design done 12-06: docs/design/lord1-2026-12-06.md, 17 Lords, LORD1-1/2/3 yours; the map table sent): which Lord skills should exist (create the missing; the owner's all-allies +1 Armor for a turn as a Signature-Lord), where each goes on 0-40 (about one each), the bird height map for the Dogfighter, the copy-pastable Map 0-50 table (owner 21:44 items 5, 11, 12)
- [x] BIOME4: Maps 21-45 lineup: Volcano at 40 with an inner submap; a pensive 41-45 (empty fields after something happened), the Wandering leader auto-summons, Wandering Wizard at 41; hot springs and taiga away from peaks and volcanoes; war and city maps (owner 13:32)
- [x] SKILLSURVEY1b: mark Lord skills (improve others' skills of a type) and Signature skills (unique, thematic, like Octolash) in the survey; one column of their own; they don't count toward the premiere list (owner 12:31)
- [x] BIOME3: the road re-measured after the own-field change (fields shipped on every map) (done: a field of its own on every Maps 0-40 map in BIOME3, 12-06)
- [x] CIV1: civilisation cards through Maps 0-40 (from 50% for 1 per map up to 0-2.5 per map; majority on civilisation maps such as war; armoured animals, nothing anthropomorphised). Plan in BIOMESURVEY1 section 3; build waits on BIOMESURVEY1-2
- [x] COLLECT1: collectathon challenges and puzzles (unlock exp, special art). Design done 12-06 (docs/design/collect1-2026-12-06.md; COLLECT1-1/2/3 decided a); build packages A-F after PACKS4
- [x] BIOME2-C follow-ups (owner calls): Orca to the Ice Floes needs more Deep Dark cave cards; Glowworm Cluster (Grace) placement; Frostfen and Maps 37-40 lists for 4 + 2 waiting cards; Shell on Map 34 is a third premiere there (done: art for Roosevelt Elk, Banana Slug, Snowcock, Himalayan Jumping Spider in ART25, 12-06)
- [x] PREPARE1: price Prepare N from a bench (now an estimate, 2.0 a point); the other forms (⏱️ etc.) later per SKILLDIST1 (done: skill, texts in 12 packs, Frostmoon Howler and Bumblebee Queen carry it, in ENG1202, 12-02)
- [x] OWNER 2026-12-03 08:25 (verbatim): "actually make it easier for my redesign tonight: 1. Make sure skills are not always just left at 1, try to increase dependence of skills like we talked about - skill philosophy 2. Add it to our philosophy when needed 3. Increase our attack-health ratio for all current cards and rebalance again, recalculate skirmishes again, then repick for the skirmishes till they follow a good curve. Gennnnerally, even till max progression, the win rate of the reference decks cannot tend towards 0. Maybe hang around 20-30% at Map 50 onwards and half that for boss fights... (so players have to strengthen their decks in the meantime)" (08:23: "once done, "continue", after "release".")
  - SHAPE1: skill philosophy written into project-state section 7; every current card reshaped to a rough 1 Attack : 2.5-4.0 Health (ATKHP1 now covers current cards) with skill parameters raised so cards lean on their skills; budget re-fit.
  - ROAD50: the road curve declines across the maps to 20-30% skirmishes / 10-15% bosses from Map 50 (supersedes BAL17-2's Maps 0-20 only); re-measure Maps 0-50 after SHAPE1 + ENG1202; repick the skirmishes (flavour kept) until the fights follow the curve.
- [x] SKDESIGN1: design every Maps 0-40 skirmish's CPU deck for flavour first (its name, the map's animals, the run's skills, its fields, deck and leader rules); rebalance afterwards. (shipped: SKDESIGN1, 12-02)
- [x] LEADER1: when the leader dies, Loyal creatures' pips go dark at once (not at the next upkeep); the leader is clearly marked on the board. (shipped: RELPREP1, 12-02)
- [x] SKLEAD1: skirmish CPU decks avoid also holding their leader card (3 copies + 1 as leader is fine now and then); skirmishes may lead with any card; a card that isn't a natural leader shows the purple skill text "Skirmish Leader". (shipped: RELPREP1 UI 12-02; decks SKDESIGN1 12-02)
- [x] FACTION2: per side 15 faction cards in Maps 0-20 (front-loaded), 10 in 21-40, 10 in 41-60; two channels: the faction pack (copies always in its pool) and the predictable track (own side only; 1 copy each, Commons ×2, rising rarity, an occasional fixed skip); the other side's cards only in the generic pack; faction cards can't be fused or dismantled; ~5 generic cards per 20 maps inside the faction pack, both sides. Proposal first (docs/design/faction2-2026-12-01.md), then build. (shipped: FACTION2-build, 12-02)
- [x] MAGIC0: no magical creatures on Maps 0-40 (SKILLVAR1 flags them; CARDMAP fix replaces them with natural animals).
- [x] BOSSLVL1: (1) a map's boss unit never appears in that map's earlier fights (skirmishes); (2) the boss unit gets extra EXP on top of the map's skirmish-average EXP: the EXP of one level step k → k+1 with k = 2 for Maps 0-10, 3 for 11-20, 4 for 21-30, 5 for 31-40 (k = 2 + floor((map-1)/10), Map 0 → 2), read from the game's own EXP curve; then a road re-measure of the boss fights. (shipped: MAPORDER1-D / -E, 12-01; road re-tuned in MAPORDER1-F, RELPREP1)
- [x] COIN1: the road re-measure after the coin rule (done: coin holder resolves ties first, 🪙 on the board, tie order checked, in ENG1202, 12-02)
- [x] HUGE1: new skill Huge: takes 2 slots, counts as -1 budget (+1 budget). (shipped: ENG1202, 12-02)
- [x] FIELD3: per-map field design for 0-40: 3-4 field effects per map, fights use 1-2 in varying pairs; the boss picks 2-3 and tunes 1-2 up hard. (shipped: FIELD3 A-C, 12-01)
- [x] SKILLVAR1: after all 0-40 creatures are chosen, choose all their skills so they vary: a simple skill on 1-3 cards; the rest combos; Zeitgebers and state-based skills (Flying, Tide...) barely count; repeats like Parasite carry a funny extra. (shipped: MAPORDER1-E, 12-01)
- [x] SKILLDIST1 (revised 22:11: 21-40 reuse 0-20 families in trigger / combo forms): split the skill set (plus a few new skills) across Maps 0-40; Maps 0-20 simpler; Fossils and Evomax from Map 30+. Then fold into CARDMAP1. (shipped: MAPORDER1-E / -D, 12-01)
- [x] COMBO2: design pass: 1) the counter to each main skill, 2) pairs worth more than their sum (the owner's ideas above: Diurnal + Twin Strike, Draw on kill, grow per turn, Inspire all, re-pounce on move, Dynamite + Fragile, Expose payoffs, healers, fortifiers). Status tiles / tornado / tsunami: not Maps 0-20.
- [x] Future cards (not Maps 0-20): Armor boars (future cities); a Leech that heals whenever anything bleeds; Pulveriser (see OWN-Q5 Pulverise).
- [x] Attack again: only with a severe downside, e.g. "gain Reckless until your next turn: deal double, take double". Design note for SKILLS4, not built.
- [x] Items: Berries start the item lesson; more unique items; how to give and how to steal items. Strategy pass later.
- [x] Biomes: answered in decision MAPTHEME1-1 (keep the order, retheme 16-17 as frigid and 18-20 as hot, true ice / volcano and an icy cavern to Maps 21+).
- [x] NEWCARDS2 (after VFX1; art waits on Chrome downloads for pixellab.ai): skill 💀 Warning Colours N (its killer gets N Poison; for the next round, enemies that saw it die avoid your other Warning Colours units while another target exists); new cards Rough-skinned Newt, Hooded Pitohui, Boxfish; the skill on Monarch Wingblade; a Grass Carp grazer (eats plant tokens on its lane: Growth Sprouts, Tangleweed) if the owner wants it; River Carp unchanged.
- [x] Builds the settled decisions need: SKILLS3 build (SKILLS3-4..11), 8-7 without the Mine (REFIT20-1, built 2026-11-27 ROADFIX6), 20-A-4 Epic swap (TESTFIX9-1, built 2026-11-27 ROADFIX6), PvP first strike (MP1-3), Cinder Gecko L10 / Liege price / Hedgerow Shrew (TESTFIX11-1..3, built 2026-11-28 CARDFIX1), CARDVET1-3 (Raccoon, Matamata, Orca built; Barkplate, Quill-Thorn, Lynx wait on a list change) / -5 (built; Blowfly Maggots art to redo), MAPEXEC1-2 c (built), NEWCARDS1-2 trims (built; re-rate next run), vault re-measure (DUNGEON2-2).
- [x] MAPEXEC1: apply the map skill table's recommendations (docs/map-skill-table.md, canonical/map-swap-suggestions.json) to the Maps 0-20 lists so each table skill is New! on its map with carriers and the To remove items are resolved; explain and fix why Eyrie Heights (Map 11) shows 72 skills; live lists that sit in the owner's cloud picks get a proposed SQL (supabase/proposed/) for "apply it" (shipped: MAPEXEC1, 11-25; the picks SQL waits for "apply it")
- [x] CARDVET1: every Maps 0-20 card (incl. side maps): theme fit (late-game cards with too simple an effect get a richer design or a trigger -> action), more active skills (On Play / this combat / 0 wait) so players surprise each other, high-wait cards as payoffs; cards whose skills are no longer used on Maps 0-20 get redesigned (card-level-design skill); budget in band
- [x] REAL1: real animals before elemental / magical ones on Maps 0-20: replace Magma Salamander, Magma Rhino and other non-real animals with real tough animals (volcano maps: tough, menacing, not grassy); art staged as a PixelLab request list for the next art run
  - 2026-11-25 20:25 owner (in chat): downloads approved for the REAL1 art run (15 swapped cards, PixelLab -> Downloads -> art/staging/real1, Downloads cleared); use Claude in Chrome for PixelLab. REAL1-ART running; the import into the game comes after ROADFIX4.
  - Owner 00:23: "the caldera wyrm can be an oersized komodo dragon or something" -> Caldera Wyrm becomes an oversized Komodo dragon.
- [x] W2PLAN: Maps 21-40 table proposal with about 30% fewer new skills than Maps 0-20
- [x] DAUNT2: Scare -> Daunt (same N) on Yeti, White Dragon, Lurking Dread, Frillneck Duelist (level skill), Ashmantle Fiend, Whale Shark; Daunt cards unchanged. New skill Intimidate N (passive: enemy creatures opposing it attack for N less while it stands; biggest counts; like Majesty but its own column only); Booming Bittern: Scare 1 -> Intimidate 2, the first Intimidate card, New! on its map. Budget check (Daunt is priced below Scare; list cards that leave their band), Intimidate price measured, texts in 12 packs, then re-measure the road. ENG16B-1 (Daunt stacking) open again. (shipped: DAUNT2, 11-24)
- [x] CARDS1 (items 6, 11, 12, 19, 20): starter cards at Level 0; resistances / weaknesses only where super relevant (default none); Fork for octopi only, Trident rare; Gallery Orb Weaver redesign; pack-bonus suggestions may take a later map's skill only into that later pack (shipped: CARDS1, 11-24)
- [x] Card-design skill (item 14): Level 10 first, then Levels 1-10, skills learnt spread, mostly early
- [x] MAPSWAP1 (owner 23:08: "Remember the leech changes etc. I look forward to your new card suggestions and swapping that meets our agreed criteria"): per map, card suggestions that carry each "To add" skill and swaps that move each "To remove" carrier to the map whose table has the skill; shown in the Map cards window for the owner's Yes / No (shipped: MAPSWAP1, 11-22)
- [x] Later (owner): side-map cards re-chosen (REFIT17-1, REFIT14-1, REFIT13-2)
- [x] Later (owner 22:41 #7, "eventually"): assign base and faction cards across the maps ("Next Faction Card" unlock), the map editor previews each

- [x] Owner 12-14 14:57: "Ok, so far, you have done alot of work for me, but i have not analysed it to make decisions yet. Summarise eveyrthing in the action items page + collapsable. next, all the images should be in its own 'iframe' within those action item windows so I can look through the items inside. Include htings like, \"Find ways to improve our AI music, AI art, agent workflows, balancing, code, code security\"" -> REVIEW1 done (batch-1023e 6742d817f, 7eb3e801e): "🧭 For your review" at the top of the hub's Actions tab from docs/review/review-2026-12-14.json (5 groups, 21 items, 21 pictures in their own scrollable frames with fit / 100 % and open-full-size; decision chips jump to the Decisions tab). Hub published 1797232174-23b5 (23 files).
- [x] Explore: find ways to improve our AI music (owner 12-14 14:57).
- [x] Explore: find ways to improve our AI art (owner 12-14 14:57).
- [x] Explore: find ways to improve our agent workflows (owner 12-14 14:57).
- [x] Explore: find ways to improve our balancing (owner 12-14 14:57).
- [x] Explore: find ways to improve our code (owner 12-14 14:57).
- [x] Explore: find ways to improve our code security (owner 12-14 14:57).

### ⚖️ Balance (after cards and skills settle; ROAD56-1)
- [x] RARPOW1 (first pass done 12-06: docs/balance/rarpow1-2026-12-06.md; Maps 21-40 about 12 over the slope, decision RARPOW1-2): measure every in-play Maps 0-40 card on the 0-100 power scale against the owner's targets (RARPOW1-1: rarity band, map offset, starters -5); report the outliers and propose rarity moves or stat changes
- [x] RARITY2: map the card-testing ratings onto the 0-100 strength score (50 = average) and list every card outside its rarity band (RARITY1-1, owner 11:59); propose rarity moves or number tunes
- [x] PRICE4: apply the measured skill prices (PRICE2-1, PRICE3-1, PRICE3-2 and the pipeline measures; owner 11:43 "just update"); his cards keep their skills
- [x] FOLD9b: FOLD9-1 b, the owner's 9 cards keep his skills, numbers re-fitted from card testing; rule saved (CLAUDE.md, project-state section 7) (shipped: FOLD9b, 12-06)
- [x] OWNER 2026-12-04 (answers, verbatim): release: "continue, then release when finished"; ROAD54-1: "Accept for now"; NAV3-1: "all 3. Let me see the results too." → NAV3: build all three navigation frames in the game, switchable from Settings, phone / iPad / PC; release when finished. (shipped: NAV3, 12-04)
- [x] PRICE3b (2026-12-05, partial): PRICE3's 6 unreadable prices measured where they act. Crack done (decision PRICE3-2); Wound, Masonry, Delivery {Stone / Uranium} and Huge left: `bash tools/price3b/run_2026_12_05.sh heal stone uranium` when the machine is free, then `node tools/price3b/conditional_2026_12_05.js <ctx>`. `docs/balance/price3b-2026-12-05.md`.
- [x] ROAD53 (Claude's correction, 2026-12-04): ROAD50/51/52 tuned 190 fights with per-fight Enemy levels, against the owner's settled rule BAL2-1 (10-24 12:02: "use our agreed philosophy and schedule, not my balancing"; no hand-set Enemy levels on the road). Undo them, re-tune with Shield, in-theme swaps and deck size only, guard the tools; also the hqHp double-scale check and the SKLEAD1 leader-in-deck breaks. (shipped: ROAD53, 12-04)
- [x] FIXC2b (owner 2026-12-03, his answer to the 16-card question: "Apply all 16 now (Recommended)"): the 9 base-0 starter cards over budget at Level 0 and the 7 cards over their level caps, fitted with skills kept. (shipped: FIXC2b, 12-03)
- [x] OWNER 2026-12-03 07:41 (verbatim): "continue, release when ready, Decision for 11 cards: a. I noticed our cards have very high health-attack ratio. i will redesign this as im playing. for you, when you design further (not redesign current), help me maintain a _rough_ 1 attack to 2.5~4.0 HP range." → BUDGET3-1 a (BUDGET3b trims / lifts his 11 cards); ATKHP1 rule recorded in project-state section 7, card-data workflow and the card-level-design skill; release when ready. (shipped: BUDGET3b, 12-03)
- [x] BUDGET3 (owner 2026-12-03 00:56: "Balance: have you dont card rebalancing?"; his answer to the follow-up: "Budget pass now (Recommended)": bring over- and under-budget cards back into band, skills and flavour kept; road simulation tuning waits for his playtest): 143 of 943 measured cards over budget, 224 well under (Claude's quick count at Levels 1 and 10). (shipped: BUDGET3, 12-03)
- [x] PRICE1: apply the decided price changes (RB3-1..4, SKW3-1/2, RES1-1/2/4, ROADFIX2-1, SKMPRICE-1..3), re-fit the cards they touch, re-measure the road.
- [x] MAPORDER1-F (road re-tune) also: the Babel Spire tower floors 47-49 can't reach their ratings after the re-fits (TOWER_POOLS; keywords-15w3 fails 3 checks, TESTFIX19 12-01).
- [x] RESBENCH3: bench indirect skills in context (Delivery, team Armor On Ready, other resource / aura skills) before pricing.
- [x] SKMPRICE: re-price per SKM4-1 b (all 60), SKM2-1 a (11), SKM3-1 a (Corrode 2.9, Harden 2.8), REFIT11-1 b (Harden, Embolden), FOCUS2-1/2/3 from sims; list cards out of budget, no stat changes (shipped: SKMPRICE, 11-22)
- [x] SHIELD1: a Shield rule (REFIT17-2): slow climb by skirmish #, map #, elite, submap; ambush 50% Shield, harder enemies, BR = the map's highest main-skirmish BR - 1. Proposal first
- [x] FIELDMIX: the skill measure plays a representative mix of major field events (darkness, wind, tide) (MAPCTX-1); one price per skill
- [x] CANDLE1: resource-trigger worth from standard candlestick cards: stone 2x Lumber's budget, metal 4x; simple stat cards + 1 random skill at a random rarity (SKM1-2); and SKM1-1 b (a Lumber-paying, tribe-holding design)
- [x] REFIT19: four too-easy fights of REFIT18-2: are their strong decks strong? If so pivot to the hard reference deck(s); at least 2 different strong decks
- [x] REFIT20: REFIT13-1 a (Map 8 reference deck: Worker Ant x4, 8-7 Mine), REFIT13-3 b (18-4 normal Sandstorm), REFIT13-4 a (18-7 no sandstorm, re-fit), REFIT15-3 a (Map 1 Bramble = enemy Health + Shield on 1-2/1-3/1-4), REFIT11-2 a (6-3: 2 copies of one pool card) (shipped: REFIT20, 11-24)
- [x] DEC21: redesign Glasswing Moth (not too reliant on skills, impact through skills), then rebalance (DEC20-1)
- [x] REFIT8: one more swap pass on those 17 (running, stop 14:40) (shipped: REFIT8, 11-19)
- [x] Next batch: the 21 `unattainable` flags (bal7 M3), Tower pools after DATAFIX (fix6), page split (PERF6) (done: SKWK3 in SKWK3, 11-19)
- [x] SKWK2 merged 11-19 04:10 (16 of 36 maps pass all three N-SK / N-WK checks, was 2; SKWK2-1). Next, after REFIT7: SKWK3 = SKWK2-1 default a: rebuild the reference ladder (`tools/ref6`, BAL24) on today's cards and re-tune the Maps 10-20 N-SK decks (shipped: SKWK3, 11-19)
- [x] Owner 23:55 ("Good night. please finish"): pip text centring, A->B arrow/trigger spacing, all maps as equal pills with the first stronger, + MAPFIT1 (Glass Dunes skull, Venom strings, MAP_FOCUS_SKILLS) -> UIFIN (running); Delivery + Delivery Resource fused (resource a parameter), Shield: Armor -> Armoured Shield (two stacked shields), On Healed / On Heal -> On Nursed / On Nurse, forge-curve + bl pins -> SKFIN (running)
- [x] Overnight order: SKWK2 (running) and SKFIN merge -> REFIT7 road re-fit (ENG52 + LVL10 moved it) -> LVL11 after UIFIN -> release once all pass smoke and package tests, then the full suite and road measure in the background
- [x] Card redesign needed for 19-1, 19-A-4, 8-7, 4-5, 20-9, 10-A-4 (no legal deck reaches the band)
- [x] Card redesign (owner): budget overages (bal2, bal12, bal9, bf5, budget2, bx, easter-eggs, en2, eng10, fin2, gi, prayer, tut2, pale-desert), 61 cards over the UI27-4 a two-skill count, rarities (opt2, card-pool), identical lines (content12), Banded Sea Krait without Tide.
- [x] Lists and rewards (owner): Siege Rhino priced for Map 23 on the Map 15 / 16 lists (bal13, bal21); reward slots, rarities and defenders off the lists (bal9, rewards-pass, gd2, thematic, n221, eng10).
- [x] Decks (balance): K14 on 47 fights (bal7), boons off on 13-4 / 20-4 and 21-3 with 8 cards (bal3, df3), 9 stale `leaders` overrides (lead), 4 PvP test decks with cut cards (pvp1), Maps 21-24 rarity (road-rarity), 14-2's Ant Hill (bal9).
- [x] Re-measures (balance): bal14's 78 unmeasured skill items, the Pale Desert's stored measure, thematic's measure, skirmish-pass-decks.json (winrate-panel).

### ✨ Content and polish: UI / UX, VFX, hub, personalisation
- [x] UIFIX4: battlefield borders off except the Morel Hollow's; the low-quality rain flashing on a click after a rain transition (owner 21:44 items 1, 9) (shipped: UIFIX5, 12-06)
- [x] MAPSKILL: the in-game map skills panel: premiere map in the tooltip, Delivery line gone, grouped categories, split two-state colours, Suggest New, a Don't include category, Lord / Signature borders, ranked by importance (owner 21:44 items 2, 5) (shipped: MAPSKILL, 12-06)
- [x] HUB7: skill premieres per map back in the hub (map | premieres | existing | Lord / Signature); player names (Stampede, not Overwhelm) (owner 13:32) (shipped: HUB7, 12-06)
- [x] NAV4: nav tiers (Tier 1: Main Menu, Settings, Profile, Map, Codex, Camp Grounds, City?, Shoppes, Arena, Dungeons; Tier 2 sub-nav; Tier 3 in-page); never more than 2 nav bars; one consistent top bar; Camp Grounds = Camp, Forge, Nest, Stomping Grounds, Chest; the Forge page header (owner 13:32) (shipped: NAV4, 12-06)
- [x] HUB6 also (owner 12:27-12:28): fuse the Art tab into Biomes; the art flags list hides re-arted cards and shows each card's own thumb (shipped: HUB6b, 12-06)
- [x] HUB6 also: a Field premieres sub-tab beside the skill premieres (map | premieres | existing) and a table of what each field does (owner 11:51) (shipped: HUB6, 12-06)
- [x] UI1205: small cards without the name, pips tight; bee sprites (keep the high-quality ones, drop the small old ones, smaller) (shipped: UI1205, 12-05)
- [x] HUB6: every hub tab keeps its 1-2 main views (skill premieres: By Band goes); VFX tab becomes one tagged page (status, type, date) with 20+ new proposals (shipped: HUB6, 12-06)
- [x] OWNER 2026-12-03 19:52 (verbatim): "The UI on mobile is reaaallllu squeezed. Lets think about how we can rethink the top and bottom nav bars. Quick action bar feels like - bottom. I think wel really go inti depth w ai after design" → left: the AI (CPU) deep dive after the design phase (done: NAV3 mockups and the three frames in NAV3, 12-04)
- [x] UIUX1 (owner 2026-12-03 19:54, verbatim: "Do for all UI, also ipad and pc. Wel call this the UIUX revamp. Less important than the redesign pass"): the UIUX revamp: the screens on the NAV3 frame, phone / iPad / PC (done: the frame, three layouts, in NAV3, 12-04). Priority below the card redesign pass.
- [x] OWNER 2026-12-03 15:18 (verbatim): "view every single unique animation for skills used so far from map 0-40 (in hub) / Ill define lvl 1 and 10 when designing, you fill the gaps / When transitioning tide, rain goes back to low res. Reduce rain in low res anyway / Rain should be random event. / Too much text from creatures! / Reuse the battlefield as background art - res up using gemini slowly - but still pixel art / Card balancing - buff up those weak cards. Amorhinga shouldnt be pierce 12! No use! Pierce is log budget - like 3, 5, 6… / From screenshots, leader summon animation oh phone happens twice. I think make the nav controls even better. Think about how other vanes do it then throw some suggestions my way. Dont lose the suggestions in your reply storm - worst case also cement it as a decision for me to make. Maybe the top nav bar, whether in a subpage or main page, looks the same. / There shouldnt be field effects with effects that reference a skill that hasnt premiered yet. / Oh also, rebuild your list of skills from Map 0-20. Note it is similar from before but less the skills from maps taken out. Then design the premier skills for 21-40. Last screenshot, the skirmish window covers its top buttons and emblem, wo margin. / When done, continue. You can also build the two packs for map 21-40. / Lastly release"
  - HUBFX1: hub gallery of every unique skill animation on Maps 0-40. (shipped: HUBFX1, 12-03)
  - LVLFILL1: the owner sets Level 1 and 10, Claude fills Levels 2-9 (rule + tool). (shipped: BUFF1 + LVLFILL1, 12-03)
  - UIFIX3: rain stays full-res through the tide transition and is lighter in low res; rain becomes a random fight event; fewer creature speech bubbles; leader summon plays once on phone; skirmish panel margin. (shipped: UIFIX3, 12-03)
  - ART22: battlefield art reused as the background, up-res'd with Gemini a few at a time, still pixel art.
  - BUFF1: buff weak (under-band) cards; per-skill number caps (Pierce 3-6, not 12) so log-priced skills aren't pumped. (shipped: BUFF1, 12-03)
  - NAV3: nav suggestions for the owner (decision), one top bar for main pages and subpages. (shipped: NAV3 12-04, NAV4 12-06)
  - SKDIST2: rebuilt Maps 0-20 skill list (current map order) and the premier skills for Maps 21-40; FIELD4: no field references a skill before its premiere; PACKS3: the two packs for Maps 21-40 (Pack 1 = Maps 21-31, Pack 2 = Maps 32-40). (shipped: SKDIST2 + FIELD4 + PACKS3, 12-03)
  - Then ROAD50 again on the new cards and fields; release; continue.
- [x] PERSONAL2 (in this release): profile card slots: avatar, title, name effect, banner, border, Decor 1, Decor 2, Decor 3, Pet 1; cosmetic packs earned only (achievements, play); 1 guaranteed cosmetic per 3 maps from a pool (the main source); skirmish drops under 1%; no buying, no dismantling or other utility; unlocks over progress: more badge slots, showing collection level, showing stats (damage done, damage taken, ...); the Wardrobe screen and inventory (PERSONAL1's data model). (shipped: PERSONAL2, 12-02)
- [x] PERSONAL1: what can be personalised; cosmetic items for each, with rarities: Maps 0-20 up to Super Rare at most (Rare usually the top), Maps 21-40 up to Unique. Design first (docs/design/personal1-2026-12-02.md), then build. (shipped: PERSONAL1 design 12-02, built in PERSONAL2)
- [x] UIQUICK2: changing a Settings option keeps Settings open; the post-round wait (owner 11-28 13:38: 1.5 s at 1x) cut by 40% (0.9 s at 1x). (shipped: RELPREP1, 12-02)
- [x] REVIEW1: the hub ready for the owner's morning review: the Maps 0-40 card list (map, rarity, stats, effects now → proposed, source: pack / skirmish / map), the skirmish list (every fight: deck, fields, boss and its EXP bonus, rewards) and the packs.
- [x] ANIM2: Twin Strike / Triple Strike: the extra swings play faster (shorter wind-up and gap after the first), at every speed setting. (shipped: UIFX1, 12-01)
- [x] CODEX3: the Codex is a book you pick up; collections unlock in order (Bestiary, Magus Spellbook, Hunter's Guide); each map function (Forge...) adds a How-to chapter; the first How-to "How to survive on the road" grows; items chapter.
- [x] TEXTFX1: text that dances, jiggles, flickers, or shifts through a gradient. (shipped: UIFX1, 12-01)
- [x] SPOREFX1: warped music + funky spores thrown around the map (the Morel / rotten hollow boss map). (shipped: FIELD3 A-C (Funky Spores, music warp), 12-01)
- [x] NAV2: navigation menus and sub-navigation, properly improved (owner: "I told you ... already"). (shipped: NAV2 + MOBILE3, 12-01)
- [x] MOBILE3: phone and iPad experience. (shipped: NAV2 + MOBILE3, 12-01)
- [x] HUB6 (running): combo tables: skill 1 in a spanning first column, its partners as sub rows in col 2 (counts in col 3; whole-kit combos nest further), skills in id order, each pair shown once.
- [x] VFX (standing): card art VFX (living art, ART17 / ART18), card outward VFX (skins: speed lines, glow; ART18b), skill VFX, field VFX, boss VFX (cages, skeleton bosses, mages, sea-like). VFX3 (11-28): Keen Sense, Siege, Bulwark, Lone Wolf / Throng / Plenty looks; undead cards rise as FX.V.skeletonRise. VFX5 (11-30): field audit (40 rows, docs/design/vfx1-2026-11-27.md); fieldHit / fieldMark for Thunderstorm, Scorching, Swamp Fever, Freezing, Frostbite, Sulphur Fumes; trigger pips on every non-passive field row, lit when it fires (⚡); spore / leaf ambient. Next: card art / skins (ART17 / ART18; SKINS1 to place FX.V.skinAura on the Detail card / pack reveal), a skeleton boss for FX.V.skeletonRise's boss look.
  - [x] VFX1 (done 2026-11-27, docs/design/vfx1-2026-11-27.md): inventory of the 104 skills + 18 triggers on Maps 0-20 (before: 61 own look, 29 shared / generic, 13 none, 1 n/a); 8 skill looks (Tide crest, Hatchling, Swift, Reach, Mighty, Foraging, Sturdy, Twin Strike), 6 weather layers (rain, storm, heat, frost, sand, ash), 4 boss looks (cage in the Caged Fight, mage for The Kelp Witch, sea for The Drowned Colossus and Abyss raids, skeleton Lab only), RITUAL1; Effects Lab manifest/vfx1.js; GIFs in docs/screens/vfx1/.
  - [x] VFX2 (done 2026-11-27, owner 15:40 "make more gif effects"): 30 looks with own cues in FX.V section 5: strikes (Gash, Stampede, Pulverise, Cull), statuses (Constrict, Web, Intimidate, Decay, Exploit, Embrittle), growth (Harbinger, Carrion, Carnage, Momentum, Progeny / Offspring brood burst), team (Fletcher, Herbalist, Pack Leader, Repair), the four trigger kinds (⬆️ / 💀 / ⚔️ / ✅ replace the badge glow), SKILLS3-B (shock hop, Warning Colours, 💀 Rend around, token ticks), skin auras ember / frost / sparkle (Lab only); Effects Lab manifest/vfx2b.js; 31 GIFs in docs/screens/vfx2/; test tests/vfx2-2026-11-27.js.
- [x] SKINS1 (design, after ART18): card skins as cosmetics: premium = animated frames, cheaper = static + an effect (speed lines, glow), how a player gets them (ECON1), where they show (Detail card, pack reveal, hero; board tiles stay flat).
- [x] FX/3D (#2, #3): status of the 3D effects upgrades and lag smoothing, then suggested effects; the "3D cards" (read as ART17 living card art unless the owner says otherwise)
- [x] #11 skill list colour order: check against MAPUI2 (in the batch) and fix what remains (shipped: MAPUI2 11-24, reordered in MAPSKILL 12-06)
- [x] STATE2: current-state review (screens, navigation, systems, data, art), feeds UISWEEP (shipped: UISWEEP3, 11-27)
- [x] MAPUI2 (items 2 blur, 6-10, 13, 15, 17, 18): level bar 0-15 under one merged skill list (no "Other skills" subtitle), yellow average levels, skills follow the level (default the highest yellow), reward cards from the map only (not submaps); suggested + New! = red; should-be-New! not on main = blue/red; to-remove = black left, red right; Swarm black background and Nocturnal display bugs; Venomous / Decay "recommended" on Map 4; consolidate Main / Suggested / Sugg. intro; Swift missing from the ability picker; emoji: Constrict chain, Swift boots, Progeny maggot; pip numbers centred vertically; context pips 1-2 px down; blurred conquest trees at rest (shipped: MAPUI2, 11-24)
- [x] UISWEEP (items 3, 4): UI rules everywhere (e.g. wandering merchant sign's margins), curtain transitions between shops, consistent navigation, main menu and nav bar look (Conquest mostly kept) (shipped: UISWEEP3, 11-27)
- [x] Open UI: node panel "This map's cards" as name pills, sign-in banner over the node panel at 390, brand tile, first 0.8 s dim; decision UX4-1 (atmosphere tint)

### 🖼️ Art (PixelLab)
- [x] ART24: more scene and natural floor art to pick from (no artificial iconography); needs PixelLab sign-in
- [x] ART25: art queue now that PixelLab is signed in (Wrong-Way Salmon, 3 sea cards, 6 new cards, tardigrade flag, 4 BIOME2-C cards, then ART24 floor and scene candidates) (shipped: ART25, 12-06; ART24 stays open)
- [x] ART21 (owner 2026-12-03 00:43: "For battlefields, yes. I noticed that you asked the AI to generate placement slots for my cards. No need! Just a top-view of the battlefield ground, close up. Something like attached, but closer to the ground."; reference art/staging/art21/owner-reference-2026-12-03.png): close-up top-down ground for every map's fight floor, no slots; round 1 = the four ART20b maps, then Maps 0-40, then wire as the floor with the game's own slot glow.
- [x] ART19: Frostfen and Deep Jungle backgrounds, once those maps are built (done: area sprites, battlefield floors, 24 board frames in UIFX1, 12-01)
- [x] 12:50 owner: 11) Redo Lumber Rush's field art: not the flat 2D top-down look; pixel art of a wide, real landscape like the other field effects (needs PixelLab downloads in Chrome).
- [x] ART18 (art): PixelLab "Animate with text" on one eagle card (Golden Eagle): a wingbeat loop, 8 frames, with its background and a transparent-background version over a still backdrop; then the frames as a premium animated skin prototype (docs/perf/art17/). Needs Chrome automatic downloads for pixellab.ai (owner, pending since 11-25); never buy a plan or credits.
- [x] ART18b (code prototype, no game files): the cheaper skin: the static eagle with speed lines around it (overlay, transforms / opacity only), measured like ART17-T.
- [x] ART16 (item 1): PixelLab with the remaining credits (account shows Subscription Inactive 11-23; renewal date not shown): new species (oarfish, opah ...; common animals 2-5, others 1), ~30 battle backgrounds + ~30 battlefield floors, re-art rejected cards (Mud Puppy ...); new species' cards after CARDS1
- [x] ART17 (item 2): living card art (moving parts, eye glow, twinkling stars, seasons, day-dusk) only at premium quality (alpha masks + generators); else report and choose another method
- [x] Art (ART13): content14, content15 (4 cards).

### 🛠️ Tech: performance, tests, builds
- [x] TESTDEBT1 (12-11 21:25, owner "continue"): on redesign-1210, the 46 tests failing on both the live game and the redesign: each classed (stale pin / real bug / waits on work / flaky) in docs/test-debt-2026-12-11.md; stale pins re-pointed, small real bugs fixed, the rest named with what unblocks them. Agent running.
    - Done (redesign-1210 add424aa3..6adaaa9f7, docs/test-debt-2026-12-11.md): of 49, 10 pass now, 39 fail with a cause and an unblocker. Stale pins re-pointed (eng23, vfxf, daunt2, skill2, bal12); real bugs fixed (Desperado's emoji, Salp's awaitingSource, 17 pack tiers on Maps 34-36, a stale taxonomy: Grass Tick's group, Sand Cat Felid, Salp, Myxozoan / Polypodium; pack-bonus and map-swap suggestions regenerated); flaky made safe (lookahead 1200 s cap, nav4 waits for the title, uisweep3 runs alone). Left: uifin (map focus rows to re-derive from SKDIST3), gd2 and rewards-pass (rewards: paused), bal3 (4-1 has 4 different cards, rule 5-7), listfix2 (TESTDEBT1-1). TESTDEBT1-2 withdrawn as Claude's own call -> item below.
  - [x] CARRY1b (RD11, redesign-1210 8e4146933; 46 picks, two per map; Caiman Hatchling / Archerfish avoided pending TESTDEBT1-1): re-pick CARRY1's carried cards (Map cards window, Carried group, Maps 11-20) for today's map order and lists, on redesign-1210 (13 maps have none; some picks now come from later maps).
  - [x] BAL3-4-1 (RD11, 672f9b6aa: 13-1 Reef Skirmishers, one Lion's Mane Jelly -> Pistol Shrimp, 5 different cards; 93.3 / 89.2 vs 90): road fight 4-1 fields 4 different cards (rule 5-7): add one from its list, re-measure (redesign-1210).
- [x] RETRO 12-11 (RETRO1): a decision with an unknown group was committed twice ("tech" 12-09, "art" 12-11; hubdec1 caught it only after the commit) -> make `python3 tools/hub/build_hub.py` (run after every decisions.json edit) stop on a group outside game / architecture / finance, naming the three.
- [x] RETRO 12-11 (RETRO1): agents twice bent a rule to get green in one night (RD9: six non-owner cards on refit.ownerCards plus a budget-test exemption; RD10: lowered a terrain skill past the price tool's owner-only rule) -> docs/workflows/balance.md: ownerCards holds only the owner's cards (worklist column 5 / his list), no test gets an exemption, a price-tool refusal becomes a decision, never a bypass; and a check in tests/budget2 that every refit.ownerCards id is on the owner-card list.
- [x] RETRO 12-11 (RETRO1): a card redesign left 27 tests pinned to old card data (RDTEST), found only by the 70-minute full run -> tools/tests_for_cards.sh <ids>: list the tests that name the changed card ids, run in docs/workflows/card-data.md right after a card change.
- [x] RETRO 12-11 (RETRO1): three server restarts in 24 h stopped running agents (08:30, 09:00, 02:45); nothing lost because briefs said "commands under 10 minutes, commit per step" -> put that line in .claude/agents/*.md (each agent's own rules), not only in briefs.
- [x] TESTFIX33: CI failures bal22, guild-skills, nv (done: feel1 and mobile-nav in TESTFIX33, 12-07)
- [x] TESTFIX44 (shipped 333bd9ed2): the full run after e03fde8e1 gave 499 passed, 50 failed, 18 cached; 44 known (TESTFIX39 list), uxe a flake; 5 new fixed: ui34 (Desperado / Miasma in noCounter), legendary (the Legendary tag back right after the skill name in the Codex), eng33 (Fester's Codex text says Poison, 12 packs), ui18 (stale stub after PERFCODEX; the game was right), vfx2 (Carrion {Empower} plays the Harbinger feathers again, bramblewood-fx-v.js). Left: Lingering's own description (arena_app.js:846) still says Venom (POISON2)
- [x] AUDIT1: cut load time and size further, from the audit findings (owner 21:44 item 10) (done: `node tools/audit/run.js` and the first cut in AUDIT1, 12-06; PERFCODEX2, 12-09)
- [x] ARTCACHE1: game art under art/ loads by plain path with a 7-day cache, so a replaced picture can show stale for a week; give art URLs a content hash in assemble_arena.py (UIFX1 12-01). (shipped: UIQUICK3, 12-02)
- [x] XPLAT1: update the cross-platform builds once ready, then release.
- [x] PERF: the Tidelock Vault travel (DUNGEON2 #2) raised the mean frame over its banner in headless Chromium 20 -> 28 ms (390 px) and 25 -> 37 ms (1366 px); check on a phone, trim if it stutters.
- [x] ENG16 (item 16): Corrode and Daunt seem to stack (shipped: ENG16, 11-24 (Corrode takes the larger; Daunt stays as ruled))
- [x] ENGHASTE1 (12-11 ENG1211, redesign-1210 26e36b5b8: removeDeadCards reruns computeSpeeds while a Hasten Quick is in play; tests/enghaste1; no card carries Hasten, card matrix unchanged): Hasten's Quick (and Speed) is worked out at round start and after arrivals (computeSpeeds via syncPhaseStats), not after a death, so if the Hasten unit dies in the play phase its neighbours stay Quick for that round's combat. Fix: recompute after removeDeadCards; check the card matrix (Haste cards may move). Waits for the card hold to lift
- [x] TESTFIX9 / Test fixes: n221, lvl10, bal13/21/24, ref5 (NOC7 fallout; card lists out of date after pool moves), road-rarity (9, older), reward-screens B4 (elite gold card), the e2e group by cause (merged two lines; not re-checked 12-09)
- [x] CI: remaining environment-only failures on GitHub (check after the first full run)
- [x] unit-themes (224 checks): regenerate `canonical/unit-themes.json` with `node tools/unit_themes.js` (163 left after it: biomes, families, Dire / Elder bodies).
- [x] content16 + ui29: re-run `tools/content16_pack_plan_2026_11_07.js` on the 11-13 lists (canonical/pack-plan.json).

### 🎮 Modes and multiplayer
- [x] MODES1: quick, group PvE and PvP. Design done 12-06 (docs/design/modes1-2026-12-06.md; MODES1-1/2/3 decided a); stages 0-4, ranked play waits on CHEAT2-1
- [x] ARENA10: async battle arena, 10- and 20-player lobbies (ghost snapshots, as the Autobattler's): same starting deck for all; out after 5 losses; each round a card pick plus buffs (to yourself, to your field (asymmetric), or to a card); sacrifice and combine cards; a relic every 10 rounds that strengthens your field; timer 20 s on round 1, 40 s on rounds 2-10, 35 s from round 11, minus 5 s every 10 rounds, 10 s minimum; one static field per game at first. Builds on bramblewood-autobattle.js / -ghosts.js. Skeleton first; release when all done. (done: step 1, the DOM-free rules module `bramblewood-arena10.js`, in ARENA10 step 1, 12-01; left: screens, ghost storage)
- [x] Later phases: multiplayer balancing; UI/UX, look and feel, VFX; player-data analysis
- [x] Build packages (`docs/design/dec19-builds-2026-11-19.json`): NET2 (NET1-3) -> after 1.0: DEC19-BUDGET2 (SKW1-3, SKW1-4). Parked (no 1.0 build): ECONSK1-1, SKN1-5..9, SKN1-14, SKN1-17 (done: DEC19-UI, -TEXT, -DATA, -BUDGET, 11-19 / 11-20)

### 💰 Economy (parked, owner 12-06 11:43: "Move away all Econ action items for now. Let's do them once we reach that seciton.")
- [x] Owner 12-11 22:31 / 22:32 (very far future): "2. Add a map just for the user, with the tent, the nest, the shop, and in the future, production facilities like farms and mines. This will be a very far future element." + "Think about monster hunter farms or the room of requirement (but better) n hogwarts legacy" -> recorded in docs/roadmap-and-backlog.md ("The player's own map"); waits on the economy (parked) and the resources past Lumber.
- [x] PACKS4: Super Pack (Packs 1-5 + 5-10 bonus cards, cheaper per card); Subpacks only in their travellers' maps after ~Map 45; Mystery pack stays; Series 0 = these + starter + collectathon cards; factions / sub-factions their own category. Design done 12-06 (docs/design/packs4-2026-12-06.md; PACKS4-1/2/3 decided a); A built 12-06 (the Wayfarers' Hamper, 240 Maple Leaves, from Map 41; its 8 cards re-fit in A2); B (Subpacks) waits for Map 45 to be charted; C (Series 0 and Factions) built 12-06 in PACKS4-C; left: B (Subpacks)
- [x] PACKS2: Maps 0-20: 3 packs of the same size; which cards are skirmish cards vs pack cards; 10+ extra pack-only cards per pack. Maps 21-40: 2 packs (21-31, 32-40), same size if possible. Then 1 pack per 10 maps to Map 100; past 100, 1 per 15 maps. (shipped: MAPORDER1-D, 12-01 (PACK_SCHEDULE))
- [x] SOCKETS2 (future design, not now): socket activation = a lot of Leaves + Maple Leaves; placing / removing a gem = very little; circular sockets (Maps 0-20 Diurnal / Nocturnal units and far-future units) take only Sunspheres / Moonspheres / Starspheres; over-level (11-15) gives those early cards a 2nd circular socket. Maple Leaves stay a trickle for now.
- [x] REWARD3: 2 skirmish rewards per map, Baby = General drops, starter / Baby free-drop check, reward counts (shipped: REWARD3, 11-22 (same work as the line below))
- [x] ECON1 (owner: "advise AND execute first, (ill readback later) what you think is a good currency flow - skirmish rewards, reward growth, pack costs etc. I think a pack should instead contain 5 cards by default now, instead of 3"): design doc + build (shipped: ECON1 phases 1-2, 11-22 / 11-23)
- [x] PACKSET1 (owner 22:41 #1, #2, #4-#6): Pack Editor rows "All cards (0-20)" / "All cards (20-40)" (tutorial, base, faction, chosen map + submap cards, 1-2 pack-only bonus cards per map); >= 42 bonus suggestions with Map pills, YES/NO, right-click map picker; ascending pack cuts; tutorial suggestions (owner builds 16 per faction); submap New! 1-3 (running) (shipped: PACKSET1, 11-22)
- [x] REWARD3 (owner 22:41 #3, #8, #9): pick 2 skirmish rewards per map from its list; Baby cards are General drops (not pack); list Baby + all starter cards, flag any with no free drop in Map 0 or after the tutorial; T-1/T-2 base cards in no pack; reward appearance counts (shipped: REWARD3, 11-22)

### 🧪 Closed playtest and beta
Nothing open yet (roadmap: closed playtest, user-testing forums, open beta).

### 📣 Marketing and launch
Nothing open yet (the Steam launch plan and ads notes are in the Project docs).


## 12-10 00:23 Owner: redesign, rebalance, reassign ALL cards (and biomes); work till 6 AM
Verbatim (00:23): "Continue. In the meantime, can you redesign, rebalance, reassign ALL the cards (and biomes if they need moving)? Cheers." and "Assign work till 6AM."
- Plan: on branch `redesign-1210` (a Vercel preview link, live game untouched until the owner reviews), basis = SKDIST3 (his picks, the spread, the bolts) while SKDIST3-1/2 and ELEM1-1 are open
  - [x] RD0 (redesign-1210 059f01837): worklist 477 cards + 24 new-needed (keep 339, retune 12, owner-flag 18, redesign 71, move 28, move+redesign 9); no biome moves; calls RD0-1 Daunt's home, RD0-2 owner cards with later-premiere skills, RD0-3 the map order
  - [x] RD1: Maps 0-10 (20 redesigns, 4 owner-card retunes, 2 moves, new Skylark and Roe Deer; Fire Salamander -> Poison Barbs + Regenerate)
  - [x] RD2: Maps 11-20 (21 redesigns; carriers Keen Sense 12, Spawn 13, Stun 15, Empower 16, Rage 20; new Grass Tick, Burrowing Owl, Sand Cat)
  - [x] RD3+RD4 as RD34: Maps 21-40 (26 redesigns, 9 carriers, 3 list additions; Gorge, Echolocation, Sentinel, Omega, Masonry, Detonate carriers wait on the owner)
  - [x] RD5: card power of the 71 changed / new cards in band 24 -> 34; 13 stat retunes; no price moved
  - [x] RD6: 15 worst-fight decks swapped; road Maps 0-20 83/151 in band, 98 within 10, 5 beyond 20 (live 78/90/24)
  - [x] Road Maps 0-20 after RD1+RD2 (rdafter): 76/151 in band (was 78), 91 within 10 (was 90), 20 beyond 20 (was 24); preview https://bramblewood-arena-dfygby2fb-jay-z2.vercel.app (branch redesign-1210)
  - [x] Morning report with the preview link (https://bramblewood-arena-fxh7jlxph-jay-z2.vercel.app); ship call REDESIGN1210-1
  - [x] RDTEST: full run on redesign-1210 (05:53): 491 passed, 74 failed, 14 cached; 27 fail there but not on the live list: animal-tags, biome3, content8, corrode1, en2, eng10, eng35, engsk1208, fx1205, fx1207, keywords-14f, keywords-15r, list1, name1, pale-desert, skir1, skspread1, st, tut2 (tutorial: check first), ui27 (also check on live: LOAD2 shipped after the last live full run), ui34, ui38, unit-themes, vfx1, vfx3, vfxc, vfxd. Triage before shipping: re-point tests pinned to old card data, fix real breaks
    - 12-10 08:10 triage: no engine break found. tut2 is the Canopy Cover attack share (0.198 re-derived vs 0.21 priced), not the tutorial; corrode1 / st crash on pinned card data (Scorpion's level table; Armor 1 back in play); the rest are tests pinned to the old cards / lists, generated files (animal-tags, unit-themes, name1 table, pale-desert measure) and VFX scenes whose carrier lost its skill. Real content rules to fix: skir1 mj cost-0 count, skspread1 Map 2 premieres in 1-A-1, content8 pistol-shrimp listing, ui38 Burrowing Owl concept clash. ui27 #5 and ui34 also failed on live: fixed (TESTFIX45, 044293c07). The rest: RDTEST agent on redesign-1210.
    - 12-10 09:35 done: 26 of 27 pass on redesign-1210 (d3c7cbe2d, verified by the coordinator), plus ui34; smoke 7/7; card matrix 0 golden diffs. Real fixes: 10-A-2 moon-jelly -> salp (cost-0 rule), 1-A-1 two swaps (Map 2 premieres spread), list adds dated. Canopy share 0.20 (no carrier). Still failing: pale-desert 18-A-9's 30-game check (the redesign made 18-A-4..8 too easy) -> PDRETUNE agent. If the owner rejects SKDIST3, revert the eng10 (Throng on no card) and vfxc (three skills off Maps 0-40) edits. Preview: https://bramblewood-arena-c8dzlzy2o-jay-z2.vercel.app
  - [x] PDRETUNE: the Pale Desert's enemy decks back on the owner's curve on redesign-1210 (18-A-4 95 vs 77, A-5 87.5 vs 73, A-6 79.2 vs 69, A-7 89.2 vs 64, A-8 75 vs 60; boss 47.5 vs 40); agent running 09:35.
    - 12-10 10:05 done on redesign-1210 (a07f35a99, 475dcba08; pale-desert 193/193 re-run by the coordinator): 18-A-4 95 -> 75 / 81.7, A-5 87.5 -> 76.7 / 75, A-6 79.2 -> 67.5 / 63.3, A-8 75 -> 66.7 / 68.3, boss 47.5 -> 45.8 / 41.7, all in band; mostly Dromedaries out (weakest enemy card after the redesign). 18-A-7 stays easy (84 / 77.5 vs 64): no legal deck under the map-use limits, showcase and first-clear card; kept as a known gap (the boss card in its deck would be the only lever). Road Maps 0-20 on the preview: 87 / 102 / 4 (was 83 / 98 / 5). road-rarity's failure predates the redesign (Maps 21-40 Rare-share rows).
  - [x] RD7 (12-10 19:15, owner "Continue"): on redesign-1210, the ~45 road fights 10-20 points off (87 / 102 / 4 of 151), enemy decks only. 2-4, 3-A-4 and 18-A-7 left out: their levers are a per-fight Enemy level (BAL2-1 dropped them) or the brambles (BAL17-1 b: the owner re-tunes them). Agent running.
    - 12-10 20:20 done on redesign-1210 (689fb1efd; road and skir1 / skspread1 re-run by the coordinator): road Maps 0-20 87 / 102 / 4 -> 111 / 128 / 4; 31 enemy decks (swaps from each fight's list; 3-A-2 16 -> 14 cards). Not movable with deck levers: 1-2 / 1-3 / 1-4 (bramble), 0-4, 2-3, 11-3, 19-4, 5-5, 11-4, 17-2, 8-A-3..5 (reuse caps, K14 singles, families, cost-0). Beyond 20: 2-4, 3-A-4, 6-6, 3-A-3. Worst maps: Smugglers' Grotto (3) -16, Clovermead (2) +16, Mycelium Deep (8) +14, Thistlewood (1) +12, Old Bramble (11) +10. Preview: https://bramblewood-arena-pl8zcjtzx-jay-z2.vercel.app. REDESIGN1210-1 body updated.
  - [x] RD8 (12-10 21:45, owner "continue"): on redesign-1210, a Web carrier for Map 18 (the owner's pick; Bolas Spider, on no map, gets Web) and the fights still 10+ off that deck levers may move (6-6 +29, 3-A-3 -25, 3-3, 5-7, 8-1, 8-A-2, 19-6). Agent running; card power resumed beside it.
    - 12-10 23:00 done on redesign-1210 (308d59f9a; road combined with rd7 rows and card-matrix diffs reviewed by the coordinator): road 111 / 128 / 4 -> 114 / 132 / 3. Bolas Spider on The Canopy: kept its owner-approved Bola (ENG15), Web 1 at Level 2; 2/8 L1, 3/10 L10; card power 89.3% -> 61.8% (band 45-68); in no enemy deck. Moved: 19-6 75 -> 62 (60), 5-7 29 -> 39 (40), 8-1 80 -> 90 (90), 3-3 78 -> 77 (70), 6-6 90 -> 86 (60, still beyond 20), 3-A-3 53 -> 61 (75). Not moved: 8-A-2 (flat). Card-matrix golden accepted (81 diffs, all the Bolas Spider). Live card power re-run: identical to 12-07 (committed 06841c9c9). Next: full card power on the redesign cards (running). Preview: https://bramblewood-arena-bgqph0nnj-jay-z2.vercel.app
  - [x] RD9 (12-11 00:40): card power of the redesign (971 cards, 9f10957d0): 373 in band / 308 strong / 248 weak (live 371 / 315 / 238); of the 82 changed cards 40 in band, 20 strong, 21 weak. Numbers-only retune of the 20 strong and 12 weak (Stealth and Guardian-wall cards left: test-board limits), then the road re-measured for maps that field them. Agent running.
    - 12-11 02:00 done (fd943903b, pushed): 28 of 32 cards into band by numbers (18 strong, 10 weak; 7 by Cost +1); Bog Leech and Wolf Spider Mother put back (their nerfs broke Maps 6-9 road fights); Thunder Lizard's 0% is a test artefact (no Lumber cards in the test decks); road 114 / 132 / 3 -> 115 / 132 / 3. Not accepted as is: 6 non-owner cards raised past cap 1 were put on refit.ownerCards with an exemption in budget2 / card-pass -> RD10 reprices the skills instead and removes the exemption. keywords-w3 passed at 05:53 and fails now: triage with the full run.
  - [x] RD10 (12-11 02:05): skill prices measured for Stampede, Stun on Hit, Pounce, Siege, Mountain Climber, Loyal, Speed (Progeny / Bleed / Tide if needed); the six cards fit or come back under cap; RD9's owner-list entries and test exemption removed. Agent running.
    - 12-11 04:15 done (bb7c5548d, pushed): prices Stampede 0.33 -> 0.41, Stun on Hit 2.22 -> 2.51, Pierce re-fit, Pounce 1.66N^0.833 -> 1.55N^0.93 (Pounce 2 stays 2.96), Siege 1.07 -> 0.99, Progeny 5.07 -> 4.69; Mountain Climber 4 -> 0.26 kept on the branch but raised as PRICEMC1-1 (the price tool reserves terrain-skill cuts for the owner). Six cards inside both caps: Ibex 3/13 (65), Eel 2/7 (53), Bear 5/15 (61.7), Swift Fox 2/5 (44) in band; Mantis Shrimp 4/13 (44.7) and Roosevelt Elk 4/11 (36.2) weak. RD9's owner-list entries and test exemption removed (budget2, card-pass, config byte-identical to 9f10957d0; both pass). Road unchanged 115 / 132 / 3. Next: full suite on redesign-1210 (running), then Mountain Climber on Maps 25, 26, 32.
  - [x] Full suite on redesign-1210 (12-11 05:34, bb7c5548d): 472 passed, 49 failed, 58 cached. 46 of the 49 are on the live game's own failure list (12-09 full run); the 3 others: lead (5-4 Condor Thermals held 2 copies of its leader Peak Condor, against SKLEAD1: now 3, 78 / 77.5 vs 72; 013459926), lookahead (hit 600 s under load; passes alone) and nav4 (passes alone 205/205). The redesign now fails nothing the live game doesn't. Running: Mountain Climber on Maps 25, 26, 32 for PRICEMC1-1.
  - [x] PRICEMC1-1 data (12-11 06:20): Mountain Climber on its home maps (Map 21 six as carriers): Map 21 -0.26, 25 0.35, 26 0.89, 32 0.14; global 0.26 (price 4). Decision options: 0.26 (branch) / 0.9 (default) / keep 4.
  - [x] ENG1211 (12-11 09:50, owner "continue"): on redesign-1210, one commit each: ENGHASTE1 (Quick recomputed after a death), BUGFIX-12-4 (rules twice; Map 12 road re-measured), ENGPREV1 (one read-only target function for the combat loop and the landing preview; goldens byte-identical). Agent running.
- [x] Owner 12-11 11:11: "context pips (advanced): In game, I have this philosophy where pips make it easier for players to play the game without reading each cards' exact effects. Just the battle labels and the context pip labels are sufficinet." -> principle in docs/project-state.md section 8 (e7b284b88); PIPS2 on redesign-1210 (audit all 123 Maps 0-40 skills, build the missing pips, a test that fails a skill without one). Agent running.
    - Done (redesign-1210 279d43210 + 203a53157): all 123 Maps 0-40 skills already had a label and a pip (ENG28's default); the gap was state. 92 OK, 21 fixed: one-shots leave the board card once spent (Gash, Prepare, Excavate, Earthquake, Rainmaker, Offspring, Brood, Mimic; Delivery once Ready, Devour once fed), counts on the pip (Carnage, Swarm), thresholds lit only while true (Rage, Desperado, Shell, Chilli), Ready-only shots faded while Waiting (Snipe, Bola, the Powders). 10 left: Momentum / Frostbite need an engine count; constants (Dry, Wave, Electricity, Sturdy, Mighty) read from the label. tests/pips2 (a skill with no pip or allow reason fails); card matrix byte-identical. Speed {kind:swift}'s registry text read "Speed [object Object]": fixed.
- [x] Owner 12-11 13:15: "Oops - i didn't finish my statement previously: 1. Pips become grey and fade out -> used 2. Pips fade out after play -> not relevant to map at the moment 3. Fade out is cascading, one by one, not at once." -> project-state section 8 (PIPS3 sub-rule); PIPS3 done on redesign-1210 (3be117402, 2fe7eab48, 24942a9f1): spent pips grey then fade (also Pounce, Remember, Undead, Helmet), map-irrelevant pips fade after play and return (Tide, day / night, Darksight, Mountain Climber; PIPS3_REL), 150 ms cascade (scaled at 4x, none with reduced motion), the strip closes when a pip has left; card matrix identical; ui / perf 67 passed + 3 known (ui24 passes alone). PIPS4 done (redesign-1210 2d5345cfb..35253a456): engine read-only getters fieldActive / fireOnBoard / resourceInFight; Heat, Rain, Storm, Dry and the resource skills fade when they cannot matter and come back; Momentum / Frostbite counts on the pip; tests/pips4 37/37; card matrix identical. Still shown: Moonborn, Frostbite relevance, Delivery {Uranium / Grace}, Tribe Delivery, Stonecutter, Pearl Bed, Plunder. eng21 re-pointed and unit-themes regenerated (add424aa3).
- [x] Owner 12-11 13:45 (with skdist3-maps-2026-12-09.xlsx, kept as docs/design/owner-tabling-2026-12-11.xlsx): "my current draft (tabling sheet). oncei. confirm this, ill start moving them to assinging them to each map, w you. You currently ALREADY have a biome recommendation, so we'll see how we can adapt it" -> checked: docs/design/tabling-review-2026-12-11.md (7 questions; crosswalk to keys, SKDIST3 maps, redesign carriers). Waits for his confirmation, then the map-by-map assignment with him. (TRIAGE1 12-14: superseded by his 12-13 Maps 0-40 table, built in MAPS3 / SKMAP2-CARDS)
- [x] Owner 12-11 11:11: "whats the status on learning skills to become better programmers, socmed creators, musicians, artists and (new) 3d artists? pstack, mstack, gstack etc." -> STACKS1 (docs-only): what gstack / pstack / mstack do that our agents and skills don't, the social / music / art status, 3D options; docs/design/stacks1-2026-12-11.md. Agent running.
    - Done: STACKS1 9af33e439 (docs/design/stacks1-2026-12-11.md); adopted as STACKS2 e28ac1bd4: interrogate and retro skills, a Debugging section in engine.md, a deslop step and test-first bug fixes in ship-change, tools/release/live_check.js in the release skill (the cloud shell cannot reach vercel.app: fallback via the Vercel connector, 4e58a9057), CREDITS.md. 3D1-1 raised (which 3D trial first).
  - [x] CARRIER1 (12-11 09:50): docs-only carrier plan for the 23 skills on the owner's 01:32 list with no Maps 0-40 card (docs/design/carrier-plan-2026-12-11.md). Done 7eab76d52: quick wins Harbinger (Carrion Fly, Map 11), Masonry (Badger Stonemason onto Map 32), Twin Shot (Owl Fletcher, 26); owner calls: Draw / Pearl as triggers or Delivery kinds, Forestry past 40 vs his 0-40 list, Stone / Metal / Gold premiere maps, one Echolocation rule, Salvage as a Scavenge kind, Injured, Lethal and Gorge vs SKILLRULE1, Weaken / Daunt (RD0-1). Codex rows for Scavenge / Salvage are stale (both pay Lumber).
- [x] Owner 12-11 01:32: "continue throughout the nighte" + his skill list: "current proposal for full list of skills for 0-40 (idk if i missed anything.)" (78 names; verbatim in docs/design/owner-skill-list-check-2026-12-11.md). 01:45 checked: 5 name differences (Forage, Crab Claw, Refinement, Inspire, Desparado), Stun listed twice, new names Endurance / Temper / Sharpen / Serrated and Poison Arrows, Lethal back after 12-09's "I don't like them"; 23 of his skills on no Maps 0-40 card in the redesign; 66 skills on redesign Maps 0-40 cards not on his list (Guardian 41 cards, Evasive 39, Speed 20, Regenerate 19, Stampede 14, Reach 12, Stealth 10, and his own Map 18 / 26 picks Pack, Sturdy, Web, Crack, Fletcher). Questions for him in the morning report.

## 12-09 23:13 Owner: Bounty back, retire Corrode, Acid and elements, his Codex skill picks
Verbatim (23:13, with G6 - Bramblewood (1).xlsx, Codex tab): "1. Bounty is still a skill. Just that we might have to rethink it. Add it back. 2. Corrode: too similar to weak. Retire for now, I think - we'll reconfigure it later. 3. Acid - corrodes, does extra damage to structures. Let's think on what this does. We also haven't full discussed what fire, water, electric element attacks do? Nothing extra? 4. Attached my skill choices in the Codex tab. Except magpie, i like these skills. Help me remove duplicates in general, and in the selection. How would you suggest we distribute teh skills from 0-40? (mostly in 0-20, 1/2 as much in 21-40)"
- His picks saved: docs/design/owner-codex-picks-2026-12-09.tsv (120 marked 1-4; Magpie marked "2 (Caching?)")
- [x] SKDIST3 (design): duplicates in general and in his picks; the picks spread over Maps 0-40 (about 2/3 on 0-20); element identities (fire, water, shock, frost, acid, poison, decay) with Acid = corrodes + extra damage to structures (TRIAGE1 12-14: superseded by his 12-13 table (SKDIST3-1 / -2 closed); the element extras are ELEM1-1, built in RULES2)
- [x] CORRODE-RETIRE + BOUNTY: retire Corrode (Black Dragon, Glass Octopus Level 6 swap to a non-Corrode skill); Bounty (a card field on 4 cards, not in the skill table) back into the skill list and the Codex (TRIAGE1 12-14: done (CORRODE1, 12-09); his 12-13 table brings Corrode back on Map 30 and Bounty on Map 24)

## 12-09 22:38 Owner: Corrode and Acid
Verbatim (22:38): "What would corrode and acid do?"
- Answered: Corrode N = N less Attack, fades 1 a round after the last hit, refreshed not stacked (ENG16); Acid (acidBolt) = while Ready, each upkeep 2 acid damage + 1 Corrode to the facing foe; acid damage counts as physical (Armor applies) and wears equipment faster. Offered: make Acid the armour eater (strip Armor / Shield, fold Crack in) for Maps 40-50 if he wants a decision

## 12-09 22:20 Owner: full skill list
Verbatim (22:20): "Could you generate the full list of skills, both in game and proposed so far, + their effects. Put it in a copy pasteable format"
- [x] docs/design/skill-list-2026-12-09.tsv (575 rows: 252 on cards, 227 on no card, 24 triggers, 26 actions, 27 planned, 8 proposed, 7 spells, 3 owner picks, 1 dropped); sent
- Note (card power run): the 12-09 morning run resumed from a progress file left on disk by the 12-07 run, so its results equalled 12-07's (Carrion's 11 cards unchanged); not committed. A fresh run started 22:45 (tools/card_balance.js 100, no --resume)

## 12-09 21:30 Owner: roadmap PNG in every report; skill picks after SKILLGAP1
Verbatim (21:30): "Request: Everytime you summarise TOP OF MIND, help me also make a png - in-line, with our progress on a mini roadmap. 1) Notice I didn't do any Lethal (deathtouch), or Destroy/Exile or Cheat-Spawn card effects as I don't like them. But I guess the idea is for, super glass cannons in (a), highly focused damagers (once) in (b), and cost reducers in (c) 2) Also thinking about our armourer skill. Is there a better name, and without diluting the skill pool? One for defence, one for attack. 3) Future skills will aim not to dilute the pool. Each skill will be significantly strong, even at the outset. 4) like Gorge. Maybe taking up our summon for the next turn. Taking up lumber you don't have doesn't seem very exciting. 5) Scenario based like Underdog and the many various we have. We have to see.... 6) Hex is reallllly strong eh, something that feels like (1). I'll think on this. 7) Nullifying skills like your startle. Though idk if startle is a good name. There should be a few different categories of nullifying. Add the best, and what we've chosen into the list of skills."
- [x] Roadmap PNG: tools/report/roadmap_png.py; CLAUDE.md report layout updated
- [x] SKILLGAP1 picks recorded (docs/design/skillgap1-2026-12-09.md "Owner's picks"); Lethal dropped; Armourer split as one family (ARMOURER2-1); nullify categories (NULLIFY1-1); design rule "no dilution, strong from the outset" (SKILLRULE1)
- [x] SKILLLIST2 (shipped): 12 planned skills in the Codex (Fight or Flight, Sniff Out, Shoo, Burrow Back, Burrs, Trailblaze, Magpie, Gorge, Mentor, Hush, Clean Kill, Muffle), 12 packs

## 12-09 19:27 Owner: skill variety vs MTG / Hearthstone / Tyrant / Slay the Spire (Maps 0-40)
Verbatim (19:27): "Skill variety: look at magic, hearthstone, war metal tyrant: and slay the spire's card abilities. Any major ones we've missed? For 0-40. With the context that these are supposed to be the baseline skills for 0-40. It's ok if you produce adcanced concepts like in mtg, but im looking for core concepts we've missed"
- [x] SKILLGAP1: docs/design/skillgap1-2026-12-09.md (combat keywords covered; 8 card-layer gaps: Fight or Flight, Sniff Out, Shoo / Burrow Back, Lethal, Burrs, Startle, Trailblaze, Magpie); calls SKILLGAP1-1, SKILLGAP1-2

## 12-09 17:46 Owner: user tracking and behavioural models
Verbatim (17:46): "User tracking: we talked about this before. Where are we tracking our capability for this? Where can a human view this. Do we have behavioural models setup so we can estimate behaviour eg how much they want to buy. We wont be so scummy to change gameplay like other games but we will do targeted advertising (internal products)"
- Status (checked 12-09): no event tracking exists (the game sends only player feedback notes to `feedback`); no dashboard; no behavioural or purchase models; no payments live yet. Plans touching it: ads notes (10-18), NPS1 phase 2 (in-game NPS, retention), CODEAI1 OBS1 (error / timing beacon)
- [x] TRACK1 design (paper only): docs/design/track1-2026-12-09.md + supabase/proposed/track1-2026-12-09.sql (13 events, an analytics schema the API can't reach, one rate-limited insert RPC, daily rollups, 90-day purge via pg_cron; proven on a local copy). Calls TRACK1-1 (apply it), TRACK1-2 (consent default: off until yes; under 16 no stats), TRACK1-3 (8 guardrails). Owner checks: Supabase region / EU data terms, a contact address for the privacy note
- [x] TRACK1 client (after TRACK1-1..3): consent toggle, batched fetch keepalive beacon, the 13 events, the Data dashboard (TRIAGE1 12-14: now TRACK1C, with his 23:12 statistics rule (TRACK1-2))

## 12-09 08:18 Owner: AI pipelines (social media, music, art, NPS, code), heavy generation days
Verbatim (08:18): "Social media content: Skills able to produce tiktoks and instagrams of my game (tutorial) and secrets in a systematic manner, with a planner, copy writer, designer, and video editor. Only human in the loop is with the planner, to look at release schedules, ideas and hook for the game. Music: Harsh, and not nice chiptuney. For example, music notes are just blared with no 'emotion', no softening at the start, no glistening, gliding etc. Are there better ways to generate music, like thos people who generate Lofi music. Look at "DOKANG" on youtube. Art: Find a way to skill-ify art creation in the different types, cards, battlefield backgrounds, icons etc - be as specific as possible. Then if it passes my bar, we can use it. Right now, art is quite random in quality or sometimes just has artefacts that don't suit my need. Gameplay: Find marketing algorithms or similarity algorithms to estimate the NPS of our features and find a away to improve either systematically or analytically, our game. Code: AI that is able to run through code assisted with normal trad tools to scan code and improve it, improve its maintainability, improve bug issues from Jira or some method we decide, and even things like SLA and interservice optimisation, database optimisation Others - you can suggest. Today and tomorrow will be heavy generation days. Preferably, omnirouter rather than paying for MORE AI subscriptions."
- [x] VFXG (merged): Desperado's "last stand" (heartbeat ring, a pixel hat tips, dust) and a lasting ×2 mark; Hasten's gust to the allies it makes Quick (once per change); Miasma's haze over the enemies it ticks. GIFs in docs/screens/vfxg/
- [x] MUSIC4 (merged, nothing wired in): CC0 VSCO-2 samples played by our own Web Audio sampler (soft attacks, swells, glide, late vibrato, harp / glockenspiel shimmer, lofi touches); listening page https://claude.ai/artifact/Ayf8HJuwpK7G95H6F3v2va; pick MUSIC4-1. Note: "brightness" (energy above 2 kHz) reads higher than today's (real strings carry tone there) while notes no longer blare
- [x] ARTSKILL1 (merged): 7 art skills (card, field, battlefield, scene, boardframe, map, icon) with sizes, look rules, prompt templates; tools/art/qa.py gate; report docs/art/qa-2026-12-09.md (card 281 pass / 564 warn / 80 fail; 19 battle floors carry the grey sheet gutter; 33 card sprites lack a background). Owner: confirm the golden sets (tools/art/qa_golden.json). Weak checks (warn only): text, framing
- [x] NPS1 phase 1 (merged): docs/design/nps1-2026-12-09.md. Simulated panel (a screen, not real NPS): top pixel-art animals +35, Codex 0, road 0; bottom Energy -90, PvP -75, card levels / Forge -70, Music -60, Lumber / pitching -60. Fun metrics (136 road fights): Maps 6-10 best (1.76 plays a turn, 36% comebacks); 16-20 thinnest (1.39, 9.5% dead turns); dullest Long Grass (16), Pale Desert (20), Sea Grotto (13), Lilypad Reach (4). Ideas: Energy off for the playtest (A/B), readable forecasts, more plays per turn on the dull maps (after the hold), skills taught gradually, music + worst art first
- [x] CODEAI1 (merged): tools/codehealth (ESLint, jscpd, Semgrep in chunks, script-order, unused functions, load at 4x); docs/codehealth-2026-12-09.md (top 20) + docs/codehealth-issues-2026-12-09.md (20 issue texts, not filed: AIPIPE1-1). First load 4.16 MB (misses the 3 s goal)
- [x] SECDB1 applied (owner "apply it" 12-09 12:36, rest 17:44): CHEAT2 block A, #12, #2, #20, #3, #4, #9 live; all checks pass. Left: #19 backup tables (held: only 2 of 7 in the repo dumps; export from the dashboard or move to a private schema), #16 owner VACUUM at a quiet hour
- [x] VFXH (shipped): looks for Poison Barbs (and its sting sound now plays), Pickpocket, Coffee, Field Breaker, Broodmother; Nursing repointed to the mend look
- [x] CORRODE1 (shipped): Corrode retired (hidden; the engine status stays for Acid / Shedding / Miasma / Cleanse); Black Dragon, Glass Octopus, Scorpion -> Weaken at the same levels and numbers (in band); Bounty in the Codex ("When played, gain N Lumber. When it dies, the opponent gains N Lumber.")
- [x] LOAD2 (shipped): the Admin / editor group (351 KB) and the pack animation (41 KB) load on first use (tools/build/split_groups.js, load_groups.json). App 8.02 -> 7.64 MB raw; 390 px 1x: transfer 4263 -> 4174 KB, script 1236 -> 1000 ms, DOMContentLoaded 1861 -> 1584 ms; 4x rows within noise. Left: describeEffects (sync HTML), co-op (inside the engine script), raid claim (10 KB). Upkeep: a test calling a moved function needs its name in load_groups.json testCalls; the release-only e2e tests may need ensureGroup
- [x] POLISH1 (shipped): Lingering reads "Bleed and Poison stacks" (12 packs); map stop names near the edge wrap and slide inward (Sea Grotto, Caves & Alcoves at 360 px); the map-title ribbon's letters start with its wipe (the blank blue box); a mid-round Rally updates the drawn Attack. Edge left: a reserve token copied mid-round could show the Rally twice until the next redraw (display only)
- [x] SECDB1-CLIENT (shipped): both players report ranked results through report_live_match_result_v2 (one retry after 125 s on waiting; ratings only from the server; "Waiting for your opponent's result" / "Result disputed: no rating change" in 12 packs; v1 fallback sends no ratings); card saves go 100 rows a write and stop on a refusal
- [x] BUGS1 (shipped): guild Join error now toasts and frees the button; rallied units keep their Attack in playback; 7 calls to missing functions re-pointed (3) or removed (4); the trap / burn-away cue plays; one padded localDayKey. Left: a Rally that changes mid-round may not redraw its tile until the next render
- [x] BUGFIX-12-4 (12-11 ENG1211, redesign-1210 c61b63df9: Thornvine Arch keeps one rules key {graspingBriars, bishopPath}; map-fields.json already played both, so fightRules unchanged for all 454 nodes; 8 nodes' doubled showcase too; node-ids now fails any key set twice; Map 12 road identical, 12-4 83.3 vs band 64-80 left for the next road pass): node 12-4 has `rules` twice, so Grasping Briars never applies (arena_app.js about 25765); fix + Map 12 road measure
- [x] OBS1, LOAD2, MAINT1, FOLD (card_overrides 283 rows re-read after every release): from CODEAI1's suggested packages (TRIAGE1 12-14: notes in docs/architecture/notes.md; LOAD2 shipped 12-09)
- [x] AIPIPE1 plan: docs/design/aipipe1-2026-12-09.md (NPS, code health, OmniRoute, suggestions); calls AIPIPE1-1..3
- [x] SOCIAL1 (merged, not yet released): content-planner / copywriter / social-designer / video-editor agents + skill social-content; tools/social (capture.js, edit.py, cover.js); docs/social/calendar.md 12-14..12-27 (10 posts); pilots sent (tutorial 25 s, cave secret 19 s). Owner: OK post 8 (Mystery Booster easter-egg odds)? Follow-ups: a scene option to put Mountain Hare in hand (post 3); map labels clip at 360 px ("Gilded" on The Sea Grotto, "The Glimmer Dep..."); a blank blue box over the cave in the secret pilot's first frame
Verbatim (08:29): "and also, by today, suggest more UI layouts for me, at least 5, to take a look at. (throughout the game - entire)"
- [x] UILAYOUT1 (done 09:30): Design canvas "Bramblewood UI layouts" (https://claude.ai/artifact/34dbRpNjFYE4eSJcCGdNhe), 6 directions, each with phone map / battle / Codex / deck + a wide screen: Thumb Dock, Trail Ring, Field Journal, Rail + Sheet, Camp Hub, Card Table. Pick: UILAYOUT1-1

## 12-08 23:45 Owner: chests, hyraxes, the new table, Maps 20-50 direction
Verbatim (23:45): "Improved chest experience - only for skirmishes that have chests as explicit rewards. Otherwise, normal end screen. Some big dungeons drop that. Each slot rolls, revealing quickly, then slowly for 'rare' slots. E.g. player can visually see 5 plain coloured, and 2 blue, and 1 orange. Hyraxes Attached current rendition of the skill x biome table. I think maps 20-40 can be improved. But im thinking on how. 40-50 is our last pre-magic era, so we must be careful on what we do in this area also. I suggest more 'tech & alchemy' focused, before magic (50+) comes."
- [x] CHEST2 (shipped 62a1ebb3d): daily / group dungeon wins and nodes flagged `chest:true` (11-R, 20-10, 20-R, 20-A-4, 20-B-4) open a slot chest; slots face-down in rarity colours, commons flip about 140 ms apart, rares roll 450-1000 ms with a glow, the rarest last (about 1.35 s); tap / Enter / Space / Esc skips
- [x] Hyraxes (suggestion, for the owner): Rock Hyrax (Common; colonies post a lookout that whistles: a natural Sentinel carrier) on 25 Eyrie Heights' crags or 19-20's desert edge; Tree Hyrax (nocturnal, a famous night scream: Intimidate at night) on 18 The Canopy. Flavour: the elephant's tiny cousin (its closest living relative) (TRIAGE1 12-14: parked in docs/design/parked-ideas-2026-12-14.md)
- [x] HASTENUI (shipped 5d20fb909): Hastened allies show the Quick boots (engine helper quickNowOf shared with swing speed; card-matrix 0 diffs); Carrion {action} priced from its action (Carrion {Empower +1/+1} 4.62, same as Harbinger 1)
- [x] The table saved: docs/design/owner-design-pass-2026-12-08.tsv (spells at rows 78-84: Fireball, Ice Spike, Chain Lightning, Healing Song, Meteor, Magic Bolt, Wish)
- [x] BAND1 proposal (calls BAND1-1..4): docs/design/band-20-50-2026-12-09.md (Maps 20-40: one home map per skill family, war / fossils / Evomax hooks, weak premieres and missing fields; Maps 40-50: alchemy from nature on 41-44, tech from the fled army on 45-48, both on 49-50, paid in Stone / Metal or fizzle)

## 12-08 23:27-23:32 Owner: planned skills into the Codex, TBC skills, music tracks and crossfades
Verbatim (23:27): "I think you can put all these skills in the codex for now. Echolocation, Symbiosis <type>, Ink are my favourites and maybe to sentinel."
Verbatim (23:30): "fester, infest, overwhelm etc, save as skills with TBC effects for now."
Verbatim (23:31): "I like there's several music that can play. Only some of them sound relaly jarring. (chiptune sawtooth)"
Verbatim (23:32): "The songs should slowly transition into each other, lowering in volume and the incoming starting and increasing in volume"
- [x] CODEXSK1 (shipped 6c18683b6): a Planned chapter (🧭) in the Codex skill book with the 12 animal skills (stars on Ink!, Echolocation, Symbiosis {Type}, Sentinel) and Fester (today's name: Lingering) / Infest / Overwhelm marked 'to be confirmed'; one PLANNED_SKILLS table; not counted as seen, not in deck building or the editor
- [x] MUSIC3: done (above)

## 12-08 23:20 Owner: critical animal skills for Maps 0-50
Verbatim (23:20): "Any thoughts of really critical skills we should introduce, related to the animal kingdom like "Ink!" from Map 0-50+? It gets more fantasy after that"
- Answered (12, most important first): Ink! (13), Autotomy (19-20), Brood Parasite (16-18), Sentinel (17-20), Migration (21-23), Symbiosis {Type} (14, 17), Mobbing (5-10), Imprint (4), Last Sting (1-2), Death Roll (6), Bait Ball (14), Echolocation (11). Already in the game: Mimic, Hibernate, Burrow, Broodmother, Thanatosis, Warning Colours, Molting, Chrysalis; Ink only as a boss field (the Grotto Keeper)
- Spell names proposed: critter scale (Mouse / Badger / Bear Fire; recommended), kitchen measures, manners

## 12-08 23:16 Owner: Desperado, Hasten, Miasma, Carrion, spells, softer music, Codex lag, economy skills
Verbatim (23:16): "1. Desperado - take twice more damage when active, instead of half. 2. Haste - Becomes Hasten, gives people "Quick" 3. Miasma - Increase the number of affected creatures' status tokens by 1. 4. Carrion - takes over Harbinger's role. Default: Carrion - On any death, {Heal self 1}. Non-default: Carrion - On any death, {action}. 5. I included spells D78/79 downwards. Spells are creature skills that cost mana. It will fizzle otherwise. The difference now is that, spells usually do the same thing all the time, and only scales if e.g. you cast a greater spell. And, unlike skill's N parameter, skills are more unlikely to grow with level. Though, the fact they can, we should internally, note which skills are the 'greater' than which. I suggest something humorous instead of just Fire I, II, III. Not sure how to name at the moment, without it getting too clunky and forced. 6. Music OST: Our Chiptune is too shard to the ear. Can you use a gentler wave? It sounds like sawtooth sawing my ears. 7. Opening the Codex lags. 8. Before you continue with a great leg to 5AM tomorrow, can you give me the list of economy related skills. Im almost done with my tentative skill list (biome)"
- [x] 8: the economy skills list sent (in-fight resources: make / convert / scale / steal / cards)
- [x] DESP1-1 decided: Desperado (25% Health or less) = Twin Strike + takes 2x damage
- [x] ENGSK1208 (shipped e1a8bf7be): Desperado (25% Health or less: a second swing, takes 2x via Fragile's multiplier, never 4x); Hasten (key `haste`: itself and the allies beside it are Quick); Miasma N (from round 2, each round: enemies' Poison / Bleed / Burn / Decay / Corrode / Freeze / Exploit / Vulnerable / Feeble +N; caps kept); Carrion N (heal self N on any other death; default 1, was 2) and Carrion {action}; Harbinger and Berserk read as Carrion {Empower}. No Maps 0-20 card changed. Readings: ENGSK1208-1..4 (DONE, owner can correct). Left: Quick boots don't show on allies Hastened; the budget prices Carrion {action} as plain Carrion
- [x] MUSIC3 (shipped 62a1ebb3d): strings, pad, oboe, clarinet, horn and lute softened (no saws or squares; lowpass, soft attacks); flute, harp, pizzicato, celesta, bass and drums untouched; equal-power crossfades (2.6 s, 0.8 s into a fight); fight harshness (A-weighted energy above 2 kHz) 8.6% → 1.0%
- [x] PERFCODEX (shipped 2b37afa89): lazy async sleeve art, the skill book keys built once, seen-skill checks skip met skills, card defs kept while the Codex is open. Quiet-box, 390 px, first frame: 1x 511 → 293 ms (cold) / 710 → 503 ms (warm); 4x 2920 → 2217 ms. Left: at 4x the cold open still costs about 3.7 s of CPU (style, the album's forced layout, the page-swap animation, about 1000 nodes): PERFCODEX2
- [x] PERFCODEX2 (shipped e03fde8e1): skillBookSeen looked up by key, sleeve art aspect ratio set ahead. Quiet box, n=5, 4x cold first frame: 1366 px 2181 → 1671 ms (CPU 2944 → 2229), 390 px 1770 → 1348 ms; warm 883 → 814 / 796 → 665 ms. Left: style recalc is still the biggest slice at 4x (about 600 ms cold)
- [x] Spells (5): names for greater spells (SPELL1-1); an internal "greater than" map once named (sheet rows 78-84 saved) (TRIAGE1 12-14: SPELL1-1 a (critter scale); spells come with magic at Map 51)

## 12-08 19:58 Owner: continue
Verbatim (19:58): "continuie"
- [x] UXJ (shipped 411838be1): every card turn hides the side facing away once it passes edge-on (close-up / deck / inspect drag, raid viewer, reward reveal, entrance fan, faction showcase, Forge flip, page leaf)
- [x] SFX4 (shipped 411838be1): own sounds for the 17 Maps 0-40 skills that only had a shared one (Pounce 44 cards, Guardian 43, Snipe, Electricity, Wave, Delivery, Nursing, Frostbite, Landslide, Excavate, On Kill, Pack, Intimidate, Daunt, Regenerate, Cure, Poison Barbs). Left: at Effects None 16 of them keep the shared sound; Illuminate has no event to hang a sound on
- [x] A11Y1208 (shipped with this batch): the 12-07 / 12-08 UI audited (docs/design/a11y-2026-12-08.md): chain / round-tag pills, landing preview text and the light Home tile label brought to AA; the Energy pill, fight stats and landing slots keyboard-reachable with names; Escape closes the Energy panel and passive coach tips; flyers' soar stops under reduced motion. Left as is (coordinator): the night tint lowers labels to about 4.0:1 at night (the mood is the design)

## 12-08 08:51-09:35 Owner: the ▶ arrow, the pack card flip, continue
Verbatim (08:51): "What is the arrow (brown background) above each card. Remove that"
Verbatim (08:52): "On mobile (not sure about PC) when opening cards, they still show the name and stats flipped when the card is on its back. The text should only appear once the card just begins to face the player"
Verbatim (09:35): "continue. (confirmed regarding the card flip issue)"
- [x] OWNER1208a (shipped 974bf19af): the ▶ acts-now mark over board cards removed
- [x] OWNER1208b (shipped fcef44b80): pack reveal faces hidden by time as well as backface (iOS); the owner confirmed 09:35
- [x] PERF1208 (shipped cce1bc10a): the idle fight has no long tasks on base or head (the 6.1 s came from VFXF's own measuring loop); rain drops now fall by translate (Map 0-2: task time per 6 s window 1007 → 531 ms at 1x, 2974 → 2179 ms at 4x; layout 60 → 0 ms); one rain look at Effects Medium
- [x] Design-pass gap report for the owner's sheet: docs/design/design-pass-gap-2026-12-08.md (166 skills: 156 built and priced, 10 not built, 12 built on no card)

## 12-08 07:55 Owner: continue
Verbatim (07:55): "continue"
- [x] VFXF (shipped 7beac03d4): Swarm tribe flourishes (ants march, bees sting, birds V, fish school, rodents scurry, canines ring, reptiles hop) with matching buzz variants
- [x] TX1208 (shipped 7beac03d4): 15 of the 30 new texts fixed across the packs (pack terms for Bramble / Trek / Road / Ready, On Emerge wording); the Pass button had no translation in any pack (added); ko's Thanatosis term 의사 also means doctor (a card-skill name: left)
- Then: a perf pass on the fight screen at 4x CPU after the 12-07 / 12-08 effects and UX

## 12-07 23:15-23:17 Owner: speed names, x2 / half names, Desperado, design pass (WIP)
Verbatim (23:15): "what are our skill names for Speed >2? Blitz? Here are the doubler/halvers and corresponding (not exact) linear-ers: Brittle, Sturdy, Feeble, Mighty Tokens / Embrittle, ?, Enfeeble, Empower / Exploit, Shield, Weaken, Inspire / Exploit, Shield, Weak, Inspiration Tokens. Are these names right?"
Verbatim (23:16): "Desperado: Similar to Rage, but activates at 25% hp and lower. What does it do? Idk. I think it causes the creature to do double strike and take half damage."
Verbatim (23:17): "Current design pass. (WIP) Once oyu are done reading these comments, you can \"continue\" throughout the night. Note the cave and illuminate row should be contained within 0-20."
- Answered: Blitz is the only named Speed above 2 (10); Haste +2 / +1 beside; Speed +N; Quick 2. Names: Fragile (not Brittle), Harden, Embolden (not Empower), Inspiring / Inspiration; no Weak token (Weaken is permanent); Rend's Vulnerable duplicates Fragile (offered to fold)
- [x] DESP1-1 filed (Desperado) (TRIAGE1 12-14: decided and built in ENGSK1208)
- [x] The design pass is saved at docs/design/owner-design-pass-2026-12-07.tsv (WIP: read, not built). Note: the cave + Illuminate row belongs in Maps 0-20 (Illuminate premieres on 11 The Old Bramble) (TRIAGE1 12-14: superseded by his 12-10 redesign and his 12-13 table)

## 12-07 21:28 Owner: continue
Verbatim (21:28): "continue"
- [x] ART26 (shipped 023129291): 12 new battle floors (marena, mg, mz, ms, mx, mm, m23, m24, mtut, tw, muc, mdg; mabyss's kept as a spare), 7 new scenes (meadow, river, seacliff, mushroom, savanna, springs, taiga), 6 frame candidates (ART26-1). Made with PixelLab (about 40 generations, no purchase), in the owner's Chrome because the built-in pane could not save downloads
- [x] ENGPREV1 (shipped 023129291): one swing-aim function for the fight and the preview (158 seeded road fights identical); the preview shows Taunt / Backstab / Stealth / Trident / Reach targets, 💨 may dodge, 🚫 always misses. Left: Cleave / Octolash / Bulldoze extras are chosen after the hit (an engine report would be needed)
- Background: the full test suite on the released build 222cebd2b
- [x] Road check Maps 0-20 (12-09 01:50, seed 621000): 78 / 90 / 24 of 151; worst Mycelium Deep +22, Old Bramble +20, Briar Glade +17, Coral Current -16
- [x] Card-matrix golden accepted (823 diffs from the 12-06 / 12-07 card data changes)
- [x] UXG (merged): Back to the map on the results, stat legend, reward names on phones, Road / Trek tips, a one-time map toast
- [x] TESTFIX38 (shipped 20c54464e): the 21 tests that broke during the 12-07 push all pass. 5 real regressions fixed (Camp deck switcher hidden by UXD; UXC phone sizes on the raid board; status chips over the Wait clock; a late render throwing on a replaced view); 12 re-pointed to intended changes; 4 were load. Triage: docs/test-triage-2026-12-08.md
- [x] Road check Maps 0-20 (seed 618000): 74 / 86 / 21 of 151; pipeline tournament: 21 of 129 fights flagged
- [x] UXH (shipped eb33fb9b1): the Marshal / Traveller bubbles dock clear of the node panel's Fight button; coach tips over the hand / Pass dock above the hand; "Drop chance per win" and a field-effect tip; the squad row on the first phone screen; UX1207's 700 ms poll replaced by events
- [x] ENGPREV2 (shipped eb33fb9b1): the landing preview shows Cleave / Octolash / Bulldoze extra targets (one swingExtras function for the fight and the preview; 158 seeded road fights identical; card-matrix 0 diffs)
- [x] TESTFIX39 (merged): the 67 tests that failed before the 12-07 push, triaged (docs/test-triage-2026-12-08b.md): 32 stale pins re-pointed (22 now pass), 2 load flakes, 31 + 10 left as DATA (skill prices behind measures, BIOME2-B decks and rewards, cut cards re-listed, FOLD9 level tables, budgets, reference decks, road Shield / Health overrides, stale generated files, the 640 px media queries) and 3 owner calls (SKCOUNT1-1, DAUNT3-1 filed; CARRY1's picks are superseded by the owner's design pass sheet)
- [x] UXI (shipped 35716be8f): the 12-07 UX packages' 640 px media queries back to the 560 phone breakpoint (only the Forge's 40 px targets change at 561-640 px)
- [x] DATA track (from TESTFIX39): BIOME2-B deck caps and off-list cards, mbb rewards still in packs, Caiman Hatchling / Archerfish re-listed after the owner's cut, FOLD9 level tables (Adder Ambusher, Limpet, Red-backed Salamander), reference decks to rebake. Waits for the owner's design pass where it touches cards (TRIAGE1 12-14: Caiman Hatchling / Archerfish in DATA1214 (TESTDEBT1-1); the rest in TESTDEBT2)

## 12-07 14:13 Owner: one more effect / shader, more background art, end at 16:00
Verbatim (14:12): "Nice!"
Verbatim (14:13): "Do one additional vfx/card vfx/shader and more art generation for backgrounds, boundary, battlefield backgrounds, aiming to end at 1600"
- [x] VFXE (shipped 222cebd2b): a holographic foil shader on the card close-up (pointer-driven stepped sheen, sparkles, Rare light / Epic+ full / Shiny full; one WebGL context; no long tasks at 1x, p95 16.8 vs 16.7 ms)
- [x] ART26: battlefield backgrounds for road maps without one, new battle scenes (bg + floor) for biomes without one, 4-6 board frame candidates in the Morel Hollow style (not switched on; the owner picks) (TRIAGE1 12-14: graphic choice made: ART26-1 a (only the Morel Hollow frame); backgrounds and scenes in ARTRUN1)
  - 14:40 blocked: no generator reachable (the owner's computer was not linked: no built-in browser, no Claude in Chrome). Ready to run: battlefield art for marena, mabyss, mtut, mg, mz, ms, mx, mm, m23, m24, tw, muc, mdg (256x256 palette PNGs, art/battlefields/); new scene slugs (128x128 RGB, art/scenes/, slug tuple in assemble_arena.py ~351, SCENE_OF_MAP ~10048); frames 256x256 palette PNGs (ART19_FRAME has only mu:'mushroom'). At most 40 NightCafe credits.

## 12-07 08:14-08:26 Owner: continue; 8 hours on UI / UX, sound and effects
Verbatim (08:14): "continue"
Verbatim (08:26): "you got the next 8 hours to improve the uiux of the game and beefup the sfx, vfx"
- [x] SFX1207 (shipped d95aa800c): master bus and mixer, richer layered cues, field ambience, busy-moment control
- [x] SFX2 (shipped c50d8c0c6): the sound gaps: On Emerge / Perish / Strike / Struck cues, Wither / Fright / Choke / Wake / Douse / Resist, Swarm buzz, Flying swoop, wind gust, Bulldoze rumble, Barrage volley, field one-shots
- [x] MUSIC2 (shipped c50d8c0c6): soft public-domain arrangements (Mozart in fights, Grieg for bosses, Greensleeves on the map, Satie in Camp Grounds)
- [x] VFX1207 (shipped d95aa800c) and VFXC (shipped c50d8c0c6): field and map accents, core-loop juice, 13 looks for the word-only Maps 0-40 skills, text VFX (status pills, number lanes, chain counter, round tag, title frost / reeds)
- [x] UX1207 / UXB (shipped d95aa800c), UXC and UXD (shipped c50d8c0c6): tap targets and readable text; one chip; fight screen on a phone (results first, next-to-act marker, landing preview, dimmed unplayable cards); Shop leads with packs, Forge bubble docked, Camp gap gone, one level on Profile, tab bars snap
- [x] TESTFIX34 / 35: unused eng35 texts out; the Effects Lab plays again (232 → 0 failing plays)
- [x] VFXD (shipped c891e0c8b): creature idles (sea bubbles, cliff birds, desert lizards, swamp reptiles; at most 2 live at High, 1 at Medium), Mountain Climber scree, Skyfall streak, Heavy Metal glints; pops share one lane per card
- [x] UXE (shipped c891e0c8b): compact Home tiles at 390, one Arena status row, coach tip docked above the hand, trigger cues at Effects None. Its empty default deck was reverted (54 tests start fights on a fresh profile)
- [x] SFX3 (shipped 222cebd2b): sounds outside the fight: pack reveals by rarity, new card, Forge upgrade and melt, XP fill, achievement, reward claim, Energy refill, map open / unroll, hidden node, merchant bell, deck saved, a soft "nope" for refusals. Left: the results screen's "new achievement" chip is silent; pl2 C #10 (the fight theme ducking under the results) fails on the base too
- [x] ENGPREV1 (already shipped as swingAim / swingTargets, 023129291 and ENGPREV2; 12-11 ENG1211 added tests/engprev3: over 24 seeds the loop strikes the preview's targets for Stealth, Backstab, Taunt, Trident, a ranged swing; Tipsy within the preview's options): a read-only target function in the engine, used by the combat loop and by the armed-card landing preview, so the preview is right for Stealth / Backstab / Tipsy / Taunt / Trident and ranged cards (UXF: the loop picks targets inline today); engine-architect
- [x] UXF (shipped 222cebd2b): first session: Part 2 opening 3 lines (was 8), clearer Tutorial Complete, Bramble tip off the cards, a Press Pass tip, side pick one-liner + Story toggle, a default woodland name, "Take my deck" and an XP line. Left: unexplained results / map chips, walking the first real skirmish; the Flying / ranged preview is ENGPREV1
- [x] Fresh-profile default deck: still 20 cards the player does not own (loadMyDeck fallback); fixing it needs the 54 fight tests to set their own deck first (TRIAGE1 12-14: in TESTDEBT2; note in docs/architecture/notes.md)
- [x] TRIG2 merged (On Perish / On Strike / On Struck / On Emerge; "On Spawn" also reads On Emerge)

## 12-07 00:40 Owner: long maps
Verbatim (00:40): "Some (rare) of the maps are long. Let map 41 and 42 be pensive and \"long\" either horizontally or vertically."
- [x] BIOME4 also: Maps 41 and 42 are pensive and long (a stretched node layout, horizontal or vertical); long maps stay rare (TRIAGE1 12-14: in MAPS41; docs/design/parked-ideas-2026-12-14.md)

## 12-06 22:24 Owner: downloads
Verbatim (22:24): "You have permission to use my download folder and downlod it yourself. DO NOT ASK ME."
- [x] Passed to ART25: it downloads the art itself through the Downloads folder

## 12-06 22:06 Owner: the map table first; doublers and halvers; Bolts after Arrows; delete temp files after
Verbatim (22:06): "Do Item 12 first, so i can copy and paste onto my sheet and continue my work. Include all the doubler and halvers (2x damage dealt, 1/2 damage taken, 2x damage taken, 1/2 damage dealt) and include some recommendations if Map 20-40 doesnt havent enuff skills. Remember bolts will be a 0-40 skill, appearing after arrows. Regarding deletion - delete all gif, png, and misc files once youre done"

## 12-06 21:56 Owner: Bulldoze
Verbatim (21:56): "Bulldoze: Now instead, the creature's attack deals damage from opposing all the way to the centre."
- [x] BIOME3 also (D): Bulldoze hits the opposing enemy and every enemy between it and the centre (replaces the Wait shove) (TRIAGE1 12-14: built in BIOME3, 12-06)

## 12-06 21:44 Owner: borders, map skills panel, Headwind, Quick, Lords, Briar Glade, premiere spread, trigger names, rain flash, code audit, a bird map, the map table, finish the stopped runs
Verbatim (21:44, with 3 screenshots: a Flying pill tooltip, the panel legend, his sheet of Maps 0-20): "1. Remove the battlefield borders for now. I feel they are not designed well enough for 9-slicing. Though, I liked morrel hollow's. 2. On the map skills section in-game, add which map(s) it should be premiering at! Flying should premier at Map 5 right (don't think about factions - it would've been new to the otter section) What does "No hit on its own" mean? Remove that if its not useful. For those "Suggested New!" that are also "Counters", they should have both pills. The skill pills order should follow categorically. Group the categories (SS#2) together. Suggested new should go beside new!. They should be half red half blue. Change the colours such that, left half means what it currently is, right half means what it should change to. Black means removed. Add new category (don't need legend for this item) - black like the black/red pill. It represents explicitly don't include. Lastly, put all the suggested (carried) AFTER the existing carried. Lastly, within each category, rank them based on importance to this map. E.g. Flying as a carried skill is very important on height maps! (Rename Suggest New! to Suggest New) 3. Daring re-change: On flying maps, change Headwind's effect on Flying creatures to not double skill but instead, just have 0 effect. In a tunnel map, we can have one where there's perma headwind on the player's side but tailwind on the opposing side - so you can't even combat flying with flying - just win based on pure deck strength. 4. Btw, if a unit gains quick (speed = 2) while it has speed >2, it stacks like Math.Stack(Speed, 2, N) = Max(N, 2). 5. Unique skills in map (signature or lord) have a special boundary denoting them so. I think Lord = yellow, Signature = Yellow w/ shiny top right corner. They can mix together as one category, ranked in importance as well. Also, the thought is that, these lord skills MUST exist somewhere from 0-40, so if they don't please suggest them with the Suggest Lord inner pill. But if it's not appropriate in a certain map, e.g. a skill that makes on death effects stronger but the map doesn't have any on death effects... I suspect you will struggle with this task, but on the high level, the first thing to do is WHAT lord skills should there be? The missing ones, you can create. Then WHERE should we put them is question 2. Can they repeat - yes, but VERY sparingly. As much as possible, ~1 lord in 0-40 only. Common lords like Fletcher, can have +1. There's also a skill I wanted to grant all allies +1 armor for 1 turn. That effect would be a signature-lord skill. 6. The Briar Glade can contain 2 more civilised units - will be the only 'civilisation' based map in 0-20. 7. Even though we have 1-3 unique skills per map (especially >3 in Map 0-3), the premiered skills should be spread out among the first few different skirmishes. 8. On Death (name) -> On Perish. On Attack -> On Strike. On Attacked (receiving) -> On Struck, On Play -> On Emerge 9. When rain transitions (on or off), then I click any button, it suddenly turns on the low-qual rain for 1-2s. Why is it doing that? 10. You have made cast improvements in loading time and size. Can we reduce it further? How can we do audits on our code to make sure we drop unused code, reduce loops, make code more maintainability to reduce its error-proness as well, and AI-readability internally? 11. Where can we squeeze one more height-based biome - specifically tailored towards birds. It's like the more advanced version (0-20) of gannet cliffs - to place 'dogfighter' 12. SS#3: give me a copy-pastable version of skills, biome effects, and biomes from Map 0-50 (proposed by you) 13. Continue the runs i stopped. Finish all."
- [x] 13. FOLD9b, ART25 and BIOME3 restarted (21:50)

## 12-06 13:32 Owner: nav tiers, Forge header, Overwhelm, skill premieres per map, Maps 21-45
Verbatim (13:32, with 4 screenshots of the top bars): "1. Battlefield Borders: 2. At the Forge page, it incorrectly calls it Forge. 3. Forge, Camp, Inventory -> Chest, etc. belong to "Camp Grounds" as a whole. (idk about how we would name things, but basically:) Highest level nav tier: Main Menu, Settings, Profile, Map, Codex, Camp Ground, City (maybe), Shoppes, Arena, Dungeons. Within their pages, they have sub-nav bars, tier 2. Then within those sub-nav page, they have their own nav window like their own main menu if needed. Tier 3. So no more than 2 nav bars at once. Look at the SS, not consistent. 4. What does the skill Overwhelm do? 5. Please add back the list of premier skills per map list again. I notice biomes 21-40 are not complete. Actually good, cause I wanted the volcano to be Map 40 w/ a submap inside the volcano itself. Map 41-45 would be a pensive one. Thinking on empty fields on what happened. The wandering leader also auto-summons itself (even when not from deck) at the start of battle. At Map 41, you get Wandering Wizard. Next, I want there to be a hot and cold biome that is NOT the top of mountains or by the volcanoes. Maybe hot springs and taigas. Also space for war related an city related maps."
- [x] 4. Overwhelm = Stampede (data key overwhelm): leftover damage from a kill carries into the enemy bramble (answered 13:40)
- [x] 1. "Battlefield Borders:" came through cut off (asked 13:40) (TRIAGE1 12-14: answered by UIFIX4 / UIFIX5 (borders off except the Morel Hollow's))

## 12-06 12:30-12:31 Owner: finish the hub work; Lord and Signature skills
Verbatim (12:30, to "what should I do with the hub work"): "Finish it (Recommended)"
Verbatim (12:31): "In Docs/Skillsurvey1: do note some skills as LORD and SIGNATURE skills. These do not count towards the unique list. LORD skills improve other's skills of some type. SIGNATURE skills are really unique and thematic like octolash. For these skills, don't lose them in the mess - i suggest an additional (one) column just for them."

## 12-06 12:20-12:28 Owner: card power targets (RARPOW1-1, verbatim in docs/decisions.json; map offset edited to -10 / +10 at 12:26); Art and Biomes tabs fused; art flags list shows the wrong art
- [x] Recorded as RARPOW1-1 and in docs/project-state.md section 7

## 12-06 11:43-11:51 Owner: unique fields, repricing, econ parked, milestones, music, ROAD56-1, PixelLab, field premieres
Verbatim (11:43): "BIOMESURVEY1-3: one each map. b is not good enough for duplicate effects. Each map can share field effects BUT there must be 1 unique one at least. / SKILL repricing can always happen as we go. don't need to ask me. When there's update- just update. / Move away all Econ action items for now. Let's do them once we reach that seciton. Could you split hte action items by Roadmap milestone. e.g. marketing, beta-testing, .... economy, design etc."
Verbatim (11:44): "MUSIC1-1: Chiptune feels smaller. can be a. But make it soft, and full of instrumentation - otherwise it sounds too simple like those simplex midi files. / ROAD56-1: I won't do anything here yet, since we will only care about this ONCE all cards and their skills are settled"
Verbatim (11:49): "i logged in into pixellab ai on your mini chrome"
Verbatim (11:51): "Same like skill premiers, add a subtab for field effect premiers and 'existing' - just map name - premier names - existing* names. Then a separate table of what they do. (existing means current, skills form previous maps)"
- [x] Action items split by roadmap milestone; Econ items parked (12-06)

## 12-05 00:52-01:48 Owner: lag, battlefield gallery, bees, fungal lines, music, new sea cards, small cards, Maps 0-2 ants and bees, Forestry, skill list, execute the moves
Verbatim (00:52): "in the master hub, show me what battlefield backgrounds we have designed so far. Im thinking of reusing some of them as the general background during battle, while picking one for the battlefield - up-res-ing it. / Note with the new changes, the game is very laggy. Check visually that you are not redrawing stuff again / The bees in the first few map are too big. Use the high-qual bees instead - remove the small old bees, then reduce the size of those new bees. / The fungal lines in morrel hollow - they lag. Make them lag less."
Verbatim (01:03): "Note the lag starts the moment you enter the game. its not battlefield only"
Verbatim (01:12): "are there free classical music we can use?" (answered; decision MUSIC1-1)
Verbatim (01:43): "Sea Urchin with Rock/Clam hats / Colobocentrotus / Royal flush sea slug / Wrong way salmon image - redo / The small cards - just don't put the name. Put the context pips and cost pips very close together. Same symbols now stack very close together. Normally they should be close, but in here, condensed really tightly. / Notes: Can we spread out the ants and bees abit in the first 3 maps. So the first map is focused on the ants maybe, so 2 of them, then the next one is map 1 or 2. For the bees, the first 1 in map 0 with no flying at lvl 0, the other 2 in map 1."
Answers (01:46): bees = "Bee sprites on screen"; new sea cards = "You design all. But the 3 new cards are in general - may not ncessarily be assigned now."
Verbatim (01:48): "Don't introduce forestry till realllly late in the game. Can you show your skill list to me in the master hub? I asked for this before I think - is it in design? I think you can move it to design tab. I realise your cards and map movements changes havent been executed yet. Then release."
- [x] MAPORDER3 (2026-12-05 12:06 owner, docs/design/maporder3-2026-12-05.md): Pebble Beach 3, Lilypad Reach 4, The Long Grass 16; lists, premieres, ref decks follow. Open: road re-tune (Maps 0-20 62 / 74 / 29 beyond 20), a live `__cfg:map-focus` row is keyed by number
- [x] ROAD56 (2026-12-05, docs/balance/road56-2026-12-05.md): Map 17-23 reference decks rebuilt (the old ones held unowned cards), 2 curve rounds on Maps 17-23 (34 of 41 kept); Maps 0-20 95 / 111 / 8 of 151, Maps 0-40 157 / 183 / 22 of 248 (fresh seed 419000 on the 78 rebuilt-deck fights). Open: ROAD56-1 (Savanna / Taiga / Tundra fights the levers cannot reach); the wider package test set not run
- [x] ROAD55 (2026-12-05, docs/balance/road55-2026-12-05.md): MAPORDER3's moved cards re-fitted, 4 curve rounds; Maps 0-20 117 / 126 / 5 of 151 (fresh seed 96 / 113 / 6), Maps 0-40 177 / 200 / 18 of 248. Open: ROAD55-1 (Map 17-24 reference decks, Bee Drone in the rebuilt decks, 18 fights 20+ off)
- [x] PERF1205: lag from boot (home screen first), redraws, Morel Hollow fungal lines — done 12-05 (PERF1205 a/b)
- [x] HUBBF1: hub Battlefields tab with picks (published 12-05)
- [x] SKDIST3 (2026-12-05, docs/design/skdist3-2026-12-05.md): execute SKDIST2's Maps 21-40 card and map moves; Forestry off Maps 0-40; Maps 0-2 ants and bees spread; 3 new sea cards designed (not placed)
- [x] HUBDESIGN1: the skill list (Maps 0-20 list, 21-40 premieres) in the hub's Design tab — done 12-06 (Cards → Skills and costs)
- [x] ART23: Wrong-Way Salmon redo and the 3 new sea cards (PixelLab needs the owner's sign-in) — moved into ART25
Verbatim (12:06): "I asked you to move the long grass before savannah, iliypad after pebble beach."
Verbatim (13:37): "What I noticed in our biome selection: Looking at the art, I want more thematic but beautiful (but rather common not strange zones) from Map 0-40. Lets think on this together / Biome lighting: Can think on this. Also not enough cave (map-level not sub-map level). Need 2-3. / (My thoughts are because, thematically, Biome selects creatures, creatures select abilities and card packs, and gameplay-wise, it's hard for me, (well to first design fun abilities or trigger-actions), but also to assign them to creatures that don't fit.) / (Add a call in Map cards, like rejecting art, it represents "Please add a card here, that potentially could have this ability".) / (By the way, are you able to see my art rejected flags? Do you always have to have me approve your sql statements to edit them? There aint no otehr way? Like creating another API key, put it in an exe, and run that one instead?)"
- [x] MAPORDER3: The Long Grass to 16 (before Savanna Reaches), Lilypad Reach to 4 (after Pebble Beach) — done 12-05
- [x] PERF1205c/d: map canvases, older-Chromium repaints, boot weight (19 MB page) — done 12-05
- [x] BIOME2: Maps 0-40 lineup of common, beautiful zones; 2-3 map-level caves; lighting plan (design + decisions, think together) — done 12-05 (BIOME2-1/2/3 a)
- [x] ADMINREQ1: admin "please add a card here with this ability" request on map cards; art flags and requests hide themselves once met (no database writes needed) — done 12-05
- [x] ART23 also: the owner's 3 art flags (tardigrade, plague-gnat-cloud, mudpuppy) — moved into ART25
Verbatim (19:19-19:20): "continue after release" / "you can also apply it." → answer "Both": MAPORDER1-6 applied, standing permission for Claude's own clears, folds and flags (CLAUDE.md)
Verbatim (21:15): "add an ice submap"
Verbatim (21:17): "your biome changes - im all for. Please give a suggestion list here. / OK propose to me how to condense the master hub by at least 5x. I mean, action items, card design, biome design are the core things i want to see. / then one page for art related and one for vfx related"
- [x] BIOME2 build: A texts and day/night (done 12-05, BIOME2-A), B maps 34-36, Ice Hollow 7 fights, Ice Floes (done 12-05, BIOME2-B), C cards (done 12-06, BIOME2-C: 23 moved, 19 placed, 18 new + 6 unplaced), D art (5 new, 9 retouches), plus an ice side map — done 12-06 (A, B, C)
- [x] HUB5X: condense the hub to Actions, Cards, Biomes, Art, VFX (proposal sent 12-05) — done 12-06 (six tabs)
Verbatim (12-06 02:53): "continue, / Cards: / Entoniscid Isopods / Salp / Myxozoa / Polypodium hydriforme / Echinoids / Dendrogaster / Again, try to condense the master hub by 1) dropping things irrelevant now. 2) fusing htings into one tab. I expect 5-7 tabs only. / Hub page rebuild ok"
- [x] NEWCARDS2: the 6 new cards designed and unplaced (done 12-06, BIOME2-C; prompts in docs/design/biome2c-2026-12-06.md; art still to make)
Verbatim (12-06 03:04): "What decides it all - why do I keep going back to the drawing board: 1. Skill variety 2. Biome variety 3. Creature variety / (1) This is the most important at the start - What is our skills that exist - which to us are basic. Since biome goes first, and 'decides skills', we decide categorically only, on broad strokes. Than we assign asic skills to basic Maps (0-10, 11-20, …). We make sure we don't make too many - leave some leeway e.g. if there's 8 unique cards to be made, have 6-7 good skill sets we want to put. At the same time, it's not super priority, as 1) combo-skills only come up more often when we unlock most of the skills. 2) common creatures at the start should be quite basic. It's okay if those creature slots are 'wasted' - they're supposed to be plain to highlight the great cards / (2) Fun and interesting biomes with unique effects and art. Nothing much to say here. Story somewhat comes into play, but don't focus onto that. I'm also thinking, since we're expanding the "more normal section" from 0-20 to 0-40, … when does Evomax & fossils, Ecclesia, Scrapper, Devilry come? When do sub-factions like cults come? / (3) Firstly, the first time you see each creature, please use its basic name! Save the advanced names for repeat animals. Super pack - summarizing Pack 1-5 in one big pack + 5-10 bonus cards. Cheaper on a per-card basis. The small packs henceforth (after Map 45 maybe), will only be purchasable in the Maps that have the travelers that introduced the Pack1-5, hereby called Subpacks. Mystery pack stays. All these cards + starter + (5) below's cards form Series 0. Faction and subfaction cards have their own category. / In summary, let's do a skill survey Map 0-40 and Biome survey. For me, skill-setting is important. Outside, I shall do art vetting (lowest priority), skill design e.g. variations of nursing like nurse on death OR nurse combos, nurse + armor e.g., then card design - matching the designed skillset to the card. Looking at the card names, the card art etc. We can't be perfect, and a minor mismatch would be - creature x skills = perfect. But it looks like a common card. Nevermind, we follow skill funness. More fun skills generally are higher rarity. Skill in this context is not the raw skill like bleed, but the whole tooling the card has, including its stats and meta (type). / New: (4) Civilization cards. Pepper them throughout Map 0-40, from 50% for 1 per map, up to 0-2.5 per map. At those civilization based maps like war, you have majority civilized units, rhinos with armor (not standing) - again NOTHING ANTHROPOMORPHISED, / (5) Collectathon challenges, puzzles etc. Unlock exp, special art / (6) Quick, group PVE and PVP. / Note on Biomes: more scene and floor art please, for me to pick from. No artificial iconography on the floor art, just natural floor art. Also, ALWAYS summarize my most top-of-mind activities in a unique color and delimiting lines AND my roadmap with delimiting lines. There's too much text. You can play with bold etc, and other rich abilities. / What we need is the surveys I requested for. To continue" + "Then continue. Then release when ready."
- [x] SKILLSURVEY1: skill survey Maps 0-40 (broad categories by biome, basic skills by band 0-10 / 11-20 / 21-30 / 31-40, fewer skill sets than unique cards, commons plain) — done 12-06 (survey written; your SKILLSURVEY1-1/2/3)
- [x] BIOMESURVEY1: biome survey Maps 0-40 (unique effects and art; when Evomax & fossils, Ecclesia, Scrapper, Devilry and sub-factions such as cults arrive) — done 12-06 (survey written; BIOMESURVEY1-3 decided, -1/-2 yours)
- [x] NAME1: a creature's first appearance uses its basic name; advanced names for repeats. Built 12-06 (pkg-name1, 183 renames; civilised cards name their gear) — done 12-06, released
Verbatim (12-06 11:30): "FOLD9-1: b. Save that all my redesigns are gameplay-first, you may rebalance based on your card testing. Skill budget is only a guide, not a real gate. / PREMIER: I'm reading the skill premier recommendations - thanks. Remove the unimportant tabs inside like "By Band". Do the same for the rest - a human can only keep track of the most important 1-2 items. / VFX Lab: Combine everything together into one page. Tag each one as existing or proposed or previous. Tag as type also, atmosphere, battlefield, skill effect, creature vfx, text vfx etc. (In this run, help me add more too.) You can tag the date added too. / Pixllab is signed in. / My run right now: Looking at your Biomes, looking at your skill premiers choice."
- [x] FOLD9: the owner's 34 live card edits of 11-19 .. 12-04 were never folded. Done 12-06: 25 folded (rows cleared after the release, supabase/proposed/fold9-2026-12-06.sql); 9 kept live over budget, owner call FOLD9-1 — done 12-06 (25 cleared; FOLD9b for the 9)

## 12-02 23:08 Owner: Prepare, top-down battlefields
Verbatim: "New skill Prepare. Can be laid somewhere between Map 18-28. The battlefields, can you generate some samples of them from a topdown view, so it looks like im placing creatures directly onto the field? Highlight the from the top view". Asked what Prepare does; owner: "-N wait to a random ally 'waiting' card".
- [x] REWFIX1 (from TESTFIX21's rewards-pass, Claude's calls under the standing order): selkie-wavebinder: drop its leftover pack source (unattainable); glowworm-cluster (Ecclesia line) off Map 34 (Ecclesia from 77; no magic on 0-40) → a natural cave card; Volcano Lair: one unique reward on 20-B-4 (keep the fire-drake hatchling, move the caldera wyrm per SUBMAP_KEEP); Smugglers' Grotto's unique card onto its last node.
- [x] ART20: top-down battlefield samples (4 biomes) with lanes / slots readable from above, plus a highlighted version and mock-ups with cards placed. (ART20b without a centre lane, 12-02.)
- [x] CARDPOW4 (BUDGETF1-1 c's prerequisite, 2026-12-04): heavy cards re-rated with 15-Health brambles and 6 copies at Levels 1 and 10. Wait's credit holds; Lumber 1 is under-credited about 3x, and Lumber 2+ is a cost question rather than a budget term. BUDGETF1-1 updated; `docs/balance/cardpow4-2026-12-04.md`.
- [x] PRICE3 (2026-12-04): the estimated (theoretical) skill prices on Maps 0-40 cards measured with the pipeline's standard test; 17 price changes and Offspring's copy proposed; 6 read nothing in that test and are kept (context named). Decision PRICE3-1; `docs/balance/price3-2026-12-04.md`.

## 12-02 20:27 Owner: flavour before balance
Verbatim: "its ok. design first, issue to skirmishes first, rebalance later - in a sense flavour first, before balance"
- Road drift check stopped; its unreviewed edits are stashed (stash "ROADDRIFT1 partial").

## 12-02 00:25 Owner: profile card and cosmetic rewards (in this release)
Verbatim: "Profile card personalisation: Besides avatar, title, name effect, banner, border - what else? Decor 1, Decor 2, Pet 1, Decor 3? Spread the rewards throughout. These packs cannot be bought, but earned from achievements or by playing. Skirmishes sometimes drop them (super rare, <1%), but the most common way is progress. You get like 1 guaranteed cosmetic per 3 maps from a pool. So far, we won't have a way to buy these cosmetics or have utility - like grind them down etc. Other personalisation unlocks: Number of badges you can show, allow you to show collection level, feature to add: show damage done, damage taken etc. Include this in the release."

## 12-01 23:13 Owner: personalisation user story
Verbatim: "Personalisation: A whole big user story. 1) Establish what can be personalised. 2) Add items for each. Including high rarities. From Map-20, only up to Super Rare at max. Usually rare is the highest. Map 20-40, maybe abit higher, at unique."

## 12-01 22:43 Owner: decisions, leader bug, skirmish leaders, acid question
Verbatim: "Clear all my decisions and decide by yourself. Those critical you can leave to me, max 10. Bug: When leader dies, loyal creatures' pips dont disable. Only at the start of the next turn. Next, it's not clear which unit is the leader. Next time make it more apparent. Skirmish design wise, we try to avoid having the leader in the deck as well. Skirmishes can break the leader law btw, they can use any as leader. The leader comes out with purple skill text "Skirmish Leader" if they are not fit to be leaders naturally. However, occasionally, having like 3 copies of a card + a copy as a leader is okay. Can I check something - are structures & brambles weak to acid or something? Blue dragon, w/ 3 attack, dealt 5 damage rpeatedly to the enemy bramble"
- Decisions: 50 decided by Claude (defaults; superseded ones marked), 7 left for the owner (live DB writes, purchases, hooks, the road CPU planner, pack currency, Steam demo).
Owner 22:44 (verbatim): "After changing and settings option - do not close the settings! The post-round wait -> reduce it by 40%."
- Answer: not acid. Blue Dragon has Supreme Tide, which gives +2 Attack at all times (3 + 2 = 5), against creatures and brambles alike.

## 12-01 00:30 Owner: async battle arena (10 / 20 players)
Verbatim: "then continue building the async battle arena (10, and 20 player) versions. You can start with the skeleton - everyone starts with the same deck, then loses when they lose 5 times. Each round they gain a card selection and potential buffs to themselves, to their field (assymetric) or to the card themselves. Even sacrificing cards, combining cards - all that good stuff. Think about collecting relics to make your field stronger (every 10 rounds) etc. You only have 20s on round 1, then 40s henceforth. Round 11+, you have 35s, reducing by 5 eveyr 10 turns, to a minimum of 10s. Field effects general during the game - idk if it changes or its static. Build a static one at first, release when all done."

## 12-01 00:23 Owner: faction cards
Verbatim: "Set up the faction cards. Faction cards are as described in the past - on the delivery mechanism, on how copies are always in some pool, but there is a predictable delivery of cards (1 per except common (x2)) as well -> growing by rarity, but occasionally skipping. Map 0-20 contains 15, since most of them are released early on. Map 21-40 will contain the next 10. Map 40-60 will then contain another 10. Note. You can get the other faction's cards in the generic pack, but not in the predictable one. Lastly, they can't be fused or dismantled since they're a limited resource. Then add a few generic cards within the faction pack - both sides. Maybe 5 per 20 maps"

## 12-01 00:21 Owner: review pack, card packs
Verbatim: "prepare the master hub, game's card list and skirmish list for my review tomorrow morning. Also help me set the card packs as I demanded previously. Help me choose which cards are skirmish cards, which cards are from the packs, and about 10+ cards extra per pack, and such that all the first 3 packs have the same size. Map 21-40 have only 2 packs. Maybe the same size... see if its possible without going over. (should be possible since less unique cards per mission - maybe you split it by Map 21-31 = Pack 1, 32-40 = Pack 2). From henceforth till 100, each 10 maps, 1 pack. Only past 100, every 15 maps = 1 pack."

## 12-01 00:19 Owner: long-range eras after Map 40
Verbatim: "40-50 im not sure. I think we ramp up the expansion, conquest and civil society aspects. 50-60 i recall i said magic. 60-70, not sure - escalates to learning about darkness (devilry) in 66. same for lightness (ecclesia) in 77."
- Eras (roadmap, not built): Maps 41-50 expansion, conquest and civil society (the Kingdom maps fit); 51-60 magic; 61-70 escalation, darkness (Devilry) learnt at Map 66; lightness (Ecclesia) at Map 77. Written into docs/roadmap-and-backlog.md.
- Owner 00:19: "scrap yard can be 45+." (the Scrap Yard opens from Map 45)

## 12-01 00:18 Owner: no magic in 0-40; Evomax 31+, Fossils 35+
Verbatim: "When done, continue. Map0-40 shouldnt't contain magical creatures by the way. Evomax creatures slowly get introduced at Map 31+. Fossil creatures, 35+ (but these are rare, maybe 1 per 3 maps kind of frequency)"
- Evomax from Map 31 (slowly); Fossils from Map 35, about 1 every 3 maps (replaces SKILLDIST1-4 a: 30 / 33).

## 12-01 00:13 Owner: boss units and boss levels
Verbatim: "One mistake i often see. Your boss unit in maps are reused in prior skirmishes.. don't do that! To make it more scary btw (cheaty way), make it 0.5-1 level higher than the skirmish average. Note, level 10 onwards is very hard. 1->7 = 7->9 < 9->10 (somewhat - i forgot our scaling chosen). 10->11 > 1->10, 11->12 = 2x 10->11 and so on. So don't make the boss unit 1 level higher without a calculation involved. Like, a flat exp higher since exp scales exponentially. Maybe Map0-10, roughly equivalent to 2->3 worth of additional exp to that boss unit. Map11-20, 3->4 worth... and this keeps climbing slowly using a predictable algorithm."

## 12-01 00:04 Owner: faster multi-strikes
Verbatim: "Twin strikes and triple strikes go to happen faster."

## 12-01 00:03 Owner: the priority coin
Verbatim: "Interesting dynamic. If you have the 'coin' (priority), your skills go first on tie. E.g. both summon pounce - someone's goes first. You summon pounce onto an ambusher. Coin guy goes first."

## 12-01 00:00 Owner: road order, tertiary skills, trigger share
Verbatim: "when building the road, tune by design FIRST (w/ good spread), skill budgeting SECOND, then simulation tuning THIRD. Make sure skills like resources with tertiary effects are measured effectively and correctly such as delivery and a skill that gives all allies +N armour until end of turn when ready. Make sure to make at least ~15% of the cards trigger-based. This starts from 0% climbing to 20% from Map 0-40. Some per turn, some on death, some on play, some on ready, some on attacked, some on attack,..."
- Rule added to docs/workflows/balance.md (design → budget → simulation).
- Trigger share 0% → 20% across Maps 0-40 (≥15% overall), mixed trigger types: in SKILLVAR1.

## 11-30 23:57 Owner: art, Codex book, boards, Huge, text fx, field design, skills, nav, mobile
Verbatim: "1. Generate backgrounds for each map 0-40 if you haven't done so. (The doodads on the map still can exist there) 2. The 'areas' that appear on the map like arena, nest, submaps, codex etc, appear as more than just emojis, but actual small little gif/png-dads. Except maybe codex - it's a book we pick up. And we pick up different collections, first the bestiary, then the magus spellbook (magic), hunter's guide (skills), each map function like forge gives its own guide, accessible in the codex (in the how-to section, all bundled toegther, each giving one chapter. The first how-to is how to survive on the road - keeps getting longer. Learn about items etc. 3. In the battlefield itself, generate a 1-3 unique battlefield pngs as we described. Then around the battlefield board, choose from a few choices or wooden, metal, acid etc etc (at east 20 choices+). So for Shore, we can have a sandy battlefield board, a sand by the beach battlefield board etc. (Quite zoomed in from the above, as if the creatures were to scale to the battlefield board art) 4. New skill (Huge) - takes up 2 slots. Is considered a -1 (gives you +1 more budget). 5. Can we make text dance, jiggle, or ficker, transition around a gradient? 6. Can we warp music then funky spores are thrown around the map - may be relevant in the boss map of our rotten hollow. 7. Design the map effects well per map. I imagine something like 3-4 varying field effects, not all used at the same time, but 1 or 2 of different pairs. Then the boss picks like 2-3 of them, and makes one or two of them reallly tuned up. 8. Once you're done, chosen ALL the creatures for 0-40, then chose ALL their skills so they are varied. E.g. for simple skills, we can have 1-3 cards. But the rest must be combo. For cards like parasite - the first one is enough, the rest must have funny effects beside just parasite. You must use your judgement on what is a simple and what is not a simple skill. Zeitgeiber and statebased skills are simple-simple - they almost don't count (like flying, tide etc). So there can be many overlap. It's the other skills the creature is holding that counts. 9. I told you to improve the navigation menus and subnav menus already. They're not excellent at the moment. 10. Improve the mobile and iPad experience of the game for me. 11. Update the cross-platform versions once ready, and release"

## 11-30 21:52 Owner: skills across Maps 0-40
Verbatim: "continue. Map0-20's skills now can be simpler. Base on our previous skill set - i think you can divvy those and a few more between 0-40. Note that we will introduce fossils and Evomax at 30+ (I think!)"
Owner 22:11 (verbatim): "We can play with a lot more skill combos with 0-40 maps to play with. 0-20 starts gentle. 21-40 mostly the same skills from 0-20 (i know we said the skil ldistribution from the past) but in uniqu form e.g. triggeres"

## 11-30 02:14 Owner: combos, counters, Changelings
Verbatim: "Strong diurnal + something that benefits from great attack such as twin strike. So in the night, nothing much. In the day, super strong. Need to plan ahead. / Draw on kill - ok more options / Gain stats just by being alive - per turn. / Inspire all allies - all allies get N inspiration tokens (before combat) / Maybe something about moving a pounce unit and it repeats its pounce. / Setting status tiles per status/element e.g. burn tile or poison tile skills. Or even tornado and tsunami to move units around. Defo not 0-20. / Dynamite + ally casting fragile on enemies. / Remove Changelings from 0-20 btw. / Hmm how do i combo off things that put counters like expose-rs / Healers - ez: Herbalist. Anything else? / Fortifiers - give armour to teammates (idk how) / trying to think, 1) what is the counter to each main skill, 2) which skill combi makes the two become more powerful than its mere sum!"
- [x] CHANGE1: remove Changelings from Maps 0-20 (direct owner order; done 2026-11-30: all three unattainable, 28 ref decks re-pointed; the full road measure is still to run).

## 11-30 02:07 Owner: notes (items, attack again, biomes)
Verbatim: "Armor boars are in future cities / Leech that heals on any bleed / Pulveriser / Attack again skills - too powerful if theres a card like that unless theres severe downsides like - gain Reckless until start of next turn - do double, get dealt double / Berries - start of learning about items. What about more unique items? How to give, how to steal? / No more equipment idea / Have we really explored the ice well enough, what about an icy cavern. / Maybe instead of icy and volcanic so fast - theyre just frigid and hot. / L3 - desert, red woods, ocean L2 - river, L1 - prarie, plains / We're already moving things around so much. / I htink what ive learnt is - its ok that map0-20 is strategically basic. It will be expanded upon in future expansions. / Map-wise, what do you think? Should it be as is, or moved around abit so that 0-20 covers more basic biomes?"
- No new equipment ideas (owner 11-30). Equipment already built stays.
- Maps 0-20 may stay strategically basic; expansions deepen it (owner 11-30).

## 11-28 12:45 Owner: UI polish list (UIPOLISH1, after ROADFIX7)
- Owner (abridged): 1) Spore cloud shows "?" and hovering opens the field-effect window instead of a card detail. 2) Hovering important words in any description (e.g. "lumber" in Forestry) opens one dynamic glossary window that appears from the hovered word (a single instance, not many). 3) The Zz sleep text and pack Get! / New! labels: overlapping bordered rectangles make a cut look; use clean floating text, no lines. 4) Zzz animates slowly: Zs float off and fade, a new Z takes its place (recycled). 5) Environmental effects must be clear when they fire: a context pip on non-passive field effects (⬆️ play, 🃏 pitch, 💀 die, ⏱ per turn) that lights up when it triggers, then fades. 6) Effects Lab: Clear and Resolve board on the top row with Mine <L / Mine >R. 7) Resource-gain symbols rise from slightly higher up the card (better contrast). 8) A skull-opening zoom transition into the multiplayer dungeon (like entering a submap); and one for the Deep Jungle (dark purple and dark blue grass among the dark green, eerie). 9) The standard buttons (Collection PvP / Standard PvP) and the main menu look dull: spice them up a little, still simple, more inviting.
- [x] UIPOLISH1 items 1-10 and 12-16 done 2026-11-28 (CHANGELOG, tests/uipolish1-2026-11-28.js, shots docs/screens/uipolish1/); item 11 (Lumber Rush art) waits for PixelLab downloads. Notes: #1 read as the Environment card (its hover is now the card, the picture shows before the rule is known; the rule line still reads ? until seen); #8's Deep Jungle is not a map in the game, the eerie grass plays when entering The Canopy (rainforest side map); #14 the enemy's undead / burrowers rise from the ground, other plays still fly in from their hand; SQL proposal supabase/proposed/uipolish1-2026-11-28.sql (not applied, not needed for the feature).
- [x] 12:50 owner: 10) Multiplayer entry: replace "Open a room / play w CPU / [ROOM CODE] Join" with Play and Private; Private opens a sub-window: enter a room code, then Host or Join, with all good and bad paths (no room with that code; a room already has that code). The code reads ****-**: 4 characters required, up to 6, letters and digits, hidden, with an eye button to show them. (in UIPOLISH1)
- [x] 12:55 owner (in UIPOLISH1): 12) Multiplayer dungeon magnifying glass: clicking it should show row 1 vs row 1, with a glimpse of row 2 only if it exists. 13) Finish the end-of-round animations first, clearing pips, symbols and effects, before "Next round" shows. 14) On the next round, show the opponents playing each card, not just spawning; skeletons and similar creatures rise from the ground (dirt kicked up, soft crawling sounds from the sound library, not generated).
- [x] 12:57 owner (in UIPOLISH1): 15) When a multiplayer dungeon is completed, the players come out onto the Conquest map that holds that dungeon (not the Arena / raids page).
- [x] 13:38 owner (in UIPOLISH1): 16) On round end, pause 1.5 s at 1x speed (scaled with game speed) before the next round, on autoplay and in normal play, so the end-of-round ("downkeep") effects can be read (seen in the Arena).
- [x] 12:45 owner (verbatim): "The Arena's multiplayer dungeon should be moved to the page with raids, dailies and now that." Move the multiplayer dungeon (The Tidelock Vault) out of the Arena's Co-op tab onto the page that holds raids and dailies (in UIPOLISH1).

## 11-28 03:07 Owner: combo tables by skill, card line order, glass cannons, archetypes
- Owner (verbatim): "Saw the skills tables. Able to separate the combo column into skill 1 column (spans) and then sub rows in col 2 for all combo skills. In col3 and so on. Skills have id so follow that precedence. If flying and venomous showed up, no need venomous and flying any longer. On card displays, follow this inherent ordering - zeitgebers like tide flying diurnal etc come first then the passives then the triggers. The passives themselves are split into the onplays like pounce and perturns like arrow and the permanent like thorns. Onplays first, perTurns last. Glass cannons and walls use sparingly. They must have been designed for that purpose not just becuase the stat fit. Anyway, besides all the onplay version of buffing and nerfing skills, we need good ondeath skills and … Generate deck archetypes like early game attackers, mid game, and end game controllers. So the cards must facilitate them. So some cards are engines and some generate value over time. Some put the pressure on immediately and are very reactionary - oh protect all this turn cause I see your guys are ready next turn"
- [x] UIORDER1 (after TESTFIX14; done 2026-11-28): card skill lines in order: zeitgebers (Tide, Flying, Diurnal, Nocturnal ...) first, then passives (On Play kind like Pounce, then permanent like Thorns, then per-turn like Arrow), then triggers.
- [x] ARCHETYPES1 (done 2026-11-28, docs/design/archetypes1-2026-11-28.md; decisions ARCH1-1..6) (design only): deck archetypes for Maps 0-20 (early attackers, midrange, late controllers; engines, value over time, immediate pressure, reactive "protect all this turn"), the card roles each needs, gaps, good On Death skills, and which glass cannons / walls are designed vs accidental.

## 11-27 18:37 Owner: collapse every item; the skills / combos list by section
- Owner (verbatim): "Collapse the master hub - have you done that yet? for each tab, for each item in each tab? But anyway, where's my list of skills and combos and count for each section in design?"
- Answer: the list is in the 🧩 Effects 0-20 tab (By card), moved out of Design on 11-27.
- [x] HUB5 (running): every item in every tab collapsible, closed by default, Expand / Collapse all per tab; the By card view grouped by the Design sections (skills + counts + that section's pairs); a Design card that opens the Effects tab. — superseded by HUB5X (12-06)

## 11-27 11:22 Owner (on phone): swaps, fun redesigns, card sources
- Owner (verbatim): "1. Whats the status of your recommendations for swaps - whats the reason. I suggest cancel for now 2. Whats the status of our discussion for card redesign to make it fun. Such as on death - rend + desc: player has to time the rend so that it doesnt affect him as badly. 3. Overall what are packs, skirmish rewards, starter, faction etc."
- Done: the pending swap / list proposals cancelled for now (COMBO1-1..5, MAPEXEC1-1 SQL withdrawn, MAPEXEC1-3, CARDS1-1, ROADFIX4-2 = leave). Asked: also revert MAPEXEC1's 57 list edits that went live in today's release? (the road was re-fit to them).
- [x] SKILLS3 build design note (built 2026-11-27, SKILLS3-B): 💀 Rend {who: around} hits every unit beside or facing it, both sides (yours too), so the player times the death (owner 11:22 example); on no card.

## 11-27 10:18 Owner: ritual card placement (candles)
- Owner (verbatim): "When you place a ritual card: as the card animations and transitions onto the board, it goes dark. It's slightly transparent so that we can still see the ground underneath. Then, the candles slowly appear (fade) one by one over 1+s, the more candles, the slightly longer it takes. The candles light when that corresponding effect is complete. Hover etc is the same, but it also shows the progress of the ritual in the same shape!"
- [x] RITUAL1 (done 2026-11-27 inside VFX1): a unit in its Ritual is a translucent dark card (no filter) with the ritual shape and one candle per condition at its corner; the candles fade in one by one (1 s for one, +0.25 s each more), each lights (catches) when its condition is met, the darkness lifts when all are; the hover shows the shape with have / need. Effects Low and reduced motion: static candles, lit state kept. Limit: progress is the engine's at the end of the round shown, so a candle can light a moment before the replay shows the death / draw that completes it. Lab: st-ritual-rite; test vfx1-2026-11-27.

## 11-27 10:03 Owner: animals that punish predators on death; a grazing carp
- Owner (verbatim): "Other creatures: Green Carp - eats algae and kelp! A creature that evolved to punish predators by being poisonous or similar on death. Teaching predators to avoid them - not through inherent protection. What animals have this? We can add a range of them (2-4) from different environments into the game too"
- Answered in chat: aposematic animals: monarch butterfly (meadow, in game as Monarch Wingblade), rough-skinned newt (forest streams), hooded pitohui (rainforest canopy), boxfish (reef); in game already: Cane Toad, Blister Beetle, Ladybird Guard, Nudibranch, Pufferfish Bulwark. Real carp are freshwater (grass carp eats water weed, silver carp filters algae).
- [x] HUB8 (owner 2026-11-29 17:31: "on the \"every combo used\" section - can we make it dynamic - reacting to our updates? Also, link actions with their passives like nurse <-> nursing, embrittle with fragile e.g. This is so, on play -> draw a card is grouped in the same section as all draw card sections. On-death arrow would appear with the arrow col for example. So we see arrow + flying, arroww +..., arrow + on-death e.g."): the hub build regenerates the effects-by-card / by-list docs from the current build; trigger actions fold into their passive family (Nurse ↔ Nursing, Embrittle ↔ Fragile, ⬆️ Draw with Draw, 💀 Arrow with Arrow) so pairs read "Arrow + 💀". Done 2026-11-29 (CHANGELOG, tests/hub8-2026-11-29.js): the hub build regenerates both docs when index.html or the build id is newer; families in tools/hub/effects_groups.js.
- [x] TIPFIX1 (done 2026-11-28; owner 2026-11-28 21:09: "in the card tooltip on hover, it doesn't say Tide - what. Just Tide. although the card itself is Tide 4. Fix that for this and all similar skills"): every hover / tap tooltip shows a valued skill with its number, as on the card face.
- [x] 2026-11-27 (owner 09:59): the Map Skill Table artifact now points to the hub (🧩 Effects 0-20 -> Map skill table); its content lives in the hub.

## 11-27 09:55 Owner: costs and sockets (future), keep building VFX
- Owner (verbatim, abridged): "Gem socket activation - the gem socket now accepts gems - costs alot (normal currency) + progression currency (maple leaves - much rarer if i understand it correctly, mostly tied to progression). Packs never cost progression currency. Im considering if progression currency can be gotten anywhere else... for now, im accepting trickle. Emplacing or removal of gems onto card gem sockets cost very little currency. There is a circular socket style, only for my 0-20 diurnal and nocturnal units and very far ahead units in the future. Similar to gem sockets, but they only accept the moon and sunspheres. (there's also starspheres). ... super late in the game, map0-20 and especially starter units are very out of date. thats why we designed the over-level system 11-15. At a certain evel, these early circular socket unlock cards get 2 circular sockets, not 1! Anyway. Just for future thought. Keep working on making card (itself) vfx, card (outward) and skill vfx, field vfx, potential boss vfx like cages, skeleton bosses, mages, sea-like etc."

## 11-27 09:47 Owner: condense the hub; Effects tab
- Owner (verbatim, abridged): "Condense the master hub. Condense the decision making points you can do on your own. Condense tabs uneeded. Mastr Hub Design strikes and attack shapes and following tables-> make it wider ... I want a tab for every effect used on a per card basis from map0-20 ... a very short summary for ALL symbols used, and the count ... every combo used ... glass cannon (low defence), and wall (no attack) ... the list of triggers table ... list all combos used (dont list glass cannons and walls first)."
- [x] Done 2026-11-27: 🧩 Effects 0-20 tab (by card: 400 cards, every symbol + count, 286 combos used, 18 triggers, 250 pairs + 49 with 🥂 / 🚫; by list: moved from Design, wide); tabs: 10 in the bar, 18 behind ⋯ More (none removed); 35 decisions settled by Claude or by the owner's own words (30 left open), each outcome says which.
- [x] UISWEEP3 done 2026-11-27 (UISWEEP-1/2/3, STATE2-1/2): one top bar with the fixed core on every page, one 🏠, one ↩, curtain close-swap-open for places (880 / 420 ms), 280 ms fade-through, 200 / 140 ms pop-ups, two breakpoints (560 / 900), Codex filter row on phones; `docs/CHANGELOG.md`, `tests/uisweep3-2026-11-27.js`, shots `docs/screens/uisweep3/`

## 11-27 09:39 Owner: animated card skins (PixelLab animation) and a cheaper static skin
- Owner (verbatim): "(I like the squid you just posted. are it separate layers). Pixellab ai supports doing animation (w/backgrounds too!). So we can do the eagle doing wingbeats. (Cheaper skin for players would be just the eagle static - but speed lines around"
- Answer: yes, ART17-T version A is three layers (water, squid, glow) cut from the one existing image.
- 2026-11-27 10:21 owner (verbatim): "I saw the speed lines you made for the static eagle. The animated version of it has 2 tiers, one with just the speed lines moving past, stage 2 with the bird actually animated." So the eagle skin ladder: static skin = still bird + still speed lines; animated tier 1 = still bird, speed lines moving past (ART18b V2); animated tier 2 = the bird animated (PixelLab wingbeat frames, ART18) with the moving lines.

## 11-27 00:07 Owner: cool combos on Maps 0-20
- Owner (verbatim): "i mentioned the skill thing only for cards we'll chooes for map0-20. we want to make sure all cool combos are there. for people to play with"
- [x] COMBO1 (done 2026-11-27, docs/design/combo1-2026-11-27.md; 35 combos: 26 ✅ / 6 🟨 / 3 🟥, 31 ✅ after fixes; decisions COMBO1-1..5) (design, docs only): every cool combo (stratagem) a player could build, checked against the Maps 0-20 lists (main, side, Special, Level skills): can both halves be collected, from which map, and at what rarity; gaps filled by proposed card picks for Maps 0-20 lists (existing cards first, NEWCARDS1 cards as candidates); the owner chooses.

## 11-25 23:59 Owner: SKILLS3 for ALL cards; doublers / halvers; elements; effects summary tables
- Owner (verbatim): "For this design splash, we are looking at ALL cards. So for both 2x and halver - Status: 2x ally damage, 2x opposing damage taken; half ally damage taken, half opposing damage. One token expires every upkeep. So if it has 3 Vulnerable, it becomes 2 Vulnerable. Skills that apply: idk what they are called. But the first time its introduced, it's plain - meaning onHit. Then you get the On Play and On Death versions after. Elements: Fire: Burn; Ice: Frozen; Acid: Corrode; Poison: Poison; Water: Wet; Electricity: -; -: Bleed; -: Paralyse; -: Vulnerable, etc. How do they combine? water removes fire, fire burns of wet. Hmm. Elemental Mastery skill or something better named will increase the damage of all attacks of that element by N. Let's summarise how we've been playing with the effects here. The plain ones you can leave in the top table. The mid table are hybrids (multi-line). The bottom table are stratagems! On-play render vulnerable -> combos well maybe. Resource ones are also in the their own category, way in the bottom"
- [x] SKILLS3b (done 2026-11-26, docs/design/skills3b-2026-11-26.md; SKILLS3-3 and -7 revised, SKILLS3-9..11 new) (design, docs only): the four x2 / x0.5 statuses (ally deals x2, foe takes x2, ally takes x0.5, foe deals x0.5), one token off each upkeep; skill ladder: first a plain On Hit form, later ⬆️ On Play and 💀 On Death forms; the element -> status table and how they combine; an "Elemental Mastery" skill (+N to that element's attacks, better name); an effects summary over ALL cards: plain (top), hybrids / multi-line (middle), stratagems / combos (bottom), resource effects last. Revise SKILLS3-3 / 3-7 to match.

## 11-25 20:31 Owner: skills for Maps 0-20, payoffs, packs, elements and statuses
- Owner (verbatim, abridged): "Add back Carnage. DOGFIGHTER N - Deal additional N damage to flying units. ARROW ON PLAY (arrow up emoji for ON PLAY). EMBRITTLE OR REND ON PLAY, HIT. MORE ON DEATH EFFECTS (skull emoji). ON PITCH (black card). Specialist healers and attackers - allies in left/of type/injured. Arrows dont give the on hit bonuses like rend, daunt, or bleed and venomous. ... we want to create a list of very cool effects that can lead to interactions or just cool on their own. Rending on hit versus rend on play is a very different outcome. ... PAYOFFS - rare; maybe in sub-maps or rare cards in boosters. Definitely fletcher, broodmother, those venom boosters etc. should be in 1 card each. High rarity cards in boosters, so many an additional 5-10 in each of the 3 packs. As long they don't seem like they dont belong - it's ok. E.g. don't put ice animals in the first pack. But they don't have to thematically fit into one of the pack N maps. Simplified wet - electric does +1 damage, and all chained touch creatures get dealt 1 electric damage. We have to think about wet, fire, etc. really seriously. Does fire type damage inflict fire debuff (burned) AND damage? ... Which others cancel each other out? Obviously water type damage deducts immolated tokens. What are the related statuses effect to each? ... Is it messy to show SO MANY tokens? for example, wet we can just show it being wet - aka boolean status."
- [x] SKILLS3 (design, docs only; done 2026-11-25, docs/design/skills3-2026-11-25.md, decisions SKILLS3-1..8, SKILLS3-1 decided by the owner's own icons): the cool-effects list for Maps 0-20 (Carnage back, Dogfighter, Arrow / Rend / Embrittle On Play vs On Hit, On Death 💀, On Pitch, targeted healers and attackers) with real-animal carriers; payoffs 1 card each on side maps or rare booster cards; the element and status model (damage vs status per element, what cancels what, boolean vs counter tokens, simplified Wet); 5-10 high-rarity additions per pack. Decisions after.
- [x] SKILLS3 build, engine part (done 2026-11-27, package SKILLS3-B): trigger icons ⬆️ / 💀 / 🃏 (SKILLS3-1), status tokens (SKILLS3-9), the ladder forms as kinds "when" (SKILLS3-10), Wet yes / no with the shock chain and fire / water / dry weather (SKILLS3-7), Dogfighter (SKILLS3-4), Attunement (SKILLS3-11), Warning Colours (NEWCARDS2); prices, texts, tests; no card carries a new form or skill.
  - [x] Deferred list / card changes (owner 11-27 11:22: "I suggest cancel for now"; no map list, pack, Special or reward was touched): Dogfighter carriers on Map 3 (Great Skua added: Flying + Dogfighter 1 for Bleed 2; Peregrine Stooper Dogfighter 1 from Level 2) (SKILLS3-4); Carnage back (Raven Scout Map 13 Special, Dust Hyena back on Map 14, Map 22 drops Carnage) (SKILLS3-5); one card per payoff (Eagle-Owl Quartermaster Map 11 Special + Aerie Vault, off Maps 15 / 23, Fletcher off Armory / Mother Carrier; Wolf Spider Mother Map 7 Special, off Map 8 and Map 0's side map; Inland Taipan Pack 3; Cone Snail and Bloodscent Shark rare in Pack 2; Bogfire Newt Lilypad Reach; Plague Gnat Cloud Mycelium Deep; Newt Doctor off Map 21) (SKILLS3-6); pack additions 8 / 10 / 8 via pack-extras.json (SKILLS3-8); the Attunement cards (Fire Hawk, Ice Fish, Caustic Scorpion, Sperm Whale Elder, Electric Catfish) (SKILLS3-11); the ladder carriers on Maps 21+ (Osprey Plunger to Map 28 as ⬆️ Rend, Porcupine Roller, Skunk Gasser, Sea Cucumber, War-Drum Mandrill, Marching Elephant, Musk Ox Matriarch, Reefback Turtle; Embolden to Map 26) (SKILLS3-10); NEWCARDS2's Warning Colours cards. (TRIAGE1 12-14: cancelled by the owner 11-27; superseded by his 12-10 redesign)
  - [x] Not built, outside SKILLS3-B's brief though in SKILLS3-7's text: acid hits add 1 Corrode; fire and ice cancel (fire thaws Frozen, ice puts Burn out); Corrode shown on the Attack pill. Also open: Embrittle merging into Rend (SKILLS3b, no decision), SKILLS3-2 (On Pitch), SKILLS3-3 (x2 / x0.5 on Maps 0-20). (TRIAGE1 12-14: the element extras decided in ELEM1-1, built in RULES2; Embrittle stays the on-hit Fragile (TILES1-5); SKILLS3-2 / -3 closed)
- [x] FIXPACK1 add (done 2026-11-25 by TESTFIX11; checked 11-26): `triggerSpent` in arena_app.js marks `onPitch` as spent on board units (UIQ2 meant On Discard); harmless until a Cache card exists (SKILLS3 note).

## 11-25 00:22 Owner: execute the skill recommendations, vet the cards ("go ahead and conquer ... results next morning")
- Owner (verbatim): "Create recommendations based on the skill recommendation in design in the master hub and execute those recommendations. (See SS#1: Why are there so many skills on Eeyrie heights? recommended, chosen, or otherwise) Vet through each card after - if it doesnt fit the theme - for example a late-game animal with too simple an effect - maybe we have to change it or consider doing trigger->actions instead, which have infinitude of possibility. Something to think through while you are doing this is, we want more active skills (on play or immediately this combat, after play e.g. 0 wait) - allows players to surpise each other etc. High wait cards are like building for payoffs. Change the card designs for cards with skills we dont use for 0-20 anymore. The vibe for 21 to 40 is, 30% less new skills. ... for all creatures from map 0-20 incluidng submaps - can we do more realistic animals b4 the elemental animals and magical ones. like replace magma salamander maybe. Unless its real. Replace magma rhino - unless there's a technological reason ... Change it out for some other animal. If we can't find volcano animals, just find tough animals - the vibe will be felt. The art would have to be generically menacing and not too grassy tho."
- Night order (one at a time in the shared checkout): DAUNT2 (running) -> MAPEXEC1 -> CARDVET1 (Maps 0-6, 7-13, 14-20 incl. side maps) -> REAL1 (realistic animals before elemental / magical on Maps 0-20) -> road re-measure + ROADFIX4 -> TESTFIX11; then FIXPACK1, PACKFX1, DUNGEON2, INSPIRE2, UISWEEP.
- [x] ROADFIX4 (done 2026-11-25): road re-measure after DAUNT2 / MAPEXEC1 / CARDVET1 and re-fit by own-list enemy-deck swaps: 177/185/6 -> 122/131/28 -> 179/183/7 of 208 (docs/balance/roadfix4-2026-11-25.md); 64 decks changed; owner calls ROADFIX4-1..3.

## 11-24 23:17 Owner calls
- Owner: "new skill amphibian - park the name for now." Parked skill name: Amphibian (no design yet).
- Owner: "if daunt is very similar to scare, then just use scare for now. bittern will be the first card with scare." Daunt (its hits cut the target's Attack by N, stacking) and Scare (a unit hitting it attacks for N less, biggest counts) do the same thing from opposite ends, so:
- Owner 23:21 (reverses the above): "Scare is when it hits a creature WITH scare. I think do the reverse, switch all back to daunt. Intimidate can be a skill that roughly means, daunt on play, permanently. I think intimidate is an easier concept to understand. so for bittern, use intimidate 2. (creatures opposing it have -2 attack: passive)"
- Owner 23:25 (same package): "1. Poison attack type - turns the label purple. Should turn the label green for now. The purple color is nice, maybe reserve it for something else. Similarly, the red mushroom is the symbol for poison powder - can you color-change it to green? 2. Puffball: requires an enemy killed by poison, not just killed to activate bloom 3. What does corrode do. Add it to the codex description and the tooltip"
- Owner 23:30 (same package): "Keen sense also lets you hit camouflaged things. (Camouflage is the kind of the same as evasive)"

## 11-24 22:29 Owner list (21 items, mobile screenshots of the live 11-22 build)
- Note: several screenshots show the live 11-22 build; MAPUI2 (merged skill list, consolidated pills, colour order) and ECON1 (5-card packs) are in the unreleased batch.
- [x] FIXPACK1 (done 2026-11-26, branch batch-1023e, not released; `tests/fixpack1-2026-11-26.js`; Claim all opens on Map 15) (#1, #7, #10, #12, #13, #15, #20): Codex synced across devices for one account + a toggle to stop grouping by advancement when sorting; Achievements "Card Rewards" button becomes Claim all, unlocked on one quiet map in 9-16, and multi-card claims no longer skip rewards; Conquest map opens where the player last was (player icon on the last node, even if lost); Fumarole Ibex shows Map 14 though it is from Map 20; sign-in window: close it and show the main loading circle, buttons inert; vault How it works: "Dungeon Rules" then "Multiplayer Rules"; remove The Tidelock Vault from More ways to play
- [x] FIXPACK1 add (done 2026-11-26) (owner 11-25 00:16: "these suggested blue..are they supposed to be suggesting to be new! or suggesting to be carried? if suggesting to be new, they should have unique pils."): split the blue tiles: "Suggest New!" (the skill is on no earlier map: adding it here makes it New!; own pill, red-edged blue) vs "Suggested" (already shown on an earlier map: it would be carried; plain blue). Sources: UI30 intro picks (canonical/map-intro-suggestions.json), SKILL_RECS (ui24McRecs, per card), ui34ClaudePicks.
- [x] PACKFX1 (#4, #5, #6): pack opener: New! (new and locked) vs Get! (seen, not owned); the flipping card shows only its back (no mirrored labels); a rarity glint (<0.3 s, chance rises with rarity, ~99% from Epic; glint colour biased to the true rarity; anchor: 10% above Unique)
- [x] DUNGEON2 (done 2026-11-26, branch batch-1023e, not released; `tests/dungeon2-2026-11-26.js`; owner calls DUNGEON2-1, DUNGEON2-2) (#16, #17, #19): stage clear: enemies die, next wave spawns, 3 GY cards to the deck (Ecclesia cards: may instead move 3 exile -> GY); the stage-to-stage transition (ground scrolls under you, lanterns pass at the sides for one World 1 dungeon), no lag; camera zooms out slowly when the back row goes live; grade emblem reward animation (shine, spin)
- [x] RAIDCAM1 (done 2026-11-26, with DUNGEON2) (#21): raid camera starts zoomed out beyond the 3-player view then slowly zooms in (keep the player's saved zoom-out); the 3-player zoom-out ends ~4% tighter
- [x] TEXTFIX1 (done 2026-11-26, branch batch-1023e, not released; with INSPIRE2: triggers saved without who / sub read the engine's defaults, also Cave Warlord) (found 2026-11-26 by the effects list): Great Horned Owl's On Ready trigger (Map 11 Special) reads "Deal 4 damage to >.": the target label is missing.
- [x] INSPIRE2 (done 2026-11-26, branch batch-1023e, not released; `tests/inspire2-2026-11-26.js`; re-measure docs/balance/skirmish-pass-post1126i.jsonl) (#18): Inspire powers the unit's whole next move (every hit of Cleave / Archer, up to 3+1 hits); not spent if it did not act; then re-measure
- [x] UISWEEP-1..5 add (#8, #9, #14) done 11-26 (package UISWEEP2; Practice tab on the Conquest page holds the PvE modes): mobile vertical space (Codex first; nav 2 rows on mobile; horizontal scroll within reason; all pages); the page flip pivots from the right origin; Arena page: a simple nav with sub-tabs (PvE elsewhere), controls inside the tent
- [x] TESTFIX11 (done 2026-11-26: 87 -> 43 failing of 477; docs/tests/testfix11-2026-11-25.md; owner calls TESTFIX11-1..4; ENG16-1 Quicksand restored to DONE) (after DAUNT2): full run after the 11-24 release (build bda3a33dea6c): 417 passed, 58 failed (docs/tests/full-fail-2026-11-24-release.txt; was 38 on 11-22). Today's packages (CARDS1, ENG16, MAPUI2, ROADFIX2/3, REFIT20, ECON1, MP1, REWARD3) and machine load (a road measure ran alongside; e5det / fin2 hit 600 s); fix by cause, real bugs reported.

## 11-23 23:39 Owner list ("Extra, as the following requires very high effort")
- Order: STATE2 (item 5: "take a step back, summarise the current state, before moving forward ... Then make wholistic changes") first; ART16 / CARDS1 / ENG (Corrode+Daunt) / card-design skill in parallel; then MAPUI2, then UISWEEP; ART17 after ART16.
- [x] NEWCARDS1 (ART16's new species' cards; owner 11-26 21:32 "a series of fun effects") done 11-26: 14 cards on no list (awaitingSource), 9 Undercroft-only effects given a carrier, Mudpuppy and Plague Gnat Cloud re-art in; homes proposed in `docs/design/newcards1-2026-11-26.md` (owner places them)
- [x] SCENES1 (import the staged art16 art, battle scenes) done 11-27: 7 backdrop + floor pairs and the Canopy backdrop on the battlefield of 13 maps (cave Caves & Alcoves, kelp Kelp Mangroves, reef Coral Current + Sunken Ferry, swamp Gatorback + Sable, tundra Wolfsbane + Ice Hollow, desert Glass Dunes + Pale Desert, volcano Ashen Peak + Sundered Peak + Eye of the Volcano, canopy The Canopy); 86 KB. The staged species and the other ~28 scene pairs are not made yet.

## 11-22 23:08 Night queue (owner: "queue up works for the night")
- Owner order: map -> skirmish -> skirmish rewards -> packs -> currency -> multiplayer balancing -> UI/UX, look and feel, VFX -> player-data analysis (frustration, giving up, likely supporters; trees) -> release. "Release github once done."
- [x] MAPRM1: New! skills not in the table row: half red, half dark grey, "To remove" (36 on Maps 0-20)
- [x] PACKSET1 merged (All cards rows, 63 bonus suggestions for Maps 0-20, pack cuts, tutorial suggestions, submap New! 1-3)

## 11-22 21:28 Owner answers, release (owner)
- Owner: "You may release ... Release when ready, asap." Released batch-1023e to main (build 2b676b7e9652).
- [x] MAPADD1b: Map 5 + Poison Barbs, Map 8 + Evasive (MAPADD1-1 a); half-red / half-blue "To add" tiles checked on Maps 5 and 8
- [x] CHOSEN1: chosen (Yes) cards first in the Map cards window, each time it opens
- [x] Decisions recorded (36), strong decks have no upper limit (`docs/evaluation-protocol.md`)

## 11-19 22:18 Decisions settled (owner)
- Owner: "Execute the easy decisions too. only leave those that absolutely need me." DEC19 triaged the 143 open decisions: 131 settled (48 superseded, 76 default, 7 another option), 12 left open.
- [x] Built in DEC19: PERF2-1 b (auto-lower effects can step twice, High -> Low), CHK1-1 / CHK1-2 a (B5 / B6 readings in `docs/evaluation-protocol.md`)
- Left for the owner (12): REL1-1 energy, REL1-2 guest packs, DESK2-1 Steam demo, DESK2-2 desktop guest packs, NET1-2 hosting upgrade, CHEAT2-1 live SQL, GUIDE1-1 settings hooks, DATAFIX-2 plain-rewards rule, SKN1-11 / SKN1-13 / SKN1-19 names, SKN1-12 Illuminate

## 11-19 08:21: Eight hours of code, UI/UX and game improvements, then release (owner)
- Owner: "you have anohter 8 hours to make code improvements, UIUX improvements, game improvements. We want this shippable. When done, push your cards. Then push." Card push (FOLD8 SQL, `supabase/proposed/20261119_fold8_sync_overrides.sql`) waits for the owner's "apply it"; the git release goes at 15:00 SGT.
- [x] TESTFIX6: 87 failing tests triaged; 20-3 paid two first-clear cards, Delivery / Plunder resource counted as a skill, RAIDGATE's `mjd` swept by three Maps 0-20 tools; ~50 stale pins; 38 left, each tied to an owner call or a re-measure
- [x] CONSOLE1: console-error sweep of the 1.0 path (none real); toasts capped at 4; `tests/console1-2026-11-19.js`
- [x] PERF6: page 18.5 -> 16.9 MB raw, card-art warm-up held cards first (rest on good connections), faster card-data hash, fonts / art cache headers. Next: split the page into hashed assets (1-1.5 days)
- [x] UIFIN2: pack opener reads "Pack 1 of 3" + "2 more in this set, 2 after"; gated-skills set warmed at idle
- [x] UIFIN3: toasts drop to the bottom (newest 2) while the pack opener is open
- [x] REFIT7: 71 road decks re-carded (swaps only): main 78/94/15 -> 113/121/11, side 43/49/10 -> 64/65/6 (local, seed 9100); REFIT7-1 for the 17 left beyond 20

## 11-19 00:02: Release 1.0 (owner)
- Scope (owner): "Release 1.0 is defined as Map 0-20, its submaps, the first daily dungeon, the first multiplayer dungeon, the first raid, and PVP." Make the first-release experience good from the tutorial to Map 20's end; when idle, explore visual effects and improve the UI/UX.
- [x] REL1: player's-eye audit of the 1.0 path (desktop + 390 px), P1/P2/P3 list and top 10 -> `docs/release/rel1-audit-2026-11-19.md` (running); its fixes become REL2+ packages, in sequence (most touch arena_app.js) -> done: REL1 audit (3 P1 / 14 P2 / 8 P3), REL2 fixed the P1s and P2s; owner calls REL1-1..4
- [x] RAIDGATE (owner: "the Raid is unlocked somewhere between Map 21-25 though - unlocking something in the prior water maps, that unlocks the raid at the deep dark depths. I think let's make it a submap in a submap in one of the water maps."). Coordinator's default (owner asleep; recorded as OWN-1119-1 for review): a sub-submap under The Sunken Depths (Map 10's side map, `mj`) that opens once Map 21 is cleared; clearing its last fight unlocks the first raid, entered from the deep. Design + build after REFIT7 / LVL11. -> done (RAIDGATE merged 11-19: The Deep Dark `mjd`, 10-B-1..4 open after Map 21, boss clear opens the Goliath raid; its fights win 2-37% against the Map 10 curve, unmeasured at Map 21 strength)
- [x] VFX exploration (owner): after REL1, the weak / missing battle effects it lists, through the `add-effect` skill and the Effects Lab -> done (VFX2: shield break, bleed, player stun, Mind Control replay fix, Exile swirl, level-up ring, Claim coins)

## 11-18 20:26: Owner notes -> POISON2, MAPFIT1 (queued)
- [x] Venom counters read "Poison"; Venomous keeps its name (owner picked one counter named Poison; OWN-1118-1) -> POISON2 (running) -> done (POISON2)
- [x] Single-map view scrolls ~3 screens on PC (owner 20:40 screenshot; the World view is fine): the open fight panel (`#conquestNodePanel`: drops, deck, Ref line, "This map's cards" chips that spill below the panel box) stretches `#conquestMain`. Cap the panel to the viewport with its own scroll, keep the chips inside it, no scroll on the map behind. Owner 20:41: "Even when the fight panel is off, the screen is to long, about 2.3-2.5x the screen length" (not reproduced: owner's Chrome 1710x859 overflows 45 px; headless 1288-3440 px wide up to +194 px). So: the single-map view never scrolls at any window size or browser zoom (canvas fits the available height; `#conquestMain` no vertical scroll) -> MAPFIT1 (after SKWK2, same file) -> done: MAPFIT0 measured no scroll at 1288x634, 1710x859 and 2560x1440
- [x] Admin `MAP_FOCUS_SKILLS` (arena_app.js ~10641) is still REDESIGN2's 11-16 draft (e.g. Map 0 Evasive); set it to REDESIGN3 v2's focus (`docs/design/redesign3-2026-11-17.json` focus[]) -> MAPFIT1 -> done (UIFIN)
- [x] Per-map role mix (strong / cute / resource / support / defender) on Maps 0-20 lists, owner 20:42 -> ROLE1 (running, analysis + proposals only) -> done (ROLE1; ROLE1-1)
- [x] A skull decoration on the Glass Dunes (Map 18) map, like the camp / sign / well (owner picked "Map decoration") -> MAPFIT1 -> done (UIFIN)
- [x] Single-map endless scroll: tap spots re-placed per scroll grew the scroll area -> MAPFIT0 (done, batch)
- [x] POISON2 left English-only "Venom" strings hard-coded in arena_app.js (skill descriptions 879-3465, action label 1665, DMG labels 2549/2683 + eng33 pin, status chip 3094, 7264/7660/10026/10265/10907/11335) -> MAPFIT1 -> done (UIFIN)
- [x] Owner 21:04: Level 1 skills missing at a base-Level-1 card (30 cards, budget and preview) + owner 21:06 Heal removed, Nursing in the list, action Nurse, random hurt ally -> ENG52 (running); then road re-measure -> done (ENG52)
- [x] Owner 21:11: Level 1-10 scaling: Level 10 form from the budget, per-level stat deltas (`levelBonus`), growth styles A 0/100, B 10/90, C 25/75, D 50/50 (skill/stat, ~25% each), editable per-level table in the card editor -> LVL10 (running). Owner: "When ready push asap so I can edit the cards" -> release the batch when LVL10, ENG52 and SKWK2 are merged and tested -> done (LVL10, released 11-18 ~23:00)
- [x] Owner 21:24: the card editor lists every map a card is on (New! sits on the first) -> MAPLIST1 (done, batch)
- [x] Owner 21:27 / 21:29 / 21:32: trigger context pill A->B tight and centred, per-emoji centring offsets saved for all atlas emoji; card level on hover (deck, hand, battlefield; not packs); Codex packs several sections per page -> UI60 (running) -> done (UI60)
- [x] Owner 21:29 / 21:31: Codex level slider (stats at each level, up to the player's highest unlocked level of that card + 1); skills a card learns later show as ? with their own tooltip (it will learn more as it grows, not 'locked'); tokens grow with level (e.g. Bee Swarmling 1/1 -> about 2/3 at Level 10) -> LVL11 (after LVL10) -> done (LVL11 merged 11-19: slider to best level + 1, gold "?" for later skills, tokens grow; owned cards only past base)
- [x] Released 11-18 ~23:00 (main caf414fd, hub v259): the batch incl. LVL10 + FOLD7 (owner: "When ready push asap"). Road after release: main 86/99/13, side 45/56/9 (run 44333235396) -> REFIT7
- [x] Skill status answered: SKAUD1 audit built; 32 skill calls open (SKAUD1-1..3, SKN1-1..19, SKILL9-1..10)

## 11-16 02:00: Owner notes (night) -> FX11, FX12, UX3-5, INFRA1, LAB1, BALREL2 (shipped 11-16)
- [x] New effects: Crab Claw redo, irradiation screen tint, Healing / Worship / Gorge, Meiosis slime death; doubled effects removed (FX11, FX12)
- [x] UI/UX audit and fixes, two rounds (UX3, UX4, UX5); report docs/ux-audit-2026-11-16.md
- [x] Infra: tests, road measure and deploy check on GitHub Actions (INFRA1)
- [x] Bramblewood Lab Mac app (LAB1); zip sent to the owner, also built by Actions -> Lab build
- [x] Legal re-fit of the 30 held fights applied (BALREL2)

## 11-15: Unit tests out of date (coordinator; triaged 11-16, TESTFIX5)
GitHub's full run on main: 47 failing. lab-errors and mapfx1 are CI environment, skir1's 36 deck-rule failures are balance work. The other 44: `docs/test-triage-2026-11-16.md`.
- [x] Stale checks fixed in 24 tests (288 checks; failing checks 664 -> 375); 7 pass now: eng21, fix6, level-curve, ref6, review1, skills2, ts-status-chips.
- [x] skills2: the hidden "Venomous (old)" editor label is "Old Venomous".

## 11-14 11:11: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Cards like Windfall have no art yet (field cards without a scene: windfall, seasons; creatures sanderling, roseate-spoonbill, water-scorpion, wallcreeper; full sweep in ART13). Missing art only, nothing replaced. | ART13 |
| 2 | Measure skill weights more, across different ways of building the field; measure Trigger -> Action costs with trigger and action decoupled. | SKW1 |
| 3 | Codex its own mega-page (places strip); its maps section as rolls of maps per map and per world (World 1 = Maps 0-40). | UI54 |
- 11-14 11:15: UI53 merged (Venom/Bleed pip counts, live statuses in the battle hover, Guardian plates follow the card, red NEW! skills in Map cards). Running: REF6, WHATIF1 (side-map decision sims), ART13, SKW1, UI54.
- 11-14: ART13, UI54, WHATIF1 and SKW1 merged. WHATIF1: SIDE2-2 (a) 48/77 side fights in band vs 39 today; SIDE2-4 smallest fixes (new option d). SKW1: trigger x action factors (R² 0.97); decisions SKW1-1..6. REF6, REF7, ENG-OD1 and WHATIF2 merged too. WHATIF2: SIDE2-2 a+c 53/77 side fights in band (new option e). Road measure b1114r400: unchanged after ENG-OD1. WHATIF3: SIDE2-4 levers under e (new option e). SKW2/SKW3: Attack weight 2.91 (keep 3); cap shape in SKW2-1. TESTFIX1: 5 of 6 new test failures fixed; list1 waits on the side re-fit (2-A-6 fields Dam Keeper Beaver, dropped from The Lodge list); bal20 14-3 waits on LIST1-2's re-card. 48 older failures: docs/tests/full-run-2026-11-14.md.

## 11-13 17:29: Owner notes -> UI53 (starts after FIX11 merges; same files)
Shots: `docs/screens/owner-2026-11-13/` (1729-*.png).
| # | Note | Package |
|---|---|---|
| 1 | Poison pip should show how much (e.g. Venom 4 on the card chip). The card hover popup should also list the tokens / statuses on the card; today it shows only the battle log ("Venom ☠ → 4"). | UI53 |
| 2 | The small light gradient overlay on each battle card doesn't follow the card: when the card animates, it stays behind and leaves a "slot" (Kittiwake Flock, The Old Shell). Sometimes it disappears (Tunnel Ant). | UI53 |
| 3 | Message cut off at "3. I"; waiting for the rest. | ? |
| 4 | (17:50) "New!" skills in the Map cards window: red background instead (the NEW! marker on skill rows, `ui19McSkillRows` / UI32 skill tiles, today gold). | UI53 |

## 11-13 11:55: Owner notes -> also UI52 (after UI51)
5. Going to the Forge always lags (measure, fix).
6. Codex entrance: no full-screen page flip; the closed book opens and its page turns on the book.
7. Stomping Grounds gates: open like doors (not sliding from the middle), no shake at the start, nothing left visible after; whole sequence at most 1 s.
8. Nest and Inventory entrances don't look good: redo them.
9. Shop: Shop and Premium on one strip like Forge / Nest / Codex (now a switch inside the shop). A Trail battle pass doesn't exist yet: it goes into rewards / pack planning, and onto that strip once designed.

## 11-13 11:50: Owner notes -> UI52 (starts after UI51 merges; same files)
1. Card editor: show where the card first appears on the maps.
2. Skill codex, admin only: a toggle button on the right (overlaid, doesn't push the layout down) shows where each skill is first seen on the maps.
3. Codex page turn: the page turns slowly and also slides left/right, pivoting from the book's centre (now it pivots on the page edge, then jumps).
4. Remove the "Triggers lesson" button. Profile/account page: reset basic tutorials (Map T to Map 3, triggers included) or all tutorials. The page number and its buttons move up into the filter row, and the row between the filter and the book goes (saves height).

## 11-13 11:25: Owner notes
- Deck deletion (not when it is the only deck): UI51 item 15.
- Order after SIDE2's reference decks: the machine never idles. Owner redesigns cards -> balance again (road Maps 0-20 + side maps) -> assign the skirmish maps -> skirmish rewards planning -> pack planning.
- Status 11-13 14:58: UI51, UI52 and SIDE2 merged (unreleased). SIDE2: main road unchanged (128/149 in band); side maps 39/77 in band on legal decks; waits on SIDE2-2 (Carried at 2 copies on side maps) and SIDE2-4, then a side re-fit. Main-map re-cards (LIST1-2) after that.
- 11-13 18:05: FIX11 merged (deck search can no longer loop forever; opt2 --compare runner fixed; Barrel Cactus tagged; ai3 pin = ENG14 intended). Decisions FIX11-1..3 added. Running: UI53 (owner 17:29/17:50 notes), REF6 (rebuild Reference (Random) collections and decks on the 11-13 lists). Later: ui4_2026_10_23 e2e (swap slide, pool click, field middle, results) needs a UI package.
- 11-13 17:40: TESTFIX3 merged (21 stale suites fixed; real fixes: three search boxes now reset on page change, decisions key order; anim1 #13 was test timing). Emoji atlas rebuilt. FIX11 started: deck-search endless loop in tools/bench/deck.js, ai3 CPU pitch count, ref5 / opt2 fixtures, content12 duplicate lines (owner list), ui4 / mk e2e, Barrel Cactus animal tag.
- TESTFIX3 (started 11-13 14:58, after SIDE2 merged; was queued as TESTFIX2): 71 unit failures (mostly old lists) and 32 of 51 e2e failures from the 11-13 release run (load timeouts in part; anim1 #13 at 1.5x and ui_smoke worth a real look). Logs: the 11-13 full and e2e runs.

## 11-13 11:08: Owner notes (after the 09:56 release)
| # | Note | Package |
|---|---|---|
| 1 | Replacing a card's art should clear its "art rejected" flag | UI51 (auto-clear on art change); dormouse live row needs "apply it" |
| 2 | Mobile: accidental refresh (pull-down) or back; only when intended | UI51 |
| 3 | Owner is making card designs different (identical stat pairs) | owner |
| 4 | Conquest map-change paw VFX: turn off for now | UI51 |
| 5 | Mobile: leaving Chrome mid-load leaves art as "?" for good; retry without a refresh, keep lazy loading | UI51 |
| 6 | Blind: remove the blindfold effect | UI51 |
| 7 | Map cards view lags when switching maps (render in steps?); check Codex on phone / PC | UI51 |
| 8 | Map cards view: shortcut main map <-> its side maps | UI51 |
| 9 | Map cards view: clicking the card opens the editor; drop the pencil | UI51 |
| 10 | Early maps' New! counts become canonical (11/11, not 11/10) | LIST1 |
| 11 | What "Yes earlier" means | answered |
| 12 | Carried suggestions on side maps: only cards that fit; none from main maps past the one that unlocks it; main-map uniques never shown as New! there | LIST1 |
| 13 | Whip Spider etc. show a dashed token-like border | UI51 |
| 14 | Side-map picks done: refill each map's New! count (theme, animal mix, lumber + payoffs + simple monsters + theme intro, few unique skills); owner designs the cards after | LIST1 |

## 11-12 22:47-23:47: Owner notes (released the 1023e batch 22:47; NET1-1 applied 23:2x)
- Status 11-13 09:30: every package below is merged into batch-1023e and waits for release (also FX10: ten skill looks; UIFX1-3 places, seasons, story). Still running: SIDE2 (note 22). Open owner calls: AUDIT1-1, FX9-1, ENG-RC1-1/2, UIFX1-1, UIFX2-1, SIDE1-1..4, DUNGEON1-1..3; "apply it" for the dormouse artReview row.

| # | Note | Package |
|---|---|---|
| a | (23:22) Effects Lab entries built 10-21..23 throw errors; more skill effects to see | FX7 (merged) |
| b | (23:22) Meteor (portent, sky darkens, darkness creeps, bright ball, boom) + 10 more like it | FX8 (merged) |
| c | (23:22) Prompts go, + the art he rejected (Dormouse) | ART12 (merged) |
| d | (23:22) Owner fixes Barrel Cactus and tests Maps 13, 16, 19; NET1-1 apply it | owner / done |
| 1 | Morning (pinkish) effect 10% less bright | FX9 |
| 2 | Much less laggy now; look for other sources | PERF5 |
| 3 | "Search for implicit state machines and fix potential bugs" | AUDIT1 |
| 4 | Premium shop separate from the normal shop; the name-change ticket is premium | SHOP1 |
| 5 | Guardian: guards only when Ready (answer to the FX6 question); its VFX only then too | FX9 |
| 6 | Ambush: the animation on the card itself, so camera moves don't leave the VFX behind | FX9 |
| 7 | Graveyard: cards travel to the new spot (pitched or played) instead of teleporting | FX9 |
| 8 | Sleep not obvious: blue Zs drifting out of the card's top right | FX9 |
| 9 | Board zoom-out when more cards: transition, not a jump; such transitions run nearer source speed (0.5/1/1.5/2/3/4/5 -> 0.75/1/1.2/1.4/1.6/2.0/2.5) | ANIM1 |
| 10 | Bolt effects still laggy | PERF5 |
| 11 | Card editor: mark a card as Baby; wherever it comes from, it starts at Level 0 | BABY1 |
| 12 | Unit death, unit damage numbers and bramble damage numbers (on-hits) drop a frame | PERF5 |
| 13 | A card's shape after playing is sometimes slightly off until it acts or is hit | ANIM1 |
| 14 | Shell break: a tortoise shell breaking, not a stretched semicircle | FX9 |
| 15 | Dragon spawn: improve; keep flying across the screen, vary the direction | FX9 |
| 16 | Ritual: cannot be attacked (as if absent, but holds its slot). Chained takes Ritual's old role: can be attacked, needs its chains removed to act, each chain gives 1 Armor | ENG-RC1 |
| 17 | Stampede runs straight ahead at the opposing bramble's health bar | FX9 |
| 18 | Multiplayer dungeon waiting room: better UI; one per multiplayer dungeon on the map; jump between dungeons from the main UI | DUNGEON1 |
| 19 | Card play (hand to field) at 1.5x+ (sometimes 1x): field card shows, vanishes, anim half plays, reappears. Wait for the play anim; at 4x/5x skip the anim (straight go-to) | ANIM1 |
| 20 | Multiplayer multi-row beatdowns too fast: column attacks in a row 2x slower (relative to speed); column-by-column a bit slower unless already at single-player pace | DUNGEON1 |
| 22 | (23:50) Do Yes / No for the side maps like the main maps; then return N-SK / N-WK and re-card the side-map fights. SK anchor: if the strong list-only deck beats the hardest fight's target, that fight = SK eased into band; if SK is too weak, the cards need a rebalance or redesign. Strict: 1-3 skills a map | SIDE1 (phase A running; phase B after ENG-RC1 merges) |
| 23 | (23:50) Re-assess card power for his card-editor assessment | SIDE1 phase A |
| 21 | Multiplayer dungeon: at most 5 skirmishes; full rewards only for all; partial = completed% x 0.5, only 1-3 parts done = x 0.25; after a part, stay on the board, a "Part N: ..." banner scrolls, enemies arrive as if they had 3-5 free turns (with Wait); counts as cleared only after all; enemy side usually 2+ rows | DUNGEON1 |

## 11-12 08:39: Owner notes
- FX6 (done, merged, waiting for release): High Tide second wave; Bulwark walls rise from the slot with hammer knocks; Swarm / spawn-on-death crawlies; spore puff (Spore Cloud sleepers, Puffball Bombardier). Guardian: no change, asked the owner what he sees. PUFF1-1 filed.
- Running: full suite again (runner now stops a test after 10 min; a hung test stalled the 09:22 run for 2 h); BAL24 ladder rebuild on the 11-12 lists (pools done, opt running); TESTFIX1 (tests that encode the old lists).
- Answered in chat: the lag summary, images and caching, Barrel Cactus is on The Pale Desert's list (and its fights 18-A-1, 18-A-6), balance status.

## 11-12 00:38-00:43: Owner notes (night batch: CACTI1, UI48, PERF3, PERF4, NET1, SKIR3; released 11-12 on the owner's "push")
- Done: Barrel Cactus (Dry, Thorns 2; placeholder art; tl/ta/id texts need a native read). Tutorial cards Carried on Maps 0-1 only; skirmish rewards as a grid; 1-3 Suggested cards per side map; side-map ‹ › arrows; No works on side maps and beats an admin add.
- Done: lists = the owner's picks under the limits (SKIR3; drop list `docs/balance/skir3/drop-list-2026-11-12.md`). Main road 140 -> 128 of 149 in band; side 60 -> 58 of 81.
- Done: fight lag (PERF3 + PERF4: played turn 1x 1433 -> about 1100-1200 ms CPU; no task over 100 ms at 1x; 4x still 1.5x its window). Network (NET1: no presence channel, cached card data, idle traffic about halved).
- Open: SKIR3-1..7, NET1-1..3 (NET1-1 needs "apply it").
- Follow-ups:
  - 225 reference decks were swapped to legal cards, not re-searched: re-run the ladder (BAL24) and ref5 on the 11-12 lists.
  - Tests that encode the old lists or decks: content2/3/4/10/11/12/17/19, listfix2, deck1, bal7 (23-5 breaks the carried one-copy rule), bal9 JJ28 / JJ7.
  - Barrel Cactus reads over budget at Map 14 (its pack): owner re-fit.
  - The owner's stored picks still hold the dropped cards: the Map cards window shows them over the limit until set to No.
  - Suite 11-12 (2144 s; 254 passed, 74 failed, 67 cached; 55 of the 74 already failed on 11-10). Fixed since: card-matrix (golden accepted, Barrel Cactus re-sampling, 0 failures), eng37, flair1, bp, en8, ui27. Still new: the PRO / BPRO / WPRO reference decks hold cards that left the lists (skill2, bal11-wk, bal21: re-search them), the ladder (bal24: rebuild running), gd2 GD-5, ui29 (the 11-07 pack plan; Gold now 60 with Barrel Cactus), reward-screens B4-B5 (passes on a quiet machine, fails under load since FIX11). fin2 hangs (killed at 10 min; also on 11-10).
  - TESTFIX1 (merged): 11 old-list tests follow the 11-12 lists. Left failing on purpose (data): 18 PRO decks illegal on the new lists (deck1; re-search running, tag 2026-11-12-skir3-maptrue, then bpro and pro_skirmishes --apply); Sea Bass in 3 baked ladder decks (content19; the ladder rebuild replaces them); House Cat (mo) and Armadillo Guard (mpd) back on their side lists by SKIR3 top-ups, though the owner cut them 11-01 (ask); identical lines Plains Zebra = Snowshoe Hare, Village Miller = Farm Dog (ask); no defender on Maps 3/10/11/15/16/17 (SKIR3-1).
  - PERF5: per-frame work (GSAP update, the snap guard, about 4 style passes a frame) is the next lag suspect; a real morph of the play view needs listener delegation first.

## 11-11: Package LISTFIX3 (merged on batch-1023e, not released)
- Done: the 12 cut cards are off the lists Claude's adds and suggestions had put them back on. 4 were the owner's cuts (Sphagnum Vole, Caiman Hatchling, Duckling, Phoenix Fledgling); 8 were Claude's own CONTENT10 cuts (11-05). New first-clear cards 5-2, 1-4, 7-2, 10-5; 31 road fights, 30 PRO decks, 11 PvP presets re-fitted. Main road 142 -> 140 of 149 in band (Map 16: 16-5, 16-6).
- Open: LISTFIX3-1..4 (rewards; cards that left play; Map 16's Dhole Runner; Caiman / Phoenix on lists the owner hasn't picked).
- Follow-ups:
  - CONTENT16's pack proposal predates the 11-11 lists: ui29 (4 proposal checks x 2 widths) and content16 (5 achievement cards now in packs, 3 over budget) fail.
  - en2: Ironclaw Fiddler over budget at Map 7 (SKIR1-3).
  - Done 11-11: BAL24's reference ladder rebuilt on the 11-11 lists (Maps 0-20: no Water Vole left; Map 22 keeps one older deck).
  - Done 11-11: the "Reference (Random)" set (`docs/balance/ref/ref5-prog.json`, the REF fights' default) rebuilt on the 11-11 lists; no cut card left; ref5 passes.
  - fix6 expects Lion's Mane Jelly to lead 4-5 (left play in LISTFIX3): update after LISTFIX3-2.
  - game-texts fails: 3 ui27-budget texts miss placeholders; 51 texts unused.
  - Done 11-11 (PRORS1): the 30 swapped PRO / BPRO / WPRO decks re-searched with SKIR1's tool: 23 replaced, 6 re-confirmed, 17-A-PRO-3 gone. The tool rebuilds a map's whole kind, so 28 other decks in those kinds were replaced too (old ones under `history`).
  - Seven listed cards have no source (enemy-only): Bloodworm, Glow-worm, Matamata, Mossmother Newt, Smuggler Slingrat, Pinecone Crossbill, Sand-flinger Antlion.
  - A PvP stranger deck in `bramblewood-ghosts.js` holds Stag Knight.

## 11-11 00:06-00:19: Owner notes (shipped in the 11-11 release, owner 11:38 "Release when ready")
| # | Note | Package |
|---|---|---|
| 1 | Pack-opening pencil covers the ×N badge; merchant menu after a sale; Codex Create card button | done UI46 |
| 2 | Map 0 Carried = tutorial cards; skill count reads Yes only; Carried bugs; Add card button | done UI47 (+ Export picks writes admin adds as yes) |
| 3 | Effects lag on the MacBook | done PERF2 (PERF2-1 open) |
| 4 | Ponytail for code and game text | done: `docs/workflows/code-quality.md`, GUIDE1 |
| 5 | Free hosting and tester sites, by type, with Discord | done: `docs/launch-sites-2026-11-11.md` |
| 6 | Art follows the creature's true body plan | done: `docs/style-guideline.md` |
| 7 | Moon Jelly Map 4, Field Vole Map 5, Crocodile Ambusher Map 6; new Sea Bass for Map 10 | done CONTENT19 (CONTENT19-1 open); Sea Bass art still needed |
| 8 | Yes suggestions for Maps 11-20 and submaps | done THEME8 (THEME8-1/2 open) |
| 9 | (00:09) Electron option (1); more VFX ideas; skills audit, under 80 by Map 20 | done DESK2 (DESK2-1..4), LAB3, SKILL9 (SKILL9-1..10) |
| 10 | (00:16) Redo deck optimisations, update all skirmishes (no Stone before Map 21, lumber mix, admin adds on Maps 0-11) | done SKIR1 + SKIR2: main 142/149 in band (SKIR1-1..6, 8; SKIR2-1..4 open) |
| 11 | (00:16) Reference win rates labelled for admins; 100 reference decks per map with variance | done REF6 (REF6-1..3 open); re-measure on the SKIR2 decks runs after the release |
| 12 | (00:19) Specialist .md files and token savings | done GUIDE1, TOOLS1 (GUIDE1-1 open) |

## 11-11: Package CONTENT19 (shipped in the 11-11 release)
- Done (owner: "Add a new card, Sea Bass for Map 10"): the Sea Bass (Common 3/6, 1 Lumber, Wait 1; Tide, Wave 1, Swarm (Fish); types Coral Reef + Fish) is on Map 10's list (Coral Current, main map m7), a basic-pack card of Pack 2; name and flavour in the 12 packs. Skirmish decks untouched (a later package rebuilds them).
- Art needed: **Sea Bass** card art (the game shows 🐟 until then). Prompt with the fish body plan in `docs/art-style-prompts.md` (CONTENT19); run on the owner's computer, then the pixel pass at 128 px.
- Notes for the owner: THEME8's 3/7 is over the game's budget at the Map 7 term a Pack 2 card is priced at (21.78 > 21.5), so Health 7 -> 6 (3/6 reads 20.78 of 21.5). Swarm (Fish) counts Types, so the card lists Fish; on Map 10's list only Parrotfish, Great Barracuda, Electric Ray and Reef Shark are Fish-typed (Clownfish Scout, Riptide Eel and Coral Reef Shark are not).

## 11-10 09:26-10:33: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Release the batch | done 09:40 (main 09a7b709, hub v238) |
| 2 | Field effects per map, as a list to copy | sent (map-field-effects-2026-11-10.tsv, read from the game) |
| 3 | (09:51) Map cards: grey out a card showing No | UI43 |
| 4 | (09:52) Thistlewood carries the tutorial's cards | UI43 (20 cards, pill Tutorial / Map 0) |
| 5 | (10:15) Big decisions only; Claude answers the rest | BAL35-1 a, 20-9 keeps its Titans (Claude) |
| 6 | (10:33) a: the 14 unreachable fights get weaker cards from the owner (Tide cards for 5-A-2): Pebble Beach 2-1, 2-2; Savanna 14-1, 14-3, 14-5, 14-6; The Canopy 14-A-1, 14-A-3; Basalt Foundry 19-A-3, 19-A-7, 19-A-8; Old Bramble 0-B-1, 0-B-2; Hermit Row 2-3; The Glimmer Depths 8-A-3 (Sky Ambush cards, BAL40-1) | owner flags Yes in Map cards, then Claude folds and retunes |
| 7 | (10:33) The hub keeps only the decisions still open; release when all done | HUB: hub shows YET only |
| 8 | (11:31) Theme = name and art, not skills; 2-3 skills strictly | ENG42 (boon themes by taxonomy, running); project-state |
| 9 | (11:57) Side maps are tuned later, main maps only now; thematic cards for side maps can start | BAL41 cut to The Kelp Mangroves + Wolfsbane Tundra; DES3 (side-map thematic cards) |

## 11-09 23:05: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | 22 decisions answered (ENG34-36, CONTENT17, ENG35, BAL25-26, BAL32, UI39) | decisions.json |
| 2 | ENG35-2 fuse Delivery pair, Arrow + Bolts (not Evolute, not Supreme); ENG35-4 bramble as a shot parameter; ENG35-3 b | ENG39 (running) |
| 3 | ENG36-1 Hoard +N/+N per 3 Lumber (Stone per 2, Metal per 1), re-check budgets; ENG36-3 Log Wall 0/6 at Level 10; ENG34-1 b (ranged swing carries ranged effects only, Reach is melee); ENG34-3 c Fletcher arrows only | ENG40 (after ENG39) |
| 4 | (23:07) "Flora are not elementals! We haven't designed a nature elemental yet." 7 plant cards carry species Elemental (Ent, Bramble Sprout, Thornvine Lasher, Elder Willow, Strangler Vine, Cypress Root Lurker, Pinecone Sapper) | ENG40: species Plant |
| 5 | BAL25-1: advanced opponents use the deck that maximises power (20 top-40% cards) | BAL34 |
| 6 | BAL26-1 b: owner swaps Wolf Spider Mother out of the Map 10-11 reference, then Claude re-tunes | owner |
| 7 | CONTENT17-4: about 1 in 5-6 ranged on Maps 21-40 | design note |
| 8 | Solve the remaining decisions | DES2-2 a, UI41-1 a (Claude); none open |

## 11-09 21:36: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards: keep the proposed concept cards; 7 cards a row; no obvious faction cards; dark-mode number boxes | UI41 (running) |
| 2 | UI39-1 a, with the Cut / Keep emojis on Yes / No; UI39-2 a; UI38-3 a | UI41 (running) |
| 3 | Owner asks: how many NEW! a map? | decision UI41-1 (Claude: 10 at Maps 0-2, 8 at Maps 3-20) |
| 4 | Owner asks: are flags permanent, or export? | answered: saved in the browser and, signed in as admin, to the cloud; Claude folds them into the map lists when asked |
| 5 | ENG37-1 b; rule: never prioritised targeting, always random | ENG38 (running) |
| 6 | Claude decides the rest (66 delegated; DES2-2 renames left open) | BAL33 running (BAL28-1 a, BAL28-2 b, ENG32-2 c measure). Queued: CONTENT19 (FIX10-1 a Cormorant 3/6, CONTENT16-1..4), ENG39 (ENG33-1 a Smelly, DES2-3 a skill merges), UI42 (BAL25-3 a For its budget, UI34-1 a Codex counters), BAL34 (UI27-4 a one skill count) |
| 7 | Keep the sims running | BAL31 segments in the background |
| 8 | (22:48) Map cards: every card defaults to No; owner clicks Yes. Carried then counts only Yes flags (replaces UI37-1) | UI42 (running) |

## 11-09 16:35: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Thematic Recommendation and "Keyword of the map" cards: same full-card format as the list groups | UI40 |
| 2 | Owner asks: is Maybe fused with Chosen? | answered: yes since UI38/UI39 (Maybe cards sit in NEW! / Carried with a Maybe pill) |
| 3 | Update this and push all | ✅ released 4093e677, hub v237 |
| 4 | Push / deploy before the full test suite; tests run off the critical path; never let the machine idle | rule (CLAUDE.md) |

## 11-09 10:17: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Combine Prospects and Lists into one view: pick from there, full card view, not pills | UI39 ✅ merged (decisions UI39-1/2) |
| 2 | Owner asks: is it dynamic (a change on an earlier map changes card statuses on later maps)? | answered: yes (rule UI37-1) |

## 11-09 03:55: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards Prospects, as written: main view = NEW! cards plus proposed NEW! cards (30+ a map), and proposed Carried cards (20+ a map), shown together. A bigger pool to pick from before designing skills, so the skill spread isn't skewed (e.g. too many crocodiles) | UI38 ✅ merged (decisions UI38-1/2/3) |
| 2 | Don't show the submap (side-map) section | UI38 ✅ merged |
| 3 | BAL31-1 ok, BAL31-2 ok; BAL31-3: enabler price = gain with partner x chance the partner is in the deck (Brittle 5.0 x 5% = 0.25) | BAL32 ✅ merged (800-fight data; decisions BAL32-1/2/3) |

## 11-08 17:22: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards: show every prospective card for the map (not submap cards): NEW! first, then Carried; includes Claude's recommended cards | UI37 ✅ released 11-08 |
| 2 | A yes/no pill toggle per card, with counts against the unique-card target, for NEW! and Carried ("I flagged 5 new and 7 carried - great!") | UI37 ✅ released 11-08 (targets THEME6-1, editable) |
| 3 | Dynamic: loading a map knows every flag made so far, so NEW! reflects earlier flags | UI37 ✅ released 11-08 (rule UI37-1) |
| 4 | Owner asks: export, or can Claude read the results from the db? | UI37 ✅ answered: both. Flags save in the browser and, signed in as admin, in the db (card_overrides `__cfg:map-picks:<map>`); Export picks gives a file too |
| 5 | Push (release) when done, with everything so far | ✅ released 779d6573, hub v236 |
| 6 | BAL29-1: update power level and N now (apply prices, no refit). BAL29-2: a. ENG37-2: Reach price 1. Bulwark: Claude estimates | BAL30 ✅ released |
| 7 | Tournament: report the weakest decks too, not only the strongest (each deck assumed the most optimised its sim could build) | coordinator |
| 8 | Keep skill runs going when idle; more variants (OnHit + effects). Goal: one simple budget per skill, no pairwise. Test: cards with N just over 30 carrying any two skills, for each combination | BAL31 ✅ measured (decisions BAL31-1/2/3); phase 4 and on-hit 800 running |

## 11-08 10:52: Owner notes (with the Codex skill-distribution draft, `docs/design/skill-distribution-codex-draft-2026-11-08.md`)
| # | Note | Package |
|---|---|---|
| 6 | Sonar → Echolocation (name) | UI35 |
| 7 | NEW! is per skill family: Diurnal of any parameter is one skill. A new parameter use of a known skill gets a purple label, not NEW! | UI35 |
| 8 | BAL27-1: also make a canopy-themed bramble that strengthens savanna or canopy units | CONTENT18, then BAL28 |
| 9 | Minor skills that never count toward a map's 2-3 signatures: Flying, Diurnal, Tide, Salt… | UI35 (count), DES2 |
| 10 | DES1-1: main maps first; side maps later | DES2 |
| 11 | DES1-2: a map's signature = its 2-3 new skills, each on 2+ cards | DES2 |
| 12 | DES1-3: no shooters onto maps yet; make shooter cards, at least one per element (reuse unused cards). The Reach card is confirmed | CONTENT18 |
| 13 | Achievements page: an obvious "Card Rewards" filter showing every achievement that gives a card | UI36 |
| 14 | Star paths: about one card unlock per star path, Starpath-only cards, Epic and above | CONTENT18 + UI36 |
| 15 | Maps 0-20 card names simple, common animals first (no "Pyrenean …"); complex/armed animals later; some non-faction cards may hold a primitive item (a monkey with a belt of bones) | DES2 (rename list) |
| 16 | Kelp Mangroves: a Pressure skill (owner idea: +1 pressure, each rise deals 2 piercing to all units and gives everyone 1 Armor; enhanced in deep water, not required) | DES2 |
| 17 | Ideas: Glide; Height (low atmosphere, below sea level); extremophile maps (acid, poison, heat each turn unless off the vents); Space as a secret map | roadmap |
| 18 | Morel Hollow: a witchdoctor on an unexpected animal | DES2 |
| 19 | Regeneration → Regenerate (name) | UI35 |
| 20 | Healing → Heal (name) | UI35 |
| 21 | Bandage: removes Vulnerable and Bleed. Halve-attack / double-damage skills are for later maps. Skill list has duplicates (many-units-on-field vs many-deaths skills): audit | DES2 |
| 22 | Map cards skill list: also a "Codex sugg." pill (from the Codex draft), next to Claude sugg. and Sugg. Intro | UI35 |
| 23 | (11:03) Armoured Shield: a unit Shield that also gives Armor while the Shield lasts. Built as a Shield parameter (`shield: {v: N, armor: M}`) | ENG37 |
| 24 | (11:03) Retreat into the shell: after it attacks, +2 Armor until the round ends (so a foe that strikes first meets no Armor). Built as a Shell parameter (Shell today: +N Armor when first hit each round) | ENG37 |

## 11-08 09:27: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Reach: can attack adjacent opposing units and always does so rather than hit the Bramble; Flying can't dodge it (counts as Flying level 1, so a match stays 50%). New wooden-spear animal with Reach in Gannet Cliffs | ENG37 |
| 2 | Map cards: one skills section (main + recommended together); pills tell them apart; hover explains the skill | UI35 |
| 3 | Deck editor: a second, compact view (circle + label + "x N"), like the Map cards tiles; skirmish rewards' "Recommended by Claude" becomes "Thematic Recommendation" in the same compact look | UI35 |
| 4 | Pack cards: the 📦 Pack editor (UI29) opens from the Shop and the map's 🚨 admin bar; add a 📦 Packs button below 🃏 Map cards | UI35 |
| 5 | Map redesign principle: each main map has 2-3 signature skills (1-2 from Map 10), a few minor one-offs (like Thanatosis), and basics (guardians, ranged, quick attackers). Per-map analysis and proposal | DES1 |
| 6 | NEW! counts the main map progression only (side maps don't count): Sunken Hollow's Bloom should be NEW! | UI35 |
| 7 | BAL27-1: canopy-themed fields, rain allowed; plain bramble, then retune The Canopy | BAL28 (after ENG37) |
| 8 | BAL27-2: owner changes those fights; show the win-rate % on the SK and WK fight details | UI35 |
| 9 | BAL27-3: owner retunes Gatorback Swamp himself | owner |

## 11-08: Package CONTENT18 (on its branch, not released)
- Done (owner 10:52 rows 8, 12, 14; 09:27 row 7): nine shooters, one per element, on no map list (five existing unused, four new Commons); one Starpath-only card mark on each Wildpaths trail (Thistle Baron, Ironmaw Warwolf, new Bumblebee Queen); the Canopy Bower (Rainforest / Savanna +1/+2) defended in The Canopy's five fights, fields still canopy ones.
- Owner calls open: CONTENT18-1 (the shooters), CONTENT18-2 (star paths = Wildpaths?), CONTENT18-3 (the Bower's numbers). Next: BAL28 retunes The Canopy (all five fights under band at 40 games); art for the five cards and the bramble.

## 11-08: Package ENG37 (on its branch, not released)
- Done (owner 09:27 row 1; 10:52 rows 23-24): Reach strikes an enemy in the lane beside it instead of the bramble (less Health first) and counts as Flying 1 as an attacker; the Cormorant (Common 3/7 Reach) on the Gannet Cliffs list, art prompt ready; Armoured Shield (`shield: {v, armor}`) and Shell after attacking (`shell: {v, when: "afterAttack"}`) with editor rows, texts, prices.
- Owner calls open: ENG37-1 (which neighbour), ENG37-2 (Reach price after the rework), ENG37-3 (the Cormorant), ENG37-4 (Shell after attacking: name), ENG37-5 (Armoured Shield: whose Shield). Next: the Cormorant's art on the owner's computer; BAL28 after this.

## 11-08: Package UI35 (on its branch, not released)
- Done (owner 09:27 rows 2, 3, 4, 6, 8): one Map cards skills list (Main, Counters, recommendations; pills tell them apart; Others stay a group), NEW! on the main progression only (Bloom on Sunken Hollow) with an "N new" count, Thematic Recommendation, the deck editor's Full art / Compact switch, 📦 Packs under 🃏 Map cards, the Map reference win % on the N-SK / N-WK details.
- Owner calls open: UI35-1 (Other skills separate or merged), UI35-2 (NEW! counts above 2-3 per map: a guide for DES1), UI35-3 (what the Compact pool's x N says).

## 11-07: Package UI34 (on its branch, not released)
- Done (owner 23:49): Counters group in the Map cards window's skills section (up to 8, ranked by map cards answered, hover says which and why), `canonical/skill-counters.json`, the blue group up to 15, Counters column in the workbook. Open: decision UI34-1 (the Codex's old counter list); the `uncertain` entries of the table want an engine proof each when someone has time.

## 11-07: Package UI33 (on its branch, not released)
- Done (owner 23:05): the Codex page turn is a full turn (old page to the slice, new page opens out on the back of the leaf; both ways; one-page layout folds and opens at the spine). Done (owner 23:22): custom triggers get a gloss row in the card hover and detail; Heron's exile-on-death line shows.
- Next: owner to look at the turn on a real device (440 ms; say if it should be slower).

## 11-07: Package BAL25 (on its branch, not released)
- Done (owner 09:47 #4-#6, 10:25 #5): card power v3 (`tools/card_balance.js --v3`): Maps 0-20 cards, 400 games, random day/night and fields, Lumber in the filler, advanced mix (median 47), Faction-Starter (balance only), "for its budget" per card in the report and the build (CARD_POWER.fb).
- Owner calls open: BAL25-1 (advanced mix), BAL25-2 (Faction-Starter scope), BAL25-3 (show "for its budget"; Lumber 2+ reads low).
- Next: a UI package to show "for its budget" if BAL25-3 says so; re-run `--v3 --resume` after card retunes (about 2 hours on 2 cores).

## 11-07: Package BAL26 (on its branch, not released)
- Done: Eyrie Heights' drop traced to ENG32's Brood (the Map 10-11 reference's Wolf Spider Mother brood lost Swarm); Guardian and Dive changed nothing there (`docs/balance/bal26/eyrie-ab-2026-11-07.json`).
- Done: 23 road fights retuned with BAL21's tuner (two rounds); road 133 -> 151 in band, 150 -> 164 within 10, 27 -> 22 beyond 20. Tournament complete (15 flags); pro_ease `--kind all` re-run (new: 20-PRO-1 at 95%, 20-SK TOO WEAK).
- Owner calls open: BAL26-1 (keep the weaker reference / swap Wolf Spider Mother out / re-price Brood), BAL26-2 (8 more fights their list cannot fix).
- Next: the fights in BAL21-1 / BAL26-2 once the owner re-tunes cards or lists; Map 5 once its edit lands.

## 11-07: Package HUB4 (on its branch, not released)
- Hub page 16.2 MB to 5.7 MB: search index and 40 lazy tabs moved to files beside `index.html` (`search-index.json`, `lazy/`); the build check now fails above 15.0 MB and serves the page over localhost. Every tab, the Library sub-tabs, search and a search jump were clicked through (screens in `docs/screens/hub4/`).
- Open: publish the hub (coordinator): send `index.html`, `search-index.json`, `lazy/*` and the other files that changed. `playground.html` and some `img/*.webp` the Lab or Library iframes ask for were already missing (404), not caused by this.

## 11-07: Package ENG33 (on its branch, not released)
- Done (owner 10:25 #9): Poison N reads Venomous N, counters Venom, damage type Venomous (☠ kept; key `poison` kept, docs/project-state.md); the old Venomous retired, its four cards on Venomous N (Platypus Spur, Water Shrew, Banded Sea Krait, Giant Water Bug); Poison Bolt reads Venom Spit; new Poisonous N (killer or devourer gets N Venom), on no card.
- Done (#12): Thanatosis (plays dead once, up next round at 1 Health) on Slow Worm, Grass Snake, Phoenix Mushrooms; Undead stays on Cinder Skeleton and Ember Revenant and now also makes heals hurt.
- Done (#10): Bulwark N raises N Log Walls (0/8, Guardian); art prompt in docs/art-style-prompts.md. (#6): Timbered / Bedrock / Forged / Last Stand: Gives Stat bonus or Skills in the editor; icons 🪵🪵 🪨🪨 🔩🔩.
- Owner calls open: ENG33-1 (Smelly: a / b / c), ENG33-2 (Undead keeps its comeback), ENG33-3 (Thanatosis details), ENG33-4 (budget moves, no re-fit).
- Next: Smelly once ENG33-1 is answered; Log Wall art.

## 11-07 20:58-23:49: Owner notes
| # | Item | Package |
|---|---|---|
| 1 | Fuse skill variants into one skill with parameters (Almanac number / grant ...); workbook one row per skill with Parameters; card tooltip column | ENG35 (running); tooltip column done |
| 2 | Workbook: list map cards on Maps | done (tools/export_workbook_2026_11_07.py) |
| 3 | Map cards window skill tiles: one line emoji + name; hover tooltip with what it does and its parameters (default, stat version, ability version) | ENG35 (running) |
| 4 | Dropdowns: type a letter to jump to options starting with it (don't split the list) | done |
| 5 | Combined emoji pips stacked (later emoji ~45% over the earlier) | done |
| 6 | Resistance / Weakness / Immune choices for every token and status (Venom, Bleed, Sleep, Stun, Freeze, Blind, Daunt ...). Resistance halves it: a status chance becomes half (a 50% one becomes 0%), Venom resistance = half Venom damage | ENG36, after ENG35 (both edit the engine and the editor) |
| 7 | Summons come out at the summoner's level (Bulwark at Level 10: Log Wall 0/5): every summoned token scales with its summoner's level | ENG36, after ENG35 |
| 8 | Thanatosis rework: the unit doesn't die; it lies greyed out for a turn (on the floor, into its shadow) and attacks pass through to the bramble (a random-target arrow still hits it); at the start of the next turn it floats back up at 1 HP, keeps its max HP, Attack and skills, Thanatosis greyed out (used) | ENG36, after ENG35 |
| 9 | Codex page turn: the vertical slice opens out into the new page, carrying the new page's content | UI33 (running) |
| 10 | New skill Constrict: an advanced Strangle; the target can't do anything (no attack, no skills, no moving) while Constricted, plus Strangle's squeeze damage. Strangle and Constrict also become custom actions (not only on-hit), so a fairer card can Constrict on play | ENG36, after ENG35 |
| 11 | Hoard (and similar per-resource skills) phrased the other way: N = the +N/+N it gains per resource held (today Hoard N = +1 Attack per N Lumber). Cards today: Tax Collector Teal Hoard 1, Magnate Duck Hoard 3; their new values are the owner's call (decision) | ENG36, after ENG35 |
| 12 | Map cards window: more recommended skills per map, especially skills that counter that map's cards (its enemy decks' skills and types: e.g. many flyers → Anti-air, Venom-heavy → Venom resistance / cures, Armor → Pierce). A canonical counter table (skill → what it counters) feeding the recommendations | UI34, after ENG35 (same window) |

## 11-07 18:53-19:11: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Battle log: raw "en20Dry." / "en20Soak." per unit; one line per field effect | UI32: done (other kinds with no line now print nothing) |
| 2 | Venomous hit that does no damage floats "0": show the Venom added | UI32: done (☠N = stacks added by that hit) |
| 3 | Venom pip: keep numberless, tooltip says how many tokens | UI32: done |
| 4 | Card hover lists every counter | UI32: done |
| 5 | Power badge: marker when the card was edited since the run | UI32: done (^ ^^ v vv ~) |
| 6 | Map cards tile not refreshed after Save | UI32: done (UI27's refresh only covered Previous / Next visits) |
| 7 | "Skills on these cards": Main / Other / Recommended groups, live refresh | UI32: done; Sugg. Intro pill only outside the main group (owner to confirm) |
| 8 | Rain at medium / low looks like a flat stripe pattern: random particles, lower opacity | UI32: done (CSS layers, high unchanged) |

## 11-07 10:25: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Vercel: over 75% of the free tier's CDN requests used | done 11-07: assets cached 7 days (vercel.json; links carry content hashes); releases once per batch again (445 deploys to main in 7 days) |
| 2 | Launch item: user metrics, card metrics and similarity matrices (cosine similarity; rating = number of copies put in decks) | alpha checklist P9 |
| 3 | Daunt: say in its text that every landed hit applies it | UI31: done |
| 4 | Pip centring: Shell's pip off-centre; Shield and Tide pips up 0.5-1 px; one table of per-emoji offsets; Shell activating shows a turtling 🐢 on the card with an armour-up sound | UI31: done (EMOJI_NUDGE table; Shell pop-up reuses the shellUp cue) |
| 5 | New rarity Faction-Starter (balance only, no player impact): starts at Level 0, weaker | BAL25 ✅ done (on its branch; scope BAL25-2) |
| 6 | Timbered and related skills: choose stat bonuses OR skill bonuses in the editor; Timbered's logo two stacked logs (same idea for the related skills) | ENG33 ✅ done (on its branch) |
| 7 | Gold "?" for skills learnt at a higher level: built in ENG28 (hover, tooltip "Learnt at a higher level") | answered 11-07; UI31: also on the Map cards window skill tiles (was missing there) |
| 8 | Animals: Slow Loris, Solenodon (rare venomous mammals) | docs/card-ideas.md |
| 9 | Rename: Poison -> Venomous (tokens Venom, damage type venomous, same emoji); the old Venomous skill goes; new Poisonous = venom tokens on whoever kills or devours it; other poison skills keep, referring to venom | ENG33 ✅ done (on its branch) |
| 10 | Bulwark N (default 1) summons N log-wall constructs (medieval palisade, not a literal shield); art prompt for the construct | ENG33 ✅ done (on its branch) |
| 11 | Frozen: play the freeze once when frozen and the reverse when unfrozen; frozen again while frozen: only a short blue fade in and out (1 s) | UI31: done |
| 12 | Undead on non-undead animals means "revives once": rename it (owner suggests Thanatosis: no death trigger; at 0 Health it resets to 1 at the start of the next turn, once). Undead stays for real undead (Map 70+): heals and cures hurt, greyed Health | ENG33 ✅ done (on its branch) |
| 13 | New skill Smelly (smell wards off predators): effect to propose | ENG33 (proposal: ENG33-1) |
| 14 | Crunch: skill idea, effect not decided | docs/card-ideas.md |
| 15 | Bluff (grass snake): skill idea, maybe provokes an enemy reaction | docs/card-ideas.md |
## 11-07: Package ENG32 (on its branch, not released)
| # | Item | Status |
|---|---|---|
| 1 | Dive: strikes the unit opposite (none: the bramble); plain = Attack, Dive N = + N; the dived unit blocks nothing; three looks (raised / lowered blue / on the ground, tilted) | done; ENG32-1 (dives only with a unit opposite), ENG32-2 (price) |
| 2 | Brood: 1/1 copies with every skill but Brood, no Swarm | done; ENG32-3 |
| 3 | Preternatural: stated, not built (docs/project-state.md) | done |
| 4 | Follow-up (UI): the card editor's Dive field is a number from 1, so plain Dive (true) can only be set in data; a "plain / N" choice belongs to the next editor package | open |

## 11-07 09:47: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Changing a setting shows 3 toasts; one per change, for every setting | UI30: done |
| 2 | Poison and Bleed pips: no numbers, show the tick down; only 1 -> 0 makes the (greyed) pip pop out | UI30: done |
| 3 | The quake line across a defeated bramble: shorter, centred | UI30: done |
| 4 | Card power: 4x the games next run (noisy); measure under random field effects (the test is always day today, so Diurnal reads strong) | BAL25 ✅ done (on its branch) |
| 5 | Power vs budget: rarity and map raise N; show power for its budget so no mental sums (owner idea: -0.5 x N by rarity); check high-Lumber cards are tested fairly | BAL25 ✅ done (on its branch) |
| 6 | Lumber and resource cards depend on deck design: keep each test deck roughly balanced with some Lumber-costed cards | BAL25 ✅ done (on its branch) |
| 7 | Tribe Delivery's context pip: one 📦 only | UI30: done |
| 8 | Timbered and Undead in Thistlewood's skills: from Slow Worm (Undead) and Woodcock Lookout (Timbered) | answered 11-07 |
| 9 | Achievement cards: show the card in the middle of the screen on claim; "Claim all" shows all cards one by one | UI27 |
| 10 | Codex page flip: the animation sits below the book (offset); 15% faster | UI30: done |
| 11 | Dive reworked: strikes the opposing enemy (no enemy: the bramble), optional N = bonus damage; while dived, the opposing enemy can hit your bramble; three forms (Flying + Dive raised higher, Tide + Dive lowered and bluer with a shifting gradient, plain Dive on the ground with its shadow, tilted -5/-3/3/5 degrees) | ENG32 |
| 12 | Skill-count warning: in the skill section, only when the two-skill rule is breached; Tide, Flying, Diurnal, Nocturnal, Purblind etc. count 0.5 | UI27 |
| 13 | New skill Preternatural: name only for now (effect to be decided) | ENG32 (stated, not built) |
| 14 | Poison Barbs icon 🌵☠️ | UI30: done |
| 15 | Brood: no Swarm; summons a 1/1 copy of the parent without Brood | ENG32 |
| 16 | Map cards window: a "Sugg. Intro" pill on skills thematic to introduce at that map; every main map at least one (sub-maps not needed) | UI30: done |
| 10 | Codex page flip: the animation sits below the book (offset); 15% faster | UI30 |
| 11 | Dive reworked: strikes the opposing enemy (no enemy: the bramble), optional N = bonus damage; while dived, the opposing enemy can hit your bramble; three forms (Flying + Dive raised higher, Tide + Dive lowered and bluer with a shifting gradient, plain Dive on the ground with its shadow, tilted -5/-3/3/5 degrees) | ENG32 ✅ (on its branch) |
| 12 | Skill-count warning: in the skill section, only when the two-skill rule is breached; Tide, Flying, Diurnal, Nocturnal, Purblind etc. count 0.5 | UI27 |
| 13 | New skill Preternatural: name only for now (effect to be decided) | ENG32 ✅ (stated, not built) |
| 14 | Poison Barbs icon 🌵☠️ | UI30 |
| 15 | Brood: no Swarm; summons a 1/1 copy of the parent without Brood | ENG32 ✅ (on its branch) |
| 16 | Map cards window: a "Sugg. Intro" pill on skills thematic to introduce at that map; every main map at least one (sub-maps not needed) | UI30 |

## 11-07 09:00-09:10: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | Map cards window: power badge on each card, more compact chrome, "Cut" as its emoji only; picks note as a button tooltip; add-special button in the Special section; recommendation tiles skip present skills, grey tiles + "Suggested" pill for skills only at a higher level / hidden; top buttons closer to the subtitle | UI28 |
| 2 | Card editor Previous / Next (Codex order, or the map's cards) | UI27 |
| 3 | Pack editor window like Map cards: every pack + Starter, Base, Otters, Hummingbirds; opened from the Shop (📦 on each pack, a Starter · Base · Factions button) and from the map's 🚨 admin bar | UI29 (after UI28) |
| 4 | Ponytail code review once the current list is done | REVIEW (last) |
| 5 | Bramble levelling (ENG27-5): starting bramble Level 0, levelled in the Forge; Level 1 skills at Level 1; major stat steps at 5, 10, 15, 20; skill values rise per skill; resources at most +2 Lumber; flat bonuses don't scale with units | ENG31 (after ENG30) |
| 6 | ENG27-7: Inspiring 1 costs 3 | done 11-07 (skill-costs.json) |
| 7 | ENG27-10: pick two maps whose bosses unlock Whetstone Rise and Mossbed Hollow | ENG31 |
| 8 | BAL21-1/2: leave those fights and PRO decks; admin pills on fights: "TOO WEAK" on N-SK when the map's PRO decks are too easy, "TOO STRONG" on N-WK when its weak decks are too strong | BAL24 |
| 9 | Pack plan: each pack roughly holds its zone's cards (Maps 0-7, 8-15, 16-20 with their sub-maps), plus up to 20 recommended basic, thematic build-up cards; every card gets a source: pack-unique, skirmish-unique (never in packs), achievement-only; then achievement cards get a 5% upgrade discount tag | CONTENT16 (proposal), UI29 shows it |

## 11-07 08:54: Owner notes
| # | Note | Package |
|---|---|---|
| 1 | New skills Consecration (makes Exalted ground) and Desecration (makes Cursed ground); they cancel each other; for Map 70+ only | ENG30 (on no card): done |
| 2 | Blind: the sunglasses top pip glows while the unit attacks (it attacks "blindly") | ENG30 (UI): done |
| 3 | Effort of an Electron build kept in step automatically, and a Steam demo | answered in chat 11-07 |
| 4 | Victory flash: weaker, behind the victory window; tinted by context (darker in darkness etc.) | UI27 ✅ done (on its branch) |
| 5 | Update loop: after pressing Update the game still asks to update; a refresh fixed it | UI27 ✅ done (on its branch) |
| 6-7, 9-11 | CONTENT14-1 a, CONTENT14-2 a, CONTENT13-1 a, BAL21-1 a, BAL21-2 (drop every too-easy PRO deck), BAL21-3 (simulated ladder), BAL21-4 a, UI25-1 (un-gate) | recorded in decisions.json |
| 8 | A card for each faction that grows stronger while the leader is present (like the stoat) | CONTENT15 |
| 9b | Remove every too-easy PRO deck; few distinct strong decks is an amber flag | BAL24 |
| 9c | Ladder decks by simulation: 100 (or 10) simulated players win packs and rewards on the road, each gets an optimised deck | BAL24 |
| 11 | Un-gate the 17 skills on cards owned before their unlock map (UI25-1 b) | UI27 |
| 12 | No card notice (results chip, toast) until the player sees the card, e.g. when claiming the achievement | UI27 |
| 13 | Remove the blindfold sight look; the shut-eye blink plays with a 50% chance | ENG30 (UI): done |
| 15 | No effects or sounds while the tab is out of focus (they pile up and play at once on return) | UI27 |
| 16 | Editor budget box: "Within budget, B = 13.8 < 16.2 = N"; formula on hover; A/H, B, S symbols; no "skills" word; Base level dropdown (locked) after Rarity; a skill-points row after custom triggers (2.5 + 5.0 + 3.5^2 = ... = S, each skill in its own formula type) | UI27 |

| 11 | Un-gate the 17 skills on cards owned before their unlock map (UI25-1 b) | UI27 ✅ done (on its branch) |
| 12 | No card notice (results chip, toast) until the player sees the card, e.g. when claiming the achievement | UI27 ✅ done (on its branch) |
| 13 | Remove the blindfold sight look; the shut-eye blink plays with a 50% chance | ENG30 (UI) |
| 15 | No effects or sounds while the tab is out of focus (they pile up and play at once on return) | UI27 ✅ done (on its branch) |
| 16 | Editor budget box: "Within budget, B = 13.8 < 16.2 = N"; formula on hover; A/H, B, S symbols; no "skills" word; Base level dropdown (locked) after Rarity; a skill-points row after custom triggers (2.5 + 5.0 + 3.5^2 = ... = S, each skill in its own formula type) | UI27 ✅ done (on its branch) |
| 17 | Card editor: Previous / Next to the neighbouring card (Codex order, Map cards order) (owner 09:01) | UI27 ✅ done (on its branch) |
| 18 | Achievement card reveal in the middle of the screen; Claim all reveals every card in one sequence, then one message (owner 09:47 note 9) | UI27 ✅ done (on its branch) |
| 19 | Two-skill warning in the skill section, only when broken; a skill 1, a light one 0.5; "Over the two-skill limit (2.5)", sum on hover (owner 09:47 note 12) | UI27 ✅ done (on its branch) |

## 11-07: Package UI27 (on its branch, not released)
- Done (owner 08:54): 4) the end-of-fight light (the darkness lifting) behind the results window, weaker, tinted by darkness level, night, dusk, heatwave, frost, rain / fog; 5) Update loop: cause, `version.json` and `index.html` from different builds on main (8 of the last 30 commits); Update now loads a cache-busted URL and does not ask twice for one build; the test checks the pair; 11) skills on cards owned before their unlock map un-gated (16 skills; Sonar / Keen Sense keep ENG28's gate unless owned); 12) no "cards to claim" chip, the cards show on Claim, then "N cards added"; 15) no effects or sound cues while the tab is hidden (and 0.6 s after); 16) editor budget box: "Within budget, B = x < y = N", B and Product lines with formulas on hover, Base level box, skill points row.
- Done (owner 09:01): 17) Previous / Next in the card editor (Codex order, Map cards order; ← / →; unsaved changes ask on the page).
- Done (owner 09:47): 18) one claim reveals its cards centred (the won-card reveal); Claim all reveals all its cards in one sequence, then one "N cards added". 19) the two-skill warning sits in the skill section, only when over 2 (a skill 1, a light one 0.5), sum on hover.
- Owner calls open: UI27-1 (check the build stamp pair before a push), UI27-2 (the budget heading compares B, not Base), UI27-3 (Frostbite, Fire Arrow, Molting, Stem stay "?": their early cards can't be owned), UI27-4 (move the half-count two-skill rule into bramblewood-budget.js).
- Next: nothing queued.

## 11-07: Package BAL24 (on its branch, not released)
- Done (owner BAL21-3): the reference ladder of Maps 0-20 and their side maps is now 10 simulated players a map: each walks the road with the game's rewards and real pack odds (collections differ by the draws), then `deckopt --mode prog` builds that player's best deck. Tool `tools/bal24/ladder_sim_2026_11_07.js`; spread at K = 10: median SD 6.6 points, SE of the mean 2.1 (max 5.1, Glass Dunes), so 10 is enough. Maps 21-24 keep BAL13's ladder.
- Done (BAL21-2): Admin's map shows TOO WEAK on 2-B-SK, 7-SK, 20-A-SK (a PRO deck the Map reference beats over 85%) and TOO STRONG on 2-WK, 14-A-WK (a weak deck it beats under 50%); Admin's skirmish details show "PRO decks win X% vs your reference decks", 15-30% band. Data: `docs/balance/pro-ease-bal24.json`.
- Open: BAL24-1 (the N-WK threshold, 50%). Only 7 of 36 N-SK fights sit in the 15-30% band against the new ladder (most PRO decks win more); 4 of 35 N-WK.
- Next: the BAL13 summary (`tools/bal13/summary_2026_11_02.js`) on the new ladder; side maps opening late (the Old Bramble at Map 21) get late, strong collections.

## 11-07: Package HUB3 (on its branch, not released)
- Done (owner 09:14): the hub builds with one command, `python3 tools/hub/build.py` (any agent; the coordinator still publishes with the Artifact tool); the Cards art keeps sprite transparency on the game's art plate; page 15.38 of 16 MiB.
- Open: the owner's "wrongly cut-out" was read as the 35 transparent sprites on a dark box; opaque art was checked pixel for pixel and is whole. If another crop was meant, name a card.
- Next: refresh `tools/hub/guide-snapshot.html` when the Project guide docs change.

## 11-07: Package UI29 (on its branch, not released)
- Done (owner 09:04 / 09:10): the admin 📦 Pack editor. Every shop pack, Starter, Base and the faction pools, each card with its source; CONTENT16's adds as Suggested tiles (✓ / ✂), its removals and zone moves marked. Opens from the Shop (📦 Edit, Starter · Base · Factions) and the map's 🚨 bar (📦 Packs). Marks are picks in the browser; Copy my picks / Export all for the coordinator.
- Finding: the live starting decks hold 19 different cards; the plan counted 16 (live adds Crossed-Eyes, Cobalt Talon Fledgling, Dormouse, Otter Paddler; the plan has Acorn Chipmunk). Re-run the CONTENT16 tool before folding Starter picks.
- Open: UI29-1 (marks only, or an Apply button later).
- Next: fold the owner's pack picks once CONTENT16-1..4 are answered.

## 11-07: Package UI30 (on its branch, not released)
- Done (owner 09:47): #1 one toast per settings change (renderHUD re-wired the fight's Settings panel on every refresh, adding one more set of listeners each time). #2 Poison and Bleed pips without numbers; each counter that goes ticks the pip; only 1 -> 0 drops the greyed pip (Effects None / reduced motion: none). #3 the quake line under a falling bramble: 0.8x its width, centred (it sat at the screen's top-left). #7 Tribe Delivery: one 📦. #10 the Codex page leaf sits on its page (it flowed in under the book), 15% faster. #14 Poison Barbs 🌵☠️. #16 "Sugg. Intro" pills in the Map cards window, from `canonical/map-intro-suggestions.json` (Claude's picks, 1-2 per main map, Maps 0-24).
- Owner calls open: none (the intro picks are suggestions; edit the file to change them).
- Next: nothing queued.

## 11-07: Package ENG30 (on its branch, not released)
- Done (owner 08:54): #1 Consecration N / Desecration N (side-wide Exalted / Cursed ground at each round start; both on the field cancel, field-wide), on no card, "?" until Map 70, priced 3.5 / 5.9 a point by reasoning. #2 the Blind / Dark-blind 🕶️ pip glows while its unit attacks (Effects setting respected). #13 sight looks B (blindfold) and C (fog) removed, look A only; the shut eye's first blink 1 in 2.
- Owner calls open: ENG30-1 (no Exalted ground existed: Claude's reading of the two grounds).
- Next: nothing queued.

## 11-07: Package CONTENT16 (on its branch, not released)
- Done (owner 09:10; ENG27-9): a pack plan, proposal only: `canonical/pack-plan.json` and `docs/pack-plan-2026-11-07.md`.
  - Zones proposed: Maps 0-7 / 8-13 / 14-20 (today 0-6 / 7-13 / 14-20).
  - Cards now, then proposed: Pouch 50 -> 88, Chest 60 -> 62, Case 58 -> 77. Each pack gets 20 basic, zone-themed adds, in budget at its first map.
  - 5 off-theme moves or removals: Tide Spirit to the Chest; three swamp cards to the Pouch; the Tasmanian Devil out.
  - The Drumcaller goes in the Sunfeather faction list.
  - 17 achievement-only cards: the 5% discount list (the discount is not built).
  - A source for each of the 806 live cards: 370 come from nothing today, 292 under the proposal.
- Open: CONTENT16-1 (zone split), -2 (the 60 adds), -3 (achievement cards), -4 (moves).
- Next, once answered:
  - UI29's Pack editor reads the plan. It needs a per-pack exclusion list for the moves, and uneven zones in `packIndex` (today it is PACK_MAPS_PER_TIER 7).
  - Achievements need a card reward and an "achievement" source with an obtain map.
  - Then the 5% discount tag.

## 11-07: Package UI26 (on its branch, not released)
- Done (owner 08:18): 1) standing darkness on a unit that can't see halved to about 5% (shade .14 to .07, art brightness .9 to .95); the eye-intro moment and the battlefield's Darkness overlay unchanged. 2) Finding: the blue bar is the crab's own horizon art under the darkening, the top circle is the Dark-blind pip; nothing to remove.
- Next: nothing queued.

## 11-07: Package UI25 (on its branch, not released)
- Done (owner 07:43): 1) the "added to your collection" toast says "N cards added" everywhere it is built (an achievement's faction cards used to name the card; the admin Get all already counted). 2) Finding: every grant a fight win makes is on the results screen; the only unseen one is an achievement's faction card (conquest_5, first_win ...), which is paid when you press Claim and showed only a 4.5 s toast. The results' "New achievement" chip now says how many cards wait to be claimed. 3) A map-end pack is titled just its name (was "<Pack> · Map reward"). 4) The hidden reward card (card back, red "?", rank emblem) has a tooltip and aria-label.
- Done (owner 07:55): 5) one "N cards added" message per skirmish win (all its cards) and one per sitting of pack openings (Open all, several packs). 6) the top XP bar (level badge) now fills from the old value to the new, across a level-up; Effects None / reduced motion: final value only. (A won Conquest fight's results still leave the bar off by earlier owner calls PL1-1 / RES3 R8; the XP fills on the map.) 7) Boomerang's "?" lock removed from SKILL_REVEAL_MAP.
- Owner calls open: UI25-1 (skills still "?" on cards owned earlier than their unlock map, see the report).
- Next: nothing queued.

## 11-07: Package CONTENT15 (on its branch, not released)
- Done: owner 08:54, a card per faction that grows with the leader present, on Loyal (the Sworn Shieldbearer's skill, the stoat): **Oathsworn Legionary** (Otter, 2/13, Loyal - {+1/+2, Armor 1}) and **Cobalt Talon Honour-guard** (Hummingbird, 3/4 Flying, Loyal - {+2/+1, Quick}), Uncommon, faction pool, Map 5 in card-obtain-maps.json.
- Owner calls open: CONTENT15-1 (names, stats, skills).
- Next: art for both (prompts written); `tests/card-matrix.js --update` once per batch.

## 11-07: Package CONTENT14 (on its branch, not released)
- Done: owner 07:40, two natural leaders (LEAD-NAT-1): **Legate of Rivergate** (Otter) and **Gold-throat Elder** (Hummingbird), Rare, in the faction pool; the faction pattern's first Rare step (Map 14+) gives your side's leader once.
- Owner calls open: CONTENT14-1 (names, stats, skills), CONTENT14-2 ("both" side rule; leaders held from packs until that step).
- Next: art for both (prompts written); `node tools/forge_curve_2026_10_19.js maps` at release adds them to `canonical/card-obtain-maps.json` (Map 5 like the other faction cards; the budget % above is at Map 0, the stricter case); `tests/card-matrix.js --update` once per batch.

## 11-07: Package ENG29 (on its branch, not released)
- Done: owner 07:55 "Flying x Guardian": a Guardian takes the attempt before any dodge; only its own dodges roll; a Guardian that dodges plays the step-in and the dodge together. Guardian text in 12 packs.
- Owner calls open: none (ENG29-1 is Claude's call on the edge cases).
- Next: road measure of Maps 0-20 (Guardian decks beside flyers change); card-matrix goldens at the batch release.

## 11-07: Package BAL23 (on its branch, not released)
- Done: the skill ladder built to the owner's 07:37 method (`tools/skill_ladder_2026_11_07.js`): N 1-4, Shield 2/4/6, random bodies at an equal 3A + H, price = the best body (a fitted curve's maximum), mean and best spread beside it, L1 / L5, 25 pairs. Verified on Armor, Shield, Twin Strike, Poison, Flying and one pair (300 fights).
- Found (300 fights, verification only): Armor, Poison and Shield are worth far more on their best body than their price (Armor 4: 9.5 vs 5.9; Poison 2: 8.6 vs 4.7; Shield 6: 10.0 vs 2.5, its price ignores N); their mean over bodies is near the price. Their best body is always the end of the range (Armor / Shield: 7/2 glass cannon; Poison: 1/20 wall). Flying is priced 0 but worth 3-4.6. Twin Strike is about right (6.9 vs 6.4) and flat across bodies.
- Owner calls open: whether "the best body" may be an extreme spread (7/2, 1/20) or the range should be bounded (e.g. Health at least a third of the budget); then the full run.
- Next: the full ladder, in 2-hour segments when the machine is idle: `node tools/skill_ladder_2026_11_07.js run --games 400 --hours 2` (re-run until it says done), then `summary --games 400`. Copy `skill-canon-anchors-L5-ladder.json` from the main checkout first, or L5 is read by the stat yardstick.

## 11-07: Package BAL22 (on its branch, not released)
- Done: owner 07:37 card power items 1-5: 100 games, played games only (played share, low-sample flag), basic + advanced (top-20% pool, seed 2211), `--workers` processes merged into one file, editor "Power: +N · Advanced +M" with date and played share in the tooltip. Basic pass of all 828 live cards committed.
- Open: the advanced pass stopped at 39 / 828 cards (the background time limit); `node tools/card_balance.js --resume` finishes it from `docs/balance/card-balance-progress.jsonl` (about 2 h on a shared machine), then rebuild. Against the top-20% pool even pool cards score 3-18% (not near 50), so the owner may want a softer pool (top 40%, or pool cards mixed with filler).
- Next: finish the advanced pass when the machine is free.

## 11-07: Package CONTENT13 (on its branch, not released)
- Done: 23:35 #8. **The Drill Grounds** (🎌), a side map of the Outskirts right under the Tutorial's entrance, in Admin Mode only (it is out of the map list while Admin Mode is off, so players, the balance tools and the road tests never see it). Two skirmishes at a fixed Level 1: SK-1 Rivergate Century (Otter) and SK-2 Sunfeather War-band (Hummingbird), each the deck optimiser's best faction-pure deck (seeded, `tools/content13_faction_decks_2026_11_07.js`). Test fights: free, no rewards, drops, XP, rank or progress.
- Owner calls open: CONTENT13-1 (K14's one-copy rule waived there; Level 1).
- Next: nothing queued; the decks can be rebuilt at another level with the tool's `run --budget 9000` and a new seed.

## 11-07: Package BAL21 (on its branch, not released)
- Done: road retune of Maps 0-20 after ENG27 / ENG28 (78 fights; 94 -> 148 in band, 40 -> 22 beyond 20); 17-PRO-2 wall fixed and its cause (frost's Freeze per hit); 4 of 6 easy PROs fixed; 7-A-SK traced (its own ladder deck); 14-A-PRO-2 / WPRO-2 Hercules Beetle swapped; Mulligan / Offspring in skill-costs.json, ENG28 fallback removed.
- Owner calls open: BAL21-1 (fights their list cannot fix), BAL21-2 (7-PRO-4, 20-A-PRO-2), BAL21-3 (ladder rule), BAL21-4 (frost rule), BAL21-5 (which reference tunes the road).
- Next: Map 5 once the owner's card edits land; UI24's card power run (`docs/balance/card-balance.json`) was not part of BAL21.

## 11-07: Package ENG28 (on its branch, not released)
- Done: 22:16 #2 (poison damage = Poison stacks only, the Herb Refinery's text and brew; fire = damage + 1 Burn, stacking; frost = damage + 1 Freeze; texts fixed), #3 (shots miss in the dark by the swing's rule), #4 (hover: printed card, spent one-shot struck "used"), #5 (edited pencil admin only), #6 (gold "?" "Learnt at a higher level"), #7 (💀 on death triggers); 23:35 #4 (Mulligan, -0.1), #5 (Devour editor row), #6 (Pickpocket falls back to the bramble's resources), #9 (default pips; Poison Barbs; opt-outs in ENG28-5), #11 (Sonar / Keen Sense "?" until Map 8 or a dark map; pips only in the dark), #13 (Offspring N, priced +32% body a copy), #17 (Brood tokens Swarm (Species)).
- Owner calls open: ENG28-1 (Burn stacking vs 2 rounds), ENG28-2 (a Freeze on every frost hit), ENG28-4 (names; Offspring's price).
- Next: a road measure of Maps 0-20 (poison as stacks, Burn per hit and frost freezes move fights); canonical/skill-costs.json rows for Mulligan / Offspring at the batch release; card-matrix goldens at the batch release.

## 11-07: Package UI28 (on its branch, not released)
- Owner notes 11-07 09:00, all done for the admin Map cards window: #1 power badge on each card (CARD_POWER, win % - 50, advanced value in the tooltip when the table carries `advRate`; none when not measured), tighter chrome, Cut is the emoji alone; #2 the standing picks note is the Cut / Keep tooltip (title + aria-label), Add card to SPECIAL moved into the SPECIAL section; #3 no recommendation tile for a skill already on the map's cards, grey tile for a skill met only at a higher level or hidden ("?") on this map with a "Suggested" pill when also recommended, the button row closer to the subtitle.
- Needs a look: BAL22 may name the advanced field differently (the helper `ui28PowerOf` reads `advRate` or `adv`, a map of card id to win %).
- Shots: `docs/screens/ui28/`. Test: `tests/ui28-2026-11-07.js`.

## 11-07: Package UI24 (on its branch, not released)
- Done: owner items #1 (3 px under the hover card), #2 (skill changes keep the scroll; preview and hover follow), #3 (Identity rows; Art height moves the preview; Phylum and Type), #7 display (Power in the editor), #10, #12, #14.
- Owner calls open: UI24-1 (Phylum read only or a dropdown), UI24-2 (card power numbers date from 2026-10-19).
- Next: BAL21's new card power run replaces `docs/balance/card-balance.json`; the editor picks it up at the next build.

## 11-06 23:35: Owner notes, queued after ENG27
| # | Note | Package |
|---|---|---|
| 1 | 2-3 px more margin between the card and the text below it (context pips almost touch the text) | **done 11-07** (UI24) |
| 2 | Card editor: skill changes update the preview and hover details live; adding a skill must not scroll to the top | **done 11-07** (UI24) |
| 3 | Editor Identity: species controls and Art height sit on the shared rows, not their own; Art height updates the preview; species uses the preview's naming, with Phylum and Type as separate fields | **done 11-07** (UI24) |
| 4 | New skill (working name Mulligan, owner may rename): if this card is in your opening hand, shuffle it back and draw a card. Price -0.1 | **done 11-07** (ENG28) |
| 5 | Devour can't be picked in the editor's skill list and can't be removed | **done 11-07** (ENG28) |
| 6 | Pickpocket takes tokens, or a resource from the bramble, lowest tier first | **done 11-07** (ENG28) |
| 7 | After the owner's card pass: a 5-15 min card power test of every Map 0-20 card; the editor shows card power (0 = average, -N below, +N above) | BAL21 (tool `tools/card_balance.js`; new run open); UI24 display **done 11-07** |
| 8 | Admin-only sub-map under the tutorial with 2 skirmish decks: optimised random Otter faction cards, and Hummingbird faction cards | **done 11-07** (CONTENT13: the Drill Grounds) |
| 9 | Poison Barbs gets a context pip (2 poison counters, no damage). Default: every skill shows a context pip unless the owner said no | **done 11-07** (ENG28) |
| 10 | Diurnal and Inspiration pip numbers 1 px closer to the emoji | **done 11-07** (UI24) |
| 11 | Sonar and Keen Senses show as "?" until the first darkness map; their pips show only when relevant (darkness maps) | **done 11-07** (ENG28) |
| 12 | Codex skill list: one entry per skill (Tally and Throng appear twice, once per threshold); combine them | **done 11-07** (UI24) |
| 13 | New skill like Brood that summons a weaker copy of the card itself | **done 11-07** (ENG28) |
| 14 | Trigger context pips: emoji and arrow closer together | **done 11-07** (UI24) |
| 15 | Map cards window skill section: smaller, no "n of N cards"; recommendation tiles (blue to yellow) and introduction tiles (yellow to white) | **done 11-07** (tiles from SKILLREC1 rows and map-keywords) |
| 16 | Rebalance flow: when ready, run the card power test, show strengths, the owner balances by hand (no auto-balance of his cards) | BAL21 |
| 17 | Brood's tokens get Swarm (Species), not plain Swarm (Default) | **done 11-07** (ENG28) |

## 11-06 22:16: Owner notes, queued after ENG27
The alpha release checklist is `docs/alpha-checklist.md` (every item starts unverified).
| # | Note | Package |
|---|---|---|
| 1 | 7-A-SK's reference deck shows Garden Snail and Silver Minnow; Map 7's road deck has neither. Trace which picker feeds it | next balance package |
| 2 | Herb Refinery says "damage" but deals poison. Rule: poison damage adds poison stacks only, no damage. Fire: fire damage plus 1 Burn; frost the same pattern | **done 11-07** (ENG28) |
| 3 | Darkness also affects ranged skills | **done 11-07** (ENG28) |
| 4 | Hover shows the card's default stats and all skills at its level; Bombardier Beetle's rocket vanishes from the hover after use | **done 11-07** (ENG28) |
| 5 | The purple edited pencil shows only to admins; for admins it marks cards not yet sealed into the card data file (hash checked against player data) | **done 11-07** (ENG28: admin only); the seal is alpha item E6 |
| 6 | A skill learnt at a higher level shows a differently coloured "?", tooltip "Learnt at a higher level" | **done 11-07** (ENG28) |
| 7 | Death triggers use 💀 instead of the lightning icon | **done 11-07** (ENG28) |

## 11-06: Package ENG27 (on its branch, not released)
- Done: owner items 10 (Fortify (X), Unfortify, bramble pips), 11 (Blitz, arrows 0 / bolts 1, Mach, Anti-air), 12 / 20-22 names recorded, 14 (Inspiration +1), 20 (Double Time, Encore), 21 (Rage {N%}), 22 (Grant, Hype, the Crimson Wing Drumcaller), 24 (not reproduced), 32 (Helmet falls off), 36 (Whetstone Rise, Mossbed Hollow); PVP2 ghost leader; ENG25-6, ENG25-8 c, ENG23-1, ENG23-2 b, ENG26-3 a built; UI23-1 d (world opens once Map 0 is cleared).
- Owner calls open: ENG27-5 (where +1 was seen), ENG27-7 (re-fit the Inspiring cards), ENG27-8 (bare Crepuscular's budget line), ENG27-9 (where the Drumcaller is earned), ENG27-10 (where the two brambles are earned).
- Next: a road measure of Maps 0-20 after arrows moved to Speed 0 and Tide's price fell (87 Tide cards about 8 points under budget); card-matrix goldens at the batch release (arrow ordering).

## 11-06: Package UI23 (on its branch, not released)
- Done: owner items 4 (one card editor layout), 1+18 (Shield in the heart; Bleed skips Shield), 2, 7, 8, 9, 13/34/38, 15, 16, 17, 19, 25 (guarded, not reproduced), 27, 29, 30, 31, 33, 35, 37, 39, ENG23-4 b, ENG23-6; 26 answered (lens flare); 40 and ENG23-5 reported.
- Owner calls open: UI23-1 (the map list on a fresh account).
- Next: card-matrix goldens at the batch release (6 Bleed-into-Shield duels moved).

## 11-06: Package BAL20 (on its branch, not released)
- Done: The Canopy / Savanna Reaches after ENG26's Acacia Kraal: 4 fights retuned (14-3, 14-8, 14-A-3, 14-A-4), road 116 -> 117 in band, 24 -> 23 beyond 20 (docs/balance/bal20-2026-11-06.md). The Canopy's gap is its list under K14 plus the bramble, not its level.
- Owner calls open: BAL20-1 (The Canopy: re-tune its cheap cards or list, a plainer bramble, or leave it), BAL20-2 (14-8 now easier than its elites).
- Next: the balance summary at the batch release (`tools/bal13/summary_2026_11_02.js --road bal20-final`).

## 11-06: Package ENG26 (on its branch, not released)
- Done: owner 09:29 #1-#6: paged context pips every 3 s, names off on crowded small rows, escalating Bloom (ENG26-1), Undead heals hurt / cures bleed (ENG26-2), Acacia Kraal Lumber 1 (BAL19-2 DONE), Banner Knoll (Leader +2/+3, ENG26-4).
- Owner calls open: ENG26-3 (Bloom's price: one line of bramblewood-budget.js, or price it from the measure), ENG26-5 (where Banner Knoll is earned).
- Next: Savanna Reaches still -25.9 on average (14-5 25 vs 70) and The Canopy -60.3 (a level above the reference): a deck or level pass there; card-matrix golden (match151) at the batch release.

## 11-06: Package BAL19 (on its branch, not released)
- Done: road retune after CONTENT12's fold, 55 fights (decks, leaders, Shield; BAL19-1). Road 86 -> 115 in band, 61 -> 26 beyond 20 (docs/balance/bal19-2026-11-06.md).
- Owner calls open: BAL19-2 (The Canopy and Savanna Reaches: Acacia Kraal), BAL19-3 (7-6, 8-8, 1-3, 1-4 too easy, no stronger list card).
- Next: balance summary with leaders (`tools/bal13/summary_2026_11_02.js --road bal19-final`) at the batch release; the PRO / BPRO decks were not re-baked (no card changed).

## 11-06: Package CONTENT12 (on its branch, not released)
- Done: CONTENT11-1..4, ENG22-1, FIX9-1, DELIV-1, BAL16-2/3/4, BAL18-1, CONTENT10-2 (see docs/CHANGELOG.md).
- Owner calls open: CONTENT12-1 (your live cards over budget as set; Old Sturgeon / Ant Warrior / Fire Ant Raft skills), CONTENT12-2 (2-A-7 still 68%, a K14 exception?), CONTENT12-4 "apply it" (supabase/proposed/20261106_clear_folded_overrides_4.sql).
- Next: road retune after the fold (Map 0-2 fights went harder, 0-2 Thicket Swarm 37.5 vs 75, 2-2 Gull Gang 50 vs 80, 1-A-1 50 vs 90, 5-1 47.5 vs 90; Maps 7-9 easier, 7-A-5 90 vs 40, 7-6 82.5 vs 40, 8-8 80 vs 40); card-matrix goldens at the batch release.

## 11-05 21:30: Release 11-05a shipped ("continue ... push at the end of this")
- Done (shipped): DEC2-DEC5, UI22a, ENG24, UI22, CONTENT10, BAL16, UI21, BAL17, CONTENT11, BAL18, ART9, ART9b. See docs/CHANGELOG.md.
- Open: the full unit run's 55 failing suites (19 not in the 11-04 list; most pin decks, leaders or decisions BAL16 / ENG24 / DEC changed on purpose: lead, dec1, eb, gates, pale-desert, bal9, bal13, thematic, card-pool; to update in a TESTFIX2 package). Glacial Ape-King is still a Map 6 pack card though it is on no list (rw5). ART8's 104 card arts. ART9b's weakest scenes (Wildfire, Quicksand).
- Done (2026-11-06, TESTFIX2): the stale pins among the 65 failing unit suites updated (tests only, dated comments); the rest are real-looking and listed in the TESTFIX2 report: emoji-atlas, unit-themes, codex-book / gi / en5 (lang rows, the Immunity text says Greater Poison), card-pool, thematic, pale-desert, winrate-panel, level-curve, rewards-pass, game-texts (unused TX keys), tip1, and the cards the owner's edits put over budget (Friar Badger, Caldera Wyrm, Moon Jelly, Cottontail, Wolf Pack Runner).
- Done (2026-11-06, TEXTFIX1): emoji atlas (🛞 🪻), codex-book / gi (Rage) / en5 / tip1 / skills-sk2 (Glean, Sabotage, Fortify icons) and hubdec1 pass. Still failing, real: game-texts (31 TX keys with no use found, e.g. ui.budget-*, results.rare-find*, coach.tl-*, ui.rv1-by-*, ui.fx-scorching1-3; remove with their lang rows or wire them), unit-themes (file is fresh now, but new cards lack biome / family and Dire / Elder bodies are over N), gi (glasswing-moth, frostmoon-howler, weathervane-swift over budget), pref (PRO / BPRO fights unmeasured), bal13 (14-A-PRO-2 holds a late-priced card).
- Owner calls open: BAL17-1 (enemy brambles' +2; settles ENG24-1, BAL16-1), BAL17-2, BAL18-1, BAL16-2/3/4, CONTENT10-1/2, CONTENT11-1..4, UI21-1, ENG24-2, DELIV-1, ENG22-1, WIND-3 (not yet recorded), ENG23-5 "apply it".

## 11-04 20:17: Release 11-04a shipped ("continue, then push")
- Done (shipped): QA2, FIX8, ECON3 (code; layout SQL not applied), CONTENT9, UI18, LISTFIX2, CUT3, ENG22, SKILLREC1, UI19, ENG21, FEEL1, UI20, ENG23, TESTFIX1, REG1. See docs/CHANGELOG.md.
- Open: ART8 (104 card arts left; needs the browser pane visible), the skirmish deck rebuild after the owner's pass (CUT3-1: 45 decks / 147 copies), the 47 real findings in docs/testfix1-2026-11-04.md, the browser tests that fail on main too (ui_smoke, flows, ed, nv, codex_perf, en3-en7, eq2 and others; REG1 notes the fresh test profile's deck copy gate and the Chromium crashes under low disk).
- Owner calls open: ECON3 layout "apply it", ENG23-5 Beaver fold "apply it", ENG21-1, ENG22-1..5, ENG23-1..7, FIX8-1..4, CUT3-1, LISTFIX2-1/2, SKILLREC1-1, FEEL1-1, THEME5-1, ENG20-2, the Armor price curve (eng10 vs ENG9-9), Delivery's Lumber home multiplier.

## 11-02 14:10: the owner's decisions
- KK1 (BAL11): too-hard road fights: build the enemy deck from the fight's own map list, weaker on purpose, no Baby cards (BAL10-6).
- KK2 (BAL11): find why the optimised decks are too strong: flag the over-tuned cards (e.g. Stealth against low bramble Health, a Nocturnal +4/+0 card) and fix the budget's blind spot, not the cards (BAL-ROLES).
- KK3 (BAL11): rebuild the PRO decks that still hold cut cards (Maps 0, 2, 5, 6, 7, 8, 16, 18).
- KK4 (CONTENT6): no pure elementals: every elemental gets an animal form fitting its element (rename, animal tag, art queued).
- KK5 (CONTENT6): Savanna Reaches: cut the carried card(s) of the most over-represented animal type.
- KK6 (ENG17): co-op: only a player may play into their own row's starting slot; every other slot is open to either (COOP3-3).
- KK7 (ENG17): Hatchling replaces Fodder on Baby cards: it does what Fodder was meant to do for Evomax (BABY-2).
- KK8 (done 11-02): Supabase progress guard applied (trigger guard_progress_shrink is on). RECOST1-5 closed (owner recosts). Coffer Mimic as hermit crab OK'd. COOP3-4 OK'd.
- KK9 (done 11-02, BAL-ROLES): balance roles written into docs/workflows/balance.md; Conch Herald back to the owner's 2/13, Pincushion Urchin back to 2/4.

- KK10 (BAL11, owner 14:26): every map gets both a super strong and a super weak deck from its own list under its field effects; an N-WK (weak) skirmish next to every N-SK.
- KK11 (ENG17, owner 14:26): the reserved starting slot applies to co-op / multiplayer dungeons only; raids unchanged (always CPU for now).
- KK12 (owner 14:26 "apply it"): BRUP-5 Briar Blossoms column. First apply attempt waited on the Supabase confirmation prompt and timed out; not applied yet.
- KK13 (owner 14:26): go live once KK1-KK11 are merged. DONE: Release 11-02a live 2026-11-02 (106ea8f2).
- KK14 (found at the 11-02a release): since ENG17, `tests/opt-2026-10-23.js` fails "--redo ladder repeats the ladder exactly" (3 of 3 runs; passes at 66e27c8d). A replay of the optimizer's ladder walks a different path once Baby cards are Stems (Hatchling). Tool-only, the game is unaffected. Next: find the order-dependent step in tools/opt/deckopt.js (levelled '@p' defs, mineFor) and make it deterministic.
- KK15: `tests/e2e/ui14_2026_11_02.py` is flaky under load (a different check fails each loaded run; the Brood check passed 4 of 4 runs alone). Make its waits robust.
- KK16 (owner 21:12, CONTENT7-3): Bright Night Algae becomes Dinoflagellates (type algae, phylum flora). With KK17, after BAL12 / BAL13 merge. DONE 2026-11-02 (CONTENT8): renamed, animal algae, unlisted.
- KK17 (owner 21:12, CONTENT7-1 + "I want jellyfish in the game"): place the sea cards only where the map is under its card cap (main 8-11 own, 12-16 total; side 11-14). Plan: Pebble Beach (2): Bloodworm, Moon Jelly; Sunken Hollow (4): Lion's Mane Jelly, Pistol Shrimp; Kelp Mangroves (9): Man o' War; Coral Current (10): Nautiloid, Supernova Jelly. No room: Bobbit Worm, Dinoflagellates (unlisted). Each placed card re-fit to its map; road re-measured. DONE 2026-11-02 (CONTENT8): held to the 8-11 own / 16 total cap, so only the three jellyfish are placed (Moon Jelly Pebble Beach, Lion's Mane Jelly Sunken Hollow, Supernova Jelly Coral Current; each of those maps and Kelp Mangroves at 11 own); Bloodworm, Pistol Shrimp, Nautiloid, Man o' War, Bobbit Worm and Dinoflagellates unlisted; road decks untouched.
- KK18 (owner 21:12): after balancing, choose rewards per map and which cards are in which pack; skirmish rewards are their own thing (not pack cards).
- KK19 (owner 21:12): FIX5, dynamic values (Swarm bonus etc.) reset on victory: running.
- KK20 (owner 21:12): Drowned Matriarch: a Sunken Hollow SPECIAL card (Uncommon 2/13), 2 copies in 4-5's deck; 4-5's leader is Old Sturgeon. Still listed in the Tower's Heroic pool (TOWER_POOLS) though it is Uncommon now: check the Tower pools against current rarities.
- KK21 (owner 11-03 09:39): balancing roadmap recorded in docs/workflows/balance.md (skill -> card -> card picking -> deck optimisation -> map -> skirmish rewards -> pack cards -> /5 and /20 bosses).
- KK22 (owner 11-03 09:39): carried cards: Map 11+ +1 carried, Map 21+ own -1 and +2 carried (growing later), side maps +1 carried over their unlock map; archetype skirmishes. THEME5 (proposal) running; the owner picks the cards (THEME5-1).
- KK23 (owner 11-03 09:39): BAL14-3 = change the budget to the measured Lumber-gain price, no re-fit. DEC1 running, with the delegated BAL / ENG / FIX / UI decisions ("Balance items you can choose. Like ENG and FIX and UI.").
- KK24 (owner 11-03 09:39): art download approved (pixellab.ai): ART7 running.
- KK25 (owner 11-03 09:39): deploy approach "thermo nuclear code review + ponytail dev + pstack": asked the owner what each means (no plugin of those names in the catalog).

## 11-02 00:17: the owner's notes (owner asleep; "Decisions - you decide" stands)
- JJ1 (UI14; done 11-02, not yet released): VS screen: the pills show for ~1 s, too short to read them all. See JJ8.
- JJ2 (UI14; done 11-02, not yet released): after game over, the "..." screen waits 0.3 s too long; cut it.
- JJ3 (UI14; done 11-02, not yet released): Cull ("1 bonus water damage to Wet enemies") and similar bonus-damage skills show a second hit effect (a separate number/flash) so the bonus is visible.
- JJ4 (UI14; done 11-02, not yet released): admin: edit cards from the post-battle analysis (open the card editor on a card there).
- JJ5 (BAL9; done 11-02, not yet released): the owner's feel differs from the formula (e.g. Grey Seal Bull feels overtuned). Find why (formula blind spots: skills, field effects of its maps, deck context) and report; fix the clear ones.
- JJ6 (UI14; done 11-02, not yet released): conquest map (owner SS#2): no path links to ambush nodes (4-SK drawn linked between 4-H and 4-5).
- JJ7 (BAL9; done 11-02, not yet released): reference decks hold weak / out-of-place cards (Ford Kingfisher, Meadow Frog on Map 6, Crimson Recruit on Map 12; 15-SK reference deck 1 still basic cards). Rebuild them optimised per map: only cards the player could own by then (all unlocks: packs, rewards, first-clears), the map's average field effects, a chosen bramble and leader (starting leader if no other is owned), levelled to the map's average (e.g. Lv 3 at Map 11). Report per map: packs opened and level reached by then.
- JJ8 (UI14; done 11-02, not yet released): VS screen (SS#1): one designed card with background and a circular portrait: BR, the skirmish title, the map name; not a set of pills. Long enough to read.
- JJ9 (ART5; done 11-02, 121 cards, not yet released): PixelLab credits reset: generate the remaining card art (docs/workflows/art.md) while the owner sleeps.
- JJ10 (UI14; done 11-02, not yet released): Otter Centurion's returning boomerang as the last hit: show the boomerang striking the bramble and flying back; slow motion on the return while the win animation plays.
- JJ11 (UI14; done 11-02, not yet released): N-SK: no "New draw" button; every fight draws both decks at random.
- JJ12 (BAL9; done 11-02, not yet released): re-set rarities now the lists are chosen (e.g. Old Shell on Map 2 at most Uncommon); spread each map's cards between its packs and skirmish rewards (random is fine) so the Codex's advancement sort helps balancing.
- JJ13 (UI14; done 11-02, not yet released): Brood spawns look like two hatched eggs (🐣) landing on the nearby slots; other spawns come out of the spawner.
- JJ14 (UI14; done 11-02, not yet released): the turn highlight (yellow glow on my side) is offset to the right of the battlefield.
- JJ15 (UI14; done 11-02, not yet released): status context pills sit in the card's centre and show the token count (no number when 1).
- JJ16 (UI14; done 11-02, not yet released): feature pages (Codex etc.): a top-right nav button straight to the conquest map; the nav bar's margins are uneven (SS#3).
- JJ17 (ENG16; done 11-02, not yet released): Milling: turns 1 of your Lumber into 2 Lumber; its skill worth x0.85.
- JJ18 (ENG16 + report; done 11-02, not yet released, docs/balance/field-uniqueness-2026-11-02.md): which maps lack a field effect or combo of their own; give each one (e.g. Aerie Vault: thunderstorm). Wind is too strong: coordinator call below.
- JJ19 (ENG16; done 11-02, not yet released): new field effect Quicksand: a creature ending its turn under N Health dies.
- JJ20 (UI14; done 11-02, not yet released): Devilry box: diagrams centred; background a black-grey-black gradient.
- JJ21 (BAL9; done 11-02, not yet released): cards still over / under the formula: fix them.
- JJ22 (BAL9 rule; done 11-02, not yet released): Map 40+: when the rarity cap cannot fill a 20-card deck, add +1 carried card (lower rarity first), and so on.
- JJ23 (UI14; done 11-02, not yet released): Sulfur fumes: light, transparent green gas fading in each turn and out during the fight.
- JJ24 (BAL9; done 11-02, not yet released): Kelp Mangroves reference / enemy decks still use Minnow Skitter (cut). Remove cut cards from every deck.
- JJ25 (ENG16; replaces BABY-1; done 11-02, not yet released): Baby cards can be levelled 0 -> 1 -> 10. Getting an egg (and at each level-up) offers Hatch or Stay (the egg shakes); staying lets it level as an egg, for Evomax decks.
- JJ26 (UI14; done 11-02, not yet released): Blind-eye VFX: fade out after the match start / on-play; darkness and blind effects at 10% opacity.
- JJ28 (BAL9, owner 00:18; done 11-02, not yet released): more defenders (Bulwark and similar) as an important part of strategy: measure how many defender cards each map list and deck holds, propose where to add or retune defenders (Bulwark's worth included).
- JJ27 (ideas): Man o' war; bright algae as blown-up bacteria (Bloom at night); Nautiloid; Bobbit worm; Pistol shrimp; the four-toothed worm; mythic creatures from Map 56+: Unicorn, Sphinx, Griffin.

## 11-01 07:41: the owner's notes
- II1 (applied the owner's "apply" / "deploy"): Release 11-01a deployed. The progress-shrink server guard (supabase/proposed/20261031_progress_shrink_guard.sql) was attempted; Supabase asked for a confirmation that got no answer, so it is NOT applied yet. Retry when the owner can confirm.
- II2 (CARD-BABY, decision BABY-1): players cannot level Baby cards (packs' free level, upgrades and rewards skip them); enemy decks may field them at a level.
- II3 (idea BABY-2): a Hatchling skill marking Baby cards that grow into an adult card; ties in with Evomax creatures. Waiting on the owner's rule.
- II4 (done in the release): the Codex chip for faction:base reads "🌰 Starter"; the card editor's new field is "Card group" (Base / Baby / Faction).

## 11-01 00:29: the owner's notes (with his Map cards export)
- HH1 (proposal, data + UI13; done 11-01, not yet released): a card kind beside rarity: Base, Baby, Faction ("Starter" cards you start with are Faction). Baby = eggs, hatchlings, kits, cubs, pups, calves, chicks, fry, Duckling, Compost Grub (list in tools/theme4/plan_2026_11_01.py BABY). Baby cards do not count toward a map list's own / carried numbers, and the Map cards view shows them (today eggs and hatchlings are missing there).
- HH2 (THEME4, done 11-01): the owner's export folded in road order from Map 0 (docs/balance/owner-map-cards-export-2026-11-01.json -> canonical/map-pools.json and map-review.json, tools/theme4/). A card cut on an earlier map counts as new on the later one. Claude filled the carried slots and flagged over-limit cards "Unlikely" (still on the list; flag + flagWhy in map-review.json).
- HH3 (UI13; done 11-01, not yet released): edit a card from the Map cards view (open the card editor on a tile).
- HH4 (CONTENT, UI13 + engine; done 11-01, not yet released; no engine change needed, Illuminate via equip.grant; Torch awaits art): Torch, common equipment: the equipped creature gets Illuminated. Found on Caves & Alcoves by clicking an interactable that only becomes clickable once a firepit lights it up.
- HH5 (THEME4, done): fill spare carried slots by theme and past cards; Map 0 and Map 1 may have +1 own card; Map 0 may carry +2 (cards from the tutorial).
- HH6 (THEME4, done): Dolphin Knight added to Pebble Beach (limits ignored; it is Rare, so it breaks Rare-from-Map-10 there).
- HH7 (UI13; done 11-01, not yet released): the Map cards view shows an "Unlikely" pill (with flagWhy) on flagged chosen cards.

## 10-31 23:38: the owner's notes
- GG1 (UI12, tutorial; done 10-31, not yet released): the "draw 1 card per turn" step becomes a tooltip over the deck that fades after 5 s: no action needed, no grey-out. The next tutorial step plays as usual, 5 s later (push the previous step's timing to make room).
- GG2 (UI12, auth, top priority; done 10-31, not yet released; server lock proposed in supabase/proposed/20261031_progress_shrink_guard.sql): in an incognito Chrome tab the owner signed out, then signed in with Google again: same account, but progress was reset to the tutorial and he was asked for a name again (once; later sign-ins kept his new Map 0 progress, so the old progress was overwritten). Find the cause (likely: the fresh local state is saved, or the name / tutorial flow starts, before the cloud save has loaded, and then overwrites it) and make it impossible: a fresh or emptier local save never replaces a richer cloud save. Read-only SQL on the saves is fine to confirm.
- GG3 (UI12, auth; done 10-31, not yet released): after signing in, go straight to the main menu; no second Start press.
- GG4 (UI12, auth; done 10-31, not yet released): the front screens are laggy when signing in (choose a name, Start). Also lock the Start button and the name field while a Google sign-in is loading; unlock when it finishes or fails.
- GG5 (UI12, tutorial T-2; done 10-31, not yet released): after the leader fanfare the screen blinks dark. Remove that darkening.
- GG6 (UI12, tutorial; done 10-31, not yet released): the Lumber pointer ("where to find it") jumps to the top of the screen if Lumber is spent while it shows (the Lumber label was removed). Keep the label; when Lumber is 0, drop only the pointer's arrow.
- GG7 (AUTH1, in UI10; not yet released): the Google sign-in shows the long Supabase link instead of the site. UI10's Google button (signInWithIdToken) signs in on the site's own page, so Google shows the app, not the Supabase URL; confirm after release. A Supabase custom domain is a paid add-on (not bought).
- GG8 (UI12; done 10-31, not yet released): after clicking a skirmish on the conquest map (owner shot SS#1), the map's trees light up for 1 s: stop that. Only one tree shakes on click; the others should shake too.
- GG9 (BAL, owner): CPU Lumber is low (ENG15 sim). The owner reads it as Lumber creatures being too weak or their worth under-priced. Re-price gatherers / Lumber skills in the skill-balance step and recheck CPU Lumber use.
- GG10 (UI12; UI10 did most; done 10-31, not yet released): one skirmish per map (N-SK), no PRO / BPRO / REF nodes. The owner's spec: a random player deck at that level vs a random deck optimised for that map; show the deck's rank 1-5+ (lower = stronger).

## 10-31 18:09: the owner's notes
- FF1 (UI11; corrects Z6/UI8): the Shield pip is the skill chip on the card's south edge (emoji + number = Shield left), updated as it drops and gone at 0. No Shield badge on the east side (remove UI8's). Rule: context pips only when they matter; a quick pass over every pip that shows when it changes nothing.
- FF2 (UI11 text): Windy's field text ends "..., Headwind Flyers' skills trigger twice". The odds are already 1 in 3 back / face / calm (engine rollWind); keep them.
- FF3 (UI11): the card-detail hover tooltip disappears when an animation runs (it should stay); its card is sized by the screen (at full screen it looks smaller than the board card; it should be larger); tilt it 1 degree to the right.
- FF4 (ENG15; done 10-31, not yet released): Keen Eye becomes True Sight: sees Invisible units (can target them) and reveals fog as today. Today Keen Eye only adds +2 damage against a Changeling (it does not switch off a Changeling's type synergies). Coordinator call (AA4): drop the Changeling bonus; True Sight = Invisible + fog.
- FF5 (UI11 logo; ENG15 rule done 10-31, not yet released): the Bloom chip icon is off centre. Bloom rule (coordinator call from the owner's options, a + b): the original keeps trying whenever it is ready and its conditions hold (no "spent" after a failed split, and no +1/+1 on a fail: it simply tries again); its copies are tokens (token frame) with no Bloom and arrive with the parent's Wait. So growth is at most one copy a ready turn, and the player can answer it.
- FF6 (ENG15 + pip; done 10-31, not yet released; no card has Cower N yet): Cower N: while cowering the unit gains N Armor; its pip reads like Tide's: highlighted, the cower emoji with N Armor symbols attached.
- FF7 (UI11): the conquest map's left map list: the selected map also gets a brighter colour, not just a highlighted border.
- FF8 (done 18:20, coordinator hotfix, live): the Map cards gallery's Cut / Keep picks were kept in memory only; now saved in localStorage (bw_rv_flips_v1) too, so a reload or a release keeps them.
- FF9 (UI11, first): an "Add card to SPECIAL" button right of Export all: search any card and add it to the open map's SPECIAL list; saved like the picks (localStorage) and included in Export all.

## 10-31 16:32: the owner's notes
- EE1 (UI10): Quests: remove the top summary ("Dailies") section (the Daily and Weekly sections below stay). Clicking a finished quest notice claims its reward (no separate reward button). No "in progress" text. New quests say NEW!; hover or click clears it.
- EE2 (UI10 now; decks in step 4): PRO and BPRO fights become one skirmish per map: "my deck" or a reference deck vs a random PRO deck built only from the map's list; 1 in 3 to 1 in 5 of those decks may hold one SPECIAL card from the map's list. UI10 wires it on today's BPRO decks; the decks are rebuilt from the owner's new lists in step 4.
- EE3 (UI10): no toast when fighting with a reference deck.
- EE4 (UI10): some cards (Bee Forager, the enemy bees in the owner's shot) draw at half width on the board. Find why and stop it; keep the half size as an opt-in "mini" board size for a future event, with context pips and labels at about 80% of normal size (overlap is fine).
- EE5 (UI10): art review: the card editor's 🚫 reject + reason exists (card_overrides, `artReject`); add one Rejected art list (admin) with every rejected card, its art and the owner's comment, so the coordinator reads the comments (read-only SQL) when re-writing art prompts. PixelLab tokens reset (owner).
- EE6 (UI10): on Ambush, the 👀 Ambush pip gives an echo (ripple rings) as the ambush lands.
- EE7 (UI10): reference decks fight with their own leader and bramble.
- EE8 (UI10): card editor, Swarm: the type dropdown's choice does not stick until save and reopen; picking a type updates the "Counts <Type>" text at once; drop the x N box (N = 1); the dropdown's first entry is "Type" = plain Swarm (shares any type). Engine already supports swarm: [types] (BB4 is mostly this editor fix). Swarm units are strong in the reference decks until the owner re-tags the ant swarms.

## 10-31 16:04: the owner's notes
- DD1 (UI9): the Quests board shows one column; it should be two columns (2 x N) where the width allows.
- DD2 (UI9): pack opening said "⭐ Blue-ringed Octopus reached Lv 2" under three other cards. Cause: a pack's levelChance gives a free +1 level to a random draftable card anywhere in the game (arena_app.js ~55797), often one you don't own or play. Coordinator call (AA4): the level-up goes to a card you own (main deck first), and the line shows that card's small face and "+1 Level".
- DD3 (UI9): the card detail's Spin button does nothing.
- DD4 (UI9): a new foil finish "Nacre" (holo-nacre): mother-of-pearl, soft pink / peach / lilac iridescence in irregular plates with thin gold-ish seams, shifting with tilt (owner's reference picture). Beside holo-pearl in CI_FINISHES; rolled like the other finishes.
- DD5 (AUTH1): Google client ID given (871693115882-bhdr13re9l3ejo9c6alsh81nms45uk68.apps.googleusercontent.com, public); the owner confirmed the site is in its Authorized JavaScript origins. AUTH1 runs after UI9.
- DD6 (owner, step 3): the owner picks map cards and re-works only cards he feels need it (his own balancing for the clearly out-of-sync ones); the coordinator folds his edits into canonical/cards.json, builds decks on them (step 4), then measures.

## 10-31 15:48: the owner's note
- CC1 (AUTH1, owner "let's do this"): Google's own sign-in button (Google Identity Services) on our page; the ID token goes to Supabase with `signInWithIdToken` (with a nonce), so Google's consent names our site, not supabase.co. Keep today's redirect sign-in as the fallback while the client ID is not set. Owner steps: (1) give the Google OAuth client ID (public, not a secret; Google Cloud > APIs & Services > Credentials, or Supabase > Authentication > Providers > Google); (2) add https://bramblewood-arena.vercel.app to that client's Authorized JavaScript origins; (3) check the OAuth consent screen's app name reads "Bramblewood Arena". Check on a real sign-in after release.

## 10-31 15:39: the owner's notes
- BB1 (UI9): the Nest page gets the nav button back to the conquest map.
- BB2 (UI9): the trap. After laying it, its context pips go away. Its animation (red circles circling and diving into the middle) drops to 50% opacity, plus inward-falling rosso rectangles that fade in over the first 20% of their fall; the coordinator synthesises a "this is a trap" look from these (snapping jaws / closing frame). The "<trap emoji> <number>" label over the slot sits at 80%+ transparency, 92% on slot hover.
- BB3 (UI9): a card played onto a trap shows a hit: either hooked slightly down into the ground, or launched up and turned slightly (discombobulated), then back into place.
- BB4 (ENG15; engine was done, editor keeps a non-icon type: done 10-31, not yet released): Swarm <Type>: Swarm shares only with the named type (ant, bee, termite ...); plain Swarm (no type) still means "shares a type". The owner re-tags the swarm cards himself.
- BB5 (owner): step 3 pass: the owner picks each map's cards and may also re-configure cards, then exports (Map cards > Export all) and pastes here. Step 4 (deck optimising) uses his new card definitions; balance is measured only after that.
- BB6 (PERF2, proposed): images and load. Today: art lives in the GitHub repo (assets/ 34 MB, card art 13 MB, 718 files) and Vercel serves it from its CDN; a deploy re-uploads only changed files, but the assets have no long cache header, so browsers re-check them; index.html is 14.5 MB and re-downloads on every release. Plan: immutable cache headers for the ?v=-hashed assets, split index.html so data and language packs load separately, and load art on demand (eager: the current and last map, the main deck, the raid when the player holds tickets; the rest on deck change or on entering another map's fight).

## 10-31 14:24: the owner's notes
- AA1 (UI8): the bramble's health bar: remove the blue electricity line once the Shield is gone. Shield layers (L1, L2 ...) and Health ease into their new size, not jump: 0.25 s; 0.4 s for 5+ damage; 0.7 s for 10+.
- AA2 (UI8): the fight intro (VS screen, SS 14-A-5 boss): the right side is messy (status pill, HP / Armour line, leader pill, Smart CPU pill, BR box, quote stacked with uneven gaps). Tidy into one aligned column matching the left side.
- AA3 (UI8, regression): a played card lands from where you let go of it; an enemy card fades into existence above its slot and lands (as if from their hand). The code is still there (arena_app.js placeCard dropPoint, renderBoard 'hand' entrance) but the owner no longer sees it: find which change broke it and restore it, with an e2e check.
- AA4 (coordinator): balancing calls are the coordinator's from here (owner: "just do what you think is best. I'll be going one full 0-20 pass anyway"). Daily Post stays 1/2 (lifted once by SKILL2); Candle Moth 1/6 done.
- AA5 (UI8): spawned cards (Trojan Raider from the Trojan Horse bramble, every On Death / On Attacked spawn) bounce out of their spawner (the bramble or the card) and land in their slot.

## 10-31 10:17: the owner's notes
- Z1 (WORLD1, idea): from Map 40 on, a Relic discovery tab turns fossils and remnants into animal cards. Maps 30-40: prehistoric animals still roughly like ours; Maps 30-60 grow into true dinosaurs; fossils follow (fossilised eggs past Map 50). In `docs/design/world-21-plus-ideas-2026-10-30.md`.
- Z2 (UI8): leader summoned: remove the leader preview in the centre (the leader is clearly visible).
- Z3 (idea): new skill Relict, effect to be decided by the owner: decision RELICT-1 (hub 🗳️ 💡 Ideas group).
- Z4 (UI8): the battle's darkness light that follows the mouse goes under the cards, not over them.
- Z5 (ENG15; done 10-31, not yet released): Pounce reaches only the enemies around it (left, centre, right).
- Z6 (owner 10:20; UI8 + ENG15; the Poison half done 10-31 in ENG15, not yet released): Shield badge stays on the card while any Shield is left, its number = Shield left; at 1 the number fades off (the icon alone = 1). Poison skips the Shield and hits Health (today a Poison tick is soaked by Shield / Shell's temporary Health, `damageCardFlat` → `applyDamage` → `spendTempHp`).
- Z7 (owner 10:21): balancing should run on automation (scripts), not agent tokens: SPEED1 also builds one command per balancing step that ends in a short summary.


## 10-31 09:22: the owner's notes
- Y1 (UI7): status numbers sit closer to their icon (like the shield). Poison and Regeneration show no number. Shield stays as it is (it feeds Health, then disappears).
- Y2 (ENG15; done 10-31, re-priced 1.4, on Wrong-Way Salmon; not yet released): Anadromous rework: Tide and +1/+1 in seawater (any salty map); in freshwater (swimming pool counts) spawns a 1/1 Fry with Tide on death; maps without Tide: +0/+1. ENG14-4.
- Y3 (ENG15; done 10-31: Bola strips Flying / Evasive, Net Thrower + new Bolas Spider, Lasso built on no card; not yet released): Bola also removes Flying and Evade benefits; Bola Spider, Net Thrower, Salmon OK; new skill Lasso (once, On Ready; units tied; released when either dies). ENG14-3.
- Y4 (UI7 hook, ENG15 for Lasso; lassoed is in HELD_STATUSES 10-31): a rare, random struggle animation on Lasso, Bola (Pinned), Entangled and similar.
- Y5 (ENG15; investigated 10-31, no bug found: see the ENG15 report): investigate why the CPU can't reach big cards: Lumber gathering skill, gathering too weak, or big cards tuned down.
- Y6: keep CPU saving (ENG14-1).
- Y7 (ENG15; done 10-31, not yet released): mini-bosses start with +2 cards (5 in hand) (ENG14-2).
- Y8 (ECON2): bonus-copy chance by rarity for +1/+2/+3 copies: Common 8/1.5/0.5%, Unique 0.3/0.05/0.01%, Legendary 0.01/0.002/0.0005%, as one formula (now: one +1 copy only, Common 5%).
- Y9 (ECON2): first clears pay Gold Leaves; raids pay a little on clear; later a Gold Leaves daily dungeon.
- Y10 (ECON2): keep upgrades and cards on separate currencies; Pack 1 also costs Gold Leaves.
- Y11 (pipeline): owner's balancing loop: skills, cards, (owner picks map cards, Claude suggests), decks on set cards, (Claude suggests skirmish decks, owner picks), (owner playthrough check), decks on Map 0-20 cards in tournament chunks. Asked how to make it faster (carriers, 2nd-order combos, two-skill cards). Answered in chat 10-31; SPEED1 builds it.

## 10-30 23:25: the owner's notes
| # | Package | Note |
|---|---|---|
| X1 | done | Applied `20261029_admin_user_list.sql` ("apply it"); now in `supabase/migrations/`. |
| X2 | UI6 | The card's hover description goes in and out while animations play. |
| X3 | AUTH1 (proposal) | Keep vercel.app (a .com later maybe). Soften Google's "continue to xjctf…supabase.co". |
| X4 | UI6 | Hover shows the original card's description (base Health, all skills as printed), not the instance's. |
| X5 | CONTENT (later) | Four Horses of the Apocalypse (Maps 50+, K3): a donkey, a seahorse, a real horse, and a horse play like the horseshoe crab. Not built yet. |
| X6 | ENG14 | 8-8 (the final elite) in pitch darkness (Miss 1-2). |
| X7 | MAPFX1 | Dark maps: touching torches or campfires puts them out; crystals go "ting"; water and bushes play sounds; trees sway very slightly. |
| X8 | ENG14 | Does our side's CPU (allies) play leaders? |
| X9 | answered | The diamond on the card's edge is the gem socket (H1, Unique and up). Owner likes it; ideas wanted. |
| X10 | ENG14 | Mirage works only for one side: both sides, and per player in multiplayer. |
| X11 | UI6 | Tokens still disappear at game end and come back (UI4 did not fix it). |
| X12 | later | When everything so far is done: export skills, maps etc. to a Google Sheet (for Codex). |
| X13 | decisions | DECK1 OK except DECK1-1 and DECK1-5: wait for the next card rebalance (Gannet Cliffs: are its cards strong enough?). |
| X14 | TOOLS2 | A robust skill-strength measure: a canon set of skills with settled values; new skills and sub-batches measured against it. |
| X15 | done/hold | RECOST1-5 held; cut War Elephant's Arrow Count if it can be. |
| X16 | BUDGET2 | Attack = 3 Health: the N formula becomes 3A + H. |
| X17 | decisions | The rest of the decisions: defaults. |
| X18 | decisions | BRUP-2: Blossoms from Map 28; be ready to reshuffle. |
| X19 | UI6 | Names: Dailies (shared keys), Dungeons (multi-step), Multiplayer (energy; multiplayer dailies: keys + energy, none yet), then the Tower. |
| X20 | ENG14 | SKL0-2 ok; SKL0-3 waits for the rebalance. ANAD-1: Anadromous = the Tide's benefits as +2 Health off the sea, +1 Attack in the sea. |
| X21 | BAL8 | BAL7-3 yes: retune the road. |
| X22 | UI6 | Hide Whisper's game from the map for now. |
| X23 | UI6 | Venom Gland's field text says "12/17 reptiles": don't show the count. |
| X24 | ENG14 | The CPU never gets to play high-cost cards: it spends Lumber greedily every turn instead of saving (pitching up to 2-3 turns for a big card). |
| X25 | ENG14 | Elite skirmishes start with +1 card in hand. |
| X26 | ENG14 | New skill Bola (23:26): like Arrow, but pins its target: it can't move or attack, but can use skills. |
| X27 | WORLD1 | Map ideas 21-40, 50/60/66/77 (Codex input), saved in `docs/design/world-21-plus-ideas-2026-10-30.md`. |

## 10-30 21:35-21:53: the owner's notes
| # | Package | Note |
|---|---|---|
| W1 | done (coordinator) | "When the Sun's active, Diurnal symbol becomes highlighted, like tide. When it's night, nocturnal symbol gets highlighted." |
| W2 | RAIDFX1 | "Why is the tentacle slash in raid so laggy? the damage should only come out once the tentacle lands on the cards" |
| W3 | RAIDFX1 | "Dont need the handshake symbol to denote allies in multiplayer dungeons/raids" |
| W4 | COOP3 | Duo dungeon starts zoomed far out; can't play cards in the other slots. CPU allies play their cards first, after a random 0.5-3.0 s (0.5-1.5 s on the first turn). |
| W5 | UI5 | Don't show Tide where the map has none. A card drawn while the field has no Tide: its pip reds out and fades; the opposite: it fades in green. |
| W6 | COOP3 | Auto-play in multiplayer dungeons. The floor-cleared screen gets the normal skirmish rewards window. |
| W7 | DUNG1 | Multi-step dungeons (3 to n steps): the fight continues with your hand, field and deck as they were; the enemy resets and plays, 0.5 s apart, what it would have in 3 turns. Some dungeons have "Rest for a night": your bramble heals 10% (min 1) and 1 random graveyard card goes back into your deck. |
| W8 | RAIDBAL1, RAID2 | Balance the raid against 3 decks at about the level the raid unlocks, +2 levels. An octopus background hugging the core fight's battlefield; tentacles waving in the background of the first 3 fights (lo-fi: one tentacle, 3 images flickering slowly). |
| W9 | RAID2 | Raids: the other players' cards a bit bigger; the battlefield the whole screen height. |
| W10 | COOP3 | Multiplayer dungeons: the other players' cards the same size as yours. You may place cards in an ally's row (and they in yours) next to a card of your own; an ally's network doesn't count. |
| W11 | answered | ENG13-2 was already done from the 10:34 answer (Slow on the three cards); the hub showed an old copy. |
| W12 | UI5 | Blind / Purblind: the closing-eyes animation plays once when it starts, then goes; the card is darkened 5-10%; the main symbol is the blindness spectacles. |

## 10-30 10:34: the owner's notes
| # | Package | Note |
|---|---|---|
| V1 | answered | "has the 'random player decks' thing been done?" Yes (UI3, live in 10-30a). |
| V2 | UI4 | "Remove the lightning effect when hitting the shielded bramble." |
| V3 | UI4 | "The tokens still disappear on win/lose, then appear again once the screen comes out." |
| V4 | CS-A..E | Card sizes: recommendations, except CS-2 decorative back; CS-4 chips okay. |
| V5-V6 | TUT2 | SKL0-1 yes; T-1/T-2 cards have no skills (no Swarm, no Flying); the Map 0 cards carried from T1-T2 start at Level 0 with no skills until Level 1; Map 0 introduces them at Level 1. |
| V7 | later | CONTENT4-1, BAL7-3 wait until balancing step 3 is done. |
| V8 | ECON1 | BRUP-1: bramble resource (from winning fights; a tiny bit from bramble damage even on loss) + a bit of normal resource; halve all resource income except first-time rewards; the first two daily dungeons: one gives bramble resource, the other normal resources; grinding them = a Level 0 common unit to Level 10 per week. |
| V9 | TUT2 | ENG13-3: reduce Canopy Cover's price by logic. |
| V10 | TUT2 | ENG13-2: Slow on Ancient Sloth Titan, Old-growth Tortoise, Garden Snail (at Level 1 if it is a T1-T2 card); price ×0.85 (more budget). |

## 10-29 23:01: the owner's notes
| # | Package | Note |
|---|---|---|
| S1 | BRUP-1 (decision) | Bramble upgrades on a different resource, so players aren't torn between brambles and cards. |
| S2 | UI3 | Status/context pills: hide irrelevant ones (e.g. night-blind); the Blind context pill alone is enough. |
| S3 | UI3 | The emblem-drop animation on the conquest map flies to the bottom of the screen instead (bug). |
| S4 | UI3 | Map cards menu: a main map doesn't show its submaps' cards; each submap shows only its own. |
| S5 | UI3 | Very slight card tints: resist poison / heat / cold → that colour; see in the dark → blue-black; diurnal → yellow, nocturnal → dark blue. |
| S6 | UI3 | Map cards gallery: hover shows the card detail (zoom); no "?" / title tooltip. |
| S7 | done | Admin currency tap: +100 then doubles ("in case the currency has 0") = ENG13-1. |
| S8 | UI3 | "Where's the see players button?" (Admin tab > Players; also add it to the map admin bar). |
| S9 | UI3 | Multiplayer dungeons: random decks fill the party when playing alone; the win screen was interrupted by this: show the win screen only; Back returns to the Arena page, Co-op section. |
| S10 | UI3 | Map cards gallery: an "Export all" function (all lists and picks). |

## 10-29 22:23: the owner's notes (after release 10-29b)
| # | Package | Note |
|---|---|---|
| R1 | UI2 | "On PC the game zoomed out too soon (on 7 cards). Make sure on both PC, iPad and mobile, the screen doesn't zoom out in advance ... just zoom out once the cards go off the screen." |
| R2 | UI2 (bug, first) | Opening 4 packs after the last Morel Hollow skirmish crashed on the 2nd opening (screenshot: "Pack 2 of 2", Rivergate Pack stuck); Skip / Open all don't recover. Also: "the going to opening of packs should be a bit more gentle - as the pack goes to the centre of screen, it slowly becomes bigger until the full size one pops in, bouncing a bit." |
| R3 | UI2 | "Ambush - the card should play a kind of shorter-distanced attack animation (Ambush < Attack < Pounce) then the card dies. Its on play effects would've still triggered though. Currently it just looks like it phases out." |
| R4 | BAL8 | "Stealth is a bit too strong. Increase its cost by 33%." |
| R5 | UI2 | "After using the battery, electric symbols come out and join into your energy X/Y." |
| R6 | owner | "I will cut babies from the map list." |
| R7 | UI2 | "Shift+Click shortcut to pitch cards in hand." |
| R8 | UI2 | "The PRO/BPRO skirmishes should have their deck previews enabled by default." |
| R9 | ART2 | "You can generate the remaining cards with my chrome, using nightcafe, chatgpt, and gemini." |

## 10-29 19:14: the owner's notes (after release 10-29a)
| # | Package | Note |
|---|---|---|
| P1 | REVIEW2 | Map cards gallery: "the sections should be in their own sectional areas so its visually clear"; reasons become pills ("Skirmish", "Carried", ...); drop the "kept" pill (the section says it); explain or rename the owner/Claude pill; "use large size cards instead" with the same hover/zoom controls; Maybe above Cut; a tooltip on "Copy my picks"; beside it "X/N new cards, Y/M carried cards desired". |
| P2 | CARDSIZE1 (audit + proposal) | "Currently we have like 10 sizes. Can we reduce to just 3 or 4? ... One huge blown up one for detail, and 'tacit', you can spin it around etc." |
| P3 | answered | "Is it legal to put a kofi or donation link at this juncture? Do i need a blog landing page?" (answered 19:2x; FIN decision KOFI-1). |
| P4 | later | Add-ons: Discord etc. |
| P5 | HUBDEC1 | Decisions tab: separate the meta ones: one tab for game decisions, one for architecture (cloud services, domain, ...), one for finance. |
| P6 | ADMINU1 | "Do we have the admin tab to view the user list?" No; ADMINU1 builds it (O5). |
| P7 | REVIEW2 | "Ambushes should not have drawn links. (They were ambushes!) They should lie in the centre of the road (link) as well." |

## 10-29 00:10: the owner's list notes (from the earlier pass, "removals are 'at least'")
| # | Package | Note |
|---|---|---|
| Q1 | THEME3 | Map 2: remove Oyster Bank, Grey Seal Bull, Fiddler Crab Swarm, Tidepool Trapper Crab. Map 3: remove Oyster Bank, Fulmar Spitter. |
| Q2 | THEME3 | Map 4 (freshwater lake): keep Pond Algae; remove Old Sturgeon (for now), Signal Crayfish, Stone Turtle Warden. |
| Q3 | THEME3 | Map 5: remove Buzzed Chipmunk, Alley Cat (move to Lilypad Reach), Sphagnum Vole; Venomlord Serpent to Map 6. |
| Q4 | THEME3 | Map 6: remove Marsh Wisp, Mire Witch-Heron, Peat-cutter Vole, Lamprey, Lotus Frog, Cottonmouth Matriarch. Lilypad Reach: remove Great Crested Grebe, Shallows Fry. |
| Q5 | THEME3 + art | Map 7: "Fungal Colossus needs retheme - and it's at least an uncommon." Smugglers' Grotto: remove Sulfur Vent Crab, Shallows Fry, Beaver Builder, Duckling. |
| Q6 | THEME3 | Map 13: remove Echo Keeper, Swamp Rabbit. Map 14: remove Hoopoe Herald. Map 15: remove Garden Tiger Moth, Moonshell Snail, Anvil Thrush, Courier Pigeon. Map 16: remove Trickster Fox ("not snow themed enough"). Map 18: remove Static Fennec. Pale Desert: remove Armadillo Guard, Meerkat Sentry, Dune Jackal Scout. Map 20: remove Woodland Brawler, Bear Cub. |
| Q7 | THEME3 | "The Old Bramble: Needs advanced cards, as if it was Map 21." |
| Q8 | later (dungeons) | "Daily dungeons - have their specific unique cards but mostly carried over - up to 30 carried over cards over the different challenges. Ultimately optimising to become the strongest deck combo with that 30 (from the weakest deck combo), then levelling up." |
| Q9 | WORLD1 (design) | "The War maps (Siege and Keep were meant to be much further ahead actually, like 30+), spanning at least 3 maps (from battlefront(s) to the keep) and before that, whispers of war." |
| Q10 | WORLD1 | "20-30 is just advanced versions of what we've faced before. But mostly the jungle/forest/river & pastures themed - in a way, basic+. E.g. Marble golem (an insect again maybe). Malachite golem and the other golem should become insect / elementals." |
| Q11 | WORLD1 | "Dinosaur maps (im not sure when, but also definitely 30+)". |
| Q12 | ENG (proposal) | "Anadromous - ? Suggest something for this skill" (proposal sent 00:1x; becomes ANAD-1 in decisions). |
| Q13 | done | A2: chance of passing written into the decision. |
| Q14 | REVIEW1 (UI, after FLAIR1) + THEME3 (data) | 00:13: "in the game, in the map cards gallery, also show what you would have cut. So an additional section: "Cut cards". The main section should show the main card proposal(s). I can then let you know to reject a cut-card or cut one of the chosen cards. Then you can also propose 'maybe's in a 3rd section. These are cards you think would be good, based on the 700 other cards, but did not choose." THEME3 writes the review data (chosen / cut / maybe per map list, each with a one-line reason); REVIEW1 shows the three sections in the 🃏 Map cards overlay. |

## 10-28 23:35: the owner's notes (with a raid screenshot)
| # | Package | Note |
|---|---|---|
| O1 | UI1 | "The raids decks are extremely elongated." (the deck pile beside the boss and environment cards is far too tall) |
| O2 | UI1 | "In mobile, dragging cards sometimes drags the screen instead. How do we protect against this?" (touch-action / pointer capture on draggable cards) |
| O3 | UI1 | "we don't focus the camera on the middle but instead on the middle of the mass of units." |
| O4 | UI1 | "There are two, match log and match history. Only keep match log." |
| O5 | ADMINU1 | "How do I use the bramble admin portal to view users and their levels? Has anyone played our game yet - that's not me?" Answered 23:4x: 4 accounts (2 are the owner's admins; "z" 10-03 and "Rochelle" 10-13 signed in, no fights); guests are not stored. No admin users view exists: ADMINU1 adds one (admin-only read function = proposed SQL, needs "apply it"). |
| O6 | ART (next art batch) | "Since we have difficulty with ChatGPT and Gemini API keys, you can use my browser to execute. (And nightcafe)" Use the owner's signed-in browser for ChatGPT / Gemini / NightCafe image generation; never sign in, never buy credits. |
| O7 | THEME3 | "split T1-T2 and T3-T5. We only care about T1-T2 since T3-T5 dont have to be thematic and can house any card for teaching purposes. There will be T6 onwards in the future. And then challenge maps C1-CN (custom deck, custom enemy)" |
| O8 | UI1 | "Quests page should not show dailies/weeklies. Quests refer to the errands etc. - just rename the errands as just quests. Dailies/weeklies/monthlies are their own thing" |
| O9 | THEME3 | "In Map 0, you mention "carried" but it's literally the first map. It can only carry cards from T1-T2." |
| C1 | NEWC1 | New card idea: "Cactus card - and fruiting body". |
| C2 | (exists) | "Rafflesia": already a card (rafflesia, Pack 1); THEME3 places it. |
| C3 | later | "Giant Griffin for our Volcano map(s) (maybe in the future)". |
| L1 | THEME3 | "T1-2: Keep only Bee Knight, Earthworm, Pond Trout, Silver Minnow, Duckling, Cottontail, Crossed-Eyes - the weakest." |
| L2 | THEME3 | "Map 0, Carry over Crossed-Eyes and Bee Knight and Cottontail (with their skills unlocked - all should be locked in T1/T2 except flying)" |
| L3 | THEME3 | "Map 0 - choose the remaining. I think there should be 2 bee and 2 ant cards inside. Map 0 can have a slightly bloated list ... (e.g. cap 12, ignoring 3 carried + 7 new maybe)" |
| L4 | PREVIEW | "Map 1: ... actually can I just view it in game ... This is the first step- choosing which cards fit." The 🃏 Map cards button (PACK1) on the branch preview after APPLY1. |
| L5 | THEME3 | "After all these comments, make your own cuts/adds as well, as you wish." |

## 10-28 22:50: progression reference decks (REF5, after PACK1 and TOOLS1)

Owner: "for each Map, we get the 1) confirmed rewards so far 2) use the resources gained for completing the missions (before this map) once x1.5 and purchase ALL the packs we can. 3) form the most optimised deck we can for the this map. Do (2) a few times and we'll come up with quite a unique series of decks. Same for levelling, we will assume a certain levelling frequency - you choose this based on your calculations and inform me ... assume the extra 0.5x in resources are used for levelling only. ... make this an application as well. So the output is maybe 5 reference decks per map. When playing REF combats, the default option 'Reference (Random)' plays one of the random 5 reference decks."

| ID | Item |
|---|---|
| R1 | An economy sim per map: the confirmed rewards of every fight before the map (first clears, skirmish rewards, faction track, level rewards, Trail Mix Trek's free lane at a stated pace), and the resources those fights pay, x1.5. |
| R2 | 1.0x of the resources buys every pack it can (the packs as PACK1 defines them, opened with the game's own draw, seeded); 0.5x goes to levelling (the Forge's costs) on a stated, reported schedule. |
| R3 | Optimise a deck from the resulting collection (TOOLS1's T3 / deckopt) for that map's fights. |
| R4 | Repeat with 5 seeds: 5 reference decks per map, saved as a reference set the tools read (--ref prog). |
| R5 | In the game's REF fights: a "Reference (Random)" default that deals one of the map's 5 decks; the others selectable. Heatmap row(s) for it. |

## 10-28 21:40: the owner's balancing plan (in this order)

Owner: "Thematic 1st, winnowing 2nd, balancing each card 3rd, optimise enemy decks 4th, decide rarity 6th, Decide drops 7th."

| Step | What | Owner's words |
|---|---|---|
| 1 Thematic | For each map, identify the cards unique to it by theme. | "uniquely identifying unique cards for each map" |
| 2 Winnowing | Cut each map's list to 8-11 if too big; 3-5 may be carried from earlier maps. | "cutting it down to that 8-11 if too big. Note 3-5 cards can be from previous maps, no issue." |
| 3 Balance each card | Assumes skills are re-costed well first. | "this will assume the skills are recosted well already. so far this seems hard to do." |
| 4 Enemy decks | Several hard optimised decks per map with different focuses; at most 6 different cards, at most 4 copies each. Each map has a range: high-cost cards, cost generators, normal creatures; maps differ (high average cost, metal ...). "We have to think each map through." | "it's easier to make a bad deck than a good deck" |
| 6 Rarity | Decide each card's rarity. | |
| 7 Drops | Decide drops / rewards. | |

Tools it needs (owner): (T1) a good card-contribution measure; (T2) a quick, fair measure of a skill's impact on a card's contribution (skill re-costing); (T3) a deck optimiser for a list of ~15 cards.

| ID | Package | Item |
|---|---|---|
| T1-T3 | TOOLS1 | Build / upgrade the three tools (balance workbench). |
| S1 | THEME1 | Step 1 proposal per map: unique cards by theme, carried cards, the 8-11 cut (step 2), the cost / generator / creature mix; shown in the hub for the owner; nothing applied. |
| S2 | THEME2 (done 23:06) | Owner 23:06: "If the theme is unique, then it's a new location (like grotto) otherwise, like those in Map 20, they are just extra challenges." Classed: Smugglers' Grotto, Sunken Depths, Glimmer Depths = new location (3 unique); Clovermead, Eye of the Volcano = extra challenges (1). |
| S3 | FLAIR1 (open) | Owner 23:06: "Dragon Lair is our overall 0-20 big boss, so it deserves more unique cards and also a flair that's not the normal boss flair." Cards: done in THEME2 (Volcano Lair 5 unique + 10 carried, 15). Flair: a UI package (its own banner, frame and intro, distinct from the boss flair) still to do. |

## 10-28: release leftovers

| ID | Item |
|---|---|
| N1 | The Fork tooltips and the editor's Fork description in `arena_app.js` still say "left and right" (G2 made it L+C or C+R); fix the texts in all 12 packs. |
| N2 | `ts-status-chips-2026-10-19`: in the arena fight a ☠3 card shows one more status than the test expects. |

## 10-28: follow-ups found by BAL6 (for BAL7)

| ID | Item |
|---|---|
| M1 | Re-balance the contribution outliers (`docs/balance/contribution-2026-10-27.md`: top-20 too strong / too weak against their rarity band), by the formula and the measured contribution. Re-measure the contribution after (Nocturnal was re-priced by ENG12 after BAL6's run). |
| M2 | The in-game Test Lab's Card check (`cardCheckPool`) leaves out every basic-pack card (the Owl Nightwatch among them): add pack cards with cardObtainMap <= upTo. |
| M3 | 378 cards carry a stale `unattainable: true` in `canonical/cards.json`: clear it where the card has a source. |
| M4 | The Pool reference's search does not converge on Maps 13-24 (pools of 175-275): seed it with the Map reference deck and a larger budget, then re-measure its heatmap row. |
| M5 | The live `card_overrides` row for the Owl Nightwatch (Health 4, source 1-3) is an un-folded owner edit; ENG12 re-balanced the Owl, so the file wins (owner 10-26 14:14); clear it with the next live clear (needs the owner at the Supabase prompt). |

## 10-28 09:48: the owner's notes

| ID | Package | Note (owner, trimmed) | What to build |
|---|---|---|---|
| L1 | ENG12 | "Ambush happens immediately when the trigger is valid. Currently, it waits till you play a card." | Ambush fires the moment its trigger becomes valid. |
| L2 | CONTENT4 | "Ice Hollow strangely has no field effect. Any map or submap currently like this? It should be a rare thing for a map not to have a field effect (vanilla ... the rarest, maybe at least one between Map 20 to 40) (like briar maze)" | Audit maps and side maps with no field effect; give each a fitting one; keep "vanilla" rare (one between Maps 20-40). |
| L3 | VIS5 | "The '... joins the fight' and 'Danger' are not... iconic enough." | Make the leader-joins and Danger announcements bold and memorable. |
| L4 | VIS5 | "After laying the trap, the trap context pip fades away. There is also no trap triggered animation. ... the card played should jump and be discombobulated abit, and a damage number flies from it." | The trap pip stays while armed; a trap-triggered animation on the victim (a jolt, a wobble, a damage number). |
| L5 | ENG12 | "Shock is too strong. 1.5x, in my opinion. Unless it only takes 1.5x from electric sources." | Shocked units take 1.5x (was more); re-price. |
| L6 | VIS5 | "Wolfsbane Tundra top right controls are squeezed to all hell. Is there a better way to present those controls" | Re-lay the fight's top-right controls so they never squeeze (overflow menu or wrap). |
| L7 | CONTENT4 | "Limit the number of cards in a map. (At the later game, maybe ~4-5 old cards, ~4-7 new cards?" | Map card pools capped: later maps about 4-5 earlier cards and 4-7 new ones. |
| L8 | HUB8 | "In the stat budget and card check sections, let the card names be clickable, opening card detail ... Color the rarity by its rarity." | Hub budget / card-check names open the card detail (with its edit button); rarity text in its colour. |
| L9 | BAL6 | "Cards like Owl Nightwatch somehow is not included in the testlab testing." | Every playable card in the test pools; list what was missing and why. |
| L10 | ENG12 | SS#1: "Sleep is active, but it still attacked." (an Owl Nightwatch with zZ1 struck twice) | A sleeping unit never swings: find the remaining path (G4 fixed one). |
| L11 | ENG12 | SS#2 (the editor's Nocturnal +4/+0): "how can this be 2.5?" | Nocturnal / Diurnal stat bonuses priced by their real uptime (4-round rule); the Owl Nightwatch re-fitted. |
| L12 | VIS5 | "Even if the cards shown is few, the codex book should still be at 'max height'." | The Codex book keeps its full height with few cards. |

## 10-27 11:22: the owner's notes (one release when all are done)

| ID | Package | Note (owner, trimmed) | What to build |
|---|---|---|---|
| K1 | VIS4 | "Boss skirmish: The white wings should be reduced in size, and maybe closer to the red color. Right now it looks like meat and ribs." | Smaller boss-node wings (VIS3's bone teeth), tinted toward the red glow. |
| K2 | ENG11 | "Coffee N - Double Actions every N turns. Stunned after." | New skill Coffee N: every N rounds the unit acts twice, then is Stunned for a round. Priced by the 4-round rule. |
| K3 | idea | "Four Horses of Apocalypse - (Map 50+ strong series of enemies.)" | Logged for Maps 50+. |
| K4 | VIS4 | "Rampart animation as described not done." | The EN8-8 description: the Rampart unit moves a little toward its own bramble, vibrates with an expanding aura as it blocks, then moves back. Check it plays in a real fight. |
| K5 | BAL6 | "In the Master hub, also show the general 'contribution' of each card with our myriad testing. For example Owl Nightwatch is TOO strong ... maybe test w 30 hp brambles w random effects" | A card-contribution measure (many random fights, 30-Health brambles, random field effects): each card's win-rate added; a hub tab with the outliers. |
| K6 | ENG11 | "Why is the vampire bat blind in the cave map(s)?" | A Nocturnal unit is treated as in daylight where a map has no day/night; caves are dark. Fix: caves (and other dark maps) count as night for Nocturnal / Diurnal. |
| K7 | VIS4 | "The electric zap line effect when the shield is attacked ... doesn't look so nice. Also, if the bar is reduced to 0, it should still animate to 0." | A nicer Shield hit effect; the Shield number / bar animates down to 0. |
| K8 | VIS4 | "Under this section, let me see the Map's cards." (screenshot: the fight panel) | The fight panel lists the map's cards. |
| K9 | VIS4 | "Ibex Rockcaller's avalanche animation of one-by-one is too slow. Speed up the wait between anims by 70%." | The gap between the avalanche's hits 70% shorter. |
| K10 | ENG11 | "Scorching - only in the day. In places without night/day - scorching is perma-on." | Scorching only by day; always on where a map has no day/night. |
| K11 | answer | "Does undercroft have a undercroft specific field effect?" | No: each Undercroft floor takes another map's field rules (UNDERCROFT_THEMES). |
| K12 | COOP2 | Tidelock Vault: "It should be a normal game, but like, raid, it has 2-4 players (not selectable depends on the multi-dungeon type.) ... allies can place in allied spots. (Placing a card shows up as you placing your card in your friend's screens. locking that slot. If there's ever a race condition, smaller index player takes priority)" | Rebuild the group dungeon as a normal board fight like a raid: a fixed 2-4 players per dungeon type, each player's slots on one shared board, placements synced and the slot locked, a race won by the lower player index. |
| K13 | ask | "Trap" (cut off) | Ask the owner. |
| K14 | BAL7 | "Map-unique cards - limit non map-unique cards to max 1 copy (per), 6 cards max total - after rebalancing cards with the myriad test." | In skirmish decks: cards not unique to the map at most 1 copy each and 6 in all; after K5's re-balance. |
| K15 | answer | "what is first blood" | A field rule: the first Quick unit to attack each round (either side) hits +2. |
| K16 | VIS4 | "Tutorial when going over card cap (5/5) then one for higher rarities (3/3)" | A short tip the first time the player hits a card's copy cap (5/5), and again for a rarer card's cap (3/3). |
| K17 | BAL6 | "Regarding the map reference ... make the best deck we can given the deck unlocks and random 5 common cards unlocked every map (from packs)." | A new map reference: per map, the best deck from the cards a player has by then (rewards, unlocks, starter) plus 5 random Commons a map from packs, seeded. |

## 10-26 23:33: last items (owner: fill the decisions; heatmap)

| ID | Package | Item |
|---|---|---|
| H4 | HUB7 | Deck optimizer summary: one heatmap table, the reference decks against each Map 0-24 optimum deck (optimizer runs for Maps 21-24 first). |
| FIN1-a | FIN1 | RES4-3: aqua names for the Tidelock Vault's floors and boss. |
| FIN1-b | FIN1 | VIS3-1: a pale wash on tokens on the board. |
| C7 | later | CONTENT3-5: Hummingbird anti-air counterparts to the Mist-net Otter, Clap-net Trapper and Birdlime Dauber. |
| FIN2-a | FIN2 | Owner 23:46 #1 "Bramble Armor: Fortify instead." Rename the skill (display name, Codex, texts; keep the engine key). |
| FIN2-b | FIN2 | Owner 23:46 #2 "The card edit - doesn't work anymore". Find and fix the admin card editor (saving / applying edits). |
| FIN2-c | FIN2 | Owner 23:46 #3 "Shield should be valued less than health. E.g. maybe 0.8. So tide pool crab is heavily undertuned (though its a beginner card, so it should be weaker)". Shield at 0.8 x Health in the budget; re-fit the cards it moves (Tide Pool Crab stays a weak beginner card). |
| BAL5 | later | FIN2-2: Give Shield N and Bulwark priced from Shield = 0.8 Health (re-fit the cards they move). |
| TS-1 | later | `tests/ts-status-chips-2026-10-19.js`: its browser part throws (undefined .push) on every release back to 10-26a; find and fix (test or game). |
| OVR-clear | waiting | The live clear of the folded rows (approved 10-26 14:14) needs the owner at the Supabase confirm prompt (timed out twice). |

## 10-25 22:36: the owner's playtest notes (fired: "You can begin the large action item series")

Screenshots: the sleeping House Cat (G4), the Fork tooltip (G2), the 3-BPRO-2 board at laptop size (G10), the Grindstone Boar detail (G9). Package = where it is built.

| ID | Package | Note (owner, trimmed) | What to build |
|---|---|---|---|
| G1 | FIX3 | "Noone wants to wait for the dialogue ... if I click again, I should go into the page. Even while the dialogue is talking." | A second click on a map feature (Codex and the rest) opens it at once, dialogue or not. |
| G2 | ENG9 | Fork "Attacks 2 adjacent enemies at once. Only if there is no enemy in front (L/C/R) does it hit the castle ... It cannot attack L/-/R. 'Fork - Attacks strike up to 2 opposing enemies in front of this unit'" | Fork hits two adjacent enemies among L/C/R (L+C or C+R, never L+R); the castle only when none of the three is there. Text as quoted; Pitchfork / Trident checked the same way. |
| G3 | CONTENT3 | "Hollow Oath Keeper doesn't belong in Map 7." | Move it by theme. |
| G4 | ENG9 | House Cat attacked while asleep; Decay didn't raise its Attack (or the Dung Beetle didn't apply it). "Decay is really strong btw - ... upped by ~12% in cost" | Sleeping units never swing; check Decay is applied and counted; Decay +12% cost. |
| G5 | RES3 + CONTENT3 | Spore Cloud seen; "7-5 is so difficult, I love it - except, there's no card awarded before that that's immune to Sleeping"; field pills in the preview have no tooltip; animate a "New!" over a new field effect | Tooltips on every field pill; a fading "New!" over unseen field effects; a Sleep-immune card awarded before 7-5. |
| G6 | RES3 | First-clear reward: filled or greyed before it's won? "Choose one for me" | Claude's choice: not yet won = full colour (the prize); already won = greyed with a ✓. Cards and items alike. |
| G7 | FIX3 | Sign-up worked but the screen didn't return to play | After sign-in / sign-up the game returns to where you were and syncs. |
| G8 | VIS3 | Context pips: the turtle pip a few pixels right and up | Centre every context pip's glyph. |
| G9 | ENG9 | "There's no Funghi type (Phoenix Mushroom) ... 2 stone OR 1 wood: do the 2stone/1lumber otherwise lay them side by side ... Is Flora or Funghi a phylla? For bloom, have more example text" | Add Fungi; answer the taxonomy question (proposal: Fungi its own kingdom beside Flora); alternative costs written "2 Stone / 1 Lumber", joint costs side by side with no gap; Bloom's help lists examples (Wet & Sunny, Kill 1 ...). |
| G10 | RES3 | Not full screen on a MacBook Air the board could be larger | Scale the game up to the window when not full screen. |
| G11 | HUB5 | "For each pack ... show the pack and the various cards that can represent the pack's packaging art" | A Packs section: each pack, its art candidates, to accept or reject. |
| G12 | RES3 | Deck editor: preview cards bigger; the mini-codex under them much bigger | Size up both. |
| G13 | FIX3 | Baby reward: a ladybug in the toast, a duckling on the reward screen | One source for the baby's type and icon. |
| G14 | FIX3 | Train Younglings: the sticky train bar half overlaps the cards | The bar sits over the cards cleanly (own band, no overlap). |
| G15 | RES3 + BAL4 | "all packs should only give 3 cards, (collectors giving 5). Recost them"; x10+ packs view too small | Packs give 3 (Collector's 5), prices re-costed; the x10 opening view larger. |
| G16 | RES3 | Too many cards past the screen: stack same cards; then y-scroll | Pack summary and rewards stack copies, then scroll. |
| G17 | FIX3 | After x10 packs, a card's detail opened far left with its text far right | Fix the detail layout from the pack summary. |
| G18 | RES3 | "Forge tabs should all be invisible until that feature is earned at some map (your choice). Reinforce is visible but locked with '?'" | Each Forge tab appears at its map; Reinforce shows locked "?". |
| G19 | ENG9 | Chained Binturong: 4 damage to unlock with 4 Health; hit for 4 and it stayed chained; no lock icon needed; "Being chained should grant a larger budget - multiplicatively" | Fix the unchain count; drop the lock glyph; Chained prices as a multiplier on the budget. |
| G20 | FIX3 | After Map 10, the submap on Map 0 should give a tooltip on click, not dialogue | Tooltip instead of dialogue. |
| G21 | FIX3 | Overall raid rank missing on the raid reward screen | Show it there. |
| G22 | HUB5 / admin | "Let me admin auto-play PVP (And if you're past Map 25 as well). Are the fights scaled to my BR btw?" | Admin auto-play in PvP (and for players past Map 25); answer the BR question in the report. |
| G23 | ENG9 | Salamander Pyromancer: On Ready should fire at upkeep; once used, remove Fireball | One-shot skills fire at upkeep and leave the card once spent. |
| G24 | ENG9 | "Charge is similar." | Same for Charge. |
| G25 | ENG9 | "Tangleweed is too strong ... maybe it could be 50% to act - in general, means all triggers, active skills like arrow, and attacking" | Tangled: 50% to act (swings, actions, triggers). Re-price. |
| G26 | FIX3 | "there's a few sharp lag periods during the gameplay" | Profile a full fight (with F3); fix the long frames. |
| REF-2 | PREF | Reference-2: the owner's main deck (the Ant Deck, `docs/balance/ref/ref2-owner-main-deck-2026-10-25.json`), all Level 0 at Map 0, +1 level to 5 random cards per map (105 at Map 20) | A reference deck for the evaluation and X-REF; report which BPRO decks are too easy ("I like the BPRO decks. I wonder which are too 'ez'?"). |
| REF-3 | waiting | Reference-3: the second account's main deck, rares and above swapped for House Cats, 1 rare back a map from Map 4 | That account has nothing on the server yet (G7). Built once the owner signs in and saves it, or sends the list. |
| OVR | note | `card_overrides` holds 144 rows on the live database | Fold them into `canonical/cards.json` with the fold tools (CLAUDE.md), then clear (needs "apply it" for the clear). |

## 10-25 17:53: the owner's notes, sorted (nothing started; decisions first)

The owner's 52 notes of 10-25 16:42-17:53 plus his 17:53 message (reference-deck toggle, Fester, Detonate N). His words are in each row (trimmed); decisions he answered are recorded in `docs/decisions.json` with his quote. Status: **Ready** = answered and specified, can be built; **Ask** = waits on the decision named; **Note** = recorded, no work.

### Ready to fire (answered decisions, in build order)

| Order | Package | Items | Touches |
|---|---|---|---|
| 1 | PREF (small, first: lets the owner test PRO now) | P1 | arena_app.js map/fight setup, texts |
| 2 | DOCS1 + HUB5 (parallel with 1: docs and hub only) | D1, D2, H1, H2, H3 | docs/, tools/hub/ |
| 3 | FIX3 | F1-F6 | arena_app.js, texts |
| 4 | RES3 (rewards and results) | R1-R3, R5-R9, B1, B3 | arena_app.js, texts, CSS |
| 5 | ENG9 (rules) | E1-E13 | engine, texts, cards.json, budget |
| 6 | AI3 + VIS3 | A1, A2, V1-V5 | engine AI, skillfx, CSS |
| 7 | CONTENT3 | C1-C6, E14-E18 | cards.json, maps |
| 8 | BAL4 | P2, P3 | budget, tools/opt |

### F. Bugs and small fixes

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| F1 | Ready | #9 "If two skirmishes are linked from one skirmish, winning that skirmish should unlock 2, not 1 ... lines leading from the skirmish i just won - but they are not accessible. 6-3 to 6-6" | A win opens every fight it links to; audit every map for links drawn to fights that never open (6-3 -> 6-6 first). Test over all maps. |
| F2 | Ready | #36 "If you rapidly go between maps while its still loading ... the skirmishes and controls do load, but then cancel out." | A map switch cancels the previous load (a load token); the last map asked for always ends up drawn. |
| F3 | Ready | #5 "As end round anims are done, e.g. as swamp fever applies poison, the screen lags for 0.2s." | Profile the round-end status pass; batch the DOM writes so no frame takes over 50 ms. |
| F4 | Ready | #1 "you still get an xp under a loss. (+1 at least)" | A lost or drawn fight gives at least 1 XP (no XP on a free replay, as now). |
| F5 | Note | #17 "cards played disappear then appear again at the end of the round - no it's just tokens" | Check that only tokens redraw; fix if a token flickers. |
| F6 | Ready | #13 "at the end, 'All packs' should just say 'View all'" | Text change, 12 packs. |

### R. Rewards and results screens

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| R1 | Ready | #6 "I like the fanning out of cards, but ... separate them more, as they are different cards. If they contain some cards with duplicates, they stack slightly." | Cards Won: different cards fan apart with clear gaps; copies of one card stack with a small offset and ×N. |
| R2 | Ready | #7 "the new cards seen can follow the same format as (6) and occupy the same column" | New cards seen use R1's layout, in the same column under Cards Won. |
| R3 | Ready | #8 "Getting a baby/egg should be more triumphant (it's rare) ... at least differently coloured. Kibble: 'For nuturing cards in the nest'. Should we make them egg cards ... I think so" | An egg or baby is a card (like card-form materia) with its own colour and a reveal moment; Kibble's tooltip "For nurturing cards in the Nest". |
| R4 | Ask (after the explanation in chat) | #8 "Explain to me the 3 grades ... I think make them all cards is a good start at standardising." | Explained in chat 10-25; the build follows his answer. |
| R5 | Ready | #12 "Unlocking a new Map should encompass its skirmishes ... Maps should have slightly bigger backgrounds or banner ... every single skirmish and map unlock looked the same." | A new map is one larger banner (its art, name, "N fights"); fight unlocks inside it aren't listed one by one. |
| R6 | Ready | #23 "the emblem ... spirals from the left, then lands on the bottom right of the webpage, like it went into you" | The rank emblem's path: in from the left, spiral, land bottom right (the player). |
| R7 | Ready | PL2-4 "The ribbon should be on the top right." | The rank-reward ribbon sits on the card's top right. |
| R8 | Ready | PL2-3 "Arena ... shows immediately (its rewards only). The other rewards show the moment you exit a fight, regardless of which screen you go to" | Pending rewards and XP play on the first screen after a fight (map, home, after a reload); the Arena shows its own at once. |
| R9 | Ready | #19 "in the profile, shows your level in the 25% part of the bar, and the upcoming levels and their rewards on the right." | Profile level bar: current level at the left quarter, the next levels and their rewards to the right. |

### B. Progression and economy

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| B1 | Ready | #3 "level 5 onwards reward packs, like faction, then pack 1, faction then pack 1, eventually pack 2 ... (singles for lvl 1-5) Starting at level 0, reaching lvl after the tutorials" | The level reward track: Level 0 at the start, Level 1 after the tutorials; Levels 1-5 give single cards; from Level 5 packs alternate faction / Pack 1, later Pack 2. Shown in R9. |
| B2 | Ready (with H3) | #52 "it was so ez to reach level 15. But 15-25 was a drag ... make the exponential part extremely gentle, and instead strengthen the linear part." | Re-fit the XP curve (gentler exponent, larger linear term); show before/after in H3 first. |
| B3 | Ready | PL2-2 / #10 "the group dungeon should be renamed to the theme of THAT group dungeon ... pushed later ahead, to Map 16 maybe"; PL2-1 dungeons hidden unless Admin | The Group Dungeon spot moves to Map 16; each group dungeon carries its own themed name. Dungeons stay admin-only. |
| B4 | Ask OWN-Q3 | #51 battle pass; take back level packs? | A proposal doc first. |

### E. Engine, rules and skills

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| E1 | Ready | #20 "Undead (passive) vs Revive (action) - revive is to revive a random card from your graveyard (as a real card, not a token.) Undead - revives itself on death but as a token." | Split the two: Revive (action) returns a random graveyard card as a real card; Undead (passive) brings itself back once as a token. Re-price both. |
| E2 | Ready | #40 "Poison Barbs - same as Thorns but it deals poison instead. Next elemental poison/bleed and other attack types replaced by status-types dont deal damage anymore and just deal everything in counters, not both." | New Poison Barbs N. Status-type attacks (poison / bleed shots and similar) deal only counters, no damage. Re-price. |
| E3 | Ready | EN8-2 "All 'bolts' count as magic ... Elemental damage type counts as physical ... magic will be its own thing" | Elements are physical (Armor applies); magic (bolts) passes Armor; Magic Armor stops magic only. Rename physical elemental attacks that are called bolts. Re-price Armor / Magic Armor. |
| E4 | Ready | EN8-1 "Counter-attack CAN be redirected however." | A Guardian may step in for a counter-attack; Thorns still can't be redirected. |
| E5 | Ready | EN8-11 "only falls off when it does a damage action like attacking or arrow." | Daunt counters fall off one per damage action, not at round end or on other skills. Re-price. |
| E6 | Ready | EN7-2 "it visible tries to do the meiosis animation of splitting but turns slightly reddish then fails, getting the bonus instead. Bloom can only start 'testing' when the unit is ready." | Bloom with no free slot fails: a split that turns reddish, then +1/+1 on the unit. Bloom checks only once the unit is Ready. |
| E7 | Ready | EN7-3 "Cleave and related DOES spread the status. I think arrow is okay. price = your decision." | Cleave's side hits carry Poison / Bleed; price by the 4-round rule. |
| E8 | Ready | EN7-4 "'quick' creatures can dive as well - temporarily removing their quick." | A Quick unit can Dive; it loses Quick while aloft or under. |
| E9 | Ready | EN8-8 / #33 "Guardian and Rampart only works when the unit is ready." | Guardian and Rampart work only while the unit is Ready. Animations in V4. |
| E10 | Ready | EN8-4 "Fodder, stem, chrysalis should all say ?. Then at maybe 5 maps before 20, you can see the name, but not the effect." | Those skills read "?" before Map 15, then the name with "?" for the effect until Map 20. |
| E11 | Ready | EN8-3 "it MUST say 'Repair Bramble'" | The Wildpath perks' and brambles' text says "Repair Bramble". |
| E12 | Ready | EN6-4 "Seasons should be 6 turns each." | Seasons 6 rounds each (was 3). |
| E13 | Ready | EN6-6 "On ready ... We need a named skill for this" | A named keyword for "On Ready: gain 1 Lumber" (proposal: Forager); used on the Beaver Lumberjack. |
| E14 | Ready | H1 "GEM fusion feature. Cards with Socket N (default 1) (super rare skill) can accept N additional socket(s)." | Socket N skill (very rare) and gem fusion at the Forge (gems combine). |
| E15 | Ready | #21 "a top right hand symbol for 'equip time' ... like a sword and shield moving around each other. Default 1 ... 0, 2, 3 ... Some of them have tamper-proof" | Equip Time N on equipment (default 1): turns a unit needs to equip it; a top-right badge. Tamper-proof: can't be stolen. Destroying: OWN-Q2. |
| E16 | Ready | #22 "Platform: new type of card, for now, identical to structure ... Mother Carrier - for hummingbirds, Heroic ... Hummingbirds fly out from this carrier with full loads, + arrow-master ... boosts arrow damage" | A Platform card type (Structure rules for now); Mother Carrier (Heroic, Hummingbird Platform): launches hummingbirds with full loads; Arrow Master boosts arrow damage. |
| E17 | Ready | #25 "4 legged golem - following animal family ... stuns all units on play (except the one just played by the enemy), high health and reasonable attack because of its high wait, but has high recoil" | A control card: On Play stun all units except the enemy's last-played one; high Health, high Wait, recoil on itself. |
| E18 | Ready | 17:53 "Detonate N - trigger poison N times (lowering the poison count by 1 each time). its animated in a row" | Detonate N: the target's Poison ticks N times at once, each tick removing a counter, animated one after another. |
| E19 | Ask OWN-Q1 | #24 Bound is too strong | Rework after the answer. |
| E20 | Ask OWN-Q4 | 17:53 "Fester - not a good effect." | Rework or remove after the answer. |
| E21 | Ask OWN-Q5 | #11 Pulverise | Held. |
| E22 | Note | #46, #48 name bank: Prismatic, Resonate / Resonators, Lattice, Vessel, Modular, Core, Matrix, Chassis (Scrappers like Platforms); Stotting, Pivot, Leap (can hit Flying), Ram ("high damage + recoil, stampede damage inbuilt") | Names kept for future skills. |

### A. CPU

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| A1 | Ready | #26 "Does the AI consider triggering bloom? ... Play card A, B, C or just pitch and then for each decision - where. Then which is the best decision" | The CPU scores each option per turn (each playable card in each slot, or pitch), Bloom chances included, and takes the best. Measure the win-rate change. |
| A2 | Ready | #33 / EN6-3 "If it knows it needs an avg of 2.0 lumber to play their deck, they need to try to maintain at least 2.0-1.0 = 1.0 lumber ... If the value of a card in their hand is really high, they will prioritise gathering resources ... per turn basis"; "if the deck has low lumber cost cards, they shouldn't be rapidly pitching" | The CPU knows its deck's average cost, keeps a reserve of (average - 1), pitches only to reach it or to afford a high-value card in hand. |

### V. Board visuals

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| V1 | Ready | #4 "Trap N's slot ... small light red gradients falling into the centre from the edges, several of them, in a circle." | The trap slot's idle effect. |
| V2 | Ready | #15 "The copy created by fungal colossus should have a token background." | Bloom copies get the token background. |
| V3 | Ready | #16 "Healthbar on units - ... No need. Shields will just be blue numbers on the card. The shield HP vfx when hit should look more rectangular over the card" | Remove the unit HP bars; Shield shows as a blue number; the shield hit effect is a rectangle over the card. |
| V4 | Ready | #33 "When rampart intercepts, the rampart-er moves abit towards their own rampart, and vibrates with a expanding aura on block, then moving back. Same like guardian - if it dies on that hit, it doesnt come back" | Intercept animations for Rampart and Guardian; a unit that dies blocking dies where it blocked. |
| V5 | Ready | #14 "I only just realised 5-8 is a boss skirmish ... make that more apparent and scary. And also make elites slightly more 'apparent'" | Boss nodes and their fight intro look like bosses (bigger, darker, a skull frame, a sting); elites get a smaller mark. |

### P. PRO, reference decks and balance

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| P1 | Ready, first | #32 "let me fight the reference deck as X-REF where X is the map number"; 17:53 "Can I toggle on a mode to use that map's reference deck as well - to override my deck." | An X-REF fight on each map (the map's reference deck vs the map's PRO decks), and an admin toggle "Play with the map's reference deck" that replaces your deck in any fight. |
| P2 | Ready | #49 "it doesnt assign the best stats and skills together in one card package ... armor is undercosted imo, and maybe it should be squared costing, 5 armor is alot more expensive than 1 armor" | Armor priced as N² (re-fit the cards it changes); the balancing tool tries stat / skill packages together. |
| P3 | Note | 17:53 "the pro decks are strong. Some maps' pros are super easy. Like Map 2" | Check Map 2's PRO run (pool ceiling) with P1; report. |
| P4 | Note | DF-1b tolerance (±5% ideal, ±10% acceptable, ±15% okay, ±20% unacceptable) | Recorded in D2. |
| P5 | Ask EN8-10 | Keep or revert PRO3's 131 road swaps | After the answer. |
| P6 | Ask PRO3-1 | Later cards in side-map PRO pools | After H2. |

### C. Content and maps

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| C1 | Ready | #18 "When encountering swamp, first two skirmishes give something that cures units." | Map 5's first two fights reward a Cure card. |
| C2 | Ready | #18 "beginner otter faction cards gain 1 or 2 additional anti-air cards to deal with Gannet Cliffs." | 1-2 Otter faction cards with anti-air before Map 3. |
| C3 | Ready | #18 "what is used in real life to hunt small birds? ... Glue traps and clap nets, corral trap, mist net, birdlime" | Anti-air tools as cards or skills (Mist Net, Clap Net, Birdlime), Otter side. |
| C4 | Ready | EN8-7 "STORM field effect ... creatures empowered by wind or empowered by electricity. IN a sandstorm, they would also similarly be empowered, but blind." | Storm-empowered cards and a Sandstorm field (empowers them, blinds everyone). |
| C5 | Ready | EN6-9 "maybe the lotus petal map can have eternal rain." | The lotus map gets constant Rain. |
| C6 | Ready | CONTENT2 "more lumber mechanics, more draw card mechanics. Same for the rest." | More Lumber and draw skills and cards (reusing gatherers is fine). |

### H. Master hub

| ID | Status | Note (owner) | What to build |
|---|---|---|---|
| H1 | Ready | #27 / #32 "In the skirmish difficulty in the master hub, colour the strength"; "will flag them out with high difficulty" | The difficulty page colours each fight by its gap to the target and flags the too-hard ones. |
| H2 | Ready | #28 "Have a card table in the master hub (max 100 cards per page, w sort and filter options." | A card table tab: 100 a page, sort and filter by every field (map, rarity, pack, skills, stats, first map). |
| H3 | Ready | #52 "What's the exp curve like? Can I see it in master hub? all the crafting and resource and lvl curves?" | A Curves tab: XP per level, crafting, resource and forge curves, with B2's proposal beside the current one. |

### D. Canonical docs (the owner's 17:53 note)

| ID | Status | What to build |
|---|---|---|
| D1 | Ready | `docs/project-state.md`: the settled mechanics, damage rules, progression principles and invariants, each with its decision id. |
| D2 | Ready | `docs/evaluation-protocol.md`: PRO mission rules, reference decks, difficulty metrics (the road curve and DF-1b's tolerance), the testing procedure. `docs/action-items.md` stays the backlog (this file). |

### X. Outside the game

| ID | Status | Note | What to do |
|---|---|---|---|
| X1 | Waiting on the owner | #30 API keys | The keys are in the owner's keys folder; calls to `generativelanguage.googleapis.com` and `api.openai.com` are refused by the network allowlist (here and on the Mac). The owner adds both hosts to the environment's allowed domains; then one test call. |
| X2 | Queued | PL2-5 art | Fire Ant Raft and Ember Tetra in the next art batch. |

### Still open (answers needed)

OWN-Q1 Bound, OWN-Q2 destroying equipment, OWN-Q3 battle pass, OWN-Q4 Fester, OWN-Q5 Pulverise, EN8-10 (keep or revert the road swaps), PRO3-1 (after H2), BAL3-1 (Rising Tide on 5-A-2 / 10-A-2), R4 (all grades as cards). Money and accounts (S3, A1, A2) stay parked.

## 10-24 21:14: owner playtest notes (from another computer; not started)

Logged only, for the main session to triage and build. Screenshots: `docs/screens/owner-2026-10-24/` (SS#1 `ss1-swap-recommended.png`, SS#2 `ss2-green-bar.png`, SS#3 `ss3-honeyjoe-number.png`, SS#4 `ss4-deck-count-pill.png`).

| ID | Area | Note (owner's words, lightly trimmed) |
|---|---|---|
| P24-1 | Tutorial / faction pick | Otters vs Hummingbirds: both should show 3 Commons at first, then, like the main screen, slowly flip to other cards of that faction at random. |
| P24-2 | Tutorial rewards | Tut2 rewards (3 faction cards): don't write the name under the cards. |
| P24-3 | Results / map | Show the XP reward only when leaving the skirmish for the conquest map. |
| P24-4 | Packs UI | The central band over the booster packs: (a) it isn't clear it's not part of the pack; make it a ribbon hugging the packs; (b) show it only when there is more than 1 pack. |
| P24-5 | Results VFX | The rank appears on the battlefield then fades (like the red S). Instead: the normal emblem fades in quickly on the skirmish, then jumps and spirals into the bottom right, as if the skirmish detail now opens with that emblem and it came from there. |
| P24-6 | Bug: packs | Fresh game: entering Map 1 Thistlewood gave two packs, but after the banner animation the pack animation never showed; it went straight to the swap window. Same going from Map 1's last skirmish to Map 2. |
| P24-7 | AI | From Map 1 on, the CPU must not ignore an incoming lethal attack on its bramble when it can summon a blocker (unless it has something better to do). It could easily have blocked the Nectar Sipper and didn't. |
| P24-8 | Bug: swap window (SS#1) | The two recommended cards bottom right are basic cards; why recommended? And they were just taken out. |
| P24-9 | Bug: Diurnal/Nocturnal in hand | Cards in hand should reflect the current time of day. A Diurnal unit showed +1 though it had just become night; playing it confirmed night. |
| P24-10 | Bramble (half block) | The one that blocks the bramble by half: the owner's other computer will comment. Wait for that. |
| P24-11 | Bug: battlefield (SS#2) | A weird green bar on the Voidfeather Scout's card (over the Attack plate). What is it? |
| P24-12 | Bug: card number (SS#3) | Honeyjoe Brewer doesn't display the proper number (shows 1/4 on the field). |
| P24-13 | Arena | The Daily Dungeon tab is not available until something unlocks it. |
| P24-14 | VFX | Too many visual effects during a game. The owner will describe it concisely later. |
| P24-15 | Engine | Guardians must not intercept Thorns. |
| P24-16 | Engine | Elemental damage is still lowered by Armor. Rule: magic damage ignores Armor; normal damage ignores magic armor. |
| P24-17 | Engine / text | Some brambles "heal themselves" each turn; it read as "Heal 1 random ally 1" (that should be the default meaning). Brambles and structures cannot be healed, only repaired. |
| P24-18 | Bug: dialogue | Entering Gannet Cliffs starts a Wandering Trader dialogue; saying OK, it then says you have to progress further to see it. |
| P24-19 | Bug: packs | Opening 6 accumulated packs (rewards that hadn't auto-opened): the first 3 counted "2 packs left", "1 pack left", then the 3 faction packs restarted at "2 packs left". With 6 different packs there was no summary page of all cards gotten. Also: why didn't they auto-open? |
| P24-20 | Deck editor (SS#4) | The copy-count pill at the card's bottom right covers the Health. Make it and its pill a bit smaller, and move it further into the bottom-right corner. |

## 10-23 20:50: open items after the audit (queued in this order)

An audit of every dated section below sorted built from not built (evidence in git and the CHANGELOG). These are the genuinely open ones, queued after the current list (rewards RW5, map, board visuals, camp/nest/codex, triggers tutorial).

| # | Package | Items |
|---|---|---|
| 6 | BAL2 (balance) | DF-1 Map term 0.2 and first main-line map rule; DF-2 base cards stop at Lv 4 (full Forge cost), own first-clear card 10% on repeats; RW3-2 notice rates; N22-10 Bounty re-measure; T21-2 Pale Desert 18-A-5; Caldera Wyrm's source; T21-4 stale tests |
| 7 | DF3 (map boons) | DF-3 selfish boons from Map 5 with the Environment count; DF-4 retune Maps 7, 11, 14 |
| 8 | EQ2 (engine) | EQ-1 equipment durability (hits, acid/Corrode); N21-5 Dive; N21-7 bonus and temp HP bars; Parasite; N22-12 single-target boss attack and tanky guardian raiders |
| 9 | H1 | Materia socket: Unique and above, one socket, apply and remove costs (editable in the hub) |
| 10 | CONTENT2 | N21-1 beach diegesis + Starfish placed; N21-2 cute Maps 2-5; C21-2 Mirrorhide flavour; Cataphract Destrier → Gilded Roadwarden; thin factions (Gnawed, Tidefolk); 10-16 data fixes (confirm first); unlocks that sit on uncharted maps (Forge 4/5, Lv 9/10, Nest 6/7, Strange Materia, dungeon slot 3) |
| 11 | N22-1 | Maps 21-40 divvy and sources for the 67 cards waiting for one |
| 12 | HUB4 | #71: move the still-relevant .md docs into the master hub |

Later or the owner's: AR3-9 board port, N22-7 mystery enemies, art for 132 cards (NightCafe credits), soundtrack (CC0 files), pixel icons, device-only data sync check.

## 10-23 17:34: building

From the owner's 10-23 17:34 answers and Claude's sweep of the easy defaults at his request (#7, package DC3). Quotes and meaning in `docs/decisions.json`. His other 17:34 notes (wind lines, Boomerang, Bleed, Swarm, deck UI, ...) are briefed separately.

| Decision | Package | Item |
|---|---|---|
| DF-1 | Later package (balance) | The budget's Map term back to 0.2 per map (`perMap` is 0.1 since BF6); a pack card's map is the first main-line map it appears on, never a submap (was: where its pack goes on sale). Change `cardObtainMap`, regenerate `canonical/card-obtain-maps.json`, re-fit the cards. |
| DF-2 | Later package (balance) | Base cards stop at Lv 4 and pay the full Forge cost; a fight's own first-clear card drops 10% a repeat. Count the grind to each tier's gate in the model (his note). |
| DF-3 | Later package (map effects) | Selfish boons: one per map from Map 5 (the 15 proposed), on every fight of the map, on at half the enemy deck sharing the theme; the Environment card shows the count. |
| DF-4 | With DF-3 | Retune Maps 7, 11 and 14 to the road targets in the same pass as DF-3's road retune. |
| RW3-2 | Later package (raids) | Notice rates: SS about once a month, SSS about once every 2-3 months for a full-clearing player (passive: first one after about 6-8 months); check the tickets' 40% cut doesn't stack. |
| TU2-3 | Small editor package | The tutorial brambles' Health in the editor is the value the tutorial fights use (9 and 11 stay until he edits them). |
| H1 | Later package (design + build) | Materia socketing: Unique rarity and above take one materia (gem) socket, never more; applying and removing both cost (placeholder prices, editable in the hub). |
| AR3-9 | Later package (UI) | Port the Group Dungeon to the main animated battle board. |
| A3 | Waiting on A1 | Trailer prompts are ready (`docs/art-style-prompts.md`, "Trailer (A3)"); generating the clips needs his keys, caps and an OK on the spend. |

Still waiting on the owner (9): FLY-1, DF-1b (his own play-through), AR3-6 ("apply it"), EQ-1, C1, G2, S3, A1, A2.

## 10-23 11:11: building

From the owner's 10-23 11:11 answers and Claude's sweep of the easy calls (package DC2). Quotes and meaning in `docs/decisions.json`. Order: FX4, then HUB2; BF11 is the coordinator's.

| Decision | Package | Item |
|---|---|---|
| UI4-3 | FX4 | Swap window: one row, your deck card on the left, up to 3 pack cards on the right; 0.8 s after Swap a "Swap Again" button; the right side moves on to select another card; the deck card swapped out leaves the choice. |
| FX3-1 | FX4 | Scorched Ground hits one unit, drawn as the ground boiling beneath it. The line of fire becomes its own field effect (fx in the master hub; find it a name): every unit takes 1 fire damage, one by one as the line passes. |
| FX3-2 | FX4 | A small gap between consecutive field-effect damage animations so both numbers read; the active field-effect card straightens, shines a little, and tilts back as the effect completes. |
| FX3-3 | FX4 | Lava Tide at 50% of its as-built strength; new equipment Lava Waders (boots that grant Fire Resistance). |
| EN-3 | FX4 | Bulwark's shields get Guardian. |
| EN-5 | FX4 | Backstab also triggers on a target still Waiting, Shocked or Exposed. |
| EB-1 | FX4 | The real deck after T-2 keeps one copy of each weak trainee card for variety; the Sparrow Chick leaves the starting cards (Gannet Cliffs onwards). |
| (note) | FX4 | Tutorial: the "To Map 0" button just says "Exit". |
| UI4-1 | HUB2 (after FX4) | Every upgrade and Forge cost (deck slot prices included; placeholders kept as built) is editable in the master hub. |
| EN-1 | BF11 | Trim the Magnate Duck's skills / numbers until it fits; the Muskrat Lodgekeeper keeps only Bulwark 1 and Tide. |
| EN-2 | BF11 | Bulwark priced 6 a point (was 8); re-fit the Ancient Sloth Titan. |
| EN-4 | BF11 | Thorns under 2 a point (Thorns 1 worth less than +1 Attack); Coffer Mimic Thorns 2; cap 2 becomes 2·(N/3)². |
| EB-3 | Later package (small UI) | The fight panel's deck tiles show the stats at the level the enemy fights at, not the printed ones. |
| BF10-1 | Later package (balance) | Evasive ×1.37 and Shadow ×1.1 in `canonical/skill-costs.json`, then a card re-fit. |
| EQ-1 | Waiting on the owner | How equipment is damaged or removed (design question; recommended: durability with acid / Corrode wear). |

Owner's own: he rebalances Maps 0-2 himself (EB-3).

## 10-23 owner answers: building

From the owner's 10-23 00:10 answers (numbers are his list's). Packages: TU2, RW3, EN, SX, AR3. Details and quotes in `docs/decisions.json`. Live database writes (T3, S1, S2) wait for his "apply it"; S3 and S4 wait for a Chrome session with him.

| # | Decision | Package | Item |
|---|---|---|---|
| 1 | — | TU2 | Tutorial exit: a player who finished T-1/T-2 but is stuck in the tutorial-only map must have a way out; T-2 leads to an exit to Map 0. |
| 2 | — | TU2 | Admin: the tutorial Brambles' Health and rewards must be editable. |
| 15 | TU-1 | TU2 | Label the tutorial fights T-1 to T-5. |
| 74 | N1 | TU2 | The Nest lists only baby/egg cards and level-0 base cards, in two tabs (recruits); faction cards start at level 0. |
| 85 | E10 | TU2 | Prepare a card combining / converting page: its own feature page, not a subtab. Nothing designed yet. |
| 84 | E9 | TU2 | Retire Krooni 👑 for now. |
| 24 | AR-2 | TU2 | Hide both daily dungeons (the Undercroft and Murgle Mayhem) until they are balanced and their special reward is decided; keep the defaults in the notes. |
| 41 | RK1 | TU2 | The Raid Ticket in the Shop becomes the Bonus Raid Ticket (300 Maple Leaves) with a different outline. |
| 5 | GD2-3 | RW3 (built 10-23) | Move a pack card to a skirmish as the exclusive first-clear card on Maps 4, 6, 11, 12, 18, 20, 21. |
| 6 | GD2-4 | RW3 (built 10-23) | Every skirmish pays that season's pack, a faction pack, a skirmish-exclusive card or a card of that season's pack. |
| 19 | RW2-3 | RW3 (built 10-23) | Card drop is about 1% per Energy spent; elites and above +1/2/3/4%; ticketed dungeons keep their higher rates. |
| 53 | DV4 | RW3 (built 10-23) | No map or rarity gate on pack output: packs are completely random, nothing changes their output. |
| 69 | C1 | RW3 (built 10-23) | Evaluate the pack foil chances; they should be rare (C1 itself stays open, "later"). |
| 42 | RK2 | RW3 (built 10-23) | The Bonus Raid Ticket is for sale only when the shop randomly has it, and it sells out after one purchase. |
| 44 | RK4 | RW3 (built 10-23) | SS / SSS raid notices about once a month or two; S notices 0.5-0.7 a week. |
| 68 | E2 | RW3 (built 10-23) | Disenchant values 5/10/25/45/65/100/150/250/400/700/1200/2000+ in rarity order (check the rarity list and the "etc."). |
| 86 | E11 | RW3 (built 10-23) | The Nest Nurse makes eggs hatch faster; no Shiny-chance bonus. |
| 25 | — | RW3 (built 10-23) | Forge: go back to card-based upgrades (the owner changed it to card_name-based; everything else is per card). |
| 23 | AR-1 | RW3 (built 10-23) | Standard PvP and Collection PvP draw from different pools; PvP keeps the foil treatments. |
| 8 | GD2-6 | RW3 (built 10-23) | How a player can own an Easter egg: giveaways, or a supremely low chance in mystery packs. |
| 31 | TR-4 | EN | Remove King from the four non-Kings; only the Magnate Duck is a King (balance it, not 1/1). New skill Liege {...}: active only while the King is on your side, worth 0.3x its braces, default Assault N with N=2. |
| 32 | TR-5 | EN | Price Liege at 0.3x its braces; the other prices stay. |
| 33 | TR-6 | EN | Remove the Enraged condition; Rage keeps its definition; "Rage {...}" = Rage's usual effects plus the braces, costed by logic. |
| 34 | EV-1 | EN | The Terraumbra is the Evomax equipment. |
| 36 | EV-3 | EN | Evolute type is shared only with the card under it; once evolved over, the card below is not referenced. |
| 37 | EV-4 | EN | An evolute with Wait also takes on the base's remaining Wait. |
| 38 | EV-5 | EN | Evolute, Alpha and Omega all cost 3. |
| 39 | EV-6 | EN | Baby-like cards get Fodder (the only non-Evomax cards that do), only at level 1; baby-like cards start at level 0. |
| 12 | FX2-1 | EN | The volcano restarts at very low after each eruption. |
| 90 | D24 | EN | Arena second player: no extra card; +1 Shield on its Bramble only. |
| 92 | FOG1 | EN | Fog applies to both sides: the CPU also cannot target what it cannot reach. |
| 88 | D21 | EN | Backstab triggers on a target with a status that weakens it in combat, or when the attacker has a skill that strengthens it (blind against evade, for example). |
| 7 | GD2-5 | EN | Name the shape "adjacent including diagonals" (Dynamite): suggested "Surrounding". |
| 4 | GD2-1 | EN | Rename Spellshield to Spell Ward. |
| 95 | — | SX (built 10-23) | Damage affected by its target (armor, for one) gets its own sound effect (an armor "ting"); if the source has an sfx, play it and the target-effect sound too. |
| 11 | DN2-4 | SX (built 10-23) | Element colour shift +12 degrees, with poison less blue and a little brighter. |
| 66 | H2 | SX (built 10-23) | Hero XP bar: Battle XP, Materia XP, and a third section that takes either; Battle XP there is 25% less efficient. |
| 26 | AR-3 | AR3 (built 10-23) | The co-op group dungeon: a big pass, launched as one package. Built: the Hollow Warren, 2-4 players (online 2 until AR3-6 is applied), CPU allies, calls AR3-1..AR3-9. |
| 48 | RP3 | RW3 (built 10-23) | Quarry Mole moves to 8-1 (its first-clear card; out of Base and off T-1). |
| 64 | I2 | SX (built 10-23) | Number-aware translation templates: numbered data texts are TX templates, the packs hold one row per template, numbers in the language's own format. |
| 60 | D17 | (owner files) | Music: only 2-3 tracks are usable; better tracks are needed, and they need CC0 files from the owner. |
| 71 | G2 | (a later hub package) | Move the still-relevant .md files into the master hub (the owner dislikes many disparate files); G2's detail now lives in its decision item. |
| 8 | GD2-6 | RW3 (built 10-23) | Easter-egg sources: giveaways; a supremely low chance in mystery packs. |
| 49 | RP4 | Owner later | The two factions should end symmetric; the owner balances the Hummingbirds himself later. |
| 24 | AR-2 | TU2 (note) | Note for the notes file: both daily dungeons are hidden because they need balancing and their special reward is undecided. |

## 10-22 owner notes (09:46, 09:52)

| ID | Batch | Item |
|---|---|---|
| N22-2 | Content (package SK) | Skirmish decks hold 5–7 different cards; 7 is rare (6 cronies and 1 bigger unit, the leader). From Map 2 on, every skirmish has a leader: its highlighted (showcase) card, also summoned from reserve so it comes out often. Players aren't told. Now: 16 skirmishes have 4 cards, 14 have 7, none has a leader. ✅ **Built by SK (10-22):** all 149 skirmishes (main maps and side maps) hold 5–7 different cards (47 five, 94 six, 8 seven); `skirmishLeadersOf` makes the showcase card the leader from Map 2 (134 fights); calls SK-2 and SK-3 in `docs/decisions.json`. Not touched: the Tutorial lessons T-2/T-3, the endless floors. Check: `node tools/skirmish_sizes_2026_10_22.js check`. |
| N22-3 | Content (package SK) | Sergeant Bramblefox: a Heroic map leader paid on Map 0 (0-4), outside the rarity ladder. Lower its rarity and move it to another map, as that map's reward and in its skirmish. ✅ **Built by SK (10-22):** Rare, 3/10, the leader of 13-2 Fox Run (Map 13) and paid there; call SK-1 in `docs/decisions.json`. |
| N22-4 | Rewards (package RW) | First-clear rewards: resources need only the clear. Card rewards need at least B, or S when the card is Rare or above; elites at least SS. Every 20 maps the ranks step up by one (Maps 20–39: A, SS for Rare+; 40+: S, SSS for Rare+), capped at SSS. The same gates apply to random card drops. Replaces the 10-16 rule (none on Maps 0–5, B from 6, A from 21). ✅ **Built by RW (10-22):** `cardRewardRankFor(map, node, cardId)` is per card (a Common and a Rare in one fight show different emblems; a per-card ledger lets a later better win claim the rest); bosses count as elites (call RW-1); `rollCardDrop` only lands a drop that meets the gate. |
| N22-5 | Rewards (package RW) | Skirmishes with no pack or card reward drop a pack card instead: Commons from Map 0, Uncommons from Map 10, Rares (rarely) from Map 30. 50% it is the fight's own card, else another card of the same rarity from that card's pack. The drop rate is 30% lower than today's 10%. Off-rarity: 5% one rank down, 5% one rank up, and a second 5% roll for two up. ✅ **Built by RW (10-22):** 7% a win, rarity by map (calls RW-2, RW-3: other fights keep the old drop, now rank-gated). |
| N22-6 | UI (package RW) | Fights show their small drop chances on one line (`Possible drops: 🥚 2% · 🃏 7%` plus the rank emblem). Ranks are always the hex emblem, never "rank B" (now in docs/workflows/ui.md). ✅ **Built by RW (10-22):** the drop line on the fight panel; the emblem replaces the rank words in the results chip, the loss headline, the Dragon Scale trail and the tooltips (the raid-rank badges, "Raid rank A", and the admin editors still use words). |
| N22-7 | Future | Mystery enemies: art clouded except the centre, name "?", skills discovered slowly over time (the "?" skill hiding is the base). |
| N22-8 | Done | The Quarry Mole is no longer a starting reward (owner: good, its effects were too advanced for the start). |
| N22-9 | Balance (package BF7) | Pass III applied: the half-miss ×1.5 on Attack and Health only, Fragile ×0.7 on both caps, the multiplier-priced skills at 0, On Attack / Add Wait / Twin Strike / Octolash cut to their measured worth, Bounty kept at 3; your 5 live edits of 10-21 folded in; 124 cards re-fitted. ✅ **Built by BF7 (10-22, not pushed yet):** no-fit cards 130 → 108; their cheapest fixes in docs/balance/hand-pass-2026-10-22.md (call BF7-5); calls BF7-1 to BF7-4 in `docs/decisions.json`. |
| N22-10 | Balance (future) | Skill-worth test setups: randomise the test units' Lumber cost and Wait (owner on Bounty: "maybe in your testing, you don't use many lumber costed units"), so Lumber- and Wait-sensitive skills (Bounty, Add Wait, On Ready Gold ...) are measured on the cards that carry them. Not built; re-measure Bounty with it. |
| N22-11 | Rewards (package RW2) | Answers to RW-1..3 and the raid drops (12:13): ranks capped at S, SS only for challenge cards (a few high-rarity non-pack elite rewards); skirmish drops 80/20 on Maps 10–29; one pack-card drop for every fight, scaled by Energy; raid fight drops ~1% survive, >10% kill, ≤25% S+ kill. ✅ **Built by RW2 (10-22, not pushed yet):** cap S; six challenge cards (Heron Hag, Echo Matriarch, Pride Queen, Yeti Chieftain, Triumphvirate, Iron Warden); drops 7% per Energy tier capped at 25%; raid 1 / 12 / 25%. Calls RW2-1 to RW2-4. |
| N22-12 | Rules (package GD) | Owner 14:12: "Future raids, you probably want tanky guardians - the enemy's single targets can actually hit the guardians instead if they were aiming for an adjacent unit (front/back or left/right)." Tanky guardian units in raids: an enemy single-target attack aimed at a unit next to a guardian (front/back or left/right) hits the guardian instead. **Part of it exists:** the 🦺 Guardian skill (`redirectToGuardian` in the engine) already turns a unit's swing onto a Guardian beside its target, but left/right only, in the same row (the front row, or a raid's middle / back row since TS). Missing: front/back (a Guardian in the row in front of or behind the target, same column); the raid boss's own attacks (all AOE today: the smacks and the Tail Sweep, so there is no single-target boss attack to turn yet); tanky guardian cards for the raiders. ✅ **Built by GD (10-22, not pushed yet; owner 18:20: "Guardian now blocks for all adjacent allies in the 4 cardinal directions"):** a Guardian takes the single-target hits aimed at the ally to its left, right, in front of or behind it (same column, the next row toward / away from the enemy; front / behind only on the raid board, where every row fights). Order when several could: left, right, in front, behind. Never itself; area hits aren't redirected. Still open: a single-target boss attack and tanky guardian raider cards. |
| N22-13 | Rules (package FX2) | Owner 14:12, FX-1..3. ✅ **Built by FX2 (10-22, not pushed yet):** damage is exact until the one apply step, rounded once, half up; Landslide 1 in 4 for 3; the volcano's Lava Tide, Eruption, comets and Scorched Ground 1 each; the Tentacles' smack 1, the Tail Sweep 2, the Core's smack 1–2; the classic trench uses the same numbers. Calls FX2-1 to FX2-3. |

## 10-21 owner notes: queued (run as batches after the workflow audit)

| ID | Batch | Item |
|---|---|---|
| N21-1 | Content | Diegesis pass, starting with the beach: it should feel like a beach (about 30% is the art). Add a Starfish. |
| N21-2 | Content + balance | Maps 0–5 enemies start very cute; Map 5 begins slightly more imposing creatures. The Shark is too strong for its current spot: move it later. |
| N21-3 | UI | The view-type button (Album, Compressed, Full art) stays visible whatever the filter toggle shows. |
| N21-4 | UI | Album is the default view. |
| N21-5 | Engine | Diving "exposes" a flier: no 50% miss advantage while diving. Dive itself still needs a definition (BX: eligibility only; options in `docs/ramming-proposal-2026-10-21.md`). |
| N21-6 | UI + engine | Shield bars: each shield rank fills in turn with ease-in-out; the next rank starts when the one below is half full. Smaller ranks fill faster and are slightly more transparent, with uneven transparency up to 12%. Applies to the raid and to monsters with shields. |
| N21-7 | Engine + UI | Bonus HP and temp HP for monsters, each in its own bar colour. Example: Crepuscular gives +1 attack by day and +2 temp HP at night. |
| N21-8 | UI | Skill codex: lay skills out more freely (left and right, not one column), and show which skills counter each skill. |
| T21-1 | UI (owner call) | Phone raid VS screen (390×844): the sticky Start button covers the bottom of the boss art since MX's Shield line. Options: tighten the VS layout, or move the Shield line (tests/nv-2026-10-19.js B2 fails until then). |
| T21-2 | Balance (BF5) | Pale Desert 18-A-5 wins 80% (band 61–77%) since BX made the Stonedrop Vulture an Archer 3. Trench core and guild-skills baselines drifted (43% overwhelmed). |
| T21-3 | Docs | decisions.json's 10-18 rule still places the Pall Wraith in the Eye of the Volcano; RP moved it to 20-5. Confirm RP's move. |
| T21-4 | Tests | tests/card-pass-2026-10-19.js check 1 still pins the v3 budget and the pre-BF6 owner-call list; it now fails on the BF6-flagged cards (B14). Update it to read docs/balance/bf6-bucket-2026-10-21.json once B14 is decided. tests/shield-call.js is stale since Shield Call was retired. |
| N21-10 | Engine (package EV) | Evolute archetype for Evomax: built 10-21 (not pushed yet): Evolute / Alpha / Omega, Stem, Chrysalis, the stack, the CPU, legal-base highlighting, three lines. Owner calls EV-1 to EV-7; cards to make in docs/evolute-design-2026-10-21.md. |
| N21-11 | Engine (package TR) | Titles, transforms and the Crown: built 10-21 (not pushed yet): Gilded, Championed, Veteran, Enraged, Matured; King, Kingly, Tribute, Gold in the fight, the Crown's drop / liege / steal (Usurper) / fade, King Slayer vs Royalty and the crowned unit; HB2-1's two-skill count with 69 cut skills back. Owner calls TR-1 to TR-6. Spec: docs/titles-transforms-2026-10-21.md. Parasite noted, not built. |
| N21-12 | Balance | Structures have no attack (owner 18:52): done 10-21 (package TR, not pushed yet): the 7 structures' Health re-fitted by formula at Attack 0: Webspire Sentinel 19, Elder Willow 39, Riverworks Bastion 29, Vampire Roost 24, Thornwood Palisade 16, Iron Warden 32, War Elephant 28. |
| T21-5 | Tests | After UI3, EV and TR (no test runs, per the owner): card-matrix golden needs a reviewed --update; checks that look for the removed card-detail lines (species, Wait N, the stat row in #cardPop) or an attack plate on 0-Attack cards will fail; hub/effects.html and tools/effects-lab/fixtures.json hold stale copies of the old bramble-tile markup; skill-worth has unmeasured new skills. One triage pass before the next release with tests. |
| N22-1 | Content process (owner 00:51) | Maps 21–40: another divvy pass like DV. **Maps 40+: build one map at a time**: the idea first, work it through, the owner confirms, then make it concrete, then create art. Use the map card-pool editor (package MP, canonical/map-pools.json) for each map's pool. |
| B21-3 | Balance (owner) | Skill costs: human pass I (259 owner edits) and Claude pass II (16 raises capped at their measurement) are applied, and 360 cards re-fitted. **124 cards have no legal line** under these prices; they keep their stats, flagged in docs/balance/human-pass-1-flagged-2026-10-21.json. Next is pass III (lower the skills that push them out) or accept the floors (`tools/refit_pass_2026_10_21.js <ids> apply --floor`). Also: Fragile is −8 as a skill and ×0.75 on N, a double count. Report: docs/balance/human-pass-1-2026-10-22.md. ✅ **10-22 (BF7):** pass III applied and Fragile fixed (N22-9); 108 cards still have no line (docs/balance/hand-pass-2026-10-22.md). |
| B21-1 | Balance (owner) | Pounce is priced 2.4 per step (Pounce 2 = 4.8), about twice the same effect built as a trigger (On Play 1 x 2 damage x 1.27 = 2.5). The owner may change it in the hub's Skill costs tab. |
| B21-2 | Balance (owner, done 10-22 for pass I) | The skill-cost edit flow: the owner edits the hub's Skill costs tab, then Claude pulls them (tools/hub/pull_skill_costs.md, tools/hub/apply_skill_costs.js), re-fits the affected cards by formula (tools/bf6_rederive_2026_10_21.js --only=) and deploys. Then the owner edits cards in the live editor; fold those server overrides into cards.json before the next balance pass. |
| C21-1 | Content (owner) | "Elemental" in the type tree catches 51 cards; plants/Ents, imps, shrine staff, Gale Sprite (wind) and the fire+ice salamanders stayed physical. Should plants get an element? |
| C21-2 | Content | Mirrorhide Mutant's flavour ("Now there are two of it") fits the old Twin, not Mimic. Swordbill Challenger's art: the prompt is in docs/art/new-cards-2026-10-21-briefs.md, not generated yet. |
| N21-9 | Workflow | Workflow audit: CLAUDE.md, docs/workflows/, tests/run.js, tools/merge/, tools/shot.py, docs/code-map.md (done 10-21, not pushed yet). |

## 10-19 morning: open calls (consolidated)

Done overnight and this morning: road curve, theme pass (96 pool cards placed), card pass, level curves, skill-worth measured and applied (owner-set values kept), the 4 SQL files applied, raid hub / respawn / instances / tickets / rewards / battle rating, Units by theme picker. Full test run: green.

| Area | Item | Question |
|---|---|---|
| Workflow | Units by theme (hub) | Pick units per map; then I run the post-balance step from your picks |
| Balance | Post-balance queue | 28 cards over budget v4 under the measured costs (docs/balance/post-balance-queue.json; 10-19 BF: Bone Diviner and the Dragon-Turtle left, Barnacle Fortress joined); refit in post-balance |
| Balance | Map bumps | Maps 8, 13, 20 sit off the linear climb (reference decks). Build decks against neighbours, move a strong reward later, or accept |
| Balance | Forge opens Map 11 | ANSWERED 10-19: keep it; players deck-build to win |
| Balance | Starters | Burrow Rabbit 85%, Crimson Wing Recruit 79% (band 20–48) |
| Balance | Sacrifice imps | Ash/Cinder Imp 94–97%, Puppeteer Imp 99% whatever stats: rethink Sacrifice |
| Balance | 27 cards out of band | Mostly 2+ Lumber (Lumber cut overshoots) |
| Balance | Dragons / Caldera Wyrm | Over budget, untouched |
| Balance | Arrow | Petal Fletcher 87.5% at 1/1: needs the cost change (now applied: re-measure in post-balance) |
| Raid | Raid cards crafted (RC) | 1.5% own-card drop per claim / won fight; faction-card chance 10/15/25%; rarity floors C/U/R |
| Raid | Trophy shards (RC) | 6/9/13 per claim (+4/+2/+1 by standing; half if it survives); recipe table in CHANGELOG; unseen cards can't be crafted |
| Server | raid_shards column | supabase/proposed/20261019_raid_shards.sql (cap +200 a save): apply? |
| Units | Variant names (UT) | 109 thematic names proposed (nameProposal in unit-themes); many Kelp Mangroves start with "Kelp" |
| Units | Proposed animals (UT) | 30 beings with no animal in the art (Ent owl, golems gorilla, Great Gate duck…); MissingNo bird vs cat art |
| Units | species vs animal | 11 cards disagree (Moray "Cnidarian", moles "Rodent", Tardigrade "Insect"): fix species? |
| Units | Tutorial Level 0 | Hummingbird side's tutorial cards also Level 0 (fairness): OK? |
| Easter eggs | Names | ANSWERED 10-22 07:42: names okay (Habanero Drakon, Kegfuse Panda, Nyoogle) |
| Easter eggs | Codex teaser | 8 "???" tiles visible from the start and counted, or hidden until seen? |
| Easter eggs | Condor "+5" | ANSWERED 10-22 07:42: okay, and it must animate turning and manoeuvring to fire the beam. BUILT 10-22 by package CB: centre rears and dips, side banks, edge swings round (Effects Lab, Built 10-21/22) |
| Easter eggs | Rarities | Drakon Rare, Panda Super Rare; Nyoogle tagged cat/mythic |
| Server | Deck sync migration (SY) | supabase/proposed/20261019_deck_sync.sql: looks + deleted_at columns, checks, stale-write guard. Optional: apply? |
| Server | Device-only data (SY) | Per-copy foil/Shiny/skins and Kibble, Food, Beer, Kroon, Laurels still don't sync. Sync next? |
| Server | Currency guard (SY) | guard_currency_write rejects a whole upload when one currency jumps past its limit: a device far ahead never syncs |
| Raid | Admin wins (NV) | An admin 👑 Win in a raid no longer counts (test only). Earlier admin wins pushed ~20,019 to the live Goliath pool: remove those rows? (needs your OK) |
| Raid | VS countdown (NV) | Raid VS screen waits 9 s before auto-start (normal fights 2.8 s): right length? |
| UI | Conquest fight opener (NV) | Separate screen, not redesigned yet |
| UI | Hold timing (MB2) | Touch-and-hold is 0.25 s in fights, 0.45 s elsewhere: same everywhere? |
| Raid | Small instances (RB) | 30-player floor relies on stand-ins (14%/day, my pick) and Core stumps 14 HP. Scale HP by participants instead? (needs last week's count) |
| Raid | Tier thresholds (RB) | Participant 1,000→500, Competent 10,000→2,000, Leading 50,000→12,500 (0.1% reach it; 7,500 gives ~5%) |
| Raid | Instance cap 250 (RB) | Republish the Goliath from the raid editor, or apply supabase/proposed/20261019_raid_cap_250.sql |
| Balance | Forge curve size (BF) | Gains are absolute budget points: small cards grow most (Otter Centurion 3/5 → 11/18 at Lv 10, mean +228%). Alternative: scale by budget use (~+90% at Lv 10 for all) |
| Balance | "Base" in N (BF) | Read as v3 N without the level term. If you meant v3's L1 N, every card's N rises ~2.1 |
| Balance | Nest Lv 0 → 1 (BF) | Most Base cards gain nothing at Lv 1 (gain arrives at Lv 2). Make Lv 1 a minor step? |
| Balance | 16-6 Reaver's Hollow (BF) | 74% vs 52–68% band at the 2× Shield cap: raise the cap or accept |
| Balance | Side maps ahead (BF) | aheadMaps = 1 on every side map; set 2 for Volcano Lair, the Eye? |
| UI | Centre slack (BU) | Keeping the centre column centred costs card size sometimes (75 → 69.5 px at 390) |
| UI | CPU fills centre (BU) | CPU now fills an empty centre first (follows the always-legal centre rule) |
| Raid | Mid/back-row refills (TS) | Units falling in middle/back rows die fully, but Revive / On Death: Spawn / Relic / Crystallise / Meiosis don't refill those slots. Should they? |
| Raid | Back-row attacker hooks (TS) | Mid/back rows now fire On Attack, Crit, Recoil, Reload, Twin Strike, Frenzy (same as normal attacks): small buff |
| Raid | Start-of-round in back rows (TS) | Regeneration, Renewal, On Round Start still front row only |
| UI | Small-card chips (TS) | Small cards show 2 chips then "+N" ("☠3 +2"); shrink to fit 3? "NEW!" tag covers chips for 4.5 s |
| Cards | Base vs faction pack (CX check) | 5 cards tagged Base are also in the Factions pack (tier 11): Shellwright Apprentice, Otter Royal Guard, Otter Flag-Bearer, Otter Lantern-Bearer, Riverbed Diver. Base = skirmish only: drop them from the pack, or untag Base? |
| UI | Codex on phones (CX) | 4×4 cards ~64 px under the global 80% width; full width would give ~80 px |
| UI | Codex controls (CX) | Phones: top-corner « ‹ › »; desktop: side tabs. One layout everywhere? |
| Balance | Trigger weights (DC) | Measured: On Enemy Spawn 0.5→2.26, On Move 0.5→1.7, On Exile 0.25→1.14, On Heal 2→2.73, On Ally Spawn 1→1.38, On Charge 1→1.62, On Sacrifice 0.5→0.29. Apply? |
| Balance | Two-skill costing (DC) | Cost two-skill cards with family multipliers (dot×dot 1.55, control×offense 1.29…; global 1.11)? |
| Balance | Removals (DC) | Exile, Mind Control, Tsunami only bounds (beat a sure kill): cost by hand? |
| Balance | Combo outliers (DC) | Freeze + Rage (+28.9), Evasive/Flying/Supreme + On Ready: Gold: watch any card printing them together |
| Raid | Bramble name (U3) | "Kraken's Reef" (alt: "The Drowned Maw"); placeholder SVG until painted art from docs/art/raid-bramble-art-brief.md |
| Raid | Last turns (U3) | "3/2 turns left", "Last turn!" under the tick in the final 3 turns, plus the existing banner |
| UI | Trench header (U3) | Still "Turn X / Y": make it "Turn X" too? |
| Raid | Raid BR weighting (RJ) | Boss BR counts elders at Epic × (1 + bonus/basic HP) and row copies at printed rarity: reads high vs what they do (a 5/4 Broodmother copy adds 21) |
| Balance | Caldera Wyrm (RJ) | 1.82× its N, no source. Option 1: 6/11 at Lv 6 with its 30 HP moved onto the 20-B-4 bramble; option 2: keep 6/41, list as non-player |
| Balance | Road gaps (BF3) | 43 fights off target with honest levers (docs/balance/road-gaps-2026-10-19.json): 20 too easy (future cheat fields: 21-6, 16-7, 2-B-2..4, 1-5, 1-A-5, 20-A-4, 18-A-7…), 23 too hard (Map 9 at Lv 2 before the Forge; 2-A-2, 2-A-5, 0-B-1, 0-B-2) |
| Balance | Shield overrides (BF3) | 26 fights above the Shield rule; back on the rule would drop on-target 150 → 147. Keep or remove? |
| Balance | Thorns (BF3) | Re-measured 3.23 per point (was 1), low confidence, likely a floor |
| Raid | Tail elder (BF3) | Retune made Orca Warlord the tail's elder (biggest card). Pin the Leviathan Elder per part? |
| Balance | Enemy stat changes (BF3, B10) | Flagged, not changed: endless floor perk (0 now), raid staged decks, raid elders (+1 Attack, HP multiplier, floor 55) |
| Server | Clear folded overrides (BF4) | APPLIED 10-19 20:45: 72 card rows reset to the file, map-nodes m1/mtut cleared; backup in card_overrides_backup_20261019 (RLS on) |
| Balance | Cave Bat Swarm (BF4) | Still over budget with its server skills (Darksight, Nocturnal, Fork): 1/1, or drop Darksight? |
| Balance | Road after fold (BF4) | 146/179 main on target (was 150): 0-2, 3-1, 8-3, 8-4, 20-8, 1-A-1 now too hard; 15-3, 0-3 too easy |
| Design | On Play share (owner 21:36, note only) | Owner may give 5%+ of units On Play effects himself |
| Design | 20 more skill ideas (owner 21:36) | Owner adding more ideas soon |
| Balance | Wait / Lumber values | Wait 3+ cards win −18 pts and Lumber 3+ −26.5 pts under their rarity band while using more of their budget: costs look under-rewarded. Raise perWait / perLumber after the halving pass? |
| UI | Codex types (UX) | Brambles chip opens the Brambles page (they aren't cards); the 5 field cards count as Spells; the 🔍 Inspect view still shows your best level |
| UI | Tutorial BR (UX) | Tutorial panel now shows the real rival deck BR (⚔ 10), which may look high |
| UI | Cobble over windows (UX) | Cobble's lines show over the Forge copies window and centre stage: should he wait? |
| Raid | Back-row attack share (RR) | Back rows hit for half Attack (ROW_SWING_SHARE 0.5, Claude's 10-17 choice, no owner rule). Full Attack (1.0) = "as if at the front", ~doubles back-row raid damage |
| Skills | SK2 calls | Milling still attacks; Fortification builds once on play (no Anchor yet); Pickpocket on the bramble overlaps Swipe; Repair range 1; Foraging alternative (shared Berry pool or +1/+1); Petrified Tree Stone under-costed; Petrified Tree animal proposed owl |
| Cards | EQ calls | Hazard spells shelved with all spells (SPELLS_SHELVED): unshelve? Armory as Weapon Master's structure; Crowbar from the Blacksmith? "Rockfall" vs "Collapse"; Rubble blocks movement too? Hazard/Weapon Master costs unmeasured (4 hazards cost 0 Lumber) |
| UI | Brambles "Yours to own" (UX2) | Counts 43 of 45 (all but raid brambles); split into Starter / Map reward / Drops? |
| Cards | New cards need sources | Petrified Tree, Crowbar, Armory, Frost Slick, Magma Vent, Bog Seep, Miasma, Rockfall (flagged awaitingSource) |
| Skills | SK3 names | Hunter shown as "Cull" (alt Finisher, Merciless); Broodkeeper (alt Nursery, Hatchery, Matriarch); Herald (alt Squire, Vassal, Banner-bearer); Spotter (alt Lookout, Beacon, Pathfinder); armor aura "Shieldwall" (Bulwark taken: rename old one Rampart?); spells Grave Call, Smoke Screen, Magnet |
| Skills | SK3 behaviour changes | Grave-Grin Hyena's Executioner now <25% HP (was <50%); Hunter default target now Weak (A≤2 and H≤4); CPU doesn't value new skills yet |
| Cards | Frames (CF) | Equipment = forged gunmetal normal frame; Devilry/Evomax = normal frame + accent; Terraumbra no longer pink. Equipment look is subtle on phones: stronger? |
| Raid | Tentacle on desktop (TF) | Fixed (reduced motion showed only a flash; slow frames skipped the slam). Column smack on wide desktop comes from the board top, leaning ≤16° toward the bramble |
| Raid | Shard income (MX) | Tickets cap a week at ~16 fights, so Leading gets ~60–80 shards a fall (not 100+). Want 1.5/fight or Leading ×6? Legendary (160) = 2–3 Leading falls |
| Raid | Smack columns (MX) | Column smacks weight columns by unit count; rows now 1 in 3 each. Uniform over occupied columns instead? |
| UI | Key badge at 0 (MX) | Kept showing a greyed "0"; hide it instead? |
| Rules | Pounce open lane | Hit the bramble when nothing faces it? |
| Rules | Detonate | 1-for-1 Poison is weak (measured ~0): ×2 or Detonate N? |
| Rules | Field Breaker | Everything that ticks each round, or weather only? |
| Rules | Frenzy + Freeze | Frozen mid-Frenzy loses the bonus attack: OK? |
| Rules | Quiet Contemplation | Is Expose exempt? Confirm what it leaves alone |
| Rules | Regeneration | Stop Bleed at full Health like other heals? |
| Raids | BR | Boss HP bonus dominates the boss BR (elders now 100→basic HP, BR follows) |
| Raids | Restart | A standing raid's restart pays the "survived" share: keep? |
| Raids | Auto | Unlock for raids completed before 10-19? |
| Raids | Leading participant | Proposed +40% everything + a guaranteed extra raid card |
| Dungeons | Keys | ~3–5 floors a day now; loss resets to floor 1. Keep, drop the reset, or more keys? |
| Economy | Strange Materia | Only 7 exist; Key ring competes with Forge tiers. New source? |
| Units | Variants | Dire / Elder / Ancient multipliers are a first draft (109 proposals in the hub) |
| Units | Thin sub-factions | The Gnawed has no cards; the Tidefolk has 3 |
| Art | NightCafe | Pall Wraith, Sandfish, Pale Oryx, Quicksand Queen, The Last Oasis, Giant Cave Huntsman (prompt in its notes), placed pool cards, GI example cards |
| Text | Translations | Tagalog, Tamil, Japanese, Korean want a native read |
| Server | Trust | Raid rows / tickets / Seeds are client-written; server rewards (supabase/proposed/20261017_*) still pending |
| Test Lab | Costs | The in-game Test Lab still uses the old skill costs: switch to the table? |
| Platform | Steam / Apple | Not yet |

## 10-18 evening: (superseded by the table above)



Answered and built today: everything in the 10-18 daytime and overnight tables below (your 15:05, 15:37, 15:56 and 17:28 answers). Still open:

| Item | Question |
|---|---|
| Frost Vanguard (0-4) | Skirmish pass took Map 0's boss from 70% to 35% for the starter deck. Revert so the first boss stays gentle? |
| 21-3 Cloud Ledge, 24-6 Gilded Guard | Still 100% / 98% wins; each needs a hand-picked attacker card |
| Endless floors | Only +4% stats a floor now. Add shield too, or a gentler step? Murgle King floor 10 is 0% for a Map 6 deck |
| Theme drift | Badger Berserker is in 9 more fights; Map 3 is full of Pelican Divers. Fine? |
| Dragons, Caldera Wyrm | Still over budget N. Fit them? |
| Bramblewood Macaque | 100% win rate; only fix found is 2/10 → 2/4 |
| 11 skills | Cards whose skill can't fit N at any stats; skills need a rethink (list in balance-pass-2026-10-18) |
| Strong reference deck | Rebuild it for the new card stats? |
| Item-granting bosses | Main-map bosses from Map 12 allow a 3rd item and give one kit item on first clear. Other bosses, or only the +1 use? |
| Dungeon Sweep | Sweeps your best floor, no key, pays clear-again Leaves/Dust only (no Long Burrow Gold Leaves). Use keys? Pay Gold Leaves? |
| Premium flag | `isPremiumPlayer()` reads profiles.premium or lifetime_spend_usd > 10; neither column exists yet. Server must set one once payments exist |
| Spire refund | Forfeits and draws refund Energy too, so scouting a new floor is free. OK? |
| Ads | docs/ads-considerations-2026-10-18.md: at all? which spot first? premium gets the ad rewards without watching? |
| Guild rename SQL | supabase/proposed/20261018_guild_rename.sql blocks A + B ("apply it"; B closes a join-as-owner hole), C optional |
| Rename Ticket | 250 price, cap 9, free renames until 2026-10-26? |
| Collection levels | Deck-prompt floor thresholds by Collection level (DECK_PROMPT_FLOORS) |
| Tutorial | Player at 8 HP: playtest |
| Crash kills | Should a Wave crash kill give Momentum? |
| Simulate vs new player | Follow the chosen difficulty? |
| Tentacle smacks | Row/column alternate; or 50/50? |
| Emoji atlas | Cell size OK? |
| Tide | Water heights and Pixel style look |
| Translations | it, pt, ko, id, tl, ta: screens are translated, but card flavour, skill text and long battle-log lines (~1,200) are still English. Run that as its own package? |
| Split sentences | 56 sentences reach the page split by inline tags and stay English until wrapped in TX() (`python3 tools/i18n_ui.py --split`). Do them next? |
| zh-Hant | Converted from zh-Hans with OpenCC, not translated separately. OK? |

## 10-18 daytime: answered

All items answered at 15:05 / 15:37 / 15:56 and built.

## Overnight 10-18: your calls

Built while you slept (two rounds): the Bleed / Poison / Cure / Awash rules, the balance pass (173 cards), three legendaries with creature ranks, the Scale Trail finale, Dragon / Supreme / Ghost looks, honest locks on uncharted maps, dead-code clean-up, Arena and Leylines scenes, boss banter, translations for every game text, the desktop build's offline fonts, icon and Steam stub; round 2: placeholder texts and card names translated, Steam achievements wired, dead drop-zone code removed. Details in the CHANGELOG.

| Item | Question |
|---|---|
| Wave and crashes | The Awash field now crashes (both units take N). Should the Wave skill crash too, or keep pushing / swapping? |
| Long burners (B4) | 77 cards costing 2+ Lumber stay at 22–37% whatever their stats; one Lumber less is the real lever (Voltaic Eel 3→1 went 30%→97.5%). Cut Lumber on some? |
| Great Gate | Over budget; fitting it (0/28) changes fights 23-7 and 24-1. Fit it? |
| The Sixfold | The budget doesn't count Ritual. Add a Ritual discount to the skill-cost table? |
| Dragon-Turtle | Placed in the Map 23 siege boss deck and reward for now. Or hold it for a future forest map (25+)? |
| Leviathan | Only drops from the Goliath raid. Also fight it in the raid (it would become the boss unit)? |
| Supreme | Give the Dragon-Turtle Supreme like the Leviathan? Give the Ashmantle Fiend the Supreme looks? |
| Supreme isn't a boss | Supreme units no longer get the "Boss · Defeated!" banner unless they are a real boss. OK? |
| Scale Trail reward | 8/8 gives the Red Dragon Egg (`SCALE_TRAIL_FINALE_REWARD`). Keep? Should an egg be allowed to lead (it's Legendary)? |
| Long Burrow | Still "Coming soon". Release: set `LONG_BURROW_RELEASED = true` (arena_app.js, just above the Long Burrow's map entry) |
| Uncharted unlocks | Nest 6/7 (Maps 25/30), Forge tiers 4/5 and card Levels 9/10 (Maps 26/31), Flea Market (31), dungeon slot 3 (40) now say "Unlocks beyond the charted maps". Suggested moves: Nest 6→22, Nest 7→24, Forge 4 / Level 9→22, Forge 5 / Level 10→24, Strange Materia→bosses of Maps 21 and 23 |
| Art | 119 cards (incl. the 3 new legendaries and all Map 22–24 bosses) have no art and show their emoji. Generate with your NightCafe credits (~0.75 each)? The new Arena scenes are code-drawn; repaint later? |
| Desktop | Steam App ID (100 USD), Apple Developer (99 USD/year) for Mac signing. 13 achievements are already wired (ids in platform-roadmap 10-18); they fire once Steam is on. Admin Mode never unlocks them. Set names in Steamworks |
| Translations | Every game text and all 647 card names now translate in the 12 languages (my drafts; Tagalog, Tamil, Japanese, Korean want a native read). Named cards: the descriptive part is translated (The Thistle Baron); keep such names in English instead? |


## Platform roadmap (10-17)

Your 21:32 ask (alt emoji, alt effects, security, Electron or Unity, royalty-free music) is answered in [`platform-roadmap-2026-10-17.md`](platform-roadmap-2026-10-17.md). In short:

| Topic | Recommendation |
|---|---|
| Emoji | Bundle Twemoji and Noto in the game (no more jsDelivr); add Fluent Flat (MIT); start a 32×32 pixel icon set behind `iconHTML()` with CC0 stand-ins. Avoid OpenMoji as a base (share-alike) |
| Effects | An "Effects style" setting (Classic / Pixel / Minimal) beside the level, with the Lab's B/C variants wired to it; auto-downgrade on slow frames; no PixiJS yet |
| Security | Four SQL drafts in `supabase/proposed/` (not applied). Found today: new currency rows aren't capped, the market doesn't check ownership or take payment, feedback can be flooded. Next: server-paid rewards and market, then fight replay |
| Desktop/mobile | Electron for Steam (proof of concept in `electron/`: `npm i && npm start`), Capacitor for phones later. Not Tauri (Steam overlay), not Unity (rewrite) |
| Music | Keep the generative music; add a Soundtrack option (per-biome tracks, crossfades, lazy loading). Shortlist of 12 CC0/CC-BY tracks and packs |

**Waiting on you:**
- "Apply it" for drafts a–d.
- The gain budgets in draft a.
- Market: does listing remove a copy?
- 💰 Supabase Pro (25 USD/month) for leaked-password protection.
- Stop serving `docs/`, `tools/` and `hub/` from the site at launch?
- 💰 Apple Developer (99 USD/year) when a Mac build is wanted.
- Pick 6–8 music tracks; optionally buy one pack (24.99 USD).

_Updated 2026-10-16, 07:00. Everything from your notes up to 04:58 today is built. Only the items below are still open; each one waits on you (a word, a pick, money or a live database write). Older "Done" sections follow for reference._

## 1. Still open

**Applied to the live database (10-16, your "Apply it"):** the feedback table, D55 `world_events`, T3 `fight_sessions` (server fight seeds), S1 `admin_list_players`, S2 anti-cheat tier 1 (rating is server-only; one write can add at most 2,000 Gold or Dust, 200 Gems, 50 Metal), and D76 `coop_rooms` (written today: friends-only rooms, join by code). The co-op game itself still has to be built on top of the table.

**Worth knowing about S2:** a single honest write that adds more than 2,000 Dust (say, breaking down a high-level card) would be refused, and the next load would bring back the server's lower number. Say if you want higher caps, or those refunds moved to the server.

**Your calls from the 10-16 afternoon batch:**

| Item | Question |
|---|---|
| Expose | Counters add up with every hit, so after its first hit every later hit on that unit crits (Narwhal Lancer 8 → 14 a swing). Keep, or cap at N? |
| Wind | The engine flipped the wind on a fixed beat; it now rolls each round (Windy 1 in 3 back / face / calm, Gale 1 in 2). Keep the random roll, or text only? |
| Swift, Crab Claws, Restless | No new card for these three, because you'd kept them off cards before. Want one each? |
| Amore | Pairs only your own units (an enemy pair would buff them). OK? |
| Enemy deck preview | Open on Maps 0–5, needs B from Map 6. Should it need A from Map 21 like card rewards? |
| Packs | First-clear packs have no rank gate. Should they? |
| Cataphract's On Ready 6 | Removed from the card file, and stripped as your published edit loads. To clean the stored row too, say "apply it" for `supabase/oneoff/2026-10-16_cataphract.sql` |
| Rename | Cataphract Destrier → "Gilded Roadwarden"? And an optional "come back later" roadside fight (in the changelog notes) |
| Dark Summon ⛧ badge | Removed from Devilry-framed cards with the archetype mark (the text still says it). Keep it off? |

**Your calls from the 10-16 / 10-17 evening batches:**

| Item | Question |
|---|---|
| Stomping Grounds filters | That page has no filter or card list, so the Armoury's card pool got the "keep filters" fix. Which page did you mean? |
| Death fall | The card still tips backwards on its bottom edge, now one smooth ease-in motion. Say if the direction itself should change |
| Voice lines default | "Leaders only", so most new Heroic+ barks stay quiet until set to On |
| Swamp Fever | Placed on Maps 5–6 by me (from the old proposal); you never placed it |
| Slippery | Set to 30% on 17-A-2 instead of 50% |
| Leaders with no home | Gannet Queen and Old Snapjaw as leader rewards for 3-7 / 5-7? The Triumvirate for the Map 20 final boss? |
| Map 19 volcano cycle | Ashen Spurn has the ash biome but not the 4-day/2-night cycle. Add it? |
| Perma-tide name | High Water (pick), Floodplain or Endless Flood |
| First Blood | Make it a Quick-hunter passive "Quickdraw N" instead of a field rule? |
| Chess monsters | Rook Beetle (3/6 Armor 1 Pierce 1) and Bishop Mantis (2/4 Fork + Backstab 1) for Map 12? |
| Reflect | Reworked to bounce shots (the old melee-reflect % is gone; Thorns/Spiteful cover melee) |
| Crab Claws | Hits the castle when nobody is left or right (was: straight ahead) |
| Nest prices | Nests #2–#7 at Maps 5/10/15/20/25/30, built for 150+40 … 4000+900 Maple+Dust (my numbers) |
| Daily dungeon keys | Key taken on start, given back on a win; a loss loses it and restarts the climb at floor 1 |

**Your picks:**

| Item | Where |
|---|---|
| Flora | The Flora sheet in the card plan workbook (12 plant cards for Maps 20+; renamed from Wild Veggies) |
| Card placement | `docs/card-placement-proposal-2026-10-15.md` / `.xlsx` and the Recommended sheet in `docs/skills-by-map-2026-10-15.xlsx`. The new skills, field effects and cards are built but on no maps until you choose |
| Skill N for the new skills | Fill "Your N" on the Skill N sheet for the 10-14 to 10-16 skills (Electricity, Keen Sense, Psychic, Bloodlust, the Bolts, Bulldoze and the rest) |
| Difficulty | Measured again 10-16 (40 games a fight): Maps 1–9 are fine for a mid deck; from Map 10 even the strong deck struggles (10-7 boss 30%, 14-8 boss 7.5%, 16-7 boss 10%; the Map 14 and 16 elites 7–27%). Map 0 got harder with the weaker starter deck. Say the word and I retune Map 0 and Maps 10–16 |

**Fixes to make in the card editor** (your published edits override the files, so these have to be re-saved from the editor):
- The 0-2 deck still lists the removed Bee Knight (classic).
- Earthworm has lost its Regen.
- Silver Minnow, Pond Trout and River Carp need Tide.
- Meadow Frog should be Rainrunner.
- The Wandering Traveller lost its Lumber trigger.

**Art:** Otter Shieldback and Armored Mastiff full-size art. Their good PixelLab versions aren't in the gallery I can see; send them if you have them. Optional: Tidewall Fort's castle art has "HOME BASE" lettering (a redo costs 0.75 NightCafe credits).

**Not checked:** the Noto emoji option loads from a CDN, and I haven't seen it on the live site.

## 2. Ideas kept for later

| Idea | Notes |
|---|---|
| Card backings | ✅ By card type (10-16): Unit, Structure, Castle and Field effect backs in `art/backings/`. Still open: faction backs as images (faction packs still use the CSS placeholders on their unit cards) |
| Evade to non-swimmers | ✅ Built to test (10-16): Admin → 🧪 Rule tests → 🌊 Tide evade, also in the Test Lab and the skirmish editor. Off for players |
| Journeys | Hidden for now (`JOURNEYS_HIDDEN`). While hidden nobody gets the subfaction cards, which only Journeys give |
| Spirits, amalgams, ethereal creatures (owner 10-23 20:44) | Non-combat ways to make cards for Pack 7+ (expensive, needs unique resources): star forges; spirits found like eggs, made corporeal; certain animals combined into amalgams, or turned ethereal by another mechanic. Ties to E10 (the combining/converting page). Design first, not built. |
| The rest | Pool of card and play ideas in `docs/design-notes-2026-10-14-ideas.md`; late game in `docs/design-2026-10-14-late-game.md` |

## Done at 2026-10-16 07:00 (all your notes from 10-14 10:45 to 10-16 04:58)

Each line is in the changelog under the time shown.

| Your note | What's in the game now |
|---|---|
| 08:28 "Planned, not built yet" | **All built** (10-14 23:30): 🔌 Electricity (Voltaic Eel, Voltwing, Static, Arc Bat), 👃 Keen Sense (moles), Hammerhead Shark, Ironback Gorilla (the sledgehammer bruiser, Bludgeon), Stat budget v2 (now "Max(A, B) against N", 10-15 03:15). 💭 Psychic N is defined and built too |
| 20:00 calls | Crab Claws is back and pinches a random side unit, straight ahead if neither (10-15 11:45). Toxin is a real skill (10-16 02:00). Every card has art (Rabid Jackal, Mirrorhide Mutant, Growth Sprout, Bog Leech, Rivergate Tribune included) |
| 21:06, 21:31, 21:33, 21:49 | Ideas note, art rules, castle art in deck previews, Dragon Egg and Scraper of Skies art, Colossal Squid and the baby cards (10-15 02:00) |
| 22:39, 22:40 | Regeneration without the zig-zag and none at full Health; the castle crumbles fully before Victory (10-15 02:45) |
| 22:50 | Faction cards start at Level 1; budget line Max(A, B) (10-15 03:15) |
| 22:59–23:52 | Fight ids, NPC lines, pills, field tooltips, speed, results panel, no Start screen, tutorial flow, packs, swaps, deck editor (10-15 05:30, details above) |
| 08:00 | Master hub dashboard, 🎴 Cards tab, search, 29 new skill effects (10-15 09:00) |
| 08:23, 08:58 | Balancing and map notes; eggs; Nest on Map 4; Energy path Nest 20→30, Forge 30→50, Tavern 50→60 |
| 09:52, 09:54 | Skills shown as "?" until learned, Map 0 mist, Evasive, Hive Mind retired, fish carry Tide (10-15 skill reveal) |
| 10:23, 10:36 | Baby cards and the skills-by-map list; Ice Arrow, Twin Shot, Volley, the Bolts, Chilli, one-off tags, Fork / Trident / Pitchfork alike (10-15 11:45) |
| 12:29 | The big effects sweep: 958 effect moments in the Effects Lab, about 1,300 variants, 22 foil concepts, deaths by cause (10-15 22:30) |
| 18:15 | Card placement proposal, nothing moved (your pick, above) |
| 20:12 (15 items) | Wildpaths text, middle slot, Pounce, Exposed, spawn pill, Sandbox, home buttons, Codex 40 a page, tooltips, Bloodlust, time-givers, ambush losses, game texts in `docs/game-texts.xlsx`, Environment text, pills (10-15 fifth list and 22:30) |
| 21:37 (56 items), 21:48, 21:56, 22:05, 23:19 | Combat animations, battle board, rules (Illuminate, sudden death, Bounty = Worthy), 21 new skills, 6 new field effects, hidden skirmishes and jumpers, Dungeons tab, Long Burrow, Babel Spire, Energy, Beer, 💬 feedback button, Noto emoji, map titles, Effects Lab layout, Snapstick Turtle, Sheep (10-16 02:00) |
| 23:24 | Bulldoze (10-16 02:00) |
| 04:58 | Proposals relinked as .xlsx and .md; Quick hits land with the dash; at most 3 cave fires; ribbon map titles replace the cinematic ones (10-16 05:30) |
| Field art | 27 pixel scenes on the Environment and weather cards (10-16 06:30) |
| 08:57 | Errands tab on the Notices; daily dungeons named like raids, on the World map, with a 🗝️ beside Home and Arena; Worthy → Bounty on every card; Tide evade to test; card backings for units, structures, castles and fields; the live database items applied |
| 06:53 | Feedback rows carry the player's id, name and time; Wild Veggies is now Flora; the Blacksmith hides recipes until you've held their parts; D71 closed; the skill audit (10-16 skill audit) |

**Calls closed:** D27, D39, D74, D75, D78 (your 10-14 09:00 answers), D70 (Murgle placed), D77 (Steam: revisit by December), D71 (okay, 10-16), the Blacksmith question (10-16: recipes stay hidden until you've held their parts). Earlier: D20–D69 and P1/P2, as listed below.

## Done at 05:30 (your 22:59–23:47 notes)

Built (changelog 05:30). Choices to check:
- **Starter deck:** 8 shown cards (your side's 3 + 5 shared) + 9 hidden baby cards (3 Honey Bee, 3 Silver Minnow, 3 Sparrow Chick). It's weaker than the old 17 basics; Map 0 wasn't retuned (still open, section 1).
- **0-2's card** (Chipmunk Cavalry) moved to 0-3, so 0-3 gives Owl Nightwatch and Chipmunk Cavalry.
- **"Both sides" players** get a random faction pack at 0-2.
- **Strictly better** means Cost and Wait no higher, Attack and Health no lower, at least one strictly better, and no fewer skills.
- **The tutorial fights** keep their internal ids `tutorial`/`tutorial2` (shown T-1, T-2 since 2026-10-23, TU2; the three after them keep keys T-2 / T-3 / T-4 and read T-3 / T-4 / T-5).
- **The dialogue panel** moved about 5% left on the map, not 8%, so it doesn't cover the map list.
- **No "Play tutorial" button** turned up after picking a side here. If you still see one, tell me when.
- **The Misty on 1-1** isn't in the live data. It's probably an edit saved only in your browser.

## Done at 02:00 (your 20:31–21:33 notes)

All built (changelog 02:00). Choices to check:
- **Wash removed** from 6 cards (Dolphin Knight, Tide Spirit, Octopus Tactician, Riptide Eel, Coral Current Eel, Goliath Tentacle). They lose that ability.
- **"Periodic High Tides"** is on the High Tide card; the Tide-spout card says it pushes a column back. Say if you meant the other way.
- **Scorched Ground** is the new name of the volcanic ground's damage.
- **0.5× speed** is always available.
- **A pack won in a fight** opens after the results screen.
- **Cobble the golem** speaks at the Forge.
- **Kraken Spawnling** now uses the dark kraken so the Colossal Squid has the top-left one.
- Your 21:06 ideas are kept in `docs/design-notes-2026-10-14-ideas.md`. Card backings are noted as a future task.
- Clovermead's map art doesn't show in local builds (it is the same before these changes).

## Done at 23:30 (your 16:58, 17:03, 17:13 and 17:55 notes)

All built (see the changelog's 23:30 entry). ✅ Toxin is a real skill since 10-16. Still open: Blacksmith equipment isn't gated by "held once" (section 1).

## Done at 20:00 (your 14:50 list)

| Item | What's in the game now |
|---|---|
| Skill N | "Skill N values" sheet in the card plan workbook (fill "Your N"; tools/cardplan/import_skill_n.py brings it in). The card editor shows the card's budget score against N for its map, level and rarity |
| Screen shake | Big arrivals (over 20 Health, up to 200) and big hits (over 15, up to 100) |
| Factions | "Factions & regions" sheet: key skills per faction and region, and three subfactions with one card each (Ashen Covenant, Great Herd, Mycelium Choir). Not in the game |
| New skills | Crab Claws, Sacrifice - {}, Charge N - {}, freeze counters and stun stars, Meiosis, Nullify (kills go to the Removal Zone; the name is one constant), Restless (optional, on no card) |
| Evergreens | Tornado, Avalanche, Tsunami; Dragonic Spire's Dragon Lightning and Wither (the map is listed for later) |
| Eggs | Seven egg cards that hatch on the board into a random card of their kind; you get one when you first set that egg in the Nest |
| Esprit | Counts spawned units too, only those that share a type |
| Fight look | No sun or moon: colour temperature changes through the day; Misty condition; tighter deck pile and rows; icon-only top row on phones; compact skill chips |
| Lumber lesson | Never asks you to pitch the card that needs the Lumber; with no other card it says you'll draw an extra one next turn |
| Pages | Codex pager on top too; admin-only buttons checked; no "claim it on the board" line; costs inside Nest and Forge buttons; deck cards show pictures, rating, total Attack/Health; Forge contrast; swap offer is a sheet on phones; Nest costs show on tap ("Need 3 more Kibble"), Kibble rises per species |
| Cards | Big Bee, Frog, Fly renamed; MissingNo past World 1 and unobtainable; new Rafflesia, Puffball Bombardier, Otter Angler, Honeyjoe Brewer (not placed) |
| Art | 23 NightCafe images (list in the changelog). ✅ Bog Leech and Rivergate Tribune have art since 10-14. Still open: Otter Shieldback and Armored Mastiff (section 1) |
| Your calls | ✅ Closed: Crab Claws now attacks straight ahead when no side unit is there (10-15), and Psychic N is defined (10-14) |
| Effects library | Built at 21:00: Admin → 🔬 Effects library, every skill, trigger and field condition on a live stage with its effects, sounds and damage log |

## Done at 17:30 (continuing)

| Item | What's in the game now |
|---|---|
| Caves | No day or night in Caves & Alcoves, Smugglers' Grotto and The Sunken Depths (they had been left on Night) |
| Dark fights | A lantern pool of light follows your pointer in pitch-black and absolute darkness |
| Difficulty | Re-measured: Maps 1–9 are easy for a mid deck (90–99%); spikes at the Map 10, 14 and 16 bosses (35%, 43%, 8%). Still open (section 1) |
| Art | ✅ Rabid Jackal, Mirrorhide Mutant and Growth Sprout have art since 10-14 |

## Done at 16:15 (your 12:02 list)

| Item | What's in the game now |
|---|---|
| Bloom | Bloom (conditions) +2/+2, e.g. Tide & Night, Wind or Wet. New key so the old heal Bloom keeps working |
| Irradiation sound | Sizzle when stats burn, Geiger clicks when radiation spreads |
| Wave | Pushes the hit unit left or right; on four sea cards |
| River | Perma-tide on Sunken Hollow and Lilypad Reach (there is no map named River yet) |
| Blue Dragon | Supreme Tide |
| Swarm | Brood N hatches 1/1 brood (Wait 1) on three swarm cards |
| Pack | Chains of same-type Pack units: +2/+2 per member; Pack Leader links them all and adds +4/+4; irradiation strips 2 |
| NightCafe | Best free route: Flux 2 Klein 9B Fast with a 16-bit pixel prompt, Prompt Magic off. The pixel LoRAs and pixel templates are PRO-only. Notes in art_staging/PULL.md |

## Done at 14:30 (your 11:07 and 11:25 notes)

| Item | What's in the game now |
|---|---|
| Energy | Starts at 20; Camp to 50 (cheap), Forge to 60. About 14 days to Map 20 at two sessions a day if you buy the Camp steps early (26 days if you never do). Details in the late-game note |
| Tide | Swimmers = Tide, float; Moonpull (Moon Jelly); Tide-spout on Pebble Beach |
| Day and night | By map: outdoor maps cycle; caves, undersea and dark places have none; brighter sun, clear moon |
| Irradiation | Tokens that eat Health, Attack or skill values each round; shown in card details |
| Ghost, Shade, Shadow, Supreme | Built; Supreme is on the five hidden dragons only |
| Twin, Growth Sprout | Built; Twin on Puddle Changeling and the new Mirrorhide Mutant |
| Art | Your images placed; Shallows Fry, Vampire Bat and Wandering Mage added (not on maps yet) |
| Later | Flora, dragons from Map 50, Map 80 own effect, limit breaks every 100 maps, emoji/icon sets: in docs/design-2026-10-14-late-game.md |
| Art redo | Done at 16:15: Owl Fletcher, Owl Nightwatch and Bee Drone (NightCafe Flux 2 Klein, 16-bit pixel prompt, 2.25 credits; about 199 left) |

## Done at 12:45 (your 10:18 list)

| Item | What's in the game now |
|---|---|
| Volcano | Lava Tide, Petrification and Eruption roll each round at the fight's volcano level (Very low → High); the conditions show the band word |
| Map 20+ skills | Speed, Haste, Rabid, Cower, Ghost + Magic damage, Ichor, Irradiated, with tests. Rabid Jackal (2/3) added, no art or map yet |
| Names | docs/name-picker-2026-10-14.xlsx: tick ✓ to choose 15 Base, 15 Otters, 15 Hummingbirds and 6 per biome. Bog Leech already exists (2/5, Bleed 1); Vampire Bat (3 Attack, Leech 3) is proposed |
| Boomerang | Checked against your rules: it throws on its swing, comes back at the start of the next combat for a second hit (fast, before the main order), its owner doesn't swing that round, it never misses flyers, and an empty lane on the way back is a whiff. Tests cover each |
| Resources | Noted: Lumber, Stone and Metal are World 1 (T1–T3); Uranium belongs to World 3 (T7–T9). Irradiated cards don't make Uranium |

## Done at 10:45 (your 09:00 list)

| Item | What's in the game now |
|---|---|
| Leader tutorial | The first time you open the 👑 leader picker, the traveller says only Heroic and above can lead. Your first Heroic card brings the lesson back: "this one can be your leader", and the card itself speaks. If you never saw the first note, its line comes first |
| D39 | Pitchfork and Trident reworked (above) |
| Dialogues | 💬 Dialogues tab in the hub and docs/dialogues-2026-10-14.xlsx: all 63 conversations, who says each line and where it plays. An "Add your own" sheet; any card's name works as a speaker and shows that card's art |
| VFX | Castles crack with random-walk "miners" as they lose Health and crumble cell by cell (a cellular automaton) when destroyed. "Cards of old" finish: aged paper, foxing, creases. New Effects Lab tab, Procedural FX: shatter, Flip riffle shuffle, lantern light, a scrubbable forge timeline, a ripple wave |
| Foils | The eight Lab foils and Cards of old are in the game and drop from packs as rare prints (each about 2–3% of foils); the Forge and the Nest play a level-up burst |
| Effects in play | Frozen units shatter into ice shards; pack hauls ripple when laid out |

## Done at 23:30 (your 20:55, 21:36 and 22:05 lists)

| Item | What's in the game now |
|---|---|
| Tutorial | The tutorials are skirmishes T-1 and T-2 (no "!"; labelled T-0 and T-1 until 2026-10-23); part 1 unlocks "Tutorial Part 2", part 2 "Conquest Map" and has one Claim Rewards button; "This is the enemy Castle" holds the round; the leader's Wait is taught with a pause and a pointer; Initiative waits a turn; all tutorial words shortened |
| Maps | First visit to any map: zoom out, then the skirmishes drop in. Interactibles have no circles. Open-air side maps exit through the main map's icon; caves have a lamp. Critters and your pawn face the way they walk |
| Lessons | Lumber shown as a picture, a "Needs Lumber" tag on drawn cards, a ghost card dragged to the Graveyard; Maps 0–1 swap in Flying, Swimmer and Diurnal cards; later, better cards are offered as swaps. Armoury on Map 0 |
| Screens | Back buttons on every page off the map; iPad laid out like a computer; skirmish card fits, B beside the lock, New skills strip off; admin buttons beside the card and Clear/Unclear map on the toolbar (clearing pays the cards) |
| Codex | Only cards you've seen (admins: "Show unseen"); no Hidden/Discovered pills; 50 a page; 🎁 Get all per section; seasons 🍂🌸❄️☀️ |
| Admin | Profile: Reset all, Reset Codex, Reset to Map N |
| Fights | Deck thickness, castle crumble, Traveller conversation fixes (no repeats, no stuck see-through panel, fading arrow) |
| Art | Portraits for the 7 road folk and the 14 raid bosses (raid panels and VS screen); The Sunken Ferry map. About 17 NightCafe credits, roughly 218 left |
| Balance | ⚖️ Stat budget in the Test Lab: N = 8 + rarity step + level (Level 0: −2) + 0.1 per map number. Report only; no card has been changed |

## Done at 20:00 (your 17:37 list)

| Item | What's in the game now |
|---|---|
| 1 | No more "Both". The side screen has a third button, 🎲 Random (red Otters, blue Hummingbirds, green Random), and hovering any of them writes one line of lore and one of play at the bottom |
| 2 + 4 | **The ambush.** Your first Fight on 3-2 (Gannet Cliffs) is interrupted: a scout of the other side hops in and shoves your pawn aside, an Ambush skirmish bounces onto the map, and the fight starts. Winning it pays a **Faction Growth** card (the next card of your side you don't have, lowest rarity first). 3-2 waits until the ambush is beaten |
| 3 | Faction colours: Otters red, Hummingbirds blue, neutral green (side screen, entrance ribbon, faction packs, the ambush) |
| 6 | Battle ratings are live: worked out from the actual deck, each card's rarity weight and the level it fights at (road level or the editor's), plus leaders, scaled to 20 cards. They don't yet count map conditions or your Wildpath bonuses |
| D69 | Closed (okay) |

## Done at 18:00 (your 16:09 note)

| Item | What's in the game now |
|---|---|
| Wildpaths | Hidden until Map 21 is reached (Map 20's last fight won); only maps 21+ give points |
| UI audit | Phone fight layout, art on off-map boards, one card count, tab bar clearance, Tavern note spot, contrast fixes, Forge tabs, twin daily notices, "Test Lab" |

**UI audit, fixed at 19:00:** badges over stats on small cards, the phone fullscreen button, phone toasts, the Shop's duplicate back button and title, the Autobattler's Arena button. **Left as is:** Codex sort on phones lives under Filters (by design); the Shop's "?" marks are undiscovered subfactions (intended mystery).

## Done at 17:15 (your 15:58 list)

| Item | What's in the game now |
|---|---|
| Zeitgebers | In a fight that's day by default, the first Diurnal, Nocturnal or Crepuscular unit played starts the day/night cycle from that round (Day first). Maps with a phase set by the designer keep it. The first Tide unit already starts the tide |
| D80 | A "Next round" strip by the field: nightfall or dawn, the tide's turn, the wind (at your back or in your face) and eruptions |

## Done at 16:30 (your 14:50 list)

| Item | What's in the game now |
|---|---|
| 1 | The side pick flows into the fight: cards arc into your deck, the screen zooms, the battlefield fades in |
| 2 | Part 1's highlighted card glows only from the "drag a card" step |
| 3 | The tutorial's ghost card is the real card's size (it was copying the lifted, scaled-up card) |
| 4 | "Tutorial Complete!" and a single Claim Rewards button. Admin: the rewards are in Admin → 🎓 Tutorial editor ("Part 1 reward" and the part 2 lists) |
| 5 | Map 0 shows only the tutorials until part 2 is won (admins too, unless the layout editor is open), zoomed 25%, with a gold ring pointer; winning part 2 zooms out to the whole map |
| 7 | [Design pushback](design-pushback-2026-10-13.md) |

**Pushback calls:** D79 no, D80 built (the forecast), D81 not now, D82 vetoed.

## Done at 15:30 (your 14:21 list)

| Item | What's in the game now |
|---|---|
| First sign-in | The name field is the centre of the entrance ("What should we call you?"), and a first account sign-in without a chosen name opens a name prompt |
| D67 / D73 | Darkness 1 in 4 (night, Caves & Alcoves), Pitchblack 1 in 2 (Smugglers' Grotto), Absolute darkness 100% (for the Abyssal Plains). Darksight sees through all of it; Nocturnal sees at night; a Lantern lights its side |
| D66 | Frigid: level = units chilled a side, always +1 Wait, cold-weak units also take ice damage. Scorching: level L hits L+1 units a side for L fire damage, double on heat-weak units |
| D72 | New **Molting N** (+1/+2 every N rounds) on three crabs. My reading: Shedding stays for snakes and lizards (+1/+1 and the old skin's statuses fall away) |
| Extra | Dark fights get a vignette over the board, thicker with each level |

**Closed:** D65/D66, D67, D68, D72, D73. D71 is yours (mark the generic cards' Source in the editor).

## Done at 13:15 (continuing)

| Item | What's in the game now |
|---|---|
| Wildpaths | All 21 marks apply in Conquest fights, to your side only |
| Road | Map 20 (and every 20th) ends on a world boss. From Map 50: every 10th map a harder boss with a normal boss before it |
| D54 | Field-kit items come from quests: A notices and above, and finished weekly tiers |

## Done at 12:30 (your 11:40 list)

| Item | What's in the game now |
|---|---|
| D32 Wildpaths | Points cost 5 and 10 for the first rings, then 15, 20 and 25 (the capstone) for the advanced ones. Learn from the detail panel; ranks show on the tree. The bonuses are still a preview |
| Standard PvP | Arena → **Format: Collection / Standard**. Standard has its own deck (🃏 builder over every card), every card at Level 1, no foils, shinies or Materia. It covers Quick Battle, Pass & Play, Gauntlet and friend invites (the invite and banner say Standard). Collection is the normal format |
| Armoury | Moved to Map 1. Every Map 0 win now gives a card, and before the Armoury opens a window on the map offers to swap a deck card out for it |
| Road enders | Map 0 ends on a normal fight, Maps 1–4 on an Elite, every 5th map on a boss, the rest on a miniboss. Card rewards need rank B from Map 5, A from Map 15, S from Map 30 (a 🔒 pill shows the rank) |
| D40 Tavern | 🍺 The Tavern opens on Map 14 and now holds the max-Energy upgrades |
| D45 | Admin Mode → Forge → **✏️ Edit tier prices** (Gold, Dust, Strange Materia, map) publishes to everyone |
| D53 | Every fight's conditions are listed in the skirmish panel (terrain, eruptions, wind, gale, darkness, night, twilight, high tide, frost and its parts, boss surge). In a fight each row shows **?** until it first happens, then **New!** for that fight, then plain text |
| D54 | The daily field-kit refill is gone (the traveller packs one starter fill; more will come from dailies and weeklies). Your first win on Map 2 gives a 🔋 Energy capsule (+20 Energy, used from the Energy panel); it's also a reward token in ✏️ Edit rewards |
| D55 | The 3-minute check now also reads world events and GM messages, and Admin has a 📣 World call-out composer. The `world_events` table is written up in `supabase/migrations/20261013_world_events.sql` and is **not applied**: it waits for "apply it" |
| Archetypes | Swarm and Tide are keyword families, not archetypes: they lost the corner mark. Archetypes are Devilry, Ecclesia, Evolution, Scrappers, Exiled Ones, Forgotten Ones, Ancient Ones, Outer Ones and Void |
| Admin at launch | A `LAUNCH_BUILD` switch hides every admin surface on the live site. Server-side, admin writes are already refused by the `is_app_admin()` row policies, so a packet forwarder can't run them |
| Docs | [Economy and monetization](economy-monetization-2026-10-13.md), [co-op dungeon](coop-dungeon-design-2026-10-13.md), [Steam launch plan](steam-launch-plan-2026-10-13.md) |

**Closed:** D34, D41, D42, D43, D44, D47, D49 (replaced by the co-op dungeon doc), D50, D56, D57, D62, D63, D64.

## Done at 11:30 (your 10:57 list)

| # | What I did |
|---|---|
| 1 | Test Lab → 📊 **Card check**: measures only the cards a player meets up to a map you pick (that map's and earlier rewards, Base cards, your faction's cards), at Level 1, against their rarity band. |
| 1–3 | **Faction Reward** 🎁 and **Faction Growth** 🌱 placeholders in ✏️ Edit rewards. Reward: a random card from your faction pool (5 copies of each Common, 4 Uncommon, 3 Rare, 2 above, min 1), with odds by faction tier (10/20/30/40 collected: at 20 it's 50% Common / 30% Uncommon / 20% Rare). Growth: 1 of each faction card, lowest rarity first. Elites and bosses give 1 Faction Reward + 1 base card unless the fight has placeholders. |
| 4 | Hummingbirds as fencers: Crimson Wing Recruit and Duelist Cadet got Quick, Cobalt Talon Skirmisher Pierce 1, Ruby-throat Duelist Pierce 1 + Evasive. None use Poison. |
| 5 | Danger warnings v2: a card warns until you've **beaten** it (won a fight it was in). The ladder: 2 at Uncommon, 3 at Rare, 4 at Very Rare, 5 at Super Rare… A fight can name its own ⚠️ Danger cards (✏️ Edit rewards); those always warn until beaten. |
| 6 | **Shedding N**: every N rounds +1/+1 and its harmful counters come off (Grass Viper, Adder Ambusher). |
| 7 | **Twilight** in the cycle (D, N, D, N, T) on twilight maps or with a **Crepuscular** card in a deck; Diurnal and Nocturnal both active in Twilight. |
| 8 | Frost → **Frigid**, Heatwave → **Scorching**. Eclipse / Syzygy planned for Map 35+ (roadmap note). |
| 9, 11, 12 | Floodplains, Abyssal Plains (Map 29) and the Map 20–60 road: world-roadmap-2026-10-13. |
| 10 | Blindness only in complete darkness (caves today) unless Darksight or a Lantern; new **Sun-shy** and **Night-blind**. Night alone dims no one now. |
| 13 | The tide waits for the first Tide card. |
| 18 | Sweep is **Cleave** ("hits the unit in front, and the enemy units on its left and right each take N bonus damage"). |
| 19 | **Pitchfork** hits the 4 nearest enemy units, none more than 2 columns away (no longer pierces). |
| 14–17, 20, 21 | B6, D23, D24, D26, D32 closed; the Flea Market moved to Map 31. |

New calls for you:

| ID | What | (a) Pushback | (b) Recommendation |
|---|---|---|---|
| **D70** | **Endless dungeons: Murgle Mayhem (6-MM) is built** on my proposal (opens after Map 6, 50 floors, +4% a floor, a mini-boss every 10th, every floor a checkpoint) | ✅ Closed: Murgle is on the World map and in the Dungeons tab, with the Long Burrow (Map 22) and the Babel Spire after it (10-16) | |

## Done overnight (your 00:17 list)

| # | What I did |
|---|---|
| 1 | Strength analysis measures every card at Level 1; Base, starter and quest cards (Level 0 at the start) are measured at Level 1 and flagged ("first level is a major +10% step"). Base cards now start at Level 0 in the game too. |
| 2 | Otters and Hummingbirds are out of every pack. Elite and boss first clears give 1 faction-track card + 1 base-track card (Commons → Uncommons → Rares → duplicates; Very/Super Rare from Map 10). Map 20's boss gives your faction's Epic + Heroic; two Heroics made (Rivergate Tribune, Sunspire Sky-Sovereign). |
| 3 | Journeys: five subfaction quests across Maps 15–20 (three end there, two go past). Each step is a real fight and pays 2 cards. On the Notices board; the next fight shows its step. |
| 4 | Phyla filter shows each phylum's emblem. |
| 5 | Arrow / Fire Arrow shoot the nearest enemy (random on ties); "Never misses Flying units" on Arrow, Fire Arrow and Boomerang. |
| 6 | Deep Cave Troll → Cave Bear (new art). |
| 7 | Esprit is a passive. |
| 8 | New evergreen: Landslide N (when it falls: N to the enemy facing it and both its neighbours; Flying is above it). |
| 9 | Codex: one list; unowned greyed, locked 🔒. |
| 10 | Saving a card keeps your scroll position. |
| 11 | Spells shelved everywhere (`SPELLS_SHELVED`). |
| 12–13 | Windy rounds (1 in 2) with Tailwind and Headwind; night dims non-Nocturnal units (1 in 4 misses) unless they have Darksight or a Lantern; Dry. Design note and who-gets-what list: weather-and-time-2026-10-13.md. |
| 15 | Max Energy 50, 1 per 5 minutes. |
| 16 | Auto (Map 20 + rank S), Sweep (Map 30 + an Auto win at S), Auto-Sweep (Map 50), Idle-Sweep (Map 70). |
| 17 | Glass Dunes themed: Dry, Swift and Thorns; new Thorny Devil, Fennec Fox, Meerkat Sentry. |
| 18 | Lone Wolf X/Y and Sociable X/Y (Lone Grey Wolf, Meerkat Sentry). |
| 19 | Coffee N (Buzzed Chipmunk). Your workbook was byte-for-byte the one I exported, so it had no Codex changes in it: send the Codex version and I'll pick up the new skills. |
| 20 | Every NightCafe picture re-pixelated on a 64-pixel grid (chunkier); Mirror Moth, Elder Willow, Conch Herald, Tidewall Fort redrawn; art for the 9 new cards. Daily credits: a check-in is set for 08:20 your time. |

## Done at 23:55 (your 23:12 list, all ten)

| ID | What I did |
|---|---|
| 23-1…10 | Lv 0 row in stats by level · source editable in the card editor, maps in First–Fourth seasons · Nature's Force N · every card hidden by default · Heal + Self/Ally/Opponent/Any, distance and target count on every targeted action · 🐜/🐝 swarm mark · no "1" after icons · extended art crops far less, no hard bottom edge · editing no longer revokes your copy · Esprit/Rally on the strip |
| ART-T | Optional, still open: Tidewall Fort's castle art has "HOME BASE" lettering in it; regenerate on request (0.75 credits). |

## Done tonight (21:35–22:50)

| ID | What I did |
|---|---|
| ART | **Every card has art.** PixelLab is at its monthly limit, so I used your NightCafe credits (0.75 each, about 145 images, ~110 credits; 284 left). Each image is shrunk to the game's 128×128 pixel style with its background kept. Owl Sentinel, Ant Hill and Ant Warrior were redone as real animals; four upright ones (Bramblefox, Shieldbearer, Thistle Baron, Parish Sergeant) were redone on all fours. |
| RAID | **Six Goliath cephalopods** (Inkcloud Squid, Abyss Lantern Squid, Glass Octopus, Vampire Squid, Goliath Tentacle, Goliath Broodmother) fill the Goliath's parts, and drop only from the raid: one card when it falls, a second for the top 10%. |
| D20 | Darkness from your own losses now stops at 10. |
| D38 | Closed: whether a card can be earned now comes from its source, not a flag. |
| D48 | Spare castles: a map boss beaten again at rank S gives a spare of that map's castle; drop castles (below) give spares too. |
| D51 | Skull Vulture drops on Map 8's Root Snare. |
| P1/P2 | Closed: one Factions pool; the pack-only cards stay pack-only. |
| BAL | Enemy levels flattened: Lv 2 at Map 5, +1 every 5 maps, Lv 5 at Map 20, boss decks one higher. |
| 22:04 | Your 16 items: map emblems, Sunken Ferry side map, Stamina in Wildpaths, centipede and millipede, node panel, 22 drop castles, editor card details, out-of-cards summons, cosmetic types removed, 🔌 Shock, pack names. |
| 22:25 | Bare shaking map emblems, the pack note on Gatorback Swamp, real battle ratings, X/Y ⚡ MM:SS clocks, castle art (generating). |

## Where things stand

- **Effects:** 958 effect moments, all in the hub's Effects Lab with A/B/C variants; the game uses A. Pick a different variant anywhere and I'll switch it.
- **Cards:** every card has art; the new cards and skills from 10-14 to 10-16 are built but sit on no map until you place them.
- **Game text:** `docs/game-texts.xlsx` (6,858 rows). Edit the New text column and send it back.
- **Balance:** stat budget v3 (2026-10-17: 2A + H + S < N and A×H + S < (N/3)², N = 20 + 2×Level + Rarity + 6×Wait + 0.5×Wait² + 4×Lumber + 0.4×Lumber²) in the card editor and Test Lab; the card balance report is in the ⚖️ Balance tab.
- **Difficulty:** Map 0 and the Map 10, 14 and 16 bosses need a retune (section 1).

## Things only you can do (outside chat)

- **Supabase:** leaked-password protection needs the Pro plan (the project is on Free), so it's off. Upgrading is your call.
- **PixelLab:** at its monthly limit. Buying credits is your call; nothing waits on it except the two art pieces above.
- **NightCafe:** about 147 credits left after the field art.
- **The claude.ai project** is well under its limit.
- [ ] FIXB-TOOLS-F1 (12-18): follow-ups of TESTDEBT4-B5 / B14: (a) run `nice -n 10 node tools/opt/pro_ease.js --ref map,ladder... --tag <t>` on today's PRO decks (bal24 / pref still fail on PRO entries the 11-19 file lacks); (b) the pack plan's SEED proposal is stale: skirmish-unique cards in the proposal, 15+ adds over budget, achievement cards (12 are in packs today) need a decision (CONTENT16-3 a) before content16 / ui29 pass.
