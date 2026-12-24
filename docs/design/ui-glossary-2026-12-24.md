# UI glossary: the names we use, the design practices (D) and the UI principles (P)

Package UIGLOSS1 (owner 12-24 11:51, item 7: "Can you generate a series of images with names for how you name the different parts? so its easier to point them out to each other ..."). Point at a part with its screen code and number (`FIGHT-12`), at a practice with `D4`, at a principle with `P2`. "D4 on the map screen" is a complete sentence.

Pictures are not committed. Make them again with:

```
python3 assemble_arena.py && mv bramblewood-arena.html index.html
bash tools/pipeline/locked.sh --class ui python3 tools/uigloss1_shots.py
python3 tools/uigloss1_draw.py          # into /home/claude/out/uigloss1/
```

The names and their numbers live in `tools/uigloss1_parts.py`; the D and P tables below are drawn into two sheets from this file. Add new parts and rules at the end of a list, so numbers already in use keep their meaning.

## The pictures

| File | Code | Screen |
|---|---|---|
| `01-home.png` | HOME | Main Menu |
| `02-map.png` | MAP | Conquest map (the road) |
| `03-maplist.png` | LIST | Map list, open |
| `04-fight.png` | FIGHT | Battle board |
| `05-card.png` | CARD | Card face |
| `06-detail.png` | DETAIL | Card detail popup |
| `07-codex.png` | CODEX | Codex: cards |
| `08-skills.png` | SKILL | Codex: skills |
| `09-sheet.png` | SHEET | The skill sheet, open (as it is before CODEX3) |
| `10-deck.png` | DECK | Camp: deck list |
| `11-editor.png` | EDIT | Deck editor |
| `12-shop.png` | SHOP | Shop |
| `13-pack.png` | PACK | Pack opener, sealed |
| `14-reward.png` | WIN | Reward screen |
| `15-exped.png` | EXP | Expedition: front page |
| `16-exrun.png` | RUN | Expedition: a run |
| `17-practices.png` | D | Design practices |
| `18-principles.png` | P | UI principles |
| `contact-sheet.png` | | All screens on one page |

## Five names to agree on first

| Name we use | Also called | What it is |
|---|---|---|
| **Bramble** | castle, HQ (the code: `hqTileEl`, `match-castle-tile`) | The thing each side defends |
| **Stop** | node, fight node (`map-node`) | One fight on the road |
| **Fight sheet** | map dock, node panel (`#mapDock`, `fightSheetHTML`) | The panel that starts the chosen stop's fight |
| **Sheet** | side panel, bottom sheet, drawer (`bwSheet`) | Anything that slides in: bottom on a phone, right side on PC |
| **Nav rail / bottom bar** and **page shortcuts** | Tier 1 and Tier 2 (`nav3Tabs`, `pb-shortcuts`) | Where you go (pages), then where inside the page |

## D. Design practices (concrete)

| No. | Practice | Why | Where you see it |
|---|---|---|---|
| D1 | Tap targets are 44 x 44 px or more, 8 px apart | A thumb is not a mouse pointer | Fight tool rail, FIGHT-20 |
| D2 | Spacing steps 4, 8, 12, 16, 24, 32, 48 px; less inside a group than between groups | Grouping reads without boxes | Main Menu tiles, HOME-7 |
| D3 | Text contrast 4.5:1 (3:1 for large text); over art it gets a dark scrim | Readable in daylight | Exploration box, HOME-5 |
| D4 | One primary button per screen, the biggest and brightest, low where the thumb is | The next step needs no reading | Fight button, MAP-20; Pass, FIGHT-21 |
| D5 | Same nav on every page: rail on PC (768 px and up), bottom bar on a phone, "Main Menu" first | Never relearn how to leave | MAP-1 |
| D6 | Colours are theme tokens, never typed hex values; each works in light and dark | Nothing vanishes in the other theme | Every panel |
| D7 | Green with an up arrow = raised, red with a down arrow = lowered (never colour alone) | A change is visible without doing sums | Attack and Health on units, FIGHT-12 |
| D8 | Reduced motion and Effects Low / None swap at once | Motion can make people ill and slows phones | Pack opener, reward screen |
| D9 | Confirm on the page (tap twice or our own dialog), never a browser dialog | A browser box breaks the game and can be blocked | Leaving an Expedition run |
| D10 | Icons before words; no row of more than 3 text chips; rare choices go in a sheet | A wall of chips reads as noise | Codex icon bar, CODEX-5 |
| D11 | A label leaves out what its place already says; the full meaning stays in the screen-reader label | Less to read | Page shortcuts, MAP-2 |
| D12 | Ranks are the hex emblem, never the words "rank B" | One shape to learn | Rank emblem, WIN-4 |
| D13 | Chances are one line of icons and numbers | Odds compare at a glance | Fight panels and drops |
| D14 | Cards look like cards, resources keep their icons | What you see is what you get | WIN-6, FIGHT-17 |
| D15 | One card face in every list and hand; it is sized by one lever on the battlefield | Learn the card once | CARD sheet |
| D16 | Tiles in one row have the same width and height | Equal choices look equal | HOME-7 |
| D17 | Map and controls own separate bands: no stop sits under a bar or button | Nothing you want to tap is hidden | MAP-10 against MAP-18 |
| D18 | Two main breakpoints: phone up to 560 px, wide from 900 px (plus 768 for the rail) | Three layouts to test, not twenty | Every screen |
| D19 | One sheet component for side and bottom panels; Esc, the dimmed area and Back close it | Closing always works the same way | SHEET-1 |
| D20 | Every effect is queued, one after another: 200 ms between the same kind, 500 ms between kinds | You can tell what happened | Fight replay |
| D21 | Each mechanic has its own look and its own sound | Poison is never mistaken for Bleed | Fight replay |
| D22 | Real game art before drawn shapes; pixel art scales in whole steps | It feels like a place, not a web form | Main Menu, maps, boosters |
| D23 | Three fonts with one job each: Baloo 2 headings and numbers, Nunito sentences, MedievalSharp the wordmark | One voice | Every screen |

