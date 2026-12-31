#!/usr/bin/env python3
"""VFXRUN1: frames of rec.js laid side by side, each with its game time; events under the first frame at or after them.
  python3 docs/design/vfxrun1/strips.py OUT.webp [--cols 8] [--w 200] [--crop x,y,w,h] [--from ms] [--to ms] [--every n] RUN [RUN2 ...]   (several runs: one row block each, e.g. before and after)"""
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFont
a = sys.argv[1:]; opt = {'cols': '8', 'w': '200', 'crop': '', 'from': '0', 'to': '999999', 'every': '1', 'names': ''}; pos = []
while a:
    x = a.pop(0)
    if x.startswith('--'): opt[x[2:]] = a.pop(0)
    else: pos.append(x)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f = ImageFont.truetype(F, 11) if os.path.exists(F) else ImageFont.load_default(); g = ImageFont.truetype(F, 14) if os.path.exists(F) else f
cols, w, blocks = int(opt['cols']), int(opt['w']), []; names = opt['names'].split(',') if opt['names'] else [os.path.basename(r) for r in pos[1:]]
for run, name in zip(pos[1:], names):
    fr = [(int(os.path.basename(p)[:-4]), p) for p in sorted(glob.glob(run + '/*.jpg'))]; fr = [x for x in fr if int(opt['from']) <= x[0] <= int(opt['to'])][::int(opt['every'])]
    E = json.load(open(run + '/events.json')); ev, W = E['events'], E['W']; cells = []
    for i, (t, p) in enumerate(fr):
        im = Image.open(p).convert('RGB')
        if opt['crop']: k = im.width / W; x, y, cw, ch = [round(int(v) * k) for v in opt['crop'].split(',')]; im = im.crop((x, y, x + cw, y + ch)) # the crop is in page pixels, whatever the shot's own scale
        lo = fr[i - 1][0] if i else -1; tag = ' '.join(e['type'] + (str(e['dmg']) if e.get('dmg') else '') for e in ev if lo < e['t'] <= t and e['type'] not in ('roundStart',))[:34]
        cells.append((f'{t}', tag, im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)))
    if not cells: continue
    h = cells[0][2].height + 28; rows = -(-len(cells) // cols); B = Image.new('RGB', (cols * (w + 4), rows * h + 22), (24, 24, 28)); d = ImageDraw.Draw(B); d.text((4, 3), name, fill=(255, 255, 255), font=g)
    for i, (t, tag, im) in enumerate(cells): x, y = (i % cols) * (w + 4), 22 + (i // cols) * h; d.text((x + 2, y), t + ' ms', fill=(240, 220, 130), font=f); d.text((x + 2, y + 12), tag, fill=(150, 220, 255), font=f); B.paste(im, (x, y + 26))
    blocks.append(B)
S = Image.new('RGB', (max(b.width for b in blocks), sum(b.height + 6 for b in blocks)), (24, 24, 28)); y = 0
for b in blocks: S.paste(b, (0, y)); y += b.height + 6
S.save(pos[0], **({'quality': 84, 'method': 6} if pos[0].endswith('.webp') else {})); print(pos[0], S.size, os.path.getsize(pos[0]) // 1024, 'KB')
