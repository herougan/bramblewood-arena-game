#!/usr/bin/env python3
"""2027-01-01 (package DESIGNS6, owner 14:09 "Update the master designs file"): the review pages, one board per change, each with a number.
    python3 tools/ui/designs6.py build                                                   # images, boards and canvas.json (no browser)
    bash tools/pipeline/locked.sh --class test python3 tools/ui/designs6.py render       # measures the boards, one screenshot per page
    python3 tools/ui/designs6.py build                                                   # takes over the measured heights
Canvas folder: $R6CANVAS (default /home/claude/r6canvas/project). Nothing here publishes. Pictures that are missing are skipped and listed."""
import html, io, json, os, shutil, subprocess, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CANVAS = os.environ.get('R6CANVAS', '/home/claude/r6canvas/project'); IMG = os.path.join(CANVAS, 'img'); SHOTS = os.path.join(os.path.dirname(CANVAS), 'shots')
D = os.path.join(ROOT, 'docs/design'); A = os.path.join(ROOT, 'docs/art'); S = os.path.join(ROOT, 'docs/screens'); R5 = '/home/claude/r5canvas/project-src/img-designs5'; REP = '/tmp/rep'
W, PAD = 1680, 32; IN = W - 2 * PAD
esc = html.escape

def P(path, label='', box=None, w=None): return dict(path=path, label=label, box=box, w=w)
def d(p, label='', **k): return P(os.path.join(D, p), label, **k)
def row(*items): return list(items)
def C(title, line, *rows, say=None): return dict(title=title, line=line, rows=[r if isinstance(r, list) else [r] for r in rows], say=say)

def screens():
    yield C('The village is the main menu', 'Home is now a painted village. Places stand up as fights open them.', row(P(f'{R5}/label-home.webp', 'Before (30 Dec, with that round\'s numbered pins)')), d('village2/sheet.webp', 'After: the village at four ages, phone and computer'))
    yield C('A place you won goes up in front of you', 'Tap "Open the Market": ropes fall, the stall goes up, the keeper says a line.', d('village2/market.webp', 'Frames, left to right'), d('village2/age.webp', 'The village growing an age'))
    yield C('The Notice Board is one board', 'One tap opens the notices, Claim first and green. A list stood in between before.', d('village2/board.webp', 'After'))
    yield C('Deck editor: cards to add on the first screen', 'The deck stays in sight as one strip (count, waits, elements, leader) while you scroll.', row(d('editor2/before-390.webp', 'Before, phone'), d('editor2/editor3-390.webp', 'After, phone'), d('editor2/after-390-scrolled.webp', 'Scrolled')), row(d('editor2/before-1366.webp', 'Before, computer'), d('editor2/editor3-1366.webp', 'After, computer')))
    yield C('The Codex is a book you want to fill', 'Each map is a spread with a slot for every card, met or not.', row(P(f'{R5}/label-codex.webp', 'Before (30 Dec, with numbered pins)')), row(d('visui1/map12-1366.webp', 'After, computer'), d('visui1/map12-390.webp', 'After, phone', w=390)))
    yield C('A collection score with levels and colour looks', 'Cards, levels, gems and chromatic looks add to one score with its own level.', row(d('collect1a/detail-before-390.webp', 'Card page before'), d('collect1a/detail-after-390.webp', 'After'), d('collect1a/level-up-390.webp', 'Level up'), d('collect1a/profile-390.webp', 'Profile')))
    yield C('Painted packs', 'Every pack wears its own painting, 15 in all.', d('packart1/shop-390.webp', 'Shop: before and after'), d('packart1/packs.webp', 'All fifteen'))
    yield C('A pack you pick up, turn over and tear', 'Hold it, turn it to read the chances, tear it open.', d('packart1/in-hand-390.webp', 'In the hand'), d('packart1/opening-390.webp', 'Opening'))
    yield C('Won cards on a phone', 'Two or three in a row with the rewards under them, not one narrow column.', P(f'{S}/cardface1/2-results-390.webp', 'Before and after'))
    yield C('Materials are glowing icons, not cards', 'Five families, each with its own shape and colour.', row(d('materia2/inv-before-390.webp', 'Bag before'), d('materia2/inv-after-390.webp', 'After'), d('materia2/result-before-390.webp', 'Result before'), d('materia2/result-after-390.webp', 'After')))
    yield C('Shared dungeons search for a partner', 'Two seats and a clock; after 17 s alone it asks about a CPU companion.', row(d('materia2/dq-search-390.webp', 'Searching'), d('materia2/dq-question-390.webp', 'The question'), d('materia2/dq-question-signedout-390.webp', 'Signed out')))
    yield C('Two stories told by three cards each', 'A card page shows "Their story": three portraits, unmet ones dark.', row(d('journey1/strip-otter-390.webp', 'The otters'), d('journey1/strip-bird-390.webp', 'The hummingbirds'), d('journey1/board-line-390.webp', 'A line on the board')))
    yield C('Clan tokens and clan boosters', 'Fights on a clan\'s home maps can drop a token; tokens open that clan\'s booster.', P(f'{REP}/clans.png', 'After'))
    yield C('Puzzle fights on Maps 1 to 10', 'A set board, three cards, one goal. A lost try costs nothing.', row(d('collect1b/brief-2-390.webp', 'The task'), d('collect1b/board-2-390.webp', 'The board'), d('collect1b/won-2-390.webp', 'Solved'), d('collect1b/list-390.webp', 'The list')), row(d('collect1b/map-10-1366.webp', 'On the road'), d('collect1b/board-10-1366.webp', 'Computer')))
    yield C('The Expedition looks like its own game', 'New home, pages and colours for the Expedition.', P(f'{S}/exlook2/before-now.webp', 'Before and now'))
    yield C('Expedition: two modes', 'Rivals is the Expedition as it was. The Wilds is new: a map of three acts.', d('exmodes/pages-390.webp', 'Phone'), d('exmodes/pages-1366.webp', 'Computer'))
    yield C('Pages open like places', 'Codex cover, Camp door, Shop tent, Arena gate, Dungeon arch: under half a second.', row(d('visui1/open-codex-390.webp', 'Codex'), d('visui1/open-camp-390.webp', 'Camp')), row(d('visui1/open-shop-390.webp', 'Shop'), d('visui1/open-arena-390.webp', 'Arena')), row(d('visui1/open-dungeons-390.webp', 'Dungeons', w=800)))
    yield C('The first fifteen minutes: one message at a time', 'One toast, then the next; the way on stays in view after a win.', d('firsthour2/before-after-phone.webp', 'Before and after, phone'), d('firsthour2/results-way-on.webp', 'Results'))

