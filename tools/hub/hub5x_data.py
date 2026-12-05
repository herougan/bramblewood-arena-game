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
import json, os, re, subprocess, html as H

E = lambda s: H.escape('' if s is None else str(s))
GH = 'https://github.com/herougan/bramblewood-arena-game/blob/main/'
PLAN_F = 'docs/design/biome2-2026-12-05.md'
PLAN_C = 'docs/design/biome2c-2026-12-06.md'
PROMPT_DOCS = ['docs/design/biome2c-2026-12-06.md', 'docs/design/skdist3-2026-12-05.md']
SKD = 'docs/design/skdist2-2026-12-03.json'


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
    """The newest committed skirmish_pass measure that holds 100+ road-curve fights (a full road check, not a one-round re-measure)."""
    log = _git(root, 'log', '--name-only', '--format=@%cs %h', '--', 'docs/balance/skirmish-pass-*.jsonl')
    date, seen = '', set()
    for ln in log.split('\n'):
        ln = ln.strip()
        if not ln: continue
        if ln.startswith('@'): date = ln[1:].split()[0]; continue
        if ln in seen or not os.path.exists(os.path.join(root, ln)): continue
        seen.add(ln)
        rows = [json.loads(l) for l in open(os.path.join(root, ln), encoding='utf-8') if l.strip()]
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
        t['no'] = rs[0]['mapNo']; t['name'] = rs[0]['mapName']
        t['fights'] = [[r['code'], r.get('name', ''), r['win'], r['target'], r.get('lo'), r.get('hi'), r.get('green') == 'green'] for r in sorted(rs, key=lambda r: (str(r['code'])))]
        maps[m] = t
    m20 = [r for r in rows if r['mapNo'] <= 20]; m40 = [r for r in rows if r['mapNo'] <= 40]
    worst = sorted([v for v in maps.values() if v['no'] <= 20], key=lambda v: -v['abs'])[:3]
    return {'file': f, 'tag': os.path.basename(f)[len('skirmish-pass-'):-len('.jsonl')], 'date': date, 'games': rows[0].get('games'),
            't20': tot(m20), 't40': tot(m40), 'maps': maps, 'worst': [[w['name'], w['no'], int(w['gap'])] for w in worst]}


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


