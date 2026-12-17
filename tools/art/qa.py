#!/usr/bin/env python3
"""Art QA gate (2026-12-09, package ARTSKILL1): measurable checks per art type, thresholds from each type's golden set.

Owner 12-09 08:18: "art is quite random in quality or sometimes just has artefacts that don't suit my need". Each
.claude/skills/art-<type>/SKILL.md runs this gate before the owner's contact sheet. Pass / warn / fail per check, a
score out of 100 and the reasons. Golden sets (proposed, the owner confirms) live in tools/art/qa_golden.json.

  python3 tools/art/qa.py --type card cand1.png cand2.png       # check candidates (near-duplicates fail here)
  python3 tools/art/qa.py --type card cand.png --sheet out.png   # + contact sheet: game size, 2x, 3 golden references
  python3 tools/art/qa.py --type card --all                      # every current art of the type (duplicates only warn)
  python3 tools/art/qa.py --all-types --md docs/art/qa-<date>.md --sheets docs/art/qa-sheets/
  python3 tools/art/qa.py --prompt "Pokemon-style pixel art ..." --type card   # banned words, background, no text
  python3 tools/art/qa.py --golden --type card                   # the golden set's own numbers and thresholds
Types: card portrait field battlefield ground scene boardframe cardframe backing map icon. Exit code 1 when any fails.
"""
import argparse, base64, glob, io, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage, fft

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
GOLDEN_FILE = os.path.join(ROOT, 'tools', 'art', 'qa_golden.json')

# How the game shows each type (arena_template.html / arena_app.js, 2026-12-09):
#  size: accepted sizes (others fail; warn_sizes warn). scale: the import finish's pixel scale (128 doubled = 2).
#  view: the crop the game draws, (x0, y0, x1, y1) of the picture. safe: where the subject must sit. display: smallest px it is drawn at.
#  subject: one centred subject (cards, portraits, icons). calm: the band that must stay quiet (cards stand / the trail runs there).
TYPES = {
    'card':       dict(src='cards.json', size=[(256, 256)], warn_sizes=[(128, 128)], scale=2, bg=True, subject=True,
                       view=(.10, 0, .90, 1), safe=(.16, .10, .84, .80), display=68, game=(128, 160)),
    'portrait':   dict(src=['art/npc/*.png', 'art/raids/*.png', 'characters.json'], size=[(128, 128)], warn_sizes=[(256, 256)], scale=2,
                       bg=True, subject=True, view=(0, 0, 1, 1), safe=(.12, .10, .88, .90), display=64, game=(128, 128)),
    'field':      dict(src=['art/fields/*.png'], size=[(256, 256)], warn_sizes=[(128, 128)], scale=2, bg=True, subject=False,
                       view=(.10, 0, .90, 1), display=68, game=(128, 160)),
    'battlefield': dict(src=['art/battlefields/*.png'], size=[(256, 256)], scale=2, bg=True, calm=(.10, .48, .90, .80),
                        view=(0, .30, 1, .86), game=(400, 176), board=True),
    'ground':     dict(src=['art/grounds/*.png'], size=[(256, 256)], scale=1, bg=True, calm=(.15, .15, .85, .85), game=(400, 176), board=True),
    'scene':      dict(src=['art/scenes/*.png'], size=[(128, 128)], scale=1, bg=True, calm_floor=(.25, .25, .75, .75), game=(256, 256)),
    'boardframe': dict(src=['art/boardframes/*.png'], size=[(256, 256)], scale=2, bg=True, frame=.17, game=(232, 160)),
    'cardframe':  dict(src=['art/frames/*.png'], size=[(378, 468)], scale=1, bg=False, window=(.18, .14, .82, .62), game=(189, 234)),
    'backing':    dict(src=['art/backings/*.png'], size=[(256, 360)], scale=4, bg=False, game=(128, 180)),   # rounded corners are cut out
    'map':        dict(src=['art/maps/*.png'], size=[(256, 144)], scale=1, bg=True, calm=(0, .36, 1, .64), game=(384, 216)),
    'icon':       dict(src=['art/areas/*.png'], size=[(256, 256)], scale=2, bg=True, subject=True, view=(0, 0, 1, 1),
                       safe=(.14, .14, .86, .86), display=48, game=(48, 48)),
}
POOL = {'card': 'creature', 'portrait': 'creature', 'field': 'creature'}  # near-duplicates are looked for across these

# CLAUDE.md art rules, built into every skill's prompt template and checked by --prompt
BANNED = ['no clothes', 'spiked', 'studded', 'monitor', 'sperm', 'corpse']
WEAPONS = ['weapon', 'sword', 'blade', 'dagger', 'knife', 'spear', 'lance', 'javelin', 'trident', 'axe', 'halberd', 'mace',
           'bow', 'crossbow', 'arrow', 'gun', 'rifle', 'pistol', 'cannon', 'bomb', 'katana', 'scimitar', 'sabre', 'saber', 'flail', 'whip']


# ---------- loading ----------
def load_any(ref):
    if ref.startswith('data:'):
        return Image.open(io.BytesIO(base64.b64decode(ref.split(',', 1)[1]))).convert('RGBA')
    return Image.open(ref).convert('RGBA')


