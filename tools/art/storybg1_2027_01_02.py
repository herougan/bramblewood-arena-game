#!/usr/bin/env python3
"""STORYBG1 (2027-01-02, owner 18:24 "The first two story scenes background example art is unacceptable"): the two dry places,
painted on the maps' own paintings at their own 344x192 pixels. The water is taken out (or a bed cut into the meadow), cracked
earth laid in by perspective, stones, and for Clovermead an old stone bridge built stone by stone.
Writes art/tentative/story-<place>.png, story-<place>-water.png (three water levels stacked, drawn in the bed's own pixels)
and story-<place>.json (glints, for the scene in bramblewood-storyfx.js).  Usage: python3 tools/art/storybg1_2027_01_02.py [--all]
--all also writes the second tries to docs/design/storybg1/ (not shipped)."""
import json, math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W, H = 344, 192
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

def load(name): return Image.open(f'{ROOT}/art/tentative/bg-{name}.png').convert('RGB')
def hx(s): return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))
def dith(x, y): return (BAYER[y % 4][x % 4] + .5) / 16
def noise(x, y, s=0):
    def h(i, j):
        n = (i * 374761393 + j * 668265263 + s * 2246822519) & 0xffffffff
        n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
        return (n ^ (n >> 16)) / 4294967295.0
    xi, yi = math.floor(x), math.floor(y); u, v = x - xi, y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v

def poly_mask(pts, jag=0.0, seed=1):
    m = Image.new('1', (W, H), 0); ImageDraw.Draw(m).polygon([(x, y) for x, y in pts], fill=1)
    if not jag: return {(x, y) for y in range(H) for x in range(W) if m.getpixel((x, y))}
    out = set()
    for y in range(H):
        for x in range(W):
            dx = int(round((noise(x * .13, y * .19, seed) - .5) * jag * 2)); dy = int(round((noise(x * .17, y * .11, seed + 7) - .5) * jag))
            X, Y = min(W - 1, max(0, x + dx)), min(H - 1, max(0, y + dy))
            if m.getpixel((X, Y)): out.add((x, y))
    return out

def span_mask(rows, jag=0.0, seed=1):
    """rows: [(y, left, right)] knots, straight between them"""
    L = [(l, y) for y, l, r in rows]; R = [(r, y) for y, l, r in rows]
    return poly_mask(L + R[::-1], jag, seed)

def depth_of(mask):
    """pixels to the nearest edge (the picture's own border is no bank)"""
    d, front = {}, []
    for (x, y) in mask:
        for a, b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= a < W and 0 <= b < H and (a, b) not in mask: d[(x, y)] = 0; front.append((x, y)); break
    i = 0
    while i < len(front):
        x, y = front[i]; i += 1
        for p in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if p in mask and p not in d: d[p] = d[(x, y)] + 1; front.append(p)
    return d

def cracked(img, mask, ramp, horizon, seed=3, cell=1.0, haze=None, haze_to=0, least=3.0):
    """ramp: {'crack','shade','base','light','rim'} earth colours; cells shrink toward the horizon (ground plane)."""
    rnd = random.Random(seed); px = img.load(); lab = {}; pts = {}
    def ground(x, y):
        d = max(least, y - horizon); return ((x - W / 2) / d * 4.1 / cell + (noise(x * .09, y * .09, seed) - .5) * .55, math.log(d) * 7.6 / cell + (noise(x * .11, y * .11, seed + 1) - .5) * .5)   # plates twice as wide as deep, growing toward the eye
    def site(i, j):
        if (i, j) not in pts:
            r = random.Random((i * 92821) ^ (j * 68917) ^ seed); pts[(i, j)] = (i + .12 + r.random() * .76, j + .12 + r.random() * .76, r.random())
        return pts[(i, j)]
    for (x, y) in mask:
        X, Z = ground(x, y); ci, cj = math.floor(X), math.floor(Z); best = None
        for j in range(cj - 1, cj + 2):
            for i in range(ci - 1, ci + 2):
                sx, sz, t = site(i, j); q = (X - sx) ** 2 + (Z - sz) ** 2
                if best is None or q < best[0]: best = (q, (i, j), t)
        lab[(x, y)] = best[1:]
    for (x, y) in mask:
        k, t = lab[(x, y)]; far = y - horizon < 14
        other = lambda a, b: (a, b) in lab and lab[(a, b)][0] != k
        tone = ramp['base'] if t < .5 else ramp['light'] if t < .8 else mix(ramp['base'], ramp['shade'], .45)
        if noise(x * .22, y * .3, seed + 5) > .7 and dith(x, y) > .45: tone = mix(tone, ramp['shade'], .35)
        c = tone
        if other(x + 1, y) or other(x, y + 1): c = ramp['crack'] if not far else mix(ramp['crack'], tone, .45)
        elif other(x - 1, y) or other(x, y - 1): c = ramp['rim'] if not far else tone          # the lip of a curled plate, lit from the upper left
        elif other(x + 2, y) or other(x, y + 2): c = mix(tone, ramp['shade'], .55)
        elif rnd.random() < .012: c = ramp['shade']
        elif rnd.random() < .008: c = ramp['rim']
        if haze and y < haze_to:
            a = min(1.0, (haze_to - y) / max(1, haze_to - horizon))
            if a > dith(x, y) * 1.15: c = mix(c, haze, .62)
            else: c = mix(c, haze, a * .3)
        px[x, y] = c

