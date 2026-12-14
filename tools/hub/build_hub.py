#!/usr/bin/env python3
"""Builds the Bramblewood Master Hub in .hub/ (run through tools/hub/build.py, which builds the Effects Lab first and checks the result).
2026-12-06 (package HUB5X; owner 12-06 02:53: "condense the master hub by 1) dropping things irrelevant now. 2) fusing things into one tab.
I expect 5-7 tabs only. / Hub page rebuild ok"; 12-05 21:17: "action items, card design, biome design are the core things i want to see ...
then one page for art related and one for vfx related"): six tabs, no More menu.
  🎯 Actions   open decisions (the decision cards), the balancing line, the open backlog, the last 10 changelog entries (+ every action-item section, lazy)
  🎴 Cards     one filterable list; a row opens the card: art, stats and skill text per level, budget use at L1 / L10, map and pack, art flag, card wants,
               and an Edit mode (HUB5Xb: Attack, Health, Wait, skill numbers per level, a creatorNote note -> db cardEdits)
               view 2: Skills and costs (every skill, its text, cost, range, carriers, first map; triggers and actions; HUB5Xb: the cost editor with the
               measured column and Apply -> skillCosts, and the budget constants -> budgetEdits)
  🗺️ Biomes    Maps 0-40 and side maps: zone, light, day and night, fields, first-time skills, signature animals, road balance per map, card wants
               view 2 (HUB5Xb): Special monsters (raid, boss and Tower monsters' Attack and Health -> monsterEdits)
  🎨 Art       Art queue (flags, redo list, prompts, open art work, map art, cards without art) · Battlefields (picks in the db, unchanged) · Visual Library
  ✨ VFX       Effects Lab · VFX Playground · Skill animations (skill_anims + the Effects 0-20 docs) · Chips & FX (marks in the db, unchanged)
  📖 Docs      the canonical docs and the newest design / balance docs, each readable here (lazy) or on GitHub
Dropped from the hub (they stay in the repo): Home's tiles, Review, Deck optimizer, Resources, Dialogues, Claude's guide, the Library and its dated
history, the full changelog, Balance / Upgrade costs / Units / Progression / Curves / Difficulty / Decks / Card table / Map cards tabs (HUB5Xb brought back
the Budget & stats and Skill costs editors inside Cards and Biomes, above).
Old tab ids still open their new home (show()'s ALIAS in this file). The data: tools/hub/card_data.js (the built game) and tools/hub/hub5x_data.py."""
import json, os, re, shutil, subprocess, sys, math, datetime, html as H
import markdown
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, '.hub')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'hub'))
# 2026-11-07 (package HUB3): the gitignored caches (.fxcat, .vislib) live only in the main checkout, so a worktree finds them there when its own folder
# has none. Without .vislib the Visual Library page comes from tools/hub/library-fallback.html.
def _main_checkout():
    try:
        g = subprocess.run(['git', 'rev-parse', '--path-format=absolute', '--git-common-dir'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        return os.path.dirname(g) if g else ROOT
    except Exception: return ROOT
def cache_dir(name):
    for base in (ROOT, _main_checkout()):
        if os.path.isdir(os.path.join(base, name)): return os.path.join(base, name)
    return os.path.join(ROOT, name)
FX = cache_dir('.fxcat'); VL = cache_dir('.vislib')
MAX_FILES = 495
HUB_URL = os.environ.get('HUB_URL', '')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
E = lambda s: H.escape('' if s is None else str(s))
_js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
rd = lambda *p: open(os.path.join(ROOT, *p), encoding='utf-8').read()
_hubdir = lambda n: rd('tools', 'hub', n)

def doc(h):
    h = re.sub(r'^\s*<!doctype html>\s*', '', h, flags=re.I)
    head = ''
    if '<meta charset' not in h[:3000].lower(): head += '<meta charset="utf-8">\n'
    if 'name="viewport"' not in h[:3000]: head += '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
    return '<!doctype html>\n' + head + h

# 1) Effects Lab: the built page and its assets at the hub root. 2026-12-06 (HUB5X): + the VFX Playground (tools/effects-lab/build_playground.py writes
# .fxcat/playground.html; built here when the cache has none, so the ✨ VFX tab's Playground view is never a dead frame).
lab_files = []
for dp, _, fs in os.walk(FX):
    for f in fs:
        rel = os.path.relpath(os.path.join(dp, f), FX)
        if rel in ('build.py', 'cards.json', 'fx-src.js', 'effects-test.html'): continue
        os.makedirs(os.path.dirname(os.path.join(OUT, rel)) or OUT, exist_ok=True)
        shutil.copy(os.path.join(FX, rel), os.path.join(OUT, rel)); lab_files.append(rel)
def _redoc(name):  # read first, then write (open(..., 'w') would empty the file before it is read)
    p = os.path.join(OUT, name); h = open(p, encoding='utf-8').read(); open(p, 'w', encoding='utf-8').write(doc(h))
_redoc('effects.html')
if not os.path.exists(os.path.join(OUT, 'playground.html')):
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'effects-lab', 'build_playground.py')], cwd=ROOT, capture_output=True, text=True)
    pg = os.path.join(ROOT, '.fxcat', 'playground.html')
    if os.path.exists(pg): shutil.copy(pg, os.path.join(OUT, 'playground.html')); lab_files.append('playground.html')
    else: print('WARNING: VFX Playground not built: ' + (r.stderr or r.stdout).strip()[-200:])
if os.path.exists(os.path.join(OUT, 'playground.html')):
    _redoc('playground.html')

