# A village as the main menu

**Question:** how do games use a town as their menu, when do its places open, and how is a pixel scene built from pieces without seams?

## What we found (read 2026-12-30, search extracts; open the pages for more)
- Hearthstone Mercenaries: the Village is the hub and the first screen of the mode; it looks like a pop-up book. The Workshop is the only place at first, the rest are empty plots built from there. https://hearthstone.blizzard.com/en-us/blog/23707669/ · https://hearthstone.wiki.gg/wiki/Mercenaries/Village · https://hearthstone.wiki.gg/wiki/Mercenaries/Workshop
- Its upgrades are permanent, so the player watches the village grow; an upgrade changes the building's look and what it does. https://www.hearthpwn.com/news/8527-tour-the-mercenaries-village-and-collection
- Basic buildings are free; some gates cost Gold (PvP 100, task slots 200 and 400, Heroic 200: 900 in all). https://www.hearthstonetopdecks.com/hearthstone-mercenaries-village-guide/
- Darkest Dungeon: the Hamlet starts squalid and is restored with things brought home from the dungeons; it is where you prepare the next trip, not only a menu. https://darkestdungeon.fandom.com (Hamlet) · https://www.theregister.com/2019/07/26/darkest_dungeon/
- The sequel dropped the hamlet; its absence is a complaint players name. https://steamcommunity.com/app/1940340/discussions/0/3830918083267104058
- Pixel scenes: one pixel size for everything; mixed sizes in one picture look wrong at once. https://www.moddb.com/features/guard-duty-a-development-retrospective-dev-diary-4 · https://www.sprite-ai.art/blog/pixel-art-backgrounds
- One light source for the whole scene, chosen before any object. https://www.adobe.com/uk/products/firefly/discover/pixel-art-colour-palette.html
- Depth: detail falls with distance; the far layer is two-tone shapes with no inner detail. https://freegamesprites.com/ar/news/pixel-art-scene-depth-composition-tricks
- Several simple layers beat one or two very detailed ones. https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles

## What failed for others
- Blizzard itself wrote that the Village's buildings needed systems worth caring about after launch: a pretty place with nothing to do is not enough. https://playhearthstone.com/news/23743654
- Hearthstone players complain of many clicks to do anything and of pop-up spam. https://us.forums.blizzard.com/en/hearthstone/t/hearthstone-ui-disorganized-and-bloated/103027

## What went wrong in ours (art/village/scene.webp, 1600 x 900, made 12-25)
- It is a collage of five older pictures. The volcano is cut by a straight edge (x 350) and its foot is a flat line on the sea: that is his "mountain where it should be ocean". The cliff and the headland dissolve in dots over the grass.
- Three pixel sizes in one picture (volcano coarse, headland middle, cliff and waterfall fine) and two lights (sun behind, cliff lit from the left).
- Cold violet sky and strong green beside cream and brown bars: the colours never meet.

## What it means for us
1. **The ground is one picture; everything that stands on it is a piece.** No terrain is ever joined to other terrain.
2. One pixel grid (344 x 192 for the wide scene, shown at whole-number scale), one light (upper left, late afternoon), one palette that contains the bars' own creams and browns.
3. Each piece is cut out with its own foot and shadow, an anchor point and a layer number, so a layout is a small list, and he can rearrange it.
4. Places open one by one from fights, as empty plots first; opening is free; a place opens only with something to do in it.
5. Next fight stays one tap; every place at most two taps; no pop-ups on arrival.

## What we learned (VILLAGE1, 2026-12-30, from our own layout and check)
- With pieces of about 60 px, 8 named places fit a phone window (17 pieces fully grown) and a PC window (18) without touching; a first arrangement of 37 pieces on a PC plate of 512 x 288 was too crowded.
- A plate seen from above has no sky, so nothing can end in mid-air; the plate must be larger than the window at the next whole scale, and the places must fit a window about three quarters of its width.
- Name tags are the tight part, not the houses. Moving them by hand fails in the next language; one rule (under the door, sideways, two lines) placed them in 13 languages at eight window sizes.
- Look at the page itself: houses drew over the open sheet and the banner (the scene's layers were not kept to themselves), and no scanner, rule check or fake page had said so.
- A landmark must be the tallest thing around it, or it reads as a toy: the lighthouse got more stripes (same pixels), the statue a smaller plinth.
- Paths are drawn from the road to each open door, not painted on the plate: a painted path would lead to a house that is not there yet.

## The notice board (searched 2027-01-01; eight searches gave titles and links only, no text: what a title says itself is used, the rest is to read)
- Players of Star Wars: Galaxy of Heroes ask, in two threads of their own, for one button that claims all daily objectives. https://forums.ea.com/discussions/swgoh-general-discussion-en/feature-request-claim-all-button-for-objectives-please/5007187 · https://forums.ea.com/discussions/swgoh-general-discussion-en/add-claim-all-button-for-daily-objectives/13366482
- Mercenaries keeps its tasks in one building of the village, the Campfire. https://hearthstone.wiki.gg/wiki/Mercenaries/Campfire
- To read: Stardew Valley's Help Wanted and Special Orders boards https://stardewvalleywiki.com/Help_Wanted · https://stardewvalleywiki.com/Special_Orders · red dots that nobody sees any more https://www.braze.com/resources/articles/beware-red-dot-badging

**From our own pages (looked at, 2027-01-01):** the Board opened two different windows, a list or the cork board, depending on its lantern. A finished favour lit the lantern but opened the wrong tab. The list put Claim one tap further than it was before the village.
**What it means for us:** one place, one window: the Board always opens the cork board, on the tab that has something. Ways that lead elsewhere are signs at its foot, always in view, in the order they open. No "Claim all" for now: a day has five notices, the first two or three are green at the top, and each claim is its own small moment; ask again if telemetry shows people leaving claims.

## Quiet signs and marker size (VILLAGE2D, searched 2027-01-01: titles and links only, not read)
- To read: progressive disclosure on mobile https://babich.biz/blog/design-patterns-progressive-disclosure-for-mobile-apps · Apple, onboarding for games https://developer.apple.com/app-store/onboarding-for-games/
- To read: smallest touch target https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html · visual noise https://www.nngroup.com/articles/aesthetic-minimalist-design/
**What we learned (our own measure):** one gold sign is found at once in the squint test; road markers were 37 px at their smallest on a phone and are floored at 40. A picture sent to an outside critic can be scaled down: measure the page before acting on a size it names.

## To read (found by search 2026-12-30, titles only, the text did not load: not findings yet)
- Do towns that hide closed places keep new players better? https://developer.apple.com/app-store/onboarding-for-games/ · https://create.roblox.com/docs/en-us/production/game-design/onboarding · https://80.lv/articles/how-to-solve-player-drop-off-in-modern-mobile-game-design
