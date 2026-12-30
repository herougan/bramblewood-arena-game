#!/usr/bin/env python3
"""VILLAGE1 mock-up (2026-12-30): the art beside index.html, on the kit's grid (wide 344 x 192, tall 192 x 344, one art pixel, 48 colours).
   python3 docs/design/village1-mock/prep.py   -> art/*.png, art/night/*.png and pieces.js (name: [width, height, foot x, foot y])
Whatever art/village/kit has (this tree, else the branch villageart1) is taken from there; the rest is a stand-in: buildings cut from
art/village/buildings.webp and docs/review/img/village-sprites.webp, brought to one pixel size and the kit's palette; small things drawn here."""
import io, json, math, os, random, subprocess
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', '..'); OUT = os.path.join(HERE, 'art')
def kit(f):  # a file of the kit, or None
    p = os.path.join(ROOT, 'art/village/kit', f)
    if os.path.exists(p): return open(p, 'rb').read()
    r = subprocess.run(['git', '-C', ROOT, 'show', 'villageart1:art/village/kit/' + f], capture_output=True); return r.stdout if r.returncode == 0 else None
hx = lambda s: tuple(int(s.lstrip('#')[i:i+2], 16) for i in (0, 2, 4))
PAL = np.array([hx(k) for k in json.loads(kit('palette.json'))['colors']], float)
def snap(rgb):  # nearest colour of the kit's palette
    w = np.array([.9, 1.25, .75]); d = (((np.asarray(rgb, float)[..., None, :] - PAL) * w) ** 2).sum(-1); return PAL[d.argmin(-1)]
# names used by the drawings below
P = {k: tuple(int(q) for q in snap(hx(v))) for k, v in dict(cream='fff6e4', cream2='e8dcb8', cream3='dccf9e', line='c9b483', ink='2f2013', wood='4a3520', wood2='7d4a15', acc='8e5418', wood3='c9985f', wood4='c9b483', gold='f2c94c', gold2='e8a04a', gold3='fff6e4',
  g0='2c3f28', g1='3f5c3a', g2='5f7a39', g3='7f9446', s2='5f9a98', s4='8fbcb0', r0='332f2b', r1='4d463f', r2='8f8371', r3='b3a68f', r4='d8cdb8',
  red0='5c231f', red='b84a2e', red2='d9713a', blue='6fb3cc', blue2='3f7a82', white='ffffff').items()}

def cut(src, box, width, key=None):
    im = src.crop(box).convert('RGBA'); a = np.asarray(im).astype(float)
    if key is not None: a[..., 3] = np.where(np.abs(a[..., :3] - key).sum(-1) < 26, 0, 255)
    a[..., :3] *= a[..., 3:] / 255
    h = round(im.height * width / im.width); ch = [np.asarray(Image.fromarray(a[..., i].astype('float32')).resize((width, h), Image.LANCZOS)) for i in range(4)]
    al = np.clip(ch[3], 1, 255); rgb = np.clip(np.stack(ch[:3], -1) / al[..., None] * 255, 0, 255)
    m = rgb.mean(); rgb = np.clip((rgb - m) * 1.12 + m * 1.04, 0, 255); rgb = rgb * np.array([1.05, 1.0, .88])  # late light
    out = np.dstack([snap(rgb), np.where(ch[3] > 118, 255, 0)]).astype('uint8'); keep = np.zeros(out.shape[:2], bool); seen = out[..., 3] == 0  # stray specks beside the cut-out go
    for y0, x0 in zip(*np.nonzero(~seen)):
        if seen[y0, x0]: continue
        st, comp = [(y0, x0)], []; seen[y0, x0] = True
        while st:
            y, x = st.pop(); comp.append((y, x))
            for v, u in ((y+1, x), (y-1, x), (y, x+1), (y, x-1), (y+1, x+1), (y-1, x-1), (y+1, x-1), (y-1, x+1)):
                if 0 <= v < seen.shape[0] and 0 <= u < seen.shape[1] and not seen[v, u]: seen[v, u] = True; st.append((v, u))
        if len(comp) > 24: keep[tuple(zip(*comp))] = True
    out[~keep] = 0; im = Image.fromarray(out); return im.crop(im.getbbox())

def shadow(im, foot=.86, w=.5):  # its own short shadow, to the lower right
    c = Image.new('RGBA', (im.width + 5, im.height + 2)); d = ImageDraw.Draw(c); y = im.height - 2
    d.ellipse([im.width * (.5 - w * .85), y - 4, im.width * (.5 + w) + 4, y + 3], fill=P['g0'] + (105,)); c.alpha_composite(im); return c