def bank(img, mask, outline, face, face_light, lip, height=5, seed=5):
    """the drop into the bed: the far and side edges show their face, a lit lip above it, a dark foot and its shadow below"""
    px = img.load()
    for x in range(W):
        for y in range(H):
            if (x, y) not in mask or (x, y - 1) in mask or y == 0: continue
            h = max(1, int(round(height * min(1.0, .25 + (y - 60) / 90) + (noise(x * .21, y * .2, seed) - .5) * 3)))
            px[x, y - 1] = lip
            for i in range(h):
                if (x, y + i) in mask:
                    n = noise(x * .6, (y + i) * .35, seed + 2)
                    px[x, y + i] = outline if i == h - 1 else face_light if n > .6 else mix(face, outline, .35) if n < .3 else face
            for i in range(h, h + 2):
                if (x, y + i) in mask and dith(x, y + i) > .35 * (i - h + 1): px[x, y + i] = mix(px[x, y + i], outline, .35)
    for (x, y) in mask:                                                                      # side edges
        for dx in (-1, 1):
            if 0 <= x + dx < W and (x + dx, y) not in mask:
                px[x, y] = outline
                if 0 <= x - dx < W and (x - dx, y) in mask: px[x - dx, y] = mix(face, face_light, dith(x, y)) if dx > 0 else mix(face, outline, .4)

def stone(img, cx, cy, rx, ry, dark, base, light, moss=None, shadow=True):
    px = img.load()
    if shadow:
        for y in range(int(cy + ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx), int(cx + rx + 3)):
                if 0 <= x < W and 0 <= y < H and ((x - cx - 2) / (rx + 1)) ** 2 + ((y - cy - ry) / 1.8) ** 2 <= 1: px[x, y] = mix(px[x, y], dark, .55)
    pts = []
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if 0 <= x < W and 0 <= y < H and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (noise(x * .7, y * .7, 11) - .5) * .35: pts.append((x, y))
    s = set(pts)
    for (x, y) in pts:
        u = (x - cx) / rx * .6 + (y - cy) / ry
        c = light if u < -.45 else base if u < .35 else mix(base, dark, .5)
        if moss and (y - cy) / ry < -.3 and noise(x * .5, y * .5, 4) > .52: c = moss
        if (x + 1, y) not in s or (x, y + 1) not in s: c = dark
        px[x, y] = c
    return s

