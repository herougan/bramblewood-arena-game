#!/usr/bin/env python3
"""STORY1-CUT (2026-12-17, BIGITEMS1 plan section 1.8): cut a speaker's card art out of its background.

python3 tools/art/cutout.py [--sheet docs/art/story1cut-sheet.webp] [ids...]
  ids: a DIALOGUE_SPEAKERS key (shieldback, hedgehog ...) or a card id (thistle-baron). No ids: every speaker + thistle-baron.

Runs two rembg models (u2net, isnet-general-use; MIT / Apache, weights from rembg's GitHub releases, nothing bought),
snaps the mask to the 128 px grid, scores each pass and keeps the better one that passes:
  subject 12-75% of the frame, one main body >= 90% of the mask, height >= 55% of the frame.
Writes art/portraits/<id>.png + <id>-dim.png (1 px outline baked in, palette PNG), art/portraits/index.json, and a contact
sheet (cut on magenta and on dark, with the score) for the eye check: qa.py cannot judge a silhouette.
A pass that fails every model is 'framed' (no file; the stage shows the card in a framed window). The eye check can
demote a 'cut' to 'framed' by listing it in art/portraits/reject.json ({"id": "reason"}); the tool honours that.
"""
import argparse, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'art', 'portraits')
MODELS = ['u2net', 'isnet-general-use']
G = 128                      # the pixel grid
OUTLINE = (30, 24, 20)       # warm near-black, as the card outlines
LIM = dict(area=(0.12, 0.75), body=0.90, height=0.55)

def speakers():
    src = open(os.path.join(ROOT, 'arena_app.js'), encoding='utf8').read()
    blk = src[src.index('const DIALOGUE_SPEAKERS = {'):]
    blk = blk[:blk.index('\n};')]
    out = {}
    for m in re.finditer(r"^  (\w+):\s*\{(.*?)(?=^  \w+:\s*\{|\Z)", blk, re.S | re.M):
        k, body = m.group(1), m.group(2)
        c = re.search(r"card:'([^']+)'", body); a = re.search(r"art:'([^']+)'", body)
        n = re.search(r"name:'([^']+)'", body)
        out[k] = dict(name=n.group(1) if n else k, src=('art/cards/%s.png' % c.group(1)) if c else (a.group(1) if a else None))
    out['thistle-baron'] = dict(name='The Thistle Baron', src='art/cards/thistle-baron.png')
    return out

def load128(path):
    im = Image.open(os.path.join(ROOT, path)).convert('RGBA')
    if im.size != (G, G): im = im.resize((G, G), Image.NEAREST)
    return im

