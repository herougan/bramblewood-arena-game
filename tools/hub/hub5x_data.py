"""The six-tab hub's panels, built from the repo at every hub build (2026-12-06, package HUB5X; owner 12-06 02:53: "condense the master hub by
1) dropping things irrelevant now. 2) fusing things into one tab. I expect 5-7 tabs only"; 12-05 21:17: "action items, card design, biome design are
the core things i want to see ... then one page for art related and one for vfx related"). build_hub.py imports this; nothing here writes a file.

  road(root)                 the latest full road measure (docs/balance/skirmish-pass-*.jsonl, newest commit with 100+ road fights): totals and per map
  plan(root)                 docs/design/biome2-2026-12-05.md's lineup (zone, verdict, signature animals, themes) and lighting (run, palette, home light)
  open_items(root, md)       the unchecked "- [ ]" lines of docs/action-items.md under their section titles
  biomes(root, cd, rd, wants, md)   the 🗺️ Biomes rows: Maps 0-40 and their side maps
  art_queue(root, cd, flags, md)    the 🎨 Art queue: owner art flags, the redo list, prompts, open art items, cards without art, map art
  skills(root, cd)           the Skills and costs view: every skill, its text, cost, range, carriers and first map; triggers and actions
  docs(root, md, anchor, txt)       the 📖 Docs index and the docs it renders
Text from markdown goes through md (Python-Markdown, escaped); every other string is html-escaped here. No raw tags from the docs."""
import json, re, os, re, subprocess, html as H

E = lambda s: H.escape('' if s is None else str(s))
GH = 'https://github.com/herougan/bramblewood-arena-game/blob/main/'
PLAN_F = 'docs/design/biome2-2026-12-05.md'
PLAN_C = 'docs/design/biome2c-2026-12-06.md'
PROMPT_DOCS = ['docs/design/biome2c-2026-12-06.md', 'docs/design/skdist3-2026-12-05.md']
SKD = 'docs/design/skdist2-2026-12-03.json'
MSK = 'canonical/map-skills.json'   # 2026-12-13 (CONSIST1): the Biomes rows' first-time skills (the owner's Maps 0-40 table)


def _git(root, *a):
    try: return subprocess.run(['git', *a], cwd=root, capture_output=True, text=True, timeout=120).stdout
    except Exception: return ''


def git_date(root, rel):
    return _git(root, 'log', '-1', '--format=%cs', '--', rel).strip() or 'uncommitted'


def plain(s):
    """Markdown cell -> plain text (bold, code and links dropped; escaped later)."""
    s = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', s or '')
    return re.sub(r'\s+', ' ', s.replace('**', '').replace('`', '').replace('*', '')).strip()


# ---------- road measure ----------
def road(root):
    """The newest committed skirmish_pass measure that holds 100+ road-curve fights (a full road check, not a one-round re-measure).
    2026-12-16 (SHRINK2): a file's date is the commit that first added it (plain or .gz twin), so gzipping or re-adding it later cannot
    reorder the measures; old measures are .jsonl.gz and are read as such."""
    import gzip
    log = _git(root, 'log', '--name-only', '--format=@%ct %cs', '--', 'docs/balance/skirmish-pass-*.jsonl', 'docs/balance/skirmish-pass-*.jsonl.gz')
    first, cur = {}, None
    for ln in log.split('\n'):
        ln = ln.strip()
        if not ln: continue
        if ln.startswith('@'): cur = ln[1:].split(); continue
        first[ln[:-3] if ln.endswith('.gz') else ln] = (int(cur[0]), cur[1])   # newest first: the last write is the oldest commit
    for ln, (ct, date) in sorted(first.items(), key=lambda kv: (kv[1][0], kv[0]), reverse=True):
        p = os.path.join(root, ln)
        op = open if os.path.exists(p) else (gzip.open if os.path.exists(p + '.gz') else None)
        if not op: continue
        rows = [json.loads(l) for l in op(p if op is open else p + '.gz', 'rt', encoding='utf-8') if l.strip()]
        curve = [r for r in rows if r.get('curve') and not r.get('endless')]
        if len(curve) >= 100: return _road_stats(ln, date, curve)
    return None


def _road_stats(f, date, rows):
    gap = lambda r: r['win'] - r['target']
    def tot(rs):
        return {'n': len(rs), 'band': sum(1 for r in rs if r.get('green') == 'green'), 'w10': sum(1 for r in rs if abs(gap(r)) <= 10), 'b20': sum(1 for r in rs if abs(gap(r)) > 20)}
    by = {}
    for r in rows: by.setdefault(r['map'], []).append(r)
    maps = {}
    for m, rs in by.items():
        t = tot(rs); t['gap'] = int(round(sum(gap(r) for r in rs) / len(rs))); t['abs'] = sum(abs(gap(r)) for r in rs) / len(rs)
        t['no'] = rs[0]['mapNo']; t['name'] = rs[0]['mapName']; t['side'] = bool(rs[0].get('side'))
        t['fights'] = [[r['code'], r.get('name', ''), r['win'], r['target'], r.get('lo'), r.get('hi'), r.get('green') == 'green'] for r in sorted(rs, key=lambda r: (str(r['code'])))]
        maps[m] = t
    m20 = [r for r in rows if r['mapNo'] <= 20]; m40 = [r for r in rows if r['mapNo'] <= 40]
    worst = sorted([v for v in maps.values() if v['no'] <= 20], key=lambda v: -v['abs'])[:3]
    worst_main = sorted([v for v in maps.values() if v['no'] <= 20 and not v['side']], key=lambda v: -v['abs'])[:3]   # 2026-12-16 (AGENT2-S2): checkin.py
    return {'file': f, 'tag': os.path.basename(f)[len('skirmish-pass-'):-len('.jsonl')], 'date': date, 'games': rows[0].get('games'),
            't20': tot(m20), 'main20': tot([r for r in m20 if not r.get('side')]), 'side20': tot([r for r in m20 if r.get('side')]),
            'worst_main': [[w['name'], w['no'], int(w['gap'])] for w in worst_main], 't40': tot(m40), 'maps': maps, 'worst': [[w['name'], w['no'], int(w['gap'])] for w in worst]}


def road_line(rd):
    if not rd: return 'No road measure found in docs/balance.'
    a, b = rd['t20'], rd['t40']
    w = ', '.join(f'{n} ({no}) {g:+d}' for n, no, g in rd['worst'])
    return (f'Road ({rd["tag"]}, {rd["date"]}, {rd["games"]} games a fight): Maps 0-20 {a["band"]} in band · {a["w10"]} within 10 · {a["b20"]} beyond 20 of {a["n"]}; '
            f'Maps 0-40 {b["band"]} · {b["w10"]} · {b["b20"]} of {b["n"]}. Worst on 0-20: {w}.')


# ---------- BIOME2 plan tables ----------
def _section(t, start, end=None):
    a = t.find(start)
    if a < 0: return ''
    b = t.find(end, a + len(start)) if end else -1
    return t[a:b if b > 0 else len(t)]


def _cells(ln):
    return [c.strip() for c in ln.strip().strip('|').split('|')]


