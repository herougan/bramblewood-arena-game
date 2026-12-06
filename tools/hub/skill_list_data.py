# 2026-12-05 (package HUBDESIGN1; owner 01:48: "Can you show your skill list to me in the master hub? ... move it to design tab."; 12-03 22:22: "Where are the skill premier (new!) list and
# map0-40's names and field effects table listed?"): the Design tab's "Skill list, Maps 0-40" panel. Built FROM the docs on every build, never a copy:
#   docs/design/skdist2-2026-12-03.json  maps0to20 (today's premieres, carriers) and plan21to40 (the premiere plan; SKDIST3 edits it)
#   docs/design/road-0-40-2026-12-03.md  map names and field pools (the table), so a rename or a field change shows at the next build
# Plain module: build(root) -> (html, search_rows, counts). No game code.
import os, re, json, html as H, subprocess

JSON_F = 'docs/design/skdist2-2026-12-03.json'
ROAD_F = 'docs/design/road-0-40-2026-12-03.md'
SUB = 'design-skill-list'

def _date(root, rel):
    try:
        r = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', rel], cwd=root, capture_output=True, text=True, timeout=60).stdout.strip()
        if r: return r
    except Exception: pass
    return 'undated'

def _road(root):  # map -> (name, fields) from the markdown table
    out = {}
    for ln in open(os.path.join(root, ROAD_F), encoding='utf-8').read().split('\n'):
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(c) >= 3 and c[0].isdigit(): out[int(c[0])] = (c[1], c[2])
    return out

def _e(s): return H.escape(str(s))

def _chip(label, tag, cls, carriers, extra='', key=''):  # 2026-12-06 (HUB7): key = the data key, shown only as a tooltip
    t = f'<span class="sl-tag sl-{cls}">{_e(tag)}</span>' if tag else ''
    car = f'<span class="sl-car">{_e("; ".join(carriers))}</span>' if carriers else ''
    return f'<li class="sl-p sl-p-{cls}"><b{(" title=" + chr(34) + "data key: " + _e(key) + chr(34)) if key else ""}>{_e(label)}</b> {t}{car}{extra}</li>'

def build(root):
    d = json.load(open(os.path.join(root, JSON_F), encoding='utf-8'))
    road = _road(root)
    m20 = {m['map']: m for m in d['maps0to20']}
    p40 = {m['map']: m for m in d['plan21to40']}
    rows, search, n_new, n_prem = [], [], 0, 0
    for n in sorted(set(road) | set(m20) | set(p40)):
        name, fields = road.get(n, ((m20.get(n) or p40.get(n))['name'], ''))
        items, prem_txt, car_txt = [], [], []
        if n in m20:
            m = m20[n]
            for p in m['premieres']:
                cls, tag = ('light', 'new, light') if p.get('light') else ('new', 'new')
                if p.get('side'): tag += ', side map'
                thin = ' <span class="sl-thin" title="one carrier in its run">thin</span>' if p.get('runCarriers') == 1 else ''
                items.append(_chip(p['label'], tag, cls, p['carriers'], f' <span class="sl-run">{p["runCarriers"]} in run</span>' + thin)); n_new += 1; n_prem += 1
                prem_txt.append(p['label']); car_txt += p['carriers']
            for f in m.get('forms', []): items.append(_chip(f, 'form', 'form', [])); prem_txt.append(f)
            for k in m.get('kinds', []): items.append(_chip(k, 'kind', 'form', [])); prem_txt.append(k)
        if n in p40:
            m = p40[n]
            for p in m['premieres']:
                new = p['type'].lower().startswith('new')
                tag = 'new' if new else 'form'
                extra = (f' <span class="sl-run">{_e(p["spread"])} carriers</span>' if p.get('spread') else '') + (f'<span class="sl-note">{_e(p["type"])}</span>' if p.get('type') else '')
                if p.get('gap'): extra += f'<span class="sl-note sl-gap">gap: {_e(p["gap"])}</span>'
                items.append(_chip(p['skill'], tag + ', plan', 'new' if new else 'form', p['carriers'], extra))
                n_new += new; n_prem += 1; prem_txt.append(p['skill']); car_txt += p['carriers']
        plan = n > 20
        hay = ' '.join([name] + prem_txt + car_txt).lower()
        body = f'<ul class="sl-ps">{"".join(items)}</ul>' if items else '<p class="sl-none">Nothing new premieres here.</p>'
        rows.append(f'<tr class="sl-row{" sl-plan" if plan else ""}" data-hay="{_e(hay)}" data-prem="{1 if (n in m20 and m20[n]["premieres"]) or (n in p40 and p40[n]["premieres"]) else 0}">'
                    f'<td class="sl-n" data-l="Map"><b>{n}</b>{"<small>plan</small>" if plan else ""}</td><td class="sl-name" data-l="Name">{_e(name)}</td>'
                    f'<td class="sl-f" data-l="Field effects">{_e(fields) or "-"}</td><td class="sl-s" data-l="Skills that premiere (carriers)">{body}</td></tr>')
        search.append(['Design', f'Map {n}: {name}', 'Skill list, Maps 0-40', _e(hay) + ' ' + _e(fields), {'tab': 'design', 'sub': SUB}])
    dj, dr = _date(root, JSON_F), _date(root, ROAD_F)
    past = d.get('pastForty', [])
    html = (f'<div class="sl" id="slHost"><p class="sl-title">Skill list, Maps 0-40</p>'
        f'<p class="note sl-src">Built at every hub build from <code>{JSON_F[5:]}</code> (skills and carriers; last changed {dj}) and <code>{ROAD_F[5:]}</code> (map names and field pools; last changed {dr}). Maps 0-20: what premieres today, from the cards. Maps 21-40: the premiere plan (design, not on the cards yet). Edit those docs, not this panel.</p>'
        '<div class="sl-bar"><input id="slQ" type="search" placeholder="Filter by skill or card name" aria-label="Filter by skill or card name" autocomplete="off">'
        '<label class="sl-tog"><input id="slPO" type="checkbox"> Premieres only</label><span id="slN" class="note" role="status"></span></div>'
        '<p class="note sl-key"><span class="sl-tag sl-new">new</span> a skill family first seen on that map. <span class="sl-tag sl-light">new, light</span> a light flag that rides free. <span class="sl-tag sl-form">form</span> a new trigger form or kind of a known skill. <span class="sl-thin">thin</span> one carrier in its run.</p>'
        '<table class="sl-t"><thead><tr><th>Map</th><th>Name</th><th>Field effects</th><th>Skills that premiere (carriers)</th></tr></thead><tbody>' + ''.join(rows) + '</tbody></table>'
        + (f'<details class="sl-past"><summary>Past Map 40 ({len(past)})</summary><ul>' + ''.join(f'<li>{_e(x)}</li>' for x in past) + '</ul></details>' if past else '')
        + '</div>')
    return html, search, {'maps': len(rows), 'premieres': n_prem, 'new': n_new}
