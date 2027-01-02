#!/usr/bin/env python3
"""PUZZLE3 (2027-01-02): the things on the map that hide a puzzle, composed from the village kit (art/village/kit, one 48-colour palette).
Writes art/wayside/pz-things.png: 9 columns of 30 x 34 (KINDS), row 1 the thing, row 2 only its light (the page fades row 2 in and out).
Writes art/wayside/pz-keep.png: one 48 x 48 keepsake a map (KEEP, the same order as PZ_KEEP in bramblewood-puzzle-ui.js), shrunk from the game's own sprites.
    python3 tools/art/pz_things_2027_01_02.py [--zoom /tmp/out.png]"""
import sys, os
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
KIT = os.path.join(ROOT, 'art/village/kit/')
W, H = 30, 34
KINDS = ['glint', 'hollow', 'stone', 'lantern', 'pool', 'cave', 'rocks', 'fire', 'jelly']
kit = lambda n: Image.open(KIT + n + '.png').convert('RGBA')
INK, DARK = (21, 16, 10, 255), (30, 22, 18, 255)
GOLD, PALE, EMBER = (242, 201, 76, 255), (255, 246, 228, 255), (232, 160, 74, 255)
ICE, TEAL, DEEP = (207, 227, 220, 255), (111, 179, 204, 255), (47, 91, 107, 255)

def cell(): return Image.new('RGBA', (W, H), (0, 0, 0, 0))
def put(c, im, x, y): c.alpha_composite(im, (x, y)) if x >= 0 and y >= 0 else c.alpha_composite(im.crop((max(0, -x), max(0, -y), im.width, im.height)), (max(0, x), max(0, y)))
def dots(c, col, pts):
    for x, y in pts: c.putpixel((x, y), col)
def rows(c, x, y, art, pal):
    for j, r in enumerate(art):
        for i, k in enumerate(r):
            if k in pal: c.putpixel((x + i, y + j), pal[k])

def glint():
    a, b = cell(), cell(); put(a, kit('bush-a'), 3, 11)
    rows(b, 8, 13, ['......g......', '......g......', '......p......', '.....gpg.....', '...ggpppgg...', '.ggpppppppgg.', '...ggpppgg...', '.....gpg.....', '......p......', '......g......', '......g......'], {'g': GOLD, 'p': PALE})
    dots(b, GOLD, [(6, 25), (23, 15)]); dots(b, PALE, [(21, 28)]); return a, b

def hollow():
    a, b = cell(), cell(); t = kit('tree-a')
    put(a, t.crop((14, 36, 41, 60)), 1, 10); put(a, kit('bush-b'), 1, 0)
    # the kit's little door becomes a hole with somebody in it
    for y in range(23, 32):
        for x in range(10, 18):
            if (y > 24 or 11 <= x <= 16): a.putpixel((x, y), DARK if 10 < x < 17 and y > 23 else INK)
    rows(b, 11, 26, ['ge.ge', 'gg.gg'], {'g': GOLD, 'e': PALE}); return a, b

def stone():
    a, b = cell(), cell(); s = kit('circle').crop((34, 0, 49, 29)); px = s.load()
    for y in range(s.height):                       # only the one standing stone: what the ring shows between the stones goes
        for x in range(s.width):
            if x > 13 or (x > 12 and y > 11 and px[x, y][0] > 60) or (x < 1 and y > 14): px[x, y] = (0, 0, 0, 0)
    put(a, s, 7, 4); put(a, kit('rock-b').crop((0, 5, 13, 14)), 2, 24)
    rows(b, 11, 12, ['.tttt.', 't....t', 't.ii.t', 't.i..t', 't..tt.', '.t....', '..ttt.'], {'t': TEAL, 'i': ICE})
    dots(b, TEAL, [(5, 13), (4, 16), (5, 19), (23, 12), (24, 15), (23, 18)]); return a, b

def lantern():
    a, b = cell(), cell(); put(a, kit('rock-b'), 3, 16)
    lit = kit('lamp-lit').crop((12, 20, 27, 37)); lp = lit.load()
    for x in range(15):                             # the chain's hook stays on its post
        if abs(x - 7) > 1: lp[x, 0] = (0, 0, 0, 0)
    put(a, lit, 7, 6); p = a.load()
    for y in range(23):                             # its flame belongs to the light row
        for x in range(W):
            r, g, bl, al = p[x, y]
            if al and 9 < x < 20 and y > 10 and ((r > 180 and g > 130 and r - bl > 45) or r > 235):
                b.putpixel((x, y), (r, g, bl, al)); p[x, y] = (74, 53, 32, 255)
    dots(b, EMBER, [(5, 9), (24, 7), (23, 14)]); dots(b, GOLD, [(6, 14), (21, 4)]); return a, b

def pool():
    a, b = cell(), cell(); f = kit('campfire-1'); ring = f.crop((0, 8, 26, 25)); back = ring.crop((0, 9, 26, 17)).transpose(Image.FLIP_TOP_BOTTOM)
    put(a, back, 2, 11); put(a, ring, 2, 15); p = a.load()
    for y in range(13, 32):                         # the fire goes, water stands in the ring
        for x in range(W):
            dx, dy = (x - 14.5) / 9.6, (y - 21.2) / 6.2
            if dx * dx + dy * dy < 1: p[x, y] = DEEP if dy < -.45 else (63, 122, 130, 255)
            r, g, bl, al = p[x, y]
            if al and r > 110 and r - bl > 95: p[x, y] = (107, 97, 86, 255)
    rows(b, 7, 17, ['....tttttt.....', '..tttiiiittt...', '.ttiippppiitt..', '.ttiippppiitt..', '..ttiiiiiitt...', '....tttttt.....'], {'t': TEAL, 'i': ICE, 'p': PALE})
    dots(b, ICE, [(11, 9), (18, 6), (15, 11)]); dots(b, TEAL, [(19, 10), (12, 4)]); return a, b

