#!/usr/bin/env python3
# 2026-12-18 (package CARDFIXB, review FIX FIRST): Giant Water Bug back to the owner's 11-23 set (a named three-skill exception); Golden Eagle Diver loses
# Pounce (added later) instead of his Diurnal; Adder Ambusher keeps Poison 3 and takes Poison 4 at Level 7 (2/8 inside N); Cave Pseudoscorpion 3/9 (145% of N)
# -> 2/5 (97% at Level 1, inside N); the 13 BUDGET3 re-fit notes are re-stamped 2026-12-18 (CARDFIXB).
# usage: python3 tools/cardfixb_2026_12_18d.py <batch-ref>
import json, subprocess, sys
ref = sys.argv[1]; p = 'canonical/cards.json'
old = {c['id']: c for c in json.loads(subprocess.check_output(['git', 'show', ref + ':canonical/cards.json']))}
d = json.load(open(p)); by = {c['id']: i for i, c in enumerate(d)}
def note(c, t): c['creatorNote'] = (c.get('creatorNote', '') + ' ' if c.get('creatorNote') else '') + '2026-12-18 (CARDFIXB): ' + t
d[by['giant-water-bug']] = json.loads(json.dumps(old['giant-water-bug']))
c = d[by['golden-eagle-diver']] = json.loads(json.dumps(old['golden-eagle-diver']))
c['effects'].pop('pounce'); lb = c['levelBonus']; lb['7']['skills'].pop('pounce', None)
note(c, 'third skill off (two-skill rule): pounce (his Diurnal stays).')
c = d[by['adder-ambusher']]; c['attack'] = 2; c['health'] = 8; c['effects']['poison'] = 3
c['levelBonus'] = {'7': {'skills': {'poison': 4, 'ambush': 2}}, '10': {'attack': 1}}
note(c, 'Poison 3 kept, 4 at Level 7 (was 3 -> 2), 3/11 -> 2/8 (Level 1 was 131% of N); all levels inside both caps. (Replaces the first CARDFIXB line.)')
c = d[by['cave-pseudoscorpion']]; c['attack'] = 2; c['health'] = 7
note(c, '3/9 -> 2/7 (was 145% of N; now 111% at Level 1, inside N + 15%).')
for c in d:
    n = c.get('creatorNote') or ''
    c['creatorNote'] = n.replace('2026-12-03 (BUDGET3 re-fit, owner 12-03 00:56 "Budget pass now"):', '2026-12-18 (CARDFIXB re-fit, TESTDEBT4-B1):') if c['id'] in ('carrion-fly-swarm','raccoon-bandit','tusked-vanguard','echo-screecher','subterraneaner','cave-centipede','rafflesia','static-bat','raccoon-burglar','firehawk','owl-scholar','tithe-taker','barking-gecko-elder') else n
    if not n: c.pop('creatorNote', None) if 'creatorNote' in c and not c['creatorNote'] else None
open(p, 'w').write(json.dumps(d, indent=2, ensure_ascii=True) + '\n')
