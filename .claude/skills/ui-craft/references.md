# Named references: best-in-breed games and principles

Owner 2026-12-30 15:23: "always show that you refer to (a) best-in-bred examples and (b) top principles, explicitly labelled with names."
Every visual or UI change names at least one game from (a) and one principle from (b), in the brief, the CHANGELOG line and the report:

`Refers to: (a) Slay the Spire, enemy intent · (b) Visibility of system status (Nielsen)`

Name a reference only when it changed what you built. Borrow the idea, never the look, art, names or layout of another game. Checked = a source was read on the date given; unchecked rows are common knowledge: look at the game (a shot or video) before you lean on a detail.

## (a) Best-in-breed games
| Game | What it does best | Use it for | Source |
|---|---|---|---|
| Hearthstone | The interface is a physical object: a box with trays, things bounce and over-rotate. Art rules by name: Real and Physical, Charming and Whimsical, Simple and Clean, A Valuable Collectible | Home, packs, shop, board | GDC 2015 (Sakamoto), GDC 2014 (Thompson), hearthstone.wiki.gg; checked 12-30 |
| Slay the Spire | A small icon over each enemy says what it will do next, with the exact damage | Enemy plans, damage forecast, boss tells | Ars Technica War Stories, sts2.untapped.gg; checked 12-30 |
| Marvel Snap | Made for a phone, short ability text, and upgrades you can see: art breaks out of the card frame | Card levels, foils, card text, one-thumb play | Unity case study, Game Developer; checked 12-30 |
| Balatro | Scoring feels like an event: several small signals (motion, count-up, sound, shake) stack, and the shake tells how big it was | Big hits, combos, Expedition rewards | AV Club, blakecrosley.com guide; checked 12-30 |
| Legends of Runeterra | One card layout for everyone; frame colour keeps one meaning, so region is an icon, not a tint | Card frames, icon rows | Riot's UX designer, outof.games 2659; checked 12-30 |
| Legends of Runeterra | Champion level-up as a short cinematic moment | Bosses, Legendary cards | unchecked |
| Inscryption | One strong place and mood carries every screen | Biome identity, story | unchecked |
| Monster Train | Several lanes readable at once | Lanes, raids | unchecked |
| Clash Royale | Home: one Battle button, the chests' timers on the same screen, everything else one tap away in a bottom bar | Home, navigation | gamegrin.com article; checked 12-30 |
| Clash Royale | Chest, card and level-up flow in a few taps | Packs, rewards | unchecked |
| Hearthstone (what failed) | Vague menu names ("Modes") and no visible skip when many packs are opened | Menus, pack opening | Blizzard forum 103027, outof.games 3578; checked 12-30 |
| Magic: The Gathering | Numbers in their own box, dark letters on light strips, a font that reads from far away | Card face | Mark Rosewater, "Frames of Reference", 2003; checked 12-30 |

## (b) Principles
| Name | In one line | Check on our screens |
|---|---|---|
| Visibility of system status (Nielsen, heuristic 1) | The game always shows what is happening | Whose turn, what is waiting, what just changed |
| Recognition rather than recall (Nielsen, 6) | Show it, don't make them remember it | Skill words explained where they appear |
| Fitts's law | Big and near is fast to hit | Main button in the lower half, 44 px or more |
| Hick's law | More choices, slower choice | One main action a screen, four groups at most |
| Miller's law | People hold few things at once | Chunk long lists, few statuses on a tile |
| Jakob's law | Players expect what other games do | Keep genre habits unless ours is clearly better |
| Von Restorff effect | The odd one out is remembered | One accent only, on the thing that matters |
| Gestalt: proximity, common region | Near or boxed together reads as one | Tight inside a group, wide between groups |
| Doherty threshold | Answer within about 0.4 s | A tap always shows something at once |
| Peak-end rule | The best moment and the end are what stay | Fight end, pack opening, run end |
| Tesler's law | Some complexity stays; the game should carry it | Auto-deck, sensible defaults |
| Disney's 12 principles (Thomas and Johnston) | Anticipation, staging, follow-through, timing | Every attack, spawn and page change |
| Juice (Jonasson and Purho, "Juice it or lose it", 2012) | Rules unchanged, response turned up | Hits, taps, rewards |
| Game feel (Steve Swink) | The sensation of control is the game | Card drag, placing a unit |
| Silhouette first | Known by shape before colour or detail | Icons at 48 px, cards at 64 px |
| Never colour alone (WCAG 1.4.1) | A colour always has a shape or a place beside it | Attack and Health: 12 apart for deuteranopia, 99 for others (docs/knowledge/card-frame-design.md) |
| Error prevention (Nielsen 5): hold to skip | One tap can't throw away a moment; a filling border shows how long | `holdToDo` (0.65 s); a short tap must say why nothing happened; Hearthstone's mass opening (checked 2026-12-30) |
| WCAG contrast 4.5:1, reduced motion | Readable and calm for everyone | detect.py; the reduced-motion setting |

When two pull apart: readable board before spectacle, then speed, then beauty.
Add a row when a package learns one; mark it checked with the date.