# 2) 2026-12-06 (HUB6): the Visual Library left the hub (Art keeps the queue and the Battlefields picks); library.html and img/ are no longer built.
# 3) Markdown: links to other .md docs become plain names; links to the hub itself become tab links. Escaped by Python-Markdown; no raw tags added.
def md_html(md):
    lines, prev = [], ''
    for ln in md.split('\n'):
        m = re.match(r'^(>\s?)?(\s*)([-*]|\d+\.)\s', ln)
        if m:
            q, ind = m.group(1) or '', m.group(2)
            ln = q + ' ' * (len(ind) * 2) + ln[len(q) + len(ind):]
            pm = re.match(r'^(>\s?)?\s*([-*]|\d+\.)\s', prev)
            if not pm and prev.strip() not in ('', '>'): lines.append(q.rstrip() if q else '')
        lines.append(ln); prev = ln
    body = markdown.markdown('\n'.join(lines), extensions=['tables', 'sane_lists', 'fenced_code'])
    body = re.sub(r'<a href="(?!https?:|#)([^"#]+\.md)[^"]*">(.*?)</a>', r'<span class="doc-ref" title="docs/\1">\2</span>', body)
    if HUB_URL: body = body.replace(f'href="{HUB_URL}"', 'href="#actions" data-tab="actions"')
    return re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', body)
SEARCH = []  # [type, label, sub, haystack, jump]; jump = {tab, sub?, el?, dec?}
def _txt(h): return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()
def anchor(html, prefix):
    k = [0]
    def rep(m):
        k[0] += 1; return f'<{m.group(1)} id="{prefix}-h{k[0]}"{m.group(2)}>'
    html = re.sub(r'<(h[1-3])((?:\s[^>]*)?)>', rep, html)
    secs = []
    for p in re.split(r'(?=<h[1-3] id=")', html):
        m = re.match(r'<h[1-3] id="([^"]+)"[^>]*>(.*?)</h[1-3]>', p, re.S)
        if m: secs.append((m.group(1), _txt(m.group(2)), _txt(p[m.end():])))
    return html, secs
def split_h2(md):
    parts = re.split(r'(?m)^## ', md)
    return parts[0], [(p.partition('\n')[0].strip(), p.partition('\n')[2]) for p in parts[1:]]
def lazy(html):  # heavy panels ship inside <template> (and, when large, as lazy/<id>.html beside the page), stamped the first time they open
    return '<template class="lazy">' + html + '</template>'
import hub5x_data as HX

# 4) Decisions (2026-10-08): docs/decisions.json is the source; decisions.md is regenerated from it. The hub carries the open (YET) ones only (owner 11-10).
_dec_path = os.path.join(ROOT, 'docs', 'decisions.json')
DECISIONS = json.load(open(_dec_path, encoding='utf-8')) if os.path.exists(_dec_path) else {'items': []}
# 2026-12-11 (RETRO1): an unknown decision group was committed twice ("tech" 12-09, "art" 12-11) because tests/hubdec1 runs after the commit; stop here, before it
_bad = [(i.get('id'), i.get('group')) for i in DECISIONS.get('items', []) if i.get('group') not in ('game', 'architecture', 'finance')]
if _bad: sys.exit('decisions.json: group must be game / architecture / finance: ' + ', '.join(f'{a} has "{b}"' for a, b in _bad))
def _dec_md(d):
    out = ['# Bramblewood Arena — Decisions', '', '_Generated from `decisions.json` (' + d.get('updated','') + '). The hub has a searchable, filterable version: YET (waiting on you) and DONE._', '']
    for st, title in (('YET', 'Waiting on you'), ('DONE', 'Decided')):
        out += ['## ' + title, '']
        for it in [i for i in d['items'] if i['status'] == st]:
            out.append(f"**{it['id']}. {it['title']}** · {it['kind']} · {it['area']} · asked {it.get('asked','')}" + (f" · decided {it['decided']}" if it.get('decided') else ''))
            if it.get('body'): out.append('- ' + it['body'])
            for o in it.get('options') or []: out.append('  - ' + o)
            if it.get('default'): out.append('- **Default:** ' + it['default'])
            if it.get('outcome'): out.append('- **Outcome:** ' + it['outcome'])
            out.append('')
    for r in d.get('rules') or []:
        out += ['## Stated rules · ' + r.get('date', ''), '']
        if r.get('intro'): out += [r['intro'], '']
        out += ['- ' + x for x in r.get('items') or []] + ['']
    return '\n'.join(out)
open(os.path.join(ROOT, 'docs', 'decisions.md'), 'w', encoding='utf-8').write(_dec_md(DECISIONS))
DECISIONS_HUB = dict(DECISIONS, items=[i for i in DECISIONS['items'] if i.get('status') == 'YET'])
decisions_json = json.dumps(DECISIONS_HUB, ensure_ascii=False).replace('</', '<\\/')
for it in DECISIONS_HUB['items']:
    SEARCH.append(['Decision', f"{it['id']} · {it['title']}", '⏳ yet · ' + it.get('area', ''),
                   ' '.join(str(it.get(k) or '') for k in ('body', 'default', 'outcome')) + ' ' + ' '.join(it.get('options') or []), {'tab': 'actions', 'dec': it['id']}])
_open_dec = [i for i in DECISIONS['items'] if i['status'] == 'YET']

# 5) The card data, read from the built game (tools/hub/card_data.js: Chromium over index.html), and the live admin rows (tools/hub/live_flags.json).
def _card_data():
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'hub', 'card_data.js')], cwd=ROOT, capture_output=True, text=True, timeout=600)
    if r.returncode: raise SystemExit('card_data.js failed (it needs index.html and Chromium):\n' + r.stderr[-1500:])
    return json.loads(r.stdout)