def plan(root):
    p = os.path.join(root, PLAN_F)
    if not os.path.exists(p): return {}, {}
    t = open(p, encoding='utf-8').read()
    lineup, group = {}, ''
    for ln in _section(t, '## 2.', '## 3.').split('\n'):
        if not ln.startswith('|'): continue
        c = _cells(ln)
        if len(c) < 4 or set(c[0]) <= set('-: '): continue
        if c[0].startswith('**') and not any(c[1:]): group = plain(c[0]); continue
        m = re.match(r'^\**(\d+)(?:-(\d+))?\**$', c[0])
        if not m: continue
        zone = plain(c[1]); desc = zone.split(': ', 1)[1] if ': ' in zone else ''
        row = {'group': group, 'zone': zone, 'desc': desc, 'verdict': plain(c[2]), 'sig': plain(c[3]), 'themes': plain(c[4]) if len(c) > 4 else ''}
        for n in range(int(m.group(1)), int(m.group(2) or m.group(1)) + 1): lineup[n] = row
    light = {}
    for ln in _section(t, '## 3.', '## 4.').split('\n'):
        if not ln.startswith('|'): continue
        c = _cells(ln)
        m = re.match(r'^([A-L]) (\d+)(?:-(\d+))?$', c[0]) if c else None
        if not m or len(c) < 5: continue
        run = {'run': c[0], 'season': plain(c[1]), 'key': plain(c[2]), 'weather': plain(c[3])}
        homes = {}
        for part in plain(c[4]).split(' · '):
            mm = re.match(r'^(\d+) (.*)$', part.strip())
            if mm: homes[int(mm.group(1))] = mm.group(2)
        for n in range(int(m.group(2)), int(m.group(3) or m.group(2)) + 1): light[n] = dict(run, home=homes.get(n, ''))
    return lineup, light


# ---------- action items ----------
def open_items(root, md):
    """[(section title, [item html])] for the unchecked lines, file order (newest section first)."""
    out, cur = [], None
    for ln in open(os.path.join(root, 'docs', 'action-items.md'), encoding='utf-8').read().split('\n'):
        if ln.startswith('## '): cur = [ln[3:].strip(), []]; out.append(cur); continue
        m = re.match(r'^\s*- \[ \] (.*)$', ln)
        if m and cur: cur[1].append(re.sub(r'^<p>|</p>$', '', md(m.group(1)).strip()))
    return [(t, it) for t, it in out if it]


# ---------- Biomes ----------
DN = {'cycle': ('🌗', 'day and night cycle'), 'night': ('🌙', 'always night'), 'off': ('🕳️', 'no day or night (no sky)'), 'day': ('☀️', 'always day')}


def _chips(xs, cls='bm-chip'):
    return ''.join(f'<span class="{cls}">{E(x)}</span>' for x in xs) or '<span class="bm-none">none</span>'


def _road_cell(t):
    if not t: return '<p class="bm-none">Not in the road measure.</p>'
    rows = ''.join(f'<tr class="{"ok" if ok else ("bad" if abs(w - tg) > 20 else "mid")}"><td>{E(code)}</td><td>{E(nm)}</td><td class="n">{w}</td><td class="n">{tg}</td><td class="n">{round(w - tg):+d}</td></tr>'
                   for code, nm, w, tg, lo, hi, ok in t['fights'])
    return (f'<p><b>{t["band"]}</b> of {t["n"]} in band · {t["w10"]} within 10 · {t["b20"]} beyond 20 · mean gap {t["gap"]:+d}</p>'
            f'<div class="bm-tw"><table class="bm-rt"><thead><tr><th>Fight</th><th>Name</th><th>Win %</th><th>Target</th><th>Gap</th></tr></thead><tbody>{rows}</tbody></table></div>')


def _pill(t):
    if not t: return '<span class="bm-pill">no measure</span>'
    cls = 'bad' if t['b20'] else ('ok' if t['band'] == t['n'] else 'mid')  # green: every fight in its band; red: one 20+ off
    return f'<span class="bm-pill {cls}" title="road fights in band of all">{t["band"]}/{t["n"]}</span>'


SKC = 'docs/design/skill-classes-2026-12-06.json'
def skill_names(cd):  # 2026-12-06 (HUB7, owner 13:32: "What does the skill Overwhelm do?"): the player-facing name per data key, as the game shows it (SKILL_DEFS label)
    return {s['k']: s['l'] for s in cd['skills']}


def classes(root, sn):
    """(map -> [(icon, shown name, key)], normalised names held apart, normalised data keys held apart) from the Lord / Signature file."""
    by_map, names, keys = {}, set(), set()
    if os.path.exists(os.path.join(root, SKC)):
        kc = json.load(open(os.path.join(root, SKC), encoding='utf-8'))
        for kind, icon in (('lord', '👑 Lord'), ('signature', '✒️ Signature')):
            for e in kc.get(kind, []):
                mm = re.findall(r'Map (\d+)', e['why']); names.add(re.sub(r'[^a-z]', '', e['name'].lower())); keys.add(re.sub(r'[^a-z]', '', e['id'].lower()))
                if mm: by_map.setdefault(int(mm[-1]), []).append((icon, sn.get(e['id']) or e['name'], e['id']))
    return by_map, names, keys


def _featured(root, SN):
    """2026-12-13 (CONSIST1): the owner's Maps 0-40 table (canonical/map-skills.json, by map id) and a featured name -> data key reader (the game's labels)."""
    ms = json.load(open(os.path.join(root, MSK), encoding='utf-8'))['maps'] if os.path.exists(os.path.join(root, MSK)) else {}
    inv = {}
    for k, v in SN.items(): inv.setdefault(v.lower(), k)
    def keyof(label):
        l = re.sub(r'\s*\(.*\)\s*$', '', label).strip().lower()
        return inv.get(l) or inv.get(l + 's') or inv.get(l[:-1] if l.endswith('s') else l) or ''
    return ms, keyof


