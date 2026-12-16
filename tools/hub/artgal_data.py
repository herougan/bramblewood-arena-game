# 2026-12-12 (package HUBART1; owner 11:36: "All the art assets be in (category w/ tabs) in the master hub please."): the data and the pictures of the 🎨 Art tab.
# One sub-tab per kind of art in art/. Pictures are WebP atlases the page loads only when its sub-tab opens: the five kinds the Battlefields view already
# has (battle floors, grounds, scenes, card backs, board frames) reuse bf-<group>.webp from battlefields_data.py; the rest get ag-<kind>.webp here
# (cards, fields and card frames are lossy thumbnails: art/cards alone is 37 MB; maps, areas, NPCs, raids, FX and Forge are pixel-exact).
# build(root, out_dir, cards, maps, bf) -> dict written to lazy/artgal.json: {'tabs': [{id, title, note, k, km, sheets: {name: [w, h]}, items: [...]}]}.
# An item: n (title), f (file), w, h (the file's size), sh (sheet), x, y, cw, ch (its tile in the sheet), g (group label), u (a note, optional).
import os, glob, json
from PIL import Image

SHELF = 1100   # a native-size sheet is shelf-packed to this width

def _png(d): return sorted(glob.glob(os.path.join(d, '*.png')))
def _name(f): return os.path.splitext(os.path.basename(f))[0]

def _shelf(out_dir, fname, ims, lossless=True, q=80):
    """ims: [(key, Image)] placed left to right in rows. Writes out_dir/fname; returns ({key: (x, y)}, (w, h))."""
    pos, x, y, rh, W = {}, 0, 0, 0, 0
    for key, im in ims:
        if x and x + im.width > SHELF: x, y, rh = 0, y + rh, 0
        pos[key] = (x, y); x += im.width; rh = max(rh, im.height); W = max(W, x)
    sheet = Image.new('RGBA', (max(W, 1), max(y + rh, 1)), (0, 0, 0, 0))
    for key, im in ims: sheet.paste(im, pos[key])
    sheet.save(os.path.join(out_dir, fname), 'WEBP', **({'lossless': True, 'method': 6} if lossless else {'quality': q, 'method': 6, 'alpha_quality': 90}))
    return pos, sheet.size