def sources(t):
    """[(name, ref)] of every current art of a type. Card art comes from canonical/cards.json (the canonical source)."""
    spec = TYPES[t]['src']; out = []
    for s in ([spec] if isinstance(spec, str) else spec):
        if s in ('cards.json', 'characters.json'):
            for c in json.load(open(os.path.join(ROOT, 'canonical', s), encoding='utf-8')):
                if isinstance(c.get('art'), str) and c['art'].startswith('data:image'):
                    out.append((('castle:' if s == 'characters.json' else '') + c['id'], c['art']))
                elif s == 'cards.json' and isinstance(c.get('art'), str) and c['art'] and os.path.isfile(os.path.join(ROOT, c['art'])):
                    out.append((c['id'], os.path.join(ROOT, c['art'])))   # 2026-12-18 (SHRINK4): card art is a repo path
        else:
            out += [(os.path.relpath(f, ROOT), f) for f in sorted(glob.glob(os.path.join(ROOT, s)))]
    return out


# ---------- colour helpers ----------
def lab(rgb):
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]])
    xyz /= np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def lum(rgb):
    return rgb[..., 0] * .299 + rgb[..., 1] * .587 + rgb[..., 2] * .114


def hsv(rgb):
    c = rgb.astype(np.float64) / 255.0; mx = c.max(-1); mn = c.min(-1); d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; dd = np.maximum(d, 1e-9)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) / 6.0
    return np.where(d > 0, h, 0), s, mx


_PAL = None
def palette_lab():
    global _PAL
    if _PAL is None:
        cols = json.load(open(os.path.join(ROOT, 'tools', 'art', 'palette.json')))['colours']
        _PAL = lab(np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in cols], dtype=np.uint8))
    return _PAL