def biomes(root, cd, rd, wants, md):
    import skill_list_data as SLD
    SN = skill_names(cd)
    lineup0, light = plan(root)
    # 2026-12-13 (CONSIST1, owner 12-13 22:34 "make sure to update everything, e.g. biomes"): the rows follow the game's order (MAPS3). The first-time
    # skills are the owner's Maps 0-40 table (canonical/map-skills.json featured, by map id; was skdist2's lists by the FIELD3-era map numbers) with
    # the map's list cards that carry each; BIOME2's lineup (zone, description) is matched by the map's name, not its old number, and its zone
    # headings (old order) are left out.
    ms, keyof = _featured(root, SN)
    lists = (json.load(open(os.path.join(root, 'canonical', 'map-pools.json'), encoding='utf-8')).get('maps') or {})
    cname = {c['id']: c['n'] for c in cd['cards']}; cks = {c['id']: set(c.get('ks') or []) for c in cd['cards']}
    bynm = {}
    for row0 in lineup0.values(): bynm.setdefault(row0['zone'].split(':', 1)[0].strip().lower(), row0)
    lineup = {m['id']: bynm.get(m['name'].lower(), {}) for m in cd['maps']}
    counts = {}
    for c in cd['cards']:
        if c.get('ml') and not c['test'] and not c['tok']: counts[c['ml'][1]] = counts.get(c['ml'][1], 0) + 1
    rmaps = (rd or {}).get('maps', {})
    mains = sorted([m for m in cd['maps'] if not m['side'] and m['num'] is not None and 0 <= m['num'] <= 40], key=lambda m: m['num'])
    sides = [m for m in cd['maps'] if m['side'] and m['num'] is not None and 0 <= m['num'] <= 40 and m['id'] != 'mtut']

    # 2026-12-06 (HUB6b, owner: "an additional (one) column just for them"): Lord and Signature skills (docs/design/skill-classes-2026-12-06.json) sit in their own entry per map, out of the premieres
    ls_by_map, ls_names, _ = classes(root, SN)
    ls_names |= {'forgedblade'}   # the survey's name for forgeWeapon
    held = lambda label: re.sub(r'[^a-z]', '', label.lower()) in ls_names
    def prem(mid):
        e = ms.get(mid) or {}; items, words = [], []
        ph = [str(x.get('name', '') if isinstance(x, dict) else x).lower() for x in e.get('placeholders') or []]
        for lab in e.get('featured') or []:
            if held(lab): continue
            k = keyof(lab); car = [cname.get(c, c) for c in (lists.get(mid) or {}).get('cards', []) if k and k in cks.get(c, ())]
            tag = 'featured' + (', placeholder' if any(x.startswith(lab.lower()) for x in ph) else '') + ('' if car or not k else ', no carrier yet')
            items.append(SLD._chip(SN.get(k, lab) if k else lab, tag, 'new', car, key=k)); words += [lab] + car
        return (f'<ul class="sl-ps">{"".join(items)}</ul>' if items else '<span class="bm-none">no featured skills</span>'), words

    def row(m, sub=False):
        n = m['num']; L = lineup.get(m['id'], {}) if not sub else {}; li = light.get(n, {}) if not sub else {}
        name = m['name'] if not (m['name'] == 'Reserved' and L) else (L.get('group', '').split('. ', 1)[-1] + ' (being built)')
        dn = DN.get(m['dn'], ('', m['dn']))
        t = rmaps.get(m['id'])
        pw, pwords = prem(m['id']) if not sub else ('', [])
        wl = wants.get(m['id'], [])
        nf = len(m['fights'])
        sumline = ' · '.join(x for x in [L.get('desc', ''), f'{dn[0]} {dn[1]}', f'{nf} fight{"s" if nf != 1 else ""}' if nf else 'no fights yet'] if x)
        hay = ' '.join([str(n), name, L.get('zone', ''), L.get('sig', ''), L.get('themes', ''), ' '.join(m['pool'])] + pwords).lower()
        # 2026-12-06 (HUB6): a row keeps its two most important facts; light, day and night, fields, signature animals, themes, verdict and card wants left the build
        dl = []
        if not sub: dl.append(('First-time skills', pw))
        if not sub and ls_by_map.get(n): dl.append(('Lord / Signature', '<ul class="sl-ps">' + ''.join(f'<li class="sl-p"><b title="data key: {E(ky)}">{E(nm)}</b> <small>{ic}</small></li>' for ic, nm, ky in ls_by_map[n]) + '</ul>')); pwords += [nm for ic, nm, ky in ls_by_map[n]]
        dl.append(('Road balance', _road_cell(t)))
        body = ''.join(f'<dt>{k}</dt><dd>{v}</dd>' for k, v in dl)
        go = E(json.dumps({'tab': 'cards', 'map': m['id']}))
        return (f'<details class="bm{" bm-side" if sub else ""}" id="bm-{E(m["id"])}" data-hay="{E(hay)}"><summary><span class="bm-n">{n}{"s" if sub else ""}</span>'
                f'<span class="bm-t"><b>{E(m["icon"])} {E(name)}</b><small>{"side map · " if sub else ""}{E(sumline)}</small></span>{_pill(t)}</summary>'
                f'<div class="bm-b">{("<p class=bm-blurb>" + E(m["blurb"]) + "</p>") if m["blurb"] else ""}<dl class="bm-g">{body}</dl>'
                f'<p><a href="#cards" data-go="{go}">🎴 Cards on this map list ({counts.get(m["id"], 0)}) →</a></p></div></details>'), hay, name

    out, search, last_group = [], [], None
    for m in mains:
        h, hay, name = row(m); out.append(h)
        search.append(['Biome', f'Map {m["num"]}: {name}', lineup.get(m['id'], {}).get('desc', ''), hay, {'tab': 'biomes', 'el': 'bm-' + m['id']}])
        for s in sorted([s for s in sides if s['num'] == m['num']], key=lambda s: s['name']):
            h, hay, name = row(s, True); out.append(h)
            search.append(['Biome', f'{name} (side map of {m["num"]})', '', hay, {'tab': 'biomes', 'el': 'bm-' + s['id']}])
    head = (f'<div class="dec-head"><h2>🗺️ Biomes</h2><p>Maps 0-40 and their side maps, one row each: the skills that premiere there and the road balance. Tap a row to open it.</p>'
            f'<p class="note">Road: {E((rd or {}).get("file", "none"))} ({E((rd or {}).get("date", ""))}). '
            f'First-time skills: the owner\'s Maps 0-40 table, {E(MSK)} ({git_date(root, MSK)}), with the map\'s list cards that carry each.</p></div>'
            '<div class="cd-bar"><input type="search" id="bmQ" placeholder="Filter by map, animal, skill or field" aria-label="Filter biomes" autocomplete="off">'
            '<span id="bmN" class="note" role="status"></span></div>')
    return '<div class="bms" data-nofold>' + head + '<div id="bmList">' + ''.join(out) + '</div></div>', search


# ---------- Field premieres (2026-12-06, HUB6; owner 11:51) ----------
def field_premieres(cd):
    """Table 1: map | fields that premiere here | fields it uses that premiered on an earlier map (road order, side maps under their map).
    Table 2: each field and what it does (the game's FIELD_TEXT, read by card_data.js). Fields come from the game's per-map pools, as the Biomes rows do."""
    ft = cd.get('ftext') or {}
    mains = sorted([m for m in cd['maps'] if not m['side'] and m['num'] is not None and 0 <= m['num'] <= 40], key=lambda m: m['num'])
    sides = [m for m in cd['maps'] if m['side'] and m['num'] is not None and 0 <= m['num'] <= 40 and m['id'] != 'mtut']
    order = []
    for m in mains: order += [(m, False)] + [(s, True) for s in sorted([s for s in sides if s['num'] == m['num']], key=lambda s: s['name'])]
    seen, first, rows = set(), {}, []
    chips = lambda xs: ' '.join(f'<span class="bm-chip">{E(x)}</span>' for x in xs) or '<span class="bm-none">none</span>'
    for m, sub in order:
        pool = list(dict.fromkeys(m['pool'])); new = [f for f in pool if f not in seen]; old = [f for f in pool if f in seen]
        for f in new: first[f] = m['name']
        seen.update(new)
        rows.append(f'<tr{" class=\"fp-side\"" if sub else ""}><td>{"↳ " if sub else ""}<b>{E(m["icon"])} {E(m["name"])}</b> <small>{m["num"]}{"s" if sub else ""}</small></td><td>{chips(new)}</td><td>{chips(old)}</td></tr>')
    def _txt(f):  # exact name, the name without a trailing number (Landslide15), then a name that contains it (Restless -> Restless Sky)
        b = re.sub(r'\d+$', '', f)
        return ft.get(f) or ft.get(b) or next((v for k, v in ft.items() if k.endswith(' ' + b) or k.startswith(b + ' ') and ':' not in k), '')
    ft_rows = ''.join(f'<tr><td><b>{E(f)}</b><br><small>first: {E(first[f])}</small></td><td>{E(_txt(f) or "(no player text in the game)")}</td></tr>' for f in sorted(first))
    return ('<div class="fps" data-nofold><div class="dec-head"><h2>🌦️ Field premieres</h2><p>One row per map in road order (side maps under their map): the fields that appear for the first time there, and the fields it uses that came from earlier maps. '
            'Read from the built game\'s map data, the same source as the Biomes rows.</p></div>'
            '<div class="bm-tw"><table class="sk-t fp-t"><thead><tr><th>Map</th><th>Premiere here</th><th>Existing (from earlier maps)</th></tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div>'
            '<h3>What each field does</h3><p class="note">The game\'s own player text (FIELD_TEXT in arena_app.js).</p>'
            '<div class="bm-tw"><table class="sk-t fp-t"><thead><tr><th>Field</th><th>What it does</th></tr></thead><tbody>' + ft_rows + '</tbody></table></div></div>')

