#!/usr/bin/env python3
"""2027-01-01 (package CARDFACE2, part 3): three tarot-like card frames as pictures for the owner; nothing here is in the game. Every ornament is drawn here by code on a
160 x 200 pixel grid (close-up), 76 x 95 (hand) and 72 x 90 (a phone's board), round our own card art, with the symbols of tools/ui/card_symbols.py.

    python3 tools/ui/tarot_frames.py [--out docs/design/cardface2]
"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import card_symbols as cs
ROOT = cs.ROOT
OUT = os.path.join(ROOT, sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'docs/design/cardface2')
FONT = lambda s: ImageFont.truetype(os.path.join(ROOT, 'fonts/baloo-2-latin-800-normal.woff2'), s)
CARDS = {c['id']: c for c in json.load(open(os.path.join(ROOT, 'canonical/cards.json')))}
EDGE = '#15100a'
PAL = {  # ground, its dark and light, line, line light, line dark, plate, plate light, words on the plate
    'sun': dict(g='#1d4c36', d='#103021', l='#276047', line='#d9a441', hi='#ffe08a', lo='#8a5f1c', plate='#245a41', ph='#34765a', ink='#ffe9b0', star='#ffd25a'),
    'moon': dict(g='#e9d8ae', d='#c4a979', l='#f5eac9', line='#77603f', hi='#a58a5d', lo='#54412a', plate='#f3e6c2', ph='#fff8e0', ink='#3a2a17', star='#77603f'),
    'wood': dict(g='#5c371d', d='#3a210f', l='#7a4b28', line='#a8703c', hi='#d09a5c', lo='#2c180a', plate='#6e4324', ph='#8d5b33', ink='#ffe3b0', star='#f8d36c')}
NAMES = {'sun': '1  Gold sun on green', 'moon': '2  Moon on parchment', 'wood': '3  Star on carved wood'}


class Grid:
    """A pixel canvas. `both` draws a point and its mirror; the light always comes from the upper left, as on our cards."""
    def __init__(s, w, h): s.w, s.h = w, h; s.im = Image.new('RGBA', (w, h)); s.p = s.im.load()
    def dot(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h: s.p[x, y] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    def both(s, x, y, c): s.dot(x, y, c); s.dot(s.w - 1 - x, y, c)
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.dot(x, y, c)
    def frame(s, x0, y0, x1, y1, c, cut=0):
        for x in range(x0 + cut, x1 - cut + 1): s.dot(x, y0, c); s.dot(x, y1, c)
        for y in range(y0 + cut, y1 - cut + 1): s.dot(x0, y, c); s.dot(x1, y, c)
        for i in range(cut):
            for x, y in ((x0 + cut - i, y0 + i), (x1 - cut + i, y0 + i), (x0 + cut - i, y1 - i), (x1 - cut + i, y1 - i)): s.dot(x, y, c)
    def line(s, x0, y0, x1, y1, c, f=None):
        n = max(abs(x1 - x0), abs(y1 - y0)) or 1
        for i in range(int(n) + 1): (f or s.dot)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c)


def sun(g, cx, cy, r, P, half=False, f=None):
    f = f or g.dot
    for k in range(16):  # the rays, long and short
        a = k * math.pi / 8; L = r + (5 if k % 2 == 0 else 3) * r / 6
        if half and math.sin(a) > .01: continue
        for t in range(int((L - r - 1) * 2) + 1):
            q = r + 1.6 + t / 2; f(cx + math.cos(a) * q, cy + math.sin(a) * q, P['hi'] if k % 2 == 0 else P['line'])
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            d = x * x + y * y
            if d <= r * r + r * .6 and not (half and y > 0): f(cx + x, cy + y, P['lo'] if d > (r - 1) ** 2 + r * .6 else P['hi'] if x + y < -r * .35 else P['line'])


def moon(g, cx, cy, r, P, f=None, face=1):
    f = f or g.dot
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if x * x + y * y <= r * r + r * .5 and (x - face * r * .55) ** 2 + (y + r * .15) ** 2 > (r * .82) ** 2:
                f(cx + x, cy + y, P['lo'] if (x + face) ** 2 + (y + 1) ** 2 > r * r else P['line'])


def star(g, cx, cy, r, P, f=None):
    f = f or g.dot
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if (abs(x) + .35) * (abs(y) + .35) <= r * .42 and abs(x) + abs(y) <= r: f(cx + x, cy + y, P['star'] if abs(x) + abs(y) > r * .4 or P['star'] == P['line'] else '#fff6d0')


def leaf(g, x, y, dx, dy, P, f, big=False):
    for i, w in enumerate((0, 1, 1, 0) if not big else (0, 1, 2, 2, 1, 0)):
        for k in range(-w, w + 1): f(x + dx * i - dy * k * .5 * (1 if dx else 1), y + dy * i + dx * k, P['line'] if k <= 0 else P['hi'])


def acorn(g, x, y, f):
    for dy, row in enumerate(('..c..', '.ccc.', 'ccccc', 'nnhnn', 'nnnnn', '.nnn.', '..n..')):
        for dx, c in enumerate(row):
            if c != '.': f(x + dx - 2, y + dy, {'c': '#8a5527', 'n': '#c98a3a', 'h': '#f0c078'}[c])


def ribbon(g, x0, y0, x1, h, P, tails=True):
    if tails:
        for i in range(9):  # the folded ends, behind
            for y in range(h):
                if not (i < 4 and abs(y - h // 2) < 4 - i): g.both(x0 - 7 + i, y0 + 3 + y, P['d'] if i < 7 else P['lo'])
            g.both(x0 - 7 + i, y0 + 2, EDGE); g.both(x0 - 7 + i, y0 + 3 + h, EDGE)
    g.rect(x0, y0, x1, y0 + h, P['plate']); g.rect(x0, y0 + 1, x1, y0 + 1, P['ph']); g.rect(x0, y0 + h - 1, x1, y0 + h - 1, P['d']); g.frame(x0 - 1, y0 - 1, x1 + 1, y0 + h + 1, EDGE, 1)
    g.frame(x0 + 1, y0 + 1, x1 - 1, y0 + h - 1, P['line'], 1)


def ground(g, kind, P, r):
    for y in range(g.h):
        for x in range(g.w):
            cx, cy = min(x, g.w - 1 - x), min(y, g.h - 1 - y)
            if cx < r and cy < r and (r - cx - .5) ** 2 + (r - cy - .5) ** 2 > r * r: continue
            c = P['g']
            if kind == 'wood':  # the grain
                v = math.sin(y * .55 + math.sin(x * .09 + y * .02) * 2.4) + .35 * math.sin(x * .31 + y * 1.7); c = P['d'] if v > 1.02 else P['l'] if v < -1.05 else P['g']
            elif kind == 'moon' and (x * 7 + y * 13 + x * y) % 37 == 0: c = P['d']
            elif kind == 'moon' and min(cx, cy) < 3: c = '#d8c493'
            g.dot(x, y, c)
            if cx == 0 or cy == 0 or (cx < r and cy < r and (r - cx - 1.6) ** 2 + (r - cy - 1.6) ** 2 > r * r): g.dot(x, y, EDGE)


def close(kind, motif=None):
    """The 160 x 200 frame; the picture's window is 126 x 126, our art pixel for pixel."""
    P = PAL[kind]; g = Grid(160, 200); ground(g, kind, P, 7); b = g.both; motif = motif or kind
    g.frame(3, 3, 156, 196, P['line'], 3); g.frame(5, 5, 154, 194, P['lo'] if kind != 'moon' else P['hi'], 3)
    for i in range(4): b(8 + i, 8, P['line']); b(8, 8 + i, P['line']); b(8 + i, 191, P['line']); b(8, 191 - i, P['line'])
    b(10, 10, P['hi']); b(10, 189, P['hi'])
    if kind == 'sun':
        for a in range(7):  # rays from the crest over the top
            t = math.radians(200 + a * 9); g.line(79.5 + math.cos(t) * 17, 16 + math.sin(t) * 17, 79.5 + math.cos(t) * (58 - a * 5), 16 + math.sin(t) * (58 - a * 5), P['lo'] if a % 2 else P['line'], lambda x, y, c: b(x, y, c) if y > 7 and x > 24 else None)
        sun(g, 17, 18, 5, P, f=b)
        for y in range(36, 150, 2): b(8, y, P['lo'])
        for y in (62, 118): star(g, 11, y, 3, P, f=b)
        sun(g, 11, 90, 2, P, f=b)
    if kind in ('moon', 'wood'):
        for y in range(34, 150):  # a vine up each side
            x = 10.5 + 1.8 * math.sin(y * .16); b(x, y, P['line'])
            if y % 10 == 4:
                s = 1 if math.cos(y * .16) > 0 else -1
                if kind == 'moon': leaf(g, x + s, y, s, -.6, P, b)
                else: leaf(g, x + s, y, s, -.8, P, b, big=False)
        if kind == 'moon':
            moon(g, 15, 15, 5, P, f=b)
            for x in range(25, 47):
                y = 14 + 2 * math.sin(x * .35); b(x, y, P['line'])
                if x % 6 == 1: leaf(g, x, y, .7, -1 if x % 12 == 1 else 1, P, b)
            for x, y in ((52, 9), (56, 14)): star(g, x, y, 2, P, f=b)
        else:
            for x, y in ((14, 13), (24, 12)): acorn(g, x, y, b)
            for x in range(31, 47): b(x, 13 + 2 * math.sin(x * .4), P['line'])
            for x in (33, 39, 45): leaf(g, x, 13, .6, -1, P, b); leaf(g, x, 14, .6, 1, P, b)
            for y in (62, 118): acorn(g, 11, y, b)
            star(g, 11, 90, 4, P, f=b)
    # the window
    g.frame(13, 22, 146, 155, P['lo']); g.frame(14, 23, 145, 154, P['line']); g.frame(15, 24, 144, 153, P['hi']); g.frame(16, 25, 143, 152, EDGE)
    for x0, y0 in ((16, 25), (16, 152)):  # its corners cut, tarot-like
        for i in range(8):
            for j in range(8 - i): b(x0 + i, y0 + (j if y0 < 99 else -j), P['g'])
            b(x0 + i, y0 + ((8 - i) if y0 < 99 else -(8 - i)), P['hi'])
    hole = Grid(160, 200)
    for y in range(26, 152):
        for x in range(17, 143):
            cx, cy = min(x - 16, 143 - x), min(y - 25, 152 - y)
            if cx + cy > 9: hole.dot(x, y, '#000000')
    # crest, by rarity
    {'sun': lambda: sun(g, 79, 18, 7, P, half=True, f=b), 'moon': lambda: moon(g, 78, 11, 6, P), 'wood': lambda: star(g, 79, 11, 8, P, f=b)}[motif]()
    ribbon(g, 50, 20, 109, 13, P, tails=False)
    ribbon(g, 37, 158, 122, 17, P)
    for i in range(16): b(64 - i, 184 + 2.2 * math.sin(i * .5), P['line'])
    {'sun': lambda: sun(g, 79, 185, 2, P, f=b), 'moon': lambda: moon(g, 79, 185, 3, P), 'wood': lambda: star(g, 79, 185, 4, P, f=b)}[motif]()
    return g.im, hole.im


