#!/usr/bin/env python3
"""2027-01-02 (package UIFUSE1, owner 18:24 "All your UI suggestions so far, please fuse into one artefact"): the older design files as numbered boards of the master canvas.
The numbers 119 to 238 follow the order of BOARDS below and never change: never add, move or drop a row; a new design is a late board in designs6.py (239 on).
    python3 tools/ui/designs6.py build && python3 /home/claude/d/join.py    # the boards 1-118 and newer, pictures inside the files
    python3 tools/ui/designs6_older.py                                      # then this: older boards, start page, canvas.json
Pictures: $UIFUSE/shots/<file>/<board>.webp (rendered from the old canvases by $UIFUSE/render.py). Output: /home/claude/d/p. Nothing here publishes."""
import base64, html, io, json, os, re, sys
from PIL import Image
U = os.environ.get('UIFUSE', '/home/claude/uifuse'); OUT = os.environ.get('D6OUT', '/home/claude/d/p')
W, PAD, IN, FIRST = 1680, 32, 1616, 119
esc = html.escape
OPEN, BUILT, GONE, SOME = 'open', 'built', 'replaced', 'part'
LOOK = {OPEN: ('Still open', '#c41470'), BUILT: ('Built', '#2f6b3a'), GONE: ('Replaced', '#665240'), SOME: ('Partly built', '#8a5a00')}
C = {k: json.load(open(f'{U}/old/{k}/canvas.json'))['boards'] for k in ('r3', 'r4', 'every', 'page', 'lay', 'nav', 'yv')}
FILES = dict(r3='round 3 (23 and 24 December)', r4='round 4 (25 December)', every='every screen (17 to 23 December)', page='page designs (14 to 17 December)',
             lay='UI layouts (9 December)', nav='navigation mockups (3 December)', yv='Your village (11 to 13 December)', bv='Bramblewood village (30 December)')

def cap(k, n):
    if k == 'bv': return {'phone': 'Phone', 'pc': 'Computer'}[n]
    t = C[k][n + '.dc.html'].get('title') or n if k in C and n + '.dc.html' in C[k] else n
    return re.sub(r'^D3 (· )?', '', re.sub(r'\s*\((phone|PC|phone, both kinds)\)$', '', t))
def short(t, tw):
    "two caption lines: cut a long title at its last natural break"
    n = tw // 5 + 6
    if len(t) <= n: return t
    cuts = [m.start() for m in re.finditer(r'[:;,(·]| and ', t) if 18 < m.start() <= n]
    return t[:cuts[-1]].strip() if cuts else t[:n].rsplit(' ', 1)[0] + ' …'
def g(k, *names, w=None):
    """names: 'x-1..6-m' spans numbers, with the padding of the first one"""
    out = []
    for n in names:
        m = re.match(r'(.*?)(\d+)\.\.(\d+)(.*)$', n)
        for x in ([f'{m[1]}{i:0{len(m[2])}d}{m[4]}' for i in range(int(m[2]), int(m[3]) + 1)] if m else [n]):
            if x + '.dc.html' in C.get(k, {}) or k == 'bv': out.append((k, x, w))
    return out
B = lambda title, line, st, where, *pics, say=None: dict(title=title, line=line, st=st, where=where, pics=[p for q in pics for p in q], say=say)