def biomes(root, cd, rd, wants, md):
    import skill_list_data as SLD
    lineup, light = plan(root)
    d = json.load(open(os.path.join(root, SKD), encoding='utf-8')) if os.path.exists(os.path.join(root, SKD)) else {'maps0to20': [], 'plan21to40': []}
    m20 = {m['map']: m for m in d.get('maps0to20', [])}; p40 = {m['map']: m for m in d.get('plan21to40', [])}
    counts = {}
    for c in cd['cards']:
        if c.get('ml') and not c['test'] and not c['tok']: counts[c['ml'][1]] = counts.get(c['ml'][1], 0) + 1
    rmaps = (rd or {}).get('maps', {})
    mains = sorted([m for m in cd['maps'] if not m['side'] and m['num'] is not None and 0 <= m['num'] <= 40], key=lambda m: m['num'])
    sides = [m for m in cd['maps'] if m['side'] and m['num'] is not None and 0 <= m['num'] <= 40 and m['id'] != 'mtut']

    def prem(n):
        items, words = [], []
        if n in m20:
            for p in m20[n]['premieres']:
                tag = 'new, light' if p.get('light') else 'new'
                if p.get('side'): tag += ', side map'
                items.append(SLD._chip(p['label'], tag, 'light' if p.get('light') else 'new', p['carriers'])); words += [p['label']] + p['carriers']
            for f in m20[n].get('forms', []) + m20[n].get('kinds', []): items.append(SLD._chip(f, 'form', 'form', [])); words.append(f)
        if n in p40:
            for p in p40[n]['premieres']:
                new = p['type'].lower().startswith('new')
                items.append(SLD._chip(p['skill'], ('new' if new else 'form') + ', plan', 'new' if new else 'form', p['carriers'])); words += [p['skill']] + p['carriers']
        return (f'<ul class="sl-ps">{"".join(items)}</ul>' if items else '<span class="bm-none">nothing new premieres here</span>'), words

    def row(m, sub=False):
        n = m['num']; L = lineup.get(n, {}) if not sub else {}; li = light.get(n, {}) if not sub else {}
        name = m['name'] if not (m['name'] == 'Reserved' and L) else (L.get('group', '').split('. ', 1)[-1] + ' (being built)')
        dn = DN.get(m['dn'], ('', m['dn']))
        t = rmaps.get(m['id'])
        pw, pwords = prem(n) if not sub else ('', [])
        wl = wants.get(m['id'], [])
        nf = len(m['fights'])
        sumline = ' · '.join(x for x in [L.get('desc', ''), f'{dn[0]} {dn[1]}', f'{nf} fight{"s" if nf != 1 else ""}' if nf else 'no fights yet'] if x)
        hay = ' '.join([str(n), name, L.get('zone', ''), L.get('sig', ''), L.get('themes', ''), ' '.join(m['pool'])] + pwords).lower()
        dl = []
        if li: dl.append(('Light', f'{E(li["home"])} <small>· {E(li["run"])}: {E(li["season"])}; {E(li["key"])}</small>'))
        dl.append(('Day and night', f'{dn[0]} {E(dn[1])}'))
        dl.append(('Fields', _chips(m['pool'])))
        if not sub: dl.append(('First-time skills', pw))
        if L.get('sig'): dl.append(('Signature animals', f'{E(L["sig"])} <small class="bm-src">(BIOME2 plan)</small>'))
        if L.get('themes'): dl.append(('Ability themes', E(L['themes'])))
        if L.get('verdict'): dl.append(('Plan verdict', E(L['verdict'])))
        dl.append(('Road balance', _road_cell(t)))
        dl.append(('Card wants', ''.join(f'<span class="bm-chip want">{E(w.get("skill"))}{(": " + E(w.get("note"))) if w.get("note") else ""}</span>' for w in wl) or '<span class="bm-none">none open</span>'))
        body = ''.join(f'<dt>{k}</dt><dd>{v}</dd>' for k, v in dl)
        go = E(json.dumps({'tab': 'cards', 'map': m['id']}))
        return (f'<details class="bm{" bm-side" if sub else ""}" id="bm-{E(m["id"])}" data-hay="{E(hay)}"><summary><span class="bm-n">{n}{"s" if sub else ""}</span>'
                f'<span class="bm-t"><b>{E(m["icon"])} {E(name)}</b><small>{"side map · " if sub else ""}{E(sumline)}</small></span>{_pill(t)}</summary>'
                f'<div class="bm-b">{("<p class=bm-blurb>" + E(m["blurb"]) + "</p>") if m["blurb"] else ""}<dl class="bm-g">{body}</dl>'
                f'<p><a href="#cards" data-go="{go}">🎴 Cards on this map list ({counts.get(m["id"], 0)}) →</a></p></div></details>'), hay, name

    out, search, last_group = [], [], None
    for m in mains:
        g = lineup.get(m['num'], {}).get('group', '')
        if g and g != last_group: out.append(f'<p class="bm-zone">{E(g)}</p>'); last_group = g
        h, hay, name = row(m); out.append(h)
        search.append(['Biome', f'Map {m["num"]}: {name}', lineup.get(m['num'], {}).get('desc', ''), hay, {'tab': 'biomes', 'el': 'bm-' + m['id']}])
        for s in sorted([s for s in sides if s['num'] == m['num']], key=lambda s: s['name']):
            h, hay, name = row(s, True); out.append(h)
            search.append(['Biome', f'{name} (side map of {m["num"]})', '', hay, {'tab': 'biomes', 'el': 'bm-' + s['id']}])
    links = ''.join(f'<a href="#docs" data-go="{E(json.dumps({"tab": "docs", "sub": "doc-" + _slug(f)}))}">{E(os.path.basename(f))}</a> · ' for f in [PLAN_F, PLAN_C, 'docs/design/road-0-40-2026-12-03.md', 'docs/design/skdist3-2026-12-05.md'])
    head = (f'<div class="dec-head"><h2>🗺️ Biomes</h2><p>Maps 0-40 and their side maps, one row each: zone, light, day and night, fields, the skills that premiere there, '
            f'the BIOME2 plan\'s signature animals, the road balance and card wants. Tap a row to open it.</p>'
            f'<p class="note">Plan: {links.rstrip(" · ")}. Road: {E((rd or {}).get("file", "none"))} ({E((rd or {}).get("date", ""))}). '
            f'First-time skills: {E(SKD[5:])} ({git_date(root, SKD)}); Maps 21-40 are the plan. Card wants: live admin rows (snapshot, see Card wants).</p></div>'
            '<div class="cd-bar"><input type="search" id="bmQ" placeholder="Filter by map, animal, skill or field" aria-label="Filter biomes" autocomplete="off">'
            '<button type="button" class="btn" data-bm="open">Open all</button><button type="button" class="btn" data-bm="close">Close all</button><span id="bmN" class="note" role="status"></span></div>')
    return '<div class="bms" data-nofold>' + head + '<div id="bmList">' + ''.join(out) + '</div></div>', search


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
    parts.append(f'<section class="aq"><h3>🚩 Your art flags <small>{len(fl)}</small></h3><p class="note">Live admin rows (card_overrides artReview, pulled {E(pulled)} with the read-only SQL in tools/hub/live_flags.json).</p><ul class="aq-l">{li or "<li>None open.</li>"}</ul></section>')
    for f in fl: search.append(['Art', f'Art flag: {f.get("name") or f["id"]}', f.get('at', '')[:10], f.get('reason') or '', {'tab': 'art', 'el': 'aq-flags'}])
    # 2. the redo list in canonical/cards.json (artReview rejected)
    redo = [c for c in canon if (c.get('artReview') or {}).get('status') == 'rejected']
    li = ''.join(f'<li class="aq-i">{thumb(c["id"])}<span><button type="button" class="cardlink" data-card-open="{E(c["id"])}">{E(c["name"])}</button>'
                 f'<span class="aq-why">{E(c["artReview"].get("reason", ""))}</span></span></li>' for c in redo)
    parts.append(f'<section class="aq"><h3>♻️ Art redo list <small>{len(redo)}</small></h3><p class="note">Cards whose art is marked for a redo in canonical/cards.json (artReview); the reason holds the new subject.</p><ul class="aq-l">{li or "<li>None.</li>"}</ul></section>')
    for c in redo: search.append(['Art', f'Art redo: {c["name"]}', '', c['artReview'].get('reason', ''), {'tab': 'art', 'el': 'aq-redo'}])
    # 3. prompts ready to paste
    bp = _base_prompt(root)
    pr = _prompts(root); np = sum(len(x) for _, x in pr)
    blocks = ''
    for f, items in pr:
        blocks += f'<p class="aq-src">From <a href="#docs" data-go="{E(json.dumps({"tab": "docs", "sub": "doc-" + _slug(f)}))}">{E(os.path.basename(f))}</a> ({git_date(root, f)})</p><ul class="aq-l">'
        for nm, txt in items:
            blocks += f'<li class="aq-p"><b>{E(nm)}</b> <button type="button" class="btn sm" data-copy-text="{E((bp + " " if bp else "") + txt)}">Copy with base</button><span class="aq-why">{E(txt)}</span></li>'
            search.append(['Art', f'Prompt: {nm}', os.path.basename(f), txt, {'tab': 'art', 'el': 'aq-prompts'}])
        blocks += '</ul>'
    parts.append(f'<section class="aq"><h3>🖌️ Prompts ready <small>{np}</small></h3><p class="note">PixelLab card art: the base prompt first (docs/art-style-prompts.md), then the line; pixel pass at 128 px. The copy button joins the two.</p>'
                 + (f'<p class="aq-base"><b>Base prompt:</b> {E(bp)}</p>' if bp else '') + (blocks or '<p>No prompt lists found.</p>') + '</section>')
    # 4. open art items in the backlog (PixelLab status)
    oi = [(t, x) for t, it in open_items(root, md) for x in it if re.search(r'\bART\d|PixelLab|\bart\b|NightCafe|sprite', x, re.I)]
    li = ''.join(f'<li>{x} <small class="note">({E(t[:60])})</small></li>' for t, x in oi)
    parts.append(f'<section class="aq"><h3>📋 Open art work in the backlog <small>{len(oi)}</small></h3><p class="note">PixelLab runs need the owner\'s sign-in; these lines come from docs/action-items.md.</p><ul>{li or "<li>None open.</li>"}</ul></section>')
    # 5. map art from the BIOME2 plan (new art, retouches)
    lineup, _ = plan(root)
    ma = sorted({n: r for n, r in lineup.items() if re.search(r'\bart\b', r['verdict'], re.I)}.items())
    li = ''.join(f'<li><b>Map {n}</b> {E(r["zone"].split(":")[0])}: {E(r["verdict"])}</li>' for n, r in ma)
    parts.append(f'<section class="aq"><h3>🏞️ Map art in the BIOME2 plan <small>{len(ma)}</small></h3><ul>{li or "<li>None.</li>"}</ul></section>')
    # 6. cards in play with no art
    noart = sorted([c for c in cd['cards'] if not (c['test'] or c['tok'] or c['egg'] or c['un'] or c['hid']) and c.get('om') is not None and not (by.get(c['id']) or {}).get('art')],
                   key=lambda c: (c['om'], c['n']))
    li = ''.join(f'<li><button type="button" class="cardlink" data-card-open="{E(c["id"])}">{E(c["i"])} {E(c["n"])}</button> <small>Map {c["om"]}</small></li>' for c in noart)
    parts.append(f'<section class="aq"><h3>⬜ Cards in play with no art <small>{len(noart)}</small></h3><ul class="aq-cols">{li or "<li>None.</li>"}</ul></section>')
    ids = ['aq-flags', 'aq-redo', 'aq-prompts', 'aq-open', 'aq-maps', 'aq-noart']
    parts = [p.replace('<section class="aq">', f'<section class="aq" id="{i}">', 1) for p, i in zip(parts, ids)]
    head = ('<div class="dec-head"><h2>🎨 Art queue</h2><p>What needs art next: your flags first, then the redo list, the prompts that are ready, the open art work, '
            'map art in the biome plan and the cards still without art. The 🏞️ Battlefields and 🖼️ Visual Library views are in the bar above.</p></div>')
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
    cats = sorted({s['cat'] for s in cd['skills'] if s['cat']})
    trig = ''.join(f'<tr><td>{E(t.get("label") or t["id"])}</td><td class="n">{E(t.get("value"))}</td><td>{E(t.get("note", ""))[:200]}</td></tr>' for t in S.get('triggers', []))
    act = ''.join(f'<tr><td>{E(a.get("label") or a["id"])}</td><td class="n">{E(a.get("value"))}{(" / " + E(a.get("per"))) if a.get("per") else ""}</td><td>{E((a.get("note") or "")[:200])}</td></tr>' for a in S.get('actions', []))
    html = ('<div class="sks" data-nofold><div class="dec-head"><h2>🧮 Skills and costs</h2><p>Every skill the game defines: its text (N is the card\'s number), its budget cost S '
            '(canonical/skill-costs.json: a fixed price, or value × N to the power shown), the sensible range of its number, how many cards carry it and the first map it can be found on. '
            'Skills on cards come first. To change a cost, use the Cost editor view (measured values, Apply); the budget\'s own numbers are in Budget constants (2026-12-06, HUB5Xb).</p></div>'
            '<div class="cd-bar"><input type="search" id="skQ" placeholder="Filter skills" aria-label="Filter skills" autocomplete="off">'
            '<select id="skC" aria-label="Category"><option value="">Any category</option>' + ''.join(f'<option>{E(c)}</option>' for c in cats) + '</select>'
            '<label class="cd-chk"><input type="checkbox" id="skO" checked> on cards only</label><span id="skN" class="note" role="status"></span></div>'
            '<div class="bm-tw"><table class="sk-t sk-main"><thead><tr><th></th><th>Skill</th><th>Kind</th><th>Text</th><th>Cost S</th><th>Range</th><th>Cards</th><th>First map</th></tr></thead><tbody id="skBody">'
            + ''.join(rows) + '</tbody></table></div>'
            f'<details class="sk-more"><summary>Triggers ({len(S.get("triggers", []))}): how often</summary><div class="bm-tw"><table class="sk-t"><thead><tr><th>Trigger</th><th>Weight</th><th>Note</th></tr></thead><tbody>{trig}</tbody></table></div></details>'
            f'<details class="sk-more"><summary>Actions ({len(S.get("actions", []))}): how strong</summary><div class="bm-tw"><table class="sk-t"><thead><tr><th>Action</th><th>Value</th><th>Note</th></tr></thead><tbody>{act}</tbody></table></div></details></div>')
    return html, search


