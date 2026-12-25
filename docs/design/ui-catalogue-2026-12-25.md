# UI catalogue, 2026-12-25

Every UI change the owner, the design boards and the critics ask for, one row each: 75 changes, 32 decided (8 of them already built), 43 with a layout or rule still open. 8 have no package.

- **Page agents pick and build.** A "lean" is a suggestion from reading the boards, not a decision, and nothing here is recorded in `docs/decisions.json`.
- **"Direction decided"** means the owner said what he wants but has not picked a board.
- **"(confirm)"** marks a fix that fits a running package whose exact brief I have not seen.
- **How far the check went:** I looked at phone renders of the round-3 boards; some card pictures were missing in them, so judge art on the canvas. I saw today's home, shop, nest, forge, inventory, arena, raid and map at 390 only. "Built" comes from the changelog, not a fresh test.

Board files end in `.dc.html`. `D/` = `/home/claude/d4canvas/project/`, `T/` = `/home/claude/canvas/new/design2a/`, `O/` = `/home/claude/canvas/project/`, `R/` = `/home/claude/r4canvas/project/`. A phone board ending in `-m` normally has a PC twin ending in `-pc`.

## Pages with a page agent

| Page | Change | Source | Decided? | Package | On the table |
|---|---|---|---|---|---|
| home | Exploration first and big, Expedition beside it | MENUFRAME-1 a | decided, built (NAV5, NAV6) | ui-home | `T/d2a-menu-03-m` |
| home | Replace the 8 square place tiles with one painted scene | owner 12-25 09:56 (no boxy UI) | undecided (lean: Menu 2, signpost: reads as a list at 390) | ui-home | `D/d3d-menu` |
| home | "Next for you" list that follows what the player would do next | owner 12-23 07:37 (Home) | decided; layout undecided (lean: Home 1, ranked list, top one big) | ui-home | `T/d2a-home-01-m` |
| home | Dailies on their own page: straight to daily dungeons and quests | owner 12-23 07:37 (Home) | decided; one board | ui-home | `T/d2a-dailies-m` |
| detail | The original, centred on a phone, without boxes | owner 12-23 07:37 (Card detail) | decided, built (CARD2) | ui-detail | `D/d3b-detail-1-m` |
| detail | Quick look that grows into the full card | owner 12-23 07:37 (E is nice for quick viewing) | undecided (lean: Detail 2) | ui-detail | `D/d3b-detail-2-m` |
| detail | Chip line repeats facts ("Faction Factions") | CRIT2-7 | decided (fix) | ui-detail | no board |
| detail | Guest sign-in banner covers the open card | CRIT2-5, with E2E-RPG-5 | decided (fix) | ui-detail | no board |
| editor | Search, big pool cards, Stats toggle off by default, simple swap | owner 12-23 07:37 (Deck editor) | decided, built (DECK2) | ui-editor | `D/d3b-editor-1-m` |
| editor | 390: fewer controls above the pool (7 now, one says "Hold Shift"); first pool card near the top | CRIT2-1 | undecided (lean: Editor 1, one card big over a film strip) | ui-editor | `D/d3b-editor-1-m` |
| decklist | Tile grid, Bramble as one of 4 cards, plain star, swipe for Share and Delete | owner 12-23 07:37 (22.4) | decided, built (DECK2) | ui-decklist | `O/p22-04-m` |
| decklist | First-deck window shows 10 nameless tiles while it says 20 cards | CRIT1-4 | decided (fix) | ui-decklist | no board |
| codex | Cards: keep the current page | owner 12-23 07:37 (7) | decided, no change | ui-codex | `D/cx-cards-notes` |
| codex | Skills: one short row each, details in a window | owner 12-23 07:37 (8) | decided, built (CODEX2, CODEX3) | ui-codex | `D/d3c-skills-list-1-m` |
| codex | Skills: A to Z thumb strip (no strip found by grep) | owner 12-23 07:37 (likes the A-Z simplicity) | undecided (lean: Skills list 1) | ui-codex | `D/d3c-skills-list-1-m` |
| codex | Skill details: one calm sheet, fewer sections at once | owner 12-23 07:37 (8) | undecided (lean: Details 1) | ui-codex | `D/d3c-skills-detail-1-m` |
| codex | Brambles grid with filters; Maps one at a time; Hall of Fame 1 | owner 12-23 07:37 (9, 10, 11) | decided, built (CODEX2) | ui-codex | `O/cx-maps-04-m` |
| codex | Alt art: one more filter in the Codex, no new page | owner 12-24 17:09 (item 6) | undecided (lean: Collection 3) | ui-codex; needs ALTART1-CODE (queued) | `D/alt6-coll-3-m` |
| shop | JRPG windows crossed with today's shop; the shopkeeper large | owner 12-23 07:37 (12) | direction decided; layout undecided (lean: Shop 2, stall front) | ui-shop | `D/d3d-shop` |
| shop | Remove the stacked cream panels (intro, sign-in, currency) | owner 12-25 09:56 | decided | ui-shop | `D/d3d-shop` |
| shop | Pack summary at 390: 64 px cards, badges and confetti over names and buttons | CRIT2-4 | decided (fix) | ui-shop | no board |
| shop | Pack opener says "in your Nest" while the button says Camp | critic-0620, smaller notes | decided (fix) | ui-shop | no board |
| forge | Each mechanic in its own sub-tab | owner 12-23 07:37 (13) | decided; layout undecided (lean: Forge 1, one station, one card, one button) | ui-forge | `D/d3c-forge-1-m` |
| forge | Drop the wall of filter chips over the card list | UIFILTER1-1; owner 12-25 09:56 | decided | ui-forge | `D/d3c-forge-1-m` |
| forge (materia) | One look for materia in chests, rewards and the pouch | owner 12-24 16:03 | undecided (lean: 4, tags, with 11 for chests) | ui-forge | `D/d4-mat-04-tags-m` |
| forge (crafting) | Craft tab: locked state, choosing, the craft moment | owner 12-24 16:03 | undecided (lean: 2, grid, with 0 locked and 6 moment); drops wait on MATDROP-1 (YET) | ui-forge | `D/d4-craft-2-grid-m` |
| nest | Nest scene whose background follows the chosen ground | owner 12-23 07:37 (14) | decided, not built (plain sky panel) | ui-nest | `D/d3d-nest` |
| nest | Grows from 1-2 nests to 6 or more | owner 12-23 07:37 (14) | direction decided; layout undecided (lean: Nest 2, one close up, the rest in a row) | ui-nest | `D/d3d-nest` |
| inventory | A small drawer, never a full page; tap an item for its window | owner 12-23 07:37 (15) | decided; layout undecided (lean: Inventory 2, belt of pouches) | ui-inventory | `D/d3c-inv-2-m` |
| inventory | Cut the how-to text; livelier background | owner 12-23 07:37 (15) | decided | ui-inventory | `D/d3c-inv-2-m` |
| ranking | Podium plus tier ladder, monthly group and world board, big next-tier rewards | owner 12-23 07:37 (17) | direction decided; layout undecided (lean: Ranking 1) | ui-ranking; rank data RANK2 (queued) | `D/d3a-ranking-1-m` |
| ranking | Ladder list of the 11 ranks | owner 12-24 17:09 (items 1-5) | undecided (lean: Badges 1); emblems EXART1-4 and names RANK1-N stay YET | ui-ranking / RANK2 | `D/rank-badges-1-m` |
| ranking | Placement: 3 games and a final 4th | RANK1-3 | rule decided; undecided (lean: Placement 1, lanterns) | RANK2 (queued) | `D/rank-place-1-m` |
| ranking | After a game: step, shield, streak | RANK1-8 | rule decided; undecided (lean: After 4, ring round your portrait) | RANK2 (queued) | `D/rank-after-4-m` |
| ranking | Month: reset, prizes per tier, tasks | RANK1-9, RANK1-11 | rule decided; undecided (lean: Season 2, road of prizes) | ui-ranking / RANK2 | `D/rank-season-2-m` |
| ranking | Ranked or casual | RANK1-10 | rule decided; undecided (lean: Pool 6, one Play button, quiet casual line) | ui-ranking / RANK2 | `D/rank-pool-6-m` |
| village | Starts tiny with nothing to drag, ends as a big map to finger-scroll | owner 12-23 07:37 (18) | direction decided, not in the game; layout undecided (lean: Village 3, islands) | ui-village | `D/d3a-village-3-m` |
| raid | One raid at a time, big, no carousel | owner 12-23 07:37 (19) | direction decided; layout undecided (lean: Raid 1, the boss is the page) | ui-raid | `D/d3a-raid-1-m` |
| raid | "Coming up" black boxes look like broken images | CRIT2-9 | decided (fix) | ui-raid | no board |
| achievements | Grid with descriptions, tiers, rewards, filters | owner 12-23 07:37 (20) | decided, built (ACHV2) | ui-achievements | `O/so-achv-05-m` |
| achievements | Claim all locked until Map 15: 6 ready claims play 6 ceremonies | CRIT2-8 | undecided (unlock earlier or one shared ceremony) | ui-achievements | no board |
| achievements | Locked Claim all gives no answer to a tap | CRIT2-6 | decided (fix) | ui-achievements | no board |
| tutorial | Livelier field that is still clearly a tutorial | owner 12-23 07:37 (21) | direction decided; layout undecided (lean: Field 1, fenced yard with targets) | ui-tutorial | `D/d3c-tut-1-m` |

