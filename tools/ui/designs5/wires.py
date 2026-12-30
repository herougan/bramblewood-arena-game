"""2026-12-30 (package DESIGNS5): other games' screens as our own grey wireframes: boxes and pins, no picture, logo or text of theirs.
Box: (x, y, w, h in % of the screen, kind, what it is). Kinds: main (the one main action), art, box, row.
how: where the parts and the places come from. "read" = page read on 2026-12-30 (docs/knowledge/ui-screens-card-games.md), "extract" = page text
shown by search (docs/knowledge/ui-screens-extracts.md), "memory" = not checked."""
GG = 'https://www.gamegrin.com/articles/what-can-online-apps-learn-from-clash-royales-user-interface'
DOF = 'https://www.deconstructoroffun.com/blog/2023/5/23/marvel-snap-the-definitive-deconstruction'
W = {
 'home': [
  dict(game='Clash Royale', shape='phone', how='Parts: read. Exact places: from memory.', link=GG, boxes=[
    (0, 0, 100, 9, 'box', 'Name, level, money'), (8, 12, 84, 34, 'art', 'The arena you are in'), (8, 48, 84, 9, 'box', 'Trophy road: next milestones and what they give'), (22, 60, 56, 12, 'main', 'Battle: one prominent button'), (4, 75, 92, 14, 'row4', 'Reward chests with their timers'), (0, 91, 100, 9, 'row5', 'Bottom bar: shop, cards, social, one tap each')]),
  dict(game='Marvel Snap', shape='phone', how='News above Play: read (2023). The rest: from memory.', link=DOF, boxes=[
    (0, 0, 100, 8, 'box', 'Level and money'), (5, 11, 90, 30, 'art', 'The season\'s picture'), (5, 44, 90, 12, 'box', 'News strip: season, new cards, today\'s special place'), (18, 60, 64, 13, 'main', 'Play, right under the news'), (5, 77, 90, 10, 'box', 'Missions'), (0, 91, 100, 9, 'row5', 'Bottom bar')]),
  dict(game='MTG Arena', shape='pc', how='All four: search extract.', link='https://draftsim.com/?p=131824', boxes=[
    (0, 0, 62, 10, 'row5', 'Tabs, top left: Profile, Decks, Packs, Store, Mastery'), (10, 17, 62, 50, 'art', 'News in the middle'), (4, 76, 60, 18, 'row4', 'Quests and win rewards along the bottom'), (76, 78, 21, 15, 'main', 'Play, bottom right: opens a pane on the right')])],
 'map': [
  dict(game='Slay the Spire', shape='phone', how='From memory, not checked.', link='https://slaythespire.wiki.gg/wiki/Map_Locations', boxes=[
    (0, 0, 100, 8, 'box', 'Health, money, potions'), (34, 11, 32, 13, 'main', 'The boss at the top, visible from the first step'), (8, 27, 70, 64, 'path', 'Every stop up to the boss, as icons on forking paths'), (80, 34, 17, 40, 'box', 'Legend: what each icon means')]),
  dict(game='Clash Royale, trophy road', shape='phone', how='Milestones with rewards: read. Places: from memory.', link=GG, boxes=[
    (0, 0, 100, 9, 'box', 'Where you stand, in trophies'), (44, 14, 12, 74, 'box', 'One line with your place on it'), (60, 18, 34, 14, 'box', 'Next milestone: the reward is drawn on it'), (6, 40, 34, 14, 'box', 'The one after that, visible already'), (60, 62, 34, 14, 'main', 'A reward to claim')])],
 'codex': [
  dict(game='Clash Royale, cards', shape='phone', how='Card face and "Use": search extract. Places: from memory.', link='https://medium.com/@abhay_jain/clash-royale-an-overview-fc0a9368af12', boxes=[
    (4, 5, 92, 34, 'grid42', 'Your battle deck stays on the page'), (4, 42, 92, 6, 'box', 'Average cost, sort'), (4, 51, 92, 38, 'grid43', 'All cards: picture, cost top left, level at the foot'), (0, 91, 100, 9, 'row5', 'Bottom bar')]),
  dict(game='Hearthstone, collection', shape='pc', how='From memory, not checked.', link='https://hearthstone.wiki.gg/wiki/Collection_manager', boxes=[
    (3, 3, 66, 9, 'row5', 'Chapters as tabs on the book'), (3, 14, 68, 68, 'grid42', 'One open page: eight big cards'), (74, 3, 23, 80, 'list', 'Your decks, always beside the book'), (3, 86, 68, 11, 'row5', 'Cost filter and search, under the page')])],
 'editor': [
  dict(game='Marvel Snap', shape='phone', how='Deck inside the collection, "+", tap to remove, code: read (2023). Places: from memory.', link=DOF, boxes=[
    (4, 3, 92, 7, 'box', 'Deck name'), (4, 12, 92, 32, 'grid43', 'The deck as pictures; tap one to take it out'), (4, 47, 92, 8, 'box', 'Search and filters'), (4, 57, 92, 32, 'grid43', 'All cards on the same page; tap to add'), (22, 91, 56, 8, 'main', 'Done')]),
  dict(game='Hearthstone', shape='pc', how='From memory, not checked.', link='https://hearthstone.wiki.gg/wiki/Collection_manager', boxes=[
    (3, 4, 66, 78, 'grid42', 'Cards to add, big'), (73, 4, 24, 78, 'list', 'The deck as thin rows: cost, name, how many'), (73, 85, 24, 11, 'main', 'Count and Done'), (3, 86, 66, 10, 'row5', 'Cost filter and search')])],
 'detail': [
  dict(game='Marvel Snap', shape='phone', how='An upgrade changes only the look, six steps: read (2023). Places: from memory.', link=DOF, boxes=[
    (18, 8, 64, 42, 'art', 'The card, big, alone on the screen'), (10, 53, 80, 8, 'row5', 'Six steps of the same card'), (20, 65, 60, 10, 'main', 'Upgrade, with its price on the button'), (6, 80, 88, 14, 'row4', 'Other looks of this card')]),
  dict(game='Clash Royale', shape='phone', how='From memory, not checked.', link=GG, boxes=[
    (6, 8, 34, 24, 'art', 'The card with its level bar'), (43, 8, 51, 24, 'box', 'One or two lines on what it does'), (6, 36, 88, 38, 'grid24', 'Its numbers, one per box'), (24, 79, 52, 10, 'main', 'Upgrade, with the price')])],
 'shop': [
  dict(game='Hearthstone, new shop', shape='pc', how='Groups on the left, sub-tabs on top: read. The rest: from memory.', link='https://outof.games/news/6855-hearthstones-shop-gets-a-major-rework-which-includes-less-scrolling-via-categories/', boxes=[
    (2, 6, 20, 88, 'list', 'Groups down the left side'), (25, 6, 72, 10, 'row4', 'Sub-tabs of the chosen group'), (25, 20, 34, 72, 'art', 'One big offer'), (62, 20, 35, 72, 'grid22', 'The rest of the group, without a long scroll')]),
  dict(game='Marvel Snap', shape='phone', how='Order and contents: read (2023). Places: from memory.', link=DOF, boxes=[
    (0, 0, 100, 8, 'box', 'What you own'), (5, 11, 90, 28, 'grid32', 'Daily offers first: six looks for cards you have'), (5, 42, 90, 16, 'row3', 'Fast upgrades: three cards, new every eight hours'), (5, 61, 90, 13, 'main', 'Credits: 50 free each day'), (5, 77, 90, 11, 'row4', 'Gold for money, last')])],
 'pack': [
  dict(game='Hearthstone', shape='pc', how='Complaint about skipping: read. Places: from memory.', link='https://us.forums.blizzard.com/en/hearthstone/t/hearthstone-ui-disorganized-and-bloated/103027', boxes=[
    (3, 12, 18, 74, 'list', 'Your packs, with how many'), (27, 8, 70, 80, 'ring', 'Five cards face down; you turn each one'), (52, 40, 20, 16, 'main', 'Done, in the middle, after the last card')]),
  dict(game='Clash Royale, chest', shape='phone', how='From memory, not checked.', link='https://www.gamedeveloper.com/business/deconstructing-clash-royale', boxes=[
    (30, 68, 40, 18, 'art', 'The chest, with how many are left'), (24, 18, 52, 34, 'main', 'One card at a time, big'), (10, 56, 80, 8, 'box', 'How many you now have, and how many to the next level'), (0, 90, 100, 10, 'box', 'Tap anywhere for the next one')])],
 'fight': [
  dict(game='Slay the Spire', shape='pc', how='All: search extract.', link='https://pixeltwelve.com/guides/slay-the-spire-beginner-guide-combat-screen-cards', boxes=[
    (0, 0, 100, 8, 'box', 'Your Health and items'), (14, 28, 18, 34, 'art', 'You, with Health under you'), (64, 28, 20, 34, 'art', 'The enemy, with Health under it'), (69, 13, 10, 11, 'box', 'What it will do next, over its head'), (3, 68, 11, 16, 'box', 'Energy, lower left'), (22, 70, 54, 28, 'row5', 'Hand along the bottom'), (82, 70, 16, 12, 'main', 'End Turn, lower right')]),
  dict(game='Legends of Runeterra', shape='pc', how='Parts: read. Places: hand and mana read, others from memory.', link='https://www.gamepressure.com/legends-of-runeterra/user-interface/zecf3b', boxes=[
    (3, 38, 9, 20, 'box', 'What each side defends (20)'), (20, 22, 60, 18, 'row5', 'Their line, six at most'), (20, 46, 60, 18, 'row5', 'Your line, six at most'), (87, 40, 10, 16, 'main', 'One round button: whose turn, attack or pass'), (74, 70, 14, 12, 'box', 'Mana, by the hand'), (22, 74, 50, 24, 'row5', 'Hand, bottom, ten at most'), (0, 20, 3, 50, 'box', 'Log of the last plays')]),
  dict(game='Marvel Snap', shape='phone', how='Three places, six turns: read. Places: from memory.', link='https://developer.apple.com/news/?id=sosm2p7q', boxes=[
    (2, 14, 96, 20, 'row3', 'Their cards at three places'), (2, 36, 96, 14, 'row3', 'The three places; they open one by one'), (2, 52, 96, 20, 'row3', 'Your cards'), (4, 75, 92, 14, 'row5', 'Hand'), (38, 91, 24, 8, 'box', 'Energy'), (68, 91, 30, 8, 'main', 'End turn, with the turn number')])],
 'reward': [
  dict(game='Balatro', shape='pc', how='Left bar and one-by-one counting: search extract. The bill: from memory.', link='https://www.techradar.com/gaming/balatro-review', boxes=[
    (2, 4, 22, 92, 'box', 'The score stays in a bar on the left'), (30, 14, 64, 52, 'list', 'Why you got it: one source after the other'), (30, 70, 30, 12, 'box', 'The total, last'), (64, 70, 30, 12, 'main', 'Take it and go on')]),
  dict(game='Marvel Snap', shape='phone', how='"Escaped!": read. The rest: from memory.', link='https://developer.apple.com/news/?id=sosm2p7q', boxes=[
    (8, 10, 84, 14, 'art', 'One big word. Leaving a lost match is called an escape, not a defeat'), (24, 30, 52, 18, 'box', 'What you won or lost'), (8, 53, 84, 18, 'row4', 'What it moved: rank, missions, card parts'), (20, 82, 60, 11, 'main', 'Next')])],
}