def battle():
    gif = lambda p, t: C(t, 'The five moments of that round at half speed.', d(p, 'Moving', w=700))
    yield C('Light and middle hits', 'A hit now reads by its weight.', d('vfxrun1/1-2-hits-390.webp', 'Before (upper rows) and after'))
    yield C('Heavy hits', 'A bigger flash, a push and a burst.', d('vfxrun1/2-heavy-390.webp', 'Before and after, phone'), d('vfxrun1/2-heavy-1366.webp', 'Computer'))
    yield C('Landing on the board', 'A unit lands with its weight: squash and dust.', d('vfxrun1/3-land-golem-390.webp', 'Before and after'))
    yield C('A unit dies', 'A clearer end than fading out.', d('vfxrun1/4-death-390.webp', 'Before and after'))
    yield C('The last blow', 'The blow that ends a fight is held and shown.', d('vfxrun1/5-last-blow-390.webp', 'Before and after'))
    yield gif('vfxrun1/five-half-speed.webp', 'Hits, landing, death, last blow, moving')
    yield C('Poison', 'The cloud no longer hides the numbers.', d('vfxrun2/1-poison-390.webp', 'Before and after'))
    yield C('Healing', 'A heal you can see arrive.', d('vfxrun2/2-heal-390.webp', 'Before and after'))
    yield C('A field arrives', 'The weather comes in across the board.', d('vfxrun2/3-field-390.webp', 'Before and after'))
    yield C('The leader comes out', 'The enemy leader gets an entrance.', d('vfxrun2/4-leader-390.webp', 'Before and after'))
    yield C('Next turn', 'The turn changes visibly.', d('vfxrun2/5-turn-390.webp', 'Before and after'))
    yield gif('vfxrun2/five-half-speed.webp', 'Poison, heal, field, leader, turn, moving')
    yield C('Every boss arrives', 'A banner and the boss\'s entrance before the fight.', d('bossin/boss-390.webp', 'Before and after, boss'), d('bossin/mini-boss-390.webp', 'Mini boss'), d('bossin/boss-1366.webp', 'Computer'))
    yield C('Zones on the slots', 'Each zone has its icon, a plus or minus, and its life on the rim.', d('zonefx/zones-390.webp', 'All zones: phone'))
    yield C('Zone events: curse, bounty, teleport', 'Each does something you can watch.', d('zonefx/curse-390.webp', 'Curse'), d('zonefx/bounty-390.webp', 'Bounty'), d('zonefx/teleport-390.webp', 'Teleport'))
    yield C('No silent or invisible moment', '70 moments that had only a word, no picture or no sound now have them (leeches, Wet, ghosts, tiles and more).', d('exfx1/fights-390.webp', 'Frames'), d('exfx1/fights-1366.webp', 'Computer'))

