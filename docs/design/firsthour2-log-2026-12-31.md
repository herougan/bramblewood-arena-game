# FIRSTHOUR2 (2026-12-31): the first fifteen minutes on today's game

> **A script played it, not a person** (`docs/design/firsthour2/walk.js`): real taps, touches and drags on the built page from a fresh save, reading at 4 words a second, 1.5 s before each card. From round 3 of a fight it sets the last hit points, so a won or lost fight says nothing about balance. It cannot tell us whether anyone is bored or charmed.

Refers to: (a) Clash Royale's and Marvel Snap's first minutes · (b) Hick's law, one thing at a time; visibility of system status (Nielsen).

## Rules for this package
- Mine: texts, timing, order of messages, layout, what opens when.
- Not mine: the tutorial's decks, Health and rewards. The live game reads them from the server row `__cfg:tutorial` (written 2026-12-30 03:49 UTC), which wins over `TUTORIAL_CFG_DEFAULT`; that row is live data.
- Not mine: enemy decks and cards, rewards, `bramblewood-village.js`, materials.

## What a new player stumbled over, worst first
| # | What | Seen in | Now |
|---|---|---|---|
| 0 | Found in the last runs. The way on was out of sight on the results: at 1366 x 768 "Claim Rewards" of lesson 1, since COLLECT1A's "+20 collection" line (a new player could not leave the first lesson without finding out that the window scrolls); on a phone Next and Back to the map after every own win, older than today | walk of 01-01 | fixed: the buttons stay at the window's foot; the walk checks every results screen |
| 1 | The farewell of the lessons ("That's everything I can teach you", "Training is over, I'm ready") opened inside the first own fight, lay on its results and on the map's Fight button, and came back after a defeat two fights later | phone 35-43, 74-76 | fixed: on the map only, never in a fight, over once a fight is won |
| 2 | In German the guide tips were half English: "Fliegend: Dodges half von all attacks from units without Fliegend", "Nass: erleidet 1 more durch lightning" | German phone 21, 31, 38-40 | fixed for all 12 languages: name and sentence are translated whole |
| 3 | First visit to the road: two messages on top of a scene, both about Energy, the second about the Trek | computer 31, 32 | fixed: one hint, after the map's name and the scene |
| 4 | Messages about the road lay on the next fight's hand ("Level 1: ...", "Level 2: ...") and on its versus screen | computer 45 | fixed: they wait for the end of the fight |
| 5 | A message over the results' title and achievement ("1 card added"), repeating what the results show | computer 37 | fixed: gone |
| 6 | "Open the Camp" was pale yellow on gold at night: the one thing to tap in the first village could not be read | phone 50, computer 56 | fixed (one style rule in the template) |
| 7 | On a phone a new message threw the old one out unread; a computer stacked four | code, computer 45 | fixed: a queue, one at a time |
| 8 | A won pack came to the village about 8 seconds late, without a word, over whatever the player had started | phone 50-52 | fixed: about 3 seconds, after the level bar |
| 9 | Behind the swap window played two messages, the Marshal's lines and a level's gift, unread | reduced motion 62-67 | fixed: they wait for it |
| 10 | Up to three swap windows in a row between the packs and the next fight | computer 88-110 | fixed: one window for all packs of a sitting (a forced lesson swap keeps its own) |
| 11 | The first sentence after the name: "PvP tickets come back one an hour, up to 10" | phone 2 | fixed: no tips before the lessons are done |
| 12 | "Your BR", "Their BR": a word nobody explained | phone 33 | fixed: Battle rating |
| 13 | "Effects lowered for smoother play" during the first lesson | phone 6 | fixed: silent in a lesson (the setting still changes) |
| 14 | A map's red name ribbon flew on over the village's bar; "tap the map's name" was said in the village | computer 56 | fixed |
| 17 | "Collection level 2 ... The Wandering Traveller wears its chromatic look" lay on the first deck's button, before the player had met him (COLLECT1A) | phone, 01-01 | fixed: after both lessons, and when nothing else speaks |
| 16 | The farewell scene opened on top of the road's hint when the hint came first | computer, 01-01 | fixed: a scene waits for a message as a message waits for a scene |
| 15 | More English in German: "3 more cards!", the title won, the rival's line, defeat quotes, "Swap X for Y", the leader's speech bubbles, one defeat tip | German phone | fixed (new texts: only the Traveller's ten lines, 12 languages; tl, ta, ja, ko are drafts) |

## Seconds and taps from the start of the page (game clock; the script's reading pace)
| Run | First lesson | First map | First own fight | First pack | Village |
|---|---|---|---|---|---|
| Otters, phone, English (before) | 12 s / 3 | 63 s / 11 | 184 s / 32 | 332 s / 47 (after 2 fights) | 336 s / 55 |
| Otters, phone, English | 14 s / 3 | 67 s / 10 | 205 s / 30 | 1105 s / 89 (after 6 fights) | 1114 s / 105 |
| Hummingbirds, computer, English | 22 s / 3 | 107 s / 10 | 233 s / 30 | 817 s / 76 (after 4 fights) | 831 s / 104 |
| Hummingbirds, phone, German | 16 s / 3 | 66 s / 10 | 209 s / 34 | 1212 s / 98 (after 5 fights) | 1332 s / 136 |
| Otters, computer, reduced motion | 17 s / 3 | 115 s / 11 | 256 s / 30 | 731 s / 69 (after 4 fights) | - |
| Otters, computer, German (final build) | 14 s / 3 | 83 s / 10 | 215 s / 30 | 487 s / 46 (after 2 fights) | - |

The pack is won in Map 0's second fight. A player who presses "Next" on the results keeps his packs until he leaves them (his rule, 10-17), so the pack's time depends on that choice, not on the build. No page error in any run. No dead end: "no answer to a tap" in the logs is a tap on the page already open, or one that only hurried an animation.

## Pictures
`docs/design/firsthour2/`: `before-after-phone.webp`, `before-after-computer.webp`, `before-after-german.webp`, `results-way-on.webp`; one strip per run: `run-otters-390.webp`, `run-hummingbirds-1366.webp`, `run-german-390.webp`, `run-german-1366.webp`, `run-reduced-motion-1366.webp`. The first runs were taken before the last fixes; the strips say so.

## Left, with the reason
- A card's pop-up in a fight mixes languages for some skills ("Schwarm — +1 Attack for every ally ..."): the line starts with a dash, so the pack does not know it. One place: `i18nHtmlText` could look the text up without a leading "— ". Found in the last run; not changed, so that the tested build is the one handed over.
- The Expedition has no bar: the way back to the village is only the acorn at the top. One line there is English ("Can be your ...").
- The speech bubbles of the other 51 leaders (431 lines) are English in every language; they now stay whole English sentences instead of being half translated. A translation package of its own.
- Guide tips say "+N Attack": the owner's rule (UI23 #31, tips carry no numbers). A new player may read N as a value. His call.
- "Tutorial Complete!" shows after part 1 of 2 as well: his words (2026-10-13, both parts).
- With several packs, "Done" wants a hold and a tap on it does nothing one can see. The button says "hold" in small letters.
- Ranks F, FF, FFF, "Shiny" and the weather pill ("Mist") are not explained when they first show; each explains itself on a tap.
- A level's gift is told after a later level was already shown (the gifts are paid when the results close).
- For the village's owner (VILLAGE2 step 2): on a computer the "Market · Map 3" sign stands at the lower edge beside the Fight bar, partly under it at 1366 x 768.
- For FOLD11: a Hummingbird deck at Map 0's second fight once lost after the enemy stood at 1 Health in round 3 (rain healed it over 11 rounds). One case, no measure.

- `tests/dopa1` ("the milestone check also looks for new achievements", a pin on a line VILLAGE2 changed) and `tests/dopa2` ("a claim plays at once over a non-blocking moment") fail; dopa2 fails the same way on the plain batch fbf9c4ee9 without this package.

## Proposals (live tutorial row)
None: nothing I saw needs other tutorial decks, Health or rewards.
