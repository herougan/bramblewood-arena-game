# Screens of other card games: what sits where

**Question:** on the home, map, collection, deck editor, card detail, shop, pack opening, battle, results and profile of the best card games, what sits where, how much is on screen, and what is the one main action?

**How far to trust a line** (all dated 2026-12-30)
- **[read]** I opened the page through a fetch tool that answers questions about it. I saw its answer, not the raw page.
- **[earlier]** checked by an earlier package of ours; the source is in `.claude/skills/ui-craft/references.md`.
- **[title]** only a search result's title and link were seen. The link is where to look; it proves nothing yet.
- **[memory]** nobody checked it. A wireframe drawn from memory says so on the board.

Page reading stopped after 11 pages (it asked the owner for a click), and an agent's web search shows only titles and links. The coordinator's search shows page text: see `ui-screens-extracts.md` for Slay the Spire, Balatro, Clash Royale and MTG Arena.

## What we found

**Home and menu**
- Clash Royale [read]: one prominent Battle button; reward chests with their timers on the same screen; a bottom bar; cards, shop and social each one tap away; the trophy road shows the next milestones. https://www.gamegrin.com/articles/what-can-online-apps-learn-from-clash-royales-user-interface
- Marvel Snap [read, as of May 2023]: a strip of season news sits right above Play, so news is seen without a pop-up. https://www.deconstructoroffun.com/blog/2023/5/23/marvel-snap-the-definitive-deconstruction
- Hearthstone, 2021 menu [read]: three big doors (Hearthstone, Battlegrounds, Mercenaries) and a Modes button holding four more. https://outof.games/news/3578-hearthstones-main-menu-gets-an-overhaul-play-is-now-hearthstone-battlegrounds-out-of-beta-mercenaries-joins-the-fun/
- Hearthstone's interface is a physical box with trays [earlier].

**Shop**
- Hearthstone's rework [read]: main groups down the left, sub-tabs across the top, less scrolling; it answered complaints that things were hard to find. https://outof.games/news/6855-hearthstones-shop-gets-a-major-rework-which-includes-less-scrolling-via-categories/
- Marvel Snap [read, 2023]: one long scroll of six sections, daily offers first. Same link as above.

**Collection, deck editor, card detail**
- Marvel Snap [read, 2023]: decks are made inside the collection page; + starts one; tapping a card in the deck offers to remove it; a pasted deck code still opens when cards are missing, and marks them. A card's upgrade changes only its look, up to six steps.
- Hearthstone collection manager [title]: https://hearthstone.wiki.gg/wiki/Collection_manager · MTG Arena [title]: https://mtgazone.com/using-arena-interface-and-add-ons/ · Runeterra [title]: https://wiki.leagueoflegends.com/en-us/LoR:Collection

**Battle**
- Legends of Runeterra [read]: hand at the bottom (up to 10), mana by the hand, one icon for who attacks this turn, up to 6 units in a line, a log of the last plays. https://www.gamepressure.com/legends-of-runeterra/user-interface/zecf3b · https://www.ludo.guide/guide/legends-of-runeterra/understanding-the-ui (a weaker source)
- Marvel Snap [read]: one card type, three places, six turns; the places open one by one, left to right, over turns 1 to 3. https://developer.apple.com/news/?id=sosm2p7q
- Slay the Spire: an icon over each enemy tells its next move, with the damage [earlier].

**Results**
- Marvel Snap [read]: leaving a lost match shows "Escaped!"; Ben Brode says the word takes the sting out. Same Apple link.
- Balatro: several small signals stack when points are counted [earlier]. End of round [title]: https://balatrowiki.org/w/End_of_round

**Map**
- Slay the Spire map [title]: https://slaythespire.wiki.gg/wiki/Map_Locations · its sequel redesigned its map in a patch [title]: https://www.pcgamesn.com/slay-the-spire-2/patch-notes-regent-buffs

## What failed for others
- **Vague umbrella names.** Players mocked a button called "Hearthstone" inside Hearthstone, and could not guess what "Modes" holds, because two big modes were not in it [read]. https://us.forums.blizzard.com/en/hearthstone/t/hearthstone-ui-disorganized-and-bloated/103027
- **No visible skip for many packs.** The same thread: opening a pile of packs turns tedious, and the shortcut has to be found by luck [read].
- **Pop-ups that push** features and offers, one after another [read, same thread].
- **Four doors as a ceiling:** a menu with fixed big doors has no room when a new mode comes [read, player comments on the 2021 menu].

## What it means for us
1. Home: one Fight button and the timers that bring a player back (egg, chest, raid) on the same screen, not behind More.
2. Every group name must pass one question: "what do you expect in here?" Notice Board, Market, Library pass better than More or Modes. Everything of a kind is inside, no exceptions.
3. News is a strip above the main button, never a pop-up.
4. Shop: groups first (Packs, Items, Looks), at most one screen of scroll per group. On PC the groups go down the left.
5. Pack opening: a visible Skip from the first pack. Ours shows Skip and Open all only for bundles (`arena_app.js`, the pack opener's own comment).
6. Defeat: name what was gained and give a next step. "Escaped!" is a word choice, not a feature.
7. Battle: turn owner, resources and hand sit together at the bottom.

## Not found
- Game UI Database refuses automated reading (its robots rule), so none of its screens were used. Interface In Game: no search result.
- No layout source for Monster Train and Inscryption: left off the boards.
- No source for profile pages, and none for how many things each game shows on a screen; counts on the boards are ours, for our own pages only.
- Unread: Hearthstone's GDC talks (video, nothing about layout in the articles), https://medium.com/n3twork/choreographed-emotion-6-steps-to-a-great-card-reveal-ux-a6e6bb8487dd, the first to read when page reading is allowed again.

## Deck editors (2027-01-01, package EDITOR2)
Search result titles and links only for the new searches (no page text read), so they point at problems, not at layouts.
- Marvel Snap [read earlier, above]: the deck is built inside the collection page; tapping a card in the deck offers Remove.
- MTG Arena, player requests (titles): let the deck list be minimised on a phone; use the screen space better. https://feedback.wizards.com/forums/918667-mtg-arena-bugs-product-suggestions/suggestions/49303730-allow-mobile-deckbuilding-to-minimize-decklist · https://feedback.wizards.com/forums/918667-mtg-arena-bugs-product-suggestions/suggestions/46598554-ux-improvemenrt-optimize-use-of-screen-space
- Hearthstone, player complaint (title): the interface is disorganised and bloated. https://us.forums.blizzard.com/en/hearthstone/t/hearthstone-ui-disorganized-and-bloated/103027
- Further reading, unread: https://gamasutra.com/design/designing-for-deck-building-in-video-games · https://discover.therookies.co/2020/02/24/game-design-ux-best-practices-detailed-breakdown-of-clash-royale/ · https://www.gamepressure.com/legends-of-runeterra/user-interface/zecf3b
- Not found: a sourced layout for Legends of Runeterra's or Balatro's deck view.

For us: the pool is the work, the deck is the status. The deck shrinks to one strip that stays, the header cards shrink, and no second row of controls stands above the pool.