CD = _card_data()
FLAGS = json.load(open(os.path.join(ROOT, 'tools', 'hub', 'live_flags.json'), encoding='utf-8'))
WANTS = FLAGS.get('cardWants') or {}
CANON = json.load(open(os.path.join(ROOT, 'canonical', 'cards.json'), encoding='utf-8'))
_canon = {c['id']: c for c in CANON}
# 2026-12-06 (HUB6b, owner 12:28: "the art beside the name is wrong"): the flags are read from canonical/cards.json (artReview, folded by FOLD9) plus any live row not folded yet.
# The game's rule (arena_app.js artReviewOf): a flag with an art stamp hides once the card's art differs from it. The stamp to compare is the game's own (`as`, from card_data.js).
_cur_art = {c['id']: c.get('as') for c in CD['cards']}
_fl = {}
for _c in CANON:
    _r = _c.get('artReview') or {}
    if _r.get('status') == 'rejected' and _r.get('art'): _fl[_c['id']] = {'id': _c['id'], 'name': _c['name'], 'at': _r.get('at') or '', 'reason': _r.get('reason') or '', 'stamp': _r['art']}
for _f in FLAGS.get('artFlags', []): _fl.setdefault(_f['id'], dict(_f, stamp=''))
FLAGS_ALL = sorted(_fl.values(), key=lambda f: f['at'])
FLAGS['artFlags'] = [f for f in FLAGS_ALL if not f['stamp'] or f['stamp'] == _cur_art.get(f['id'])]   # a changed art hides its flag
FLAGS_HIDDEN = [f['id'] for f in FLAGS_ALL if f not in FLAGS['artFlags']]
json.dump({'shown': [f['id'] for f in FLAGS['artFlags']], 'all': [{'id': f['id'], 'stamp': f['stamp'], 'cur': _cur_art.get(f['id'])} for f in FLAGS_ALL]}, open(os.path.join(OUT, 'art-flags-check.json'), 'w'))  # read by tools/hub/build.py's check
print('art flags:', [f['id'] for f in FLAGS['artFlags']], '· hidden (art changed):', FLAGS_HIDDEN)
LIVE = [c for c in CD['cards'] if not c['test'] and not c['egg']]  # test cards and masked Easter eggs stay out of the hub
print('cards:', len(LIVE), 'of', len(CD['cards']), '· skills', len(CD['skills']), '· maps', len(CD['maps']), '· game', CD.get('game'))

