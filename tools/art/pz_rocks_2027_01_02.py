#!/usr/bin/env python3
"""PUZZLE3 (2027-01-02): the board of "move the rocks", from the game's own art. Writes art/wayside/pz-rocks.png (240 x 136):
  y 0    three grounds of 48 x 48 (meadow, cave, savanna; the page lays them out mirrored)          y 48  walls of 24 x 24: three a ground
  y 72   24 x 24: the stone, a ditch, a ditch with a stone in it, the lantern, the mat, the shut way, the cave's way out, the dry spring, the spring, an arrow (up)
  y 96   32 x 32: the otter kit, its mother, Pip, Pip with his lantern, Croaker, Croaker with his mat
    python3 tools/art/pz_rocks_2027_01_02.py [--zoom /tmp/out.png]"""
import sys, os
from PIL import Image, ImageEnhance
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pz_things_2027_01_02 as T
ROOT, kit, put = T.ROOT, T.kit, T.put
INK = (21, 16, 10, 255)
way = lambda n: (lambda i: i.crop(i.getbbox()))(Image.open(ROOT + '/art/' + n + '.png').convert('RGBA'))
def fit(im, w, h):
    k = min(w / im.width, h / im.height, 1)
    if k < 1: im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.BOX); im.putalpha(im.getchannel('A').point(lambda v: 255 if v > 120 else 0))
    return im
def cell(im, s, dy=0): c = Image.new('RGBA', (s, s), (0, 0, 0, 0)); im = fit(im, s, s); c.alpha_composite(im, ((s - im.width) // 2, max(0, s - im.height - dy))); return c
def tint(im, f): im = im.copy(); p = im.load(); [p.__setitem__((x, y), tuple(max(0, min(255, int(v))) for v in f(*p[x, y][:3])) + (p[x, y][3],)) for y in range(im.height) for x in range(im.width) if p[x, y][3]]; return im
def outline(im):
    o = im.copy(); p, q = im.load(), o.load()
    for y in range(im.height):
        for x in range(im.width):
            if p[x, y][3] and any(not (0 <= x + a < im.width and 0 <= y + b < im.height) or not p[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = INK
    return o
def ground(name, x, y): return Image.open(ROOT + '/art/scenes/%s-floor.png' % name).convert('RGBA').crop((x, y, x + 48, y + 48))
dry = lambda im: tint(im, lambda r, g, b: (g * 1.35 + 22, g * 1.02 + 6, b * .55 + 10))
slate = lambda im: tint(im, lambda r, g, b: (r * .55 + 6, g * .62 + 12, b * .74 + 24))
def stone(): return outline(tint(fit(way('wayside/boulder'), 22, 22), lambda r, g, b: ((r + g + b) / 3 * 1.3 + 42, (r + g + b) / 3 * 1.27 + 34, (r + g + b) / 3 * 1.15 + 20)))
def ditch(step):
    c = Image.new('RGBA', (24, 24), (38, 28, 22, 255)); p = c.load()
    for y in range(24):
        for x in range(24):
            if y < 4: p[x, y] = (18, 13, 10, 255)
            elif (x * 7 + y * 13) % 17 == 0: p[x, y] = (58, 43, 32, 255)
            elif y > 21: p[x, y] = (78, 58, 40, 255)
    if step: s = tint(stone(), lambda r, g, b: (r * .78, g * .76, b * .74)); c.alpha_composite(s.crop((0, 0, 22, 19)), (1, 4))
    return c
def door(lit):
    a, b = T.cave(); a = a.crop((6, 12, 24, 34)); c = Image.new('RGBA', (24, 24), (0, 0, 0, 0)); c.alpha_composite(a, (3, 1))
    if lit: [c.putpixel((x + 3, y + 1), (255, 246, 214, 255) if 5 < x < 12 and y > 5 else (246, 214, 130, 255)) for y in range(4, 21) for x in range(4, 14) if c.getpixel((x + 3, y + 1))[:3] == T.DARK[:3]]
    return c
def spring(wet):
    a, b = T.pool(); c = Image.new('RGBA', (24, 24), (0, 0, 0, 0)); im = a.crop((2, 9, 28, 32)); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if p[x, y][:3] in ((63, 122, 130), T.DEEP[:3]) and not wet: p[x, y] = (92, 66, 44, 255) if (x + 2 * y) % 7 else (66, 46, 32, 255)
    if wet: im.alpha_composite(b.crop((2, 9, 28, 32)))
    im = im.crop((1, 0, 25, 23)); c.alpha_composite(im, (0, 1)); return c
def arrow():
    c = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    for y in range(4, 20):
        for x in range(24):
            d = abs(x - 11.5)
            if (y < 12 and d <= y - 3.4) or (y >= 12 and d < 3.6): c.putpixel((x, y), (242, 201, 76, 255))
    return outline(c)
def mat():
    c = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    for y in range(24):
        for x in range(24):
            dx, dy = (x - 11.5) / 10.5, (y - 14) / 6.6; d = dx * dx + dy * dy
            if d < 1 and not (dx > .15 and abs(dy + dx * .1) < .16): c.putpixel((x, y), (168, 181, 101, 255) if d < .35 else (127, 148, 70, 255) if d < .78 else (95, 122, 57, 255))
    return outline(c)
def holding(hero, thing, x, y): c = hero.copy(); c.alpha_composite(thing, (x, y)); return c
def sheet():
    o = Image.new('RGBA', (240, 136), (0, 0, 0, 0))
    for i, g in enumerate([ground('meadow', 38, 42), ground('cave', 44, 56), ground('savanna', 40, 56)]): o.paste(g, (i * 48, 0))
    spike = kit('rock-c')
    walls = [kit('bush-a'), kit('bush-b'), kit('bush-a').transpose(Image.FLIP_LEFT_RIGHT), slate(spike), slate(spike.transpose(Image.FLIP_LEFT_RIGHT)), slate(spike), dry(kit('bush-a')), dry(kit('bush-b')), dry(kit('bush-a').transpose(Image.FLIP_LEFT_RIGHT))]
    for i, w in enumerate(walls): o.paste(cell(w, 24), (i * 24, 48))
    lamp = fit(way('wayside/lantern'), 20, 20)
    for i, c in enumerate([cell(stone(), 24, 1), ditch(0), ditch(1), cell(lamp, 24, 2), mat(), door(0), door(1), spring(0), spring(1), arrow()]): o.paste(c, (i * 24, 72))
    pup, mum, pip, frog = (cell(fit(way(n), s, s), 32) for n, s in (('wayside/kelpknot', 30), ('wayside/raider-otter', 32), ('wayside/mole', 27), ('portraits/frog', 30)))
    for i, c in enumerate([pup, mum, pip, holding(pip, fit(lamp, 13, 13), 19, 17), frog, holding(frog, fit(mat(), 18, 18), 7, 14)]): o.paste(c, (i * 32, 96))
    return o
if __name__ == '__main__':
    s = sheet().quantize(255, method=2, dither=0); f = ROOT + '/art/wayside/pz-rocks.png'; s.save(f, optimize=True); print('pz-rocks.png', s.size, os.path.getsize(f))
    if '--zoom' in sys.argv: z = Image.new('RGBA', s.size, (120, 104, 70, 255)); z.alpha_composite(s.convert('RGBA')); z.resize((240 * 6, 136 * 6), 0).convert('RGB').save(sys.argv[sys.argv.index('--zoom') + 1])