BOOK = {}
def put(name, im, night=True):  # the picture, and the same picture at night (a colour change made here, so the page needs no filter)
    im.save(os.path.join(OUT, name + '.png'), optimize=True); a = np.asarray(im.convert('RGBA')).astype(float)
    if night: a[..., :3] = a[..., :3] * [.34, .42, .56] + [10, 14, 30]
    Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(os.path.join(OUT, 'night', name + '.png'), optimize=True)
def save(name, im, foot=None, sh=True):
    if sh: w0 = im.width; im = shadow(im); foot = foot or (w0 / 2, im.height - 3)
    foot = foot or (im.width / 2, im.height - 1); put(name, im); BOOK[name] = [im.width, im.height, round(foot[0]), round(foot[1])]
def new(w, h): im = Image.new('RGBA', (w, h)); return im, ImageDraw.Draw(im)
def c(k, a=255): return P[k] + (a,)

def pieces():
    b = Image.open(os.path.join(ROOT, 'art/village/buildings.webp')); s = Image.open(os.path.join(ROOT, 'docs/review/img/village-sprites.webp')).convert('RGB'); key = np.array(s.getpixel((2, 797)), float)
    sh = lambda x0, x1, w, y0=795: cut(s, (x0, y0, x1, 900), w, key)
    hut, cott, stone = cut(b, (443, 633, 560, 752), 30), cut(b, (628, 428, 748, 557), 31), cut(b, (953, 393, 1072, 537), 31)
    tav, hall, stall = cut(b, (1064, 362, 1234, 536), 44), cut(b, (753, 262, 945, 526), 42), cut(b, (643, 573, 770, 707), 33)
    forge, mill, barn = cut(b, (103, 573, 247, 707), 34), cut(b, (1446, 323, 1572, 480), 34), cut(b, (1440, 466, 1582, 608), 32)
    a = lambda f, w: cut(Image.open(os.path.join(ROOT, 'art/areas', f + '.png')).convert('RGBA'), (0, 0, 256, 256), w)
    def group(w, h, *put):
        im, _ = new(w, h)
        for p, x, y in put: im.alpha_composite(p, (x, h - y - p.height))
        return im
    nest = a('nest', 17)
    save('camp-1', hut); save('camp-2', group(58, 42, (forge, 0, 7), (hut, 26, 0), (nest, 8, 0)))
    save('market-1', stall); crate = box(9, 8); save('market-2', group(56, 40, (cott, 0, 7), (stall, 22, 0)))
    save('library-1', sh(357, 412, 36)); save('library-2', hall); save('library-mid', sh(411, 477, 42))
    save('tavern-1', cott); save('tavern-2', tav)
    ring = a('arena', 50); save('arena-1', ring); im, d = new(54, 48); im.alpha_composite(ring, (2, 48 - ring.height))
    for x in (3, 15, 49): d.rectangle([x, 9, x, 24], fill=c('ink')); d.polygon([(x + 1, 9), (x + 7, 11), (x + 1, 14)], fill=c('red')); d.line([(x + 1, 13), (x + 3, 13)], fill=c('red0'))
    save('arena-2', im)
    for n, k in ((1, 0), (2, 1)): save('board-%d' % n, board(k))
    save('lighthouse', sh(633, 675, 26)); save('mill', mill); save('barn', barn); save('well', sh(1071, 1103, 20)); save('circle', sh(1014, 1068, 40)); save('house', stone); save('jetty', sh(305, 356, 34))
    gate(); small(); hedge()