def tuft(img, x, y, h, cols, seed):
    r = random.Random(seed); px = img.load()
    for b in range(r.randint(4, 7)):
        bx = x + r.randint(-3, 3); lean = r.uniform(-.55, .55); n = r.randint(max(2, h // 2), h)
        for i in range(n):
            X, Y = int(round(bx + lean * i * i / n)), y - i
            if 0 <= X < W and 0 <= Y < H: px[X, Y] = cols[0] if i < 1 else cols[1] if i < n * .65 else cols[2]

def paste_back(img, src, test):
    a, b = img.load(), src.load()
    for y in range(H):
        for x in range(W):
            if test(x, y, b[x, y]): a[x, y] = b[x, y]

# ---------------------------------------------------------------- the old bridge
STONE = {'out': hx('2b2119'), 'dark': hx('5a4a3a'), 'mid': hx('8c7a60'), 'base': hx('a8957a'), 'light': hx('cdbb97'), 'lit': hx('efe0bb'), 'moss': hx('5b7f2c'), 'moss2': hx('86a83c')}

def bridge(img, x0, x1, cx, top, thick, base_y, rx, ry, seed=21, shade=0.0, tint=None):
    """a humped bridge seen from the bed: coping stones, coursed spandrels, a ring of wedge stones round an open arch"""
    px = img.load(); r = random.Random(seed); S = STONE
    def col(c): return mix(c, tint, shade) if tint else c
    deck = lambda x: int(round(top + ((x - cx) / (x1 - x0) * 2) ** 2 * thick))
    spring = base_y - ry * .35
    def arch(x, y, gx=0.0, gy=0.0):
        a, b = rx + gx, ry + gy
        if y >= spring: return abs(x - cx) < a
        return ((x - cx) / a) ** 2 + ((y - spring) / (b - ry * .35 + .01)) ** 2 < 1
    # courses of stones, each its own width and tone
    tones = {}
    for x in range(x0, x1 + 1):
        d = deck(x)
        for y in range(d, base_y + 1):
            if arch(x, y): continue
            row = (y - d) // 6; off = (row * 7) % 13
            w = 12; idx = (x + off + int(noise((x + off) / 12.0, row, 3) * 5)) // w
            nxt = (x + 1 + off + int(noise((x + 1 + off) / 12.0, row, 3) * 5)) // w
            t = tones.setdefault((row, idx), r.random())
            c = S['base'] if t < .55 else S['light'] if t < .75 else S['mid']
            n = noise(x * .55, y * .55, seed)
            if n > .68: c = mix(c, S['lit'], .35)
            elif n < .28: c = mix(c, S['dark'], .35)
            if (y - d) % 6 == 5 or idx != nxt: c = S['dark']
            elif (y - d) % 6 == 0: c = mix(c, S['lit'], .4)
            if y > base_y - 9 and noise(x * .16, y * .24, 8) > .52: c = S['moss'] if dith(x, y) > .35 else S['moss2']
            if noise(x * .07, y * .3, 31) > .74 and dith(x, y) > .55: c = mix(c, S['moss'], .65)
            px[x, y] = col(c)
    # the ring: wedge stones by angle
    for x in range(cx - rx - 7, cx + rx + 8):
        for y in range(int(spring - ry - 7), base_y + 1):
            if arch(x, y) or not arch(x, y, 6, 6) or y < deck(x): continue
            ang = math.atan2(min(0, y - spring), x - cx); seg = int((ang + math.pi) / (math.pi / 13)) if y < spring else 100 + int(y - spring) // 5
            ang2 = math.atan2(min(0, y - spring), x + 1 - cx); seg2 = int((ang2 + math.pi) / (math.pi / 13)) if y < spring else seg
            c = S['light'] if seg % 2 else S['base']
            if seg != seg2 or (y >= spring and int(y - spring) % 5 == 4): c = S['dark']
            if not arch(x, y, 6, 6) or not arch(x, y - 1, 7, 7): c = S['lit']
            if arch(x, y, 1.2, 1.2): c = S['out']
            elif arch(x, y, 2.6, 2.6): c = mix(c, S['dark'], .45) if x > cx - rx * .3 else c
            if not arch(x, y, 6, 6) is False and arch(x, y, 6, 6) and not arch(x, y, 5, 5): c = S['dark']
            px[x, y] = col(c)
    # the inside of the arch: its right-hand wall in shadow
    for x in range(cx - rx, cx + rx + 1):
        for y in range(int(spring - ry), base_y + 1):
            if arch(x, y) and not arch(x + 7, y - 2): px[x, y] = col(mix(S['dark'], S['out'], .55 if not arch(x + 4, y - 1) else .15))
            elif arch(x, y) and not arch(x, y - 5): px[x, y] = mix(px[x, y], S['out'], .5 if dith(x, y) > .25 else .25)
    # coping: the low wall on top, stone by stone, one fallen out
    x = x0
    while x <= x1:
        w = r.randint(7, 11); missing = cx + 30 < x < cx + 41
        for i in range(x, min(x + w, x1 + 1)):
            d = deck(i)
            for y in range(d - (0 if missing else 7), d + 1):
                k = y - (d - 7)
                c = S['out'] if (i == x or y == d - 7 or y == d) else S['lit'] if k <= 2 else S['light'] if k <= 3 else S['mid'] if k >= 5 else S['base']
                if k <= 2 and noise(i * .3, w, 13) > .6: c = S['moss2'] if k < 2 else S['moss']
                if 0 <= y < H: px[i, y] = col(c)
        x += w
    for x in range(x0, x1 + 1):                                                   # the joint under the coping and moss that hangs from it
        d = deck(x)
        if not arch(x, d + 1): px[x, d + 1] = col(S['dark'])
        n = noise(x * .19, 2, 17)
        if n > .62:
            for y in range(d - 1, d + 1 + int((n - .62) * 22)):
                if y <= base_y and not arch(x, y): px[x, y] = col(S['moss2'] if y < d + 1 else S['moss'])
    return deck

# ---------------------------------------------------------------- water, in the bed's own pixels
def water(base, mask, depth, sky, shore, name_seed, reflect_from, levels=((.62, 9), (.38, 6), (.14, 3)), keep=frozenset(), extra=None, mirror=.34):
    """three levels: the bed's deepest pixels first. Colour = the picture above, mirrored, over the sky's colour; a pale lip at the edge."""
    ys = [y for _, y in mask]; ymin, ymax = min(ys), max(ys); src = base.load(); frames = []
    top = max(depth.values()) or 1
    for lv, (frac, cap) in enumerate(levels):
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load(); th = min(cap, top * frac)
        wet = {p for p in mask if depth.get(p, 0) + (noise(p[0] * .1, p[1] * .22, name_seed) - .5) * 9 > th}
        for (x, y) in wet:
            ry = max(0, min(H - 1, 2 * reflect_from - y + int(round(math.sin(y * 1.3 + x * .07))))); refl = src[x, ry]
            c = mix(sky, refl, mirror)
            c = mix(c, shore, max(0.0, min(.5, (y - reflect_from) / 140)))
            if noise(x * .09, y * .9, name_seed + 3) > .72: c = mix(c, (255, 255, 255), .22)
            elif noise(x * .08, y * .8, name_seed + 9) > .74: c = mix(c, shore, .4)
            if (x, y - 1) not in wet: c = mix(c, shore, .55)                                   # the far bank throws its shadow
            elif (x, y + 1) not in wet or (x - 1, y) not in wet or (x + 1, y) not in wet: c = mix(c, (244, 250, 236), .6)
            px[x, y] = c + (255,)
        for p in wet & keep: px[p] = (0, 0, 0, 0)                                             # what floats stays on top of the water
        for (x, y) in mask - wet - keep:                                                              # damp earth round the water
            if any(p in wet for p in ((x - 2, y), (x + 2, y), (x, y - 1), (x, y + 1), (x - 4, y), (x + 4, y), (x, y + 2))):
                px[x, y] = mix(src[x, y], (52, 36, 22), .42) + (255,)
        frames.append(im)
    if extra: frames.append(extra)
    sheet = Image.new('RGBA', (W, H * len(frames)), (0, 0, 0, 0))
    for i, f in enumerate(frames): sheet.paste(f, (0, i * H))
    r = random.Random(name_seed); full = [(x, y) for (x, y) in mask if all(frames[2].getpixel((min(W - 1, max(0, x + d)), y))[3] for d in (-6, 0, 6)) and depth.get((x, y), 0) > 5]
    r.shuffle(full); glints = []
    for x, y in full:
        if all(abs(x - a) > 16 or abs(y - b) > 5 for a, b in glints): glints.append((x, y))
        if len(glints) >= 14: break
    return sheet, glints

def q(img, n=56):
    """back to a painting's short palette, no dithering of the quantiser's own"""
    return img.convert('RGB').quantize(n, method=Image.MAXCOVERAGE, dither=Image.NONE).convert('RGB')

def save(out, name, img, wsheet=None, glints=None, spots=None):
    os.makedirs(out, exist_ok=True); img.save(f'{out}/{name}.png', optimize=True)
    if wsheet is not None:
        wsheet.quantize(64, method=Image.FASTOCTREE, dither=Image.NONE).save(f'{out}/{name}-water.png', optimize=True)
        print(name, 'glints', json.dumps(glints[:10], separators=(',', ':')), 'flowers', json.dumps(spots, separators=(',', ':')))
    print(name, len(set(img.getdata())), 'colours')

# ================================================================ Clovermead, the dry river
def clovermead():
    src = load('mq'); img = src.copy()
    bed = span_mask([(67, 196, 203), (73, 188, 204), (80, 170, 200), (90, 138, 190), (100, 122, 196), (110, 112, 214), (122, 108, 232), (136, 96, 240),
                     (150, 78, 246), (166, 70, 262), (180, 60, 276), (192, 46, 292)], jag=5, seed=4)
    earth = {'crack': hx('6d4a30'), 'shade': hx('a8825a'), 'base': hx('caa574'), 'light': hx('dabd8a'), 'rim': hx('f1dcae')}
    cracked(img, bed, earth, horizon=58, seed=6, haze=hx('e4dcb4'), haze_to=82)
    bank(img, bed, hx('3a2a1c'), hx('7d5a3a'), hx('a07c52'), hx('afcc53'), height=7)
    r = random.Random(9); px = img.load()
    for y in range(74, 192, 3):                                              # stones and grass along both banks
        row = [x for x in range(W) if (x, y) in bed]
        if not row: continue
        k = min(1.0, (y - 66) / 110)
        for x, side in ((row[0], 1), (row[-1], -1)):
            if r.random() < .5: stone(img, x + side * r.randint(2, 5), y, 1.6 + 4.5 * k * r.random() + k, 1.2 + 2.6 * k * r.random() + .4, hx('3f3226'), hx('9a8a70'), hx('d8c8a4'), moss=hx('6a8c30') if r.random() < .4 else None)
            if r.random() < .75: tuft(img, x - side, y + 1, 3 + int(9 * k), (hx('264b23'), hx('54842e'), hx('98b347')), y * 7 + x)
    proud = set()
    for x, y, rx, ry in ((150, 128, 7, 4), (161, 131, 4, 2.5), (208, 140, 5, 3), (122, 158, 10, 6), (136, 164, 5, 3), (228, 172, 12, 7), (178, 112, 3, 2), (190, 152, 3, 2), (196, 176, 4, 2.4)):
        top = stone(img, x, y, rx, ry, hx('3f3226'), hx('a8957a'), hx('e4d4ae'), moss=hx('6a8c30') if rx > 6 else None)
        if rx > 3.5: proud |= top
    for i in range(70):                                                       # pebbles
        x, y = r.randint(90, 260), r.randint(100, 190)
        if (x, y) in bed and (x + 1, y) in bed: px[x, y] = hx('8c7a60'); px[x + 1, y] = hx('6d5a46'); px[x, y - 1] = hx('efe0bb')
    before = img.copy()
    deck = bridge(img, 92, 250, 170, 74, 15, 116, 34, 30, seed=22)
    for x in range(106, 242):                                                 # its shadow on the bed
        for y in range(117, 125):
            if (x, y) in bed and abs(x - 170) > 31 and dith(x, y) > (y - 117) / 9: px[x, y] = mix(px[x, y], hx('3a2a1c'), .4)
    for x in range(140, 206):
        for y in range(111, 117):
            if abs(x - 170) < 33 and (x, y) in bed: px[x, y] = mix(px[x, y], hx('3a2a1c'), .2)
    for i, (x, y, h) in enumerate(((95, 118, 14), (106, 120, 10), (118, 119, 7), (131, 117, 5), (210, 118, 6), (224, 119, 9), (236, 121, 12), (248, 116, 15))):
        tuft(img, x, y, h, (hx('264b23'), hx('45722b'), hx('98b347')), 40 + i); tuft(img, x + 4, y + 2, h - 2, (hx('193c1e'), hx('335e26'), hx('7cac35')), 90 + i)
    for x, y, rx, ry in ((137, 118, 4, 2.5), (204, 118, 5, 3), (214, 122, 3, 2), (130, 122, 2.5, 1.8)):
        stone(img, x, y, rx, ry, hx('3f3226'), hx('a8957a'), hx('e4d4ae'))
    # the painting's own fence, tall grass and front leaves stay in front of everything
    paste_back(img, src, lambda x, y, c: (x < 62 or x > 286) and y > 60)
    paste_back(img, src, lambda x, y, c: c[1] > c[0] and min(((x - 66) / 50) ** 2 + ((y - 190) / 20) ** 2, ((x - 280) / 40) ** 2 + ((y - 188) / 24) ** 2) < .7 + noise(x * .3, y * .3, 9) * .6)
    for x, y, h in ((66, 188, 16), (82, 192, 12), (100, 194, 9), (262, 190, 14), (278, 188, 17), (120, 196, 8), (244, 194, 9)):
        tuft(img, x, y, h, (hx('122d1c'), hx('335e26'), hx('7cac35')), x)
    img = q(img)
    def through(x, y): return abs(x - 170) < 33 and (y >= 106 or ((x - 170) / 33.5) ** 2 + ((y - 105.5) / 19.0) ** 2 < 1)
    open_bed = {p for p in bed if p[1] >= 118 or (p[1] >= 88 and through(*p))}
    d = depth_of(open_bed)
    sheet, glints = water(img, open_bed, d, hx('7fb4c4'), hx('2f5a52'), 61, reflect_from=118, keep=frozenset(proud), mirror=.52)
    return img, sheet, glints, [[170, 141], [146, 133], [196, 146], [182, 127], [136, 150], [210, 132], [164, 158]]

# ---------------------------------------------------------------- Clovermead, second try: the wooded stream (bg-mf) gone dry
def clovermead_b():
    src = load('mf'); img = src.copy(); px = img.load()
    zone = span_mask([(122, 172, 194), (132, 150, 172), (142, 110, 140), (152, 112, 164), (162, 136, 192), (170, 128, 194), (180, 110, 186), (192, 86, 170)], jag=2, seed=8)
    wet = {(x, y) for (x, y) in zone if src.getpixel((x, y))[2] > src.getpixel((x, y))[0] + 8}
    for _ in range(3):
        wet |= {(x + a, y + b) for x, y in wet for a, b in ((1, 0), (-1, 0), (0, 1)) if 0 <= x + a < W and 0 <= y + b < H}
    earth = {'crack': hx('4a3626'), 'shade': hx('6f573a'), 'base': hx('96794f'), 'light': hx('a98d5e'), 'rim': hx('c9b27c')}
    cracked(img, wet, earth, horizon=110, seed=12, cell=1.1, haze=hx('a8be7b'), haze_to=132)
    bank(img, wet, hx('241c12'), hx('52401f'), hx('746140'), hx('99b055'), height=4)
    for x, y, rx, ry in ((123, 147, 5, 3), (150, 166, 7, 4), (113, 183, 8, 5), (167, 177, 4, 3)):
        stone(img, x, y, rx, ry, hx('241c12'), hx('746140'), hx('b2a160'), moss=hx('597040'))
    bridge(img, 108, 238, 170, 106, 12, 141, 24, 22, seed=7, shade=.22, tint=hx('3f6147'))
    for i, x in enumerate((112, 122, 134, 206, 218, 230)): tuft(img, x, 143 + i % 2 * 2, 9, (hx('21301f'), hx('4b6133'), hx('99b055')), i)
    paste_back(img, src, lambda x, y, c: (x < 96 or x > 244))
    return q(img)

# ================================================================ Gatorback Swamp, the shrunken pond
def in_ell(x, y, cx, cy, rx, ry, j=0.0, seed=0):
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (noise(x * .11, y * .25, seed) - .5) * j

def pad(img, cx, cy, rx, turn, seed):
    """a lily pad lying flat on the mud: its shadow, a notch, veins, a yellowed curled rim"""
    px = img.load(); ry = max(2.0, rx * .36)
    for y in range(int(cy - ry) - 1, int(cy + ry) + 4):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 4):
            if 0 <= x < W and 0 <= y < H and ((x - cx - 1) / rx) ** 2 + ((y - cy - 2) / ry) ** 2 <= 1: px[x, y] = mix(px[x, y], hx('141208'), .55)
    pts = set()
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            u, v = (x - cx) / rx, (y - cy) / ry
            if u * u + v * v <= 1 and not (abs(math.atan2(v, u) - turn) < .34 and u * u + v * v > .04): pts.add((x, y))
    dry = noise(seed, 1.5, 2)
    for x, y in pts:
        u, v = (x - cx) / rx, (y - cy) / ry; a = math.atan2(v, u)
        c = hx('8fa838') if u + v < -.35 else hx('6d8a2e') if u + v < .6 else hx('4d6a28')
        if u * u + v * v > .45 and abs((a * 7 / math.pi) % 1 - .5) < .14: c = hx('a9bc4a')
        if noise(x * .35, y * .6, seed) > .68 - dry * .15: c = hx('a88c34') if u + v < 0 else hx('7c6428')
        if (x, y + 1) not in pts or (x + 1, y) not in pts: c = hx('222d14')
        elif (x, y - 1) not in pts: c = hx('b9c95a')
        px[x, y] = c
    return pts

def reeds(img, x, y, h, seed, faint=0.0):
    """a clump of dry reeds, some with their brown heads"""
    r = random.Random(seed); px = img.load(); sky = hx('9ac48b')
    for b in range(r.randint(7, 10)):
        bx = x + r.randint(-5, 5); lean = r.uniform(-.34, .34); n = r.randint(h // 2, h + 3); head = b < 3
        for i in range(n):
            X, Y = int(round(bx + lean * i * i / n)), y - i + r.randint(0, 0)
            if not (0 <= X < W - 1 and 0 <= Y < H): continue
            c = hx('2b3a20') if i < 2 else hx('6b6b3c') if i < n * .5 else hx('95a232') if b % 2 else hx('b2a160')
            px[X, Y] = mix(c, sky, faint)
            if i < n * .7 and not faint: px[X + 1, Y] = mix(hx('222118'), sky, faint)
            if head and n - 6 <= i < n - 1: px[X, Y] = mix(hx('6a4a28'), sky, faint); px[X + 1, Y] = mix(hx('3f2c18'), sky, faint)

def flower(img, x, y):
    px = img.load()
    for dx, dy, c in ((0, -3, 'f6d6dc'), (-1, -2, 'f6d6dc'), (1, -2, 'e79cb0'), (-3, -1, 'f6d6dc'), (-2, -1, 'fbeaea'), (0, -2, 'fbeaea'), (0, -1, 'f9e921'), (-1, -1, 'fbeaea'), (1, -1, 'e79cb0'), (2, -1, 'e79cb0'), (3, -1, 'c56e8c'), (-2, 0, 'e79cb0'), (-1, 0, 'e79cb0'), (0, 0, 'c56e8c'), (1, 0, 'c56e8c'), (2, 0, 'c56e8c')):
        px[x + dx, y + dy] = hx(c)

def gator():
    src = load('mw'); img = src.copy()
    zone = poly_mask([(48, 141), (78, 126), (110, 118), (134, 111), (204, 110), (240, 117), (262, 134), (286, 148), (290, 172), (262, 192), (66, 192), (48, 170)], jag=4, seed=2)
    def is_water(c):
        r, g, b = c; return g > r + 8 and b > r - 42 and g - b < 66 and g > 55
    bedm = {(x, y) for (x, y) in zone if is_water(src.getpixel((x, y)))}
    for _ in range(2):                                                          # close pinholes left by the ripples
        bedm |= {(x, y) for (x, y) in zone if sum((a, b) in bedm for a, b in ((x - 1, y), (x + 1, y), (x - 2, y), (x + 2, y), (x, y - 1), (x, y + 1))) >= 4}
    # the painted leaves that floated: taken out, the flat pads are painted fresh below
    for (x, y) in zone - bedm:
        r, g, b = src.getpixel((x, y))
        if 128 < y and g >= r and b < g - 18 and sum((x + d, y) in bedm for d in range(-14, 15)) > 15 and sum((x, y + d) in bedm for d in range(-7, 8)) > 7: bedm.add((x, y))
    pond = {(x, y) for (x, y) in bedm if in_ell(x, y, 164, 137, 36, 11, .75, 5) or in_ell(x, y, 191, 130, 17, 6, .8, 9)}
    mud = bedm - pond
    earth = {'crack': hx('46391f'), 'shade': hx('96824f'), 'base': hx('b8a26a'), 'light': hx('cab57c'), 'rim': hx('ece0a8')}
    cracked(img, mud, earth, horizon=96, seed=17, cell=1.12, haze=hx('b7d2a0'), haze_to=138, least=34)
    px = img.load()
    for (x, y) in mud:                                                          # far off the cracks close up into pale flats, then the haze
        if y >= 126: continue
        a = min(1.0, max(0.0, (126 - y) / 16.0))
        if y > 118 + noise(x * .15, y * .5, 40) * 7: continue
        n = noise(x * .07, y * .75, 41); c = hx('b8a26a') if n < .45 else hx('cab57c') if n < .72 else hx('a89660')
        if noise(x * .19, y * .9, 43) > .78: c = hx('8c7c4c')
        c = mix(c, hx('b7d2a0'), a * .62)
        if (x, y - 1) not in bedm: c = mix(hx('5b8c6b'), c, .35)
        elif (x, y - 2) not in bedm and dith(x, y) > .4: c = hx('d8dcae')
        px[x, y] = c
    for (x, y) in mud:                                                          # roots and logs cast onto the bed
        if any(0 <= x + a < W and y + b >= 0 and (x + a, y + b) not in bedm and y > 128 for a, b in ((-2, -1), (0, -2), (0, -3))): px[x, y] = mix(px[x, y], hx('222118'), .34)
    # the shore of the pond: wet black mud, then a dried pale line where the water stood last week
    d_pond = lambda x, y, s: in_ell(x, y, 164, 137, 36 + s * 2.2, 11 + s, .75, 5) or in_ell(x, y, 191, 130, 17 + s * 1.6, 6 + s * .7, .8, 9)
    for (x, y) in mud:
        if d_pond(x, y, 3): px[x, y] = mix(hx('4a4326'), px[x, y], .25 if d_pond(x, y, 1.4) else .5)
        elif d_pond(x, y, 10) and not d_pond(x, y, 8.6) and dith(x, y) > .25: px[x, y] = hx('d6cd92')
        elif d_pond(x, y, 17) and not d_pond(x, y, 16) and dith(x, y) > .5: px[x, y] = hx('bfb57c')
    pale, sh = hx('b3dba0'), hx('3a5542')
    for (x, y) in pond:                                                          # what water is left: the painting's own, sunk and darker
        c = src.getpixel((x, y))
        if not is_water(c): c = hx('5b8c6b')
        c = mix(c, sh, .16)
        if (x, y - 1) not in pond: c = hx('2b3a20')
        elif (x, y - 2) not in pond: c = mix(c, hx('2b3a20'), .5)
        elif (x, y + 1) not in pond: c = pale
        elif (x - 1, y) not in pond or (x + 1, y) not in pond: c = mix(c, pale, .5)
        px[x, y] = c
    r = random.Random(3)
    for i in range(60):
        x, y = r.randint(60, 280), r.randint(124, 190)
        if (x, y) in mud and (x + 1, y) in mud: px[x, y] = hx('52432a'); px[x + 1, y] = hx('34301a'); px[x, y - 1] = hx('c9bb7c')
    for x, y, h in ((112, 141, 9), (215, 139, 11), (206, 160, 8), (106, 156, 7), (96, 132, 8), (248, 131, 10), (236, 166, 7)):
        tuft(img, x, y, h, (hx('3a2f18'), hx('808145'), hx('c9bb7c')), x * 3)
    for i, (x, y, h) in enumerate(((122, 136, 26), (127, 140, 18), (116, 140, 15), (208, 132, 25), (214, 136, 17), (204, 128, 14), (140, 124, 9), (190, 122, 8), (84, 134, 14), (262, 140, 15), (100, 122, 8), (232, 120, 9))):
        reeds(img, x, y, h, 60 + i, faint=max(0.0, (122 - y) / 30.0))
    floats = set()
    for x, y, rx, turn in ((88, 172, 13, .5), (119, 182, 9, 2.5), (99, 151, 8, -2.2), (231, 154, 10, -.4), (178, 176, 12, 1.9), (143, 125, 6, .2), (220, 127, 5, 2.9), (252, 184, 8, -1.4), (131, 170, 6, -.8)):
        floats |= pad(img, x, y, rx, turn, x)
    floats |= pad(img, 150, 139, 9, 2.4, 5) | pad(img, 182, 132, 7, -.3, 8); flower(img, 184, 130)
    img = q(img)
    one = img.copy(); cut = pad(one, 164, 146, 11, 2.2, 14); flower(one, 167, 144)                # the pad that comes afloat, a layer of its own
    cut |= {(167 + a, 144 + b) for a in range(-3, 4) for b in range(-3, 1) if one.getpixel((167 + a, 144 + b)) != img.getpixel((167 + a, 144 + b))}
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for p in cut: layer.putpixel(p, one.getpixel(p) + (255,))
    # water comes back over the mud it left: the whole old bed
    full = mud | pond; d = depth_of(full)
    d = {p: d.get(p, 0) for p in full}
    sheet, glints = water(img, full, d, hx('a6d4a6'), hx('2f5040'), 77, reflect_from=118, levels=((.7, 11), (.4, 7), (.12, 2)), keep=frozenset(floats), extra=layer)
    return img, sheet, glints, [[128, 168], [205, 166], [234, 146], [116, 141], [180, 176], [158, 184], [218, 134]]

# ---------------------------------------------------------------- Gatorback, second try: the beaver pond (bg-mp) drained
def gator_b():
    src = load('mp'); img = src.copy(); px = img.load()
    zone = poly_mask([(40, 118), (200, 96), (300, 104), (300, 150), (230, 192), (0, 192), (0, 150)], jag=4, seed=3)
    def is_water(c): return c[1] > 118 and c[2] > 100 and c[0] > 90
    bedm = {(x, y) for (x, y) in zone if is_water(src.getpixel((x, y)))}
    pond = {(x, y) for (x, y) in bedm if in_ell(x, y, 188, 120, 52, 11, .7, 5)}
    earth = {'crack': hx('4f3b2d'), 'shade': hx('8a6b48'), 'base': hx('a9865b'), 'light': hx('bc9c6c'), 'rim': hx('dcc794')}
    cracked(img, bedm - pond, earth, horizon=82, seed=23, haze=hx('d0e0da'), haze_to=122)
    for (x, y) in pond:
        if (x, y - 1) not in pond: px[x, y] = hx('3a4b31')
        elif (x, y + 1) not in pond: px[x, y] = hx('eef5dd')
    for x, y, rx, turn in ((70, 168, 13, .5), (112, 150, 10, 2.5), (150, 176, 12, -2.2), (228, 140, 8, -.4), (186, 158, 9, 1.9)):
        pad(img, x, y, rx, turn, x)
    return q(img)

if __name__ == '__main__':
    art = f'{ROOT}/art/tentative'; doc = f'{ROOT}/docs/design/storybg1'
    img, sheet, glints, spots = clovermead(); save(art, 'story-clovermead', img, sheet, glints, spots)
    img, sheet, glints, spots = gator(); save(art, 'story-gatorback', img, sheet, glints, spots)
    if '--all' in sys.argv:
        save(doc, 'try-b-clovermead', clovermead_b()); save(doc, 'try-b-gatorback', gator_b())
