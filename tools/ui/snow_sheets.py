#!/usr/bin/env python3
"""SNOW1 (2027-01-02, owner 18:24: "Snow particles to be improved."): the falling snow of a frozen field as three sheets in the game's own pixels: near flakes, far specks, big crystals. Writes their rules into
arena_template.html (between SNOW1:BEGIN and SNOW1:END). Each sheet repeats without a seam: a flake that leaves one side comes back on the other. python3 tools/ui/snow_sheets.py"""
import base64, io, os, random, re
from PIL import Image
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../arena_template.html')
W, L, S = (255, 255, 255), (222, 238, 255), (150, 184, 222)  # light, body, the shaded side
def art(rows): return [(x, y, {'#': W, '+': L, '-': S}[c]) for y, r in enumerate(rows) for x, c in enumerate(r) if c != '.']
SPECK, BIT = art(['+']), art(['#+', '+-'])
PUFF = art(['.#+.', '##+-', '#++-', '.--.'])
STAR = art(['.#.', '#+-', '.-.'])
CRYSTAL = art(['...#...', '.#.#.+.', '..#+-..', '##+.+--', '..+-+..', '.+.-.-.', '...-...'])
BIG = art(['....#....', '..#.#.+..', '.#..#..+.', '...#+-...', '###+.+---', '...+-+...', '.+..-..-.', '..+.-.-..', '....-....'])
def sheet(size, kinds, seed, gap):
    r = random.Random(seed); im = Image.new('RGBA', (size, size)); at = []
    for shape, n in kinds:
        for _ in range(n):
            for _t in range(400):
                x, y = r.randrange(size), r.randrange(size)
                if all(min(abs(x - a), size - abs(x - a)) + min(abs(y - b), size - abs(y - b)) > gap for a, b in at): break
            at.append((x, y))
            for dx, dy, c in shape: im.putpixel(((x + dx) % size, (y + dy) % size), (*c, 255))
    b = io.BytesIO(); im.quantize(8).save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
near, far, big = sheet(96, [(CRYSTAL, 2), (PUFF, 4), (STAR, 7), (BIT, 7)], 5, 15), sheet(72, [(BIT, 6), (SPECK, 26)], 11, 7), sheet(128, [(BIG, 3), (CRYSTAL, 3), (PUFF, 5)], 23, 26)
bank = Image.new('RGBA', (48, 7))
for x in range(48):
    import math
    h = 3 + round(1.6 * math.sin(x / 48 * 2 * math.pi * 2 + 1) + 1.2 * math.sin(x / 48 * 2 * math.pi * 5))
    for y in range(max(0, h)): bank.putpixel((x, 6 - y), (*(W if y == h - 1 else L if y > h - 4 else S), 255))
b = io.BytesIO(); bank.quantize(8).save(b, 'PNG', optimize=True); bank = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
css = f'''/* SNOW1:BEGIN 2027-01-02 (owner 18:24: "Snow particles to be improved."; made by tools/ui/snow_sheets.py): pixel flakes in three depths (far specks slow, near flakes, big crystals fast), each sheet sways as it falls, and a low bank lies along the board's foot. One animated element a sheet, as FIELDPERF2 left it. */
  .field-snow{{--sp:3px;}} @media (max-width:560px){{ .field-snow{{--sp:2px;}} }}
  .field-snow i{{position:absolute; left:calc(var(--t) * -1); right:0; top:calc(-1 * var(--t)); bottom:0; will-change:transform; image-rendering:pixelated; background-size:var(--t) var(--t) !important;}}
  .field-snow i:nth-child(1){{--t:calc(var(--sp) * 96); --dx:var(--t); opacity:.95; background:url("{near}"); animation:fieldSnow 8s steps(40) infinite;}}
  .field-snow i:nth-child(2){{--t:calc(var(--sp) * 72); --dx:0px; opacity:.6; background:url("{far}"); animation:fieldSnow 13s steps(54) infinite;}}
  .field-snow i:nth-child(3){{--t:calc(var(--sp) * 128); --dx:var(--t); opacity:1; background:url("{big}"); animation:fieldSnow 6.4s steps(44) infinite;}}
  .field-snow::after{{content:''; position:absolute; left:0; right:0; bottom:0; height:calc(var(--sp) * 7); background:url("{bank}") 0 100% / calc(var(--sp) * 48) calc(var(--sp) * 7) repeat-x; image-rendering:pixelated; opacity:.9;}}
  @keyframes fieldSnow{{0%{{transform:translate(0, 0);}} 25%{{transform:translate(calc(var(--dx) * .25 + 7px), 25%);}} 50%{{transform:translate(calc(var(--dx) * .5), 50%);}} 75%{{transform:translate(calc(var(--dx) * .75 - 7px), 75%);}} 100%{{transform:translate(var(--dx), 100%);}}}}
  /* SNOW1:END */'''
def tri(s):  # the keyframes move by the sheet's own side, not by the element's height
    return s.replace(', 25%)', ', calc(var(--t) * .25))').replace(', 50%)', ', calc(var(--t) * .5))').replace(', 75%)', ', calc(var(--t) * .75))').replace(', 100%)', ', var(--t))')
css = css[:css.index('@keyframes')] + tri(css[css.index('@keyframes'):])
s = open(T, encoding='utf-8').read()
if 'SNOW1:BEGIN' in s: s = re.sub(r'/\* SNOW1:BEGIN.*?SNOW1:END \*/', lambda m: css, s, flags=re.S)
else:
    i = s.index('  .field-snow i{position:absolute;'); j = s.index('\n', s.index('  @keyframes fieldSnow{')); s = s[:i] + '  ' + css + s[j:]
open(T, 'w', encoding='utf-8').write(s); print('sheets', [len(x) for x in (near, far, big, bank)], 'bytes')