V1 = 'Board 1: the village is the main menu since 31 December.'
EXP = 'The Expedition got its own look on 30 December (boards 15 and 16), and its moments on 2 January (board 107).'
BOARDS = [
 ('old-look', 'Older: whole look', 'whole game', [
  B('Getting around: tabs below, or one bar on top', 'The first navigation mockups: the map, the home page and the fight with its buttons in different places.', BUILT, 'Tabs at the bottom on a phone, a rail at the left on a computer (the bars in boards 56 and 57).', g('nav', 'Main', 'OptionA-Map', 'OptionB-Map', 'OptionA-Home', 'Fight-Now', 'Fight-BottomBar', 'Fight-MoreSheet', 'Fight-MergedStrip')),
  B('Every screen with that navigation', 'The same idea on a phone and on a computer.', GONE, 'Each screen was designed again after this; see the other older pages.', g('nav', 'Sheet-Phone', 'Sheet-PC', w=800)),
  B('Whole look 1: Thumb Dock', 'Everything you tap sits under your thumb.', BUILT, 'The bar at the bottom of the game is this one.', g('lay', 'Main', 'dock-battle', 'dock-codex', 'dock-deck', w=392), g('lay', 'dock-pc')),
  B('Whole look 2: Trail Ring', 'One round button opens a ring of places.', GONE, V1, g('lay', 'ring-map', 'ring-battle', 'ring-codex', 'ring-deck', w=392), g('lay', 'ring-pc')),
  B('Whole look 3: Field Journal', 'The game as a naturalist\'s book.', SOME, 'The Codex became a book (boards 5 and 116); the other pages did not.', g('lay', 'journal-map', 'journal-battle', 'journal-codex', 'journal-deck', w=392), g('lay', 'journal-pc')),
  B('Whole look 4: Rail and Sheet', 'A thin rail of places and a sheet that slides up.', SOME, 'The rail is in the game on wide screens.', g('lay', 'rail-map', 'rail-battle', 'rail-codex', 'rail-deck', w=392), g('lay', 'rail-ipad')),
  B('Whole look 5: Camp Hub', 'Your camp is the menu; each thing in it is a page.', GONE, V1 + ' The same idea, as a village.', g('lay', 'camp-home', 'camp-battle', 'camp-codex', 'camp-deck', w=392), g('lay', 'camp-pc')),
  B('Whole look 6: Card Table', 'Everything lies on one wooden table.', GONE, V1 + ' Not picked, not built.', g('lay', 'table-map', 'table-battle', 'table-codex', 'table-deck', w=392), g('lay', 'table-pc')),
  B('A style test: as rich as it gets', 'Stone, wood, wax and gold on twelve screens.', GONE, 'From this test you picked only the pixel shop (board %(px)s).', g('every', *['d-%s-mx' % x for x in 'home map battle decks editor detail cards shop forge nest profile exmap'.split()])),
  B('A style test: neon', 'The same twelve screens in neon.', GONE, 'From this test you picked only the pixel shop (board %(px)s).', g('every', *['d-%s-cy' % x for x in 'home map battle decks editor detail cards shop forge nest profile exmap'.split()])),
  B('A style test: old pixel role-playing game', 'The same twelve screens as an old console game.', SOME, 'You liked its shop: a big picture of the stall leads the Shop since 25 December.', g('every', *['d-%s-px' % x for x in 'home map battle decks editor detail cards shop forge nest profile exmap'.split()])),
 ]),
 ('old-village', 'Older: village and home', 'village', [
  B('Your village: the first drawings', 'Tiles you place yourself, a layered view, and a very big map.', GONE, V1 + ' Placing tiles yourself was not built.', g('yv', 'Main', 'Tiles', 'Village25', 'Grand', w=800)),
  B('The painted village you could click', 'The mock-up that became the main menu.', BUILT, V1, g('bv', 'phone', w=392), g('bv', 'pc')),
  B('Village: ten ways to build it', 'Plots, tracks, timers, builders, a town you move.', GONE, V1, g('every', 'villagev2-01..10')),
  B('Village: five looks, small and grown', 'Each picture shows day one and the grown village.', GONE, V1, g('r3', 'd3a-village-1..5-m', w=528), g('r3', 'd3a-village-1..5-pc')),
  B('Nest, village and raid together', 'Three places in one style.', GONE, 'Boards 1 and 96.', g('every', 'd2b-nest-village-raid')),
  B('Main menu: ten ways to frame it', 'You picked the third: Exploration big, Expedition beside it.', GONE, 'It was built on 23 December, then ' + V1[0].lower() + V1[1:], g('every', 'd2a-menu-sheet')),
  B('Main menu: five scenes', 'A campfire, a signpost, a crossroads, a great tree.', GONE, V1, g('r3', 'd3d-menu')),
  B('Home: the first ten', 'What the first page could lead with.', GONE, V1, g('page', 'homev2-01..10')),
  B('Home: your four picks, and one that joins them', 'Phone, then computer.', GONE, V1, g('every', 'p19-01..05-m'), g('every', 'p19-01..05-pc')),
  B('Home: five more', 'The first, a stack of three, is the one you liked.', GONE, V1, g('every', 'n-home-1..5-m'), g('every', 'n-home-1..5-pc')),
  B('Home: ten around the stack of three', 'With a list that changes with what you would do next.', GONE, V1, g('every', 'd2a-home-sheet')),
 ]),
 ('old-map', 'Older: map and fight', 'map', [
  B('Conquest map: the first ten', 'Trails, ladders, islands, fog.', GONE, 'Board 99: the road as it is now.', g('page', 'mapv2-01..10')),
  B('Conquest map: the trail, the boss at its end', 'With two ways to open the next map.', BUILT, 'The winding trail, the boss portrait and the fog are in the game; board 99 is the newest version.', g('every', 'p20-01..05-m'), g('every', 'p20-01..05-pc')),
  B('Conquest map: five more', 'The third, the boss as the sky, is the one you liked.', SOME, 'The road was redone (board 99). The boss as the sky is not built.', g('every', 'n-map-1..5-m'), g('every', 'n-map-1..5-pc'), say='build the boss as the sky, or no'),
  B('Cave and alcove maps', 'The path runs round the rim and the boss fills the sky.', OPEN, 'You asked for this mix on 23 December. Our notes say "not done", and I found nothing later.', g('every', 'd2a-map-sheet'), say='which one, or no'),
  B('Fight: the first ten', 'Where the hand, the heroes and the numbers go.', GONE, 'The fight screen was rebuilt on 25 and 30 December.', g('page', 'battlev2-01..10')),
  B('Fight: today\'s board with the hand like your pick, and nine more', 'You picked the first.', SOME, 'Today\'s fight grew out of the first one; it was rebuilt on 25 and 30 December.', g('every', 'p21-01..10-m')),
  B('The same ten fights on a computer', 'You picked the first here too.', SOME, 'As the board before.', g('every', 'p21-01..10-pc')),
  B('Fight: five more', 'Phone, then computer.', GONE, 'The fight screen was rebuilt on 25 and 30 December.', g('every', 'n-battle-1..5-m'), g('every', 'n-battle-1..5-pc')),
  B('Fight: ten places for the two brambles', 'After you said they should be as big as the cards.', BUILT, 'The first one: brambles as big as cards, the numbers between the rows (25 December).', g('every', 'd2a-battle-sheet')),
  B('Fight: four with big strongholds', 'The castles become part of the scene.', SOME, 'Only the big brambles were built. The scenery strongholds are not.', g('r3', 'd3b-battle-1..4-m', w=392), g('r3', 'd3b-battle-1..4-pc')),
 ]),
 ('old-cards', 'Older: cards and deck', 'cards', [
  B('A card\'s page: ten ways', 'Poster, tabs, a slider of levels, a back to flip.', GONE, 'You preferred the original, improved; that was built on 23 December.', g('every', 'cx-detail-01..10-m')),
  B('A card\'s page: five more', 'The fifth is the quick look you liked; the fourth shows one card only.', GONE, 'You preferred the original, improved.', g('every', 'n-detail-1..5-m'), g('every', 'n-detail-1..5-pc')),
  B('A card\'s page: the original, made better', 'Four ways. The first was built.', SOME, 'The first is in the game. The second, a quick look that grows, is not.', g('r3', 'd3b-detail-1..4-m', w=800), g('r3', 'd3b-detail-1..4-pc'), say='the quick look too, or no'),
  B('How a card\'s name looks: ten', 'I suggest the second: a scroll at the foot of the card, so long names fit.', OPEN, 'Waiting for your pick since 25 December. Long names were made to fit meanwhile.', g('r3', 'cardname-all-pc'), g('r3', 'cardname-01..10-pc'), say='a number from 1 to 10, or keep today\'s'),
  B('Wearing another picture on a card: six', 'How you would see it and put it on. I suggest the first, turning the card over.', OPEN, 'Eight pictures are painted. The page for them is not built.', g('r3', 'alt6-wear-1..6-m'), g('r3', 'alt6-wear-1..6-pc'), say='a number from 1 to 6'),
  B('Your collection of other pictures: six', 'I suggest the third: one more filter in the Codex, no new page.', OPEN, 'Not built.', g('r3', 'alt6-coll-1..6-m'), g('r3', 'alt6-coll-1..6-pc'), say='a number from 1 to 6'),
  B('Your decks: ten ways', 'You picked the fourth, the tiles.', BUILT, 'The tiles, with Share and Delete by swiping, since 23 December.', g('every', 'p22-01..10-m')),
  B('The same ten on a computer', 'You picked the fourth.', BUILT, 'As the board before.', g('every', 'p22-01..10-pc')),
  B('Deck editor: the first ten', 'Your deck and the cards you can add.', GONE, 'Board 4.', g('page', 'deckv2-01..10')),
  B('Deck editor: ten with a swap', 'Each finds room for "Suggest swap".', GONE, 'Board 4.', g('every', 'p23-01..10-m')),
  B('The same ten editors on a computer', 'The deck at the left, the cards at the right.', GONE, 'Board 4.', g('every', 'p23-01..10-pc')),
  B('Deck editor: five more', 'Phone, then computer.', GONE, 'Board 4.', g('every', 'n-editor-1..5-m'), g('every', 'n-editor-1..5-pc')),
  B('Suggest a swap, step by step', 'Looking, the suggestion, why, done with Undo, nothing left.', BUILT, 'A simple swap with Next and Undo, since 23 December.', g('every', 'p24-01..05-m'), g('every', 'p24-01..05-pc')),
  B('Deck editor: four ways to find a card', 'A sentence as the filter, your waits as the filter, a binder.', GONE, 'Board 4 has the big cards and the deck as one strip.', g('r3', 'd3b-editor-1..4-m', w=800), g('r3', 'd3b-editor-1..4-pc')),
 ]),
 ('old-codex', 'Older: Codex and learning', 'codex', [
  B('Codex, cards: ten ways', 'You wanted to keep the page as it was.', GONE, 'Boards 5 and 116: the album.', g('every', 'cardsv2-01..10')),
  B('Codex, skills: ten ways', 'You liked how simple the first is, A to Z.', SOME, 'An A to Z strip stands over the list since 25 December.', g('every', 'skillsv2-01..10')),
  B('Codex, skills: the list and one skill\'s page', 'Three lists, three pages.', SOME, 'Short rows and a window for each skill are in the game. The skill as a web (the last) is not.', g('r3', 'd3c-skills-list-1..3-m', 'd3c-skills-detail-1..3-m', w=392), g('r3', 'd3c-skills-list-1..3-pc', 'd3c-skills-detail-1..3-pc')),
  B('Codex, brambles: ten ways', 'You picked the first, a grid with filters.', BUILT, 'Since 23 December.', g('every', 'cx-brambles-01..10-m')),
  B('Codex, maps: ten ways', 'You picked the fourth, one map at a time.', BUILT, 'Since 23 December.', g('every', 'cx-maps-01..10-m')),
  B('Codex, Hall of Fame: ten ways', 'You picked the first, newest on top.', BUILT, 'Since 23 December.', g('every', 'cx-hof-01..10-m')),
  B('The first lessons: ten ways', 'How the game shows you what to do.', SOME, 'One message at a time, with the thing to tap in sight (board 18).', g('every', 'tut-01..10')),
  B('The training field: three', 'So that the first fights look like practice.', BUILT, 'The first: a fenced yard with straw targets (25 December).', g('r3', 'd3c-tut-1..3-m', w=392), g('r3', 'd3c-tut-1..3-pc')),
 ]),
 ('old-shop', 'Older: shop, Forge, Nest, bag', 'shop', [
  B('Shop: ten ways', 'Stalls, a street, a merchant who talks.', GONE, 'The stall front was built on 25 December; packs are boards 7 and 8. Board 82 is the newest idea.', g('every', 'shopv2-01..10')),
  B('Shop: the shopkeeper is the page', 'Your pixel pick crossed with our own look.', SOME, 'The stall with packs on rails is in the game.', g('r3', 'd3d-shop')),
  B('Shop, Forge, bag and training field together', 'Four places in one style.', GONE, 'Each was built on its own on 25 December.', g('every', 'd2b-shop-forge-inv-tut')),
  B('Forge: ten ways', 'You liked the seventh, where Cobble guides you.', GONE, 'Board 96.', g('every', 'forgev2-01..10')),
  B('Forge, fusing copies: ten ways', 'Three copies become a stronger card.', GONE, 'Board 96.', g('every', 'fg-fuse-01..10-m')),
  B('Forge, refining: ten ways', 'From plain to foil and on.', GONE, 'Board 96.', g('every', 'fg-refine-01..10-m')),
  B('Forge, a stronger bramble: ten ways', 'Your castle gains levels.', GONE, 'Board 96.', g('every', 'fg-reinforce-01..10-m')),
  B('Forge, upgrades: ten ways', 'The Forge itself gets better.', GONE, 'Board 96.', g('every', 'fg-upgrades-01..10-m')),
  B('Forge: four workshops', 'Each job has its own place in the room.', SOME, 'Each job has its own tab and the boxes are gone. Walking through a workshop is not built.', g('r3', 'd3c-forge-1..4-m', w=392), g('r3', 'd3c-forge-1..4-pc')),
  B('Crafting: locked, six ways to choose, the moment', 'For the Forge from about Map 45. I suggest the grid (2), with the locked page and the moment.', OPEN, 'Not built: nothing drops materials before they can be used.', g('r3', *[n[:-8] for n in C['r3'] if re.match(r'd4-craft-.*-m\.', n)]), g('r3', *[n[:-8] for n in C['r3'] if re.match(r'd4-craft-.*-pc\.', n)]), say='a number from 1 to 5'),
  B('Materials: eleven ways to show one chest', 'Jars, a field book, tags on a line, cards, bubbles.', GONE, 'Board 10: glowing icons. The paper tags were in the game for a week.', g('r3', *[n[:-8] for n in C['r3'] if re.match(r'd4-mat-.*-m\.', n)]), g('r3', *[n[:-8] for n in C['r3'] if re.match(r'd4-mat-.*-pc\.', n)], w=528)),
  B('Nest: ten ways', 'You picked the first, the nest as a scene.', BUILT, 'Since 25 December; board 96 is the newest.', g('every', 'nestv2-01..10')),
  B('Nest: with one, three and more nests', 'How the scene grows.', BUILT, 'One nest big, the others in a row; board 96.', g('r3', 'd3d-nest')),
  B('Bag: ten ways', 'You wanted it small, never a whole page.', GONE, 'It is a drawer since 25 December.', g('every', 'invv2-01..10')),
  B('Bag: four drawers', 'Tap an item and its window opens.', BUILT, 'The second, a belt of pouches.', g('r3', 'd3c-inv-1..4-m', w=800), g('r3', 'd3c-inv-1..4-pc')),
 ]),
 ('old-you', 'Older: you, rank and raids', 'you', [
  B('Profile: ten ways', 'You picked the fifth, your favourite card.', GONE, 'Your card on your map\'s scenery since 25 December; board 111 is the newest.', g('every', 'profilev2-01..10')),
  B('Profile: your card, and changing it', 'The choices sit under the card.', BUILT, 'Board 111 is the newest.', g('r3', 'd3d-profile')),
  B('Ranking and profile together', 'Two pages in one style.', GONE, 'See the two boards after this one.', g('every', 'd2b-rank-profile')),
  B('Ranking: ten ways', 'You wanted the podium and the ladder together.', GONE, 'Both are in the game since 25 December.', g('every', 'rankv2-01..10')),
  B('Ranking: four with the next prize', 'The first: one mountain, six painted places.', SOME, 'The podium and the painted ladder are in the game. The big next prize waits for the rank on the server.', g('r3', 'd3a-ranking-1..4-m', w=392), g('r3', 'd3a-ranking-1..4-pc')),
  B('Rank badges: six sets', 'From acorn to starry tree, rings, leaves, lanterns, pennants.', GONE, 'Six-sided badges are in the game; the names go from Acorn to Starwood.', g('r3', 'rank-badges-1..6-m'), g('r3', 'rank-badges-1..6-pc')),
  B('Your first rank: three games, maybe a fourth', 'Six ways to show it.', SOME, 'The rule is in the game with a plain page. These pictures are not.', g('r3', 'rank-place-1..6-m'), g('r3', 'rank-place-1..6-pc'), say='a number from 1 to 6, or leave it plain'),
  B('After a ranked fight: six', 'A step up, a shield, a run of wins.', SOME, 'Points and the reason show after a fight; a new tier has its moment. These pictures are not built.', g('r3', 'rank-after-1..6-m'), g('r3', 'rank-after-1..6-pc'), say='a number from 1 to 6, or leave it plain'),
  B('The month in Ranked: six', 'The step back, the prizes, the tasks.', OPEN, 'Waits for your "apply it" for the rank on the server.', g('r3', 'rank-season-1..6-m'), g('r3', 'rank-season-1..6-pc'), say='a number from 1 to 6'),
  B('Ranked or for fun: six ways to choose', 'I suggest the sixth: one Play button, a quiet second line.', OPEN, 'Waits for the same step.', g('r3', 'rank-pool-1..6-m'), g('r3', 'rank-pool-1..6-pc'), say='a number from 1 to 6'),
  B('Raids: ten ways', 'You wanted one raid at a time.', GONE, 'See the next board.', g('every', 'pl-raid-01..10-m')),
  B('Raids: four', 'The boss, a war table, hunt posters, a shadow over the land.', BUILT, 'The first: each raid is one large scene with its boss (25 December).', g('r3', 'd3a-raid-1..4-m', w=392), g('r3', 'd3a-raid-1..4-pc')),
  B('Achievements: ten ways', 'You wanted a grid with tiers, rewards and filters.', BUILT, 'Since 23 December.', g('every', 'so-achv-01..10-m')),
  B('News of a friend\'s rare find: six', 'I suggest the first: one line on the main page.', OPEN, 'Waits for two answers: switch it on, and is it on for everyone at first?', g('r3', 'alt6-news-1..6-m'), g('r3', 'alt6-news-1..6-pc'), say='a number from 1 to 6, and on or off at first'),
 ]),
 ('old-exp', 'Older: Expedition', 'expedition', [
  B('Expedition, first lesson: ten ways', 'The Traveller explains the walk.', GONE, EXP, g('every', 'extut-01..10')),
  B('Expedition, something happens on the road: ten ways', 'A picture, a line, a choice.', GONE, EXP, g('every', 'exevent-01..10')),
  B('Expedition, the map: ten ways', 'Ink on paper, fog, doors, footprints.', GONE, 'The map came back as the Wilds (board 16).', g('every', 'exmap-01..10')),
  B('Expedition, the stops: ten ways', 'What a stop does, before and after.', GONE, 'Boards 35 to 40.', g('every', 'exact-01..10')),
  B('Expedition, the way in: six', 'A gate, a calendar page, a ladder to ten, a ticket.', GONE, EXP, g('r3', 'ex-entry-1..6-m'), g('r3', 'ex-entry-1..6-pc')),
  B('Expedition, choose your leader: six', 'You asked for four columns, left to right.', BUILT, 'Four columns, the locked ones dark with their task.', g('r3', 'ex-leader-1..6-m'), g('r3', 'ex-leader-1..6-pc')),
  B('Expedition, your first cards: six', 'Nine are given, you pick three.', BUILT, 'The first.', g('r3', 'ex-cards-1..6-m'), g('r3', 'ex-cards-1..6-pc')),
  B('Expedition, tips: seven ways', 'Each at the start, at a stop and at the boss.', SOME, 'Tips come when they are needed and never cover a button (25 December).', g('r3', *['ex-tut-%d%s-m' % (i, x) for i in range(1, 8) for x in 'abc']), g('r3', 'ex-tut-1..7-pc', w=528)),
  B('Expedition, the Shop: six', 'Old Cinder\'s cart.', GONE, 'Board 40, and its look in board 15.', g('r3', 'exshop-1..6')),
  B('Expedition, the Forge: six', 'Ingots, pairs, a spark that carries a skill.', GONE, 'Board 36.', g('r3', 'exforge-1..6')),
  B('Expedition, the Laboratory: six', 'Flasks, a wheel of chances, a reveal.', GONE, 'Board 35.', g('r3', 'exlab-1..6')),
  B('Expedition, the Altar: six', 'Give on one side, get on the other.', GONE, 'Board 37.', g('r3', 'exaltar-1..6')),
  B('Expedition, the Campfire: six', 'Seats round the fire and tales.', GONE, 'Board 38.', g('r3', 'excamp-1..6')),
  B('Expedition, the Temple: six', 'The ground your army will stand on.', GONE, 'Board 39.', g('r3', 'extemple-1..6')),
  B('Expedition, how far you are: six', 'Notches, footprints, one big number.', GONE, EXP, g('r3', 'ex-track-1..6-m'), g('r3', 'ex-track-1..6-pc')),
  B('Expedition, side tasks: six', 'Letters, chips, a journal, cards in the hand.', GONE, 'Three quests a day took their place in the look of 30 December.', g('r3', 'ex-missions-1..6-m', w=528), g('r3', 'ex-missions-1..6-pc')),
  B('Expedition, your rival before and after: six', 'Two leaders face to face, a poster, a spyglass.', SOME, 'The two leaders, with a coin that says who strikes first (30 December).', g('r3', 'ex-foe-1..6-m', w=528), g('r3', 'ex-foe-1..6-pc')),
  B('Expedition, the boss and its three goals: six', 'Before, during and after the fight.', GONE, 'Board 41: the day\'s boss walks in.', g('r3', 'ex-boss-1..6-m', w=800), g('r3', 'ex-boss-1..6-pc')),
  B('Expedition, the end of a run: six', 'Won and lost.', GONE, 'Board 42.', g('r3', 'ex-end-1..6-m', w=528), g('r3', 'ex-end-1..6-pc')),
  B('Expedition, its own home: six', 'I built the plainest, then the painted one.', GONE, EXP, g('r3', 'ex6-home-1..6-m'), g('r3', 'ex6-home-1..6-pc')),
  B('Expedition, your past runs: six', 'A trail, a poster, a journal, a skyline.', BUILT, 'The fourth: height is wins.', g('r3', 'ex6-history-1..6-m'), g('r3', 'ex6-history-1..6-pc')),
  B('Expedition, the month\'s tree of rewards: six', 'A tree, roots, stepping stones, stars.', BUILT, 'The fourth: see it on your card first.', g('r3', 'ex6-tree-1..6-m'), g('r3', 'ex6-tree-1..6-pc')),
  B('Expedition, what you can unlock: six', 'A hundred levels, leaders, badges.', BUILT, 'The first: one long trail.', g('r3', 'ex6-unlocks-1..6-m'), g('r3', 'ex6-unlocks-1..6-pc')),
  B('Expedition, a reward, a level, a new leader: six ways', 'I suggest the second for small ones and the first for a leader.', OPEN, 'Board 107 moves the run itself. I found no entry for these three moments.', g('r3', *['ex6-moment-%d%s-m' % (i, x) for i in range(1, 7) for x in 'abc']), g('r3', 'ex6-moment-1..6-pc'), say='a number from 1 to 6'),
 ]),
 ('old-expart', 'Older: Expedition art', 'expedition', [
  *[B(f'Art for the {t}: ten, and my pick', 'Each inside the real page on a phone; the last picture is the pick on a computer.', BUILT, f'The pick is in the game; how it moves is board {n}.', g('r4', f'ex-act-{k}-a', f'ex-act-{k}-b', f'ex-act-{k}-pc')) for t, k, n in
    [('Laboratory', 'lab', 35), ('Forge', 'forge', 36), ('Altar', 'altar', 37), ('Campfire', 'camp', 38), ('Shop', 'shop', 40), ('Temple', 'temple', 39)]],
  B('The six stops as small icons', 'The same pictures at the size of a button.', BUILT, 'In the Expedition since 30 December.', g('r4', 'ex-act-icons')),
  B('Artefacts: ten ways to show how strong one is', 'The pick: wax seals, a colour and one to five dots.', BUILT, 'Since 30 December.', g('r4', 'ex-art-tiers-a', 'ex-art-tiers-b')),
  B('The twist of the day: ten looks', 'The pick: a hanging banner, one colour for each.', BUILT, 'Since 30 December.', g('r4', 'ex-art-twist-a', 'ex-art-twist-b')),
  B('Card backs and the board\'s frame: ten each', 'The picks: caravan windows, and a wall of small shelves.', BUILT, 'Since 30 December.', g('r4', 'ex-art-back-a', 'ex-art-back-b', 'ex-art-frame-a', 'ex-art-frame-b')),
  B('Emotes, things for your board, pets: ten each', 'The picks: speech bubbles, white stickers, small animals with a badge.', BUILT, 'Since 30 December. You have since asked for emotes that appear as stickers.', g('r4', 'ex-art-emote-a', 'ex-art-emote-b', 'ex-art-decor-a', 'ex-art-decor-b', 'ex-art-pet-a', 'ex-art-pet-b')),
  B('Rank emblems: ten sets', 'The pick: six-sided badges, easy to read when small.', BUILT, 'Since 25 December.', g('r4', 'ex-art-rank-a', 'ex-art-rank-b')),
  B('All 27 Expedition rewards with the picked art', 'One picture with everything.', BUILT, 'Since 30 December.', g('r4', 'ex-art-picks')),
 ]),
]
SUBJECTS = [  # the start page: subject, boards of the first 118 and after (older ones are added from the pages above)
 ('Village and home', [1, 2, 3, 93], ['old-village']), ('Map', [99, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 77, 84], ['old-map:0-4']),
 ('Fight', [31, 80, 85, 86, 87, 94, 102, 111, 113, 115, 117], ['old-map:4-10']), ('Cards and frames', [72, 73, 74, 75, 76, 78, 79, 88, 89, 92, 95, 98], ['old-cards:0-6']),
 ('Deck', [4], ['old-cards:6-14']), ('Codex and story', [5, 6, 12, 58, 59, 60, 61, 62, 63, 66, 67, 68, 69, 70, 71, 105, 116], ['old-codex:0-6']),
 ('Shop, packs, Forge, Nest', [7, 8, 9, 10, 13, 65, 81, 82, 83, 96, 110], ['old-shop']), ('Expedition and dungeons', [11, 15, 16, 35, 36, 37, 38, 39, 40, 41, 42, 97, 107], ['old-exp', 'old-expart']),
 ('Friends, rank, raids, you', [108, 109, 112, 114], ['old-you']), ('Puzzles', [14, 100, 101], []),
 ('Effects', [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 33, 34, 64, 90, 91, 103, 104, 106, 118], []), ('Whole look and first steps', [17, 18, 56, 57], ['old-look', 'old-codex:6-8'])]