# ---------- Skill premieres (2026-12-06, HUB7; owner 13:32: "add back the list of premier skills per map list") ----------
# 2026-12-24 (HUBPREM1, owner 15:55: "see the skill list with each element w/ diff fonts"): the Premier skills tab (was the Biomes tab's Skill premieres view).
# element -> (legend name, the type treatment in words); the CSS is .pr-<element> in hub_app.css. Colours: the game's --el-* tokens where it has one.
ELEMENTS = [('fire', 'Fire', 'Lilita One'), ('ice', 'Ice', 'Nunito light, small caps, spaced'), ('water', 'Water', 'Nunito italic'),
            ('shock', 'Lightning', 'Baloo, slanted capitals'), ('poison', 'Poison', 'MedievalSharp'), ('acid', 'Acid', 'monospace'),
            ('magic', 'Magic', 'Lilita One, slanted'), ('earth', 'Earth / stone', 'Baloo, small caps'), ('plant', 'Plant', 'Caveat handwriting'),
            ('physical', 'Physical', 'Nunito heavy capitals'), ('light', 'Light', 'serif, spaced'), ('dark', 'Dark', 'serif italic, small caps')]
# the skill family, read from the data key and the game's name (first hit wins), for skills the game gives no element
FAMILY = [('acid', r'acid|corro'), ('poison', r'poison|venom|toxi|miasma'), ('fire', r'fire|flame|burn|immol|chilli|cinder|^heat'),
          ('ice', r'^ice|frost|freez|absolute ?zero|avalanche'), ('shock', r'shock|electric|lightning|spark'), ('water', r'water|^tide|tsunami|wave|^wet|rain ?maker'),
          ('dark', r'dark|nocturnal|desecrat|shadow'), ('light', r'illuminat|diurnal|consecrat|grace'),
          ('earth', r'stone|earth|quarr|mason|petrif|harden|mining|fossil|excavat'), ('plant', r'thorn|bloom|herb|forest|foraging|bramble|^regen|^stem'),
          ('physical', r'arrow|dart|twin ?shot|twin ?strike|pierce|cleave|sweep|bleed|serrated|hemorr')]
DMG_WORD = {'fire': 'fire', 'cold': 'ice', 'lightning': 'shock', 'water': 'water', 'poison': 'poison', 'acid': 'acid', 'magic': 'magic'}


def element(key, name, skill):
    """The element of a skill: the game's own (SKILL_ELEMENT, through card_data.js), else its family by key / name, else the damage type its text deals."""
    if skill.get('el'): return skill['el']
    for el, rx in FAMILY:
        if any(re.search(rx, s.lower()) for s in (key, name) if s): return el
    m = re.search(r'(?<!half )\b(' + '|'.join(DMG_WORD) + r') damage', skill.get('txt') or '')
    return DMG_WORD[m.group(1)] if m else ''


def _alias(root):
    """The table's names the game spells otherwise, from the tool that derives MAP_FOCUS_SKILLS (tools/mapfocus_from_skills_2026_12_13.js)."""
    f = os.path.join(root, 'tools', 'mapfocus_from_skills_2026_12_13.js')
    m = re.search(r'const ALIAS = \{(.*?)\};', open(f, encoding='utf-8').read(), re.S) if os.path.exists(f) else None
    body = re.sub(r'/\*.*?\*/', '', m.group(1), flags=re.S) if m else ''
    return {a or b: k for a, b, k in re.findall(r"(?:'([^']+)'|(\w+)): '(\w+)'", body)}


def el_tokens(root):
    """The game's element colours (--el-*), light and dark, read from arena_template.html."""
    t = open(os.path.join(root, 'arena_template.html'), encoding='utf-8').read(); out = []
    for el, _, _ in ELEMENTS:
        v = re.findall(r'--el-' + el + r':\s*(#[0-9a-fA-F]{3,8})', t)
        if v: out.append((el, v[0], v[1] if len(v) > 1 else v[0]))  # the first is :root (light), the second the dark block
    light = ''.join(f'--el-{e}:{a};' for e, a, _ in out); dark = ''.join(f'--el-{e}:{b};' for e, _, b in out)
    return (f':root{{{light}}}@media (prefers-color-scheme: dark){{:root:not([data-theme="light"]){{{dark}}}}}:root[data-theme="dark"]{{{dark}}}')


DESIGNS = [('Bramblewood designs: round 3 (12-23)', 'https://claude.ai/artifact/8aoMJFiqMBTrGz5PsecyjL'),
           ('Bramblewood designs: the fused canvas', 'https://claude.ai/code/artifact/fdede180-1c2b-40e9-a932-72911b83ae84')]  # 2026-12-24 (HUBPREM1, owner 16:03)
design_links = lambda: ' · '.join(f'<a href="{u}" target="_blank" rel="noopener">{E(n)} ↗</a>' for n, u in DESIGNS)


def premier_skills(root, cd):
    """One row per map of canonical/map-skills.json (Maps 0-40, then 41+): its premier skills (featured; 'added' ones marked as ours) and the owner's
    ride-along (special / lord) skills. Names are the game's; the table's own name follows when it differs."""
    SN = skill_names(cd); ms, keyof = _featured(root, SN); alias = _alias(root)
    by = {s['k']: s for s in cd['skills']}; maps = {m['id']: m for m in cd['maps']}
    same = lambda a, b: re.sub(r'[^a-z]|s$', '', a.lower()) == re.sub(r'[^a-z]|s$', '', b.lower())
    used = set(); search = []

    def chip(label, ours=False):
        bare = re.sub(r'\s*\(.*\)\s*$', '', label).strip()
        k = keyof(bare) or alias.get(bare.lower(), ''); sk = by.get(k, {}); name = SN.get(k, bare)
        el = element(k, name + ' ' + bare if not sk.get('el') else name, sk)
        if el: used.add(el)
        tip = ' '.join(x for x in (sk.get('txt'), f'data key: {k}' if k else '') if x)
        return (f'<span class="pr-sk{" pr-" + el if el else ""}" data-k="{E(k)}" title="{E(tip)}">'
                + (f'<i aria-hidden="true">{E(sk["i"])}</i>' if sk.get('i') else '') + f'<b>{E(name)}</b>'
                + ('' if same(name, bare) else f'<small>{E(bare)}</small>') + ('<sup title="added by us: not in your table">†</sup>' if ours else '') + '</span>'), name

    rows = []
    for mid, e in ms.items():
        m = maps.get(mid, {}); num = e.get('number') if e.get('number') is not None else m.get('num')
        side = e.get('number') is None
        if num is None or (side and not e.get('featured')): continue
        rows.append((0 if num <= 40 else 1, num, side, e.get('name') or m.get('name') or mid, mid, m, e))
    rows.sort(key=lambda r: r[:4])
    none = '<span class="bm-none">none</span>'
    groups = {0: [], 1: []}
    for g, num, side, name, mid, m, e in rows:
        added = {a.lower() for a in e.get('added') or []}
        prem = [chip(x, x.lower() in added) for x in e.get('featured') or []]
        ride, note = [], []
        for x in filter(None, (s.strip() for s in re.split(r'[,;]', e.get('ridesAlong') or ''))):
            if x.lower().endswith('rides along'): note.append(x)
            else: ride.append(chip(x))
        groups[g].append(f'<tr{" class=\"pr-side\"" if side else ""}><th scope="row"><small>{num}{" side" if side else ""}</small> {E(m.get("icon") or "")} {E(name)}</th>'
                         f'<td data-l="Premier">{"".join(c[0] for c in prem) or none}</td><td data-l="Rides along">{"".join(c[0] for c in ride) or none}'
                         + (f' <small class="bm-src">{E("; ".join(note))}</small>' if note else '') + '</td></tr>')
        search.append(['Skill', f'Premier skills, Map {num}: {name}', '', ' '.join(c[1] for c in prem + ride), {'tab': 'premier'}])
    legend = ''.join(f'<li><span class="pr-sk pr-{el}" title="{E(how)}"><b>{E(n)}</b></span></li>' for el, n, how in ELEMENTS if el in used)
    table = lambda title, rs: (f'<h3>{title}</h3><table class="pr-t"><thead><tr><th>Map</th><th>Premier skills</th><th>Rides along</th></tr></thead><tbody>{"".join(rs)}</tbody></table>' if rs else '')
    return ('<div class="pr" data-nofold><div class="dec-head"><h2>✨ Premier skills</h2><p>One row per map: the skills that premiere there, and your special and lord skills riding along. '
            '† = added by us (your card skills the table did not list). Each element has its own colour and lettering; skills with no element are plain. Hover a skill for its rules text.</p>'
            f'<p class="pr-links">🎨 {design_links()}</p></div>'
            f'<ul class="pr-legend" aria-label="Element legend">{legend}</ul>' + table('Maps 0-40', groups[0]) + table('Maps 41 and later', groups[1]) + '</div>'), search