# ---------- measures ----------
def uniform_frac(a, k):
    h, w = a.shape[:2]; h -= h % k; w -= w % k
    b = a[:h, :w].reshape(h // k, k, w // k, k, -1)
    return float((b == b[:, :1, :, :1]).all(axis=(1, 3, 4)).mean())


def phash(rgb):
    im = Image.fromarray(rgb).convert('L').resize((32, 32), Image.BILINEAR)
    d = fft.dct(fft.dct(np.asarray(im, dtype=np.float64), axis=0, norm='ortho'), axis=1, norm='ortho')[:8, :8].flatten()[1:]
    return int(''.join('1' if v else '0' for v in d > np.median(d)), 2)


def saliency(rgb, n=64):
    """where the subject is: colours that are rare on the picture's border (a scene's common edge colours are background,
    a rare outline black is not) plus local detail, blurred"""
    small = np.asarray(Image.fromarray(rgb).resize((n, n), Image.BOX))
    L = lab(small); r = max(3, n // 12)
    ring = np.concatenate([L[:r].reshape(-1, 3), L[-r:].reshape(-1, 3), L[:, :r].reshape(-1, 3), L[:, -r:].reshape(-1, 3)])
    ring = ring[np.linspace(0, len(ring) - 1, 300).astype(int)]
    d2 = ((L.reshape(-1, 1, 3) - ring[None]) ** 2).sum(-1)
    dens = np.exp(-d2 / (2 * 10.0 ** 2)).mean(1).reshape(n, n)
    col = 1 - dens / max(dens.max(), 1e-9)
    gy, gx = np.gradient(L[..., 0]); det = ndimage.uniform_filter(np.hypot(gx, gy), 5)
    sal = ndimage.gaussian_filter(.65 * col + .35 * det / max(np.percentile(det, 99), 1e-6), 2)
    return sal / max(np.percentile(sal, 99), 1e-6), small


def measure(img, t, name=''):
    T = TYPES[t]; m = {}
    a = np.asarray(img); w, h = img.size; m['w'], m['h'] = w, h
    scale = 1
    for k in (2, 4):
        if w % k == 0 and h % k == 0 and uniform_frac(a, k) > 0.97: scale = k
    m['scale'] = scale
    n = a[::scale, ::scale]; rgb = n[..., :3].astype(np.int16); alpha = n[..., 3]
    opaque = alpha == 255; L = lum(rgb.astype(np.float64))
    # crispness: share of strong 2-px changes done in one step (1.0 crisp pixel art; ~0.5 a smooth resize)
    cr = []
    for ax in (0, 1):
        x = L if ax == 1 else L.T
        s1 = np.abs(np.diff(x, axis=1)); big = np.abs(x[:, 2:] - x[:, :-2]) > 40
        if big.any(): cr.append(float((np.maximum(s1[:, :-1], s1[:, 1:])[big] > 0.8 * np.abs(x[:, 2:] - x[:, :-2])[big]).mean()))
    m['crisp'] = float(np.mean(cr)) if cr else 1.0
    # colours
    flat = rgb[opaque] if opaque.any() else rgb.reshape(-1, 3)
    m['colours'] = int(len(np.unique(flat[:, 0].astype(np.int64) * 65536 + flat[:, 1] * 256 + flat[:, 2])))
    sub = flat[np.linspace(0, len(flat) - 1, min(len(flat), 3000)).astype(int)]
    m['paldist'] = float(np.sqrt(((lab(sub.astype(np.uint8))[:, None] - palette_lab()[None]) ** 2).sum(-1)).min(1).mean())
    # JPEG blockiness on the native grid: steps on the 8-px lines against steps on the 4-mod-8 lines (same parity at any scale)
    def blk(x):
        d = np.abs(np.diff(x, axis=1)).mean(0)
        return (d[7::8].mean() + .5) / (d[3::8].mean() + .5) if len(d) >= 16 else 1.0
    # a clean x2 grid or a <=256-colour palette has had no JPEG pass after it (and 8-px tile patterns would read as blocks)
    m['block'] = float((blk(L) + blk(L.T)) / 2) if scale == 1 and m['colours'] > 256 else 1.0
    # alpha: transparency, semi-transparent fringe on cut edges, light halo
    m['transp'] = float((alpha < 255).mean())
    cut = (alpha > 0) & ndimage.binary_dilation(alpha == 0) if (alpha == 0).any() else np.zeros_like(opaque)
    m['fringe'] = float(((alpha > 0) & (alpha < 255) & cut).sum() / max(cut.sum(), 1)) if cut.any() else 0.0
    if cut.any():
        inner = opaque & ~ndimage.binary_dilation(alpha < 255, iterations=3)
        m['halo'] = float(L[cut & opaque].mean() - L[inner].mean()) if inner.any() and (cut & opaque).any() else 0.0
    else:
        m['halo'] = 0.0
    # isolated stray pixels: unlike all 8 neighbours (per 1000 px)
    P = np.pad(rgb, ((1, 1), (1, 1), (0, 0)), mode='edge'); best = np.full(rgb.shape[:2], 999)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy or dx:
                q = P[1 + dy:1 + dy + rgb.shape[0], 1 + dx:1 + dx + rgb.shape[1]]
                best = np.minimum(best, np.abs(rgb - q).max(-1))
    m['stray'] = float(((best > 48) & opaque)[1:-1, 1:-1].mean() * 1000)
    # banding: small steps (2-10 levels) between flat runs, continued along the step (contour lines in a gradient)
    bands = []
    for x in (L, L.T):
        d = np.diff(x, axis=1); ad = np.abs(d)
        step = (ad >= 2) & (ad <= 10)
        flatL = np.zeros_like(step); flatR = np.zeros_like(step)
        flatL[:, 2:] = (ad[:, 1:-1] < 1) & (ad[:, :-2] < 1); flatR[:, :-2] = (ad[:, 1:-1] < 1) & (ad[:, 2:] < 1)
        s = step & flatL & flatR
        s = s & (np.roll(s, 1, 0) | np.roll(s, -1, 0))
        bands.append(s.mean())
    m['band'] = float(np.mean(bands) * 1000) if min(L.shape) >= 100 else 0.0   # at 64 px native every step is a deliberate pixel
    # text / watermark-like rows: 4+ small high-contrast marks of one height on one baseline, evenly spaced
    m['text'], m['text_where'] = text_rows(L)
    # flat margin: outer rows/columns of one flat colour on several sides (the 4-up sheet's grey gutter)
    ks = []; grey = 0
    for e in (rgb[:17], rgb[-17:][::-1], rgb[:, :17].transpose(1, 0, 2), rgb[:, -17:][:, ::-1].transpose(1, 0, 2)):
        k = 0
        while k < 16 and e[k].std(0).max() < 4.0: k += 1
        ks.append(k * scale)
        if k:   # the 4-up sheet's gutter is a neutral grey that stands out from the picture beside it; a painted rim is coloured
            c = e[:k].reshape(-1, 3).mean(0)
            grey += int(c.max() - c.min() < 18 and np.abs(e[k].mean(0) - c).max() > 25)
    m['margin'] = sorted(ks); m['margin_grey'] = grey   # flat px per side, at full size; a flat sky makes one side, a gutter 3-4
    # background: a picture behind the subject (no cut-out, no flat backdrop)
    r = max(2, rgb.shape[0] // 16)
    ring = np.concatenate([rgb[:r].reshape(-1, 3), rgb[-r:].reshape(-1, 3), rgb[:, :r].reshape(-1, 3), rgb[:, -r:].reshape(-1, 3)])
    m['ring_std'] = float(ring.std(0).mean())
    # edges for style and calm bands
    gy, gx = np.gradient(L); G = np.hypot(gx, gy); m['edens'] = float((G[opaque] > 24).mean()) if opaque.any() else 0.0
    strong = (G > 40) & opaque
    m['outline'] = float(ndimage.minimum_filter(L, 3)[strong].mean()) if strong.any() else 128.0
    H, S, V = hsv(rgb.astype(np.uint8))
    sel = opaque if opaque.any() else np.ones_like(opaque)
    m['smean'], m['sstd'], m['vmean'], m['vstd'] = float(S[sel].mean()), float(S[sel].std()), float(V[sel].mean()), float(V[sel].std())
    hh = np.histogram(H[sel], 12, (0, 1), weights=S[sel])[0]; sh = np.histogram(S[sel], 4, (0, 1))[0]; vh = np.histogram(V[sel], 4, (0, 1))[0]
    m['hist'] = list(np.concatenate([hh / max(hh.sum(), 1e-9), sh / sh.sum(), vh / vh.sum()]).round(4))
    def band_ratio(box):
        hh_, ww_ = G.shape; x0, y0, x1, y1 = int(box[0] * ww_), int(box[1] * hh_), int(box[2] * ww_), int(box[3] * hh_)
        e = G > 24; inside = e[y0:y1, x0:x1].mean(); outm = np.ones_like(e); outm[y0:y1, x0:x1] = False
        return float((inside + 0.01) / (e[outm].mean() + 0.01))
    if T.get('calm'): m['calm'] = band_ratio(T['calm'])
    if T.get('calm_floor') and 'floor' in name: m['calm'] = band_ratio(T['calm_floor'])   # a scene floor's middle stays open; its backdrop is free
    # subject: centred, inside the safe area, big enough, readable at the smallest size
    if T.get('subject'):   # where the subject sits: the centre of the top quarter of the saliency mass
        vx0, vy0, vx1, vy1 = T['view']
        S_, small = saliency(n[..., :3].astype(np.uint8)); N = S_.shape[0]
        top = np.where(S_ >= np.percentile(S_, 75), S_, 0)
        ys, xs = np.mgrid[0:N, 0:N] / (N - 1.0); tw = max(float(top.sum()), 1e-9)
        cx, cy = float((top * xs).sum() / tw), float((top * ys).sum() / tw)
        m['cx'], m['cy'] = (cx - vx0) / (vx1 - vx0), (cy - vy0) / (vy1 - vy0)   # in the shown window
    if T.get('display'):   # readability: the strong edges that survive at the smallest display size, inside the safe area
        d = T['display']; disp = np.asarray(Image.fromarray(n[..., :3].astype(np.uint8)).resize((d, d), Image.BOX)).astype(np.float64)
        gy, gx = np.gradient(lum(disp)); G2 = np.hypot(gx, gy)
        x0, y0, x1, y1 = T.get('safe', T.get('view', (0, 0, 1, 1)))
        G2 = G2[int(y0 * d):int(y1 * d), int(x0 * d):int(x1 * d)]
        m['read'] = float(np.mean(np.sort(G2.ravel())[-max(1, G2.size // 10):]))
    # frames
    if T.get('frame'):
        m.update(frame_measures(L, T['frame']))
    if T.get('window'):
        x0, y0, x1, y1 = T['window']; hh_, ww_ = alpha.shape
        m['window'] = float((alpha[int(y0 * hh_):int(y1 * hh_), int(x0 * ww_):int(x1 * ww_)] == 0).mean())
    m['phash'] = phash(a[..., :3].copy())
    return m


def text_rows(L):
    """longest row of 5+ letter-like marks: one height band, on one top or base line, varied shapes, on a quiet plate (a sign,
    a label, a flat corner). Measured 2026-12-09: about 2% of the shipped art trips it (all detail, none text) and it finds only
    a few of 24 test words stamped at 128 px (small letters touch and merge), so it warns and the owner's sheet stays the text gate."""
    best = 0; where = ''
    med = ndimage.median_filter(L, 9)
    for B in (L - med > 40, med - L > 40):
        lbl, k = ndimage.label(B)
        if not k: continue
        comps = []
        for i, sl in enumerate(ndimage.find_objects(lbl)):
            hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start; area = int((lbl[sl] == i + 1).sum())
            if 4 <= hh <= 14 and 1 <= ww <= 12 and 4 <= area <= 70 and area <= .85 * hh * ww + 1:
                comps.append((sl[0].start, sl[0].stop, sl[1].start, sl[1].stop, hh))
        comps.sort(key=lambda c: c[2]); used = set()
        for i, c in enumerate(comps):
            if i in used: continue
            chain = [c]; last = c
            for j in range(i + 1, len(comps)):
                d = comps[j]
                if j in used or d[2] - last[3] > 1.3 * max(last[4], d[4]) or d[2] < last[3] - 1: continue
                if (abs(d[1] - last[1]) <= 2 or abs(d[0] - last[0]) <= 2) and .45 <= d[4] / last[4] <= 2.2:
                    chain.append(d); used.add(j); last = d
            if 5 <= len(chain) <= 30 and len(set((q[3] - q[2], q[4]) for q in chain)) >= 3:
                y0, y1 = min(q[0] for q in chain), max(q[1] for q in chain); x0, x1 = chain[0][2], chain[-1][3]
                box = L[max(0, y0 - 2):y1 + 2, max(0, x0 - 2):x1 + 2]; plate = box[~B[max(0, y0 - 2):y1 + 2, max(0, x0 - 2):x1 + 2]]
                if plate.size and plate.std() < 22 and len(chain) > best:
                    best = len(chain); where = 'row y=%d x=%d-%d' % (y0, x0, x1)
    return best, where


def frame_measures(L, s):
    """9-slice fit: the band just outside the slice line should look like the painted border, not like the centre (else the
    drawn ring carries a strip of the centre or of a scene); a thick border cut by the slice looked fine in game (mushroom), so it is not checked"""
    h, w = L.shape; k = int(round(s * w)); out = {}
    G = np.hypot(*np.gradient(L))
    def st(region): return np.array([region[0].mean(), region[0].std(), region[1].mean()])
    def bands(a, b):   # the four sides' bands between a and b (shares of the side), as one sample
        ia, ib = int(a * h), max(int(b * h), int(a * h) + 1)
        regs = [(L[ia:ib, ib:w - ib], G[ia:ib, ib:w - ib]), (L[h - ib:h - ia, ib:w - ib], G[h - ib:h - ia, ib:w - ib]),
                (L[ib:h - ib, ia:ib], G[ib:h - ib, ia:ib]), (L[ib:h - ib, w - ib:w - ia], G[ib:h - ib, w - ib:w - ia])]
        return [st(r) for r in regs]
    outer = bands(0.02, s - .06); edge_in = bands(s - .05, s - .01)
    c = st((L[int(.35 * h):int(.65 * h), int(.35 * w):int(.65 * w)], G[int(.35 * h):int(.65 * h), int(.35 * w):int(.65 * w)]))
    def dist(x, y): return float(np.abs((x - y) / np.array([40.0, 20.0, 20.0])).sum())
    out['thin'] = max(dist(e, o) / (dist(e, o) + dist(e, c) + 1e-6) for e, o in zip(edge_in, outer))   # ~1: centre shows inside the drawn ring
    # 'round' repeat of the edge segments: the seam where a segment meets the next copy of itself
    seg = L[:k, k:w - k]; segv = L[k:h - k, :k]
    out['seam'] = float(max(np.abs(seg[:, -1] - seg[:, 0]).mean() / max(np.abs(np.diff(seg, axis=1)).mean(), 1),
                            np.abs(segv[-1] - segv[0]).mean() / max(np.abs(np.diff(segv, axis=0)).mean(), 1)))
    return out


# ---------- thresholds ----------
# (direction, how the warn and fail lines sit beyond the golden set's worst value): 'hi' = higher is worse
RULES = {
    'stray':   ('hi', lambda g: max(g * 1.6, g + 0.8), lambda g: max(g * 3.5, g + 3)),
    'block':   ('hi', lambda g: max(g + .10, 1.15), lambda g: max(g + .25, 1.35)),
    'band':    ('hi', lambda g: max(g * 1.6, g + 0.6), lambda g: max(g * 3, g + 2)),
    'crisp':   ('lo', lambda g: g - .06, lambda g: g - .18),
    'colours': ('hi', lambda g: max(g * 1.5, g + 16), lambda g: max(g * 3, 600)),
    'read':    ('lo', lambda g: g * .75, lambda g: g * .45),
    'calm':    ('hi', lambda g: g * 1.2 + .05, lambda g: g * 1.6 + .1),
    'ring_std': ('lo', lambda g: min(g * .5, 6), lambda g: min(g * .25, 3)),
    'thin':    ('hi', lambda g: max(g + .12, .55), lambda g: max(g + .25, .7)),
    'seam':    ('hi', lambda g: g * 1.5 + .5, lambda g: g * 3 + 1),
    'fringe':  ('hi', lambda g: max(g + .15, .25), lambda g: max(g + .35, .6)),
}


def golden_list():
    return json.load(open(GOLDEN_FILE, encoding='utf-8')) if os.path.exists(GOLDEN_FILE) else {}


def golden_stats(t, cache):
    """the golden set's numbers -> thresholds and the style model (mean, spread, leave-one-out distances)"""
    names = golden_list().get(t, {}).get('golden', [])
    src = dict(sources(t)); ms = []
    for nm in names:
        if nm in src: ms.append(cache.get((t, nm)) or measure(load_any(src[nm]), t, nm))
    if len(ms) < 3: return None
    thr = {}
    for k, (d, fw, ff) in RULES.items():
        vals = [x[k] for x in ms if k in x]
        if not vals: continue
        g = max(vals) if d == 'hi' else min(vals)
        thr[k] = (d, fw(g), ff(g), g)
    st = style_model(ms)
    return {'n': len(ms), 'thr': thr, 'style': st, 'ms': ms, 'names': [nm for nm in names if nm in src]}


STYLE_KEYS = ['smean', 'sstd', 'vmean', 'vstd', 'edens', 'outline', 'paldist']
FLOORS = {'smean': .05, 'sstd': .03, 'vmean': .05, 'vstd': .03, 'edens': .04, 'outline': 8, 'paldist': 1.5}


def style_model(ms):
    X = np.array([[x[k] for k in STYLE_KEYS] for x in ms]); Hs = np.array([x['hist'] for x in ms])
    mu, sd = X.mean(0), np.maximum(X.std(0), [FLOORS[k] for k in STYLE_KEYS])
    hm = Hs.mean(0)
    loo = []
    for i in range(len(ms)):
        o = np.delete(np.arange(len(ms)), i)
        mu_i, sd_i = X[o].mean(0), np.maximum(X[o].std(0), [FLOORS[k] for k in STYLE_KEYS])
        loo.append(style_dist(ms[i], (mu_i, sd_i, Hs[o].mean(0), None)))
    hs = max(np.mean([chi2(h, hm) for h in Hs]), .05)
    model = (mu, sd, hm, hs)
    loo = [style_dist(x, model) for x in ms]
    return {'model': model, 'loo': loo, 'warn': max(max(loo) * 1.25, 2.2), 'fail': max(max(loo) * 2.0, 3.6)}


def chi2(a, b):
    a, b = np.asarray(a), np.asarray(b); return float(.5 * ((a - b) ** 2 / (a + b + 1e-9)).sum())


def style_dist(x, model):
    mu, sd, hm, hs = model
    z = [(x[k] - mu[i]) / sd[i] for i, k in enumerate(STYLE_KEYS)]
    zh = chi2(x['hist'], hm) / (hs or .05)
    return float(np.sqrt(np.mean(np.square(z + [zh]))))


# ---------- verdicts ----------
def judge(t, m, gs, dup=None, candidate=False):
    T = TYPES[t]; res = []
    def add(check, status, why): res.append((check, status, why))
    def thr(k, label, fmt='%.2f'):
        if not gs or k not in gs['thr'] or k not in m: return
        d, w, f, g = gs['thr'][k]; v = m[k]
        bad_f = v > f if d == 'hi' else v < f; bad_w = v > w if d == 'hi' else v < w
        add(k, 'fail' if bad_f else 'warn' if bad_w else 'pass', ('%s ' + fmt + ' (golden worst ' + fmt + ')') % (label, v, g))
    sz = (m['w'], m['h'])
    tw_, th_ = T['size'][0]
    if sz in T['size']: add('size', 'pass', '%dx%d' % sz)
    elif sz in T.get('warn_sizes', []): add('size', 'fail' if candidate else 'warn', '%dx%d, the finish makes %dx%d' % (sz + T['size'][0]))
    elif not candidate and sz[0] * th_ == sz[1] * tw_ and sz[0] >= .35 * tw_: add('size', 'warn', 'odd size %dx%d (a cropped sheet cell): uneven pixels' % sz)
    else: add('size', 'fail', '%dx%d, needs %dx%d' % (sz + T['size'][0]))
    # pixels: on the finish's pixel grid, or at least crisp (a smooth resize leaves soft 2-step edges)
    if m['scale'] >= T['scale']: add('pixels', 'pass', 'pixel grid x%d' % m['scale'])
    else: thr('crisp', 'off the x%d grid, crispness' % T['scale'])
    if m['colours'] > 256 and T['scale'] > 1: add('colours', 'fail' if candidate else 'warn', '%d colours: not through the palette finish (256 or fewer)' % m['colours'])
    else: thr('colours', 'colours', '%d')
    if gs and m['paldist'] > max(gs['style']['model'][0][STYLE_KEYS.index('paldist')] * 2.2, 9):
        add('palette', 'warn', 'far from the house palette (mean dE %.1f)' % m['paldist'])
    if T['bg']:
        if m['transp'] > .005: add('background', 'fail', '%.0f%% transparent: needs a full background' % (m['transp'] * 100))
        else: thr('ring_std', 'edge variety (flat backdrop?)', '%.1f')
    else:
        thr('fringe', 'semi-transparent share of the cut edge')
        if m['halo'] > 25: add('halo', 'warn' if m['halo'] <= 45 else 'fail', 'light halo on the cut edge (%+.0f)' % m['halo'])
    if T['bg']:
        mg = m['margin']   # sorted flat px per side
        two = 2 * m['scale']   # 2 native pixels
        if mg[1] >= two and m['margin_grey'] >= 2: add('margin', 'fail', 'grey gutter on 3+ sides (%d-%d px): crop it off' % (mg[1], mg[3]))
        elif mg[1] >= two: add('margin', 'warn', 'flat rim on 3+ sides (%d-%d px): gutter or painted rim?' % (mg[1], mg[3]))
        elif mg[1] >= 1 or mg[2] >= 4: add('margin', 'warn', 'flat edge line on %d sides (%d px)' % (sum(1 for k in mg if k), mg[3]))
    thr('stray', 'stray pixels/1000')
    thr('block', 'JPEG blockiness')
    thr('band', 'banding/1000')
    if m['text'] >= 5: add('text', 'warn', 'letter-like marks, %d in a row at %s (native px): look for text' % (m['text'], m['text_where']))
    if T.get('subject'):
        # advisory: the subject finder misses dark-on-dark animals, so only a clear sideways offset warns (the crop cuts the sides)
        if abs(m['cx'] - .5) > .22: add('framing', 'warn', 'subject off to the %s (x %.2f of the shown window): check the crop by eye' % ('left' if m['cx'] < .5 else 'right', m['cx']))
    if 'read' in m: thr('read', 'readability at %d px' % T['display'], '%.1f')
    if 'calm' in m: thr('calm', 'busy play band (detail ratio)')
    if T.get('frame'):
        thr('thin', 'centre strip inside the drawn ring (0-1)')
        thr('seam', 'seam where the edge repeats (x)', '%.1f')
    if T.get('window') and m['window'] < .9: add('window', 'fail', 'card window only %.0f%% clear' % (m['window'] * 100))
    if dup:
        nm, d = dup
        if d <= (6 if candidate else 4): add('duplicate', 'fail' if candidate else 'warn', 'near-duplicate of %s (hash distance %d)' % (nm, d))
    if gs:
        sd_ = style_dist(m, gs['style']['model']); m['style'] = sd_
        st = gs['style']; add('style', 'fail' if sd_ > st['fail'] else 'warn' if sd_ > st['warn'] else 'pass', 'style distance %.1f (warn %.1f)' % (sd_, st['warn']))
    score = max(0, 100 - sum(30 if s == 'fail' else 10 if s == 'warn' else 0 for _, s, _ in res))
    verdict = 'fail' if any(s == 'fail' for _, s, _ in res) else 'warn' if any(s == 'warn' for _, s, _ in res) else 'pass'
    return {'score': score, 'verdict': verdict, 'checks': res}


# ---------- game-size render and sheets ----------
def game_view(img, t):
    """the picture as the game draws it (crop, scrims, frames), at the game's size"""
    T = TYPES[t]; gw, gh = T['game']; w, h = img.size
    bg = Image.new('RGBA', img.size, (30, 22, 14, 255)); im = Image.alpha_composite(bg, img).convert('RGB')
    if t in ('card', 'field'):
        s = gh / h; im = im.resize((round(w * s), gh), Image.NEAREST); x = (im.width - gw) // 2; im = im.crop((x, 0, x + gw, gh))
        d = ImageDraw.Draw(im, 'RGBA'); [d.rectangle((0, y, gw, y), fill=(0, 0, 0, int(140 * (y - gh * .5) / (gh * .5)))) for y in range(int(gh * .5), gh)]
        return im
    if T.get('board'):
        s = gw / w; im = im.resize((gw, round(h * s)), Image.NEAREST); y = int(.58 * im.height - gh * .58); im = im.crop((0, max(0, y), gw, max(0, y) + gh))
        return Image.blend(im, Image.new('RGB', im.size, (0, 0, 0)), .32)
    if t == 'boardframe':
        bd = Image.new('RGB', (gw, gh), (27, 36, 24)); s = 18 / (T['frame'] * w); fr = im.resize((round(w * s), round(h * s)), Image.NEAREST)
        c = fr.width // 2 - 1; e = round(T['frame'] * w * s)
        for (sx, sy), (dx, dy) in (((0, 0), (0, 0)), ((fr.width - e, 0), (gw - e, 0)), ((0, fr.height - e), (0, gh - e)), ((fr.width - e, fr.height - e), (gw - e, gh - e))):
            bd.paste(fr.crop((sx, sy, sx + e, sy + e)), (dx, dy))
        top = fr.crop((e, 0, fr.width - e, e)); bot = fr.crop((e, fr.height - e, fr.width - e, fr.height)); lef = fr.crop((0, e, e, fr.height - e)); rig = fr.crop((fr.width - e, e, fr.width, fr.height - e))
        for x in range(e, gw - e, top.width): bd.paste(top, (x, 0)); bd.paste(bot, (x, gh - e))
        for y in range(e, gh - e, lef.height): bd.paste(lef, (0, y)); bd.paste(rig, (gw - e, y))
        bd.paste(Image.new('RGB', (gw - 2 * e, gh - 2 * e), (27, 36, 24)), (e, e))
        return bd
    im = im.resize((gw, gh), Image.NEAREST if gw >= w or t == 'icon' else Image.BOX)
    if t == 'icon':
        mk = Image.new('L', (gw, gh), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, gw - 1, gh - 1), 12, fill=255)
        o = Image.new('RGB', (gw, gh), (40, 32, 24)); o.paste(im, (0, 0), mk); return o
    return im


def font(n):
    try: return ImageFont.load_default(size=n)
    except Exception: return ImageFont.load_default()


def tile(img, t, label, lines):
    """game size, then the same view at 2x (nearest), with the label and reasons under it"""
    gv = game_view(img, t); k = 2 if gv.width <= 240 else 1.2
    x2 = gv.resize((round(gv.width * k), round(gv.height * k)), Image.NEAREST)
    W = max(gv.width + 6 + x2.width, 300); H = x2.height + 20 + 15 * len(lines)
    S = Image.new('RGB', (W, H), (24, 24, 28)); S.paste(gv, (0, 0)); S.paste(x2, (gv.width + 6, 0))
    d = ImageDraw.Draw(S); y = x2.height + 3; f = font(13); cpl = max(30, W // 7)
    d.text((2, y), label[:cpl], fill=(255, 230, 160), font=f)
    for i, ln in enumerate(lines): d.text((2, y + 16 + 15 * i), ln[:cpl], fill=(240, 120, 110) if ln.startswith('FAIL') else (235, 205, 110) if ln.startswith('warn') else (170, 200, 170), font=font(12))
    return S


def grid(tiles, cols, title):
    cw = max(t.width for t in tiles); ch = max(t.height for t in tiles); rows = (len(tiles) + cols - 1) // cols
    S = Image.new('RGB', (cols * (cw + 8) + 8, rows * (ch + 8) + 26), (16, 16, 18)); ImageDraw.Draw(S).text((8, 5), title, fill=(255, 255, 255), font=font(15))
    for i, t in enumerate(tiles): S.paste(t, (8 + (i % cols) * (cw + 8), 26 + (i // cols) * (ch + 8)))
    return S


def save_small(S, path):
    os.makedirs(os.path.dirname(os.path.abspath(path)) or '.', exist_ok=True)
    if S.width > 1200: S = S.resize((1200, round(S.height * 1200 / S.width)), Image.BOX)
    S.quantize(128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(path, optimize=True)


def reason_lines(r, n=3):
    bad = [(c, s, w) for c, s, w in r['checks'] if s != 'pass']
    bad.sort(key=lambda x: x[1] != 'fail')
    return [('FAIL ' if s == 'fail' else 'warn ') + w for c, s, w in bad[:n]]


# ---------- runs ----------
def run_type(t, items, cache, candidate=False, hashes=None):
    gs = golden_stats(t, cache); out = []
    for nm, ref in items:
        try:
            img = load_any(ref); m = cache.get((t, nm)) or measure(img, t, nm)
        except Exception as e:
            out.append((nm, {'score': 0, 'verdict': 'fail', 'checks': [('load', 'fail', str(e)[:80])]}, None)); continue
        dup = None
        if hashes:
            best = min(((bin(m['phash'] ^ h).count('1'), on) for on, h in hashes if on != nm), default=None)
            if best: dup = (best[1], best[0])
        out.append((nm, judge(t, m, gs, dup, candidate), m))
    return out, gs


def pool_hashes(t, cache):
    hs = []
    for tt in [x for x in TYPES if POOL.get(x, x) == POOL.get(t, t)]:
        for nm, ref in sources(tt):
            m = cache.get((tt, nm))
            hs.append((nm, m['phash'] if m else phash(np.asarray(load_any(ref))[..., :3].copy())))
    return hs


def lint_prompt(p, t):
    low = p.lower(); res = []
    for b in BANNED:
        if b in low: res.append(('banned', 'fail', 'banned phrase "%s"' % b))
    for wd in WEAPONS:
        if re.search(r'\b%ss?\b' % re.escape(wd), low): res.append(('banned', 'fail', 'weapon word "%s"' % wd))
    if not re.search(r'background|backdrop', low): res.append(('background', 'fail', 'no background named (CLAUDE.md: always a background)'))
    if 'no text' not in low: res.append(('text', 'warn', 'add "no text"'))
    if t in ('card', 'portrait') and 'anatomically correct' not in low: res.append(('anatomy', 'warn', 'add the true body plan: "anatomically correct <animal>: ..."'))
    if t in ('battlefield', 'scene', 'map', 'field') and re.search(r'\b(creature|animal|people|person)s?\b', low) and 'no creature' not in low:
        res.append(('subject', 'warn', 'scenes stay empty: add "no creatures, no people"'))
    return res


def report_md(results, path):
    L = ['# Art QA of all current art (2026-12-09, package ARTSKILL1)', '',
         'Made by `python3 tools/art/qa.py --all-types --md %s --sheets docs/art/qa-sheets/`. Thresholds come from each type\'s golden set'
         ' (`tools/art/qa_golden.json`, proposed, the owner confirms). Near-duplicates only warn here (reuse can be deliberate). Per type: pass / warn / fail,'
         ' then the worst 10 (score out of 100: the failing and warning checks). These are the re-art candidates. Sheets: `docs/art/qa-sheets/<type>-worst.png`'
         ' (game size, 2x, reasons; golden references last).' % os.path.relpath(path, ROOT)]
    for t, (out, gs) in results.items():
        c = {v: sum(1 for _, r, _ in out if r['verdict'] == v) for v in ('pass', 'warn', 'fail')}
        worst = sorted([o for o in out if o[1]['verdict'] != 'pass'], key=lambda o: (o[1]['score'], -(o[2] or {}).get('style', 0)))[:10]
        L += ['', '**%s**: %d pass, %d warn, %d fail%s' % (t, c['pass'], c['warn'], c['fail'], '' if gs else ' (no golden set)')]
        items = ['`%s` %d: %s' % (nm.replace('art/', '').replace('.png', ''), r['score'], '; '.join(w for _, s_, w in sorted(r['checks'], key=lambda x: x[1] != 'fail') if s_ != 'pass')[:150]) for nm, r, m in worst]
        L += ['- ' + ' | '.join(items[k:k + 2]) for k in range(0, len(items), 2)]
    open(path, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    return len(L)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('files', nargs='*'); ap.add_argument('--type', choices=sorted(TYPES)); ap.add_argument('--all', action='store_true')
    ap.add_argument('--all-types', action='store_true'); ap.add_argument('--md'); ap.add_argument('--sheets'); ap.add_argument('--sheet')
    ap.add_argument('--prompt'); ap.add_argument('--golden', action='store_true'); ap.add_argument('--json', action='store_true')
    ap.add_argument('--quiet', action='store_true')
    a = ap.parse_args()
    if a.prompt is not None:
        res = lint_prompt(a.prompt, a.type or 'card')
        for c, s, w in res: print('%-5s %-10s %s' % (s, c, w))
        print('prompt: %s' % ('fail' if any(s == 'fail' for _, s, _ in res) else 'warn' if res else 'pass'))
        return 1 if any(s == 'fail' for _, s, _ in res) else 0
    cache = {}
    if a.golden:
        gs = golden_stats(a.type, cache)
        if not gs: print('no golden set for', a.type); return 1
        print('golden %s (%d): %s' % (a.type, gs['n'], ', '.join(gs['names'])))
        for k, (d, w, f, g) in gs['thr'].items(): print('  %-8s worst %.3f  warn %s %.3f  fail %s %.3f' % (k, g, '>' if d == 'hi' else '<', w, '>' if d == 'hi' else '<', f))
        print('  style loo %s warn %.2f fail %.2f' % (['%.2f' % x for x in gs['style']['loo']], gs['style']['warn'], gs['style']['fail']))
        return 0
    types = list(TYPES) if a.all_types else [a.type]
    if not types[0]: ap.error('--type or --all-types')
    results = {}; failed = False
    for t in types:
        items = sources(t) if (a.all or a.all_types) else [(os.path.basename(f), f) for f in a.files]
        hashes = pool_hashes(t, cache) if (a.all or a.all_types or a.files) else None
        out, gs = run_type(t, items, cache, candidate=not (a.all or a.all_types), hashes=hashes)
        results[t] = (out, gs); failed |= any(r['verdict'] == 'fail' for _, r, _ in out)
        if a.json: continue
        for nm, r, m in sorted(out, key=lambda o: o[1]['score']):
            if a.quiet and r['verdict'] == 'pass': continue
            print('%-4s %3d  %s/%s' % (r['verdict'], r['score'], t, nm))
            if not a.quiet or r['verdict'] != 'pass':
                for c, s, w in r['checks']:
                    if s != 'pass' or not (a.all or a.all_types): print('        %-5s %-10s %s' % (s, c, w))
        c = {v: sum(1 for _, r, _ in out if r['verdict'] == v) for v in ('pass', 'warn', 'fail')}
        print('== %s: %d pass, %d warn, %d fail%s' % (t, c['pass'], c['warn'], c['fail'], '' if gs else ' (no golden set: size, alpha, margin, text only)'))
        refs = [(nm, dict(sources(t))[nm]) for nm in (gs['names'][:3] if gs else [])]
        if a.sheet and a.files:
            tiles = [tile(load_any(ref), t, nm, reason_lines(r, 4) or ['all checks pass']) for (nm, ref), (_, r, _) in zip(items, out)]
            tiles += [tile(load_any(ref), t, 'golden: ' + nm, []) for nm, ref in refs]
            save_small(grid(tiles, min(4, len(tiles)), '%s: candidates (game size | 2x) beside golden references' % t), a.sheet)
            print('sheet:', a.sheet)
        if a.sheets:
            src = dict(items); worst = sorted([o for o in out if o[1]['verdict'] != 'pass'], key=lambda o: (o[1]['score'], -(o[2] or {}).get('style', 0)))[:10]
            if worst:
                tiles = [tile(load_any(src[nm]), t, '%s %d' % (nm.replace('art/', ''), r['score']), reason_lines(r)) for nm, r, m in worst]
                tiles += [tile(load_any(ref), t, 'golden: ' + nm.replace('art/', ''), []) for nm, ref in refs]
                cols = 4 if TYPES[t]['game'][0] <= 260 else 2
                p = os.path.join(a.sheets, '%s-worst.png' % t); save_small(grid(tiles, cols, '%s: worst %d (game size | 2x), then golden references' % (t, len(worst))), p)
    if a.json:
        print(json.dumps({t: [{'name': nm, **r, 'metrics': {k: v for k, v in (m or {}).items() if k != 'hist'}} for nm, r, m in out] for t, (out, gs) in results.items()}, default=str, indent=1))
    if a.md: print('report: %s (%d lines)' % (a.md, report_md(results, a.md)))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
