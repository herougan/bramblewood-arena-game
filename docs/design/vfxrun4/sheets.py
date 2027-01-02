#!/usr/bin/env python3
"""VFXRUN4: before and after sheets, and the half-speed film, from rec.js runs.  python3 sheets.py BEFORE_DIR AFTER_DIR OUT_DIR"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
A, B, O = sys.argv[1:4]; P = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; F = ImageFont.truetype(P, 12); G = ImageFont.truetype(P, 17)
def frames(d, run, a, b): return [(int(os.path.basename(p)[:-4]), p) for p in sorted(glob.glob(f'{d}/{run}/*.jpg')) if a <= int(os.path.basename(p)[:-4]) <= b]
def strip(d, run, a, b, crop, w, label, cols=10):
    x, y, cw, ch = crop; fr = frames(d, run, a, b); fr = fr[::max(1, -(-len(fr) // cols))][:cols]; h = round(ch * w / cw); S = Image.new('RGB', (cols * (w + 4), h + 19), (24, 24, 28)); g = ImageDraw.Draw(S)
    for i, (t, p) in enumerate(fr): g.text((i * (w + 4) + 2, 2), (label + ' ' if not i else '') + f'{t} ms', fill=(240, 220, 130), font=F); S.paste(Image.open(p).convert('RGB').crop((x, y, x + cw, y + ch)).resize((w, h), Image.LANCZOS), (i * (w + 4), 18))
    return S
# sheet, [(run, from, to)], crop at 390, crop at 1366
pile, pileD, unit, unitD = (0, 525, 195, 160), (100, 540, 300, 210), (130, 190, 210, 160), (590, 190, 300, 200)
S = [('1-paid', [('spend-yeti', 0, 600)], pile, pileD), ('2-gained', [('gain-blizzard', 300, 900)], (0, 440, 195, 250), (100, 480, 340, 270)), ('3-deaths', [('die-poison', 400, 1000), ('die-burn', 400, 1000), ('die-wash', 650, 1390)], unit, unitD),
     ('4-bramble', [('low-blizzard', 2410, 3250)], (0, 560, 130, 130), (100, 560, 260, 190)), ('5-drawn', [('draw-blue-dragon', 2330, 3050)], (190, 630, 200, 160), (690, 570, 270, 198))]
for name, runs, c, cd in S:
    for W in (390, 1366):
        L = [strip(d, f'{r}-{W}', a, b, c if W == 390 else cd, 180, lab) for r, a, b in runs for d, lab in ((A, 'before'), (B, 'after'))]; I = Image.new('RGB', (max(s.width for s in L), sum(s.height + 3 for s in L)), (24, 24, 28)); y = 0
        for s in L: I.paste(s, (0, y)); y += s.height + 3
        I.save(f'{O}/{name}-{W}.webp', quality=84, method=6); print(name, W, I.size)
# the film: before beside after, half speed
film = []
for title, run, a, b, c in [('Lumber paid', 'spend-yeti', 0, 850, pile), ('Lumber gained', 'gain-blizzard', 120, 950, (0, 380, 195, 310)), ('Poison', 'die-poison', 250, 1050, unit), ('Burn', 'die-burn', 250, 1050, unit), ('Water', 'die-wash', 600, 1400, unit), ('A low bramble', 'low-blizzard', 2300, 3300, (0, 540, 150, 150)), ('A Legendary drawn', 'draw-blue-dragon', 2200, 3100, (120, 570, 270, 215))]:
    x, y, cw, ch = c; w = 300; h = round(ch * w / cw); fa, fb = frames(A, run + '-390', a, b), frames(B, run + '-390', a, b)
    for i in range(min(len(fa), len(fb))):
        I = Image.new('RGB', (w * 2 + 6, 420), (24, 24, 28)); g = ImageDraw.Draw(I); g.text((6, 4), title, fill=(255, 255, 255), font=G)
        for j, (f, lab) in enumerate(((fa, 'before'), (fb, 'after'))): g.text((j * (w + 6) + 6, 28), lab, fill=(240, 220, 130), font=F); I.paste(Image.open(f[i][1]).convert('RGB').crop((x, y, x + cw, y + ch)).resize((w, h), Image.LANCZOS), (j * (w + 6), 46))
        film.append(I)
film[0].save(f'{O}/five-half-speed.webp', save_all=True, append_images=film[1:], duration=120, loop=0, quality=68, method=4); print('film', len(film), os.path.getsize(f'{O}/five-half-speed.webp') // 1024, 'KB')
