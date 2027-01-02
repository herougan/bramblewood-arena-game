#!/usr/bin/env python3
"""HIDE1 (2027-01-02): the hiding places of canonical/hide.json, looked at and checked.

  python3 tools/hide/spots.py              the share of every creature that shows at every place (what tests/hide1-2027-01-02.js checks in the page's own sum)
  python3 tools/hide/spots.py --cast       measures each creature's own box in its picture and writes `cast`
  python3 tools/hide/spots.py --sheet DIR  one picture a painting, every place filled, the phone's part framed
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parents[2]; F = ROOT / 'canonical/hide.json'; D = json.loads(F.read_text())
PEEK = {'u': .37, 'l': .46, 'r': .46}  # as HD_PEEK in bramblewood-hide.js
# picture -> the card that lends him (none: everybody's). Faces that sit high, so that somebody looks over the stone
CAST = {'traveller': ('portraits/traveller', ''), 'frog': ('portraits/frog', ''), 'hedgehog': ('portraits/hedgehog', ''),
        'otter-scout': ('portraits/swiftpaw', 'otter-scout'), 'fox-kit': ('wayside/juniper', 'fox-kit'), 'acorn-chipmunk': ('wayside/tavern', ''), 'smoke-raccoon': ('wayside/smoke-raccoon', 'smoke-raccoon'),
        'harp-seal-pup': ('wayside/harp-seal-pup', 'harp-seal-pup'), 'glimmer-spider': ('wayside/glimmer-spider', 'glimmer-spider'), 'octopus-tactician': ('wayside/octopus-tactician', 'octopus-tactician'),
        'open-ocean-hermit-crab': ('wayside/open-ocean-hermit-crab', 'open-ocean-hermit-crab'), 'slow-loris': ('wayside/slow-loris', 'slow-loris')}

def box(s, c):  # where he stands, in the painting's pixels: as hdBox in the page
    h = s['h']; w = h * c[3] / c[4]; lim = h * 1.25
    if w > lim: h *= lim / w; w = lim
    x, y = s['at']; p = PEEK[s['d']]
    return (x - w / 2, y - h * p, w, h) if s['d'] == 'u' else (x - w * (1 - p), y - h, w, h) if s['d'] == 'r' else (x - w * p, y - h, w, h)

def place(pic, s, c, K=4):  # the painting with him behind his cover, K times as big; and the share of him that shows
    im = Image.open(ROOT / f'art/battlefields/{pic}.png').convert('RGBA').resize((256 * K, 256 * K), 0)
    x, y, w, h = [v * K for v in box(s, c)]; he = Image.open(ROOT / f'art/{c[0]}.png').convert('RGBA').crop((c[1], c[2], c[1] + c[3], c[2] + c[4])).resize((max(1, round(w)), max(1, round(h))), 0)
    lay = Image.new('RGBA', im.size); lay.paste(he, (round(x), round(y)), he); m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([v * K for v in s['cover']], fill=255)
    al = lay.getchannel('A').point(lambda v: 255 if v > 127 else 0); allpx = he.getchannel('A').point(lambda v: 255 if v > 127 else 0).histogram()[255]; al.paste(0, (0, 0), m); al.paste(0, (0, round((max(s['cover'][1::2]) - 3) * K), im.width, im.height))  # nothing of him below his cover
    lay.putalpha(al); im.alpha_composite(lay); return im, al.histogram()[255] / max(1, allpx)

def main():
    if '--cast' in sys.argv:
        D['cast'] = {}
        for k, (art, card) in CAST.items():
            im = Image.open(ROOT / f'art/{art}.png').convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 127 else 0).getbbox(); D['cast'][k] = [art, b[0], b[1], b[2] - b[0], b[3] - b[1], im.size[0], im.size[1], card]
        t = F.read_text(); a = t.index('"cast"'); z = t.index('"pics"'); rows = ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, separators=(',', ':')) for k, v in D['cast'].items()); F.write_text(t[:a] + '"cast": {\n' + rows + '},\n ' + t[z:]); return
    keys = list(D['cast']); bad = 0
    for m, P in D['pics'].items():
        sh = None
        for i, s in enumerate(P['spots']):
            shares = {k: place(P['pic'], s, D['cast'][k], 1)[1] for k in keys}; lo = min(shares, key=shares.get); hi = max(shares, key=shares.get)
            n = not (.12 <= shares[lo] and shares[hi] <= .7); bad += n; b = [box(s, D['cast'][k]) for k in keys]; out = any(x + w / 2 < P['x'] + 8 or x + w / 2 > P['x'] + 176 for x, y, w, h in b); bad += out
            print(f"{m} {i + 1} {s['d']}  {lo} {shares[lo]:.2f} .. {hi} {shares[hi]:.2f}{'  <<' if n else ''}{'  off the phone' if out else ''}")
            if '--sheet' in sys.argv:
                im = place(P['pic'], s, D['cast'][keys[(i * 3 + len(m) + ord(m[-1])) % len(keys)]], 3)[0]
                if sh is None: sh = im
                else:  # lay the creature's part of this one over the sheet
                    x, y, w, h = [int(v * 3) for v in box(s, D['cast'][keys[(i * 3 + len(m) + ord(m[-1])) % len(keys)]])]; r = (max(0, x - 2), max(0, y - 2), x + w + 2, y + h + 2); sh.paste(im.crop(r), r[:2])
        if sh: ImageDraw.Draw(sh).rectangle((P['x'] * 3, 15, (P['x'] + 184) * 3, 753), outline='white'); sh.convert('RGB').save(Path(sys.argv[sys.argv.index('--sheet') + 1]) / f'hide-{m}.png')
    print('bad', bad); sys.exit(1 if bad else 0)
main()
