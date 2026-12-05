#!/usr/bin/env python3
# 2026-12-06 (NAME1): apply the first-sighting renames (tools/name1_2026_12_06.ren.txt, id|new name), the later-card renames (.later.txt)
# and the 12 lang/cards packs (.tr.txt, en|fr|de|es|it|pt|tl|ta|id|zh-Hans|zh-Hant|ja|ko; drafted by Claude, for the i18n review).
# Run once on the pre-NAME1 files. Also writes docs/design/name1-2026-12-06.json (the table). Card ids never change.
import json, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
rd = lambda p: dict(l.split('|', 1) for l in open(p, encoding='utf8').read().strip().split('\n'))
REN, LATER = rd('tools/name1_2026_12_06.ren.txt'), rd('tools/name1_2026_12_06.later.txt')
LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']
TR = {l.split('|')[0]: l.split('|')[1:] for l in open('tools/name1_2026_12_06.tr.txt', encoding='utf8').read().strip().split('\n')}
cards = json.load(open('canonical/cards.json')); by = {c['id']: c for c in cards}
sys.path.insert(0, 'tools')
OLD = {}; rows = []
def quote(o, old, new):  # flavor / speeches that quote the old name
    if isinstance(o, str): return o.replace(old, new)
    if isinstance(o, list): return [quote(x, old, new) for x in o]
    if isinstance(o, dict): return {k: quote(v, old, new) for k, v in o.items()}
    return o
for table, note in ((REN, 'first sighting of %s; was %s'), (LATER, 'plain name %s taken by the first sighting; was %s')):
    for i, new in table.items():
        c = by[i]; old = c['name']; OLD[i] = old
        c['name'] = new
        for f in ('flavor', 'speeches'):
            if f in c: c[f] = quote(c[f], old, new)
        creature = {'opossum-faker': 'opossum', 'barrow-leech-bat': 'bat', 'pearl-mussel-anchorer': 'mussel', 'puffball-bombardier': 'puffball'}.get(i) or {'bee': 'honey bee'}.get(c.get('animal'), c.get('animal'))
        c['creatorNote'] = (c.get('creatorNote', '') + ' ' if c.get('creatorNote') else '') + '2026-12-06 (NAME1): ' + (note % (creature, old) if table is REN else note % (new.replace('Wavechaser ', '').replace('Highland ', ''), old)) + '.'
        rows.append({'id': i, 'old': old, 'new': new, 'kind': 'first' if table is REN else 'later'})
names = [c['name'] for c in cards]; assert len(names) == len(set(names)), [n for n in names if names.count(n) > 1]
open('canonical/cards.json', 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
used_old = {c['name'] for c in cards}
for code, k in zip(LANGS, range(12)):
    p = 'lang/cards/%s.json' % code; raw = open(p, encoding='utf8').read(); d = json.loads(raw)
    d = {a: b for a, b in d.items() if not (a in OLD.values() and a not in used_old)}
    for r in rows:
        if r['new'] in TR: d[r['new']] = TR[r['new']][k]
    open(p, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii='\\u' in raw, indent=1) + ('\n' if raw.endswith('\n') else ''))
# lang/<code>.json (keyed by the English text; older name keys, the Bee Warden quote and two card-skin names)
NEWOF = {r['old']: r['new'] for r in rows if r['kind'] == 'first'}
SKIN = {'Peregrine Stooper: Stoop Lines': 'Peregrine Falcon: Stoop Lines', 'Snow Leopard: Whiteout': 'Highland Snow Leopard: Whiteout'}
QUOTE = ('The best-laid plans of mice and otters often meet a Bee Warden.', 'The best-laid plans of mice and otters often meet a Western Honey Bee.')
for code, k in zip(LANGS, range(12)):
    p = 'lang/%s.json' % code; raw = open(p, encoding='utf8').read(); d = json.loads(raw); o = {}
    for a, b in d.items():
        if a in NEWOF and a not in used_old: o[NEWOF[a]] = TR[NEWOF[a]][k]
        elif a == QUOTE[0]: o[QUOTE[1]] = b.replace(d.get('Bee Warden', '\0'), TR['Western Honey Bee'][k])
        elif a in SKIN:
            nn = SKIN[a]; head = TR[nn.split(':')[0]][k]; m = re.search('[:：]', b); o[nn] = head + (b[m.start():] if m else '')
        else: o[a] = b
    open(p, 'w', encoding='utf8').write(json.dumps(o, ensure_ascii='\\u' in raw, indent=1) + ('\n' if raw.endswith('\n') else ''))
def sub(path, pairs):
    t = open(path, encoding='utf8').read()
    for a, b in pairs:
        assert a in t, (path, a); t = t.replace(a, b)
    open(path, 'w', encoding='utf8').write(t)
sub('bramblewood-texts.js', [QUOTE]); sub('canonical/cosmetics.json', list(SKIN.items())); sub('arena_app.js', [("def:{name:'Cinder Gecko'", "def:{name:'Tokay Gecko'")])
sub('docs/lore-bible.md', [('(Badger Berserker)', '(Badger)'), ('Bee Warden, Dolphin Outrider (its flavour', 'Bee Warden (now the Western Honey Bee), Dolphin Outrider (now the Bottlenose Dolphin; its flavour'),
  ('the Gilded Swan Knight (Map 24', 'the Gilded Swan Knight (now the Mute Swan, NAME1 2026-12-06; Map 24'), ('Hollow-belly Rat (Devour)', 'Brown Rat (Devour; was Hollow-belly Rat)')])
json.dump(rows, open('/tmp/name1_rows.json', 'w'), indent=1, ensure_ascii=False)
print(len(rows), 'renamed;', 'missing translations:', sorted({r['new'] for r in rows} - set(TR)))