# ---------- Symmetries (2026-12-24, HUBPREM1, owner 16:03: "maybe we can have a subtab to show symmetries and which havent been shown") ----------
# shape -> (column name, the owner's scarcity rank: 1 = most common); Powder is the engine's sixth shape, he gave it no rank
SHAPES = [('arrow', 'Arrow', '1'), ('bolt', 'Bolt', '2'), ('dart', 'Dart', '3'), ('blast', 'Blast', '4'), ('beam', 'Beam', '5'), ('powder', 'Powder', '')]


def _engine_elements(root):
    """skill key -> element of the Darts, Blasts and Powders, read from the engine's own tables; and the damage types (arena_app.js DMG_TYPES)."""
    eng = open(os.path.join(root, 'bramblewood-engine.js'), encoding='utf-8').read()
    norm = {'heat': 'fire', 'cold': 'ice', 'ice': 'ice', 'serrated': 'bleed', 'paralysis': 'stun'}
    def table(name):
        m = re.search(r'const ' + name + r'\s*=\s*\{(.*?)\n?\s*\}[,;]', eng, re.S)
        return m.group(1) if m else ''
    out = {k: norm.get(v, v) for k, v in re.findall(r"(\w+):'(\w+)'", table('SKNEW1_DART'))}
    out.update({k: norm.get(v, v) for k, v in re.findall(r"(\w+)\s*:\s*\{element:'(\w+)'", eng[eng.find('const BOLT_ELEMENTS'):eng.find('const POWDER_KEYS')])})
    blast = re.search(r'const SKNEW1_BLAST = \{(.*?)\}', eng)
    for k, b in re.findall(r"(\w+):'(\w+)'", blast.group(1) if blast else ''):
        if b in out: out[k] = out[b]
    app = open(os.path.join(root, 'arena_app.js'), encoding='utf-8').read()
    m = re.search(r'const DMG_TYPES = \[(.*?)\]', app)
    types = [norm.get(t, t) for t in re.findall(r"'(\w+)'", m.group(1))] if m else []
    return out, types


def _first_premier(root, cd):
    """(data key -> first map number featuring it, [(number, key or name)] of every listing) from canonical/map-skills.json."""
    SN = skill_names(cd); ms, keyof = _featured(root, SN); alias = _alias(root); first, listed = {}, []
    for mid, e in sorted(ms.items(), key=lambda kv: kv[1].get('number') if kv[1].get('number') is not None else 999):
        n = e.get('number')
        if n is None: continue
        for label in e.get('featured') or []:
            bare = re.sub(r'\s*\(.*\)\s*$', '', label).strip(); k = keyof(bare) or alias.get(bare.lower(), '') or bare.lower()
            first.setdefault(k, n); listed.append((n, k))
    return first, listed


