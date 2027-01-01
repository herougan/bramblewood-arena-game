# Ledger: every service, file and call, and what it costs

Owner 2026-12-30 23:58: "You have the rest of the next few 30-50 hours to micro-optimise the game. From major to minor optimisations, up to 50x loading times. go through every single service, every single call."
Run until 2027-01-01 evening. A row is **done** only with a before and an after from a named tool. Live = a97990ccd (RELEASE1230).
Tools: `tools/perf/start_wait.js` (what a player waits, three devices), `tools/perf/weight.js` (script and download at start), `tools/perf/start_cost.py` (how much of the script runs), `tools/perf/lagscan.js` (frames).

## A. Loading (Vercel, static files)
| # | What | Today (live) | Verdict | Where | After |
|---|---|---|---|---|---|
| A1 | App script | 1 file, 7.4 MB, 1,777 KB sent; a one-line change sends 3.1 MB again | in pieces, start part first, rest behind it | OPT1, OPT5 | cut in 31 pieces: a one-line fix sends 0.5 MB again (was 3.1); the nine effect files come after the first screen (OPT9: first download 3.12 to 2.73 MB, script read at the start 10.2 to 8.65 MB) |
| A2 | Engine + tables + cards + texts | 780 KB sent | data files, then only what the start needs | OPT1, OPT5 | data files read as JSON; admin tables, PRO fights and the simulator text left the start |
| A3 | Page (HTML with all styles inside) | 562 KB sent, blocks the first paint | small page, start styles first | OPT1, OPT5 | 562 to 367 KB (admin styles stay for now; loading picture 157 to 47 KB, same pixels, OPT7) |
| A4 | "The first 40 cards" of the list | 44 pictures, 718 KB before the first screen | gone | OPT3 | no card before the first screen |
| A5 | Every card picture, 8 s after the start (Wi-Fi) | 1,004 files, 14.1 MB | gone: only the deck and the near maps | OPT3 | the deck, then the near maps' cards |
| A6 | Every map picture, 10 s after the start (Wi-Fi) | 66 files, 1.5 MB | gone: the near maps only | OPT3 | the near maps' only |
| A7 | Emoji sheet | 1 file, 704 KB | in parts, the first screens' part first | OPT3 | 79 KB first, the rest in 60-emoji parts when drawn |
| A8 | Fonts | 8 files, 163 KB | 3 files, 88 KB (variable) | OPT3 | 3 files, 88 KB |
| A9 | Small pictures as PNG | 922 files | lossless WebP, same pixels | OPT3 | cards 14.1 to 11.4 MB, same pixels, same names |
| A10 | Loading screen | at least 0.7 s after the game is ready, waits for the shaders every time | from the page's start; shaders once per device | OPT3 | weak phone, usable: 20.3 to 17.6 s first, 5.7 to 4.4 s again |
| A11 | Second visit | page and version asked again, all scripts compiled again | from the device (service worker), checked behind | OPT6 | weak phone, second visit: usable after 4.2 s (was 15.5), offline in about 1 s |
| A12 | Google sign-in script | loaded when? | only when the sign-in panel opens | OPT2 list | only when the sign-in panel opens |
| A13 | `version.json` | every 20 min and on return | keep (0.1 KB), join with the card-changes check | OPT2 | kept: 0.1 KB every 20 min |
| A14 | Fight pictures (floors, frames, scenes, symbols, weather cards) | first fight 1,184 KB, of it nine symbol sheets 652 and five weather cards 347 | the fight's own | OPT8 | first fight 78 KB (Map 1's page 197, was 315); Map 20 with new cards 586 KB |
| A15 | The first screen itself | paints after 1.5 s, a new player's button answers after 16.7 s (weak phone) | the page's own form, its few styles first | OPT5 A | 0.5 s and 0.8 s; the game behind the tap 22.2 to 19.9 s (good phone 7.6 to 6.1) |
| A16 | Engine, simulator helpers, skill effects | 331 KB sent, of which the start runs 10 + 7 + 3 functions of 723 (`/tmp/opt9/cov.js`, guest and Home) | after the first screen, with a synchronous safety net | OPT5 B2 | 229 KB leave the start (first download 2.73 to 2.51 MB, script 8.65 to 7.65); weak phone usable 18.3 to 12.5 s; 0 synchronous reads on 14 starts. Next: the app's functions that no start runs |
| A19 | Texts of late screens | 5,901 texts in one file, 123 KB sent at the start | only those a start file names; the rest with the late files, asked for early they are read there and then | OPT15 | 2,404 texts, 48 KB at the start (`app_cover.js --held`: no start asks for another) |
| A20 | The cards' flavour lines, editor ids and lines in a fight | 60 KB of the 155 KB card file | after the start | OPT15 | 95 KB |
| A21 | Style rules of late screens | 358 KB sent inside the page | rules whose classes no start file writes come after it, back in their old place | OPT15 | page 396 to 258 KB; putting them back: two stops of about 110 ms at 4x |
| A22 | Language packs | 312-406 KB, all of it before a word is translated | the rows the start holds first, the rest behind | OPT15 | 170-200 KB first |
| A23 | The painting's depth picture | 17 KB in every first download, read by nobody since 10-12 | gone | OPT14 | gone |
| A24 | Constants, two modules and GSAP's row animation that only late code names | about 50 KB sent | after the start | OPT17 | first download 1.46 to 1.43 MB |
| A25 | Symbol sheets of a first visit (name, side, first lesson; `/tmp/opt9/emoji.js`) | 7 requests, 587 KB, five sheets for a few symbols | the first sheet holds the whole way in; the others when a symbol of theirs shows, after the late files | OPT19 | 2 sheets, 171 KB |
| A26 | The database library for a guest | 52 KB before the game works | after the first screen; with the page only for a device that holds a sign-in; the sign-in button waits for it | OPT18 | first download 1.43 to 1.38 MB, script read at the start 4.62 to 4.41 MB |
| A27 | A new player's wait, all of the above together (`start_wait.js`, first visit, the batch before OPT15 against after OPT17) | weak phone: works after 12.6 s, usable 16.4, 2.85 MB; good phone 2.2 and 2.7 s | | OPT5, OPT15, OPT17 | weak phone 6.8 and 6.8 s, 1.19 MB; good phone 1.4 and 3.0 s (live: 22.2 and 7.6 s) |
| A28 | The Expedition's model and progress, the deck check, the story stage | 53 KB sent, 197 KB read, none of it run by a start | a late file of their own; the two save keys the start needs are written out | OPT21 | first download 1.396 to 1.343 MB |
| A17 | Shorter names in the scripts (esbuild) | measured 01-01 on tonight's start: 86 KB of 1,083 (8%), and 14% less code to read (4.19 to 3.61 MB); blank space alone 44 KB. (It was 250 KB before the start was split.) | a step on the host after a release: the tests read the scripts as they are written | open, about 0.4 s on a weak phone's first visit | |
| A18 | Files packed harder than the host does | brotli 11 instead of 5 saves 208 KB (11%) of the scripts | the host sends a `.br` file as it is, but users report scripts packed twice (`br, br`), which Safari cannot read (https://community.vercel.com/t/breaking-change-pre-compressed-assets-re-compressed-at-the-edge/18744): not worth a game that does not start on iPhones | left alone | |

## B. Server (Supabase, us-east-1; 24 ms of work, 240 ms a trip from Singapore)
Last 24 h, edge log, one account in Admin Mode. Per-call table: `docs/perf/server-calls.md` (OPT2).
**After OPT2:** a signed-in start makes 3 requests side by side (was 19, six in a row), a guest's 1 (was 6), a day of the admin's play about 140 (was 307). Rows below = before.
| # | Call | 24 h | Typical / slow | Verdict |
|---|---|---|---|---|
| B1 | card_overrides GET (changed cards) | 124 | 761 / 1217 ms | admin every 30 s, players every 5 min; a cached file with a version number instead |
| B2 | profiles PATCH ("last seen") | 42 | 793 / 1253 | every 2 min: longer, or joined with a save |
| B3 | player_decks GET | 23 | 901 / 1408 | in the one start call |
| B4 | world_events GET | 20 | 894 / 1262 | in the one start call |
| B5 | raid_restarts + raid_week_attempts GET | 17 + 17 | 263 / 942 | one call, when the raid can show |
| B6 | auth token | 12 | 1382 / 1611 | needed; start the rest without waiting for it where the row rules allow |
| B7 | OPTIONS pre-checks | about 90 | 5-180 | longer memory, or same-origin |
| B8 | progress_patch_v2 | 9 | 777 / 988 | smaller, in the background |
| B9 | everything else | under 6 each | 250-870 | one by one in server-calls.md |

## C. Running (script, frames)
| # | What | Today | Verdict | Where | After |
|---|---|---|---|---|---|
| C1 | Script that runs in the first 9 s | 36% of 11 MB | see A1 | OPT5 | |
| C2 | Loader walks every style rule for two addresses | about 280 ms at 4x (PERF6 note) | gone | OPT3 | gone |
| C3 | Timers and loops when nothing moves | main thread busy per second at rest (390 px, 4x): fight 200-370 ms, Shop 378, Nest 219, Codex 184, deck 140, Home 123, village 116, map 681 | nothing may ask for frames at rest | LAG4 | fight 12-16, Shop 30, Nest 19, Codex 20, deck 19, village 65, Home 105, the map 515 (LAG5: its animations cost nothing now, the rest is two painted canvases, drawn by the processor in this test and by the graphics side on a phone) |
| C4 | Fight: what one change restyles | a card's step 7 elements, the hand's place 590, a node added inside a card 27 | the change alone | LAG4 | 1, the hand's row, 25. The count rules `.board-row:has(> :nth-child(n))` cost under 1% of a real turn's restyles (`tools/perf/restyles.js`, with and without them): left alone |
| C5 | Fight and map redraw everything | a played card redraws the match (685 elements, 740 ms at 4x, the brief's figure, not measured again) | left alone: keeping unchanged tiles was built and measured, not merged | OPT23 | no gain: renderers of a turn (`tools/perf/redraw.js`, 4x, 390 px, 5 turns, Map 20, A B A B, medians of 3) 453 ms now (449, 453, 523), 516 ms keeping unchanged tiles (489, 554, 516), with 23-28 of 29-33 cells and hand cards kept on late turns. Profile of the renderers: 43% `getBoundingClientRect` and 13% `getPropertyValue` (style and layout forced by glide, hand centring, rect capture), so new nodes are not the cost. OPT24 (forced reads) closed too, before building: with the glides, hand centring, rect capture and draw flip taken out altogether (`redraw.js --stub`, A B A B, medians of 3) the renderers read 492 to 465 ms and the whole turn's main thread 7,041 to 6,848 ms. Most of what the profile charges to the reads is the layout the new board needs anyway. Of a turn, style recalculation is 3.2 s, layout 0.36 s |
| C6 | Endless animations on the main thread | 63 | opacity / transform, or three times and rest | LAG4 | 6, all of them moments |
| C8 | Restyling one element | 23-30 us on this machine, 3,100 elements in a turn | no single cause: matching 15,300 rules is 5% of it, the rest is spread over 38 declarations an element; every property tried alone, none stands out | LAG5 | closed: fewer passes, not cheaper ones |
| C9 | Opening a page | Codex 3.35 s of work at 4x, Shop 2.25, Forge 1.59, map 2.48 (`scan-2026-12-31.md`) | nothing measured twice | LAG4, LAG6 | Codex 1.14, Shop 2.61 (of which 0.13 over 50 ms a task, was 0.12), Forge 1.62, map 2.59; the first tap on Shop 173 to 42 ms, Codex 283 to 133 (1x) |
| C10 | The owner's card editor | a change of the form 126-213 ms (1x here) | under 80 | LAG6 | 55-79 ms |
| C15 | The card table | built again after every task outside a fight (5-10 ms, 20-40 at 4x), up to seven times in a session's first fight | once, until something in it changes | OPT14 | 0 builds for five tabs and a fight (`tests/opt14`) |
| C16 | Opening a fight | first 640-730 ms at 4x, later 170 (`/tmp/opt9/open.js`, a fight on Map 20) | the first one is mostly code read for the first time | closed: under 0.9 s to the picture | |
| C11 | Sounds worked out on the page | the first time each cue plays: 30 to 330 ms at 4x inside the tap or the hit | a worker | SOUNDW1 | the call takes under 1 ms; four turns on Map 20: time over 50 ms a task 3,370 to 2,855 ms |
| C12 | Effect files write their styles rule by rule | 151 parses of growing sheets, 50-170 ms a file at 4x | once a file | OPT9 | under 50 ms a file, same 1,260 rules |
| C13 | Every button (`tools/perf/taps.js`, 4x) | Home, map, deck: half answer within 128 ms, nine in ten 416; Codex and Forge 224 / 344; Shop and Nest 128 / 288; a fight 104 / 416 | under 200 (INP), slow ones by name | OPT22: the slow ones show pressed, the browser paints, then the work (`OPT22_SLOW`, touch only) | medians of 3, old to new, ms: Edit Deck 2304 to 208, Reveal stats 4224 to 272, Fight from home 3448 to 856, Codex first card 2624 to 880, Trail 1456 to 400, Codex's Browse tab 808 to 384, Village (the bar) 936-1472 to 216-392, Main Menu 1296-1936 to 328-576. From home, Village read 280 to 864 once: a busy machine (the time was spent waiting before the handler). Measured again quiet, 4 each: 64-120 ms with and without the change (OPT23). Still over 200: most; what is left is mostly the wait behind earlier work. The new page's content is not faster |
| C14 | Ten fights in one page (`tools/perf/leak3.js`) | nodes 6,432 to 6,457, listeners 737 to 724, heap 22.6 to 28.1 MB | nothing grows | closed | |
| C17 | The board guard's reads, every frame (`/tmp/opt9/guard.js`: as it is, off, read after layout) | 4 of 33 s of three turns are charged to it | not its own: the frame's style pass is due anyway (1,578 passes with it, 1,534 without; reading later costs more) | left alone | |
| C18 | The fight's parked buttons are fitted after every round | three layouts, 120-170 ms at 4x | nothing to fit in layouts A and C | OPT20 | 0 |
| C19 | A second of music laid out in one task | 30-110 ms at 4x, 30 to 60 times a piece | 5 ms steps | OPT20 | steps of 5 ms, same samples |
| C20 | A fight's style recalculation (OPT25, 01-01) | 3.2 s of a 7 s turn at 4x on a quiet machine, 4.9 s of 14 s on a busy one; about 640 passes and 19,600 elements in two turns, most passes 20-99 elements; selector matching is 5% of it | a third less | closed, nothing changed: no broad invalidation is large. Upper bounds, `redraw.js --css`, A B A B, medians of 3 on a busy machine: every animation and transition off 4,919 to 4,945 ms, endless decorations off 4,919 to 4,425 (spread 3,568 to 6,323, and it changes the look) | Left, each under a tenth by count: `--hand-dx` on the whole bottom row restyles 223 elements (a few times a turn); a transform or opacity on a card tile restyles 16 of its elements each frame (a plain element restyles 1); SVG pictures built again run their own passes. Rest: new and changed elements that need their style |
| C7 | AVIF for the paintings | 24 paintings, equal likeness (SSIM .991): 18% smaller, 20x slower to encode, heavier to decode | not worth it | | |

## D. Database (advisors 2026-12-30)
13 foreign keys without an index, 11 backup tables, 10 unused indexes: no player waits for any of it at today's size; put into the next SQL proposal, waits for the owner's "apply it".
