#!/usr/bin/env python3
"""ART33 (2026-12-30, owner item 25 "Card pack art, better card pack 2D models"): wrap each PixelLab face picture in one
shared pack shape, so every pack has the same silhouette, crimps and light and differs only in its picture and tint.
    python3 tools/art/art33_packs.py [--src /home/claude/art33/raw] [--sheet docs/design/packart1/packs.webp]
With --src: art/packs/<id>.png from the raw faces (256x400, transparent outside the pack). Always (PACKART1, 2026-12-31): what the
game loads, from those pictures, into art/packs/web/: <id>.webp (the opener), <id>-s.webp (a shelf; all of them together under
150 KB; not for the faction packs, never on a shelf: their reward shows the picture the opener needs next), back.webp (grey, the
page tints it) and foil.webp (the inside). Few files on purpose: itch.io takes 1000. The torn strip and the open front are the front picture cut along one
shared line in the page (.po2-front in arena_template.html), so no file is needed for them; --sheet draws every part to look at.
"""
import argparse, os
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
W, H, CRIMP, TOOTH = 256, 400, 34, 8
TINT = {'bronze': '#5f8f3e', 'silver': '#2f6f73', 'mystery': '#6b3fa0', 'gold': '#b8862b', 'rimefire': '#4a6f9c',
        'gloomroot': '#2f5a48', 'world1': '#2f6fa0', 'hamper': '#9a6a2e', 'otter': '#8a2f2f', 'hummingbird': '#1f7a55',
        'road': '#b4602a', 'beast': '#4a3a2a', 'hive': '#c08a1e', 'deep': '#1f5f86', 'folk': '#76863a',  # 2026-12-31: road and folk off the browns of beast and hamper
        'plain': '#8d744f'}  # a pack with no picture of its own (an admin's): kraft paper, the page puts its icon on it
REWARD = ('otter', 'hummingbird', 'road', 'beast', 'hive', 'deep', 'folk')
SHELF, TEAR = 144, 46  # the shelf picture's width; where the top tears (px of 400)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def shade(c, f):
    return tuple(max(0, min(255, round(v * f))) for v in c)