PICK = [66, 67, 68, 69, 70, 71, 77, 78, 79, 80, 81, 82, 83, 84, 86, 89, 91, 95, 109, 112]  # 1-118 that ask for a pick and have no later board or entry
LINKS = [('round 3 (12-23)', '3d681446-d080-4922-9005-e49764899fff', 'r3'), ('round 4 (overnight 12-25)', 'eaa83cfa-9f8d-4968-bd21-fd825613a55b', 'r4'), ('every screen', 'fdede180-1c2b-40e9-a932-72911b83ae84', 'every'),
         ('page designs', '200f10af-63c5-4fe4-bea4-e5db1d0e1d14', 'page'), ('subpage designs', 'a12c2574-ffd8-473a-9007-c02c6f37eb9f', 'sub'), ('Your village', '72df9bf9-a824-458a-8d62-09bc56f2de4c', 'yv'),
         ('Bramblewood village', '2d6f975b-e20a-48fd-95f8-02c4516bba37', 'bv'), ('UI layouts', '10b40f6b-10a6-49ca-9136-f709bb6b48d9', 'lay'), ('navigation mockups', 'dbc9a725-197b-4d54-aaf0-f56c39abfea9', 'nav')]

CSS = ''
def page_html(title, body, h):
    global CSS
    if not CSS: CSS = re.search(r'<style>(.*?)</style>', open(f'{OUT}/start.dc.html').read(), re.S)[1].split('\n.st{')[0] + '''
.st{display:inline-block;padding:3px 12px;border-radius:14px;color:#fff;font-weight:800;font-size:16px;margin-right:8px}.row{flex-wrap:wrap}figcaption.two{height:44px;line-height:20px;white-space:normal}
.toc{display:grid;grid-template-columns:250px 1fr;gap:6px 20px;margin-top:10px;font-size:18px}.toc b{color:#2c1e14}.toc span i{font-style:normal;color:#8a7358}.pick{columns:2;column-gap:40px;margin-top:10px}.pick div{break-inside:avoid;margin-bottom:5px}.pick b{color:#c41470;display:inline-block;min-width:44px}.sheet h2{font:800 26px/1.2 "Baloo 2";margin:26px 0 4px}'''
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&amp;family=Nunito:wght@600;700;800&amp;display=swap">
<style>{CSS}</style>
</helmet>
<div class="sheet">{body}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''

