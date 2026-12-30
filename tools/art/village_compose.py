#!/usr/bin/env python3
"""VILLAGEART1 / VILLAGE1 (2026-12-30): put the village together from the kit and its layout list (art/village/kit/layouts.json).
  python3 tools/art/village_compose.py wide out.png [--map 31] [--scale 3] [--signs]   the picture on Map n
  python3 tools/art/village_compose.py --check                                          the rules, every map, both shapes
  python3 tools/art/village_compose.py --sheet out.webp                                 four points of the road, PC and phone
Order: ground, paths, shadows, then the pieces sorted by their foot. Light from the upper left, so shadows are short and fall to the lower right.
Rules checked: no place overlaps a place or a name tag, tags clear of each other, of the top bar and of the Fight bar, at most 25 pieces."""
import argparse, itertools, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); KIT = os.path.join(ROOT, 'art', 'village', 'kit')
BOOK = json.load(open(os.path.join(KIT, 'kit.json'))); LAY = json.load(open(os.path.join(KIT, 'layouts.json')))
NAMES = {'road': 'The road', 'camp': 'Camp', 'gate': 'Expedition', 'market': 'Market', 'notice': 'Notice Board', 'library': 'Library', 'arena': 'Arena', 'tavern': 'Tavern'}
ONE = {'road': 'signpost', 'gate': 'gate'}  # one look; the others have two, from the maps in kit.json
opens = lambda k: BOOK[ONE.get(k, k + '-1')]['map']
NO_SHADOW = {'boat', 'bird', 'port', 'bunting', 'plot', 'bridge'}
# the scene's window (rail and bottom bar taken off): width, height, screen density, Fight bar and its gap, tag height, px a letter, tag padding
VIEWS = {'wide': [(1142, 768, 1, 100, 36, 9.4, 30), (1056, 720, 1, 100, 36, 9.4, 30), (1216, 789, 1, 100, 36, 9.4, 30), (1696, 940, 1, 100, 36, 9.4, 30)], 'tall': [(390, 788, 2, 84, 32, 8.3, 24), (390, 788, 3, 84, 32, 8.3, 24), (360, 584, 3, 84, 26, 6.6, 16), (412, 859, 2.625, 84, 32, 8.3, 24)]}
VIEW = {k: v[0] for k, v in VIEWS.items()}

def piece(place, m):
    if place in ONE: return ONE[place]
    return f"{place}-{2 if m >= BOOK[place + '-2']['map'] else 1}" if m >= opens(place) else None

def art(n):
    if n != 'statue': return Image.open(os.path.join(KIT, n + '.png')).convert('RGBA'), BOOK[n]['foot'], BOOK[n]['group']
    im, foot, g = art('plinth'); s = Image.new('RGBA', (im.width, im.height + 26)); s.alpha_composite(im, (0, 26)); d = ImageDraw.Draw(s); m = im.width // 2; d.rectangle([m - 14, 0, m + 13, 33], fill='#2f2013'); d.rectangle([m - 13, 1, m + 12, 32], fill='#f2c94c')
    s.paste(Image.open(os.path.join(ROOT, 'art/cards/bear-cub.png')).convert('RGB').resize((22, 28), Image.LANCZOS), (m - 11, 3)); return s, [foot[0], foot[1] + 26], g  # the Town's statue: the plinth and your favourite card

def pieces(shape, m):
    L = LAY[shape]; out = []
    nxt = next((k for k in ('camp', 'market', 'notice', 'library', 'arena', 'tavern') if opens(k) > m), None)
    for k, x, y in L['places']:
        n = piece(k, m) or ('plot' if k == nxt else None)
        if n: out.append((n, x, y, k))
    for key, lst in L.items():
        if key.startswith('map ') and int(key[4:]) <= m: out += [(p[0], p[1], p[2], None) for p in lst if len(p) < 4 or m < p[3]]
    return out

def ell(cx, cy, rx, ry):  # a pixel ellipse as rows
    for y in range(math.floor(cy - ry), math.ceil(cy + ry) + 1):
        t = 1 - ((y - cy) / ry) ** 2
        if t > 0: w = rx * math.sqrt(t); yield round(cx - w), round(cx + w), y