# ---------- Docs ----------
CANON_DOCS = [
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
RENDER_MAX = 130000  # docs larger than this are listed with a GitHub link only (decisions.md is 1 MB, the effects catalogue 0.3 MB)
LATEST_N = 10


def _slug(f):
    return re.sub(r'[^\w-]+', '-', re.sub(r'^docs/', '', f)[:-3]).strip('-')


def docs(root, md, anchor, txt):
    """(index html, [(slug, title, body html)], search rows)."""
    rows, bodies, search = [], [], []
    latest = []
    for ln in _git(root, 'log', '--name-only', '--format=', '--', 'docs/design/*.md', 'docs/balance/*.md').split('\n'):
        ln = ln.strip()
        if ln and ln not in latest and os.path.exists(os.path.join(root, ln)) and ln.count('/') == 2: latest.append(ln)
        if len(latest) >= LATEST_N: break
    groups = [('Canonical docs', [('docs/' + f, d) for f, d in CANON_DOCS]), ('Latest design and balance docs', [(f, '') for f in latest])]
    for g, items in groups:
        rows.append(f'<p class="dc-g">{E(g)}</p>')
        for f, desc in items:
            p = os.path.join(root, f)
            if not os.path.exists(p): continue
            t = open(p, encoding='utf-8').read(); size = len(t.encode('utf-8')); slug = _slug(f)
            title = (re.search(r'^# (.+)$', t, re.M) or [None, os.path.basename(f)])[1]
            title = plain(title)
            date = git_date(root, f); render = size <= RENDER_MAX
            if not desc: desc = plain((re.search(r'^(?!#|\||-|\s*$)(.{20,})$', t, re.M) or [None, ''])[1])[:180]
            read = f'<button type="button" class="btn sm" data-show="doc-{slug}" data-doc>Read here</button>' if render else ''
            rows.append(f'<div class="dc-r" data-hay="{E((f + " " + title + " " + desc).lower())}"><div><b>{E(title)}</b><small><code>{E(f)}</code> · {E(date)} · {round(size / 1024)} KB</small>'
                        f'<span class="dc-d">{E(desc)}</span></div><div class="dc-a">{read}<a class="btn sm" href="{GH}{E(f)}" target="_blank" rel="noopener">GitHub ↗</a></div></div>')
            search.append(['Doc', title, f, desc, {'tab': 'docs', 'sub': 'doc-' + slug} if render else {'tab': 'docs'}])
            if render:
                h, secs = anchor(md(t), 'doc-' + slug)
                for sid, st, sx in secs: search.append(['Doc', st, os.path.basename(f), sx[:500], {'tab': 'docs', 'sub': 'doc-' + slug, 'el': sid}])
                bodies.append((slug, f, h))
    head = ('<div class="dec-head"><h2>📖 Docs</h2><p>The current canonical docs and the newest design and balance docs. "Read here" opens a doc below the list; '
            'GitHub shows the file in the repo. Dated history stays in the repo (docs/), not in the hub.</p></div>'
            '<div class="cd-bar"><input type="search" id="dcQ" placeholder="Filter docs" aria-label="Filter docs" autocomplete="off"><span id="dcN" class="note" role="status"></span></div>')
    return '<div class="dcs" data-nofold>' + head + '<div id="dcList">' + ''.join(rows) + '</div></div>', bodies, search