def symmetries(root, cd):
    SN = skill_names(cd); by = {s['k']: s for s in cd['skills']}; live = [c for c in cd['cards'] if not (c['tok'] or c['test'] or c.get('un'))]
    carriers = {}
    for c in live:
        for k in c['ks']: carriers.setdefault(k, []).append(c)
    first, listed = _first_premier(root, cd)
    built = lambda k: k in by and not by[k].get('ret')
    mapno = lambda cs: min([c['ml'][0] for c in cs if c.get('ml') and c['ml'][0] is not None], default=None)

    def state(keys, cs):
        """(css class, words) of a built thing: its premier map, else on cards only, else on no card."""
        p = min([first[k] for k in keys if k in first], default=None); n = len(cs); cards = f'{n} card{"" if n == 1 else "s"}'
        if p is not None: return ('ok' if n else 'warn'), f'premier Map {p} · {cards}'
        if n: m = mapno(cs); return 'warn', f'{cards}{f" (from Map {m})" if m is not None else ""}, no premier map'
        return 'gap', 'built, on no card'

    def item(keys, el=''):
        keys = [k for k in keys if built(k)]
        if not keys: return ''
        k = keys[0]; cs = list({c['id']: c for x in keys for c in carriers.get(x, [])}.values()); cls, words = state(keys, cs)
        el = el or element(k, SN[k], by[k]); sk = by[k]
        if len(keys) > 1: words += ' (incl. braced forms)' if any(x.endswith('Grant') for x in keys) else ''
        return (f'<div class="sy-i sy-{cls}"><span class="pr-sk{" pr-" + el if el else ""}" data-k="{E(k)}" title="{E((sk.get("txt") or "") + " data key: " + k)}">'
                + (f'<i aria-hidden="true">{E(sk["i"])}</i>' if sk.get('i') else '') + f'<b>{E(SN[k])}</b></span><small>{words}</small></div>')

    nb = '<span class="sy-no">not built</span>'
    # 1. element x shape, from the engine's tables and the skill registry
    eng_el, types = _engine_elements(root); grid = {}
    for k in by:
        if not built(k): continue
        m = re.match(r'^(?:\w*?)(Arrow|Bolt|Dart|Blast|Powder)$', k) or re.match(r'^(arrow|dart|blast)$', k)
        if not m and k != 'spitfire': continue
        shape = 'bolt' if k == 'spitfire' else m.group(1).lower()
        el = by[k].get('el') or eng_el.get(k) or ('fire' if k == 'spitfire' else element(k, SN[k], by[k]))
        if k == 'arrow': el = 'physical'
        if k.startswith('serrated'): el = 'bleed'
        grid.setdefault((el or 'physical', shape), []).append(k)
    beams = {}
    for c in live:
        for dt in c.get('beam') or []: beams.setdefault({'heat': 'fire', 'cold': 'ice'}.get(dt, dt), []).append(c)
    names = {el: n for el, n, _ in ELEMENTS}; names.update({'physical': 'Plain (physical)', 'decay': 'Decay', 'stone': 'Stone', 'metal': 'Metal', 'bleed': 'Bleed (serrated)', 'sleep': 'Sleep', 'stun': 'Stun (paralysis)'})
    order = list(dict.fromkeys(['physical', 'fire', 'ice', 'water', 'shock', 'poison', 'acid', 'magic'] + types + [el for el, _ in grid]))
    rows, empty, filled, total = [], [], 0, 0
    for el in order:
        if not any((el, s) in grid for s, _, _ in SHAPES) and el not in beams: empty.append(names.get(el, el.title())); continue
        tds = []
        for s, label, rank in SHAPES:
            if s == 'beam':
                cs = beams.get(el)
                if cs:
                    m = mapno(cs); h = f'<div class="sy-i sy-ok"><b>Position Beam</b><small>{E(", ".join(c["n"] for c in cs))}{f" · Map {m}" if m is not None else ""}</small></div>'
                else: h = '<span class="sy-no">no card</span>'
            else:
                h = ''.join(item([k], el if el in names else '') for k in sorted(grid.get((el, s), []))) or nb
            if s != 'powder': total += 1; filled += 'sy-ok' in h or 'sy-warn' in h
            tds.append(f'<td>{h}</td>')
        rows.append(f'<tr><th scope="row"><span class="pr-sk{" pr-" + el if el in dict((a, 1) for a, _, _ in ELEMENTS) else ""}"><b>{E(names.get(el, el.title()))}</b></span></th>{"".join(tds)}</tr>')
    heads = ''.join(f'<th>{n}{f" · {r}" if r else ""}</th>' for _, n, r in SHAPES)
    g1 = ('<h3>Element × shape</h3><p class="note">The number is your scarcity rank (1 = most common; Darts lean physical, Beams magical). Powder is the engine\'s sixth shape, with no rank from you. A beam is a card action that takes any damage type. '
          f'{filled} of {total} ranked cells are on a card.</p><div class="bm-tw"><table class="sy-t sy-grid"><thead><tr><th>Element</th>{heads}</tr></thead><tbody>{"".join(rows)}</tbody></table></div>'
          + (f'<p class="note">No skill or beam of any shape: {E(", ".join(empty))}.</p>' if empty else ''))

    # 2. pairs
    cell = lambda groups: ''.join(item(g) or nb for g in groups) or '<span class="sy-no">–</span>'
    def table(title, note, head, rows):
        return (f'<h3>{title}</h3><p class="note">{note}</p><div class="bm-tw"><table class="sy-t"><thead><tr>{"".join(f"<th>{h}</th>" for h in head)}</tr></thead><tbody>'
                + ''.join(f'<tr><th scope="row">{r}</th>{"".join(f"<td>{cell(g)}</td>" for g in cols)}</tr>' for r, cols in rows) + '</tbody></table></div>')
    pairs = table('Pairs', 'Each side of a pair; its braced forms (the skill that grants other skills in that state) count with it.', ['Pair', 'One side', 'The other side'], [
        ('Flying ↔ Tide', [[['flying']], [['tideGrant', 'tide']]]),
        ('Diurnal ↔ Nocturnal', [[['diurnal', 'diurnalGrant']], [['nocturnal', 'nocturnalGrant']]]),
        ('Twilight (between)', [[['crepuscular', 'crepuscularGrant']], []])])
    # 3. the four x2 / half statuses, by how they arrive
    quad = table('The four quadrants: deals / takes × double / half', 'Permanent = the unit\'s own passive. The other three columns are the timed forms, by trigger.',
        ['Status', 'Permanent (passive)', 'Short: On Hit', 'Short: ⬆️ On Play', 'Short: 💀 On Death'], [
        (f'{s}<small>{d}</small>', [[[p]], [hit], [[a + 'Play']], [[a + 'Death']]]) for s, d, p, a, hit in [
            ('Mighty', 'deals double', 'mighty', 'embolden', ['embolden', 'emboldenHit']), ('Feeble', 'deals half', 'feeble', 'enfeeble', ['enfeeble', 'enfeebleHit']),
            ('Fragile', 'takes double', 'fragile', 'brittle', ['brittle', 'brittleHit']), ('Sturdy', 'takes half', 'sturdy', 'harden', ['harden', 'hardenHit'])]])
    weak = table('Weaken and its mirrors: attack down / up, take more / less × short / long',
        'Short = wears off; long = for good, for the fight, or the unit\'s own. Placed by hand from the rules text (hover a skill). Expose is not here: it now strips hiding.',
        ['Effect', 'Short', 'Long'], [
        ('Attack down', [[['daunt'], ['enfeeble'], ['intimidate']], [['weaken'], ['bludgeon'], ['feeble']]]),
        ('Attack up', [[['inspiring'], ['embolden']], [['sharpen'], ['mighty']]]),
        ('Takes more', [[['brittle'], ['exploit']], [['corrode'], ['fragile']]]),
        ('Takes less', [[['harden']], [['temper'], ['sturdy']]])])

    # 4. new skills per band against his rule
    seen, new = set(), []
    for n, k in listed:
        if k not in seen: seen.add(k); new.append(n)
    mains = [m['num'] for m in cd['maps'] if not m['side'] and m['num'] is not None and m['fights']]  # reserved slots have no fights
    band_rows, flags = [], []
    for name, lo, hi, rule in [('Maps 0-20', 0, 20, ''), ('Maps 21-40', 21, 40, ''), ('Maps 41-60', 41, 60, 'under 1 a map'), ('Maps 61+', 61, 10**6, '3-5 per 20 maps')]:
        nm = sum(1 for x in mains if lo <= x <= hi); nn = sum(1 for x in new if lo <= x <= hi); nl = sum(1 for x, _ in listed if lo <= x <= hi)
        if not nm: band_rows.append(f'<tr><th scope="row">{name}</th><td>0</td><td>0</td><td>0</td><td>–</td><td>–</td><td>{rule or "–"}</td><td>no maps yet</td></tr>'); continue
        avg = nn / nm; per20 = 20 * avg
        over = (lo == 41 and avg >= 1) or (lo == 61 and per20 > 5)
        verdict = '<b class="sy-over">⚠ over</b>' if over else (('within' if not (lo == 61 and per20 < 3) else 'under') if rule else '–')
        span = f' <small>({nm} maps so far)</small>' if hi > max(mains) and lo <= max(mains) else ''
        band_rows.append(f'<tr><th scope="row">{name}{span}</th><td>{nm}</td><td>{nl}</td><td>{nn}</td><td>{avg:.2f}</td><td>{per20:.1f}</td><td>{rule or "–"}</td><td>{verdict}</td></tr>')
    bands = ('<h3>New skills per band</h3><p class="note">From canonical/map-skills.json featured skills on the numbered maps (side maps without a number are left out). '
             '"New" counts a skill only on its first map.</p><div class="bm-tw"><table class="sy-t"><thead><tr><th>Band</th><th>Maps</th><th>Skills listed</th><th>New</th>'
             '<th>New per map</th><th>New per 20</th><th>Your rule</th><th></th></tr></thead><tbody>' + ''.join(band_rows) + '</tbody></table></div>')
    key = ('<p class="sy-key"><span class="sy-i sy-ok">premier map and cards</span><span class="sy-i sy-warn">on cards, no premier map (or the reverse)</span>'
           '<span class="sy-i sy-gap">built, on no card</span><span class="sy-no">not built</span></p>')
    return '<div class="pr sy" data-nofold><div class="dec-head"><h2>🔀 Symmetries</h2><p>What each family has and what is missing, read from the skill registry, the engine and the cards.</p></div>' + bands + key + g1 + pairs + quad + weak + '</div>'


# ---------- Art ----------
def _prompts(root):
    """[(doc, [(name, prompt)])] from the "PixelLab prompts" lists of the newest design docs."""
    out = []
    for f in PROMPT_DOCS:
        p = os.path.join(root, f)
        if not os.path.exists(p): continue
        items, on = [], False
        for ln in open(p, encoding='utf-8').read().split('\n'):
            if 'PixelLab prompts' in ln: on = True; continue
            if on and (ln.startswith('#') or (ln.startswith('|'))): on = False
            if not on: continue
            m = re.match(r'^- \*\*([^*]+?):?\*\*:?\s*(.*)$', ln) or re.match(r'^- ([^:"]+):\s*"?(.*?)"?$', ln)
            if m: items.append((m.group(1).strip().rstrip(':'), m.group(2).strip().strip('"')))
        if items: out.append((f, items))
    return out