def activities():
    src = os.path.join(D, 'exfx1/strips-390.webp')
    half = lambda col, n: (0 if col == 0 else 742, n * 546, 742 if col == 0 else 1484, (n + 1) * 546)
    for title, line, col, n in [
        ('Laboratory', 'Your card is dipped in a vat and comes up changed.', 0, 0), ('Forge', 'Three hammer strikes on the anvil.', 0, 1), ('Altar', 'The card is lifted into a shaft of light, or burned.', 0, 2), ('Campfire', 'Flames rise round the card and the moon crosses.', 0, 3),
        ('Temple', 'The ground under your army changes.', 1, 0), ('Shop', 'Shells hop out, a paw stamps the shelf, the thing flies to your army.', 1, 1), ('The day\'s boss walks in', 'Three steps before you see its face.', 1, 2), ('The run\'s end', 'Wins counted one by one, then stamped.', 1, 3)]:
        yield C(title, line, P(src, 'Upper row before, lower row after', box=half(col, n), w=1000))

def art():
    names = ['Eyrie Heights', 'Rimefire Springs', 'Goldfeather Siege', 'Goldfeather Keep', 'Wolfsbane Tundra', 'Basalt Steps', 'Caravan Market', 'Eye of the Volcano', 'The Open Blue', 'Jungle River', 'Storm Night', 'Waterfall Gorge', 'The raids\' deep sea (versus screen)']
    for i, n in enumerate(names):
        a = (260 * (i % 6), 577 * (i // 6), 260 * (i % 6) + 260, 577 * (i // 6) + 577); b = (683 * (i % 3), 444 * (i // 3), 683 * (i % 3) + 683, 444 * (i // 3) + 444)
        yield C(f'Map art: {n}', 'A new painted picture.', row(P(f'{A}/art34/before-390.webp', 'Before', box=a), P(f'{A}/art34/ingame-390.webp', 'After', box=a), P(f'{A}/art34/before-1366.webp', 'Before', box=b), P(f'{A}/art34/ingame-1366.webp', 'After', box=b)))
    yield C('Painted symbols, first 12', 'Energy, coin, acorn, crown, gift, star, lock and others.', P(f'{A}/art34/icons.png', 'Dark and light, three sizes'), P(f'{A}/art34/navbar.png', 'Bottom bar and side rail'))
    yield C('Painted symbols, 17 more', 'The bar and rail are painted throughout.', P(f'{A}/art35/icons.png', 'All'), P(f'{A}/art35/navbar.png', 'Bottom bar and side rail'))
    for i, n in enumerate(['A moth in a web', 'A ray on a purse', 'Clay pots', 'A beetle in the tar', 'A loaded trebuchet', 'An ermine and a flat stone']):
        yield C(f'Discovery picture: {n}', 'Now shows what the words say.', row(P(f'{A}/art35/discoveries-390.webp', 'Before', box=(390 * i, 0, 390 * i + 390, 859), w=390), P(f'{A}/art35/discoveries-390.webp', 'After', box=(390 * i, 859, 390 * i + 390, 1718), w=390)))
    yield C('Zone tiles painted', 'Three new slot grounds.', P(f'{A}/art35/zones-390.webp', 'Before and after'))
    yield C('Pack wrappers', 'The front, side and back of each wrapper (also in Screens).', d('packart1/parts.webp', 'Parts'))
    for i, n in enumerate(['Otter Kit', 'Otter Ferryman', 'Rivergate Consul', 'Greyplume Fledgling', 'Sunthroat Courier', 'Sunspire Choirmother']):
        src = f'{A}/art34/journey-redraws.webp'; y = 20 + 280 * i
        yield C(f'Story picture: {n}', 'A proposal, not in the game. Keep today\'s, or take A or B.', row(*[P(src, t, box=(x, y, x + 256, y + 256), w=400) for t, x in (('Today', 10), ('A', 286), ('B', 562))]), say='today, A or B')

def faces():
    yield C('Sword and heart', 'Attack in a sword shape lower left, Health in a heart lower right, on every card.', P(f'{S}/cardface1/1-places-390.webp', 'Before and after, everywhere a card shows'))
    yield C('Every kind of card, old and new', 'Numbers a fight changed keep their colour, with a small arrow.', P(f'{S}/cardface1/1-kinds-today-new.webp', 'Today (then) and new', w=800))
    yield C('Where the shield sits: A or B', 'A is in the game.', P(f'{S}/cardface1/1-armor-two-ways.webp', 'A (built) and B'), say='A or B')
    yield C('For colour-blind players', 'Shape and place say which number is which.', P(f'{S}/cardface1/1-colour-blind.webp', 'As seen with colour blindness', w=1100))
    yield C('Poison behind the numbers', 'The goo and bubbles no longer cover Attack and Health.', P(f'{S}/cardface1/3-goo-390.webp', 'Before and after', w=900))

def ideas():
    yield C('Maps 41 to 60 as one walk', 'A proposal: every spell costs the river a cup. Nothing is built.', P(f'{REP}/maps50.png', 'The walk', w=1200), say='yes, no, or what to change')
    yield C('A card design: my three picks from round 5', 'Sword and heart is built. "Dark foot" and "Fighter or wall" are not.', d('designs5/cards-01.webp', 'Round 5'), say='keep today\'s, Dark foot, or Fighter or wall')
    for title, line, pic in [
        ('"Put in my deck" on a card', 'One button in the card\'s window that fits the moment.', 'label-detail'), ('Each lane shows next turn\'s damage', 'Read the danger without adding it up.', 'label-fight'),
        ('Pack opening: "3 of 4 to Level 2"', 'Under a card you already had.', 'label-packopen'), ('Shop: today\'s pack twice as big, bread on its own shelf', 'One thing leads the page.', 'label-shop'),
        ('Results: each reward names its reason', 'One gold Next, the rest quiet links.', 'label-reward'), ('The Traveller speaks above the road', 'Never over the fight sheet; a gift hangs on the next card stop.', 'label-map')]:
        yield C(title, line + ' Proposed in round 5; I found no entry saying it was built.', P(f'{R5}/{pic}.webp', 'The page as it was then'), say='build it, or no')

def new():
    """2027-01-01 evening: what came after the first 84, so numbered after them (no number moves)"""
    fx = lambda n: os.path.join(A, f'art36/{n}/{n}.gif')
    for c in [
        C('A boss arrives: the picture drops and splashes', 'It falls stretched, the frame bends as it lands, water rises round it. Replaces the "tear" you disliked.', row(d('bossin2/octopus-390.webp', 'Before, then the three versions, phone')), row(d('bossin2/octopus-1366.webp', 'Computer'))),
        C('Which splash: A smooth, B pixel, C pixel with smooth motion', 'A is in the game. All three are in the Effects Lab.', row(d('bossin2/splash-smooth.webp', 'A, half speed'), d('bossin2/splash-pixel.webp', 'B, half speed'), d('bossin2/splash-mix.webp', 'C, half speed')), say='A, B or C'),
        C('Other grounds have their own splash', 'Lava, snow, leaves, sand, swamp and rock, by the map.', row(d('bossin2/biomes-390.webp', 'Phone')), row(d('bossin2/biomes-1366.webp', 'Computer'))),
        C('Your crossed swords and heart are back, number on top', 'You liked the first symbols better, with the number laid over them.', row(d('cardface2/before-after-390.webp', 'Phone: before 30 Dec, live, new, and another treatment')), row(d('cardface2/before-after-1366.webp', 'Computer')), say='yes, or the last column'),
        C('Tarot card frames: three pictures', 'Pictures only. Nothing is built until you pick.', row(d('cardface2/tarot-sun.webp', 'A: green and sun'), d('cardface2/tarot-moon.webp', 'B: parchment and moon'), d('cardface2/tarot-wood.webp', 'C: carved wood')), say='A, B, C, or keep today\'s'),
        C('PixelLab animations: hammer on the anvil, falling star', 'The hammer plays when the Forge is upgraded or a gem is fused. The star lands on your rank after a win.', row(P(fx('hammer'), 'Hammer'), P(fx('star'), 'Star')), P(os.path.join(A, 'art36/ingame-390.webp'), 'In the game: before, after', w=800)),
        C('PixelLab animations not used yet', 'A chest that opens, a pack that shimmers, a splash.', row(P(fx('chest'), 'Chest'), P(fx('pack'), 'Pack'), P(fx('splash'), 'Splash')), say='where you want them, or no'),
        C('Tarot frames and a splash from Gemini', 'Today\'s outside help: what Gemini drew when asked for the same things.', row(P(f'{REP}/gemini-tarot-frames.png', 'Tarot frames'), P(f'{REP}/gemini-splash.png', 'Splash, step by step'))),
        C('The village speaks once', 'Only the next place to open has a gold sign; the others have small names. One gold ring on the road. Live since 2 Jan.', row(P(f'{S}/village2d/before-after-390.webp', 'Before (top) and after, phone')), row(P(f'{S}/village2d/before-after-1366.webp', 'Computer'))),
        C('Creatures breathe on the board', 'Pictures rise and fall while you think; now and then one flicks an ear, hops or flaps. Numbers stand still. Live since 2 Jan.', row(d('idle1/idle-half-speed.webp', 'Moving, half speed')), row(d('idle1/beats-390.webp', 'The small actions, by animal family'))),
        C('Animal gods, spirits and angels: six pictures', 'From your notes. Ideas and art only, nothing in the game. Names are suggestions.', P(os.path.join(D, 'deity1/contact-sheet.webp'), 'Made in PixelLab', w=1100), row(P(os.path.join(ROOT, 'docs/review/outside/gemini-animal-gods.webp'), 'The mood picture from Gemini', w=900)), say='which ones become cards'),
        C('The Forge and the Nest', 'The anvil lights when a card lies on it; the gold button says the price and what changes. A ready egg is the loudest thing. Live since 2 Jan.', row(P(f'{S}/forge3/before-390.webp', 'Before, phone')), row(P(f'{S}/forge3/after-390.webp', 'After, phone')), row(P(f'{S}/forge3/after-1366.webp', 'After, computer'))),
        C('Curse of Lupus', 'From your notes, in both Expedition modes: pick a creature and a price; when it dies, a 5/10 wolf takes its place. Live since 2 Jan.', row(d('exlupus1/new-390.webp', 'Phone')), row(d('exlupus1/new-1366.webp', 'Computer'))),
        C('Your skill notes, built', 'Revenge, heal an ally that was hit, nurses with Berries, nurse all, an Injury that kills its own card. Live since 2 Jan.', row(P(f'{S}/notes1/revenge-berries-1366.webp', 'Revenge, then the Berries')), row(P(f'{S}/notes1/cards-after-1366.webp', 'The cards'))),
        C('The road map: your four points', 'A map ends in a Mini-boss, every 5th in a Boss, every 20th in a Big boss, every 100th in a World boss. The name stands in front of the fade, the road winds, every label can be read.', row(P(f'{S}/maplook1/admin-map10-before-after.webp', 'Your picture, before, after (Map 10)')), row(P(f'{S}/maplook1/before-after-1366.webp', 'Computer')), row(P(f'{S}/maplook1/before-after-390.webp', 'Phone'))),
        C('Puzzles are things on the map now', 'A cave with a light in it, a stone that hums, a glint in the leaves. No icon, no name until you find it. A real win screen, pointers for the first one, and a souvenir when a map has nothing left to find.', row(d('puzzle3/a-after-390.webp', 'Phone')), row(d('puzzle3/a-after-1366.webp', 'Computer'))),
        C('Move the stones: three story puzzles', 'Map 4 the otter kit, Map 9 Pip\'s lantern, Map 17 Croaker\'s dry spring. First fetch the thing, then find the way out.', row(d('puzzle3/b-390.webp', 'Phone')), row(d('puzzle3/b-1366.webp', 'Computer'))),
        C('Big bosses arrive in their painting', 'The Quicksand Queen, the Cave Warlord and the Caldera Wyrm: the painting fills the screen, something in it moves, the name lands, then it tears open onto the fight. Beat the boss once and its card gets the painting as a second picture.', row(P(f'{S}/bigboss1/arrive-1366.webp', 'Computer, left to right')), row(P(f'{S}/bigboss1/arrive-390.webp', 'Phone')), row(P(f'{S}/bigboss1/pages-390.webp', 'The fight sheet, the win, the card')), say='more of these, or a change'),
        C('Shield, ice, risen, arrow, buff', 'Five fight moments redrawn so you can tell what happened without reading.', row(d('vfxrun3/five-half-speed.webp', 'Moving, half speed')), row(d('vfxrun3/2-ice-390.webp', 'Ice, before and after'), d('vfxrun3/3-risen-390.webp', 'Back from the dead'))),
        C('Stunned and dodge', 'A star falls on its head; a dodge leaves its outline where it stood.', row(d('vfxrun3/stun-dodge-half-speed.webp', 'Moving, half speed')), row(d('vfxrun3/6-stunned-390.webp', 'Stunned'), d('vfxrun3/7-dodge-390.webp', 'Dodge'))),
        C('The story has pictures you can touch', '18 of the 21 talks. Fireflies come to your finger, you draw in the shining waves, stamp and the ground shakes, lay a bridge, hoist the beams. 34 recorded sounds.', row(d('storyfx1/scenes-390.webp', 'All 18, phone')), row(d('storyfx1/big-1366.webp', 'The big ones, computer')), say='which you like least'),
        C('The sea and the fireflies, moving', 'Half speed, drawn by a finger.', row(d('storyfx1/sea-and-fireflies-half-speed.webp', 'Maps 14 and 7'))),
        C('Both Expedition modes move', 'Cards merge, a heart breaks, your token walks the map, rivals stomp in with their army, ten wins are counted one by one.', row(d('exanim1/strips-390.webp', 'Before over after, phone')), row(d('exanim1/end.webp', 'The end of a run'))),
        C('Play a friend by link, and castles that talk', 'One button, send the link, your friend taps it and is in the fight: no account, no install. Six emotes hop out of the castle gate, each in the reader\'s language; one tap mutes them.', row(d('multi1/film.webp', 'Both phones, step by step'))),
        C('Ten ideas for playing together', 'Sketches. None of them is a number to chase.', row(d('multi1/ideas.webp', 'The three in gold are my picks')), say='which to build'),
        C('Chests and cosmetics open', 'You crack the chest with three taps. What you won shows what it does: the feather lands on your picture, the banner unrolls, the card back flips out a fan. Hold to skip; many at once go on one shelf.', row(d('open1/taps-390.webp', 'The three taps, by chest')), row(d('open1/arrivals-1-390.webp', 'Each kind arrives its own way')), row(d('open1/shelf-390.webp', 'Everything on one shelf'))),
        C('The end of a fight on a small phone, and your Profile', 'The buttons always stay in sight.', row(P(f'{S}/pages4/fight-ends-360.webp', 'Small phone')), row(P(f'{S}/pages4/pages-390.webp', 'Arena and Profile'))),
        C('Ten new things to do, drawn', 'Pictures only. None of them pays, counts or repeats daily. Gold frames are my three picks.', row(P(os.path.join(D, 'act10/ten.webp'), 'All ten', w=1800)), row(d('act10/hide.webp', 'Hide one for a friend'), d('act10/boast.webp', 'The boast'), d('act10/draw.webp', 'Draw it, then fight with it')), say='the numbers you want'),
        C('Your friend sees every blow', 'In a fight by link the second player now sees the hits, not only the result. A rematch can bring a twist, both can tap for a high five, and a third friend can watch.', row(d('multi2/phones-390.webp', 'Both phones')), row(d('multi2/end-before-after-390.webp', 'The end, before and after'), d('multi2/film.webp', 'Moving'))),
        C('Hide one for a friend', 'You hide one of your creatures in a painted place and send the link. Your friend looks for it. 57 hiding places in 12 paintings.', row(d('hide1/film-390.webp', 'Step by step, phone')), row(d('hide1/places.webp', 'The places'))),
        C('The boast', 'A rival says what it will do. Take it or leave it; you see at the end who was right.', row(d('boast1/film-390.webp', 'Phone')), row(d('boast1/film-1366.webp', 'Computer', w=1800))),
        C('The Codex is an album', 'It opens by map. Your cards stand in colour; each empty place says which fight or pack it waits in. One line on top says what comes next.', row(d('codex5/before-390.webp', 'Before'), d('codex5/after-390.webp', 'After'), d('codex5/after-390-dark.webp', 'After, dark')), row(d('codex5/after-1366.webp', 'After, computer'))),
        C('Lost twice? A card that helps', 'From Map 21 on, after the second loss the result names one cheap card that helps in that fight.', row(P(f'{S}/hint1/before-390.webp', 'Before'), P(f'{S}/hint1/after-390.webp', 'After'))),
        C('Five more fight moments', 'Poison melts a card, fire eats it from below, water fills it. Lumber stacks up log by log. A drawn card glints.', row(d('vfxrun4/3-deaths-390.webp', 'Three ways to fall, before over after')), row(d('vfxrun4/five-half-speed.webp', 'Half speed')), row(d('vfxrun4/2-gained-390.webp', 'Lumber gained')), row(d('vfxrun4/5-drawn-390.webp', 'A drawn card'))),
    ]: yield dict(c, late=True)

PAGES = [('new', 'New tonight', new), ('screens', 'Screens', screens), ('battle', 'Battle effects', battle), ('activities', 'Activities', activities), ('art', 'Art', art), ('faces', 'Card faces', faces), ('ideas', 'Ideas not built', ideas)]

# ---- pictures
def load(it):
    im = Image.open(it['path'])
    return im
def put(name, it):
    """-> (file, width, height) of the picture as the board shows it, before fitting"""
    if it['path'].endswith('.gif'):
        out = os.path.join(IMG, name + '.gif'); src = Image.open(it['path'])
        if not os.path.exists(out):
            if os.path.getsize(it['path']) <= 3e6: shutil.copy(it['path'], out)
            else:
                for scale, step in ((1, 2), (.85, 2), (.7, 2), (.6, 3), (.5, 3)):
                    frames, dur = [], []
                    for i in range(src.n_frames):
                        src.seek(i); t = src.info.get('duration', 80)
                        if i % step: dur[-1] += t; continue
                        f = src.convert('RGB'); f = f.resize((int(f.width * scale), int(f.height * scale)), Image.LANCZOS); frames.append(f.convert('P', palette=Image.ADAPTIVE, colors=128)); dur.append(t)
                    frames[0].save(out, save_all=True, append_images=frames[1:], duration=dur, loop=0, optimize=True)
                    if os.path.getsize(out) <= 3e6: break
        w, h = Image.open(out).size; return name + '.gif', w, h
    im = Image.open(it['path'])
    if getattr(im, 'n_frames', 1) > 1: shutil.copy(it['path'], os.path.join(IMG, name + '.webp')); return name + '.webp', *im.size  # a film (WebP) goes in as it is
    im = im.convert('RGB')
    if it['box']: im = im.crop(it['box'])
    if im.width > 1616: im = im.resize((1616, round(im.height * 1616 / im.width)), Image.LANCZOS)
    out = os.path.join(IMG, name + '.webp')
    for q in (84, 74, 62, 50):
        im.save(out, 'WEBP', quality=q, method=4)
        if os.path.getsize(out) < 1e6: break
    return name + '.webp', im.width, im.height

def layout(key, rows):
    """each row fits the sheet: pictures of one row share a height; small pictures are not blown up past 1.6x"""
    out, height = [], 0
    for ri, r in enumerate(rows):
        have = [it for it in r if os.path.exists(it['path'])]
        MISSING.extend(it['path'] for it in r if not os.path.exists(it['path']))
        if not have: continue
        pics = [(it, put(f'{key}-{ri}-{i}', it)) for i, it in enumerate(have)]
        if len(pics) == 1:
            it, (f, w, h) = pics[0]; tw = min(IN, it['w'] or max(w, 700) if w < IN else IN, int(w * 1.6)); sizes = [(tw, round(h * tw / w))]
        else:
            ratio = sum(p[1] / p[2] for _, p in pics); H = min((IN - 16 * (len(pics) - 1)) / ratio, 844, max(p[2] for _, p in pics) * 1.6)
            sizes = [(round(H * p[1] / p[2]), round(H)) for _, p in pics]
        out.append(''.join(f'<figure><figcaption>{esc(it["label"])}</figcaption><img src="img/{p[0]}" width="{s[0]}" height="{s[1]}" alt="{esc(it["label"])}"></figure>' for (it, p), s in zip(pics, sizes)))
        height += 28 + max(s[1] for s in sizes) + 20
    return ''.join(f'<div class="row">{x}</div>' for x in out), height

CSS = """body{margin:0;background:#efe7d6}.sheet{box-sizing:border-box;width:%dpx;background:#f7f0e0;color:#2c1e14;font:600 18px/1.4 Nunito,system-ui,sans-serif;padding:%dpx}.sheet *{box-sizing:border-box}
.sheet h1{font:800 34px/1.15 "Baloo 2",system-ui,sans-serif;margin:0;display:flex;gap:16px;align-items:center}.sheet p{margin:6px 0 0}.n{display:inline-grid;place-items:center;min-width:64px;height:48px;padding:0 10px;border-radius:24px;background:#c41470;color:#fff;font:800 28px/1 "Baloo 2",system-ui}
.say{color:#665240}.say b{color:#2c1e14}.row{display:flex;gap:16px;align-items:flex-start;margin-top:20px}figure{margin:0}figcaption{height:28px;font-weight:800;font-size:16px;white-space:nowrap;overflow:hidden}img{display:block;border-radius:4px}
.cols{columns:3;column-gap:40px;margin-top:24px;font-size:17px}.cols h2{font:800 22px/1.2 "Baloo 2";margin:14px 0 6px;break-after:avoid}.cols div{break-inside:avoid;display:flex;gap:10px;margin-bottom:3px}.cols div b{min-width:34px;color:#c41470;text-align:right}""" % (W, PAD)
FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&amp;family=Nunito:wght@600;700;800&amp;display=swap">'
def page_html(title, body, h):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONT}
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
"""
OLDER = (119, 238)  # 2027-01-02 (UIFUSE1): these numbers belong to designs6_older.py, so the next late board is 239; run that script after join.py, it also writes the start page
MISSING = []
SIZES = os.path.join(os.path.dirname(CANVAS), 'heights.json')

def build():
    os.makedirs(IMG, exist_ok=True); del MISSING[:]
    for f in os.listdir(CANVAS):
        if f.endswith('.dc.html'): os.remove(os.path.join(CANVAS, f))
    heights = json.load(open(SIZES)) if os.path.exists(SIZES) else {}
    n, boards, order, index = 0, {}, [], []
    made = [(pid, pname, list(fn())) for pid, pname, fn in PAGES]
    # 2027-01-01: late boards count on from the last number of the others
    total = sum(1 for _, _, cs in made for c in cs if not c.get('late'))
    late = total
    for pid, pname, cs in made:
        x = y = rowh = col = 0; listed = []
        for c in cs:
            if c.get('late'): late += 1; late += OLDER[1] - OLDER[0] + 1 if late == OLDER[0] else 0; num = late
            else: n += 1; num = n
            key = f'{pid}-{num:03d}'
            body, hh = layout(key, c['rows'])
            if not body: continue
            listed.append((num, c['title']))
            say = c['say'] or 'yes, no, or what to change'
            head = f'<h1><span class="n">{num}</span>{esc(c["title"])}</h1><p>{esc(c["line"])}</p><p class="say">Say: <b>"{num} …"</b> ({esc(say)})</p>'
            h = heights.get(key + '.dc.html') or PAD * 2 + 130 + hh
            name = key + '.dc.html'
            open(os.path.join(CANVAS, name), 'w').write(page_html(f'{num}. {c["title"]}', head + body, h))
            if col == 3: x, col, y, rowh = 0, 0, y + rowh + 120, 0
            boards[name] = dict(x=x, y=y, w=W, h=h, title=f'{num}. {c["title"]}', page=pid); order.append(name)
            x += W + 80; col += 1; rowh = max(rowh, h)
        index.append((pname, listed))
    body = ('<h1>Start here: every change you can see, numbered</h1><p>Pages (top of the canvas): ' + ', '.join(p[1] for p in PAGES) + '. Each board is one change: before and after, or frames, or versions side by side.</p>'
            '<p><b>Answer by number:</b> "14 yes, 15 no, 16 version B". A number alone with words is fine: "7 bigger". Anything you do not mention stays as it is.</p>'
            '<p class="say">Covers 30 December to 1 January. Pictures are from our own test runs of the game, mostly on a phone. "Proposal" and "Ideas not built" are not in the game.</p><div class="cols">'
            + ''.join(f'<h2>{esc(p)}</h2>' + ''.join(f'<div><b>{i}</b><span>{esc(t)}</span></div>' for i, t in l) for p, l in index) + '</div>')
    h = heights.get('start.dc.html') or 1500
    open(os.path.join(CANVAS, 'start.dc.html'), 'w').write(page_html('Start here', body, h))
    boards = {'start.dc.html': dict(x=0, y=0, w=W, h=h, title='Start here', page='start'), **boards}; order.insert(0, 'start.dc.html')
    json.dump({'v': 3, 'createdOnFiles': {'v': 1, 'at': '2027-01-01T08:00:00Z'}, 'title': 'Bramblewood: review everything (1 Jan)', 'launch': {'view': 'canvas'},
               'pages': [dict(id='start', name='Start here')] + [dict(id=p[0], name=p[1]) for p in PAGES], 'boards': boards, 'order': order, 'notes': {}, 'designSystems': []},
              open(os.path.join(CANVAS, 'canvas.json'), 'w'), ensure_ascii=False)
    # drop pictures no board uses any more
    used = ''.join(open(os.path.join(CANVAS, b)).read() for b in boards)
    for f in os.listdir(IMG):
        if 'img/' + f not in used: os.remove(os.path.join(IMG, f))
    big = [f for f in os.listdir(IMG) if os.path.getsize(os.path.join(IMG, f)) > (3e6 if f.endswith('.gif') else 1e6)]
    size = sum(os.path.getsize(os.path.join(IMG, f)) for f in os.listdir(IMG))
    print(f'{late if late > total else n} numbered boards; {len(os.listdir(IMG))} pictures, {size / 1e6:.1f} MB; too big: {big}; missing: {sorted(set(MISSING))}')

def render():
    from playwright.sync_api import sync_playwright
    os.makedirs(SHOTS, exist_ok=True); j = json.load(open(os.path.join(CANVAS, 'canvas.json'))); heights, shots, broken = {}, {}, []
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell')
        pg = b.new_page(viewport={'width': W, 'height': 900})
        pg.route(lambda u: u.startswith('http'), lambda r: r.abort())
        for name in j['order']:
            pg.goto('file://' + os.path.join(CANVAS, name)); pg.wait_for_load_state('load')
            bad = pg.evaluate("[...document.images].filter(i=> !i.naturalWidth || i.getBoundingClientRect().right > %d).map(i=> i.src.split('/').pop())" % (W - 8))
            broken += [(name, x) for x in bad]
            heights[name] = pg.evaluate("Math.ceil(document.querySelector('.sheet').getBoundingClientRect().height)")
            im = Image.open(io.BytesIO(pg.screenshot(full_page=True))).convert('RGB').crop((0, 0, W, heights[name]))
            shots.setdefault(j['boards'][name]['page'], []).append(im.resize((420, round(im.height * 420 / W)), Image.LANCZOS))
        b.close()
    json.dump(heights, open(SIZES, 'w'))
    for pid, ims in shots.items():  # one picture per page: the boards in columns
        cols = min(6, len(ims)); tall = [0] * cols; at = []
        for im in ims:
            c = tall.index(min(tall)); at.append((c * 432, tall[c])); tall[c] += im.height + 12
        sheet = Image.new('RGB', (cols * 432, max(tall)), (90, 80, 70))
        for im, p in zip(ims, at): sheet.paste(im, p)
        sheet.save(os.path.join(SHOTS, f'page-{pid}.webp'), quality=80)
    print('measured', len(heights), 'boards; broken or overflowing:', broken)

{'build': build, 'render': render}[sys.argv[1] if len(sys.argv) > 1 else 'build']()
