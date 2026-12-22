# Owner message 2026-12-23 07:37 (verbatim): battle fixes, UI picks, roguelite v0.2

Recorded verbatim. Items and packages: docs/action-items.md, section "📌 Now", lines starting "OWNER1223".

---

1. Settings doesnt open anything now.
2. Cards in hand should look same size. It's okay if it overlaps with battlefield. Centre it with battlefield too. When mouse is over the battlefield and onwards, hand cards retreat a little. When mouse is on the hand, it goes up abit. For mobile, this feature happens when the player is touching a card in the hand. Otherwise, its at neutral position, and during battle, the hand is retreated.
3. Field vfx sometmes goes over the card, then under the card. Make it consistent. My thoughts, always below the card. Those vfx over the card are more heavily vetted, to not obscure the card too much. For example, a gentle cloud opacity moving across the field is ok. The cloud opacities below the cards can be stronger.
4. Max zoom: Set some max zoom for the game. As it approaches the max zoom, zooming out slows down, more and more units get 'covered'. Untill the max zoom of capturing just enough for 9 units from left to right in a row.


UI Choices:

Home: I like 1A: Stack of three (PC). Then the analogue for mobile. But improve from this design and spawn 10 more designs based on this design. I think it will be extra interesting for the right list to be dynamic, based on what you would likely want to do next. (Also, for dailies, that page will prob be its own page - skipping to those daily dungeons or missions directly - like showing daily quests directly, without seeing the other quests)

Conquest Map: I like a mix of 20c, 12-18c "boss as...", 20b (path sometimes traces the circumference) (And their PC equivalent) but using the new maps like caves & alcove's. 

Battle Board: Currently, I don't like that the Brambles are hidden away - they should be as 'big'. I like 21.1 for PC, and 21.1 for mobile, but battlefield cards need high prominence. Remove the strange rectangle in between them. That central area - can contain important pips and info, justify outwards. Anyway, we have to think on how to present Brambles in this format.

Deck list: 22.4 (Mobile) is nice. Similar for PC. The swipe actions are good. Delete and share is sufficient. But it should show the bramble as one of the 4 cards. Don't need to put a circle around the star.

Deck editor: Generally clean UI you've shown, with existing cards in deck - edit, and suggested swap. But no UI on how to search for new cards. I think for information, there can be a toggle button to include a stats section. Default off. This section would go above the deck's cards section. The UI ones where the cards being considered are in big-view are the best. For suggest-swap, we dont have an AI LLM engine local yet, so it should be a simple swap. (Unless you can programmatically do it)

