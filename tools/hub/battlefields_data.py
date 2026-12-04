# 2026-12-05 (package HUBBF1; owner 00:52: "in the master hub, show me what battlefield backgrounds we have designed so far. Im thinking of reusing some of
# them as the general background during battle, while picking one for the battlefield - up-res-ing it."): the data and the pictures of the 🏞️ Battlefields tab.
# Reads art/{battlefields,grounds,scenes,backings,boardframes}/*.png (read only) and where arena_app.js uses each (ART19_BF, ART19_BF_ALT, ART19_FRAME, SCENE_OF_MAP,
# CARD_BACKINGS, so the "used now" line follows the game), writes one lossless WebP sprite sheet per group into .hub/ (bf-<group>.webp: 5 files, not 109, for the
# artifact's file cap; the pictures stay pixel-exact) and returns the tab's data. Plain module: build(root, out_dir, maps) -> dict.
import os, re, glob
from PIL import Image

GROUPS = [  # id, title, note, columns in the sheet
    ('battlefields', 'Angled battle floors', 'The floors of the fights of Maps 0-40 (ART19), by map: shot 1 and, on Maps 0-20, shot 2 (a fight draws one of them at random).', 10),
    ('grounds', 'Flat top-down grounds', 'Close-up grounds seen from above (UI1203, ART21): where one exists it replaces the angled floor of that map.', 4),
    ('scenes', 'Scenes', 'The ART16 backdrops (-bg) and floors (-floor), 128 px, one per biome (SCENES1).', 8),
    ('backings', 'Backings', 'Card backs by kind (unit, structure, castle, field effect); they are not battlefields.', 4),
    ('boardframes', 'Board frames', 'The border material around the board, one per map (ART19).', 10),
]
# ids the game list does not carry (art19-2026-11-30.md: placeholders for Maps 24 and 37-40; arena_app.js has no other name)
EXTRA = {'mfr': (24, 'Frostfen'), 'mj1': (37, 'Deep Jungle 1'), 'mj2': (38, 'Deep Jungle 2'), 'mj3': (39, 'Deep Jungle 3'), 'mj4': (40, 'Deep Jungle 4')}

def _pairs(block):
    return dict(re.findall(r"\b([a-z0-9]+):'([a-z0-9-]+)'", block))

def game_use(root):
    s = open(os.path.join(root, 'arena_app.js'), encoding='utf-8').read()
    bf = set(re.search(r"const ART19_BF = new Set\(\[(.*?)\]\)", s).group(1).replace("'", '').split(','))
    alt = set(re.findall(r"'([a-z0-9]+)'", re.search(r"const ART19_BF_ALT = Object\.fromEntries\(\[(.*?)\]", s).group(1)))
    frame = _pairs(re.search(r"const ART19_FRAME = \{(.*?)\};", s, re.S).group(1))
    scene = _pairs(re.search(r"const SCENE_OF_MAP = \{(.*?)\};", s, re.S).group(1))
    back = dict(re.findall(r"(\w+):\{art:'art/backings/\w+\.png', label:'([^']+)'\}", s))
    return bf, alt, frame, scene, back

def build(root, out_dir, maps):
    """maps: the game's map list [{id, num, name, sub}]. Writes out_dir/bf-<group>.webp; returns {'groups': [...]}."""
    bf, alt, frame, scene, back = game_use(root)
    mp = {m['id']: (m['num'], m['name'], bool(m.get('sub'))) for m in maps}; mp.update({k: v + (False,) for k, v in EXTRA.items() if k not in mp})
    def mlabel(i): return ('Map %s%s: %s' % (mp[i][0], ' (side map)' if mp[i][2] else '', mp[i][1])) if i in mp else i
    def mnum(i): return mp[i][0] if i in mp else 99
    grounds = {os.path.basename(f)[:-4] for f in glob.glob(os.path.join(root, 'art', 'grounds', '*.png'))}
    out = []
    for gid, title, note, cols in GROUPS:
        names = sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(root, 'art', gid, '*.png')))
        def key(n):
            base = n.split('-')[0] if gid in ('battlefields', 'grounds') else n
            return (mnum(base), n) if gid in ('battlefields', 'grounds') else (0, n)
        names.sort(key=key)
        ims = [Image.open(os.path.join(root, 'art', gid, n + '.png')).convert('RGBA') for n in names]
        cw = max(i.width for i in ims); ch = max(i.height for i in ims); rows = -(-len(ims) // cols)
        sheet = Image.new('RGBA', (cols * cw, rows * ch), (0, 0, 0, 0)); items = []
        for k, (n, im) in enumerate(zip(names, ims)):
            x, y = (k % cols) * cw, (k // cols) * ch; sheet.paste(im, (x, y))
            it = {'n': n, 'file': f'art/{gid}/{n}.png', 'w': im.width, 'h': im.height, 'x': x, 'y': y}
            if gid in ('battlefields', 'grounds'):
                m = n.split('-')[0]; shot2 = n.endswith('-2'); it['row'] = mlabel(m) + ' (' + m + ')'; it['cap'] = 'flat ground' if gid == 'grounds' else 'shot 2' if shot2 else 'shot 1'
                if gid == 'grounds': it['use'] = 'Used: the flat top-down floor of %s, in place of its angled floor (UI1203).' % mlabel(m).split(':')[0] if m in mp else 'Used: the flat top-down floor of %s.' % m
                elif m not in bf: it['use'] = 'Not used: %s is not in the game\'s floor list.' % m
                else:
                    shots = ' A fight draws shot 1 or 2 at random.' if m in alt else ''
                    it['use'] = ('Hidden now: this map\'s flat ground (art/grounds/%s.png) replaces the angled floor.' % m if m in grounds else 'Used: battle floor of %s.' % mlabel(m)) + shots
            elif gid == 'scenes':
                slug = n.rsplit('-', 1)[0]; ms = [i for i, s in scene.items() if s == slug]; it['row'] = slug.capitalize(); it['cap'] = n.rsplit('-', 1)[1]
                live = [i for i in ms if i not in bf]
                it['use'] = ('Used on %s.' % ', '.join(mlabel(i) for i in live)) if live else 'Not used now: ' + (', '.join(i for i in ms) + ' wear battle floors since ART19; the scene is the fallback.' if ms else 'no map is set to this scene.')
            elif gid == 'backings':
                it['row'] = 'Card backs'; it['cap'] = back.get(n, n); it['use'] = ('Used: the %s card back.' % back[n]) if n in back else 'Not used.'
            else:
                ms = sorted((i for i, f in frame.items() if f == n), key=mnum); it['row'] = 'Board frames'; it['cap'] = n
                it['use'] = ('Used: the board frame of %s.' % ', '.join(mlabel(i).split(':')[0] if i in mp else i for i in ms)) if ms else 'Not used.'
            items.append(it)
        fn = 'bf-%s.webp' % gid; sheet.save(os.path.join(out_dir, fn), 'WEBP', lossless=True, method=6)
        out.append({'id': gid, 'title': title, 'note': note, 'sheet': fn, 'sw': sheet.width, 'sh': sheet.height, 'items': items})
    return {'groups': out}