def _base_prompt(root):
    p = os.path.join(root, 'docs', 'art-style-prompts.md')
    if not os.path.exists(p): return ''
    sec = _section(open(p, encoding='utf-8').read(), '## Base prompt', '\n## ')
    m = re.search(r'```[a-z]*\n(.*?)```', sec, re.S) or re.search(r'^> ?(.+)$', sec, re.M)
    if m: return m.group(1).strip()
    body = [l for l in sec.split('\n')[1:] if l.strip()]
    return plain(body[0]) if body else ''


def art_queue(root, cd, flags, md, canon, thumb):
    """thumb(id) -> html of the card's thumbnail ('' if none)."""
    by = {c['id']: c for c in canon}
    cards = {c['id']: c for c in cd['cards']}
    parts, search = [], []
    pulled = flags.get('pulled', '?')
    # 1. the owner's art flags (live rows)
    fl = flags.get('artFlags', [])
    li = ''.join(f'<li class="aq-i">{thumb(f["id"])}<span><button type="button" class="cardlink" data-card-open="{E(f["id"])}">{E(f.get("name") or f["id"])}</button>'
                 f'<small>flagged {E((f.get("at") or "")[:10])}</small><span class="aq-why">{E(f.get("reason") or "(no reason given)")}</span></span></li>' for f in fl)
    parts.append(f'<section class="aq"><h3>🚩 Your art flags <small>{len(fl)}</small></h3><p class="note">Your flags in canonical/cards.json (artReview, with the art stamp) plus live rows not folded yet (pulled {E(pulled)}, tools/hub/live_flags.json). A flag hides once the card\'s art changed (the game\'s rule).</p><ul class="aq-l">{li or "<li>None open.</li>"}</ul></section>')
    for f in fl: search.append(['Art', f'Art flag: {f.get("name") or f["id"]}', f.get('at', '')[:10], f.get('reason') or '', {'tab': 'art', 'el': 'aq-flags'}])
    # 2. the redo list in canonical/cards.json (artReview rejected)
    redo = [c for c in canon if (c.get('artReview') or {}).get('status') == 'rejected' and not c['artReview'].get('art')]   # 2026-12-06 (HUB6b): a stamped one is a flag of yours (above)
    li = ''.join(f'<li class="aq-i">{thumb(c["id"])}<span><button type="button" class="cardlink" data-card-open="{E(c["id"])}">{E(c["name"])}</button>'
                 f'<span class="aq-why">{E(c["artReview"].get("reason", ""))}</span></span></li>' for c in redo)
    parts.append(f'<section class="aq"><h3>♻️ Art redo list <small>{len(redo)}</small></h3><p class="note">Cards whose art is marked for a redo in canonical/cards.json (artReview); the reason holds the new subject. The card is already renamed, its picture is still the old creature until redone.</p><ul class="aq-l">{li or "<li>None.</li>"}</ul></section>')
    for c in redo: search.append(['Art', f'Art redo: {c["name"]}', '', c['artReview'].get('reason', ''), {'tab': 'art', 'el': 'aq-redo'}])
    # 2026-12-06 (HUB6): the queue keeps your flags and the redo list; prompts, open art work, map art and cards without art left the build (the files stay)
    parts = [p.replace('<section class="aq">', f'<section class="aq" id="{i}">', 1) for p, i in zip(parts, ['aq-flags', 'aq-redo'])]
    head = ('<div class="dec-head"><h2>🎨 Art queue</h2><p>What needs art next: your flags first, then the redo list. The 🏞️ Battlefields view (your picks) is in the bar above.</p></div>')
    return '<div class="aqs" data-nofold>' + head + ''.join(parts) + '</div>', search


# ---------- Skills and costs ----------
def _cost_txt(s):
    if not s: return ''
    v = s.get('value'); sc = s.get('scale'); pw = s.get('pow')
    if v is None: return ''
    if sc == 'n': return f'{v} × N' + (f'<sup>{pw}</sup>' if pw not in (None, 1) else '')
    return f'{v}'


def skills(root, cd):
    S = json.load(open(os.path.join(root, 'canonical', 'skill-costs.json'), encoding='utf-8'))
    cost = {s['id']: s for s in S.get('skills', [])}; alias = S.get('aliases') or {}
    rng = {k: v for k, v in (S.get('numRange') or {}).items() if isinstance(v, dict)}
    carry, first = {}, {}
    for c in cd['cards']:
        if c['test'] or c['tok'] or c['egg']: continue
        for k in c['ks']:
            carry[k] = carry.get(k, 0) + 1
            if c.get('om') is not None: first[k] = min(first.get(k, 999), c['om'])
    rows, search = [], []
    for s in sorted(cd['skills'], key=lambda s: (-(carry.get(s['k'], 0) > 0), s['l'].lower())):
        k = s['k']; cs = cost.get(k) or cost.get(alias.get(k) if isinstance(alias.get(k), str) else '', None)
        r = rng.get(k); n = carry.get(k, 0); fm = first.get(k)
        hay = f'{s["l"]} {k} {s["cat"]} {s["txt"]}'.lower()
        rows.append(f'<tr data-hay="{E(hay)}" data-on="{1 if n else 0}" data-cat="{E(s["cat"])}"><td>{E(s["i"])}</td><td><b>{E(s["l"])}</b><br><code>{E(k)}</code></td><td>{E(s["cat"])}</td>'
                    f'<td class="sk-txt">{E(s["txt"])}</td><td class="n">{_cost_txt(cs)}{" <small>owner</small>" if cs and cs.get("ownerSet") else ""}</td>'
                    f'<td class="n">{(str(r["min"]) + "-" + str(r["max"])) if r else ""}</td><td class="n">{n or ""}</td><td class="n">{"" if fm is None or fm == 999 else fm}</td></tr>')
        if n: search.append(['Skill', s['l'], f'{s["cat"]} · on {n} cards', s['txt'], {'tab': 'skills', 'sub': 'skv-list', 'el': 'sk-' + k}])
        rows[-1] = rows[-1].replace('<tr ', f'<tr id="sk-{E(k)}" ', 1)
    html = ('<div class="sks" data-nofold><div class="dec-head"><h2>🧮 Skills and costs</h2><p>Every skill the game defines: its text (N is the card\'s number), its budget cost S '
            '(canonical/skill-costs.json: a fixed price, or value × N to the power shown), the sensible range of its number, how many cards carry it and the first map it can be found on. '
            'Skills on cards come first. To change a cost, use the Cost editor view (measured values, Apply); the budget\'s own numbers sit under it (2026-12-06, HUB6: one view).</p></div>'
            '<div class="cd-bar"><input type="search" id="skQ" placeholder="Filter skills" aria-label="Filter skills" autocomplete="off">'
            '<label class="cd-chk"><input type="checkbox" id="skO" checked> on cards only</label><span id="skN" class="note" role="status"></span></div>'
            '<div class="bm-tw"><table class="sk-t sk-main"><thead><tr><th></th><th>Skill</th><th>Kind</th><th>Text</th><th>Cost S</th><th>Range</th><th>Cards</th><th>First map</th></tr></thead><tbody id="skBody">'
            + ''.join(rows) + '</tbody></table></div></div>')
    return html, search