Card detail (pop up) - (codex) shows the original stats of the card, levels toggleable (up to your max ever unlocked for that card. Otherwise, it usually shows that card's exact stats. AKA there's two card details - generic card detail, and specific card detail. One is of cards of that name, one is THAT card specifically, that you own.
Card detail (battle) - shows the original stats of that card by the opponent, including socket, levels, alt-art etc.
My favourite is if we can improve the original. the new ones don't look as good. I think that can be a super focused card detail like Codex.12-18.D, but not needed for now. E is quite nice for quick-viewing. For example, better centering for mobile view, and don't need to always surround elements with a box.
Also, there's a more focused 'enhanced' card detail page right - like when opening boosters. The one where you can spin the card. I think for the normal card detail, clicking the card flips it slowly (w/ the shaders working), no need for spin and flip buttons.
Note. the comments like "2026-10-19 retune...." is not needed.

7. Codex Cards: I like the current way it is actually.
8. Codex Skills: Current one is better. Though I like the simplicity of 1. A-Z. So firstly, clean up the codex skills page - remove text uneeded, then in the real estate given, show only the main info needed for the skill. For more context, like parameters and expanded description, counters, combos, cards, enhancers, etc, click the skill to go into a new "Skills details" subwindow.
9. Codex Brambles: You can use 1. Grid and Filters but with the similar css as current.
You see this right, alot of 'boxes' in AI generated UI. Can remove to give more space for things to breathe, and for things to be bigger. Boxes when absolutely necessary. Use the principles of UX design to decide.

10. Codex Maps - I like 4 One map at a time.

11. Codex Hall of Fame: Not critical right now. But 1. is the best for me.

12. Shop: A cross between Pixel JRPG (but with our style) and current will be good. The huge image of the shop gives the game more cahracter.

On that note - we need to perfect dopamine cycles like opening packs, opening dungeon rewards, getting items to be used in missions or even using the items should feel satisfying, levelling up, puzzle completion, collecting quests/notices and achievements, and of course, ranking up. I might have missed some things, but things that can get the player hooked and happy are important.

13. Forge: The current one is better, but maybe we need to separate each mechanic into different sub-sub-tabs. But I like 7 too.
13A
13B
13C
13D

14 Nest. I like 1. Nest Scene. But the background will be more appropriate and change based on teh chosen nesting ground e.g. mountains
We have to think about how it would expand from 1-2 to 6 or even more.

15. Inventory is not that key. I feel like it should never be a full page, but instead, expanded slightly if clicked. Clicking on each item reveals a item detail window. Anyway our current window is best.
We can take the current rough form and improve it based on the best practices, like some of the methods we used for 1-14. For example, maybe there can be a more exciting background, less text, less squares etc.

16. I like 5. Favourite Card the most. Except, it's the profile card, containing the player icon, card background, overall background, etc. Then the options can be selected below. "How others see you" can be upon clicking the profile card preview.
You can choose the achievement badges you want to be displayed.

17. a mix of 1. podium and 2. tier ladder. Also the concept of grouping every month - compete with people in your tier, but there also being a global leader board. 2. needs to improve as the UI is boring - not many pictures, and art looks so similar. No visible rewards or icons that bring dopamine. Like e.g. clear big rewards for the next tier to be collected on first unlock (for this season)

18. Nothing here hits yet, but recall our village map exploration - it would be something like that. At the start, a very small (non navigable, cause its just one map, no space to move) map, But in the end, a big map where you can use your fingers to scroll around.

19. Maybe 4. One raid at a time is the best - but the UI still needs building. evolve upon this. Each Raid is a big thing - making it into a carousel slider risks it being undermined. So we have to improve the UI somehow.

20.  5. grid based, but not in card format. Can be square format or 2 columns of rows format (depending on screen size). Needs description. Has tiers and rewards, which you can filter by.

(Side comment. Sub-nav at bottom - can we make it very slightly smaller? same for small nav/info bar at the top)

21. I think tutorial can stay as is, but make the field less boring - but somehow clear that its still a tutorial

Something we have to think deeply about is how to frame our main menu at outer menus. Is it a "Play" to go in? How do they access the roguelite? Is it locked unless they pay? Is it always clickable "Exploration" (RPG mode) and "Ascend" (roguelite mode) - inside ascend, it's Play Demo. (Pay 9.99 USD to play non demo)

"Roguelite — Basic System v0.2
1. Artefacts
Target: 100+
Tier	Rarities	Target
T1	Starter, Common, Uncommon	30+
T2	Rare, Very Rare, Super Rare	25+
T3	Epic, Heroic, Unique	20+
T4	Legendary, Mythic	15+
T5	Ancient and above	10+
Total		100+
2. Six known activities
Activity	Options per visit	Option pool
Laboratory	2	10+ distinct options
Forge	3	10+ distinct options
Altar	2	10+ distinct options
Campfire	2 of 3 + guaranteed healing	3 additional options
Shop	Variable	Random services and card stock
Temple	To determine	Enhances the fields
3. Activity options
Shop
Service	Availability
Reduce minimum deck size	Random
Destroy a card	Definite
Purchase at least 3 cards	Definite
Purchase another 3 cards	Random
Forge
Service	Availability
Upgrade a random Bramble stat	Random
Upgrade card stats	To define
Apply Tech augmentation	To define
Remove or replace Tech augmentation	To define
Apply conventional enhancement	To define
Altar
Option	Description
Bestow	Bestow an effect or enhancement
Sacrifice	Sacrifice something for a benefit
Consume	Consume something to empower another
Campfire
- Guaranteed: Heal Bramble.
- Additional options: 2 selected from a pool of 3.
Laboratory
- 2 options selected from a pool of 10+.
Field Enhancer
- Enhances field properties.
- Potential targets: terrain, environmental effects, field-wide buffs, hazards, deployment conditions.
4. Editable targets
1. Deck properties
2. Bramble
3. Cards in the deck
4. Player herself
5. Field effects
"

Work on all these items once the tokens come back. We'll use the free reset before Dec 25