def _grid(out_dir, fname, ims, cell, cols, q):
    """ims: [(key, Image)] each fitted into a cell x cell box (pixel art stays crisp: nearest when enlarged); lossy sheet. Returns ({key: (x, y, w, h)}, size)."""
    rows = -(-len(ims) // cols); sheet = Image.new('RGBA', (cols * cell, max(rows, 1) * cell), (0, 0, 0, 0)); pos = {}
    for i, (key, im) in enumerate(ims):
        s = min(cell / im.width, cell / im.height); w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
        im = im.resize((w, h), Image.NEAREST if s > 1 else Image.LANCZOS)
        x, y = (i % cols) * cell, (i // cols) * cell; sheet.paste(im, (x + (cell - w) // 2, y + (cell - h) // 2)); pos[key] = (x, y, cell, cell)
    sheet.save(os.path.join(out_dir, fname), 'WEBP', quality=q, method=6, alpha_quality=90)
    return pos, sheet.size

def build(root, out_dir, cards, maps, bf):
    """cards: the hub's card list [{id, n, om}]; maps: [{id, num, name}]; bf: the Battlefields data (battlefields_data.build's result, its sheets already written)."""
    A = lambda *p: os.path.join(root, 'art', *p)
    tabs = []
    def tab(id_, title, note, k, km, items, sheets):
        tabs.append({'id': id_, 'title': title, 'note': note, 'k': k, 'km': km, 'sheets': sheets, 'items': items})
    mname = {m['id']: m for m in maps}
    def mlabel(mid):
        m = mname.get(mid); return ('Map %s: %s' % (m['num'], m['name'])) if m else mid
    # --- cards: by map, then name
    cd = {c['id']: c for c in cards}
    files = _png(A('cards')); ims = [(_name(f), Image.open(f).convert('RGBA')) for f in files]
    pos, size = _grid(out_dir, 'ag-cards.webp', ims, 80, 32, 62)
    mp = {m['num']: m['name'] for m in maps if m['num'] is not None}
    items = []
    for key, im in ims:
        c = cd.get(key) or {}; om = c.get('om'); g = ('Map %s: %s' % (om, mp.get(om, ''))).strip(': ') if isinstance(om, int) else 'No map (tokens, packs, special)'
        items.append({'n': c.get('n') or key, 'f': 'art/cards/%s.png' % key, 'w': im.width, 'h': im.height, 'sh': 'ag-cards.webp', 'x': pos[key][0], 'y': pos[key][1], 'cw': 80, 'ch': 80,
                      'g': g, 'gk': om if isinstance(om, int) else 999, 'q': key})
    items.sort(key=lambda i: (i['gk'], i['n'].lower()))
    for i in items: del i['gk']
    tab('cards', 'Cards', 'The card art in art/cards (thumbnails; the click shows the tile larger, the full file is on GitHub), by the map where the card is first obtained, then by name.', 1, 1, items, {'ag-cards.webp': list(size)})
    # --- maps (pixel-exact)
    def native(id_, fname, srcs, group=lambda f: '', title=lambda f: _name(f), note_of=lambda f: None, rel=lambda f: None):
        ims = [(f, Image.open(f).convert('RGBA')) for f in srcs]; pos, size = _shelf(out_dir, fname, ims)
        return [dict({'n': title(f), 'f': rel(f) or os.path.relpath(f, root), 'w': im.width, 'h': im.height, 'sh': fname, 'x': pos[f][0], 'y': pos[f][1], 'cw': im.width, 'ch': im.height, 'g': group(f), 'q': _name(f)},
                     **({'u': note_of(f)} if note_of(f) else {})) for f, im in ims], {fname: list(size)}
    def mkey(f):
        m = mname.get(_name(f)); return (m['num'] if m and m['num'] is not None else 999, _name(f))
    it, sh = native('maps', 'ag-maps.webp', sorted(_png(A('maps')), key=mkey), title=lambda f: mlabel(_name(f)))
    tab('maps', 'Maps', 'The map pictures in art/maps (256 x 144), by map number.', 1, 0.5, it, sh)
    # --- bf reuse
    bfg = {g['id']: g for g in bf['groups']}
    def reuse(gid, id_, title, note, k, km, grp=None):
        g = bfg[gid]; its = [{'n': i['n'], 'f': i['file'], 'w': i['w'], 'h': i['h'], 'sh': g['sheet'], 'x': i['x'], 'y': i['y'], 'cw': i['w'], 'ch': i['h'],
                              'g': grp or i.get('row', ''), 'u': i.get('use', ''), 'q': i['n'] + ' ' + i.get('row', '') + ' ' + i.get('cap', '')} for i in g['items']]
        tab(id_, title, note, k, km, its, {g['sheet']: [g['sw'], g['sh']]}); return its
    reuse('battlefields', 'floors', 'Battle floors', 'art/battlefields: the angled floors of the fights, by map; shot 1, and shot 2 (-2) on Maps 0-20.', 1, 0.5)
    reuse('scenes', 'scenes', 'Scenes', 'art/scenes: a backdrop (-bg) and a floor (-floor) per biome, 128 px.', 1, 1)
    # --- fields (lossy 128)
    ff = _png(A('fields')); ims = [(_name(f), Image.open(f).convert('RGBA')) for f in ff]; pos, size = _grid(out_dir, 'ag-fields.webp', ims, 128, 10, 80)
    tab('fields', 'Fields', 'art/fields: the field-effect pictures (thumbnails at half size; the full files are on GitHub).', 1, 0.75,
        [{'n': k, 'f': 'art/fields/%s.png' % k, 'w': im.width, 'h': im.height, 'sh': 'ag-fields.webp', 'x': pos[k][0], 'y': pos[k][1], 'cw': 128, 'ch': 128, 'g': '', 'q': k} for k, im in ims], {'ag-fields.webp': list(size)})
    reuse('boardframes', 'boardframes', 'Board frames', 'art/boardframes: the border material around the board, one per map family.', 1, 0.5)
    # --- card frames (lossy, half size) + backings (reuse)
    ff = _png(A('frames')); ims = [(_name(f), Image.open(f).convert('RGBA')) for f in ff]
    ims2 = [(k, im.resize((im.width // 2, im.height // 2), Image.LANCZOS)) for k, im in ims]; pos, size = _shelf(out_dir, 'ag-frames.webp', ims2, lossless=False, q=82)
    items = [{'n': k, 'f': 'art/frames/%s.png' % k, 'w': im.width, 'h': im.height, 'sh': 'ag-frames.webp', 'x': pos[k][0], 'y': pos[k][1], 'cw': im2.width, 'ch': im2.height, 'g': 'Card frames', 'q': k}
             for (k, im), (_, im2) in zip(ims, ims2)]
    bk = [{'n': i['n'], 'f': i['file'], 'w': i['w'], 'h': i['h'], 'sh': bfg['backings']['sheet'], 'x': i['x'], 'y': i['y'], 'cw': i['w'], 'ch': i['h'], 'g': 'Card backs', 'u': i.get('use', ''), 'q': i['n'] + ' ' + i.get('cap', '')} for i in bfg['backings']['items']]
    tab('frames', 'Card frames and backs', 'art/frames (card frames, half size) and art/backings (card backs).', 0.5, 0.5, items + bk, {'ag-frames.webp': list(size), bfg['backings']['sheet']: [bfg['backings']['sw'], bfg['backings']['sh']]})
    reuse('grounds', 'grounds', 'Grounds', 'art/grounds: flat top-down grounds that replace the angled floor of a map.', 1, 0.5)
    # --- small kinds, pixel-exact
    ar = _png(A('areas')) + [f for f in (A('splash.png'), A('splash_depth.png')) if os.path.exists(f)]
    it, sh = native('areas', 'ag-areas.webp', ar, group=lambda f: 'Splash' if 'splash' in f else 'Areas')
    tab('areas', 'Areas', 'art/areas: the home-screen place pictures, and the splash art.', 1, 0.5, it, sh)
    # --- map icons (2026-12-16, ART20): every kind of map stop, painted sprite where there is one, else its Fluent emoji; tools/art/map_icons.json
    mi = json.load(open(os.path.join(root, 'tools', 'art', 'map_icons.json'), encoding='utf-8'))
    at = json.load(open(os.path.join(root, 'tools', 'emoji', 'atlas', 'fluent.json'))); atim = Image.open(os.path.join(root, 'tools', 'emoji', 'atlas', 'fluent.webp')).convert('RGBA')
    def mi_img(a):
        if a.startswith('emoji:'):
            i = at['keys'].index(a[6:]); x, y = (i % at['cols']) * at['pitch'] + at['pad'], (i // at['cols']) * at['pitch'] + at['pad']; return atim.crop((x, y, x + at['cell'], y + at['cell']))
        return Image.open(A(a + '.png')).convert('RGBA')
    ims = [(r['id'], mi_img(r['art'])) for r in mi]; pos, size = _grid(out_dir, 'ag-mapicons.webp', ims, 96, 10, 85)
    its = [{'n': r['name'], 'f': ('art/%s.png' % r['art']) if not r['art'].startswith('emoji:') else 'Fluent emoji ' + r['art'][6:], 'w': 256 if not r['art'].startswith('emoji:') else 64, 'h': 256 if not r['art'].startswith('emoji:') else 64,
            'sh': 'ag-mapicons.webp', 'x': pos[r['id']][0], 'y': pos[r['id']][1], 'cw': 96, 'ch': 96, 'g': 'In use' if r['status'].startswith('in use') else 'Prepared (future)',
            'u': r['status'] + '. Used: ' + r['where'] + '.' + (' Painted version later, prompt: ' + r['prompt'] if r['prompt'] else ''), 'q': r['id'] + ' ' + r['status']} for r in mi]
    tab('mapicons', 'Map icons', 'Every kind of map stop and its icon, drawn alone with no tile: a painted sprite (art/areas) where there is one, else a Fluent emoji stand-in with a prompt for a painted version. Source: tools/art/map_icons.json.', 1, 1, its, {'ag-mapicons.webp': list(size)})
    it, sh = native('npc', 'ag-npc.webp', _png(A('npc'))); tab('npc', 'NPCs', 'art/npc: the people and creatures you meet on the road.', 1, 1, it, sh)
    it, sh = native('raids', 'ag-raids.webp', _png(A('raids')))
    skipped = [os.path.basename(f) for f in glob.glob(A('raids', '*')) if not f.endswith('.png')]
    tab('raids', 'Raids', 'art/raids: the raid bosses.' + (' Not shown (not a PNG): ' + ', '.join(skipped) + '.' if skipped else ''), 1, 1, it, sh)
    fx = [(f, 'FX') for f in _png(A('fx'))] + [(f, 'Forge') for f in _png(A('forge'))]; gof = dict(fx)
    it, sh = native('fx', 'ag-fx.webp', [f for f, _ in fx], group=lambda f: gof[f]); tab('fx', 'FX and Forge', 'art/fx (arrows) and art/forge (anvil, background).', 2, 2, it, sh)
    # --- audit flags (2026-12-14, ARTAUDIT1): the newest docs/art-audit/audit-<date>.json, one group per kind, read-only (the hub has no mark-for-redo store yet)
    af = sorted(glob.glob(os.path.join(root, 'docs', 'art-audit', 'audit-*.json')))
    if af:
        ad = json.load(open(af[-1], encoding='utf-8')); rows = [r for r in ad['rows'] if os.path.exists(os.path.join(root, r['path']))]
        ims = [(r['path'], Image.open(os.path.join(root, r['path'])).convert('RGBA')) for r in rows]; pos, size = _grid(out_dir, 'ag-audit.webp', ims, 96, 16, 70)
        items = [{'n': _name(r['path']), 'f': r['path'], 'w': im.width, 'h': im.height, 'sh': 'ag-audit.webp', 'x': pos[r['path']][0], 'y': pos[r['path']][1], 'cw': 96, 'ch': 96,
                  'g': '%s (%d)' % (r['kind'], sum(1 for o in rows if o['kind'] == r['kind'])), 'q': r['path'] + ' ' + r['action'] + ' ' + r['vision'],
                  'u': 'Suggested: %s. %s' % (r['action'], ' | '.join(([r['vision']] if r['vision'] else []) + r['checks'])[:600])} for r, (_, im) in zip(rows, ims)]
        items.sort(key=lambda i: (i['g'], i['f']))
        tab('audit', 'Audit flags', 'tools/art/audit.py (%s): %d flagged files with a picture, grouped by kind; the click shows the checks and the suggested action (redo / review / keep). Read-only: tell Claude which to redo. %d more rows have no file (see docs/art-audit/audit-%s.md).'
            % (ad['date'], len(items), len(ad['rows']) - len(rows), ad['date']), 1, 1, items, {'ag-audit.webp': list(size)})
    # --- waiting: art not wired into the game yet
    wf = []
    for base, lab in ((A('staging'), 'Staging'), (A('candidates'), 'Candidates')):
        for dp, _, fs in sorted(os.walk(base)):
            sub = os.path.relpath(dp, base).split(os.sep)[0]
            wf += [(os.path.join(dp, f), lab + ('' if sub == '.' else ': ' + sub)) for f in sorted(fs) if f.endswith('.png')]
    fin = '/home/claude/art27/fin'
    if os.path.isdir(fin): wf += [(f, 'New maps, not wired yet (art27)') for f in _png(fin)]
    ims = [(f, Image.open(f).convert('RGBA')) for f, _ in wf]; pos, size = _grid(out_dir, 'ag-waiting.webp', ims, 96, 16, 70); items = []
    for (f, g), (_, im) in zip(wf, ims):
        rel = os.path.relpath(f, root) if not f.startswith('/home/') or f.startswith(root) else None
        items.append({'n': _name(f), 'f': rel or ('art27/fin/' + os.path.basename(f)), 'w': im.width, 'h': im.height, 'sh': 'ag-waiting.webp', 'x': pos[f][0], 'y': pos[f][1], 'cw': 96, 'ch': 96, 'g': g, 'q': _name(f) + ' ' + g,
                      **({'u': 'Not in the repo: /home/claude/art27/fin (the art27 batch).'} if rel is None else {})})
    tab('waiting', 'Waiting', 'Art not wired into the game yet: art/staging, art/candidates and the art27 new maps (thumbnails).', 1, 1, items, {'ag-waiting.webp': list(size)})
    return {'tabs': tabs}
