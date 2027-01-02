# The Codex as a book, and the way pages open (2026-12-31, for VISUI1 and TRANSIT1)

**Question:** what makes a card collection feel like a thing you own and want to fill, and how long may a page take to open?
Read as search extracts only (no page opened whole) unless marked otherwise.

## Collections
- **Hearthstone's collection** has a tab per class at the top, a cost row at the foot, search at the bottom; inside a tab the cards run by cost. A tab with nothing to show for the current filter is left out; the others keep their order. https://hearthstone.wiki.gg/wiki/Collection_Manager
- Its team chose things that look physical over flat panels, because keys, card backs and packs then felt worth more; an "Adventure Book" was one of the early ideas. (GDC 2015, Derek Sakamoto, notes) https://www.mmo-champion.com/content/4753-Mar-4-Hotfixes-Level-100-Neutral-Pandaren-Hearthstone-at-GDC-Blue-Tweets-NerfNow · talk: https://www.gdcvault.com/play/1022036/
- **Pokemon TCG Pocket** can show the empty places: a missing card is its number on a grey pocket, found only after switching the view; a reviewer asked for it to be easier to find. https://kotaku.com/pokemon-tcg-pocket-wishlist-cards-wonder-pick-1851704678
- What reviewers missed there: a binder that looks like a binder, and a page that is not glaring white. https://www.rpgfan.com/review/pokemon-trading-card-game-pocket/ · binders of 30 cards felt too small. https://kotaku.com/pokemon-tcg-pocket-premium-pass-ui-features-1851705873/7
- **Hollow Knight's journal:** a creature gets its entry when it is beaten, and a second part, notes on how to fight it, after more wins. The makers call filling a bestiary one of their favourite parts of any game. https://www.hollowknight.wiki/w/Hunter%27s_Journal_(Hollow_Knight)
- **Silksong** adds grey places for creatures not met yet, so the reader sees how much is left and roughly where. https://www.hollowknight.wiki/w/Hunter%27s_Journal_(Silksong)

## How long a page may take to open
- Large changes on a screen: 200-300 ms, leaving a little quicker than coming. https://nngroup.com/articles/animation-duration
- On a phone about 300 ms, entering 225, leaving 195, a full screen up to 375; over 400 feels slow. https://m1.material.io/motion/duration-easing.html
- Fast in when the player asked for it. https://web.dev/articles/asymmetric-animation-timing

## What it means for us
1. A page of the book holds **places**, not search results: every card of a map or pack has its place, an unmet one an empty pocket with its number and where it is found. Two cards on a big empty page (POLISH6) cannot happen then.
2. **Ribbons** at the edge for maps and packs, in the road's order; one without a match for the filter goes, the rest stay where they were.
3. The page looks like paper in the game's own colours, dark mode included; never white.
4. An entry **grows**: met (picture and name), owned (numbers), used often (a note on how to play or beat it). We have barks and flavour lines to put there.
5. How much is filled stands on the page itself ("Map 3: 7 of 9"), not in a menu.
6. A page turn takes 225-300 ms, once per tap, and a second tap during it goes straight on; reduced motion cross-fades. The sound is short and quiet.
7. Looking for one card must stay as quick as today: search and filters open the plain grid.

## Added 2027-01-02 (CODEX5), titles and links only: no page was read
- Animal Crossing's museum: https://kotaku.com/i-love-animal-crossing-new-horizons-museum-1842798339 · https://sourcegaming.info/2023/03/20/center-stage-the-museum-animal-crossing-series/
- Pokemon TCG Pocket, seeing missing cards: https://win.gg/how-to-see-missing-cards-pokemon-tcg-pocket/
- Marvel Snap's collection level: https://marvelsnap.com/?p=90269
- Goal gradient and endowed progress: https://uxdesign.cc/the-power-of-perceived-progress-motivating-users-through-design-e91b1957266b
What we did with it: sets by default; one line on top with the cards left to the next Collection level and the next missing card; held cards first, missing ones a quiet silhouette with one line.
What we learned (2027-01-02): sets by default opened no slower than the old All view (390 px first frame 1185 -> 1035 ms at 4x CPU): fewer cards stand on the first page. Not measured: whether players fill sets more.