# ---------- Docs ----------
CANON_DOCS_ALL = [
    ('project-state.md', 'Settled rules (damage types, keywords, resources, progression, road, CPU, budget), each with its decision id'),
    ('evaluation-protocol.md', 'PRO / BPRO rules, reference decks, difficulty tolerance, testing procedure'),
    ('feelings.md', 'What a skirmish should make the player feel; the forecast principle'),
    ('style-guideline.md', 'Art direction and the house style'),
    ('art-style-prompts.md', 'The base prompt and the card art prompts'),
    ('lore-bible.md', 'Lore and names'),
    ('progression-plan.md', 'The owner\'s progression definitions (base, skirmish base, packs, faction pool)'),
    ('roadmap-and-backlog.md', 'The long-range roadmap'),
    ('testing-strategy.md', 'How the game is tested'),
    ('effects-catalogue.md', 'Every effect described (the engine decides); large, read on GitHub'),
    ('decisions.md', 'Every owner decision, decided ones included (open ones are in 🎯 Actions); large, read on GitHub'),
    ('workflows/card-data.md', 'Workflow: card data and content'), ('workflows/balance.md', 'Workflow: balance analysis and simulations'),
    ('workflows/art.md', 'Workflow: art generation and visual review'), ('workflows/ui.md', 'Workflow: UI and frontend'),
    ('workflows/engine.md', 'Workflow: engine and backend'), ('workflows/release.md', 'Workflow: testing, debugging, releases'),
    ('workflows/code-quality.md', 'Workflow: the least code that works'),
]
# 2026-12-06 (HUB6, owner: "a human can only keep track of the most important 1-2 items"): two canonical docs, the newest two design docs (the skill survey is pinned first),
# and each rendered doc keeps its first two sections (DOC_KEEP names the two that matter for a doc the owner reads).
CANON_DOCS = CANON_DOCS_ALL[:2]
# 2026-12-06 (coordinator, after HUB6): the two surveys the owner is deciding on stay pinned (SKILLSURVEY1-1/2/3, BIOMESURVEY1-1/2); the skill survey keeps its
# Lord / Signature section (owner 12:31: "don't lose them in the mess"), the biome survey the sections its open decisions point to.
PIN_DOCS = ['docs/design/skillsurvey1-2026-12-06.md', 'docs/design/biomesurvey1-2026-12-06.md', 'docs/design/biome4-2026-12-06.md']  # 2026-12-06: BIOME4-1/2/3 are open too
DOC_KEEP = {'docs/design/skillsurvey1-2026-12-06.md': ['At a glance', 'Lord and Signature skills', '4. Proposed skill-setting per band (broad strokes)', 'Appendix: per map'],  # 2026-12-06 (HUB7, owner 13:32): the per-map appendix is back
            'docs/design/biomesurvey1-2026-12-06.md': ['At a glance', '2. When the factions arrive', '3. Civilised cards (CIV1)'],
            'docs/design/biome4-2026-12-06.md': ['2. The proposed lineup 21-45', '3. The Wandering leader']}
RENDER_MAX = 130000  # docs larger than this are listed with a GitHub link only (decisions.md is 1 MB, the effects catalogue 0.3 MB)
LATEST_N = 3


def _slug(f):
    return re.sub(r'[^\w-]+', '-', re.sub(r'^docs/', '', f)[:-3]).strip('-')


def _trim_md(f, t):
    parts = re.split(r'(?m)^(?=## )', t); head, secs = parts[0], parts[1:]
    keep = DOC_KEEP.get(f)
    chosen = [s for s in secs if any(s[3:].startswith(k) for k in keep)] if keep else secs[:2]
    note = '\n\n*The hub shows the first part of this doc; the rest is on GitHub.*\n' if len(chosen) < len(secs) else ''
    return head + ''.join(chosen) + note


DOC_KEYS = ['overwhelm', 'strangle', 'broodkeeper', 'demolisher']   # data keys the docs use as names (the Lord and the Overwhelm / Stampede spill ...) that are not plain words


def relabel(html, sn):
    """2026-12-06 (HUB7, owner 13:32: "What does the skill Overwhelm do?"): a doc's text shows the game's name for a skill, the data key as a tooltip (text outside tags only)."""
    pat = re.compile(r'\b(' + '|'.join(k.capitalize() for k in DOC_KEYS if k in sn) + r')\b')
    def sub(m):
        k = m.group(1).lower(); return f'<abbr title="data key: {k}">{E(sn[k])}</abbr>'
    return ''.join(x if x.startswith('<') else pat.sub(sub, x) for x in re.split(r'(<[^>]*>)', html))


def docs(root, md, anchor, txt, sn=None, extra=()):
    """(index html, [(slug, title, body html)], search rows)."""
    rows, bodies, search = [], [], []
    latest = [f for f in PIN_DOCS if os.path.exists(os.path.join(root, f))][:LATEST_N]
    for ln in _git(root, 'log', '--name-only', '--format=', '--', 'docs/design/*.md', 'docs/balance/*.md').split('\n'):
        ln = ln.strip()
        if ln and ln not in latest and os.path.exists(os.path.join(root, ln)) and ln.count('/') == 2: latest.append(ln)
        if len(latest) >= LATEST_N: break
    latest += [f for f in extra if f not in latest and f.endswith('.md')]  # 2026-12-14 (HUBACT1): docs the Actions rows link open in the hub
    groups = [('Canonical docs', [('docs/' + f, d) for f, d in CANON_DOCS]), ('Latest design and balance docs', [(f, '') for f in latest])]
    for g, items in groups:
        rows.append(f'<p class="dc-g">{E(g)}</p>')
        for f, desc in items:
            p = os.path.join(root, f)
            if not os.path.exists(p): continue
            t = open(p, encoding='utf-8').read(); size = len(t.encode('utf-8')); slug = _slug(f); t = _trim_md(f, t)
            title = (re.search(r'^# (.+)$', t, re.M) or [None, os.path.basename(f)])[1]
            title = plain(title)
            date = git_date(root, f); render = len(t.encode('utf-8')) <= RENDER_MAX
            if not desc: desc = plain((re.search(r'^(?!#|\||-|\s*$)(.{20,})$', t, re.M) or [None, ''])[1])[:180]
            read = f'<button type="button" class="btn sm" data-show="doc-{slug}" data-doc>Read here</button>' if render else ''
            rows.append(f'<div class="dc-r" data-hay="{E((f + " " + title + " " + desc).lower())}"><div><b>{E(title)}</b><small><code>{E(f)}</code> · {E(date)} · {round(size / 1024)} KB</small>'
                        f'<span class="dc-d">{E(desc)}</span></div><div class="dc-a">{read}<a class="btn sm" href="{GH}{E(f)}" target="_blank" rel="noopener">GitHub ↗</a></div></div>')
            search.append(['Doc', title, f, desc, {'tab': 'docs', 'sub': 'doc-' + slug} if render else {'tab': 'docs'}])
            if render:
                h, secs = anchor(relabel(md(t), sn) if sn else md(t), 'doc-' + slug)
                for sid, st, sx in secs: search.append(['Doc', st, os.path.basename(f), sx[:500], {'tab': 'docs', 'sub': 'doc-' + slug, 'el': sid}])
                bodies.append((slug, f, h))
    head = ('<div class="dec-head"><h2>📖 Docs</h2><p>The current canonical docs and the newest design and balance docs. "Read here" opens a doc below the list; '
            'GitHub shows the file in the repo. Dated history stays in the repo (docs/), not in the hub.</p></div>'
            )
    # 2026-12-24 (HUBPREM1): Biomes (with its Art views) is a page under Docs, no longer a main tab
    head += ('<div class="dc-r dc-page"><div><b>🎨 Design canvases</b><span class="dc-d">' + design_links() + '</span></div></div>'
             '<div class="dc-r dc-page"><div><b>🗺️ Biomes</b><span class="dc-d">Maps 0-40 and side maps, field premieres, special monsters, the art queue and the battlefield picks.</span></div>'
             '<div class="dc-a"><button type="button" class="btn sm" data-view="biomes">Open page</button></div></div>')
    return '<div class="dcs" data-nofold>' + head + '<div id="dcList">' + ''.join(rows) + '</div></div>', bodies, search