def small(kind, w, h, name):
    """Board (72 x 90) and hand (76 x 95): the picture fills the card; what stays is the double line, the cut corners and one crest."""
    P = PAL[kind]; g = Grid(w, h); ground(g, kind, P, 4); b = g.both
    for y in range(4, h - 4):
        for x in range(4, w - 4):
            if min(x - 3, w - 4 - x) + min(y - 3, h - 4 - y) > 6: g.p[x, y] = (0, 0, 0, 0)
    g.frame(1, 1, w - 2, h - 2, P['line'], 2); g.frame(3, 3, w - 4, h - 4, EDGE if kind != 'moon' else P['lo'], 6)
    for x, y in ((4, 4), (5, 4), (4, 5)): b(x, y, P['hi']); b(x, h - 1 - y, P['hi'])
    c = (w - 1) / 2
    for i in range(-9, 10):  # the crest's little plate
        for y in range(0, 9 - max(0, abs(i) - 5)): b(math.floor(c) - abs(i), y, P['plate'] if y and abs(i) < 9 and y < 8 - max(0, abs(i) - 5) else P['line'] if y else EDGE)
    {'sun': lambda: sun(g, int(c), 7, 3, P, half=True, f=b), 'moon': lambda: moon(g, int(c), 4, 3, P), 'wood': lambda: star(g, int(c), 4, 4, P, f=b)}[kind]()
    if name: ribbon(g, 9, 11, w - 10, 11, P, tails=False)
    return g.im