MISS = []
def pic(k, n, w):
    f = f'{U}/shots/{k}/{n}.webp'
    if not os.path.exists(f): MISS.append(f'{k}/{n}'); return None
    im = Image.open(f).convert('RGB'); tall = im.height > im.width * 1.3
    tw = w or (310 if tall and im.width < 500 else 800 if im.width < 2000 else IN)
    tw = min(tw, im.width); th = round(im.height * tw / im.width)
    b = io.BytesIO(); im.resize((tw, th), Image.LANCZOS).save(b, 'WEBP', quality=62 if tall else 58, method=6)
    return tw, th, base64.b64encode(b.getvalue()).decode()

def main():
    c = json.load(open(f'{OUT}/canvas.json')); total = []
    for b in [b for b in c['boards'] if b.startswith('old')]: del c['boards'][b]; os.path.exists(f'{OUT}/{b}') and os.remove(f'{OUT}/{b}')
    c['order'] = [b for b in c['order'] if not b.startswith('old')]; c['pages'] = [p for p in c['pages'] if not p['id'].startswith('old')]
    num, nums = FIRST, {}
    for pid, pname, _, bs in BOARDS:
        for b in bs: b['n'] = num; nums.setdefault(pid, []).append(num); num += 1
    px = next(b['n'] for _, _, _, bs in BOARDS for b in bs if 'pixel role' in b['title'])
    for pid, pname, _, bs in BOARDS:
        c['pages'].append(dict(id=pid, name=pname)); tall = [0, 0, 0]
        for b in bs:
            rows, row, x = [], [], 0
            figs = [(cap(k, n), k, pic(k, n, w)) for k, n, w in b['pics']]; figs = [f for f in figs if f[2]]
            last = None
            for t, k, (tw, th, data) in figs:
                if row and (x + tw > IN or last != tw): rows.append(row); row, x = [], 0
                row.append((t, tw, th, data)); x += tw + 16; last = tw
            if row: rows.append(row)
            say = b['say'] or ('yes, no, or what to change' if b['st'] == OPEN else 'only if you want it back')
            name, col = LOOK[b['st']]; src = FILES[b['pics'][0][0]] if b['pics'] else ''
            body = (f'<h1><span class="n">{b["n"]}</span>{esc(b["title"])}</h1><p>{esc(b["line"])}</p><p><span class="st" style="background:{col}">{name}</span>{esc(b["where"] % dict(px=px) if "%(" in b["where"] else b["where"])}</p>'
                    f'<p class="say">From {esc(src)}. Say: <b>"{b["n"]} …"</b> ({esc(say)})</p>')
            h = PAD * 2 + 48 + 3 * 31 + 14
            for r in rows:
                body += '<div class="row">' + ''.join(f'<figure style="width:{tw}px"><figcaption class="two">{esc(short(t, tw))}</figcaption><img src="data:image/webp;base64,{d}" width="{tw}" height="{th}" alt="{esc(t)}"></figure>' for t, tw, th, d in r) + '</div>'
                h += 20 + 44 + max(q[2] for q in r)
            fn = f'{pid}-{b["n"]}.dc.html'; s = page_html(f'{b["n"]}. {b["title"]}', body, h); open(f'{OUT}/{fn}', 'w').write(s); total.append((len(s), fn, len(figs)))
            i = tall.index(min(tall)); c['boards'][fn] = dict(x=i * (W + 80), y=tall[i], w=W, h=h, title=f'{b["n"]}. {b["title"]}', page=pid); tall[i] += h + 120; c['order'].append(fn)
    # the list of old files
    last = num - 1
    start(c, nums, last)
    json.dump(c, open(f'{OUT}/canvas.json', 'w'), ensure_ascii=False)
    print(f'{len(total)} older boards, {FIRST}-{last}, {sum(t[2] for t in total)} pictures, {sum(t[0] for t in total) / 1e6:.1f} MB; biggest {sorted(total)[-4:]}; missing {MISS}; pages {len(c["pages"])}, boards {len(c["boards"])}')

