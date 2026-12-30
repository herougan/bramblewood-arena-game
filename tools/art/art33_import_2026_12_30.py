#!/usr/bin/env python3
"""ART33 (2026-12-30, owner item 25 "More background, battlefield etc art from pixellab"): finish and place the PixelLab Pro
pictures of this package. Prompts and picks: PROMPTS, read from art33_prompts.json beside this file
({key: {size, prompt, pick, note}}; key = <kind>-<id>[...]). Source files: <src>/<key>.png, as the site returned them.
    python3 tools/art/art33_import_2026_12_30.py --src /home/claude/art33/raw [keys]
Kinds: floor-<map> -> art/grounds/<map>.png (m1 m4 m7: art/tentative/floor-<map>.png), bg-<map> -> art/tentative/bg-<map>.png,
map-<map> -> art/tentative/map-<map>.png, card-<id> -> art/cards/<id>.png (pack-<id>: art33_packs.py). Scene pictures: 64 colours at most;
floors brighter than 165 mean luma are dimmed to 160.
"""
import argparse, io, json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
PROMPTS = json.load(open(os.path.join(HERE, 'art33_prompts.json')))
TENT_FLOOR = ('m1', 'm4', 'm7')


def cell(im, n):
    """Cell n (0-3) of a 256 px 2x2 sheet, without its 2 px gutter (edge pixels repeated back to 128)."""
    x, y = (n % 2) * 128, (n // 2) * 128
    inner = im.crop((x + 2, y + 2, x + 126, y + 126)); out = Image.new('RGB', (128, 128))
    out.paste(inner, (2, 2))
    out.paste(out.crop((2, 2, 3, 126)).resize((2, 124)), (0, 2)); out.paste(out.crop((125, 2, 126, 126)).resize((2, 124)), (126, 2))
    out.paste(out.crop((0, 2, 128, 3)).resize((128, 2)), (0, 0)); out.paste(out.crop((0, 125, 128, 126)).resize((128, 2)), (0, 126))
    return out


def place(key, src):
    kind, ident = key.split('-', 1); meta = PROMPTS[key]; raw = os.path.join(src, key + '.png')
    if kind == 'card':
        import card_art
        big = cell(Image.open(raw).convert('RGB'), int(meta['cell'])).resize((256, 256), Image.Resampling.NEAREST)
        buf = io.BytesIO(); big.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(buf, 'PNG', optimize=True)
        return card_art.set_art_file(ident, buf.getvalue(), ROOT)
    if kind == 'floor':
        rel = 'art/tentative/floor-%s.png' % ident if ident in TENT_FLOOR else 'art/grounds/%s.png' % ident
    else:
        rel = 'art/tentative/%s-%s.png' % (kind, ident)
    im = Image.open(raw).convert('RGB')
    if meta.get('crop'):  # a bare margin the site left round a diorama
        im = im.crop(tuple(meta['crop']))
    if kind == 'floor':  # 2026-12-30: a floor brighter than 165 mean luma is dimmed to 160, so white numbers and pale cards stay readable
        luma = sum(i * n for i, n in enumerate(im.convert('L').histogram())) / (im.width * im.height)
        if luma > 165:
            im = im.point(lambda v: round(v * 160 / luma))
    if len(im.getcolors(im.width * im.height)) > 64:
        im = im.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    else:
        im = im.convert('P', palette=Image.Palette.ADAPTIVE, colors=64)
    im.save(os.path.join(ROOT, rel), optimize=True)
    return rel


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); ap.add_argument('keys', nargs='*'); a = ap.parse_args()
    for key in (a.keys or [k for k, v in PROMPTS.items() if v.get('pick') and not k.startswith('pack-')]):
        print(key, '->', place(key, a.src))


if __name__ == '__main__':
    main()
