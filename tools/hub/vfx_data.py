# 2026-12-06 (package HUB6, owner 11:30: "VFX Lab: combine everything together into one page. Tag each one as existing or proposed or previous. Tag as type also ...
# You can tag the date added too."): one list of every visual effect, from the sources the old four views read. Row = [id, name, status, type, date, note, extra].
#   status: existing (in the game now) / proposed (designed or built in the Lab only, or a gap) / previous (retired or replaced)
#   sources: docs/effects-inventory-2026-10-15.json (1100+ rows), docs/chips-inventory.json (chips, statuses, card looks), the Lab's idea tabs
#   (tools/effects-lab/fxlab-ideas*.js), docs/design/fx45-2026-12-04.md's 19 skills, docs/design/vfx-proposals-2026-12-06.json (the owner's "add more").
import json, os, re

TYPE_OF = {'combat-attack': 'attack / hit', 'combat-skill': 'skill effect', 'skill': 'skill effect', 'status': 'status effect', 'field': 'field / weather',
           'weather-time': 'field / weather', 'darkness-light': 'atmosphere', 'world-ambience': 'atmosphere', 'conquest-map': 'atmosphere', 'map-grandeur': 'battlefield',
           'castle': 'battlefield', 'death': 'creature VFX', 'summon-spawn': 'creature VFX', 'summon': 'creature VFX', 'card-treatment': 'card look', 'foil': 'card look',
           'pack-card-open': 'card look', 'ui-feedback': 'chip / UI', 'rewards-results': 'chip / UI', 'meta-progression': 'chip / UI', 'tutorial-dialogue': 'chip / UI',
           'Story (UIFX3)': 'chip / UI', 'raid-dungeon-pvp': 'boss / raid'}
# the Lab's own idea-tab groups (fxlab-ideas.js, fxlab-ideas2.js)
IDEA_TYPE = {'hits': 'attack / hit', 'auras': 'creature VFX', 'titles': 'text VFX', 'evolve': 'creature VFX', 'sky': 'field / weather', 'status': 'status effect', 'raid': 'boss / raid',
             'skills': 'skill effect'}
BATCH_DATE = {'A': '2026-10-15', 'B': '2026-10-15', 'C': '2026-10-15', 'D': '2026-10-15', 'E': '2026-10-15', 'F': '2026-10-15', 'G': '2026-10-16', 'L17': '2026-10-17',
              'W17': '2026-10-17', 'RB17': '2026-10-17', 'W2': '2026-10-21', 'V': '2026-11-27', 'UIFX3': '2026-11-13'}
TEXTY = re.compile(r'\b(number|title|banner|callout|caption|toast|text|float|typing)\b', re.I)
STATUS_ORDER = ['existing', 'proposed', 'previous']

def _e(s): return re.sub(r'\s+', ' ', str(s or '')).strip()
def _short(s, n=170):
    s = _e(s); return s if len(s) <= n else s[:n - 1].rstrip() + '…'

def _ideas(root):
    out = []
    for f, date in (('fxlab-ideas.js', '2026-10-21'), ('fxlab-ideas2.js', '2026-11-11')):
        p = os.path.join(root, 'tools', 'effects-lab', f)
        if not os.path.exists(p): continue
        t = open(p, encoding='utf-8').read()
        for g, i, nm, note in re.findall(r"^add\('(\w+)', '([\w-]+)', ('(?:[^'\\]|\\.)*'|\"[^\"]*\"), ('(?:[^'\\]|\\.)*'|\"[^\"]*\")", t, re.M):
            un = lambda s: s[1:-1].replace("\\'", "'")
            out.append([i, un(nm), 'proposed', IDEA_TYPE.get(g, 'skill effect'), date, 'Lab only, not in the game. ' + _short(un(note), 150), 'lab'])
        for hid, nm, note in re.findall(r"^\s*\['(hit\w+)', '([^']+)', '([^']+)'", t, re.M):
            out.append([hid, nm, 'proposed', 'attack / hit', date, 'Lab only, not in the game. ' + _short(note, 150), 'lab'])
    return out

def _fx45(root):
    p = os.path.join(root, 'docs', 'design', 'fx45-2026-12-04.md'); out = []
    if not os.path.exists(p): return out
    for ln in open(p, encoding='utf-8').read().split('## 2.')[0].split('\n'):
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if ln.startswith('|') and len(c) >= 5 and re.match(r'^[a-zA-Z]+$', c[0]) and c[0] != 'Skill':
            out.append(['fx45-' + c[0], f'{c[0]}: no animation of its own', 'proposed', 'skill effect', '2026-12-04', f'Premieres Map {c[1]}; {c[3]}. Engine event: {_short(c[4], 90)}', 'fx45'])
    return out

def build(root):
    """-> (rows, counts). rows are sorted by status, type, name."""
    rows, seen = [], set()
    anim = {}
    sa = os.path.join(root, 'tools', 'hub', 'skill_anims.json')
    if os.path.exists(sa):
        for a in json.load(open(sa, encoding='utf-8')).get('anims', []): anim[a['id']] = ', '.join(a['skills'])
    inv = json.load(open(os.path.join(root, 'docs', 'effects-inventory-2026-10-15.json'), encoding='utf-8'))
    for e in inv:
        st = {'live': 'existing', 'retired': 'previous'}.get(e['status'], 'proposed')
        gap = e['status'] == 'live' and str(e.get('quality', '')).startswith('missing')
        if gap: st = 'proposed'
        ty = 'text VFX' if TEXTY.search(e['name']) and e['area'] not in ('field', 'weather-time') else TYPE_OF.get(e['area'], 'chip / UI')
        date = e.get('added') or BATCH_DATE.get(e.get('batch'), 'unknown')
        note = ('Gap: the moment has no look yet. ' if gap else 'Lab only (not in the game yet). ' if e['status'] == 'lab-only' else 'Idea, not built. ' if e['status'] == 'future' else '') + _short(e.get('current') or e.get('trigger'))
        if e['id'] in anim: note += ' Plays for: ' + anim[e['id']] + '.'
        rows.append([e['id'], _short(e['name'], 90), st, ty, date, note, 'inv']); seen.add(e['id'])
    ch = json.load(open(os.path.join(root, 'docs', 'chips-inventory.json'), encoding='utf-8'))
    for e in ch['entries']:
        ty = 'card look' if e['kind'] == 'fx' else 'chip / UI'
        rows.append([e['id'], _short(e['name'], 90), 'existing', ty, 'unknown', _short(f'{e["icon"]} {e.get("meaning", "")}', 150), 'chip'])
    rows += _ideas(root) + _fx45(root)
    pp = os.path.join(root, 'docs', 'design', 'vfx-proposals-2026-12-06.json')
    if os.path.exists(pp):
        for e in json.load(open(pp, encoding='utf-8'))['entries']:
            rows.append([e['id'], e['name'], e['status'], e['type'], e['date'], f'Map {e["map"]}. {e["note"]} Cost: {e["cost"]}.', 'new'])
    rows.sort(key=lambda r: (STATUS_ORDER.index(r[2]), r[3], r[1].lower()))
    cnt = {}
    for r in rows:
        cnt.setdefault(r[2], {}); cnt[r[2]][r[3]] = cnt[r[2]].get(r[3], 0) + 1
    return rows, cnt

if __name__ == '__main__':
    rows, cnt = build(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
    print(len(rows)); print(json.dumps(cnt, indent=1))
