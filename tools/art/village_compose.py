#!/usr/bin/env python3
"""VILLAGEART1 / VILLAGE1 (2026-12-30): put the village together from the kit and its layout list (art/village/kit/layouts.json).
  python3 tools/art/village_compose.py wide out.png [--map 31] [--scale 3] [--signs]   the picture on Map n
  python3 tools/art/village_compose.py --check                                          the rules, every map, both shapes
  python3 tools/art/village_compose.py --sheet out.webp                                 four points of the road, PC and phone
Order: ground, paths, shadows, then the pieces sorted by their foot. Light from the upper left, so shadows are short and fall to the lower right.
Rules checked, at eight window sizes and in the game's 13 languages: no place overlaps a place, names cover no place, no other name and no bar, the
landmarks show whole, at most 25 pieces. --reshape makes the two pieces that come from others (lighthouse-tall, plinth-small)."""
import argparse, functools, itertools, json, math, os, sys, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); KIT = os.path.join(ROOT, 'art', 'village', 'kit')
BOOK = json.load(open(os.path.join(KIT, 'kit.json'))); LAY = json.load(open(os.path.join(KIT, 'layouts.json')))
NAMES = {'road': 'The road', 'camp': 'Camp', 'gate': 'Expedition', 'market': 'Market', 'notice': 'Notice Board', 'library': 'Library', 'arena': 'Arena', 'tavern': 'Tavern'}
ONE = {'road': 'signpost', 'gate': 'gate'}  # one look; the others have two, from the maps in kit.json
opens = lambda k: BOOK[ONE.get(k, k + '-1')]['map']
NO_SHADOW = {'boat', 'bird', 'port', 'bunting', 'plot', 'bridge'}
# the scene's window (rail and bottom bar taken off): width, height, screen density, Fight bar and its gap, tag height, type size, tag padding
VIEWS = {'wide': [(1142, 768, 1, 100, 36, 17, 30), (1056, 720, 1, 100, 36, 17, 30), (1216, 789, 1, 100, 36, 17, 30), (1696, 940, 1, 100, 36, 17, 30)], 'tall': [(390, 788, 2, 84, 32, 15, 24), (390, 788, 3, 84, 32, 15, 24), (360, 584, 3, 84, 32, 15, 24), (412, 859, 2.625, 84, 32, 15, 24)]}
VIEW = {k: v[0] for k, v in VIEWS.items()}

def piece(place, m):
    if place in ONE: return ONE[place]
    return f"{place}-{2 if m >= BOOK[place + '-2']['map'] else 1}" if m >= opens(place) else None

@functools.lru_cache(None)
def art(n):
    if n != 'statue': return Image.open(os.path.join(KIT, n + '.png')).convert('RGBA'), BOOK[n]['foot'], BOOK[n]['group']
    im, foot, g = art('plinth-small'); s = Image.new('RGBA', (im.width, im.height + 21)); s.alpha_composite(im, (0, 21)); d = ImageDraw.Draw(s); m = foot[0]; d.rectangle([m - 10, 0, m + 9, 23], fill='#2f2013'); d.rectangle([m - 9, 1, m + 8, 22], fill='#f2c94c')
    s.paste(Image.open(os.path.join(ROOT, 'art/cards/bear-cub.png')).convert('RGB').resize((16, 20), Image.LANCZOS), (m - 8, 2)); return s, [foot[0], foot[1] + 21], g  # the Town's statue: a small plinth and your favourite card