## Pages owned by the running packages

| Page | Change | Source | Decided? | Package | On the table |
|---|---|---|---|---|---|
| map | Map controls in the top bar; map number and symbol kept in the list | owner 12-25 09:56 | decided | MAPUI1 | no board |
| map | Trail centred in the window; no "Map #" label at the bottom; prev / next bar centred | owner 12-25 09:56 | decided | MAPUI1 | no board |
| map | Stop names cut off at 390 | CRIT1-6 | decided (fix) | MAPUI1 (confirm) | no board |
| battle | All cards one size; the hand hides less on mouse-out | owner 12-25 09:50 | decided | BATTLE1 | no board |
| profile | Profile and wardrobe as one; a page to edit the profile card; no boxes | owner 12-25 09:50; owner 12-23 07:37 (16) | decided; layout undecided (lean: Profile 1, edit on the card) | PROFILE2; Expedition version EXSHELL1 | `D/d3d-profile` |
| puzzles | Puzzle frame, Look closer, Who goes there? | puzzle1-2026-12-16, SELF2-1 | decided; no board | PUZZLE2 | no board |
| expedition: all | Own shell: no left or top nav, no Energy, only the Expedition profile | owner 12-25 09:50 | decided | EXSHELL1 | no board |
| expedition: home | Start a run, twist and "Changes in"; no date, no rival list, no "best this week" | owner 12-24 17:09 (item 8) | decided; layout undecided (lean: Home 3, your card first, without its three link rows) | EXSHELL1 | `D/ex6-home-3-m` |
| expedition: leader | Four columns, drag left to right | owner 12-24 16:08; EXA-27 (interim) | direction decided; layout undecided (lean: Leader 2) | EXSHELL1 | `D/ex-leader-2-m` |
| expedition: start cards | 9 fixed, pick 3 of 6 | EXA-27 (interim) | undecided (lean: Cards 1, as built) | EXSHELL1 | `D/ex-cards-1-m` |
| expedition: tutorial | Tips when they happen, never over Start or a choice | CRIT1-1 | undecided (lean: Tutorial 7) | EXSHELL1 | `D/ex-tut-7a-m` |
| expedition: activities | Shop, Forge, Lab, Altar, Campfire, Temple as places, not panels | owner 12-25 09:50 | undecided (lean: Shop 1, Forge 1, Lab 1 with 6, Altar 2, Campfire 1, Temple 1); art LABDOD1-ART-1 stays YET | EXSHELL1 | `D/exshop-1`, `D/exforge-1`, `D/exlab-1`, `D/exlab-6`, `D/exaltar-2`, `D/excamp-1`, `D/extemple-1` |
| expedition: HUD, missions | One thin strip; missions as chips | EXA-27 (interim) | undecided (lean: Track 6 with Missions 2) | EXSHELL1 | `D/ex-track-6-m`, `D/ex-missions-2-m` |
| expedition: HUD | Bramble Health is never shown; stated Health costs are wrong under the floor | CRIT3-1 | decided (fix) | EXSHELL1 (confirm) | no board |
| expedition: activities | A choice gives no feedback; option lines miss which cards and how long | CRIT3-2, CRIT3-5 | decided (fix) | EXSHELL1 (confirm) | no board |
| expedition: rival | Rival preview and result | owner 12-25 09:50 | undecided (lean: Rival 1, versus) | EXSHELL1 | `D/ex-foe-1-m` |
| expedition: boss | Three goals before, during and after | EXA-BOSS; EXA-27 (interim) | undecided (lean: Boss 1, three stars) | EXSHELL1 | `D/ex-boss-1-m` |
| expedition: run end | Won and lost; point on to the Trail Tree and Unlocks | EXA-27 (interim); CRIT3-6 | undecided (lean: End 1, flag on the summit) | EXSHELL1 | `D/ex-end-1-m` |
| expedition: history | Last run and all runs on one page | EXU-7; EXA-27 (interim) | undecided (lean: History 4, as built) | EXSHELL1 | `D/ex6-history-4-m` |
| expedition: Trail Tree, Unlocks | Tree 4 and Unlocks 1 | EXPASYNC5L2-1 | decided, built | EXSHELL1 (restyle) | `D/ex6-tree-4-m`, `D/ex6-unlocks-1-m` |
| expedition: items | Artefact icons, twist, the 27 items | EXART1-1, -2, -3 | undecided, stays YET for the owner | EXSHELL1 after the pick | `R/ex-art-picks` |

