#!/usr/bin/env python3
"""ART35 (2027-01-01): more painted symbols on art/icons/painted.png (one 64 px cell a key, painted.json names them in order).
Sources: PixelLab sheets of 16 in art35_prompts.json, ART34's first sheet (key, sword, shield) and a bow drawn here
(no prompt may name it). Running it again gives the same sheet.
    python3 tools/art/art35_icons_2027_01_01.py --src /home/claude/art35 --src34 /home/claude/art34
"""
import argparse, json, os
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); ap.add_argument('--src34', required=True); a = ap.parse_args()
load = lambda d, n: Image.open(os.path.join(d, n + '.png')).convert('RGBA')
nav, more, old = load(a.src, 'icons-nav'), load(a.src, 'icons-more'), load(a.src34, 'icons-set')
cell = lambda im, i: im.crop((i % 4 * 64, i // 4 * 64, i % 4 * 64 + 64, i // 4 * 64 + 64))


def swords():
    one = cell(old, 14); out = one.transpose(Image.Transpose.FLIP_LEFT_RIGHT); out.alpha_composite(one); return out


def bow():
    # drawn on 32 cells and doubled: dark outline, wood limbs, pale string, one arrow across
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); INK, WOOD, LIGHT = (38, 22, 16, 255), (150, 86, 38, 255), (214, 142, 70, 255)
    d.line([(9, 3), (9, 28)], fill=INK, width=3); d.line([(9, 4), (9, 27)], fill=(244, 236, 214, 255))
    for w, c in ((6, INK), (4, WOOD)):
        d.line([(8, 3), (16, 5), (22, 10), (24, 16), (22, 21), (16, 26), (8, 28)], fill=c, width=w, joint='curve')
    d.line([(16, 4), (21, 9), (23, 14)], fill=LIGHT)
    d.line([(3, 16), (27, 16)], fill=INK, width=4); d.line([(4, 16), (27, 16)], fill=LIGHT, width=2)
    d.polygon([(25, 11), (31, 16), (25, 21)], fill=(196, 204, 216, 255), outline=INK)
    for x in (3, 6):
        d.line([(x - 2, 12), (x + 2, 15)], fill=(206, 58, 48, 255), width=2); d.line([(x - 2, 20), (x + 2, 17)], fill=(206, 58, 48, 255), width=2)
    return im.resize((64, 64), Image.Resampling.NEAREST)


NEW = {'1f4cc': cell(nav, 1), '1f3d8': cell(more, 13), '1f6d2': cell(nav, 4), '1f4d6': cell(nav, 6), '1f3df': cell(nav, 9), '1f37a': cell(nav, 10),
       '1f332': cell(nav, 12), '2699': cell(nav, 14), '1f5dd': cell(old, 12), '1f0cf': cell(more, 0), '1f4e6': cell(more, 3), '1f3f0': cell(more, 4),
       '1f48e': cell(more, 7), '1fab6': cell(more, 8), '2694': swords(), '1f6e1': cell(old, 15), '1f3f9': bow()}
sheet_path, keys_path = os.path.join(ROOT, 'art/icons/painted.png'), os.path.join(ROOT, 'art/icons/painted.json')
keys, sheet = json.load(open(keys_path)), Image.open(sheet_path).convert('RGBA')
cells = {k: sheet.crop((i * 64, 0, i * 64 + 64, 64)) for i, k in enumerate(keys)}; cells.update(NEW)
out = Image.new('RGBA', (64 * len(cells), 64))
for i, c in enumerate(cells.values()):
    out.paste(c, (i * 64, 0))
out.save(sheet_path, optimize=True); json.dump(list(cells), open(keys_path, 'w'))
print(len(cells), 'symbols')
