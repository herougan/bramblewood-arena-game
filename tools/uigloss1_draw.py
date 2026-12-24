#!/usr/bin/env python3
"""2026-12-24 (package UIGLOSS1): draw the numbered callouts on tools/uigloss1_shots.py's pictures: one sheet per screen (desktop, phone,
the names) as <out>/NN-<screen>.png, plus contact-sheet.png and the two principle sheets (tools/uigloss1_principles.py).
    python3 tools/uigloss1_draw.py [screen ...]"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.append(HERE)
from uigloss1_parts import SCREENS

OUT = os.environ.get('UIGLOSS_OUT', '/home/claude/out/uigloss1')
BG, INK, MUTED, PIN, WHITE = (250, 244, 228), (44, 30, 20), (112, 92, 74), (196, 20, 112), (255, 255, 255)
W, PW, GAP = 1400, 780, 24  # sheet width, phone shot width (2x of 390), margin

def font(size, bold=False):
    for p in (f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf",):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)

def pins(img, boxes, scale, r):
    """outline each found box and put its number at a corner that no earlier number covers"""
    d = ImageDraw.Draw(img); f = font(int(r * 1.15), True); used = []
    found = [(i, [v * scale for v in b]) for i, b in enumerate(boxes) if b]
    for i, (x, y, w, h) in found:
        d.rectangle([x, y, x + w - 1, y + h - 1], outline=WHITE, width=4); d.rectangle([x + 1, y + 1, x + w - 2, y + h - 2], outline=PIN, width=2)
    for i, (x, y, w, h) in found:
        spots = [(x, y), (x + w, y), (x, y + h), (x + w, y + h), (x + w / 2, y), (x + w / 2, y + h), (x, y + h / 2), (x + w, y + h / 2), (x + w / 2, y + h / 2)]
        spots = [(min(max(a, r + 2), img.width - r - 2), min(max(b, r + 2), img.height - r - 2)) for a, b in spots]
        clear = lambda p: min([((p[0] - a) ** 2 + (p[1] - b) ** 2) ** .5 for a, b in used] or [1e9])
        p = next((s for s in spots if clear(s) >= 2 * r + 2), max(spots, key=clear)); used.append(p)
        d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=PIN, outline=WHITE, width=3)
        d.text(p, str(i + 1), font=f, fill=WHITE, anchor='mm')

def shot(key, w, width):
    base = os.path.join(OUT, 'raw', f'{key}-{w}'); meta = json.load(open(base + '.json'))
    im = Image.open(base + '.png').convert('RGB'); im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return im, meta['boxes'], width / meta['w']

def wrap(d, text, f, width):
    line, out = '', []
    for word in text.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=f) <= width: line = t
        else: out.append(line); line = word
    return [x for x in out + [line] if x]

def cropped(s):
    """the card face: the picture cut to its parts, beside the names"""
    base = os.path.join(OUT, 'raw', f"{s['key']}-1366"); meta = json.load(open(base + '.json')); k = meta['dpr']
    bx = [b for b in meta['boxes'] if b]
    x0, y0 = min(b[0] for b in bx) - 30, min(b[1] for b in bx) - 30; x1, y1 = max(b[0] + b[2] for b in bx) + 30, max(b[1] + b[3] for b in bx) + 45
    im = Image.open(base + '.png').convert('RGB').crop((int(x0 * k), int(y0 * k), int(x1 * k), int(y1 * k)))
    im = im.resize((PW, round(im.height * PW / im.width)), Image.LANCZOS)
    scale = PW / (x1 - x0)
    return im, [b and [b[0] - x0, b[1] - y0, b[2], b[3]] for b in meta['boxes']], scale

def sheet(n, s):
    if s.get('crop'):
        phone, pb, ps = cropped(s); desk, db, ds = None, pb, ps
    else:
        desk, db, ds = shot(s['key'], 1366, W - 2 * GAP); phone, pb, ps = shot(s['key'], 390, PW)
        pins(desk, db, ds, 20)
    pb = [None if p[0] in s.get('phone_hidden', []) else b for p, b in zip(s['parts'], pb)]
    pins(phone, pb, ps, 27)
    nf, af = font(31, True), font(25); lw = W - PW - 3 * GAP
    probe = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    rows = []
    for i, p in enumerate(s['parts']):
        where = '' if db[i] and pb[i] else ('  (PC only)' if db[i] else '  (phone only)' if pb[i] else None)
        if where is None: continue  # not on either picture: left out of the names
        sub = (f'also: {p[1]}' if p[1] else '') + (where if p[0] not in s.get('phone_hidden', []) else '  (hidden on a phone today: a bug)')
        rows.append((i + 1, wrap(probe, p[0], nf, lw - 72), wrap(probe, sub.strip(), af, lw - 72) if sub.strip() else []))
    lh = sum(38 * len(a) + 30 * len(b) + 16 for _, a, b in rows)
    top, sub_top = 112, 112 + desk.height + 56 if desk else 120
    H = sub_top + max(phone.height, lh) + GAP
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    d.text((GAP, 24), f"{s['code']}  {s['title']}", font=font(44, True), fill=INK)
    d.text((GAP, 78), f"Say the code and number, e.g. {s['code']}-{rows[0][0]}. " + (('PC 1366x860 above, phone 390x844 below.' if not s.get('h') else 'PC above, phone below (window a bit taller, to show the whole card).') if desk else 'The same face is used in every list and hand.'), font=font(24), fill=MUTED)
    if desk: im.paste(desk, (GAP, top)); d.text((GAP, sub_top - 40), 'Phone', font=font(28, True), fill=INK)
    im.paste(phone, (GAP, sub_top)); x, y = PW + 2 * GAP, sub_top
    for num, a, b in rows:
        d.ellipse([x, y, x + 52, y + 52], fill=PIN); d.text((x + 26, y + 26), str(num), font=font(28, True), fill=WHITE, anchor='mm')
        yy = y + 6
        for t in a: d.text((x + 68, yy), t, font=nf, fill=INK); yy += 38
        for t in b: d.text((x + 68, yy), t, font=af, fill=MUTED); yy += 30
        y += 38 * len(a) + 30 * len(b) + 16
    path = os.path.join(OUT, f"{n:02d}-{s['key']}.png"); im.save(path)
    miss = [s['parts'][i][0] for i in range(len(s['parts'])) if not db[i] and not pb[i]]
    print(path, im.size, ('NOT FOUND: ' + ', '.join(miss)) if miss else '')
    return path

DOC = os.path.join(HERE, '..', 'docs', 'design', 'ui-glossary-2026-12-24.md')

def rules(n, letter, title, fname):
    """one sheet for the doc's D or P table, so the doc stays the one source"""
    rows = [[c.strip().replace('`', '') for c in l.strip('|\n').split('|')] for l in open(DOC) if l.startswith(f'| {letter}') and l[len(letter) + 2].isdigit()]
    probe = ImageDraw.Draw(Image.new('RGB', (1, 1))); tf, bf = font(31, True), font(26); tw = W - 3 * GAP - 96
    laid = [(r[0], wrap(probe, r[1], tf, tw), wrap(probe, r[2], bf, tw), wrap(probe, ('e.g. ' if letter == 'D' else '') + r[3], bf, tw)) for r in rows]
    H = 120 + sum(38 * len(a) + 32 * (len(b) + len(c)) + 28 for _, a, b, c in laid) + GAP
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im); d.text((GAP, 30), title, font=font(44, True), fill=INK); y = 110
    for num, a, b, c in laid:
        d.rounded_rectangle([GAP, y, GAP + 88, y + 52], 26, fill=PIN); d.text((GAP + 44, y + 26), num, font=font(28, True), fill=WHITE, anchor='mm')
        yy = y + 6
        for lines, f, fill, step in ((a, tf, INK, 38), (b, bf, INK, 32), (c, bf, MUTED, 32)):
            for t in lines: d.text((GAP + 108, yy), t, font=f, fill=fill); yy += step
        y = yy + 22
    im.save(os.path.join(OUT, f'{n}-{fname}.png')); print(f'{n}-{fname}.png', im.size, len(rows), 'rows')

def contact(paths):
    cols, tw = 5, 420
    thumbs = [Image.open(p) for p in paths]; thumbs = [t.resize((tw, round(t.height * tw / t.width)), Image.LANCZOS) for t in thumbs]
    rows = [thumbs[i:i + cols] for i in range(0, len(thumbs), cols)]
    im = Image.new('RGB', (cols * (tw + 16) + 16, 16 + sum(max(t.height for t in r) + 16 for r in rows)), (90, 70, 56)); y = 16
    for r in rows:
        for i, t in enumerate(r): im.paste(t, (16 + i * (tw + 16), y))
        y += max(t.height for t in r) + 16
    im.save(os.path.join(OUT, 'contact-sheet.png')); print('contact-sheet.png', im.size)

if __name__ == '__main__':
    paths = [sheet(n, s) for n, s in enumerate(SCREENS, 1) if not sys.argv[1:] or s['key'] in sys.argv[1:]]
    if not sys.argv[1:]:
        contact(paths); rules(17, 'D', 'D  Design practices', 'practices'); rules(18, 'P', 'P  UI principles', 'principles')
