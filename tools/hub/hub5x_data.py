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
def skill_premieres(root, cd):
    """One row per map in road order (side maps under their map): the skills that premiere here (skdist2 0-20, the plan 21-40; Lord / Signature held apart),
    the skills its cards use that premiered on an earlier map (from the built game's card lists), and its Lord / Signature skills. Names are the game's (SKILL_DEFS label), the data key is a tooltip."""
    SN = skill_names(cd)
    # 2026-12-13 (CONSIST1): the premieres are the owner's Maps 0-40 table by map id (canonical/map-skills.json featured; was skdist2 by FIELD3-era numbers)
    ms, keyof = _featured(root, SN)
    feat = {mid: [(lab, keyof(lab)) for lab in (e.get('featured') or [])] for mid, e in ms.items()}
    by_map, lnames, lkeys = classes(root, SN); lnames |= {'forgedblade'}
    norm = lambda x: re.sub(r'[^a-z]', '', x.lower())
    mains = sorted([m for m in cd['maps'] if not m['side'] and m['num'] is not None and 0 <= m['num'] <= 40], key=lambda m: m['num'])
    sides = [m for m in cd['maps'] if m['side'] and m['num'] is not None and 0 <= m['num'] <= 40 and m['id'] != 'mtut']
    order = []
    for m in mains: order += [(m, False)] + [(sd, True) for sd in sorted([sd for sd in sides if sd['num'] == m['num']], key=lambda sd: sd['name'])]
    held_k = lambda k, lab='': norm(k) in lkeys or (lab and norm(lab) in lnames)
    first = {}   # data key -> index in the road order of the map (side maps count with their map's number) it premieres on
    for mid in sorted(feat, key=lambda x: ms[x].get('number') if ms[x].get('number') is not None else 999):
        for lab, k in feat[mid]:
            if k and not held_k(k, lab) and ms[mid].get('number') is not None: first.setdefault(k, ms[mid]['number'])
    cardks = {}
    for c in cd['cards']:
        if c.get('ml') and not c['test'] and not c['tok']: cardks.setdefault(c['ml'][1], set()).update(k for k in c['ks'] if k in SN)
    chip = lambda nm, key='': f'<span class="bm-chip"{(" title=" + chr(34) + "data key: " + E(key) + chr(34)) if key else ""}>{E(nm)}</span>'
    rows, search = [], []
    for m, sub in order:
        n = m['num']; prem, plan = [], []
        if not sub:
            for lab, k in feat.get(m['id'], []):
                if not held_k(k, lab): prem.append(chip(SN.get(k, lab) if k else lab, k))
        mine = {k for k in cardks.get(m['id'], set()) if first.get(k, 99) < n or (sub and first.get(k, 99) <= n)}
        old = [chip(SN[k], k) for k in sorted(mine, key=lambda k: SN[k].lower())]
        ls = '' if sub else ' '.join(f'<span class="bm-chip" title="data key: {E(ky)}">{E(nm)} <small>{ic}</small></span>' for ic, nm, ky in by_map.get(n, []))
        none = '<span class="bm-none">none</span>'
        rows.append(f'<tr{" class=\"fp-side\"" if sub else ""}><td><b>{E(m["icon"])} {E(m["name"])}</b> <small>{n}{"s" if sub else ""}</small></td>'
                    f'<td>{" ".join(prem + plan) or none}</td><td>{" ".join(old) or none}</td><td>{ls or none}</td></tr>')
        search.append(['Biome', f'Skill premieres, Map {n}: {m["name"]}', '', ' '.join(SN[k] for k in mine), {'tab': 'skillprem'}])
    return ('<div class="fps" data-nofold><div class="dec-head"><h2>✨ Skill premieres</h2><p>One row per map in road order (side maps under their map): the skills that appear for the first time there, '
            'the skills its cards use that came from earlier maps, and its 👑 Lord / ✒️ Signature skills (held out of the premieres). Names are the ones the game shows; hover a name for its data key. '
            'The premieres are the owner\'s Maps 0-40 table (canonical/map-skills.json, featured skills).</p></div>'
            '<div class="bm-tw"><table class="sk-t fp-t"><thead><tr><th>Map</th><th>Premiere here</th><th>Existing (from earlier maps)</th><th>👑 Lord / ✒️ Signature</th></tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div></div>'), search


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
    return '<div class="dcs" data-nofold>' + head + '<div id="dcList">' + ''.join(rows) + '</div></div>', bodies, search
