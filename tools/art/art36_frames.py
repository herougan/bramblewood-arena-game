#!/usr/bin/env python3
"""ART36 (2027-01-01): cut a PixelLab 4x4 animation sheet into frames, a strip (one row, 64 px cells) and a GIF.
python3 tools/art/art36_frames.py SHEET.png OUTDIR NAME --pick 0,1,2 --ms 70 [--cell 64]"""
import argparse, os
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('sheet'); ap.add_argument('out'); ap.add_argument('name'); ap.add_argument('--pick'); ap.add_argument('--ms', type=int, default=70); ap.add_argument('--cell', type=int, default=64)
a = ap.parse_args(); S = Image.open(a.sheet).convert('RGBA'); c = a.cell; os.makedirs(a.out, exist_ok=True)
F = [S.crop((x, y, x+c, y+c)) for y in range(0, S.height, c) for x in range(0, S.width, c)]
pick = [int(i) for i in a.pick.split(',')] if a.pick else list(range(len(F)))
strip = Image.new('RGBA', (c*len(pick), c))
for n, i in enumerate(pick): strip.paste(F[i], (n*c, 0)); F[i].save(f'{a.out}/{a.name}-{n:02d}.png', optimize=True)
strip.save(f'{a.out}/{a.name}-strip.png', optimize=True)
G = []
for i in pick: b = Image.new('RGBA', (c, c), (243, 233, 206, 255)); b.alpha_composite(F[i]); G.append(b.convert('RGB').resize((c*4, c*4), Image.NEAREST))
G[0].save(f'{a.out}/{a.name}.gif', save_all=True, append_images=G[1:], duration=[a.ms]*(len(G)-1)+[a.ms*6], loop=0)
print(len(pick), 'frames')
