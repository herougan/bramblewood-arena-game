#!/usr/bin/env python3
# 2026-12-11 (package CARDNEW2): Levels 2-9 of the two new cards by the LVLFILL1 tool between the printed Level 1 form and the Level 10 form
# below, then a dated line of the budget use in each card's creatorNote. Run after apply_2026_12_11.py (which resets the level tables).
import json, os, subprocess
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
L10 = {'mad-hatterpillar': {'attack': 4, 'health': 16, 'effects': {'helmet': True, 'molting': 1}},
       'green-shield-bug': {'attack': 4, 'health': 10, 'effects': {'shield': 4, 'guardian': True}}}
FILL = os.path.join(ROOT, 'docs', 'balance', 'buff1', 'fill-cn2-2026-12-03.json'); CARDS = os.path.join(ROOT, 'canonical', 'cards.json')
for cid, l10 in L10.items():
    subprocess.run(['node', 'tools/budget3/fit_2026_12_03.js', '--fill', cid, '--l10', json.dumps(l10), '--tag', 'cn2'], cwd=ROOT, check=True, capture_output=True)
    rows = json.load(open(FILL))['tables'][0]['rows']
    subprocess.run(['node', 'tools/budget3/apply_2026_12_03.js', FILL], cwd=ROOT, check=True, capture_output=True); os.remove(FILL)
    cards = json.load(open(CARDS)); c = next(x for x in cards if x['id'] == cid)
    use = ' '.join('L%s %s' % (r['L'], r['use']) for r in rows if r['L'] in (1, 3, 10))
    c['creatorNote'] += ' Printed %s/%s %s (Level 10 %s/%s %s); budget use %s; power 100 games %s.' % (c['attack'], c['health'], ', '.join(c['effects']), l10['attack'], l10['health'], ', '.join('%s %s' % (k, v) if v is not True else k for k, v in l10['effects'].items()), use, '@POWER@')
    open(CARDS, 'w').write(json.dumps(cards, indent=2) + '\n')