def line(pts, n=14):
    q = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(q) - 2):
        a, b, e, f = q[i - 1:i + 3]
        for k in range(n): t = k / n; out.append([.5 * (2 * b[j] + (e[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * e[j] - f[j]) * t * t + (3 * b[j] - a[j] - 3 * e[j] + f[j]) * t ** 3) for j in (0, 1)])
    return out + [pts[-1]]

def under(im, shape, m, items):  # paths (a coat at a time, so crossings stay open), then shadows
    d = ImageDraw.Draw(im); w = 5.2 if m >= 12 else 3.8; P = [line(p) for k, p in LAY[shape]['paths'].items() if m >= opens(k)]
    for dw, dy, c in ((1.6, -.6, '#8f8371'), (1.2, .8, '#6b6156'), (0, 0, '#c9985f')):
        for p in P:
            for i, (x, y) in enumerate(p): r = w + dw + math.sin(i * 1.7) * .5; [d.line([(a, yy), (b, yy)], fill=c) for a, b, yy in ell(x, y + dy, r * 1.25, r * .72)]
    if m >= 12:  # the Estate lays its paths: pale stones along both sides
        for p in P:
            for i in range(3, len(p) - 2, 4): (x, y), (u, v) = p[i - 1], p[i + 1]; t = math.hypot(u - x, v - y) or 1; [d.rectangle([a, b, a + 1, b], fill='#d8cdb8') for q in (-1, 1) for a, b in [(round(p[i][0] - (v - y) / t * q * 6.4), round(p[i][1] + (u - x) / t * q * 4.4))]]
    a = np.asarray(im).astype(float).copy()
    for n, x, y, _ in items:
        i, foot, g = art(n)
        if g in NO_SHADOW: continue
        rx = max(3, i.width * .36); ry = max(2, rx * .32)
        for x0, x1, yy in ell(x + rx * .3, y - ry * .7, rx, ry):
            if 0 <= yy < a.shape[0]: a[yy, max(0, x0):max(0, x1)] *= .74
    return Image.fromarray(a.astype('uint8'))

def tags(shape, items):  # the name tags as the page draws them, in art pixels: [place, box]
    W, H, dpr, fb, h, ch, pad = VIEW[shape]; K = scale(shape); out = []
    for n, x, y, k in items:
        if k: t = NAMES[k] + (' · Map 14' if n == 'plot' else ''); w = (len(t) * ch * (.88 if n == 'plot' else 1) + pad) / K; out.append((k, (x - w / 2, y + 1, x + w / 2, y + 1 + h / K)))
    return out

def scale(shape):  # a whole number of screen pixels an art pixel, unless that crops a place away: then the exact cover (the page does the same)
    W, H, dpr, fb, *_ = VIEW[shape]; g = Image.open(os.path.join(KIT, LAY[shape]['ground'])); c = max(W / g.width, H / g.height); K = math.ceil(c * dpr - 1e-6) / dpr; n = LAY[shape]['need']; return c if W / K < n[0] or (H - fb) / K < n[1] else K

def window(shape):  # what the window shows: [x0, y0, x1, y1, first row under the top bar, first row under the Fight bar]
    W, H, dpr, fb, *_ = VIEW[shape]; g = Image.open(os.path.join(KIT, LAY[shape]['ground'])); K = scale(shape); L = LAY[shape]
    x0 = min(max(0, L['focus'] - W / K / 2), g.width - W / K); y0 = min(max(0, L['fight'] - (H - fb) / K), g.height - H / K); return x0, y0, x0 + W / K, y0 + H / K, y0 + 60 / K, y0 + (H - fb) / K

def compose(shape, m, signs=False):
    im = Image.open(os.path.join(KIT, LAY[shape]['ground'])).convert('RGB'); items = pieces(shape, m); im = under(im, shape, m, items).convert('RGBA')
    for n, x, y, _ in sorted(items, key=lambda p: (0 if p[0].startswith('plot') else 1, p[2])):
        i, foot, _ = art(n); c = Image.new('RGBA', im.size); c.paste(i, (x - foot[0], y - foot[1])); im.alpha_composite(c)
    return im.convert('RGB')

def check(shape, m):
    items = pieces(shape, m); bad = []; T = tags(shape, items); x0, y0, x1, y1, bar, fight = window(shape); hit = lambda a, b: a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
    solid = {}
    for n, x, y, k in items:
        if k: i, f, _ = art(n); s = set(zip(*np.nonzero(np.asarray(i)[..., 3] > 60))); solid[k] = {(r + y - f[1], c + x - f[0]) for r, c in s}
    for a, b in itertools.combinations(solid, 2):
        o = len(solid[a] & solid[b])
        if o: bad.append(f'{a} and {b} overlap ({o} px)')
    for k, t in T:
        for a in solid:
            if a != k and (o := sum(1 for r, c in solid[a] if t[0] <= c < t[2] and t[1] <= r < t[3])): bad.append(f"{k}'s tag covers {a} ({o} px)")
        if t[0] < x0 or t[2] > x1: bad.append(f"{k}'s tag is cut at the side")
        if t[3] > (fight if shape == 'tall' or t[2] > x1 - 432 / scale(shape) else y1): bad.append(f"{k}'s tag runs under the Fight bar")
        if min(r for r, _ in solid[k]) < bar: bad.append(f'{k} reaches the top bar by {bar - min(r for r, _ in solid[k]):.0f} px')
    bad += [f"tags of {a[0]} and {b[0]} touch" for a, b in itertools.combinations(T, 2) if hit(a[1], b[1])]
    if len(items) > 25: bad.append(f'{len(items)} pieces, 25 is the most')
    return len(items), bad

def signed(shape, m):
    im = compose(shape, m); K = 3 if shape == 'wide' else 2; x0, y0, x1, y1, bar, fight = window(shape); im = im.resize((im.width * K, im.height * K), Image.NEAREST); d = ImageDraw.Draw(im, 'RGBA'); f = ImageFont.load_default(12 if shape == 'wide' else 13)
    for k, (a, b, c, e) in tags(shape, pieces(shape, m)): d.rounded_rectangle([a * K, b * K, c * K, e * K], 8, fill='#f2e9cf', outline='#2f2013'); d.text(((a + c) / 2 * K, (b + e) / 2 * K), NAMES[k], fill='#2f2013', font=f, anchor='mm')
    x = x1 - 432 / scale(shape) if shape == 'wide' else x0; d.rectangle([x * K, fight * K, x1 * K, y1 * K], fill=(242, 233, 207, 190)); d.rectangle([x0 * K, y0 * K, x1 * K, bar * K], fill=(242, 233, 207, 60)); return im.crop([round(v * K) for v in (x0, y0, x1, y1)])

def sheet(out):  # four points of the road, PC and phone side by side
    f = ImageFont.load_default(30); cols = [(0, 'The Clearing (start), Camp open'), (9, 'Map 9'), (12, 'The Estate: Map 11 won'), (31, 'The Town: Map 30 won')]; h = VIEW['wide'][1]; o = None
    for i, (m, n) in enumerate(cols):
        a, b = signed('wide', m), signed('tall', m); b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS); w = a.width + b.width + 48; o = o or Image.new('RGB', (w * 2, (h + 60) * 2), (47, 32, 19)); x, y = i % 2 * w + 16, i // 2 * (h + 60)
        ImageDraw.Draw(o).text((x, y + 10), n, fill=(242, 201, 76), font=f); o.paste(a, (x, y + 52)); o.paste(b, (x + a.width + 16, y + 52))
    o.resize((o.width * 2 // 3, o.height * 2 // 3), Image.LANCZOS).save(out, quality=86, method=6)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('layout', nargs='?'); ap.add_argument('out', nargs='?'); ap.add_argument('--map', type=int, default=31); ap.add_argument('--scale', type=int, default=3); ap.add_argument('--signs', action='store_true'); ap.add_argument('--check', action='store_true'); ap.add_argument('--sheet'); a = ap.parse_args()
    if a.sheet: sys.exit(sheet(a.sheet))
    if a.check:
        n = 0
        for s, view in ((s, v) for s in VIEWS for v in VIEWS[s]):
            VIEW[s] = view; seen = set(); print(f'{s} {view[0]} x {view[1]} at {view[2]}: {scale(s):.2f}')
            for m in (0, 3, 4, 5, 7, 8, 11, 12, 13, 14, 15, 16, 21, 31):
                c, bad = check(s, m); bad and set(bad) - seen and print(f'  map {m}, {c} pieces' + ''.join('\n    x ' + b for b in bad if b not in seen)); seen |= set(bad); n += len(bad)
        sys.exit(1 if n else 0)
    im = signed(a.layout, a.map) if a.signs else compose(a.layout, a.map); im = im if a.signs else im.resize((im.width * a.scale, im.height * a.scale), Image.NEAREST); im.save(a.out)