def up(im, z): return im.resize((im.width * z, im.height * z), Image.NEAREST)


def words(im, xy, text, size, fill, edge=None, wide=None):
    d = ImageDraw.Draw(im); f = FONT(size)
    while wide and d.textlength(text, font=f) > wide: size -= 1; f = FONT(size)
    d.text(xy, text, font=f, fill=fill, anchor='mm', stroke_width=round(size * .09) if edge else 0, stroke_fill=edge)


def art(card): return Image.open(os.path.join(ROOT, card['art'])).convert('RGBA')
def sym(k, z): im = Image.new('RGBA', (24, 24)); [im.putpixel(p, tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)) for p, c in SYM[k].items()]; return up(im, z)
SYM = cs.symbols()


def numbers(im, card, z, size, inset=0):
    a, h = sym(card.get('_el', 'sword'), z), sym('heart', z); y = im.height - a.height - inset
    im.alpha_composite(a, (inset, y)); im.alpha_composite(h, (im.width - h.width - inset, y))
    for s, x in ((card['attack'], inset + a.width / 2), (card['health'], im.width - inset - h.width / 2)): words(im, (x, y + a.height * .5), str(s), size if len(str(s)) < 3 else round(size * .9), '#ffffff', EDGE)


def card_close(kind, card, motif=None):
    fr, hole = close(kind, motif); im = Image.new('RGBA', fr.size); im.paste(art(card).resize((126, 126), Image.NEAREST), (17, 26)); mask = hole.split()[3]; out = fr.copy(); out.paste(im, (0, 0), mask)
    im = up(out, 2); P = PAL[kind]
    top = Grid(160, 200); ribbon(top, 50, 20, 109, 13, P, tails=False); im.alpha_composite(up(top.im, 2))  # the plate lies over the picture
    log, sand = [Image.open(os.path.join(ROOT, 'tools/emoji/atlas/fluent.webp')).convert('RGBA').crop(box(k)).resize((22, 22), Image.LANCZOS) for k in ('1fab5', '23f3')]
    im.alpha_composite(log, (112, 42)); words(im, (142, 54), str(card.get('cost') or 0), 20, P['ink']); im.alpha_composite(sand, (164, 42)); words(im, (194, 54), str(card.get('wait') or 0), 20, P['ink'])
    words(im, (160, 335), card['name'], 21, P['ink'], wide=158); numbers(im, card, 3, 42, 4); return im


