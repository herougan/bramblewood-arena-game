#!/usr/bin/env python3
# 2026-12-10 (package RD2, owner 12-10 00:23: "can you redesign, rebalance, reassign ALL the cards"): the Maps 11-20 redesigns of
# docs/design/redesign-1210/worklist.tsv, one row per card below (Level 1 printed form, Level 10 form, the one-line why).
# Per card: Level 1 is written to canonical/cards.json, then the LVLFILL1 tool fills Levels 2-9 between the two forms
# (tools/budget3/fit_2026_12_03.js --fill <id> --l10 <json>, skills learnt early, stats along N(L)) and its fix list is applied
# (tools/budget3/apply_2026_12_03.js); the card's creatorNote gets one dated RD2 line (was -> now, the fill's use of N).
#   python3 tools/rd2/apply_2026_12_10.py [--dry] [id ...]     --dry prints the fill table and leaves cards.json as it was
import json, re, subprocess, sys, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
CARDS = os.path.join(ROOT, 'canonical', 'cards.json')
FILL = os.path.join(ROOT, 'docs', 'balance', 'buff1', 'fill-rd2tmp-2026-12-03.json')
STAMP = ' 2026-12-10 (RD2, owner 12-10 00:23 "redesign, rebalance, reassign ALL the cards"; Maps 11-20 on the SKDIST3 premieres): '
T = True
# id: (Level 1 {attack, health, effects}, Level 10 {attack, health, effects: every skill at Level 10}, why)
SPECS = {}
def spec(cid, l1, l10, why): SPECS[cid] = (l1, l10, why)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'specs_2026_12_10.py')).read())

def load(): return json.load(open(CARDS))
def save(cards): open(CARDS, 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
def skills_str(c, lv):
    fx = dict(c.get('effects') or {})
    for L in sorted((c.get('levelSkills') or {}), key=int):
        if int(L) <= lv: fx.update(c['levelSkills'][L])
    for L in sorted((c.get('levelBonus') or {}), key=int):
        if int(L) <= lv: fx.update((c['levelBonus'][L] or {}).get('skills') or {})
    return ', '.join(k if v is True else k + ' ' + (json.dumps(v) if not isinstance(v, (int, float)) else str(v)) for k, v in fx.items())

def run(cid, dry):
    l1, l10, why = SPECS[cid]
    orig = open(CARDS).read(); cards = json.loads(orig); c = next(x for x in cards if x['id'] == cid)
    was = '%s/%s %s' % (c['attack'], c['health'], skills_str(c, 1))
    c['attack'], c['health'], c['effects'] = l1['attack'], l1['health'], l1['effects']
    # Level 1's form only: drop the old learnt skills and skill steps (the fill writes Levels 2-10 again)
    c.pop('levelSkills', None)
    if c.get('levelBonus'):
        for L in list(c['levelBonus']):
            (c['levelBonus'][L] or {}).pop('skills', None)
            if not c['levelBonus'][L]: del c['levelBonus'][L]
    save(cards)
    try:
        args = ['node', 'tools/budget3/fit_2026_12_03.js', '--fill', cid, '--l10', json.dumps(l10), '--tag', 'rd2tmp'] + (['--dry'] if dry else [])
        out = subprocess.run(args, cwd=ROOT, capture_output=True, text=True)
        print(out.stdout.strip() or out.stderr.strip()[-800:])
        if dry or out.returncode: open(CARDS, 'w').write(orig); return
        fx = json.load(open(FILL)); rows = fx['tables'][0].get('rows') or []; warn = fx['tables'][0].get('warn') or []
        if warn: print('  WARN', warn)
        a = subprocess.run(['node', 'tools/budget3/apply_2026_12_03.js', FILL], cwd=ROOT, capture_output=True, text=True); print(' ', a.stdout.strip())
        if a.returncode: open(CARDS, 'w').write(orig); return
        cards = load(); c = next(x for x in cards if x['id'] == cid)
        note = c.get('creatorNote') or ''
        note = note[:note.rfind(' 2026-12-03 (LVLFILL1')] if ' 2026-12-03 (LVLFILL1' in note[-2000:] else note
        use = ' '.join('L%s %s' % (r['L'], r['use']) for r in rows if r['L'] in (1, 3, 10))
        s10 = next((r['stats'] for r in rows if r['L'] == 10), '')
        c['creatorNote'] = (note.strip() + STAMP + why + ' Was ' + was + '; now ' + '%s/%s %s' % (c['attack'], c['health'], skills_str(c, 1)) +
                            ' (Level 10 ' + s10 + ' ' + skills_str(c, 10) + '); use ' + use + '.').strip()
        save(cards)
    finally:
        if os.path.exists(FILL): os.remove(FILL)

if __name__ == '__main__':
    dry = '--dry' in sys.argv; ids = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SPECS)
    for i in ids: run(i, dry)