def silhouette():
    """The pack's outline: straight sides, saw-tooth top and bottom."""
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    top = [(x, 0 if (x // TOOTH) % 2 == 0 else TOOTH) for x in range(0, W + 1, TOOTH)]
    bot = [(x, H - 1 if (x // TOOTH) % 2 == 0 else H - 1 - TOOTH) for x in range(W, -1, -TOOTH)]
    d.polygon(top + bot, fill=255)
    return m


def crimp(tint):
    """One sealed end: the tint with vertical pressed ribs."""
    c = Image.new('RGB', (W, CRIMP), shade(tint, 1.05)); d = ImageDraw.Draw(c)
    for x in range(0, W, 8):
        d.rectangle([x, 0, x + 2, CRIMP], fill=shade(tint, 0.72)); d.rectangle([x + 3, 0, x + 3, CRIMP], fill=shade(tint, 1.35))
    d.rectangle([0, CRIMP - 4, W, CRIMP], fill=shade(tint, 0.55))
    return c


def light():
    """Shared light: darker side folds, one soft highlight from the upper left. Returns (shadow mask, glint mask)."""
    sh = Image.new('L', (W, H), 0); d = ImageDraw.Draw(sh)
    for i in range(22):
        a = round(110 * (1 - i / 22))
        d.line([(i, 0), (i, H)], fill=a); d.line([(W - 1 - i, 0), (W - 1 - i, H)], fill=round(a * 1.25) if a < 200 else a)
    gl = Image.new('L', (W, H), 0); d = ImageDraw.Draw(gl)
    d.polygon([(34, 0), (74, 0), (12, H * 0.62), (12, H * 0.34)], fill=62)
    d.polygon([(86, 0), (98, 0), (16, H * 0.84), (16, H * 0.74)], fill=40)
    return sh, gl.filter(ImageFilter.GaussianBlur(3))


def finish(base, mask):
    """Light, edge line and silhouette over a flat wrapper."""
    sh, gl = light()
    out = Image.composite(Image.new('RGB', (W, H), (10, 8, 6)), base, sh)
    out = Image.composite(Image.new('RGB', (W, H), (255, 250, 235)), out, gl)
    edge = ImageChops.subtract(mask, mask.filter(ImageFilter.MinFilter(5)))
    out = Image.composite(Image.new('RGB', (W, H), (38, 26, 18)), out, edge)
    out = out.convert('RGBA'); out.putalpha(mask)
    return out


def body(face, tint):
    base = Image.new('RGB', (W, H), tint)
    base.paste(crimp(tint), (0, 0)); base.paste(crimp(tint).transpose(Image.Transpose.FLIP_TOP_BOTTOM), (0, H - CRIMP))
    bw, bh = W, H - 2 * CRIMP
    f = max(bw / face.width, bh / face.height)
    im = face.resize((round(face.width * f), round(face.height * f)), Image.Resampling.NEAREST)
    x, y = (im.width - bw) // 2, (im.height - bh) // 2
    base.paste(im.crop((x, y, x + bw, y + bh)), (0, CRIMP))
    d = ImageDraw.Draw(base)
    for yy in (CRIMP, H - CRIMP - 4):
        d.rectangle([0, yy, W, yy + 3], fill=shade(tint, 1.5))
    return base


def save(im, rel):
    path = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(path), exist_ok=True)
    im.quantize(colors=128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(path, optimize=True)


def lift(face, cx, cy, rx, ry, by):
    """A soft light on the subject, for a face whose animal melts into its background at 40 px (the Road-folk raccoon)."""
    m = Image.new('L', face.size, 0); w, h = face.size
    ImageDraw.Draw(m).ellipse([(cx - rx) * w, (cy - ry) * h, (cx + rx) * w, (cy + ry) * h], fill=255)
    return Image.composite(ImageEnhance.Contrast(ImageEnhance.Brightness(face).enhance(by)).enhance(1.1), face, m.filter(ImageFilter.GaussianBlur(26)))


def acorn(d, x, y, c):
    d.ellipse([x - 6, y - 4, x + 6, y + 11], fill=c); d.pieslice([x - 9, y - 9, x + 9, y + 7], 180, 360, fill=c); d.rectangle([x - 1, y - 13, x + 1, y - 8], fill=c)


def ends(im, tint):
    im.paste(crimp(tint), (0, 0)); im.paste(crimp(tint).transpose(Image.Transpose.FLIP_TOP_BOTTOM), (0, H - CRIMP)); return im


def pattern(tint, f, g):
    """Wrapping paper: the tint with rows of pressed acorns."""
    im = Image.new('RGB', (W, H), shade(tint, f)); d = ImageDraw.Draw(im)
    for r, y in enumerate(range(CRIMP + 18, H - CRIMP, 34)):
        for x in range(16 + (r % 2) * 19, W, 38):
            acorn(d, x, y, shade(tint, g))
    return im


def plain(tint):
    return pattern(tint, 1.12, 1.24)


def back(tint, mask):
    im = pattern(tint, .82, .71); d = ImageDraw.Draw(im); c = W // 2
    d.rectangle([c - 15, CRIMP, c + 15, H - CRIMP], fill=shade(tint, .95))  # the folded seam, its free edge in shadow
    d.line([(c - 15, CRIMP), (c - 15, H - CRIMP)], fill=shade(tint, 1.3), width=2); d.line([(c + 16, CRIMP), (c + 16, H - CRIMP)], fill=shade(tint, .5), width=4)
    return finish(ends(im, tint), mask)


def foil(mask):
    """The inside, seen through the tear: silver, folded, dark towards the cards."""
    im = Image.new('RGB', (W, H), (182, 188, 197)); d = ImageDraw.Draw(im)
    for i, x in enumerate(range(-H // 2, W, 26)):
        d.line([(x, 0), (x + H // 3, H)], fill=(226, 231, 238) if i % 2 else (150, 157, 168), width=9)
    im = im.filter(ImageFilter.GaussianBlur(2))
    dark = Image.new('L', (W, H), 0); dd = ImageDraw.Draw(dark)
    for y in range(H):
        dd.line([(0, y), (W, y)], fill=min(200, max(0, (y - 14) * 4)))
    return finish(Image.composite(Image.new('RGB', (W, H), (46, 48, 60)), im, dark), mask)


def webp(im, name, q=80, w=None):
    path = os.path.join(ROOT, 'art/packs/web', name + '.webp'); os.makedirs(os.path.dirname(path), exist_ok=True)
    if w: im = im.resize((w, round(w * H / W)), Image.Resampling.LANCZOS)
    im.save(path, 'WEBP', quality=q, method=6, alpha_quality=90)
    return os.path.getsize(path)


def tear_mask():
    pts = [(x, TEAR + (x * 37 % 13) - 6) for x in range(0, W + 1, 13)]
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(0, 0), (W, 0)] + pts[::-1], fill=255); return m


def sheet(path, packs, inside, mask):
    """Every part of every pack: front, back, strip, open front over the foil, glint."""
    tm, cell = tear_mask(), 132; ch = round(cell * H / W)
    out = Image.new('RGB', (len(packs) * (cell + 8) + 8, 4 * (ch + 10)), (58, 46, 70))
    gm = Image.new('L', (W, H), 0); ImageDraw.Draw(gm).polygon([(90, 0), (150, 0), (70, H), (10, H)], fill=150); gm = ImageChops.multiply(gm.filter(ImageFilter.GaussianBlur(12)), mask)
    for i, (front, bk) in enumerate(packs):
        cut = front.copy(); cut.putalpha(ImageChops.multiply(mask, tm)); rest = front.copy(); rest.putalpha(ImageChops.multiply(mask, ImageChops.invert(tm)))
        opened = inside.copy(); opened.alpha_composite(rest); shone = Image.composite(Image.new('RGBA', (W, H), (255, 255, 255, 255)), front, gm)
        for r, im in enumerate((front, bk, opened, shone)):
            t = im.resize((cell, ch), Image.Resampling.LANCZOS); out.paste(t, (8 + i * (cell + 8), 6 + r * (ch + 10)), t)
        t = cut.resize((cell, ch), Image.Resampling.LANCZOS).rotate(8, resample=Image.Resampling.BICUBIC); out.paste(t, (18 + i * (cell + 8), 2 * (ch + 10) - 12), t)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True); out.save(path, quality=88, method=6)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--src'); ap.add_argument('--sheet'); a = ap.parse_args()
    mask, shelf, shown = silhouette(), 0, []
    for ident, tint in TINT.items():
        t = rgb(tint)
        if ident == 'plain':
            save(finish(ends(plain(t), t), mask), 'art/packs/plain.png')
        elif a.src:
            face = Image.open(os.path.join(a.src, 'pack-%s.png' % ident)).convert('RGB')
            if ident == 'rimefire':  # the site returned a 2-3 px grey rim on two edges
                face = face.crop((3, 3, face.width - 3, face.height - 3))
            if ident == 'road':
                face = lift(face, .5, .74, .42, .2, 1.55)
            save(finish(body(face, t), mask), 'art/packs/%s.png' % ident)
        front, bk = Image.open(os.path.join(ROOT, 'art/packs/%s.png' % ident)).convert('RGBA'), back(t, mask)
        shown.append((front, bk)); full, small = webp(front, ident), 0 if ident in REWARD else webp(front, ident + '-s', 70, SHELF)
        shelf += small; print('%-12s %5.1f KB  shelf %4.1f KB' % (ident, full / 1024, small / 1024))
    inside = foil(mask); print('foil %.1f KB, back %.1f KB; every shelf picture together %.0f KB' % (webp(inside, 'foil', 60) / 1024, webp(back((255, 255, 255), mask), 'back', 70) / 1024, shelf / 1024))
    if a.sheet: sheet(a.sheet, shown, inside, mask)


if __name__ == '__main__':
    main()
