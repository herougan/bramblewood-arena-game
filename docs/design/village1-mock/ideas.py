#!/usr/bin/env python3
"""VILLAGE1: ten small pictures for the ten ideas (docs/design/village1-2026-12-30.md). python3 docs/design/village1-mock/ideas.py -> ideas.webp. Sketches from the kit: a backdrop drawn at 160 x 108, enlarged 1.5 times, the pieces at their own size on top, all shown at 2x."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../../..'); KIT = os.path.join(ROOT, 'art/village/kit/'); BOOK = json.load(open(KIT + 'kit.json')); Z = 1.5
W, H = 160, 108; sys.path.insert(0, os.path.join(ROOT, 'tools/art')); import village_compose as VC; G, G2, INK, WOOD, WOOD2, PAPER, LINE, SAND, GOLD, RED = '#8b9249', '#7f9446', '#2f2013', '#4a3520', '#7d4a15', '#f2e9cf', '#c9b483', '#e8dcb8', '#f2c94c', '#b84a2e'
def new(bg=G): im = Image.new('RGBA', (W, H), bg); return im, ImageDraw.Draw(im)
def put(im, n, x, y, s=1): im.info.setdefault('late', []).append((n, x, y, s))  # on top, after the enlarging
def face(im, n, x, y, r=11): im.info.setdefault('late', []).append(('@' + n, x, y, r))
def finish(im):
    late = im.info.pop('late', []); im = im.resize((round(W * Z), round(H * Z)), Image.NEAREST); d = ImageDraw.Draw(im)
    for n, x, y, s in late:
        x, y = x * Z, y * Z
        if n[0] == '@':
            r = round(s * Z); p = Image.open(os.path.join(ROOT, 'art/portraits', n[1:] + '.png')).convert('RGBA').resize((r * 2, r * 2), Image.LANCZOS); bg = Image.new('RGBA', p.size, SAND); bg.alpha_composite(p); m = Image.new('L', p.size); ImageDraw.Draw(m).ellipse([0, 0, r * 2 - 1, r * 2 - 1], fill=255); im.paste(bg, (round(x - r), round(y - r)), m); d.ellipse([x - r, y - r, x + r - 1, y + r - 1], outline=INK, width=2); continue
        p = Image.open(KIT + n + '.png').convert('RGBA'); a, b = BOOK[n]['foot']; p = p if s == 1 else p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS); c = Image.new('RGBA', im.size); c.paste(p, (round(x - a * s), round(y - b * s))); im.alpha_composite(c)
    return im.convert('RGB')
def painted(): return VC.compose('wide', 14).crop((180, 74, 420, 236))
def book():
    im, d = new('#6b5236'); d.polygon([(8, 92), (80, 100), (152, 92), (140, 52), (80, 58), (20, 52)], fill=PAPER, outline=INK); d.polygon([(20, 52), (80, 58), (80, 30), (26, 20)], fill='#a8b565', outline=INK); d.polygon([(140, 52), (80, 58), (80, 30), (134, 20)], fill='#8fbcb0', outline=INK); d.line([(80, 30), (80, 100)], fill=LINE, width=2)
    put(im, 'library-2', 50, 74, .8); put(im, 'tavern-2', 110, 76, .8); put(im, 'market-1', 80, 95, .8); d.polygon([(140, 92), (152, 92), (150, 104), (146, 99), (142, 104)], fill=RED); return im
def street():
    im, d = new('#eab58a'); d.ellipse([110, 12, 134, 36], fill='#f6d9a8'); d.polygon([(0, 60), (40, 44), (90, 56), (160, 40), (160, 80), (0, 80)], fill='#b3a68f'); d.rectangle([0, 72, W, H], fill=G2); d.rectangle([0, 84, W, 100], fill=SAND); d.line([(0, 84), (W, 84)], fill=LINE)
    for n, x in (('tavern-1', 18), ('market-1', 58), ('library-1', 100), ('library-2', 142)): put(im, n, x, 82)
    face(im, 'swiftpaw', 80, 92, 9); d.polygon([(148, 88), (156, 92), (148, 96)], fill=INK); return im
def table():
    im, d = new('#7d4a15'); [d.line([(0, y), (W, y)], fill='#6a3f12') for y in range(12, H, 18)]; d.ellipse([18, 26, 142, 100], fill=INK); d.ellipse([18, 22, 142, 96], fill=G); d.ellipse([18, 22, 142, 96], outline='#c9985f', width=3); d.line([(30, 78), (80, 58), (132, 44)], fill=SAND, width=5)
    for n, x, y in (('library-2', 80, 56), ('tavern-1', 118, 66), ('camp-1', 44, 66), ('arena-1', 82, 90)): put(im, n, x, y, .75)
    d.rectangle([140, 74, 152, 86], fill=PAPER, outline=INK); [d.point(p, fill=INK) for p in ((143, 77), (146, 80), (149, 83))]; d.ellipse([4, 6, 20, 22], fill='#c9985f', outline=INK, width=2); return im
def people():
    im, d = new('#2c3f28'); d.ellipse([30, 34, 130, 98], fill='#4a3520'); d.ellipse([42, 42, 118, 90], fill='#7d4a15'); put(im, 'campfire-1', 80, 74)
    for n, x, y in (('traveller', 34, 62), ('shieldback', 54, 34), ('aurelia', 106, 34), ('vesper', 128, 62), ('swiftpaw', 80, 94)): face(im, n, x, y, 12)
    d.rounded_rectangle([20, 38, 32, 50], 3, fill=GOLD, outline=INK); d.line([(26, 41), (26, 45)], fill=INK); d.point((26, 47), fill=INK); return im
def post():
    im, d = new('#6b5236')
    for x, y, c in ((22, 22, SAND), (34, 32, PAPER), (46, 42, '#fff6e4')): d.rectangle([x, y, x + 88, y + 50], fill=c, outline=INK)
    d.line([(46, 42), (90, 68), (134, 42)], fill=INK); d.ellipse([84, 64, 97, 77], fill=RED, outline=INK); put(im, 'bird-1', 24, 24); d.rounded_rectangle([104, 78, 130, 88], 3, fill=GOLD, outline=INK); return im
def build():
    im, d = new(G); [d.polygon([(x, y), (x + 20, y - 9), (x + 40, y), (x + 20, y + 9)], outline='#c0b955') for x, y in ((8, 44), (30, 56), (52, 68), (52, 44), (74, 56), (96, 44), (96, 68), (74, 80), (30, 80), (118, 56))]
    put(im, 'camp-1', 28, 46); put(im, 'market-1', 72, 70); d.polygon([(96, 56), (116, 47), (136, 56), (116, 65)], outline='#fff6e4', width=2); put(im, 'tavern-2', 118, 44, .9); d.polygon([(128, 48), (128, 60), (132, 57), (136, 62)], fill='#fff6e4', outline=INK); return im
def zoom():
    im, d = new('#5f9a98'); d.ellipse([16, 14, 144, 96], fill=G2); d.line([(26, 70), (60, 40), (100, 60), (134, 34)], fill=SAND, width=3); [d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=GOLD, outline=INK) for x, y in ((26, 70), (60, 40), (134, 34))]
    d.rectangle([64, 30, 142, 92], fill=G, outline=INK, width=2); put(im, 'library-1', 82, 60, .7); put(im, 'market-1', 82, 86, .8); d.rectangle([98, 44, 136, 88], fill=PAPER, outline=INK, width=2); put(im, 'tavern-2', 117, 84, .75); return im
def tree():
    im, d = new('#cfe3dc'); d.rectangle([0, 92, W, H], fill='#5c4027'); d.ellipse([26, -14, 134, 44], fill='#3f5c3a'); d.ellipse([34, -18, 120, 34], fill='#5f7a39'); d.polygon([(50, 30), (110, 30), (118, 98), (42, 98)], fill=WOOD, outline=INK)
    for x, y, w, c in ((56, 34, 22, '#f6d9a8'), (82, 34, 22, '#e8a04a'), (53, 55, 26, SAND), (83, 55, 25, '#f6d9a8'), (50, 76, 28, '#c9985f'), (82, 76, 30, SAND)): d.rectangle([x, y, x + w, y + 17], fill=c, outline=INK)
    put(im, 'crates', 64, 92, .5); put(im, 'campfire-1', 96, 92, .8); put(im, 'notice-1', 66, 72, .4); put(im, 'market-1', 96, 72, .4); put(im, 'lamp-lit', 66, 51, .4); [d.line([(86 + i * 4, 38), (86 + i * 4, 50)], fill=RED if i % 2 else '#3f7a82', width=2) for i in range(4)]; return im
def caravan():
    im, d = new('#c9985f'); d.rectangle([0, 0, W, 40], fill='#f6d9a8'); d.polygon([(0, 40), (30, 22), (70, 34), (118, 16), (160, 36), (160, 44), (0, 44)], fill='#d9713a'); d.rectangle([0, 78, W, 92], fill='#7d4a15')
    for x, c in ((8, RED), (60, '#3f7a82'), (112, '#5f7a39')): d.pieslice([x, 36, x + 40, 76], 180, 360, fill=c, outline=INK); d.rectangle([x, 56, x + 40, 74], fill=WOOD2, outline=INK); d.ellipse([x + 3, 70, x + 15, 82], fill=SAND, outline=INK, width=2); d.ellipse([x + 25, 70, x + 37, 82], fill=SAND, outline=INK, width=2); d.rectangle([x + 15, 58, x + 25, 73], fill=INK); d.line([(x + 40, 72), (x + 52, 72)], fill=INK)
    return im
IDEAS = [('Built plot by plot', painted), ('Pop-up book', book), ('A street to walk', street), ('The model on the table', table), ('People round the fire', people), ("The morning's post", post), ('Lay it out yourself', build), ('One long zoom', zoom), ('The great hollow tree', tree), ('The caravan', caravan)]
f = ImageFont.load_default(26); S = 3; cw, chh = W * S + 20, H * S + 56; out = Image.new('RGB', (cw * 5 + 20, chh * 2 + 20), WOOD); d = ImageDraw.Draw(out)
for i, (n, fn) in enumerate(IDEAS):
    x, y = 20 + i % 5 * cw, 20 + i // 5 * chh; p = fn(); p = finish(p) if p.size == (W, H) else p; out.paste(p.resize((W * S, H * S), Image.NEAREST), (x, y)); d.text((x, y + H * S + 6), f'{i + 1}. {n}', fill=GOLD if i == 0 else '#fff6e4', font=f)
    if i == 0: d.rectangle([x - 5, y - 5, x + W * S + 4, y + H * S + 4], outline=GOLD, width=5)
out.save(os.path.join(HERE, 'ideas.webp'), quality=88, method=6); print(out.size)
