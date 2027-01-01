#!/usr/bin/env python3
"""2027-01-01 (package CARDFACE2): the card face's Attack and Health symbols, drawn by code on a 24 x 24 grid in the game's pixel style: crossed swords, a heart
(red, and one for each Health state) and the ten damage types' emoji, redrawn as pixels from our Fluent sheet (MIT). Each has a one-pixel dark edge. They go into
the CARDFACE2 block of arena_template.html, where each stands in a `--cf-bg:/*sym:<name>*/`.

    python3 tools/ui/card_symbols.py                 # rewrite the pictures, then build
    python3 tools/ui/card_symbols.py --sheet x.png   # only draw them all on one picture
"""
import json, os, re, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
N, EDGE = 24, '#15100a'
HEARTS = {  # shine, body, shade, rim
    'heart': ('#ffb0a0', '#e8352f', '#b3172b', '#7d0f22'), 'shield': ('#d4edff', '#3d8cf0', '#1f5fc4', '#153f8a'), 'low': ('#d8776c', '#9e1f1f', '#701322', '#4a0c18'),
    'lethal': ('#dcff9c', '#63b01c', '#3d7d0e', '#285608'), 'undead': ('#e4e7ec', '#979ca5', '#6b7078', '#4b4f56'), 'hurt': ('#ffe0a0', '#e08a1c', '#a95f0c', '#744007')}
TYPES = {'magic': '1fa84', 'fire': '1f525', 'cold': '2744', 'acid': '1f9ea', 'poison': '2620', 'decay': '1f342', 'water': '1f4a7', 'stone': '1faa8', 'metal': '2699', 'shock': '26a1'}
SWAP = {'shock': {(255, 130, 45): (255, 208, 56)}}  # lightning yellow, not the flame's orange
TINT = {'poison': ((24, 92, 34), (158, 232, 108))}  # dark and light end: poison is green here (DAUNT2), and white digits need a symbol that is not white
HEART_ROWS = [(2, 4, 8), (3, 3, 9), (4, 2, 10)] + [(y, 1, 11) for y in range(5, 11)] + [(11, 2, 11), (12, 2, 11)] + [(y, y - 10, 11) for y in range(13, 22)]  # the left half: row, first and last pixel


def edged(g):
    out = dict(g)
    for x, y in g:
        for p in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            out.setdefault(p, EDGE)
    return out


def swords():
    g = {}
    for i in range(13):  # the blade, from its tip at 2,2
        x = y = 2 + i
        g.update({(x, y): '#c3ccd6', (x + 1, y): '#f4f7fa', (x, y + 1): '#8b96a5'})
        if i:
            g.update({(x + 1, y - 1): '#f4f7fa', (x - 1, y + 1): '#8b96a5'})
    g[2, 2] = '#ffffff'
    for k in range(-3, 4):  # the guard
        g.update({(15 + k, 15 - k): '#f0c25a' if abs(k) == 3 else '#c98a2e', (15 + k, 16 - k): '#7c4a14'})
    for i in range(16, 20):  # the grip and its knob
        g.update({(i, i): '#8a5230', (i + 1, i): '#a9683e', (i, i + 1): '#5f3520'})
    g.update({(20, 20): '#f0c25a', (21, 20): '#f0c25a', (20, 21): '#c98a2e', (21, 21): '#a86a1e'})
    return {**edged(g), **edged({(N - 1 - x, y): c for (x, y), c in g.items()})}


def heart(shine, body, shade, rim):
    g = {(x, y): body for y, a, b in HEART_ROWS for l in range(a, b + 1) for x in (l, N - 1 - l)}
    for x, y in list(g):
        if (x - 11.5) * .55 + (y - 11.5) * .8 > 4.6:
            g[x, y] = shade
    for x, y in list(g):
        if (x, y + 1) not in g or ((x + 1, y) not in g and y > 8):
            g[x, y] = rim
    g.update({p: shine for p in ((5, 4), (6, 4), (7, 4), (4, 5), (5, 5), (4, 6), (5, 6), (4, 7))})
    return edged(g)


