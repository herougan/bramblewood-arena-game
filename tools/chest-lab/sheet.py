#!/usr/bin/env python3
"""The chest lab's contact sheet (2026-12-24, package CHESTVID1): each rendered clip's key frames, taken from its mp4 (so the sheet shows what was
encoded), one row a clip under its label, as one WebP.

    python3 tools/chest-lab/sheet.py [OUT]        # OUT defaults to /home/claude/out/chestvid1; reads OUT/clips.json (render.js writes it)
"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out/chestvid1'
FFMPEG = '/usr/local/bin/ffmpeg' if os.path.exists('/usr/local/bin/ffmpeg') else 'ffmpeg'
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TW, TH, GAP, LABEL = 320, 180, 6, 30

def main():
    clips = json.load(open(os.path.join(OUT, 'clips.json')))
    order = sorted(clips.values(), key=lambda c: (isinstance(c['n'], str), str(c['n']).zfill(3)))
    cols = max(len(c['key']) for c in order)
    sheet = Image.new('RGB', (cols * (TW + GAP) + GAP, len(order) * (TH + LABEL + GAP) + GAP), '#0b0806')
    d = ImageDraw.Draw(sheet)
    try:
        from fontTools.ttLib import TTFont  # the game's Nunito as TTF for Pillow
        tt = os.path.join(tempfile.gettempdir(), 'chestlab-nunito.ttf')
        if not os.path.exists(tt):
            f = TTFont(os.path.join(ROOT, 'fonts', 'nunito-latin-800-normal.woff2')); f.flavor = None; f.save(tt)
        font = ImageFont.truetype(tt, 18)
    except Exception:
        font = ImageFont.load_default()
    with tempfile.TemporaryDirectory() as tmp:
        for r, c in enumerate(order):
            y = GAP + r * (TH + LABEL + GAP)
            d.text((GAP + 4, y + 4), f"{str(c['n']).zfill(2)} · {c['chest']} · {c['roll']} · {c['win']}  ({c['dur']} s, {c['mb']} MB)", fill='#f5ecd6', font=font)
            for i, t in enumerate(c['key']):
                png = os.path.join(tmp, f'{r}-{i}.png')
                subprocess.run([FFMPEG, '-y', '-v', 'error', '-ss', f'{t:.3f}', '-i', os.path.join(OUT, c['file']), '-frames:v', '1', '-vf', f'scale={TW}:{TH}:flags=lanczos', png], check=True)
                sheet.paste(Image.open(png).convert('RGB'), (GAP + i * (TW + GAP), y + LABEL))
                d.text((GAP + i * (TW + GAP) + 6, y + LABEL + TH - 24), f'{t:.1f} s', fill='#ffd04a', font=font)
    dst = os.path.join(OUT, 'contact-sheet.webp')
    sheet.save(dst, quality=84, method=4)
    print(f'{dst}: {len(order)} clips x {cols} frames, {sheet.size[0]}x{sheet.size[1]}, {os.path.getsize(dst) / 1e6:.2f} MB')

if __name__ == '__main__':
    main()