def box(w, h):
    im, d = new(w, h); d.rectangle([0, 0, w - 1, h - 1], fill=c('wood3'), outline=c('ink')); d.line([(1, 1), (w - 2, 1)], fill=c('wood4')); d.line([(1, h // 2), (w - 2, h // 2)], fill=c('wood2')); return im

def board(big):
    w, h = (30, 34) if big else (24, 27); im, d = new(w, h); y = 11 if big else 8
    for x in (3, w - 6): d.rectangle([x, y - 2, x + 2, h - 1], fill=c('wood2'), outline=c('ink'))
    d.rectangle([1, y, w - 3, h - 8], fill=c('wood3'), outline=c('ink')); d.line([(2, y + 1), (w - 4, y + 1)], fill=c('wood4'))
    top = 1 if big else 2; d.polygon([(0, y), (w // 2 - 1, top), (w - 1, y), (w - 1, y + 2), (0, y + 2)], fill=c('red0' if big else 'wood'), outline=c('ink')); d.line([(3, y - 1), (w // 2 - 1, top + 1)], fill=c('red' if big else 'wood3'))
    for x, yy, k in ((4, y + 4, 'cream'), (11, y + 5, 'cream2')) + (((19, y + 4, 'cream'), (5, y + 11, 'cream2'), (15, y + 12, 'cream')) if big else ()): d.rectangle([x, yy, x + 4, yy + 5], fill=c(k)); d.point((x + 2, yy), fill=c('red')); d.line([(x + 1, yy + 3), (x + 3, yy + 3)], fill=c('line'))
    return im

def gate():  # the Expedition's door: two bent trunks and a dark way in
    im, d = new(34, 44); d.pieslice([3, 0, 30, 34], 180, 360, fill=c('g0')); d.rectangle([3, 17, 30, 42], fill=c('g0')); d.pieslice([8, 6, 25, 32], 180, 360, fill=c('ink')); d.rectangle([8, 19, 25, 42], fill=c('ink'))
    for x0, x1 in ((2, 8), (25, 31)): d.rectangle([x0, 14, x1, 42], fill=c('wood')); d.line([(x0 + 1, 15), (x0 + 1, 41)], fill=c('wood3')); d.line([(x0 + 3, 18), (x0 + 3, 40)], fill=c('wood2'))
    R = random.Random(5)
    for i in range(26): a = math.pi + math.pi * i / 25; x, y = 16.5 + 14 * math.cos(a), 17 + 15 * math.sin(a); r = R.choice((2, 3, 3)); d.ellipse([x - r, y - r, x + r, y + r], fill=c(R.choice(('g1', 'g2', 'g2'))))
    for i in range(14): a = math.pi + math.pi * i / 13; d.point((16 + 14 * math.cos(a), 15 + 14 * math.sin(a)), fill=c('g3'))
    d.ellipse([13, 24, 20, 38], fill=c('blue2', 90)); d.ellipse([15, 28, 18, 36], fill=c('blue', 200)); save('gate', im)

def small():
    im, d = new(12, 24); d.rectangle([5, 7, 6, 23], fill=c('wood')); d.line([(5, 7), (5, 23)], fill=c('wood2')); d.rectangle([3, 2, 8, 8], fill=c('ink')); d.rectangle([4, 3, 7, 7], fill=c('cream3')); d.line([(4, 1), (7, 1)], fill=c('ink')); save('lamp', im)
    im, d = new(12, 24); d.rectangle([4, 3, 7, 7], fill=c('gold')); d.rectangle([5, 4, 6, 6], fill=c('white')); save('lamp-lit', im, (6, 21), sh=False); BOOK['lamp-lit'] = BOOK['lamp']; im2 = Image.new('RGBA', (BOOK['lamp'][0], BOOK['lamp'][1])); im2.alpha_composite(im); put('lamp-lit', im2, night=False)
    im, d = new(26, 30)  # signpost: the road
    d.rectangle([11, 3, 14, 29], fill=c('wood'), outline=c('ink')); d.line([(12, 4), (12, 28)], fill=c('wood3'))
    d.polygon([(4, 6), (20, 6), (25, 10), (20, 14), (4, 14)], fill=c('wood3'), outline=c('ink')); d.line([(5, 7), (20, 7)], fill=c('wood4')); d.polygon([(6, 17), (18, 17), (18, 23), (6, 23), (1, 20)], fill=c('wood2'), outline=c('ink')); save('sign', im)
    im, d = new(18, 14); d.ellipse([0, 6, 17, 13], fill=c('r1')); d.ellipse([2, 6, 15, 11], fill=c('ink'))
    for x, k in ((1, 'r3'), (4, 'r2'), (8, 'r3'), (12, 'r2'), (15, 'r3')): d.rectangle([x, 10 if 2 < x < 14 else 8, x + 2, 12 if 2 < x < 14 else 10], fill=c(k))
    d.line([(4, 9), (13, 6)], fill=c('wood3'), width=2); d.line([(4, 6), (13, 9)], fill=c('wood2'), width=2); save('fire', im)
    for n, up in ((1, 0), (2, 2)): im, d = new(12, 16); d.polygon([(1, 13), (0, 8), (3 + up // 2, 5 - up // 2), (5, 2 - 0), (7, 5), (9 - up // 2, 4 + up), (11, 9), (10, 13), (6, 15)], fill=c('red2')); d.polygon([(3, 13), (3, 9), (6 - up // 2, 5 + up), (8, 9), (9, 13), (6, 15)], fill=c('gold')); d.rectangle([5, 11, 6, 13], fill=c('white')); save('flame-%d' % n, im, (6, 14), sh=False)
    im, d = new(38, 20)  # a plot: stakes, rope, turned earth
    d.polygon([(3, 12), (19, 5), (35, 12), (19, 19)], fill=c('wood2')); d.polygon([(6, 12), (19, 6), (32, 12), (19, 17)], fill=c('acc'))
    for x, y in ((10, 11), (15, 13), (22, 9), (26, 12), (19, 15)): d.line([(x, y), (x + 2, y)], fill=c('wood3'))
    pts = [(3, 12), (19, 5), (35, 12), (19, 19)]
    for (x, y), (u, v) in zip(pts, pts[1:] + pts[:1]): d.line([(x, y - 5), ((x + u) // 2, (y + v) // 2 - 3)], fill=c('cream2')); d.line([((x + u) // 2, (y + v) // 2 - 3), (u, v - 5)], fill=c('cream2'))
    for x, y in pts: d.rectangle([x - 1, y - 8, x, y], fill=c('wood4')); d.point((x, y - 8), fill=c('cream')); d.line([(x + 1, y - 7), (x + 1, y)], fill=c('ink'))
    save('plot', im, (19, 16), sh=False)
    im, d = new(18, 14); d.rectangle([0, 3, 17, 13], fill=c('wood3'), outline=c('ink')); d.line([(1, 4), (16, 4)], fill=c('wood4')); d.line([(1, 8), (16, 8)], fill=c('wood2')); d.rectangle([7, 0, 10, 13], fill=c('gold')); d.line([(10, 1), (10, 13)], fill=c('gold2')); d.rectangle([4, 0, 6, 2], fill=c('gold')); d.rectangle([11, 0, 13, 2], fill=c('gold2')); save('crate', im)
    im, d = new(22, 13)
    for x in (1, 10, 19): d.rectangle([x, 2, x + 1, 11], fill=c('wood3')); d.line([(x + 1, 3), (x + 1, 11)], fill=c('wood'))
    for y in (4, 8): d.line([(0, y), (21, y)], fill=c('wood4')); d.line([(0, y + 1), (21, y + 1)], fill=c('wood2'))
    save('fence', im, (11, 11), sh=False)
    R = random.Random(3); im, d = new(20, 10); d.ellipse([0, 3, 19, 9], fill=c('g1')); d.ellipse([1, 2, 18, 7], fill=c('g2'))
    for i in range(12): x, y = R.randint(2, 16), R.randint(1, 6); d.rectangle([x, y, x + 1, y + 1], fill=c(R.choice(('red2', 'gold', 'cream', 'gold')))); d.point((x + 1, y + 1), fill=c('gold2'))
    save('flowers', im, (10, 8), sh=False)
    for n, k in ((1, 'red'), (2, 'wood2')): im, d = new(26, 20); d.polygon([(1, 12), (25, 12), (21, 18), (5, 18)], fill=c('wood2'), outline=c('ink')); d.line([(3, 13), (23, 13)], fill=c('wood4')); d.line([(12, 1), (12, 12)], fill=c('ink')); d.polygon([(13, 2), (22, 10), (13, 10)], fill=c('cream')); d.polygon([(11, 3), (11, 10), (5, 10)], fill=c(k if k == 'red' else 'cream2')); d.line([(0, 19), (25, 19)], fill=c('s4')); save('boat-%d' % n, im, (13, 17), sh=False)
    im, d = new(60, 15); y = lambda x: 1 + 9 * math.sin(math.pi * x / 59)
    for x in range(60): d.point((x, y(x)), fill=c('wood'))
    for i, x in enumerate(range(4, 54, 7)): yy = y(x + 2) + 1; k = ('red', 'gold', 'cream', 's2')[i % 4]; d.polygon([(x, yy), (x + 5, yy), (x + 2, yy + 5)], fill=c(k))
    save('bunting', im, (30, 0), sh=False)
    for n, w in ((1, 15), (2, 9)): im, d = new(w, w * 2 // 3); d.ellipse([0, 0, w - 1, w * 2 // 3 - 1], fill=c('r1')); d.ellipse([0, 0, w - 3, w * 2 // 3 - 3], fill=c('r2')); d.ellipse([2, 1, w // 2, w // 3 - 1], fill=c('r4')); save('rock-%d' % n, im)
    im, d = new(26, 26); d.polygon([(2, 20), (13, 15), (24, 20), (13, 25)], fill=c('r2'), outline=c('r0')); d.rectangle([7, 12, 18, 20], fill=c('r3'), outline=c('r0')); d.line([(8, 13), (17, 13)], fill=c('r4')); d.ellipse([8, 1, 17, 11], fill=c('gold2'), outline=c('ink')); d.rectangle([11, 8, 14, 12], fill=c('gold2')); d.ellipse([10, 3, 13, 6], fill=c('gold3')); save('statue', im)
    im, d = new(7, 5); d.line([(0, 1), (2, 3), (3, 3), (6, 0)], fill=c('wood')); save('bird-1', im, (3, 2), sh=False); im, d = new(7, 5); d.line([(0, 4), (3, 2), (6, 4)], fill=c('wood')); save('bird-2', im, (3, 2), sh=False)
    im, d = new(9, 9); d.ellipse([1, 1, 7, 7], fill=c('cream2', 215)); d.ellipse([1, 1, 5, 5], fill=c('cream', 235)); save('puff', im, (4, 8), sh=False)

def hedge():
    R = random.Random(9); w = 420; im, d = new(w, 34)  # the front hedge: a clear top edge, darker below
    xs = [(x + R.randint(-3, 3), 10 + R.randint(-3, 3), R.randint(7, 11)) for x in range(-4, w + 8, 9)]
    for x, y, r in xs: d.ellipse([x - r, y - r + 1, x + r, y + r + 1], fill=c('g0'))
    d.rectangle([0, 10, w, 33], fill=c('g0'))
    for x, y, r in xs: d.ellipse([x - r + 1, y - r + 2, x + r - 2, y + r - 1], fill=c('g1'))
    for x, y, r in xs: d.arc([x - r + 2, y - r + 3, x + r - 4, y + r - 2], 190, 280, fill=c('g3'), width=1)
    for i in range(330): x, y = R.randint(0, w), R.randint(9, 31); d.line([(x, y), (x + R.choice((1, 2)), y - 1)], fill=c('g2' if y < 22 else 'g1'))
    for i in range(46): x, y = R.randint(0, w), R.randint(6, 24); k = R.choice(('gold', 'gold', 'red2', 'cream')); d.rectangle([x, y, x + 1, y + 1], fill=c(k)); d.point((x + 1, y + 1), fill=c('gold2'))
    save('hedge', im, (w // 2, 0), sh=False)

def plank():  # the wooden bars: one board, in art pixels
    im, d = new(48, 14); d.rectangle([0, 0, 47, 13], fill=c('wood')); d.line([(0, 0), (47, 0)], fill=c('acc')); d.line([(0, 13), (47, 13)], fill=c('ink')); R = random.Random(2)
    for i in range(9): x, y = R.randint(0, 40), R.randint(3, 11); d.line([(x, y), (x + R.randint(4, 12), y)], fill=(66, 46, 27, 255))
    im.convert('RGB').save(os.path.join(OUT, 'plank.png'), optimize=True)

if __name__ == '__main__':
    os.makedirs(os.path.join(OUT, 'night'), exist_ok=True); pieces(); plank()
    for g in ('ground-wide', 'ground-tall'): put(g, Image.open(io.BytesIO(kit(g + '.png'))).convert('RGB'))
    for f, src in dict(p0='earthworm', p3='jay-pilferer', p9='cave-cricket', p12='badger-lumberjack', p31='badger-trench-digger').items(): Image.open(os.path.join(ROOT, 'art/cards', src + '.png')).convert('RGB').resize((112, 112), Image.LANCZOS).save(os.path.join(OUT, f + '.webp'), quality=84)
    Image.open(os.path.join(ROOT, 'art/portraits/traveller.png')).convert('RGBA').resize((112, 112), Image.LANCZOS).save(os.path.join(OUT, 'traveller.webp'), quality=86)
    open(os.path.join(HERE, 'pieces.js'), 'w').write('// made by prep.py. name: [width, height, foot x, foot y] in art pixels\nwindow.PIECES = ' + json.dumps(BOOK, separators=(',', ':')) + ';\n')
    print(len(BOOK), 'pieces')