def rng(ns):
    out, ns = [], sorted(set(ns))
    for n in ns:
        if out and n == out[-1][1] + 1: out[-1][1] = n
        else: out.append([n, n])
    return ', '.join(str(a) if a == b else f'{a} and {b}' if b == a + 1 else f'{a} to {b}' for a, b in out)

def start(c, nums, last):
    titles = {int(m[1]): m[2] for b in c['boards'].values() if (m := re.match(r'(\d+)\. (.*)', b.get('title', '')))}
    newer = [n for n in titles if n > last]; used = set(); toc = ''
    for name, now, old in SUBJECTS:
        o = []
        for p in old:
            pid, _, span = p.partition(':'); a, b = (map(int, span.split('-')) if span else (0, 999)); o += nums[pid][a:b]
        used |= set(now) | set(o)
        toc += f'<b>{esc(name)}</b><span>{rng(now)}' + (f' <i>· older: {rng(o)}</i>' if o else '') + '</span>'
    rest = [n for n in titles if n not in used]
    if rest: toc += f'<b>Newest</b><span>{rng(rest)}</span>'
    opens = {b['n']: (b['title'], b['say'] or 'yes, no, or what to change') for _, _, _, bs in BOARDS for b in bs if b['st'] == OPEN}
    said = {}
    for fn in c['boards']:
        m = re.search(r'-(\d+)\.dc', fn)
        if m and int(m[1]) in PICK: said[int(m[1])] = re.search(r'</b> \((.*?)\)</p>', open(f'{OUT}/{fn}').read())[1]
    story = [n for n in PICK if 66 <= n <= 71]
    picks = ''.join(f'<div><b>{n}</b>{esc(titles[n])} <span class="say">({said[n]})</span></div>' for n in PICK if n not in story)
    picks = f'<div><b>66 to 71</b> Six story pictures <span class="say">(today\'s, A or B for each)</span></div>' + picks + ''.join(f'<div><b>{n}</b>{esc(t)} <span class="say">({esc(s)})</span></div>' for n, (t, s) in sorted(opens.items()))
    full = ''.join(f'<h2>{esc(p["name"])}</h2>' + ''.join(f'<div><b>{n}</b><span>{esc(titles[n])}</span></div>' for n in ns) for p in c['pages'] if (ns := [int(m[1]) for fn in c['order'] if c['boards'][fn].get('page') == p['id'] and (m := re.match(r'(\d+)\. ', c['boards'][fn].get('title', '')))]))
    links = ' · '.join(f'<a href="https://claude.ai/artifact/{i}">{esc(t)}</a>' for t, i, _ in LINKS)
    body = ('<h1>Start here: every design in one place, numbered</h1><p>Each board has a number that never changes. <b>Answer by number:</b> "14 yes, 15 no, 16 version B". Anything you do not mention stays as it is.</p>'
            f'<p class="say">{FIRST} to {last} are our older ideas (3 to 30 December), gathered from nine older files. Each says whether it was built, replaced or is still open.</p>'
            f'<h2>Find it by subject</h2><div class="toc">{toc}</div><h2>Still open: your pick</h2><div class="pick">{picks}</div>'
            f'<h2>Everything, page by page</h2><div class="cols">{full}</div><h2>The older files</h2><p class="say">They stay as they are, with every picture at full size: {links}. Not gathered here: the <a href="https://claude.ai/artifact/606d6508-9c9e-4220-aa53-28087bb4b814">October review</a>, pictures of the game as it was then.</p>')
    lines = len(titles) / 3 + 14
    sz = f'{U}/start-h.json'; h = json.load(open(sz)) if os.path.exists(sz) else int(900 + lines * 34)
    open(f'{OUT}/start.dc.html', 'w').write(page_html('Start here', body, h)); c['boards']['start.dc.html']['h'] = h

if __name__ == '__main__': main()
