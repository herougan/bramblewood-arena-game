#!/usr/bin/env python3
"""ART33 (2026-12-30, owner item 25 "Card pack art, better card pack 2D models"): wrap each PixelLab face picture in one
shared pack shape, so every pack has the same silhouette, crimps and light and differs only in its picture and tint.
    python3 tools/art/art33_packs.py --src /home/claude/art33/raw
Writes art/packs/<id>.png (256x400, transparent outside the pack) and, for the sample pack, art/packs/parts/<id>-*.png.
Not wired into the game yet: docs/art/art33-2026-12-30.md says what the code package needs.
"""
import argparse, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
W, H, CRIMP, TOOTH = 256, 400, 34, 8
TINT = {'bronze': '#5f8f3e', 'silver': '#2f6f73', 'mystery': '#6b3fa0', 'gold': '#b8862b', 'rimefire': '#4a6f9c',
        'gloomroot': '#2f5a48', 'world1': '#2f6fa0', 'hamper': '#9a6a2e', 'otter': '#8a2f2f', 'hummingbird': '#1f7a55',
        'road': '#8a5a2b', 'beast': '#4a3a2a', 'hive': '#c08a1e', 'deep': '#1f5f86', 'folk': '#7a5230'}
SAMPLE = 'bronze'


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


def parts(ident, face, tint, mask):
    """The sample set of separate pictures for an opening animation."""
    front = finish(body(face, tint), mask)
    save(front, 'art/packs/parts/%s-front.png' % ident)
    back = Image.new('RGB', (W, H), shade(tint, 0.9))
    back.paste(crimp(tint), (0, 0)); back.paste(crimp(tint).transpose(Image.Transpose.FLIP_TOP_BOTTOM), (0, H - CRIMP))
    d = ImageDraw.Draw(back)
    d.rectangle([W // 2 - 14, CRIMP, W // 2 + 14, H - CRIMP], fill=shade(tint, 1.12))  # the folded back seam
    d.line([(W // 2 + 14, CRIMP), (W // 2 + 14, H - CRIMP)], fill=shade(tint, 0.6), width=3)
    save(finish(back, mask), 'art/packs/parts/%s-back.png' % ident)
    # torn strip: the top crimp with a ragged lower edge; the front without it is front minus this mask
    rag = [(x, CRIMP + 10 + (x * 37 % 11) - 5) for x in range(0, W + 1, 12)]
    tm = Image.new('L', (W, H), 0); ImageDraw.Draw(tm).polygon([(0, 0), (W, 0)] + rag[::-1], fill=255)
    strip = front.copy(); strip.putalpha(ImageChops.multiply(mask, tm))
    save(strip.crop((0, 0, W, CRIMP + 18)), 'art/packs/parts/%s-strip.png' % ident)
    opened = front.copy(); opened.putalpha(ImageChops.multiply(mask, ImageChops.invert(tm)))
    save(opened, 'art/packs/parts/%s-front-open.png' % ident)
    # inside: the silver foil seen through the tear
    foil = Image.new('RGB', (W, H), (176, 182, 190)); d = ImageDraw.Draw(foil)
    for x in range(-H, W, 22):
        d.line([(x, 0), (x + H // 2, H)], fill=(205, 210, 218), width=7)
    foil = Image.composite(Image.new('RGB', (W, H), (60, 62, 72)), foil, Image.linear_gradient('L').resize((W, H)).point(lambda v: 150 - v * 150 // 255))
    foil = foil.convert('RGBA'); foil.putalpha(mask)
    save(foil, 'art/packs/parts/%s-inside.png' % ident)
    gm = Image.new('L', (W, H), 0); ImageDraw.Draw(gm).polygon([(90, 0), (150, 0), (40, H), (-20, H)], fill=255)
    ImageChops.multiply(gm.filter(ImageFilter.GaussianBlur(10)), mask).save(os.path.join(ROOT, 'art/packs/parts/%s-glint-mask.png' % ident), optimize=True)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); a = ap.parse_args()
    mask = silhouette()
    for ident, tint in TINT.items():
        face = Image.open(os.path.join(a.src, 'pack-%s.png' % ident)).convert('RGB')
        if ident == 'rimefire':  # the site returned a 2-3 px grey rim on two edges
            face = face.crop((3, 3, face.width - 3, face.height - 3))
        save(finish(body(face, rgb(tint)), mask), 'art/packs/%s.png' % ident)
        if ident == SAMPLE:
            parts(ident, face, rgb(tint), mask)
        print(ident)


if __name__ == '__main__':
    main()