## No owner

| Page | Change | Source | Decided? | Package | On the table |
|---|---|---|---|---|---|
| navigation | Remove "Main Menu" from the nav bar; the title logo goes there | owner 12-25 10:38 | decided | **none** | no board |
| battle | Brambles as big as cards, not hidden; centre strip with pips, justified outwards | owner 12-23 07:37 (Battle board) | decided; layout undecided (lean: D2A Battle 1, behind its line) | **none** | `T/d2a-battle-01-m`, `D/d3b-battle-1-m` |
| battle | Foe's Health and Lumber chip sits unlabelled beside yours | CRIT1-8 | decided (fix) | **none** | no board |
| battle | Finish button when no cards are left; faster Auto | CRIT3-4 | undecided | **none** | no board |
| map | Cave and alcove maps: path round the rim, the boss as the sky | owner 12-23 07:37 (Conquest Map) | decided; layout undecided (lean: Map 1) | **none** | `T/d2a-map-1-m` |
| camp | Sub-tab icons have no labels, even at 1366 | CRIT2-10 | undecided (amends UIFILTER1-1) | **none** | no board |
| arena | Boxy mode tiles and event panel | owner 12-25 09:56 | decided; no board | **none** | no board |
| expedition: moments | First play, level up, leader unlocked | owner 12-24 17:09 (items 8, 10) | undecided (lean: Moment 2 for small ones, 1 for a leader) | **none** (EXFEEL1 covers effects and sound only) | `D/ex6-moment-2a-m`, `D/ex6-moment-1c-m` |

## Owned by a queued package, nobody working on it yet

| Page | Change | Source | Decided? | Package | On the table |
|---|---|---|---|---|---|
| announcements | News of rare finds and Level 10+ cards | owner 12-24 17:09 (item 8a) | undecided (lean: News 1, one line on Home); blocked on the owner's "apply it" | ANNOUNCE2 (queued, blocked) | `D/alt6-news-1-m` |
| alt art | Wearing an alt art | owner 12-24 17:09 (item 6) | undecided (lean: Wear 1, turn the card over) | ALTART1-CODE (queued) | `D/alt6-wear-1-m` |
| card names | How the name looks on a card | CARDNAME1-1 | undecided, stays YET (recommended: Look 2) | CARDNAME2 (queued, waits on the owner) | `D/cardname-02-m` |