def mask_of(im, session):
    from rembg import remove
    big = im.convert('RGB').resize((G * 4, G * 4), Image.NEAREST)
    m = remove(big, session=session, only_mask=True)
    m = np.asarray(m.convert('L').resize((G, G), Image.BOX)) >= 128
    m = ndi.binary_fill_holes(m)
    lab, n = ndi.label(m)
    if n:
        sizes = ndi.sum(m, lab, range(1, n + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s >= 0.005 * G * G]      # drop specks under 0.5% of the frame
        m = np.isin(lab, keep)
    return m

def score(m):
    tot = int(m.sum())
    if not tot: return dict(ok=False, area=0, body=0, height=0, why='empty')
    lab, n = ndi.label(m)
    big = max(ndi.sum(m, lab, range(1, n + 1)))
    ys = np.where(m.any(1))[0]
    s = dict(area=round(tot / G / G, 3), body=round(float(big) / tot, 3), height=round((ys.max() - ys.min() + 1) / G, 3))
    why = []
    if not LIM['area'][0] <= s['area'] <= LIM['area'][1]: why.append('area')
    if s['body'] < LIM['body']: why.append('body')
    if s['height'] < LIM['height']: why.append('height')
    s['ok'] = not why; s['why'] = ','.join(why)
    return s

def outlined(rgb, m, dim=False):
    """RGBA 128 px: the subject on its mask, a 1 px outline around it (4-neighbour grow)."""
    ring = ndi.binary_dilation(m, structure=ndi.generate_binary_structure(2, 1)) & ~m
    a = np.asarray(rgb.convert('RGB')).astype(float)
    if dim: a = a * np.array([0.42, 0.45, 0.55])        # the dimmed listener: darker, a little cool
    col = np.array(OUTLINE, float) * (0.5 if dim else 1)
    px = np.zeros((G, G, 4), np.uint8)
    px[m, :3] = a[m].astype(np.uint8); px[m, 3] = 255
    px[ring, :3] = col.astype(np.uint8); px[ring, 3] = 255
    return Image.fromarray(px, 'RGBA')

def save_pal(im, path, colours=96):
    """Palette PNG with 1-bit transparency (small: a portrait is a few kB)."""
    a = np.asarray(im)[..., 3] > 0
    q = Image.fromarray(np.asarray(im)[..., :3]).quantize(colours, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = q.getpalette()[:colours * 3]
    idx = np.asarray(q).astype(np.uint8) + 1
    idx[~a] = 0
    out = Image.fromarray(idx, 'P')
    out.putpalette([0, 0, 0] + pal)
    out.save(path, transparency=0, optimize=True)

def sheet(rows, path):
    cell, pad = G * 2, 6
    cols = 4
    nrow = (len(rows) + cols - 1) // cols
    W, H = cols * (cell * 2 + pad * 3), nrow * (cell + 22 + pad)
    sh = Image.new('RGB', (W, H), (24, 22, 20)); d = ImageDraw.Draw(sh)
    for i, r in enumerate(rows):
        x, y = (i % cols) * (cell * 2 + pad * 3), (i // cols) * (cell + 22 + pad)
        d.text((x + 3, y + 3), '%s  %s  %s' % (r['id'], r['status'], r.get('model', '')), fill=(240, 230, 200))
        d.text((x + 3, y + 12), 'area %s body %s h %s %s' % (r['score']['area'], r['score']['body'], r['score']['height'], r['score']['why']), fill=(180, 170, 150))
        d.rectangle([x, y + 22, x + cell - 1, y + 22 + cell - 1], fill=(255, 0, 255))     # magenta shows any leftover background
        d.rectangle([x + cell + pad, y + 22, x + cell * 2 + pad - 1, y + 22 + cell - 1], fill=(40, 60, 40))
        if r.get('cut') is not None:
            c = r['cut'].resize((cell, cell), Image.NEAREST)
            sh.paste(c, (x, y + 22), c); sh.paste(c, (x + cell + pad, y + 22), c)
        else:
            src = r['src'].resize((cell, cell), Image.NEAREST); sh.paste(src, (x, y + 22))
            d.text((x + 4, y + 26), 'FRAMED', fill=(255, 255, 255))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sh.save(path, quality=80) if path.endswith('.webp') else sh.save(path)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('ids', nargs='*'); ap.add_argument('--sheet', default=os.path.join(ROOT, 'docs/art/story1cut-sheet.webp'))
    a = ap.parse_args()
    sp = speakers(); ids = a.ids or list(sp)
    from rembg import new_session
    sessions = {m: new_session(m) for m in MODELS}
    os.makedirs(OUT, exist_ok=True)
    ipath = os.path.join(OUT, 'index.json'); rpath = os.path.join(OUT, 'reject.json')
    index = json.load(open(ipath)) if os.path.exists(ipath) else {}
    reject = json.load(open(rpath)) if os.path.exists(rpath) else {}
    rows = []
    for k in ids:
        info = sp.get(k) or dict(name=k, src='art/cards/%s.png' % k)
        if not info['src'] or not os.path.exists(os.path.join(ROOT, info['src'])):
            print(k, 'no source art'); continue
        im = load128(info['src'])
        passes = []
        for mn in MODELS:
            m = mask_of(im, sessions[mn]); s = score(m); passes.append((mn, m, s))
            print('  %-14s %-18s %s' % (k, mn, s))
        good = [p for p in passes if p[2]['ok']]
        best = max(good or passes, key=lambda p: (p[2]['ok'], p[2]['body'], -abs(p[2]['area'] - 0.4)))
        mn, m, s = best
        status = 'cut' if s['ok'] else 'framed'
        if status == 'cut' and k in reject: status, s['why'] = 'framed', 'eye: ' + reject[k]
        row = dict(id=k, status=status, model=mn, score=s, src=im)
        ent = dict(name=info['name'], source=info['src'], status=status, model=mn, area=s['area'], body=s['body'], height=s['height'])
        for f in ('', '-dim'):
            p = os.path.join(OUT, k + f + '.png')
            if os.path.exists(p) and status != 'cut': os.remove(p)
        if status == 'cut':
            full = outlined(im, m); save_pal(full, os.path.join(OUT, k + '.png'))
            save_pal(outlined(im, m, dim=True), os.path.join(OUT, k + '-dim.png'))
            row['cut'] = Image.open(os.path.join(OUT, k + '.png')).convert('RGBA')
            ent['file'] = 'art/portraits/%s.png' % k; ent['dim'] = 'art/portraits/%s-dim.png' % k
        else:
            ent['why'] = s['why']
        index[k] = ent; rows.append(row)
        print('%-14s %s (%s)' % (k, status, mn))
    json.dump(dict(sorted(index.items())), open(ipath, 'w'), indent=1)
    if rows: sheet(rows, a.sheet)
    print('cut %d / framed %d; sheet %s' % (sum(r['status'] == 'cut' for r in rows), sum(r['status'] != 'cut' for r in rows), a.sheet))

if __name__ == '__main__': main()