def cave():
    a, b = cell(), cell()
    put(a, kit('rock-a').resize((26, 22), 0), 2, 3); put(a, kit('rock-d'), 3, 9)
    put(a, kit('rock-a').crop((0, 0, 14, 20)), 0, 14); put(a, kit('rock-a').crop((10, 0, 24, 20)), 16, 14)
    for y in range(13, 34):                         # the mouth
        for x in range(W):
            dx, dy = (x - 14.5) / 6.9, (y - 23) / 9.0
            d = dx * dx + (dy * dy if y < 23 else 0)
            if y < 33 and d < 1: a.putpixel((x, y), INK if d > .68 or y > 31 else DARK)
    rows(b, 10, 19, ['....e.....', '...eeg....', '..eggge...', '..egpgge..', '.egpppge..', '.egppppge.', '.egpppgge.', '.eggppgge.', '..egggge..', '.eegggeee.', 'eeeeeeeee.', '.e.eee.e..'], {'e': (184, 74, 46, 190), 'g': EMBER, 'p': GOLD})
    return a, b

def rocks():                                        # step B: somebody behind the stones
    a, b = cell(), cell(); import pz_rocks_2027_01_02 as R; ball = lambda n: R.outline(R.fit(R.stone(), n, n)); put(a, kit('bush-a'), 4, 0)
    for y in range(10, 26):
        for x in range(8, 22): a.putpixel((x, y), DARK)
    put(a, ball(15), 0, 14); put(a, ball(16), 14, 13); put(a, ball(13), 8, 20)
    rows(b, 12, 13, ['ge.ge', 'gg.gg'], {'g': GOLD, 'e': PALE}); return a, b

def fire():                                         # PUZZLE4: thorns alight; the light row is the flames
    a, b = cell(), cell(); import pz_rocks_2027_01_02 as R; put(a, kit('bush-a'), 4, 2); put(a, R.spikes(1), 3, 10); put(b, R.flame(2), 3, 0); put(b, R.spikes(1).crop((0, 8, 24, 24)), 3, 18); return a, b

def jelly():                                        # something pink in the roots; the light row is its eyes open
    a, b = cell(), cell(); import pz_rocks_2027_01_02 as R; put(a, R.swamp(kit('bush-a')), 4, 0); put(a, R.jelly(1), 3, 10); put(b, R.jelly(0), 3, 10); return a, b

def sheet():
    o = Image.new('RGBA', (W * len(KINDS), H * 2), (0, 0, 0, 0))
    for i, k in enumerate(KINDS):
        a, b = globals()[k](); o.paste(a, (i * W, 0)); o.paste(b, (i * W, H))
    return o

# 2027-01-02: what a full map leaves on the shelf: 'k:' from the village kit, 'w:' from art/wayside, 'a:' from art/areas
KEEP = [('mf', 'w:scarecrow'), ('mb', 'w:shell'), ('mq', 'w:beehive'), ('mp', 'k:boat-row'), ('mc', 'k:lighthouse'), ('mw', 'w:lantern'), ('m8', 'k:lamp-lit'), ('mu', 'k:tree-a'), ('m4', 'w:echo'), ('mh', 'k:flowers-b'),
        ('mr', 'k:pine-b'), ('mk', 'k:nets'), ('m5', 'w:baobab'), ('my', 'a:nest'), ('mpd', 'k:rock-c'), ('mn', 'w:glassrose'), ('mfs', 'w:icefish'), ('mv', 'k:notice-1'), ('mpc', 'k:circle'), ('mtr', 'k:campfire-1'),
        ('mbc', 'w:ammonite-fossil'), ('mkf', 'w:crab'), ('mbk', 'w:wreck'), ('m3', 'k:shrine'), ('m11', 'k:watchtower')]
def keeps():
    S = 48; o = Image.new('RGBA', (S * len(KEEP), S), (0, 0, 0, 0))
    for i, (m, src) in enumerate(KEEP):
        im = Image.open({'k': KIT, 'w': ROOT + '/art/wayside/', 'a': ROOT + '/art/areas/'}[src[0]] + src[2:] + '.png').convert('RGBA'); im = im.crop(im.getbbox())
        if max(im.size) <= 24: im = im.resize((im.width * 2, im.height * 2), 0)
        k = min(1, 46 / max(im.size))
        if k < 1: im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.BOX); im.putalpha(im.getchannel('A').point(lambda v: 255 if v > 110 else 0))
        o.alpha_composite(im, (i * S + (S - im.width) // 2, S - 1 - im.height))
    return o

if __name__ == '__main__':
    ks = keeps().quantize(192, method=2, dither=0); ks.save(os.path.join(ROOT, 'art/wayside/pz-keep.png'), optimize=True); print('pz-keep.png', ks.size, os.path.getsize(os.path.join(ROOT, 'art/wayside/pz-keep.png')))
    s = sheet(); s.save(os.path.join(ROOT, 'art/wayside/pz-things.png'), optimize=True); print('pz-things.png', s.size, os.path.getsize(os.path.join(ROOT, 'art/wayside/pz-things.png')))
    if '--zoom' in sys.argv:
        z = Image.new('RGBA', (W * len(KINDS), H * 2), (88, 108, 70, 255)); z.alpha_composite(s)
        both = s.crop((0, 0, s.width, H)); both.alpha_composite(s.crop((0, H, s.width, H * 2))); z.paste((60, 74, 60, 255), (0, H, s.width, 2 * H)); z.alpha_composite(both, (0, H))
        z.resize((z.width * 8, z.height * 8), 0).convert('RGB').save(sys.argv[sys.argv.index('--zoom') + 1])