def reshape():  # two pieces made from kit pieces, on the same pixel grid: a taller lighthouse (more stripes, not bigger pixels) and a small plinth
    pal = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in json.load(open(os.path.join(KIT, 'palette.json')))['colors']], float); a = np.asarray(art('lighthouse')[0]); top, base, more = 22, 50, 26; rows = [a[y] for y in range(top)]; n = base - top + more
    for i in range(n):  # the striped tower: the pattern repeats every 13 rows, each row stretched to the tower's own taper
        src = a[top + 1 + (i % 13 if i < more else i - more)] if top + 1 + (i % 13 if i < more else i - more) < base else a[base - 1]; x = np.nonzero(src[:, 3])[0]; w = int(np.nonzero(a[top + 1][:, 3])[0].size + (np.nonzero(a[base - 1][:, 3])[0].size - np.nonzero(a[top + 1][:, 3])[0].size) * i / (n - 1)); left = round((np.nonzero(a[top + 1][:, 3])[0].mean() * (n - 1 - i) + np.nonzero(a[base - 1][:, 3])[0].mean() * i) / (n - 1) - (w - 1) / 2)
        row = np.zeros_like(src); row[left:left + w] = src[x[0] + (np.arange(w) * x.size // w)]; rows.append(row)
    im = Image.fromarray(np.stack(rows + [a[y] for y in range(base, a.shape[0])])); im.save(os.path.join(KIT, 'lighthouse-tall.png'), optimize=True)
    q = art('plinth')[0]; q = q.crop(q.getbbox()); b = np.asarray(q).astype(float).copy(); b[..., :3] *= b[..., 3:] / 255; ch = [np.asarray(Image.fromarray(b[..., c].astype('float32')).resize((24, 26), Image.BOX)) for c in range(4)]; al = np.clip(ch[3], 1, 255); rgb = np.stack(ch[:3], -1) / al[..., None] * 255
    out = np.dstack([pal[((rgb[..., None, :] - pal) ** 2).sum(-1).argmin(-1)], np.where(ch[3] > 120, 255, 0)]).astype('uint8'); f = np.pad(out[..., 3] > 0, 1); out[(out[..., 3] > 0) & ~(f[:-2, 1:-1] & f[2:, 1:-1] & f[1:-1, :-2] & f[1:-1, 2:])] = (21, 16, 10, 255); Image.fromarray(out).save(os.path.join(KIT, 'plinth-small.png'), optimize=True)
    for name, of, size in (('lighthouse-tall', 'lighthouse', im.size), ('plinth-small', 'plinth', (24, 26))): BOOK[name] = {**BOOK[of], 'w': size[0], 'h': size[1], 'foot': [size[0] // 2, size[1] - 1], 'made_from': of, 'map': 31}
    BOOK['lighthouse']['map'] = BOOK['plinth']['map'] = None; json.dump(BOOK, open(os.path.join(KIT, 'kit.json'), 'w'), indent=1)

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

FONT = {}
def width(t, px):  # the page's own font; letters it lacks are drawn by a system font, here Noto
    if px not in FONT: FONT[px] = ImageFont.truetype(os.path.join(ROOT, 'fonts/baloo-2-latin-800-normal.woff2'), px)
    return FONT[px].getlength(t) if all(ord(c) < 0x250 for c in t) else sum(px * (0 if unicodedata.category(c) == 'Mn' else 1.02 if ord(c) > 0x2e80 else .8) for c in t)

SPAN = {}
def spans(n):  # a piece's outline, row by row: [left, right] or None
    if n not in SPAN: a = np.asarray(art(n)[0])[..., 3] > 60; SPAN[n] = [[int(x[0]), int(x[-1]) + 1] if (x := np.nonzero(r)[0]).size else None for r in a]
    return SPAN[n]

def cover(box, n, x, y):  # how many pixels of a piece a box hides
    foot = art(n)[1]; S = spans(n); x0, y0 = x - foot[0], y - foot[1]
    if box[3] <= y0 or box[1] >= y0 + len(S) or box[2] <= x0 or box[0] >= x0 + art(n)[0].width: return 0
    return sum(max(0, min(box[2], s[1] + x0) - max(box[0], s[0] + x0)) for r in range(max(0, math.floor(box[1] - y0)), min(len(S), math.ceil(box[3] - y0))) if (s := S[r]))

def tags(shape, items, names=None, extra=lambda k: 0):
    """Where each name goes, the same rule as the page's: under its own door; if it would hide another place, a name or a bar, then a step
    sideways, then on two lines, always in the same type size. Returns [place, box, lines]."""
    W, H, dpr, fb, h, px, pad = VIEW[shape]; K = scale(shape); x0, y0, x1, y1, bar, fight = window(shape); out = []; right = x1 - 432 / K
    for n, x, y, k in sorted((i for i in items if i[3]), key=lambda i: i[2]):
        t = (names or NAMES)[k] + (f' · Map {opens(k)}' if n == 'plot' else ''); sp = [i for i, c in enumerate(t) if c == ' ']; cut = min(sp, key=lambda i: abs(i - len(t) / 2)) if sp else 0; best = None; small = n == 'plot'; p2 = px - 2 if small else px; hh = h - 4 if small else h
        for lines in ([t], [t[:cut], t[cut + 1:]]) if cut else ([t],):
            w = (max(width(l, p2) for l in lines) + pad + extra(k)) / K; hy = (hh + (18 if len(lines) > 1 else 0)) / K
            for up in (1, -4):
                for d in range(0, max(1, int(w / 2 - 5)), 2):
                    if best and best[0] <= d + (14 if len(lines) > 1 else 0) + (3 if up < 0 else 0): break  # nothing further out can be better
                    for dx in {d, -d}:
                        b = (x + dx - w / 2, y + up, x + dx + w / 2, y + up + hy); under = fight if shape == 'tall' or b[2] > right else y1
                        bad = max(0, x0 + 1 - b[0]) * hy + max(0, b[2] - x1 + 1) * hy + max(0, b[3] - under) * w + sum(max(0, min(b[2], q[2] + 1) - max(b[0], q[0] - 1)) * max(0, min(b[3], q[3] + 1) - max(b[1], q[1] - 1)) for _, q, _ in out) + sum(cover(b, i[0], i[1], i[2]) for i in items if i[3] and i[3] != k)
                        cost = bad * 100 + sum(cover(b, i[0], i[1], i[2]) for i in items if not i[3]) * .2 + abs(dx) + (14 if len(lines) > 1 else 0) + (3 if up < 0 else 0)
                        if best is None or cost < best[0] - 1e-6: best = (cost, b, lines)
        out.append((k, best[1], best[2]))
    return out

def scale(shape): return _scale(shape, VIEW[shape])
@functools.lru_cache(None)
def _scale(shape, view):  # a whole number of screen pixels an art pixel, unless that crops a place away: then the exact cover (the page does the same)
    W, H, dpr, fb, *_ = VIEW[shape]; g = Image.open(os.path.join(KIT, LAY[shape]['ground'])); c = max(W / g.width, H / g.height); K = math.ceil(c * dpr - 1e-6) / dpr; n = LAY[shape]['need']; return c if W / K < n[0] or (H - fb) / K < n[1] else K

def window(shape): return _window(shape, VIEW[shape])
@functools.lru_cache(None)
def _window(shape, view):  # what the window shows: [x0, y0, x1, y1, first row under the top bar, first row under the Fight bar]
    W, H, dpr, fb, *_ = VIEW[shape]; g = Image.open(os.path.join(KIT, LAY[shape]['ground'])); K = scale(shape); L = LAY[shape]
    x0 = min(max(0, L['focus'] - W / K / 2), g.width - W / K); y0 = min(max(0, L['fight'] - (H - fb) / K), g.height - H / K); return x0, y0, x0 + W / K, y0 + H / K, y0 + 60 / K, y0 + (H - fb) / K

def compose(shape, m, signs=False):
    im = Image.open(os.path.join(KIT, LAY[shape]['ground'])).convert('RGB'); items = pieces(shape, m); im = under(im, shape, m, items).convert('RGBA')
    for n, x, y, _ in sorted(items, key=lambda p: (0 if p[0].startswith('plot') else 1, p[2])):
        i, foot, _ = art(n); c = Image.new('RGBA', im.size); c.paste(i, (x - foot[0], y - foot[1])); im.alpha_composite(c)
    return im.convert('RGB')

@functools.lru_cache(None)
def _solid(n, x, y): im, f, _ = art(n); return frozenset((r + y - f[1], c + x - f[0]) for r, c in zip(*np.nonzero(np.asarray(im)[..., 3] > 60)))
@functools.lru_cache(None)
def _both(a, b): return len(_solid(*a) & _solid(*b))
@functools.lru_cache(None)
def _box(n, x, y): q = _solid(n, x, y); return min(r for r, _ in q), min(c for _, c in q), max(c for _, c in q), max(r for r, _ in q)

def check(shape, m, names=None, extra=lambda k: 0):
    items = pieces(shape, m); bad = []; T = tags(shape, items, names, extra); x0, y0, x1, y1, bar, fight = window(shape); right = x1 - 432 / scale(shape); hit = lambda a, b: a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
    solid = {i: _solid(n, x, y) for i, (n, x, y, k) in enumerate(items)}
    for a, b in itertools.combinations(solid, 2):
        o = _both(items[a][:3], items[b][:3]); ka, kb = items[a][3], items[b][3]
        if o and ka and kb: bad.append(f'{ka} and {kb} overlap ({o} px)')
        elif o > 80: bad.append(f'{items[a][0]} and {items[b][0]} overlap ({o} px)')  # a landmark may stand a little in front of another, no more
    for i, (n, x, y, k) in enumerate(items):
        t, l, rr, b = _box(n, x, y)
        if k and t < bar - .5: bad.append(f'{k} reaches the top bar by {bar - t:.0f} px')
        if n.startswith(('windmill', 'lighthouse', 'boat', 'nest', 'statue', 'forge', 'stall')) or k:
            if l < x0 or rr > x1 or b > y1 or t < y0 or b > (fight if shape == 'tall' or rr > right else y1) - 2: bad.append(f'{k or n} is cut or runs under a bar')
    for k, t, _ in T:
        for i in solid:
            if items[i][3] and items[i][3] != k and (o := round(cover(t, *items[i][:3]))): bad.append(f"{k}'s name covers {items[i][3]} ({o} px)")
        if t[0] < x0 or t[2] > x1: bad.append(f"{k}'s name is cut at the side")
        if t[3] > (fight if shape == 'tall' or t[2] > right else y1): bad.append(f"{k}'s name runs under the Fight bar")
    bad += [f"names of {a[0]} and {b[0]} touch" for a, b in itertools.combinations(T, 2) if hit(a[1], b[1])]
    if len(items) > 25: bad.append(f'{len(items)} pieces, 25 is the most')
    return len(items), bad

# the names in the game's languages. Camp, Market, Arena, Tavern, Expedition and Road come from lang/*.json; Notice Board and Library have no translation yet: trial words, only to try their length (Tamil: the game's own word for Notices; the long form of the name does not fit)
TRIAL = {'de': ('Schwarzes Brett', 'Bibliothek'), 'es': ('Tablón de avisos', 'Biblioteca'), 'fr': ('Tableau d\'affichage', 'Bibliothèque'), 'id': ('Papan pengumuman', 'Perpustakaan'), 'it': ('Bacheca', 'Biblioteca'), 'pt': ('Quadro de avisos', 'Biblioteca'), 'tl': ('Paskilan', 'Aklatan'), 'ta': ('அறிவிப்புகள்', 'நூலகம்'), 'ja': ('掲示板', '図書館'), 'ko': ('게시판', '도서관'), 'zh-Hans': ('布告栏', '图书馆'), 'zh-Hant': ('布告欄', '圖書館')}
def languages():
    out = {'en': NAMES}
    for l, (nb, lib) in TRIAL.items():
        a = json.load(open(os.path.join(ROOT, f'lang/{l}.json'))); b = json.load(open(os.path.join(ROOT, f'lang/ui/{l}.json'))); a = a.get('strings', a); b = b.get('strings', b); g = lambda w: a.get(w) if isinstance(a.get(w), str) else b.get(w) or w
        out[l] = {'camp': g('Camp'), 'market': g('Market'), 'arena': g('Arena'), 'tavern': g('Tavern'), 'gate': g('Expedition'), 'road': g('Road'), 'notice': nb, 'library': lib}
    return out

def signed(shape, m, names=None):
    im = compose(shape, m); K = max(2, round(scale(shape))); K = 3 if shape == 'wide' else 2; x0, y0, x1, y1, bar, fight = window(shape); im = im.resize((im.width * K, im.height * K), Image.NEAREST); d = ImageDraw.Draw(im, 'RGBA'); k0 = K / scale(shape)
    x = x1 - 432 / scale(shape) if shape == 'wide' else x0; d.rectangle([x * K, fight * K, x1 * K, y1 * K], fill=(242, 233, 207, 190)); d.rectangle([x0 * K, y0 * K, x1 * K, bar * K], fill=(242, 233, 207, 60))
    for k, (a, b, c, e), lines in tags(shape, pieces(shape, m), names):
        px = round((VIEW[shape][5] - (2 if any(p[0] == 'plot' and p[3] == k for p in pieces(shape, m)) else 0)) * k0); t = '\n'.join(lines); f = ImageFont.truetype(os.path.join(ROOT, 'fonts/baloo-2-latin-800-normal.woff2') if t.isascii() or all(ord(q) < 0x250 for q in t) else '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc', px)
        d.rounded_rectangle([a * K, b * K, c * K, e * K], 14, fill='#f2e9cf', outline='#2f2013', width=2); d.multiline_text(((a + c) / 2 * K, (b + e) / 2 * K), t, fill='#2f2013', font=f, anchor='mm', align='center', spacing=0)
    return im.crop([round(v * K) for v in (x0, y0, x1, y1)])

def sheet(out):  # four points of the road, PC and phone side by side
    f = ImageFont.load_default(30); cols = [(0, 'The Clearing (start), Camp open'), (9, 'Map 9'), (12, 'The Estate: Map 11 won'), (31, 'The Town: Map 30 won')]; h = VIEW['wide'][1]; o = None
    for i, (m, n) in enumerate(cols):
        a, b = signed('wide', m), signed('tall', m); b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS); w = a.width + b.width + 48; o = o or Image.new('RGB', (w * 2, (h + 60) * 2), (47, 32, 19)); x, y = i % 2 * w + 16, i // 2 * (h + 60)
        ImageDraw.Draw(o).text((x, y + 10), n, fill=(242, 201, 76), font=f); o.paste(a, (x, y + 52)); o.paste(b, (x + a.width + 16, y + 52))
    o.resize((o.width * 2 // 3, o.height * 2 // 3), Image.LANCZOS).save(out, quality=86, method=6)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('layout', nargs='?'); ap.add_argument('out', nargs='?'); ap.add_argument('--map', type=int, default=31); ap.add_argument('--scale', type=int, default=3); ap.add_argument('--signs', action='store_true'); ap.add_argument('--check', action='store_true'); ap.add_argument('--sheet'); ap.add_argument('--reshape', action='store_true'); a = ap.parse_args()
    if a.sheet: sys.exit(sheet(a.sheet))
    if a.reshape: sys.exit(reshape())
    if a.check:
        n = 0; langs = languages(); lit = lambda k: 22 if k in ('camp', 'notice') else 0  # the lantern beside a name
        for s, view in ((s, v) for s in VIEWS for v in VIEWS[s]):
            VIEW[s] = view; seen = set(); print(f'{s} {view[0]} x {view[1]} at {view[2]}: {scale(s):.2f}, most pieces {max(check(s, m)[0] for m in (0, 31))}')
            for m in (0, 3, 4, 5, 7, 8, 11, 12, 13, 14, 15, 16, 21, 31):
                for l, names in langs.items():
                    c, bad = check(s, m, names, lit); new = [b for b in bad if b.split(' (')[0] not in seen]; seen |= {b.split(' (')[0] for b in bad}; n += len(new)
                    for b in new: print(f'    x map {m}, {l}: {b}')
        print('findings:', n); sys.exit(1 if n else 0)
    im = signed(a.layout, a.map) if a.signs else compose(a.layout, a.map); im = im if a.signs else im.resize((im.width * a.scale, im.height * a.scale), Image.NEAREST); im.save(a.out)
