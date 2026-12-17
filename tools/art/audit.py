#!/usr/bin/env python3
"""Art audit (2026-12-14, package ARTAUDIT1; owner 12-14 15:11: "How to do Art Audits?"): one command, one report, run before each release.

  python3 tools/art/audit.py                      # all four steps below; writes docs/art-audit/audit-<date>.json + .md + sheets/
  python3 tools/art/audit.py --no-qa --no-sheets  # data checks and kind-fit only (seconds)
  python3 tools/art/audit.py --root DIR --out DIR # another tree (the test's fixture)

1. measures: tools/art/qa.py's verdicts for every type (reused, not copied); a `fail` becomes a flag.
2. data checks: art that the game names but the repo lacks (cards, FIELD_ART, MAP_ART_IDS, ART19_BF, SCENE_OF_MAP), art shared by too many cards
   or byte-identical files, art that nothing uses (orphans).
3. kind fit (docs/style-guideline.md section 10): floors that look eye-level (a horizon step or a bright sky over dark ground), map art with a road
   down the centre, maps whose layouts repeat. Cheap hints only; the vision pass decides.
4. vision pass: contact sheets in <out>/sheets/ (one or more per kind, labelled with the file names). A person or Claude looks at them and writes
   <out>/vision-<date>.json {path: {"note": "...", "action": "redo|keep|review"}}; the report merges it. Never mark a picture seen that was not.
Rows (json): path, kind, checks (failed), vision, action. A row exists only when something is flagged.
"""
import argparse, collections, datetime, glob, hashlib, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
ROOT0 = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT0, 'tools'))
import card_art  # 2026-12-18 (SHRINK4): cards.json holds a path or a data URI; card_art.art_bytes reads both
SHARED_MAX = 3          # a card picture used by more cards than this is "shared" (siblings differ on art; tokens may reuse)
# kind-fit thresholds, from art/grounds (4 golden top-down grounds: horizon step <= 12, top-vs-bottom brightness <= 4) with margin (2026-12-14)
HZ_STEP, VGRAD = 25.0, 30.0
KINDS = {'cards': 'card', 'battlefields': 'floor', 'grounds': 'ground', 'maps': 'map', 'scenes': 'scene', 'fields': 'field', 'areas': 'icon',
         'npc': 'portrait', 'raids': 'portrait', 'boardframes': 'boardframe', 'frames': 'cardframe', 'backings': 'backing'}


def rd(root, *p):
    f = os.path.join(root, *p); return open(f, encoding='utf-8').read() if os.path.exists(f) else ''


def js_set(src, name):
    m = re.search(r'const %s = new Set\(\[(.*?)\]\)' % name, src, re.S)
    return set(re.findall(r"['\"]([\w-]+)['\"]", re.sub(r'/\*.*?\*/', '', m.group(1), flags=re.S))) if m else set()


def js_map(src, name):
    m = re.search(r'const %s = \{(.*?)\n?\};' % name, src, re.S)
    return dict(re.findall(r"\b(\w+):\s*'([\w-]+)'", re.sub(r'/\*.*?\*/', '', m.group(1), flags=re.S))) if m else {}


def pngs(root, d): return sorted(glob.glob(os.path.join(root, 'art', d, '*.png')))
def stem(f): return os.path.splitext(os.path.basename(f))[0]