# 6) Thumbnails: one sprite sheet (cards-thumbs.webp). 2026-12-06 (HUB5X): 80 px (was 96) and only the cards the hub lists, to keep the hub small.
THUMB = 80
_assets = {os.path.splitext(f)[0]: f for f in os.listdir(os.path.join(ROOT, 'assets', 'cards'))}
_thumb_ids = [c['id'] for c in LIVE if c['id'] in _assets or ((_canon.get(c['id']) or {}).get('art') or '').startswith('data:image')]
cols = 1
if _thumb_ids:
    import base64, io
    cols = math.ceil(math.sqrt(len(_thumb_ids)))
    sheet = Image.new('RGBA', (cols * THUMB, math.ceil(len(_thumb_ids) / cols) * THUMB), (0, 0, 0, 0))
    for i, cid in enumerate(_thumb_ids):
        src = os.path.join(ROOT, 'assets', 'cards', _assets[cid]) if cid in _assets else io.BytesIO(base64.b64decode(_canon[cid]['art'].split(',', 1)[1]))
        im = Image.open(src).convert('RGBA')
        im = im.resize((THUMB, THUMB), Image.NEAREST if im.size[0] < THUMB else Image.LANCZOS)  # pixel sprites stay crisp (HUB3)
        sheet.paste(im, ((i % cols) * THUMB, (i // cols) * THUMB))
    sheet.save(os.path.join(OUT, 'cards-thumbs.webp'), 'WEBP', quality=70, method=6, alpha_quality=90)
_tix = {cid: i for i, cid in enumerate(_thumb_ids)}
def thumb_html(cid, size=44):
    i = _tix.get(cid)
    if i is None: return f'<span class="th" style="--s:{size}px" aria-hidden="true">{E((_canon.get(cid) or {}).get("icon") or "🃏")}</span>'
    return f'<span class="th img" style="--s:{size}px;--x:{i % cols};--y:{i // cols}" aria-hidden="true"></span>'

# 7) 🎴 Cards: the list inline (CARDS), each card's level table, flavour and fights in lazy/cards-detail.json (fetched when a card first opens).
_sk_names = {s['k']: [s['l'], s['i']] for s in CD['skills']}
_flag = {f['id']: f for f in FLAGS.get('artFlags', [])}
_fights = {}
for m in CD['maps']:
    for f in m['fights']:
        for cid in f['deck']: _fights.setdefault(cid, []).append([m['num'], m['name'], f['key'], f['name']])
_used_sk = set()
def _sp(c): return ', '.join(c['sp']) if isinstance(c['sp'], list) else (c['sp'] or '')
cards_list, cards_detail = [], {}
for c in LIVE:
    ks = [k for k in c['ks'] if k in _sk_names]; _used_sk.update(ks)
    l0 = c['lv'][0] if c['lv'] else [c['b'], 0, 0, []]
    ar = (_canon.get(c['id']) or {}).get('artReview') or {}
    x = {'id': c['id'], 'n': c['n'], 'i': c['i'], 'r': c['r'], 'sp': _sp(c), 'an': c['an'], 'src': c['src'], 'om': c['om'], 'ml': c['ml'], 'pk': c['pk'], 'b': c['b'],
         'a': l0[1], 'h': l0[2], 'c': c['c'], 'w': c['w'], 'ks': ks, 'u1': c.get('u1'), 'u10': c.get('u10'), 'bst': c.get('bst'), 't': _tix.get(c['id'], -1)}
    if c['tok']: x['tok'] = 1
    if c['un']: x['un'] = 1
    if c['id'] in _flag: x['af'] = 1
    elif ar.get('status') == 'rejected' and not ar.get('art'): x['af'] = 2
    cards_list.append(x)
    det = {'lv': c['lv'], 'fl': c['fl'], 'ar': c['ar'], 'f': _fights.get(c['id'], [])[:30], 'nf': len(_fights.get(c['id'], []))}
    _cn = (_canon.get(c['id']) or {}).get('creatorNote') or ''
    if _cn: det['cn'] = ('…' if len(_cn) > 300 else '') + _cn[-300:]  # 2026-12-06 (HUB5Xb): the end of its creatorNote, shown in the Edit mode
    if c['id'] in _flag: det['flag'] = [_flag[c['id']].get('reason') or '', (_flag[c['id']].get('at') or '')[:10]]
    elif ar.get('status') == 'rejected' and not ar.get('art'): det['redo'] = ar.get('reason', '')
    cards_detail[c['id']] = det
_maps_list = [{'id': m['id'], 'num': m['num'], 'name': m['name'], 'side': m['side']} for m in CD['maps'] if m['num'] is not None]
CARDS_JSON = _js({'cols': cols, 'maps': _maps_list, 'skills': {k: v for k, v in _sk_names.items() if k in _used_sk}, 'wants': WANTS, 'flagsPulled': FLAGS.get('pulled'), 'cards': cards_list})
os.makedirs(os.path.join(OUT, 'lazy'), exist_ok=True)
open(os.path.join(OUT, 'lazy', 'cards-detail.json'), 'w', encoding='utf-8').write(json.dumps(cards_detail, ensure_ascii=False, separators=(',', ':')))
SKILLS_HTML, _sk_search = HX.skills(ROOT, CD); SEARCH.extend(_sk_search)

# 7b) The editors (2026-12-06, package HUB5Xb; owner 10-19 17:44: "Where is our balance, monsters, and skills file -> can it be put into the artefact for my
# assessment. Also s.t. i can edit the values"). HUB5X dropped them with their tabs; they come back inside the six tabs with the same db collections and
# document shapes, so tools/hub/apply_skill_costs.js, tools/hub/apply_balance_edits.js and the pull guides keep working:
#   🎴 Cards: a card's detail has an Edit mode (Attack, Health, Wait, skill numbers per level, a note for its creatorNote) -> cardEdits
#   🎴 Cards -> Skills and costs: the cost editor with the measured column and Apply (skill_costs_tab.js) -> skillCosts; the budget constants -> budgetEdits
#   🗺️ Biomes -> Special monsters: the raid, boss and Tower monsters' Attack and Health -> monsterEdits
# SC_SEED is canonical/skill-costs.json without its history notes (the ...Was objects, measuredHow, appliedAt ...; notes cut to 100 characters): 421 KB -> about
# 140 KB, and every card's S and budget read the same (checked against the full table for all 976 cards when this was written). The special monsters' rows
# (about 95 KB) are lazy/monsters.json, fetched when an editor first opens, so index.html stays well under its 1.5 MB.
def _slim_cost(e):
    o = {}
    for k, v in e.items():
        if isinstance(v, (dict, list)): continue
        if isinstance(v, str) and len(v) > 40:
            if k in ('note', 'measuredWhy'): v = v[:100] + '…'
            elif k == 'ownerSet': v = True
            elif k != 'label': continue
        o[k] = v
    return o
_sc_full = json.load(open(os.path.join(ROOT, 'canonical', 'skill-costs.json'), encoding='utf-8'))
_sc_seed = {k: ([_slim_cost(e) for e in v] if k in ('skills', 'triggers', 'actions', 'modifiers') else v) for k, v in _sc_full.items() if k != '_about'}
def _sc_card(d):
    x = {'id': d['id'], 'n': d.get('name', d['id']), 'r': d.get('rarity') or None, 'c': d.get('cost') or 0, 'w': d.get('wait') or 0,
         'a': d.get('attack') or 0, 'h': d.get('health') or 0, 'e': d.get('effects') or {}}
    for f in ('faction', 'basic', 'tutorial', 'quest'):
        if d.get(f): x[f] = 1
    if (d.get('source') or {}).get('kind'): x['k'] = d['source']['kind']
    return x
_sc_cards = [_sc_card(d) for d in CANON if not (d.get('token') or d.get('test') or d.get('hallOfFame') or d.get('baseId') or d.get('field') or d.get('pool'))]
_om_path = os.path.join(ROOT, 'canonical', 'card-obtain-maps.json')
_om = json.load(open(_om_path, encoding='utf-8')).get('maps', {}) if os.path.exists(_om_path) else {}
_cd_om = {c['id']: c.get('om') for c in CD['cards']}
_sm_path = os.path.join(ROOT, 'canonical', 'special-monsters.json')
_sm = json.load(open(_sm_path, encoding='utf-8')) if os.path.exists(_sm_path) else None
def _hb_monsters():
    """The special monsters: every row of canonical/special-monsters.json's groups (package RJ), one key each (the db doc id); as the old Budget & stats tab."""
    if not _sm: return []
    rows = [(k, g['title'], r) for k, g in (_sm.get('groups') or {}).items() for r in g.get('rows', [])]
    ids = {}
    for _, _, r in rows: ids[r['id']] = ids.get(r['id'], 0) + 1
    raids = json.load(open(os.path.join(ROOT, 'canonical', 'raids.json'), encoding='utf-8'))
    rb = {b['id']: b for b in json.load(open(os.path.join(ROOT, 'canonical', 'raid-bosses.json'), encoding='utf-8'))}
    seen, mons = set(), []
    for gk, gt, r in rows:
        where = r.get('node') or ((r.get('partName') or '') + ' · ' + (r.get('scenario') or '')).strip(' ·') or r.get('where') or ''
        key = r['id'] if ids[r['id']] == 1 else (r['id'] + '@' + re.sub(r'[^a-z0-9]+', '-', where.lower()).strip('-'))[:120]
        k0, n = key, 2
        while key in seen: key = f'{k0}-{n}'; n += 1
        seen.add(key)
        src = {'computed': 1}
        if gk == 'brambles':  # a raid part's bramble: the part fight's castleHp in canonical/raids.json
            for rd_ in raids:
                for p in rd_.get('parts', []):
                    if p.get('id') == r.get('part') and 'castleHp' in (p.get('fight') or {}):
                        src = {'file': 'canonical/raids.json', 'path': f"{rd_['id']}.parts[{p['id']}].fight.castleHp", 'now': p['fight']['castleHp']}
        elif gk == 'async' and r['id'] in rb and 'hqHp' in rb[r['id']]:
            src = {'file': 'canonical/raid-bosses.json', 'path': f"{r['id']}.hqHp", 'now': rb[r['id']]['hqHp']}
        sc = r.get('score') or {}; bb = r.get('brBoss') or {}
        stats = dict(r.get('stats') or {})
        if src.get('now') is not None: stats['health'] = src['now']  # a bramble / async boss starts from its file's value today (RJ's run may predate it)
        mons.append({'key': key, 'g': gk, 'gt': gt, 'id': r['id'], 'name': r['name'], 'where': where, 'role': r.get('role') or r.get('kind') or '',
                     'st': stats, 'rj': (r.get('stats') or {}).get('health'), 'sk': r.get('skills') or '', 'S': sc.get('S') or 0, 'mm': sc.get('m') or 1, 'lv': r.get('level') or 1, 'map': r.get('map') or 0,
                     'file': {'equiv': r.get('equivText') or '', 'brP': r.get('brPlayer'), 'brB': bb.get('perCopy') if bb.get('perCopy') is not None else bb.get('inPart'), 'brNote': bb.get('note') or ''},
                     'flag': bool(r.get('flag')), 'why': (r.get('why') or '')[:300], 'src': src})
    return mons
_rw = re.search(r'const RATING_WEIGHT = (\{[^}]*\});', rd('arena_app.js'))
# HB_DATA.cards: each budget card's obtain map (the Base's Map term), from canonical/card-obtain-maps.json, else the built game's cardObtainMap
HB_DATA = {'cards': {x['id']: (_om.get(x['id']) if _om else _cd_om.get(x['id'])) or 0 for x in _sc_cards},
           'monstersGenerated': (_sm or {}).get('generated'), 'obtainMaps': bool(_om),
           'ratingWeight': json.loads(re.sub(r'(\w+):', r'"\1":', _rw.group(1))) if _rw else {}, 'maps': [[m['num'], m['name']] for m in _maps_list if not m['side']]}
open(os.path.join(OUT, 'lazy', 'monsters.json'), 'w', encoding='utf-8').write(_js(_hb_monsters()))
EDIT_INLINE = (f'const SC_SEED = {_js(_sc_seed)};\nconst SC_CARDS = {_js(_sc_cards)};\nconst SC_OBTAIN_MAPS = {_js(_om)};\nconst HB_DATA = {_js(HB_DATA)};\n'
               + rd('bramblewood-budget.js') + '\n' + re.sub(r'^#!.*\n', '', rd('tools', 'skill_costs.js')) + '\n' + _hubdir('skill_costs_tab.js') + '\n' + _hubdir('balance_edit_tab.js'))

# 8) 🎯 Actions: decisions (as before), the balancing line, the open backlog, the last 10 changelog entries; every action-item section in a lazy file.
RD = HX.road(ROOT)
BAL_LINE = HX.road_line(RD)
_open = HX.open_items(ROOT, md_html)
_n_open = sum(len(x) for _, x in _open)
for k, (t, it) in enumerate(_open):
    SEARCH.append(['Action items', t, f'{len(it)} open', _txt(' '.join(it))[:3000], {'tab': 'actions', 'el': f'todo-{k}'}])
_todo = ''.join(f'<li class="todo-s" id="todo-{k}"><span class="todo-t">{E(t)}</span><ul>' + ''.join(f'<li>{x}</li>' for x in it) + '</ul></li>' for k, (t, it) in enumerate(_open))
import review_block as RVB  # 2026-12-14 (REVIEW1): the Actions tab's review block
_rv_html, _rv_search = RVB.build(ROOT, OUT, DECISIONS, E, _txt); SEARCH.extend(_rv_search)
_ai_date = HX.git_date(ROOT, 'docs/action-items.md')
_built = datetime.date.today().isoformat()
actions_html = (
  '<div class="act" data-nofold><div class="dec-head"><h2>🎯 Actions</h2>'
  f'<p>Hub built {_built} · action items changed {E(_ai_date)} · <a href="https://bramblewood-arena.vercel.app" target="_blank" rel="noopener">🎮 Play the live game ↗</a></p>'
  '<p class="act-road"><small>Roadmap:</small> Prototype → <b>Balance (now)</b> → Content and polish → Closed playtest → Open beta → Launch</p></div>'
  f'<p class="act-bal" id="act-bal">⚖️ {E(BAL_LINE)} <a href="#biomes" data-tab="biomes">Per map in 🗺️ Biomes →</a></p>'
  + _rv_html +
  f'<section class="act-s" id="act-dec"><h3 class="act-h">🗳️ Open decisions <small>{len(_open_dec)}</small></h3>'
  '<p class="note">Reply in chat with the id and your choice, e.g. "E1 yes".</p>'
  '<div class="dec-bar"><div class="dec-seg dec-grp" id="decGrp" role="group" aria-label="Decision group"><button data-g="game" aria-pressed="true">🎮 Game <b id="gYETgame"></b></button><button data-g="other" aria-pressed="false">🏗️ Other <b id="gYETother"></b></button></div>'
  '<input type="search" id="decQ" placeholder="Search decisions…" aria-label="Search decisions"></div>'
  '<div id="decList" class="dec-list" aria-live="polite"></div></section>'
  f'<section class="act-s" id="act-todo"><h3 class="act-h">📋 Backlog: open items <small>{_n_open}</small></h3><p class="note">The unchecked lines of docs/action-items.md, newest section first.</p><ul class="todo">{_todo}</ul>'
  '</section></div>')

# 9) 🗺️ Biomes
BIOMES_HTML, _bm_search = HX.biomes(ROOT, CD, RD, WANTS, md_html); SEARCH.extend(_bm_search)

SKP_HTML, _skp_search = HX.skill_premieres(ROOT, CD); SEARCH.extend(_skp_search)  # 2026-12-06 (HUB7): the Biomes tab's Skill premieres view
FIELDS_HTML = HX.field_premieres(CD)  # 2026-12-06 (HUB6): the Biomes tab's Field premieres view

# 10) 🎨 Art: the queue, the Battlefields gallery (BF_DATA, picks in the db collection battlefieldPicks: unchanged since HUBBF1) and the Visual Library.
ART_HTML, _art_search = HX.art_queue(ROOT, CD, FLAGS, md_html, CANON, thumb_html); SEARCH.extend(_art_search)
import battlefields_data as BFD
_BF = BFD.build(ROOT, OUT, [dict(m, sub=m["side"]) for m in _maps_list])
BF_INLINE = f'const BF_DATA = {_js(_BF)};\n' + _hubdir('battlefields_tab.js')
# 2026-12-12 (HUBART1): the new top-level 🎨 Art tab (every kind of art in art/), its data is lazy/artgal.json, its pictures are atlases loaded per sub-tab
import artgal_data as AGD
_ag = AGD.build(ROOT, OUT, [{'id': c['id'], 'n': c['n'], 'om': c['om']} for c in CD['cards']], _maps_list, _BF)
open(os.path.join(OUT, 'lazy', 'artgal.json'), 'w', encoding='utf-8').write(json.dumps(_ag, ensure_ascii=False, separators=(',', ':')))
print('art gallery:', ', '.join(f"{t['id']} {len(t['items'])}" for t in _ag['tabs']))

# 11) ✨ VFX (2026-12-06, HUB6): one page, one list of every effect with three tags (status, type, date added); the rows are lazy/vfx.json (tools/hub/vfx_data.py).
# The Effects Lab and the VFX Playground stay as framed pages opened from the page's buttons.
import vfx_data as VFXD
_vfx_rows, _vfx_cnt = VFXD.build(ROOT)
os.makedirs(os.path.join(OUT, 'lazy'), exist_ok=True)
open(os.path.join(OUT, 'lazy', 'vfx.json'), 'w', encoding='utf-8').write(json.dumps(_vfx_rows, ensure_ascii=False, separators=(',', ':')))
_vfx_sum = ' · '.join(f'<b>{sum(_vfx_cnt.get(s, {}).values())}</b> {s}' for s in VFXD.STATUS_ORDER)
VFX_INLINE = _hubdir('vfx_tab.js')
VFX_HTML = ('<div class="vxs" data-nofold><div class="dec-head"><h2>✨ Effects</h2><p>Every visual effect in one list: ' + _vfx_sum + '. '
  '<b>existing</b> = in the game now, <b>proposed</b> = designed or built in the Lab only (or a moment with no look yet), <b>previous</b> = retired or replaced. Sources: the effects inventory, chips and statuses, the Lab idea tabs, FX45 and the 2026-12-06 proposals.</p>'
  '<p class="vx-frames"><button type="button" class="btn sm" data-view="lab">🔬 Open the Effects Lab</button><button type="button" class="btn sm" data-view="playground">🧪 Open the VFX Playground</button></p></div>'
  '<div class="cd-bar"><input type="search" id="vxQ" placeholder="Search name, id or note" aria-label="Search effects" autocomplete="off"><select id="vxS" aria-label="Status"></select><select id="vxT" aria-label="Type"></select><select id="vxD" aria-label="Date added"></select></div>'
  '<p class="cd-count" id="vxN" role="status" aria-live="polite"></p><ul class="vx-list" id="vxList"></ul><p><button type="button" class="btn" id="vxMore" hidden>Show more</button></p></div>')
VFX_BACK = '<p class="vx-back"><button type="button" class="btn sm" data-view="vfx">← All effects</button></p>'

# 12) 📖 Docs: the index, and each rendered doc as a sub-pane (lazy).
DOCS_HTML, _doc_bodies, _doc_search = HX.docs(ROOT, md_html, anchor, _txt, HX.skill_names(CD)); SEARCH.extend(_doc_search)
DOCS_PANES = ''.join(f'<div class="subpane" data-group="docs" id="doc-{slug}" hidden>' + lazy(f'<article class="doc"><p class="note">{E(f)} · <a href="{HX.GH}{E(f)}" target="_blank" rel="noopener">GitHub ↗</a> · <a href="#docs" data-doc-top>↑ back to the list</a></p>{h}</article>') + '</div>' for slug, f, h in _doc_bodies)

# 13) The page. Six tab buttons; each tab is one or more views (a .panel each, the old ids kept), switched by the view bar show() adds.
HUB_CSS = _hubdir('hub_app.css'); BF_CSS = _hubdir('battlefields_tab.css'); CH_CSS = _hubdir('vfx_tab.css'); SL_CSS = _hubdir('skill_list_tab.css')
AG_CSS = _hubdir('artgal_tab.css'); HB_CSS = _hubdir('balance_edit_tab.css')  # 2026-12-06 (HUB5Xb): the editors' styles (cost editor, budget constants, special monsters, the card Edit mode)
SKV_BTNS = ''.join(f'<button type="button" data-show="{i}" aria-pressed="{"true" if k == 0 else "false"}">{l}</button>' for k, (i, l) in enumerate([('skv-list', '📖 Skill list'), ('skv-costs', '🧮 Costs and budget')]))
HUB_JS = _hubdir('hub_app.js'); AG_JS = _hubdir('artgal_tab.js')
_fonts = os.path.exists(os.path.join(OUT, 'fonts', 'fonts.css'))
FONT_LINK = '<link rel="stylesheet" href="fonts/fonts.css">' if _fonts else '<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet">'
TABS6 = [('actions', '🎯', 'Actions'), ('cards', '🎴', 'Cards'), ('biomes', '🗺️', 'Biomes'), ('gallery', '🎨', 'Art'), ('vfx', '✨', 'VFX'), ('docs', '📖', 'Docs')]
_tabbar = ''.join(f'<button role="tab" id="g-{g}" data-grp="{g}" aria-controls="p-{g}"><span class="tb-i" aria-hidden="true">{i}</span><span class="tb-l">{l}</span></button>' for g, i, l in TABS6)
index = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bramblewood Master Hub</title>
{FONT_LINK}
<script>/* 2026-10-15: theme choice (auto/light/dark) applied before paint */ try{{ const t = localStorage.getItem('hub.theme'); if(t==='light'||t==='dark') document.documentElement.dataset.theme = t; }}catch(e){{}}</script>
<style>{HUB_CSS}</style><style>{SL_CSS}</style><style>{BF_CSS}</style><style>{CH_CSS}</style><style>{HB_CSS}</style><style>{AG_CSS}</style></head><body>
<header><h1>🌿 <span class="h1-l">Bramblewood</span></h1>
<div class="hs" role="search"><input type="search" id="hubQ" placeholder="Search cards, maps, decisions, docs…  ( / )" aria-label="Search the hub" autocomplete="off" aria-controls="hubRes" aria-expanded="false"><div class="hs-res" id="hubRes" role="listbox" hidden></div></div>
<button type="button" class="thm" id="hubTheme" aria-label="Colour theme: auto" title="Colour theme: auto / light / dark">🌓</button></header>
<nav role="tablist" aria-label="Pages" class="tabs6">{_tabbar}</nav>
<main>
<section class="panel" id="p-actions" role="tabpanel" aria-labelledby="g-actions">{actions_html}</section>
<section class="panel" id="p-cards" role="tabpanel" aria-labelledby="g-cards" hidden><div class="cds" data-nofold>
<div class="dec-head"><h2>🎴 Cards</h2><p id="cdLead"></p></div>
<div class="cd-bar"><input type="search" id="cdQ" placeholder="Name, skill, species, animal…" aria-label="Search cards">
<select id="cdM" aria-label="Map"></select><select id="cdK" aria-label="Skill"></select></div>
<p class="cd-count" id="cdN" aria-live="polite"></p><div class="cd-list" id="cdGrid"></div></div>
<div class="cd-sheet" id="cdSheet" hidden><div class="cd-scrim" data-close></div><div class="cd-card" role="dialog" aria-modal="true" aria-labelledby="cdTitle"><button class="cd-x" data-close aria-label="Close">✕</button><div id="cdBody"></div></div></div></section>
<section class="panel" id="p-skills" role="tabpanel" aria-labelledby="g-cards" hidden><div class="sks sks-v"><nav class="subtabs" data-group="skv" aria-label="Skills and costs views">{SKV_BTNS}</nav></div>
<div class="subpane" data-group="skv" id="skv-list">{lazy(SKILLS_HTML)}</div>
<div class="subpane" data-group="skv" id="skv-costs" hidden><div class="bal sc" id="scHost" data-nofold><p class="dec-empty">Loading the cost table…</p></div>
<div class="bal hb" id="hbHost" data-nofold><p class="dec-empty">Loading the budget…</p></div></div></section>
<section class="panel" id="p-biomes" role="tabpanel" aria-labelledby="g-biomes" hidden>{lazy(BIOMES_HTML)}</section>
<section class="panel" id="p-skillprem" role="tabpanel" aria-labelledby="g-biomes" hidden>{lazy(SKP_HTML)}</section>
<section class="panel" id="p-fields" role="tabpanel" aria-labelledby="g-biomes" hidden>{lazy(FIELDS_HTML)}</section>
<section class="panel" id="p-monsters" role="tabpanel" aria-labelledby="g-biomes" hidden><div data-nofold><div class="bal hb" id="hbMonHost"><p class="dec-empty">Loading the special monsters…</p></div></div></section>
<section class="panel" id="p-art" role="tabpanel" aria-labelledby="g-biomes" hidden>{lazy(ART_HTML)}</section>
<section class="panel" id="p-battlefields" role="tabpanel" aria-labelledby="g-biomes" hidden><div class="bf" id="bfHost"><p class="dec-empty">Loading the battlefields…</p></div></section>
<section class="panel" id="p-gallery" role="tabpanel" aria-labelledby="g-gallery" hidden><div class="ag" id="agHost" data-nofold><p class="dec-empty">Loading the art…</p></div></section>
<section class="panel" id="p-vfx" role="tabpanel" aria-labelledby="g-vfx" hidden>{VFX_HTML}</section>
<section class="panel fr" id="p-lab" role="tabpanel" aria-labelledby="g-vfx" hidden>{VFX_BACK}<iframe title="Effects Lab" data-src="effects.html"></iframe></section>
<section class="panel fr" id="p-playground" role="tabpanel" aria-labelledby="g-vfx" hidden>{VFX_BACK}<iframe title="VFX Playground" data-src="playground.html"></iframe></section>
<section class="panel" id="p-docs" role="tabpanel" aria-labelledby="g-docs" hidden>{DOCS_HTML}{DOCS_PANES}</section>
</main>
<script>
const DEC = {decisions_json};
(function(){{
  const items = DEC.items || [], esc = s=> String(s||'').replace(/[&<>"]/g, c=> ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}})[c]);
  // 2026-10-29 (package HUBDEC1, owner: separate the meta decisions): sub-tabs by item.group (game / architecture / finance / idea; none = game),
  // each with its own counts, area and type chips. The last sub-tab is remembered in localStorage. 2026-12-06 (HUB5X): inside 🎯 Actions.
  const GROUPS = ['game', 'other'], grpOf = i=> (i.group && i.group !== 'game') ? 'other' : 'game';  // 2026-12-06 (HUB6): two groups, architecture / finance / ideas are 'Other'
  let grp = 'game'; try {{ const g = localStorage.getItem('hubDecGroup'); if(GROUPS.includes(g)) grp = g; }} catch(e) {{}}
  let st = 'YET', q = '';
  const inGrp = ()=> items.filter(i=> grpOf(i)===grp);
  const count = s=> inGrp().filter(i=> i.status===s).length;
  function counts(){{ GROUPS.forEach(g=> {{ const l = items.filter(i=> grpOf(i)===g); document.getElementById('gYET'+g).textContent = l.filter(i=> i.status==='YET').length; }}); }}
  function setGrp(g, keep){{ grp = g; try {{ localStorage.setItem('hubDecGroup', g); }} catch(e) {{}}
    document.querySelectorAll('#decGrp button').forEach(x=> x.setAttribute('aria-pressed', x.dataset.g===g)); counts(); if(!keep) render(); }}
  document.querySelectorAll('#decGrp button').forEach(b=> b.onclick = ()=> setGrp(b.dataset.g));
  document.getElementById('decQ').oninput = e=>{{ q = e.target.value.trim().toLowerCase(); render(); }};
  window.hubFindDecision = id=>{{ const hit = items.find(i=> i.id.toLowerCase()===String(id).toLowerCase()); if(hit && grpOf(hit)!==grp) setGrp(grpOf(hit), true);
    st = 'ALL';
    const inp = document.getElementById('decQ'); inp.value = id; q = id.toLowerCase(); render();
    const card = [...document.querySelectorAll('#decList .dec-card')].find(c=> c.querySelector('.dec-id').textContent.toLowerCase()===q); if(card){{ card.open = true; card.classList.add('flash'); card.scrollIntoView({{block:'start'}}); }} }};
  function render(){{
    const list = inGrp().filter(i=> (st==='ALL' || i.status===st) && (!q || JSON.stringify(i).toLowerCase().includes(q)));
    document.getElementById('decList').innerHTML = list.length ? list.map(i=> `<details class="dec-card ${{i.status==='DONE'?'done':''}}">
      <summary class="dec-top"><span class="dec-id">${{esc(i.id)}}</span><span class="dec-title">${{esc(i.title)}}</span><span class="dec-meta"><span class="dec-tag">${{esc(i.kind)}}</span><span class="dec-tag">${{esc(i.area)}}</span></span></summary>
      ${{i.body ? `<p class="dec-body">${{esc(i.body)}}</p>` : ''}}
      ${{(i.options||[]).length && i.status!=='DONE' ? `<ul class="dec-opts">${{i.options.map(o=> `<li>${{esc(o)}}</li>`).join('')}}</ul>` : ''}}
      ${{i.default && i.status!=='DONE' ? `<p class="dec-def"><b>Default:</b> ${{esc(i.default)}}</p>` : ''}}
      ${{i.outcome ? `<p class="dec-out"><b>Outcome:</b> ${{esc(i.outcome)}}</p>` : ''}}
      <div class="dec-date">Asked ${{esc(i.asked||'—')}}${{i.decided ? ' · decided ' + esc(i.decided) : ''}}</div></details>`).join('') : '<p class="dec-empty">Nothing matches.</p>';
  }}
  setGrp(grp, true); render();
}})();
</script>
<script>const CARDS = {CARDS_JSON};
{HUB_JS}
{BF_INLINE}
{AG_JS}
{VFX_INLINE}
</script>
<script>/* 2026-12-06 (HUB5Xb): the editors (seeds, budget helper, cost model, the cost editor and the budget / card / monster editor) */
{EDIT_INLINE}
</script>
<script>
hub.start();
</script></body></html>'''

# 14) Big blocks live beside the page and are fetched on demand (2026-11-07, HUB4): the search index -> search-index.json; every <template class="lazy">
# over LAZY_MIN bytes -> lazy/<id>.html (stamp() fetches it). The name is the nearest id="" before the template, so a republish changes only what changed.
LAZY_MIN = 8000
open(os.path.join(OUT, 'search-index.json'), 'w', encoding='utf-8').write(_js(SEARCH))
_stubs = []; _used = set()
_leaf = re.compile(r'<template class="lazy">((?:(?!<template class="lazy").)*?)</template>', re.S)
def _take(m):
    body = m.group(1)
    if len(body.encode('utf-8')) < LAZY_MIN: return m.group(0)
    ids = re.findall(r'\sid="([\w.-]+)"', m.string[max(0, m.start() - 600):m.start()]) or re.findall(r'\sid="([\w.-]+)"', body[:400]) or ['lz']
    name = ids[-1]; n = name; k = 2
    while n in _used: n = f'{name}-{k}'; k += 1
    _used.add(n); open(os.path.join(OUT, 'lazy', n + '.html'), 'w', encoding='utf-8').write(body)
    _stubs.append(f'<template class="lazy" data-src="lazy/{n}.html"></template>'); return f'\x00LZ{len(_stubs) - 1}\x00'
while True:
    new_index = _leaf.sub(_take, index)
    if new_index == index: break
    index = new_index
for _i, _st in enumerate(_stubs): index = index.replace(f'\x00LZ{_i}\x00', _st)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(index)
n = sum(len(fs) for _, fs in [(0, fs) for _, _, fs in os.walk(OUT)])
print('hub files:', n, '· index.html', round(len(index.encode('utf-8')) / 1024), 'KB · search', round(len(_js(SEARCH).encode('utf-8')) / 1024), 'KB')