## P. UI principles (abstract)

| No. | Principle | In one line | In the game |
|---|---|---|---|
| P1 | Hierarchy | The eye finds the most important thing first; blur the screen and it still wins | Exploration box over the small tiles, HOME-5 |
| P2 | Feedback | Every action answers at once, by sight and sound | A locked box shakes and says why |
| P3 | Affordance | What can be tapped looks tappable; what cannot looks flat or locked | Raised buttons with a solid base, locked stop MAP-15 |
| P4 | Consistency | Same action, same look, same place | Nav rail, the one card face |
| P5 | Progressive disclosure | Show the little that is needed now; the rest one tap away | Stop, then fight sheet, then Details, MAP-18 to MAP-21 |
| P6 | Recognition over recall | Show it instead of asking the player to remember it | The deck's faces on its tile, DECK-4 |
| P7 | Fitts's law | Big and near is fast; small and far is slow | Pass under the right thumb, FIGHT-21 |
| P8 | Hick's law | More choices, slower choice | Filters folded behind one button, CODEX-6 |
| P9 | Forgiveness | A slip is cheap to undo or hard to make | Close X, Back, "tap twice", Discard in the deck editor |
| P10 | Forecast and payoff | Big effects are announced by Wait, so they can be planned for and against (`docs/feelings.md`) | Wait badge, CARD-2 |
| P11 | Status is visible | Energy, Health, progress and timers are on screen, not in a menu | MAP-3, FIGHT-14 |
| P12 | Proximity | Things that belong together sit together | Attack, Armor, Health at the card's foot, CARD-6 to CARD-8 |
| P13 | Gestalt similarity | Things that look alike are taken to behave alike; so different things must look different | Map spot (side place) against stop, MAP-17 and MAP-11 |
| P14 | Jakob's law | Players expect what other apps do; be new in the game, not in the buttons | Bottom bar, sheets, close X top right |
| P15 | Thumb zone | On a phone, doing is at the bottom and reading at the top | Fight sheet, MAP-18 |
| P16 | Diegesis | Where possible the interface is a place or a thing in the world | Codex as a book, Shop as a street cart |
| P17 | Aesthetic and minimal | Every element earns its place; remove before adding | Main Menu without a top bar |
| P18 | Accessibility | It works with large text, reduced motion, a screen reader and a keyboard | Labels on icon buttons, focus kept inside a sheet |

These are targets as much as descriptions. Where a screen breaks one, name both ("P7 on MAP-9") and it becomes a fix.

## Known breaks seen while taking the pictures

- MAP-8 and MAP-9 on a phone (390 px): the World button and the Full screen button sit under the Leaves pill and the avatar button. Neither can be seen, and Full screen cannot be tapped (D17).

Sources: `docs/style-guideline.md`, `docs/workflows/ui.md`, `.claude/skills/ui-craft/checklist.md`, `docs/feelings.md`, the CHANGELOG entries UIUX1, NAV5, NAV6, POLISH.
