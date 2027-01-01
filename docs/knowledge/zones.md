# Zones: tiles and terrain in card and tactics games

**Question:** what makes an effect that lies on a slot readable, and what went wrong for others? (ZONES1, owner 2027-01-01 03:41)

**How far this goes:** five searches on 2027-01-01. The search tool gave **titles and links only; no page was read**. The table says what a title states and nothing more. "What we do" rests on our own rules (TILES1) and tests, not on these pages. The slots marked "to read" are for the coordinator.

| Source (read 2027-01-01) | What its title tells us | What we do |
|---|---|---|
| Into the Breach, [developer on UI: "sacrifice cool ideas for the sake of clarity every time"](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) | Clarity goes before a clever rule | One tile a slot, one number a tile, three lifetimes and no fourth. A zone that needs a paragraph is parked (Tesla circuits) |
| Into the Breach, [Design Postmortem, GDC 2019](https://www.gdcvault.com/play/1026333/contactUs) | A talk exists; to read | Nothing taken from it |
| Duelyst, [Mana Tile](https://duelyst.fandom.com/wiki/Mana_Tile), [Game Rules](https://duelyst.gamepedia.com/Game_Rules) | It had tiles as a rule of their own; read since, see below | Our one-time zone is spent by the first unit it acts on |
| Faeria, ["living board makes it stand out"](https://pcgamer.com/faerias-living-board-makes-it-stand-out-from-the-card-game-crowd), [land placement guide](https://faeria.com/the-hub/guide/61-faeria-academy-chapter-2-land-placement) | The board was its selling point, and land needed its own lesson | Zones come in two or three a stretch of ten maps, not all at once (design, E3) |
| Legends of Runeterra, [developer talk: "More Landmark Removal"](https://outof.games/legends-of-runeterra/2050-steve-rubin-talks-runeterra-on-twitch-confirms-upcoming-lee-sin-and-make-it-rain-nerfs-more-landmark-removal), [player: "Landmarks could be healthier"](https://outof.games/realms/legends-of-runeterra/gf/landmarks-could-be-healthier/) | Lasting board pieces arrived before enough answers to them | Disarm ships in the same package as the zones, and any zone can be laid over |
| Mechabellum, [guide to counters](https://thefilibusterblog.com/tw/mechabellum-a-comprehensive-guide-to-all-counters/) | No title was about its ground fire or acid | Nothing taken from it |

**What failed for others:** only the Runeterra titles point at a failure (too few answers). The rest was not read.

**What it means for us**
- Do: ship the answer (Disarm) with the question; one tile a slot; the lifetime shown on the tile's rim.
- Do: let both sides stand on any tile, so a zone is read by place, not by owner.
- Don't: a zone that locks a unit for good. A Stun each round would, so Powder stuns on entering only.

**Read by the coordinator (2027-01-01), for the cards**
- **Duelyst's mana tile:** gone once a unit has stepped on it, and that unit's owner has the bonus, whoever pushed it there. Another tile on top, or a dispel, takes it away.
- **Runeterra's landmarks, players' complaint:** they give value without end, there is little to do about them, and a deck may never draw its answer; making them weaker only makes them pointless. Their cure: let one crumble after about four turns.
- **So for us:** a zone a card lays lasts 3 rounds or once. "The whole fight" is for elite and boss cards. Disarm is on a card before the first bad lasting zone appears.

**Not found:** numbers on how players read tiles; why Faeria lost its players; Slay the Spire's stances (not searched, the five searches were spent).

**Questions for the coordinator to read:** the Into the Breach UI page (how a tile says what will happen), both others are read (above).

**What we measured (ZONES3, 2027-01-01, `docs/balance/zones3/measures.json`):** in stat points on six plain cards, 3 rounds, N 1 unless said. About 3: Wellspring 2, Taint, Firebrand. 2.3 to 2.8: Palisade, Whetstone, Putrid, Drench, Caltrops, Undermine, Burrow, Spores, Weary, Haze. About 0.5: Dusting, Mudsling. Nothing sure: Webbing, Slime, Bathe, Clearing, Gloom, Splash, Dynamo, Wanted 2, Disarm (the opponents laid no tiles). Below 0: Jinx. Lasting the whole fight is worth about 1.5 times 3 rounds; once is worth about the same as 3 rounds.
