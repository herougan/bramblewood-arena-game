# ZONEFX (2027-01-01): the slot zones look and sound like something

Refers to: (a) Into the Breach (a tile says what it does before anything moves), Balatro (the pay-out you can hear) · (b) shape before colour; cause before effect. Design: `zones1-2027-01-01.md`; research: `docs/knowledge/zones.md`, `docs/knowledge/combat-juice.md`.

## What there is now
| Part | How | Picture (`docs/design/zonefx/`) |
|---|---|---|
| Ground, 19 kinds | one still pixel picture a kind behind the card. Good: round, cream rim. Bad: torn, black rim. Neither: a broken line | `zones-390`, `zones-1366` |
| Sign | the same picture, small, in the pill, its tip, the Codex, on a card that lays the zone, on the Curse chip (the coordinator: "one sign per zone") | the same |
| Laid, at work, over | the picture out of a ring; up (good) or down on the unit (bad) with its number; in four pieces. 0.38 s | `acts-390` |
| Teleport | both units sink, both come up at the other end in the same frame. 0.35 s | `teleport-390`, `teleport-1366` |
| Curse | rings where the unit fell, a purple star and a number on every unit struck, then the ones it kills fall | `curse-390`, `curse-1366` |
| Bounty | coins from the fallen unit to the killer's bramble; the +N comes as they land | `bounty-390`, `bounty-1366` |
| Sounds | `zoneGood`, `zoneBad`, `zoneMove`, `zoneCurse`, `zoneBounty` | |

## Faults the films showed
- The fallen unit was gone when its curse burst or its bounty paid, so nothing was drawn there. The replay remembers where each unit fell (`m._fellAt`).
- Units killed by a curse fell before the burst: `settleDeathsEarly` pulls each death to the blow before it and did not know the burst as a blow.
- A teleported unit came up at its old end and slid across. The board's record of who stands where is told first, so there is no glide.
- A struck or healed unit kept its old Health on the card until the round's last redraw.
- On a phone the pill ran into the unit's own badge: the + or - goes there (the outline says it).
- The gap list showed it: no zone sounded when it was the first effect of a fight (its cues were not registered yet), and the older tiles played a second sound. Both fixed.

## Measured
- Beats are as before: Teleport 150 ms (own test). A before / after of whole rounds was not filmed.
- Gap list (`tools/fx/gaps.js --only ...`): laying and working of all 19 zones, Teleport, the burst and the bounty each have a look and a sound; none is silent or invisible. `tools/fx/gaps.json` itself was not written anew.
- Nothing runs at rest: a ground is a background picture without an animation (own test).

## With EXFX1
Its first bits and cues for these 19 zones, Teleport and the curse's burst are gone (`TILE_BIT`, `TILE_CUE`, `ZONE_SIGN`): one look, one sound a moment. The older tiles (Mud, Hot Coal, Deep Water ...) keep theirs.

## Left
- The fight log and the skill lists that take only text still show the emoji.
- A boss's arrival (point 5 of the task): not started.
- Heard by nobody: the five sounds are recipes, checked for being called once a moment, not by ear.