def emoji(name, key, colors=5):
    meta = json.load(open(os.path.join(ROOT, 'tools/emoji/atlas/fluent.json')))
    i = meta['keys'].index(key); x, y = ((i % meta['cols']) * meta['pitch'] + meta['pad'], i // meta['cols'] * meta['pitch'] + meta['pad'])
    im = Image.open(os.path.join(ROOT, 'tools/emoji/atlas/fluent.webp')).convert('RGBA').crop((x, y, x + meta['cell'], y + meta['cell']))
    im = im.crop(im.getbbox()); s = 20 / max(im.size); w, h = max(1, round(im.width * s * (1.35 if name == 'shock' else 1))), max(1, round(im.height * s)); px = im.resize((w, h), Image.BOX).load()
    on = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] > 110]
    row = Image.new('RGB', (len(on), 1)); row.putdata([px[p][:3] for p in on]); row = row.quantize(colors, method=Image.MEDIANCUT, dither=0).convert('RGB')
    def col(i):
        c = row.getpixel((i, 0))
        for a, b in SWAP.get(name, {}).items():
            if sum(abs(m - n) for m, n in zip(a, c)) < 60: c = b
        if name in TINT: a, b = TINT[name]; t = max(0, min(1, (sum(c) / 3 - 90) / 165)); c = tuple(round(m + (n - m) * t) for m, n in zip(a, b))
        return '#%02x%02x%02x' % c
    return edged({(x + (N - w) // 2, y + (N - h) // 2): col(i) for i, (x, y) in enumerate(on)})


def symbols():
    return {'sword': swords(), **{k: heart(*v) for k, v in HEARTS.items()}, **{k: emoji(k, v) for k, v in TYPES.items()}}


def picture(g):
    """One path a colour, its runs as one-pixel strokes: the shortest text."""
    by = {}
    for (x, y), c in g.items():
        by.setdefault(c, {}).setdefault(y, []).append(x)
    o = ''
    for c, rows in by.items():
        d, px, py = '', 0, 0
        for y in sorted(rows):
            xs = sorted(rows[y])
            while xs:
                n = 1
                while n < len(xs) and xs[n] == xs[0] + n: n += 1
                dx, dy = xs[0] - px, y - py
                d += f'm{dx}{" " if dy >= 0 else ""}{dy}h{n}'; px, py = xs[0] + n, y; xs = xs[n:]
        o += f"<path stroke='{c}' d='{d}'/>"
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 -.5 {N} {N}' shape-rendering='crispEdges'>{o}</svg>"
    return 'url("data:image/svg+xml,' + svg.replace('#', '%23').replace('<', '%3C').replace('>', '%3E') + '")'


def main():
    syms = symbols()
    if '--sheet' in sys.argv:
        s = Image.new('RGB', (6 * 250, 3 * 250), (92, 120, 80))
        for i, g in enumerate(syms.values()):
            im = Image.new('RGBA', (N, N)); [im.putpixel(p, tuple(int(c[j:j + 2], 16) for j in (1, 3, 5)) + (255,)) for p, c in g.items()]
            im = im.resize((240, 240), 0); s.paste(im, (i % 6 * 250 + 5, i // 6 * 250 + 5), im)
        return s.save(sys.argv[sys.argv.index('--sheet') + 1])
    pics = {k: picture(g) for k, g in syms.items()}; path = os.path.join(ROOT, 'arena_template.html'); text = open(path, encoding='utf-8').read(); seen = set()
    def put(m):
        seen.add(m.group(1)); return f'--cf-bg:/*sym:{m.group(1)}*/{pics[m.group(1)]}'
    text = re.sub(r'--cf-bg:/\*sym:(\w+)\*/(?:url\("[^"]*"\)|none)', put, text); assert seen == set(pics), set(pics) ^ seen
    open(path, 'w', encoding='utf-8').write(text); print(len(seen), 'symbols,', sum(map(len, pics.values())), 'characters')


if __name__ == '__main__':
    main()
