#!/usr/bin/env python3
# 2026-12-31 (NAMES2, owner 12-30 02:31: "Naming Philosophy: Rare and below - no special name like Cologne Trapdoor Spider - too specific"; and NAME1's 12-06 ask for the plain
# name at a creature's first sighting): Rare and lower cards lose the field guide's first word (Eurasian Jay -> Jay). Table: .ren.txt (old|new), translations: .tr.txt
# (new|fr|de|es|it|pt|tl|ta|id|zh-Hans|zh-Hant|ja|ko, drafted by Claude). Card ids never change. Safe to run again after a merge that brings old names back.
import json, os, re, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
rd = lambda p: [l.split('|') for l in open(p, encoding='utf8').read().strip().split('\n')]
REN = dict(rd('tools/names2_2026_12_31.ren.txt')); TR = {l[0]: l[1:] for l in rd('tools/names2_2026_12_31.tr.txt')}
LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']; assert set(REN.values()) == set(TR)
RX = re.compile('|'.join(re.escape(a) for a in sorted(REN, key=len, reverse=True)))
def quote(o):
    if isinstance(o, str): return RX.sub(lambda m: REN[m.group(0)], o)
    if isinstance(o, list): return [quote(x) for x in o]
    if isinstance(o, dict): return {k: quote(v) for k, v in o.items()}
    return o
P = 'canonical/cards.json'; cards = json.load(open(P)); n = 0; OLDTR = {c: {} for c in LANGS}
for c in cards:
    if c['name'] in REN:
        assert c.get('rarity') in ('common', 'uncommon', 'rare'), c['id']
        c['creatorNote'] = (c['creatorNote'] + ' ' if c.get('creatorNote') else '') + '2026-12-31 (NAMES2): plain name; was %s.' % c['name']; c['name'] = REN[c['name']]; n += 1
    for f in ('flavor', 'speeches'):
        if f in c: c[f] = quote(c[f])
names = [c['name'] for c in cards]; assert len(names) == len(set(names)), [x for x in names if names.count(x) > 1]
open(P, 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
for k, code in enumerate(LANGS):
    old = {}
    for p in ('lang/cards/%s.json' % code, 'lang/%s.json' % code):
        raw = open(p, encoding='utf8').read(); d = json.loads(raw); o = {}
        for a, b in d.items():
            if a in REN: old[a] = b; o[REN[a]] = TR[REN[a]][k]
            elif RX.search(a) and isinstance(b, str):  # a sentence that quotes a card
                for m in set(RX.findall(a)): b = b.replace(old.get(m, d.get(m, '\0')), TR[REN[m]][k])
                o[quote(a)] = b
            else: o[a] = b
        if p.startswith('lang/cards'):
            for new, t in TR.items(): o[new] = t[k]
        open(p, 'w', encoding='utf8').write(json.dumps(o, ensure_ascii='\\u' in raw, indent=1) + ('\n' if raw.endswith('\n') else ''))
def text(p, rx=None):
    s = open(p, encoding='utf8').read(); t = (rx or RX).sub(lambda m: REN[m.group(0)], s)
    if t != s: open(p, 'w', encoding='utf8').write(t)
text('bramblewood-texts.js')
s = open('arena_app.js', encoding='utf8').read(); open('arena_app.js', 'w', encoding='utf8').write(re.sub(r"(name:')(%s)(')" % RX.pattern, lambda m: m.group(1) + REN[m.group(2)] + m.group(3), s))  # a named example in the Effects Lab
T = 'docs/design/name1-2026-12-06.json'; raw = open(T, encoding='utf8').read(); d = json.loads(raw)
for part in ('firstSightings', 'laterCards'):
    for r in d[part]:
        if r.get('new') in REN: r['new'] = REN[r['new']]
open(T, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii='\\u' in raw, indent=(len(re.match(r'\{\n( +)', raw).group(1)) if re.match(r'\{\n( +)', raw) else None)) + ('\n' if raw.endswith('\n') else ''))
for cmd in (['python3', 'tools/animal_tags.py'], ['node', 'tools/unit_themes.js']): print(' '.join(cmd), subprocess.run(cmd, capture_output=True, text=True).returncode)
print(n, 'cards renamed')