# ---------- 2. data checks ----------
def data_checks(root, flags):
    """flags: {(path, kind): [check text]}"""
    def flag(path, kind, why): flags[(path, kind)].append(why)
    app = rd(root, 'arena_app.js'); other = app + rd(root, 'assemble_arena.py') + rd(root, 'arena_template.html')
    cards = json.load(open(os.path.join(root, 'canonical', 'cards.json'), encoding='utf-8')) if os.path.exists(os.path.join(root, 'canonical', 'cards.json')) else []
    use = collections.defaultdict(list)
    for c in cards:
        if c['id'].startswith('test-'): continue          # test fixtures have no art on purpose
        ab = card_art.art_bytes(c, root)
        if ab is None: flag('canonical/cards.json#' + c['id'], 'card', 'data: card has no art'); continue
        use[hashlib.sha1(ab).hexdigest()].append(c['id'])   # SHRINK4: group by the picture's bytes, not the art string
        if not os.path.exists(os.path.join(root, 'art', 'cards', c['id'] + '.png')): flag('art/cards/%s.png' % c['id'], 'card', 'gap: cards.json has the art, art/cards/<id>.png is missing (the source copy)')
    for ids in use.values():
        if len(ids) > SHARED_MAX:
            for i in ids: flag('art/cards/%s.png' % i, 'card', 'data: same picture on %d cards (%s...)' % (len(ids), ', '.join(ids[:3])))
    cid = {c['id'] for c in cards}
    for f in pngs(root, 'cards'):
        if stem(f) not in cid: flag(os.path.relpath(f, root), 'card', 'orphan: no card has this id')
    # sets and tables of the game
    bf, mapart, scene = js_set(app, 'ART19_BF'), js_set(app, 'MAP_ART_IDS'), js_map(app, 'SCENE_OF_MAP')
    ex = lambda *p: os.path.exists(os.path.join(root, *p))
    dm = re.search(r'MAP_ART_DERIVED = \{(.*?)\n\}', rd(root, 'assemble_arena.py'), re.S)
    derived = set(re.findall(r'^\s*"(\w+)":\s*\(', dm.group(1), re.M)) if dm else set()   # ids assemble_arena.py draws itself (no file needed)
    frames = set(js_map(app, 'ART19_FRAME').values())
    for i in sorted(bf):
        if not ex('art', 'battlefields', i + '.png') and not ex('art', 'grounds', i + '.png'): flag('art/battlefields/%s.png' % i, 'floor', 'data: ART19_BF names it, file missing')
    for i in sorted(mapart - derived):
        if not ex('art', 'maps', i + '.png'): flag('art/maps/%s.png' % i, 'map', 'data: MAP_ART_IDS names it, file missing')
    for slug in sorted(set(scene.values())):
        for half in ('bg', 'floor'):
            if not ex('art', 'scenes', '%s-%s.png' % (slug, half)): flag('art/scenes/%s-%s.png' % (slug, half), 'scene', 'data: SCENE_OF_MAP names it, file missing')
    fm = re.search(r'const FIELD_ART = \{(.*?)\n\};', app, re.S)
    for p in sorted(set(re.findall(r"art:'(art/fields/[\w-]+\.png)'", fm.group(1) if fm else ''))):
        if not ex(*p.split('/')): flag(p, 'field', 'data: FIELD_ART names it, file missing')
    # orphans: set-based where the game has a list, word search where it has not
    base = lambda f: re.sub(r'-2$', '', stem(f))
    orph = [('battlefields', 'floor', lambda f: base(f) not in bf), ('maps', 'map', lambda f: stem(f) not in mapart or stem(f) in derived),
            ('grounds', 'ground', lambda f: stem(f) not in bf), ('scenes', 'scene', lambda f: stem(f).rsplit('-', 1)[0] not in set(scene.values()))]
    for d, k, bad in orph:
        for f in pngs(root, d):
            if bad(f): flag(os.path.relpath(f, root), k, 'orphan: ' + ('shadowed, assemble_arena.py MAP_ART_DERIVED draws this id' if stem(f) in derived else 'not in the game\'s list for this kind'))
    for f in pngs(root, 'boardframes'):
        if stem(f) not in frames: flag(os.path.relpath(f, root), 'boardframe', 'orphan: not in ART19_FRAME (retired by the owner 12-06, kept in the repo)')
    for d in ('fields', 'areas', 'npc', 'raids', 'frames', 'backings'):
        for f in pngs(root, d):
            if not re.search(r'(?<![\w-])%s(?![\w-])' % re.escape(stem(f)), other): flag(os.path.relpath(f, root), KINDS[d], 'orphan: name appears nowhere in the game code')
    # byte-identical files in one kind (copies posing as art), not across art/staging
    for d in [x for x in KINDS if x != 'cards']:
        h = collections.defaultdict(list)
        for f in pngs(root, d):
            if not (d == 'maps' and stem(f) in derived): h[hashlib.md5(open(f, 'rb').read()).hexdigest()].append(os.path.relpath(f, root))
        for fs in h.values():
            for f in fs:
                if len(fs) > 1: flag(f, KINDS[d], 'duplicate: identical file to ' + ', '.join(o for o in fs if o != f)[:90])


