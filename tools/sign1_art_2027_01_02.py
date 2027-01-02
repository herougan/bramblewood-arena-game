#!/usr/bin/env python3
# 2027-01-02 (package SIGN1): the three sign fields' pictures, built from paintings we have (no generator tonight): the moor of Cloudy, the
# wood of Undergrowth, the sea of High Tide, each with its sign drawn on the same 128-grid, doubled. A painted one may replace any of them.
# Usage: python3 tools/sign1_art_2027_01_02.py   (writes art/fields/{dangersign,clawmarks,bellbuoy}.png)
import os, random
from PIL import Image, ImageDraw, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = lambda k: os.path.join(ROOT, 'art', 'fields', k + '.png')
INK = (24, 18, 16)

def back(key, dim=1.0):
    im = Image.open(F(key)).convert('RGB').resize((128, 128), Image.NEAREST)
    return ImageEnhance.Brightness(im).enhance(dim) if dim != 1 else im

def outline(layer, c=INK):  # 1 px dark line round whatever is drawn on the layer
    px, w, h = layer.load(), *layer.size
    edge = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] == 0 and any(0 <= x+a < w and 0 <= y+b < h and px[x+a, y+b][3] == 255 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for p in edge: px[p] = c + (254,)
    return layer

def save(im, key):
    im = im.convert('RGB').resize((256, 256), Image.NEAREST).quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    im.save(F(key), optimize=True); print('wrote', F(key))

def danger():
    im = back('cloudy', 1.06); L = Image.new('RGBA', (128, 128)); d = ImageDraw.Draw(L)
    W, WL, WD = (122, 78, 44), (166, 112, 66), (82, 50, 30)
    # the shadow on the grass, the post
    s = ImageDraw.Draw(im); s.ellipse((50, 113, 92, 120), fill=(58, 70, 36))
    d.rectangle((59, 62, 67, 116), fill=W); d.line((59, 62, 59, 116), fill=WL); d.line((60, 62, 60, 116), fill=WL); d.line((66, 62, 66, 116), fill=WD); d.line((67, 62, 67, 116), fill=WD)
    for y in (78, 91, 104): d.line((62, y, 64, y + 3), fill=WD)
    for x, h in ((52, 5), (55, 8), (58, 5), (68, 7), (71, 9), (74, 5)): d.line((x, 118, x + (1 if x > 63 else -1), 118 - h), fill=(94, 120, 52))
    # the board: a yellow triangle of planks, black rim
    T = lambda g: [(63 + 0, 14 + g*2), (102 - int(g*1.75), 76 - g), (24 + int(g*1.75), 76 - g)]
    d.polygon(T(0), fill=(32, 26, 24)); d.polygon(T(4), fill=(250, 200, 52))
    y0 = Image.new('L', (128, 128)); ImageDraw.Draw(y0).polygon(T(4), fill=255); m, p = y0.load(), L.load()
    for y in range(128):
        for x in range(128):
            if not m[x, y]: continue
            if y < 41: p[x, y] = (255, 222, 96, 255)
            if y in (40, 57): p[x, y] = (206, 146, 30, 255)
            if y >= 58: p[x, y] = (238, 180, 40, 255)
            if (x*7 + y*13) % 61 == 0: p[x, y] = (206, 146, 30, 255)
    for x, y in ((63, 23), (34, 70), (92, 70)): d.rectangle((x - 1, y - 1, x, y), fill=(120, 112, 104))
    # the beast on it: ears, brow, two eyes, teeth
    K = (30, 22, 22)
    d.polygon([(47, 46), (52, 34), (58, 42)], fill=K); d.polygon([(79, 46), (74, 34), (68, 42)], fill=K)
    d.ellipse((46, 38, 80, 70), fill=K)
    d.polygon([(50, 50), (60, 54), (59, 57), (52, 55)], fill=(255, 226, 110)); d.polygon([(76, 50), (66, 54), (67, 57), (74, 55)], fill=(255, 226, 110))
    for x in (53, 58, 63, 68): d.polygon([(x, 62), (x + 4, 62), (x + 2, 67)], fill=(255, 240, 190))
    outline(L); im.paste(L, (0, 0), L); save(im, 'dangersign')

def claws():
    im = back('undergrowth', .8); L = Image.new('RGBA', (128, 128)); d = ImageDraw.Draw(L); rn = random.Random(7)
    B, BL, BD, BX = (118, 78, 48), (156, 108, 68), (82, 52, 34), (58, 36, 26)
    lft = lambda y: 33 + (2 if 30 < y < 80 else 0) - max(0, (y - 92)//4) - (1 if y % 17 < 5 else 0); rgt = lambda y: 95 - (2 if 24 < y < 86 else 0) + max(0, (y - 94)//4) + (1 if y % 19 < 6 else 0)
    for y in range(128):
        a, b = lft(y), rgt(y); d.line((a, y, b, y), fill=B); d.line((a, y, a + 9, y), fill=BL); d.line((b - 14, y, b, y), fill=BD); d.line((b - 4, y, b, y), fill=BX)
    for i in range(46):  # bark: long plates, not noise
        x, y, n = rn.randint(36, 92), rn.randint(-6, 120), rn.randint(8, 20); c = BL if x < 50 else BX if x > 80 else rn.choice((BD, BD, BL))
        d.line((x, y, x + rn.randint(-1, 1), y + n), fill=c)
    for x, y in ((40, 12), (86, 104), (44, 100)): d.ellipse((x - 3, y - 4, x + 3, y + 4), fill=BX); d.ellipse((x - 1, y - 2, x + 1, y + 2), fill=BD)
    d.polygon([(33, 112), (18, 127), (50, 127)], fill=BL); d.polygon([(95, 112), (112, 127), (80, 127)], fill=BD)
    for x, y, r in ((36, 116, 6), (46, 121, 7), (57, 125, 6), (88, 120, 6), (78, 125, 6)): d.ellipse((x - r, y - 3, x + r, y + 3), fill=(62, 100, 42)); d.line((x - r + 2, y - 2, x + r - 3, y - 2), fill=(112, 156, 66))
    # four long rakes through the bark to the pale wood, sap at their feet
    for i, (x, y, n) in enumerate(((44, 30, 50), (55, 22, 62), (66, 23, 62), (77, 31, 50))):
        for t in range(n):
            u = t/n; w = 1 + (2.4*(1 - abs(2*u - .9)) if u < .95 else 0); cx = x + 7*u + 1.5*(u*u); yy = y + t
            d.line((cx - w - 1, yy, cx + w + 1, yy), fill=BX); d.line((cx - w, yy, cx + w, yy), fill=(246, 196, 128) if u < .8 else (224, 158, 92)); d.point((cx - w, yy), fill=(188, 116, 62)); d.point((cx, yy), fill=(255, 228, 172))
        d.line((x + 9, y + n, x + 9, y + n + 5 + i % 2*4), fill=(236, 150, 44)); d.point((x + 9, y + n + 6 + i % 2*4), fill=(255, 206, 96))
    outline(L); im.paste(L, (0, 0), L); save(im, 'clawmarks')

def buoy():
    im = back('hightide', .96); sea = im.crop((0, 46, 46, 84))  # its own wave, turned and lowered, over its beach: this one floats at sea
    for i, (x, y) in enumerate(((84, 72), (126, 70), (-8, 90), (36, 92), (80, 90), (122, 92))):
        t = sea if i % 2 else sea.transpose(Image.Transpose.FLIP_LEFT_RIGHT); m = Image.new('L', t.size, 255); q = m.load()
        for xx in range(t.size[0]):
            for yy in range(7):
                if yy < 3 + 3*((xx//3 + i) % 2) - (1 if 8 < xx < 38 else -2): q[xx, yy] = 0
        im.paste(t, (x - (4 if i % 2 else 0), y), m)
    L = Image.new('RGBA', (128, 128)); d = ImageDraw.Draw(L)
    R, RL, RD, S, SD = (206, 52, 44), (244, 104, 78), (140, 28, 34), (120, 124, 134), (78, 82, 94); tilt = lambda y: int((96 - y)*.13)
    def quad(y0, a0, b0, y1, a1, b1, c):
        for y in range(y0, y1 + 1):
            u = (y - y0)/max(1, y1 - y0); k = tilt(y); d.line((a0 + (a1 - a0)*u + k, y, b0 + (b1 - b0)*u + k, y), fill=c)
    # the cage: four legs, two hoops, the lamp on top
    for a, b in ((52, 41), (72, 85)): quad(28, a, a + 2, 84, b, b + 2, S)
    quad(28, 60, 61, 84, 55, 56, SD); quad(28, 66, 67, 84, 70, 71, SD)
    quad(40, 49, 76, 42, 49, 77, S); quad(64, 45, 81, 66, 44, 82, S); quad(66, 45, 81, 66, 45, 81, SD)
    quad(24, 50, 76, 28, 49, 77, RD); quad(24, 50, 62, 27, 50, 62, R)
    quad(14, 58, 68, 23, 56, 70, (255, 214, 92)); quad(14, 59, 62, 22, 58, 61, (255, 246, 190)); quad(11, 60, 66, 13, 57, 69, RD)
    # the bell, its clapper out to one side
    G, GL, GD = (222, 166, 52), (255, 222, 120), (150, 98, 30)
    quad(43, 62, 65, 46, 61, 66, GD); quad(46, 58, 69, 50, 56, 71, G); quad(50, 56, 71, 58, 54, 73, G); quad(58, 51, 76, 61, 50, 77, GD); quad(47, 58, 60, 57, 55, 58, GL); quad(48, 69, 70, 57, 71, 73, GD)
    k = tilt(63); d.ellipse((56 + k, 61, 62 + k, 67), fill=GD); d.point((58 + k, 63), fill=GL)
    # the float
    quad(84, 34, 94, 88, 30, 98, RL); quad(88, 30, 98, 104, 36, 92, R); quad(88, 76, 98, 104, 72, 92, RD); quad(92, 31, 97, 95, 32, 96, (244, 236, 220)); quad(92, 76, 97, 95, 75, 96, (188, 180, 172))
    outline(L); im.paste(L, (0, 0), L)
    w = ImageDraw.Draw(im)  # the water it sits in, and the two rings of its sound
    for x in range(22, 110):
        y = 101 + (2 if (x//5) % 2 else 0) + (1 if x % 11 < 4 else 0); w.line((x, y, x, y + 2), fill=(240, 252, 255)); w.line((x, y + 3, x, y + 9), fill=(70, 166, 178) if (x//3) % 3 else (40, 124, 146))
        if (x//4) % 4 == 0: w.point((x, y + 6), fill=(214, 244, 246))
    for s in (-1, 1):
        for r, a in ((23, 30), (31, 34)):
            c = (68, 54); box = (c[0] - r, c[1] - r, c[0] + r, c[1] + r); w.arc(box, (0 if s > 0 else 180) - a, (0 if s > 0 else 180) + a, fill=(255, 240, 170), width=2)
    save(im, 'bellbuoy')

danger(); claws(); buoy()
