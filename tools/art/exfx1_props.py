#!/usr/bin/env python3
"""2027-01-01 (package EXFX1): the things the Expedition's activities use, as one strip art/expedition/props.webp (cells of 100 x 104, bottom centred).
The anvil (art/forge), the campfire's three frames, the standing stones (art/village/kit) and the lantern (art/wayside) are the game's own pictures;
the vat (behind and before the card), the hammer, the slab and the paw stamp are drawn here, pixel by pixel.   python3 tools/art/exfx1_props.py [--sheet out.png]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parents[2]; W, H = 100, 104
INK = (28, 18, 12, 255)
def load(p, k=1):
    im = Image.open(R / p).convert('RGBA'); return im.resize((im.width * k, im.height * k), Image.NEAREST)
def pic(w, h): im = Image.new('RGBA', (w, h)); return im, ImageDraw.Draw(im)
def vat():
    b, d = pic(96, 92)  # behind the card: the far rim and the dark inside
    d.rectangle((6, 14, 89, 84), fill=(22, 52, 44, 235)); d.ellipse((6, 5, 89, 23), fill=INK); d.ellipse((8, 7, 87, 21), fill=(96, 66, 30, 255)); d.ellipse((12, 9, 83, 20), fill=(24, 60, 50, 255))
    d.rectangle((9, 26, 11, 78), fill=(44, 92, 74, 255)); d.rectangle((84, 26, 86, 78), fill=(16, 38, 34, 255))
    f, d = pic(96, 92)  # before it: the brew, the glass's light, the near rim, the brass foot
    d.rectangle((6, 34, 89, 84), fill=(92, 214, 120, 150)); d.rectangle((6, 34, 89, 36), fill=(214, 255, 190, 235)); d.rectangle((6, 37, 89, 39), fill=(140, 240, 150, 190))
    for x, y, s in ((18, 60, 3), (30, 74, 2), (70, 52, 3), (62, 70, 2), (44, 48, 2), (78, 76, 2)): d.rectangle((x, y, x + s, y + s), fill=(224, 255, 206, 230)); d.point((x + s, y + s), fill=(92, 214, 120, 255))
    d.rectangle((6, 14, 7, 84), fill=INK); d.rectangle((88, 14, 89, 84), fill=INK); d.rectangle((12, 24, 15, 66), fill=(255, 255, 255, 120)); d.rectangle((17, 24, 18, 44), fill=(255, 255, 255, 80))
    rim = Image.new('RGBA', (96, 92)); r = ImageDraw.Draw(rim); r.ellipse((6, 5, 89, 23), fill=INK); r.ellipse((8, 6, 87, 21), fill=(214, 158, 66, 255)); r.ellipse((12, 8, 83, 19), fill=(0, 0, 0, 0)); r.rectangle((0, 0, 95, 13), fill=(0, 0, 0, 0)); f.alpha_composite(rim)
    d.rectangle((3, 80, 92, 91), fill=INK); d.rectangle((5, 82, 90, 89), fill=(176, 122, 48, 255)); d.rectangle((5, 82, 90, 83), fill=(240, 196, 104, 255)); [d.rectangle((x, 85, x + 2, 87), fill=(96, 60, 24, 255)) for x in (14, 46, 78)]
    return b, f
def hammer():
    im, d = pic(84, 52)
    d.rectangle((26, 20, 82, 31), fill=INK); d.rectangle((27, 21, 80, 30), fill=(134, 84, 42, 255)); d.rectangle((27, 21, 80, 23), fill=(186, 126, 70, 255)); d.rectangle((62, 21, 78, 30), fill=(92, 40, 32, 255)); [d.rectangle((x, 21, x + 1, 30), fill=(142, 70, 52, 255)) for x in (65, 70, 75)]
    d.rectangle((4, 2, 31, 49), fill=INK); d.rectangle((6, 4, 29, 47), fill=(112, 118, 130, 255)); d.rectangle((6, 4, 11, 47), fill=(176, 184, 196, 255)); d.rectangle((24, 4, 29, 47), fill=(72, 76, 88, 255)); d.rectangle((6, 38, 29, 47), fill=(146, 152, 164, 255)); d.rectangle((6, 44, 29, 47), fill=(214, 220, 230, 255)); d.rectangle((6, 16, 29, 18), fill=(60, 62, 72, 255))
    return im
def slab():
    im, d = pic(92, 50)
    d.polygon([(12, 2), (80, 2), (91, 32), (0, 32)], fill=INK); d.polygon([(14, 4), (78, 4), (87, 30), (4, 30)], fill=(134, 142, 136, 255)); d.rectangle((0, 32, 91, 48), fill=INK); d.rectangle((2, 32, 89, 46), fill=(86, 94, 92, 255)); d.rectangle((2, 32, 89, 33), fill=(176, 184, 172, 255))
    for x, y, w in ((22, 10, 14), (52, 20, 18), (16, 24, 10), (64, 9, 8)): d.rectangle((x, y, x + w, y + 1), fill=(104, 112, 108, 255))
    for x, w, h in ((4, 14, 5), (26, 8, 3), (58, 18, 6), (82, 6, 8)): d.rectangle((x, 34, x + w, 34 + h), fill=(72, 116, 60, 255)); d.rectangle((x, 34, x + w, 35), fill=(116, 164, 84, 255))
    return im
def paw():
    im, d = pic(84, 84); c = (196, 44, 34, 255)
    d.ellipse((2, 2, 81, 81), outline=c, width=5)
    d.ellipse((26, 40, 57, 66), fill=c)
    for x, y in ((15, 34), (27, 20), (45, 20), (58, 34)): d.ellipse((x, y, x + 12, y + 16), fill=c)
    for x, y in ((8, 20), (70, 56), (40, 77), (76, 30), (33, 50), (50, 60)): d.rectangle((x, y, x + 2, y + 2), fill=(0, 0, 0, 0))
    return im
vb, vf = vat()
CELLS = [load('art/forge/anvil.png'), load('art/village/kit/campfire-1.png', 3), load('art/village/kit/campfire-2.png', 3), load('art/village/kit/campfire-3.png', 3), load('art/village/kit/circle.png'), load('art/wayside/lantern.png'), vb, vf, hammer(), slab(), paw()]
S = Image.new('RGBA', (W * len(CELLS), H))
for i, c in enumerate(CELLS): S.alpha_composite(c, (i * W + (W - c.width) // 2, H - c.height))
out = R / 'art/expedition/props.webp'; S.save(out, lossless=True, method=6, exact=False); print(out.relative_to(R), S.size, out.stat().st_size, 'bytes,', len(CELLS), 'cells')
if '--sheet' in sys.argv: B = Image.new('RGBA', S.size, (60, 74, 70, 255)); B.alpha_composite(S); B.save(sys.argv[sys.argv.index('--sheet') + 1])