def box(k):
    m = json.load(open(os.path.join(ROOT, 'tools/emoji/atlas/fluent.json'))); i = m['keys'].index(k); x, y = i % m['cols'] * m['pitch'] + m['pad'], i // m['cols'] * m['pitch'] + m['pad']; return (x, y, x + 64, y + 64)


def card_small(kind, card, hand):
    w, h = (76, 95) if hand else (72, 90); fr = up(small(kind, w, h, hand), 2); im = Image.new('RGBA', fr.size); s = h * 2 - 8; a = art(card).resize((s, s), Image.LANCZOS); im.paste(a, ((im.width - s) // 2, 4))
    m = Image.new('L', fr.size); ImageDraw.Draw(m).rounded_rectangle((2, 2, fr.width - 3, fr.height - 3), 8, fill=255); base = Image.new('RGBA', fr.size); base.paste(im, (0, 0), m); base.alpha_composite(fr)
    if hand: words(base, (w, 35), card['name'], 17, PAL[kind]['ink'], wide=w * 2 - 42)
    numbers(base, card, 3, 43); return base


def main():
    os.makedirs(OUT, exist_ok=True); el = {'marsh-wisp': 'magic', 'yeti': 'cold', 'ember-wisp': 'fire'}
    ids = ['otter-centurion', 'yeti', 'ember-wisp']; C = [dict(CARDS[i], _el=el.get(i, 'sword')) for i in ids]
    for kind in PAL:
        s = Image.new('RGBA', (900, 780), '#3c5a34'); words(s, (180, 30), NAMES[kind], 24, '#ffffff', EDGE); s.alpha_composite(card_close(kind, C[0]), (20, 56))
        words(s, (620, 30), 'hand, 76 px wide', 20, '#ffffff', EDGE); words(s, (620, 262), "a phone's board, 72 px wide", 20, '#ffffff', EDGE)
        for i, c in enumerate(C): s.alpha_composite(card_small(kind, c, True), (376 + i * 170, 50)); s.alpha_composite(card_small(kind, c, False), (380 + i * 170, 282))
        words(s, (450, 492), 'the sign at the top says the rarity: star Common, moon Rare, sun Legendary', 20, '#ffffff', EDGE)
        for i, (m, cid) in enumerate((('wood', 'bee-knight'), ('moon', 'ent'), ('sun', 'dolphin-knight'))): x = card_close(kind, CARDS[cid], m); s.alpha_composite(x.crop((0, 0, 320, 250)).resize((288, 225), Image.LANCZOS), (9 + i * 297, 520))
        s.convert('RGB').save(os.path.join(OUT, f'tarot-{kind}.webp'), quality=92, method=6)
    a = Image.new('RGB', (1040, 440), '#2a2119')
    for i, kind in enumerate(PAL): im = card_close(kind, C[0]); a.paste(im.convert('RGB'), (20 + i * 340, 20), im)
    a.save(os.path.join(OUT, 'tarot-three.webp'), quality=92, method=6)


if __name__ == '__main__':
    main()