# ---------- 3. kind fit ----------
def hints(root, flags):
    def lum(im): return np.asarray(im.convert('L'), float)
    for d in ('battlefields',):
        for f in pngs(root, d):
            a = lum(Image.open(f)); r = a.mean(1); n = len(r); b = max(2, n // 40)
            if n < 40: continue          # too small to measure
            step = max(abs(r[i:i + b].mean() - r[i - b:i].mean()) for i in range(int(n * .2), int(n * .75)))
            vg = r[:n // 3].mean() - r[-n // 3:].mean()
            why = []
            if step >= HZ_STEP: why.append('horizon step %.0f' % step)
            if vg >= VGRAD: why.append('bright top over dark bottom %.0f' % vg)
            if why: flags[(os.path.relpath(f, root), 'floor')].append('kind-fit: looks eye-level? (%s; grounds stay under %d / %d)' % ('; '.join(why), HZ_STEP, VGRAD))
    sm = {}
    for f in pngs(root, 'maps'):
        a = np.asarray(Image.open(f).convert('RGB'), float); h, w, _ = a.shape
        c = a[:, int(w * .44):int(w * .56)].mean(1); s = np.concatenate([a[:, int(w * .08):int(w * .28)], a[:, int(w * .72):int(w * .92)]], 1).mean(1)
        # a road down the centre: the strip differs from both sides on most rows, and is itself smooth along the column
        diff = np.linalg.norm(c - s, axis=1); road = (diff > 40).mean(); smooth = np.linalg.norm(np.diff(c, axis=0), axis=1).mean()
        if road > .8 and smooth < 10: flags[(os.path.relpath(f, root), 'map')].append('kind-fit: road down the centre? (strip differs on %d%% of rows, smooth %.0f)' % (road * 100, smooth))
        sm[f] = np.asarray(Image.open(f).convert('L').resize((16, 9), Image.BOX), float).ravel()
    fs = sorted(sm)   # same layout repeated: the 16x9 brightness layout correlates over .93 with another map's
    for i, f in enumerate(fs):
        for g in fs[i + 1:]:
            if np.std(sm[f]) > 1 and np.std(sm[g]) > 1 and np.corrcoef(sm[f], sm[g])[0, 1] > .93:
                for x, y in ((f, g), (g, f)): flags[(os.path.relpath(x, root), 'map')].append('kind-fit: same layout as %s' % stem(y))


# ---------- 1. measures (qa.py) ----------
def qa_checks(root, flags, warns):
    import qa
    qa.ROOT = root; cache = {}; names = {}
    for t in qa.TYPES:
        items = qa.sources(t)
        if not items: continue
        out, _ = qa.run_type(t, items, cache, candidate=False, hashes=qa.pool_hashes(t, cache))
        for nm, r, m in out:
            path = 'art/cards/%s.png' % nm if t in ('card',) else None if nm.startswith('castle:') or t == 'portrait' and not nm.startswith('art/') else nm
            if not path: continue
            kind = {'battlefield': 'floor', 'cardframe': 'cardframe'}.get(t, t)
            # fails, plus the warnings that are the owner's named defects: letter-like marks and near-duplicates (card frames repeat on purpose)
            bad = ['qa %s: %s' % (c, w) for c, s, w in r['checks'] if s == 'fail' or (s == 'warn' and (c == 'text' or c == 'duplicate' and t != 'cardframe'))]
            if bad: flags[(path, kind)] += bad
            if not bad and r['verdict'] == 'warn': warns[kind] += 1


# ---------- 4. sheets ----------
def font(n):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', '/usr/share/fonts/dejavu/DejaVuSansMono.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, n)
    return ImageFont.load_default()


def sheets(root, out, per=60):
    os.makedirs(out, exist_ok=True)
    cfg = [('cards', 'cards', 96, 12, 120), ('floors', 'battlefields', 200, 6, 30), ('grounds-areas', ['grounds', 'areas'], 150, 6, 30), ('maps', 'maps', 200, 5, 30),
           ('scenes', 'scenes', 150, 7, 28), ('fields', 'fields', 110, 10, 100), ('portraits', ['npc', 'raids'], 130, 8, 30), ('frames', ['boardframes', 'frames', 'backings'], 100, 9, 60)]
    made = []
    for name, dirs, cell, cols, per in cfg:
        files = [f for d in ([dirs] if isinstance(dirs, str) else dirs) for f in pngs(root, d)]
        for p in range(0, len(files), per):
            part = files[p:p + per]; rows = -(-len(part) // cols); lh = 11 if cell < 120 else 13
            S = Image.new('RGB', (cols * cell, rows * (cell + lh)), (30, 30, 30)); dr = ImageDraw.Draw(S); ft = font(8 if cell < 120 else 10)
            for i, f in enumerate(part):
                im = Image.open(f).convert('RGBA'); k = min(cell / im.width, cell / im.height, 4)
                im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.NEAREST if k > 1 else Image.LANCZOS)
                x, y = (i % cols) * cell, (i // cols) * (cell + lh); bg = Image.new('RGBA', im.size, (60, 60, 60, 255)); S.paste(Image.alpha_composite(bg, im).convert('RGB'), (x, y))
                dr.text((x + 1, y + cell), os.path.relpath(f, os.path.join(root, 'art'))[:cell // (5 if cell < 120 else 6)], fill=(235, 235, 160), font=ft)
            fn = os.path.join(out, '%s-%d.webp' % (name, p // per + 1)); S.save(fn, 'WEBP', quality=72, method=6); made.append(fn)
    return made


# ---------- 5. report ----------
def report(root, out, flags, warns, date, vision):
    rows = []
    for (path, kind), why in sorted(flags.items()):
        v = vision.get(path, {}); act = v.get('action') or ('redo' if any(w.startswith('data: ') for w in why) else 'review')   # missing / no art: redo; the rest waits for a look
        rows.append({'path': path, 'kind': kind, 'checks': sorted(set(why)), 'vision': v.get('note', ''), 'action': act})
    for path, v in vision.items():           # the vision pass can flag a picture the measures did not
        if not any(r['path'] == path for r in rows):
            rows.append({'path': path, 'kind': v.get('kind') or next((k for d, k in KINDS.items() if '/%s/' % d in path), '?'), 'checks': [], 'vision': v.get('note', ''), 'action': v.get('action', 'review')})
    w = {'redo': 0, 'review': 1, 'keep': 2}
    rank = lambda r: (w.get(r['action'], 1), -len(r['checks']) - (2 if r['vision'] else 0), r['path'])
    rows.sort(key=rank)
    os.makedirs(out, exist_ok=True)
    json.dump({'date': date, 'rows': rows, 'warn_only': dict(warns)}, open(os.path.join(out, 'audit-%s.json' % date), 'w'), indent=1)
    cnt = collections.Counter(r['kind'] for r in rows); act = collections.Counter(r['action'] for r in rows)
    L = ['# Art audit %s (ARTAUDIT1)' % date, '', 'Made by `python3 tools/art/audit.py` (checks: tools/art/audit.py docstring). One row per flagged file in `audit-%s.json`; sheets in `sheets/`.' % date, '',
         '**Flagged rows: %d** (redo %d, review %d, keep %d).' % (len(rows), act['redo'], act['review'], act['keep']), '', '| kind | flagged | qa warnings only |', '|---|---|---|']
    L += ['| %s | %d | %d |' % (k, cnt[k], warns.get(k, 0)) for k in sorted(set(cnt) | set(warns))]
    L += ['', '## Worst 20', ''] + ['%d. `%s` (%s, %s): %s' % (i + 1, r['path'], r['kind'], r['action'], '; '.join(([r['vision']] if r['vision'] else []) + r['checks'])[:230]) for i, r in enumerate(rows[:20])]
    open(os.path.join(out, 'audit-%s.md' % date), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    return rows, cnt


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--root', default=ROOT0); ap.add_argument('--out'); ap.add_argument('--date', default=datetime.date.today().isoformat())
    ap.add_argument('--no-qa', action='store_true'); ap.add_argument('--no-sheets', action='store_true')
    a = ap.parse_args(); out = a.out or os.path.join(a.root, 'docs', 'art-audit')
    flags, warns = collections.defaultdict(list), collections.Counter()
    data_checks(a.root, flags); hints(a.root, flags)
    if not a.no_qa: qa_checks(a.root, flags, warns)
    if not a.no_sheets: print('sheets:', len(sheets(a.root, os.path.join(out, 'sheets'))))
    vf = os.path.join(out, 'vision-%s.json' % a.date); vision = json.load(open(vf)) if os.path.exists(vf) else {}
    rows, cnt = report(a.root, out, flags, warns, a.date, vision)
    print('flagged %d rows: %s' % (len(rows), dict(cnt)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
