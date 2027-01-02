#!/usr/bin/env python3
"""PUZZLE3 (2027-01-02): the board of "move the rocks", from the game's own art. Writes art/wayside/pz-rocks.png (240 x 240):
  y 0    three grounds of 48 x 48 (meadow, cave, savanna; the page lays them out mirrored)          y 48  walls of 24 x 24: three a ground
  y 72   24 x 24: the stone, a ditch, a ditch with a stone in it, the lantern, the mat, the shut way, the cave's way out, the dry spring, the spring, an arrow (up)
  y 96   32 x 32: the otter kit, its mother, Pip, Pip with his lantern, Croaker, Croaker with his mat
  PUZZLE4: y 128  32 x 32: Burdock, with his letters, Thimble, Swiftpaw, with the soup, Vesper          y 168  24 x 24: letters, soup pot, signpost, boat, spikes, spikes put out, jelly, jelly blinking
  y 192  two grounds of 48 x 48 (mangrove, pale desert), then their walls, three a ground          y 216  from x 96: four pictures of the flames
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
def sheet3():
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
# 2027-01-02 (PUZZLE4): the two new blocks and their boards, drawn by hand on the 24 px grid
PAL = {'k': INK, 'K': (47, 32, 19, 255), 'd': (51, 47, 43, 255), 'e': (77, 70, 63, 255), 's': (143, 131, 113, 255), 'r': (184, 74, 46, 255), 'o': (232, 160, 74, 255), 'y': (242, 201, 76, 255), 'w': (255, 246, 228, 255), 'c': (232, 220, 184, 255), 'b': (142, 84, 24, 255), 'B': (201, 152, 95, 255), 'R': (143, 51, 38, 255)}
def px(rows, x0=0, y0=0):
    c = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, k in enumerate(r):
            if k in PAL: c.putpixel((x + x0, y + y0), PAL[k])
    return c
def spikes(hot):                                    # seven thorns of black iron; lit, their tips glow; put out, they are bent stumps in the soot
    c = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    for y in range(24):
        for x in range(24):
            dx, dy = (x - 11.5) / 11.2, (y - 18.5) / 4.9
            if dx * dx + dy * dy < 1: c.putpixel((x, y), (28, 20, 16, 235) if dx * dx + dy * dy < .72 else (40, 28, 20, 130))
    for x0, y0, h, lean in ([(7, 16, 11, -1.5), (16, 16, 11, 1.5), (12, 16, 15, 0), (4, 20, 11, -1.6), (19, 20, 11, 1.6), (9, 22, 12, -.6), (15, 22, 12, .6)] if hot else [(7, 17, 4, -3), (13, 16, 4, 3), (4, 20, 3, -3), (11, 21, 4, 3), (18, 20, 3, 3)]):
        for k in range(h + 1):                      # k from the tip down
            w = 3 * (k / h) ** 1.35; mid = x0 + lean * 2 * (1 - k / h) ** 1.5; y = y0 - h + k
            for x in range(int(mid - w - 1), int(mid + w + 2) + 1):
                if not (0 <= x < 24 and 0 <= y < 24) or abs(x - mid) > w + .8: continue
                col = PAL['k'] if abs(x - mid) > w else PAL['y'] if hot and k < h * .18 else PAL['o'] if hot and k < h * .3 else PAL['r'] if hot and k < h * .42 else PAL['s'] if x < mid else PAL['d'] if x > mid else PAL['e']
                c.putpixel((x, y), col)
    return c
def flame(f):                                       # three tongues that take turns; the same foot in every picture
    import math; c = Image.new('RGBA', (24, 24), (0, 0, 0, 0)); H = [(15, 19, 13), (18, 16, 15), (14, 20, 17), (17, 17, 12)][f]; S = [(-1, 1, 0), (0, -1, 1), (1, 0, -1), (0, 1, 0)][f]
    for (x0, r), h, sw in zip(((6, 4.6), (12, 5.4), (18, 4.4)), H, S):
        for k in range(h):
            t = k / h; y = 23 - k; mid = x0 + sw * 2.2 * t * t + math.sin(t * 4 + f * 1.6) * .7 * t; w = r * (1 - t) ** .62 * (1 if t > .12 else .86)
            for x in range(24):
                d = abs(x - mid) / max(.5, w)
                if d <= 1:
                    v = d + t * .75; col = (255, 246, 228, 250) if v < .42 else (242, 201, 76, 245) if v < .8 else (232, 130, 50, 235) if v < 1.2 else (184, 60, 36, 215); q = c.getpixel((x, y))
                    if not q[3] or col[1] > q[1]: c.putpixel((x, y), col)
    for x, y in [[(3, 5), (20, 7)], [(8, 2), (21, 4)], [(4, 1), (17, 3)], [(6, 6), (19, 1)]][f]: c.putpixel((x, y), (242, 201, 76, 220))
    return c
def jelly(blink):                                   # a dome that lets the ground through, two eyes, one light
    c = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    def inside(x, y):
        if y > 22: return 0
        dx = (x - 11.5) / (11.2 if y > 14 else 10.9); dy = (y - 14) / (11.2 if y < 14 else 12.5); return 1 - (abs(dx) ** 2.5 + abs(dy) ** 2.05)
    for y in range(24):
        for x in range(24):
            v = inside(x, y)
            if v <= 0: continue
            edge = any(inside(x + a, y + b) <= 0 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            c.putpixel((x, y), (74, 22, 62, 255) if edge else (255, 176, 214, 225) if v < .34 and y < 12 and x < 15 else (168, 44, 112, 235) if y > 18 or (v < .3 and x > 12) else (226, 84, 150, 215) if v < .72 else (240, 118, 172, 200))
    for x, y in [(6, 6), (7, 6), (8, 5), (5, 7), (5, 8), (6, 7), (7, 5)]: c.putpixel((x, y), (255, 246, 250, 255))
    for x, y in [(17, 8), (18, 9), (18, 8), (4, 18), (19, 17), (16, 19), (8, 19)]: c.putpixel((x, y), (255, 190, 222, 235))
    for x0 in (7, 14):
        for y in range(11, 15):
            for x in range(x0, x0 + 3):
                if blink and y != 13: continue
                if not blink and y in (11, 14) and x != x0 + 1: continue
                c.putpixel((x, y), (46, 14, 40, 255))
        if not blink: c.putpixel((x0, 12), (255, 246, 250, 255))
    for x, y in [(10, 15), (11, 16), (12, 16), (13, 15)]: c.putpixel((x, y), (46, 14, 40, 255))
    return c
def letters(): return outline(px(['....cccccccccc', '...wwwwwwwwwwc', '..cwbwwwwwwbwc', '..cwwbwwwwbwwc', 'cccwwwbrrbwwwc', 'cwwwwwrRRrwwcc', 'cwbwwwwrrwwwwc', 'cwwbwwwwwwwwwc', 'cwwwbwwbwwcccc', 'cwwwwbbwwwc...', 'cccccccccc....'], 5, 8))
def pot():
    c = px(['...w....w...', '..w....w....', '...w....w...', '............', '....BBBB....', '.oooooooooo.', 'eoyoyyoyoyoe', 'esssssssssse', 'sesssssssees', '.esssssseee.', '.eessssseee.', '..eeeeeeee..', '...ee..ee...'], 6, 7); return outline_keep(c)
def outline_keep(c): steam = c.crop((0, 0, 24, 10)); body = c.copy(); body.paste((0, 0, 0, 0), (0, 0, 24, 11)); o = outline(body); o.alpha_composite(c.crop((0, 0, 24, 11)), (0, 0)); return o
def swamp(im): return tint(im, lambda r, g, b: (r * .62 + 4, g * .78 + 6, b * .9 + 18))
def bone(im): return tint(im, lambda r, g, b: ((r + g + b) / 3 * 1.05 + 74, (r + g + b) / 3 * 1.0 + 62, (r + g + b) / 3 * .86 + 44))
def sheet():
    o = Image.new('RGBA', (240, 240), (0, 0, 0, 0)); o.paste(sheet3(), (0, 0))
    mouse, thimble, swift, vesp = (cell(fit(way(n), s, s), 32) for n, s in (('wayside/courier', 31), ('portraits/hedgehog', 29), ('portraits/swiftpaw', 32), ('portraits/vesper', 31)))
    for i, c in enumerate([mouse, holding(mouse, fit(letters(), 15, 13), 16, 18), thimble, swift, holding(swift, fit(pot(), 15, 15), 0, 15), vesp]): o.paste(c, (i * 32, 128))
    for i, c in enumerate([letters(), pot(), cell(kit('signpost'), 24), cell(kit('boat-row'), 24, 2), spikes(1), spikes(0), jelly(0), jelly(1)]): o.paste(c, (i * 24, 168))
    for i, g in enumerate([tint(ground('swamp', 58, 42), lambda r, g, b: (98, 108, 72) if g > r * 1.1 else (76, 64, 54) if r < 46 or r > b * 1.9 else (r * 1.3 + 6, g * 1.3 + 8, b * 1.25 + 8)), ground('desert', 26, 62)]): o.paste(g, (i * 48, 192))
    rocks = [kit('rock-a'), kit('rock-b'), kit('rock-a').transpose(Image.FLIP_LEFT_RIGHT)]
    for i, w in enumerate([swamp(kit('bush-a')), swamp(kit('bush-b')), swamp(kit('bush-a').transpose(Image.FLIP_LEFT_RIGHT))] + [bone(r) for r in rocks]): o.paste(cell(w, 24), (96 + i * 24, 192))
    for f in range(4): o.paste(flame(f), (96 + f * 24, 216))
    return o
if __name__ == '__main__':
    s = sheet().quantize(255, method=2, dither=0); f = ROOT + '/art/wayside/pz-rocks.png'; s.save(f, optimize=True); print('pz-rocks.png', s.size, os.path.getsize(f))
    if '--zoom' in sys.argv: z = Image.new('RGBA', s.size, (120, 104, 70, 255)); z.alpha_composite(s.convert('RGBA')); z.resize((240 * 6, 240 * 6), 0).convert('RGB').save(sys.argv[sys.argv.index('--zoom') + 1])
