#!/usr/bin/env python3
# SKNEW1 (2026-12-12): canonical/skill-costs.json rows for the new skills and the TOKSK1 kinds. The file keeps one skill a line ("  {...},"),
# so rows are replaced or inserted line by line. First pass: estimates (4-round rule, theoretical: true); the pipeline's measures replace them.
import json, sys
P = '/home/claude/rd-scratch/canonical/skill-costs.json'
lines = open(P).read().split('\n')
start = lines.index(' "skills": [') if ' "skills": [' in lines else next(i for i, l in enumerate(lines) if l.startswith(' "skills": ['))
end = next(i for i in range(start + 1, len(lines)) if lines[i].startswith(' ]'))
def row_index(id_):
    for i in range(start + 1, end):
        l = lines[i].strip().rstrip(',')
        if l.startswith('{'):
            try:
                if json.loads(l).get('id') == id_: return i
            except Exception: pass
    return None
def get(id_):
    i = row_index(id_); return None if i is None else json.loads(lines[i].strip().rstrip(','))
def put(obj, after=None):
    global end
    s = '  ' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + ','
    i = row_index(obj['id'])
    if i is not None: lines[i] = s; return
    j = row_index(after) if after else end - 1
    lines.insert(j + 1, s); end += 1
AT = '2026-12-12 (package SKNEW1)'
EST = 'estimate (4-round rule), to be measured by the pipeline'
# 1. TOKSK1: the old On Hit rows become the {when: hit} kinds; Hasten's always-on row becomes {when: aura}
for k, kind in [('harden', 'hardenHit'), ('embolden', 'emboldenHit'), ('enfeeble', 'enfeebleHit'), ('brittle', 'brittleHit'), ('haste', 'hasteAura')]:
    old = get(k)
    if old is None or old.get('sknew1') : continue
    w = 'aura' if kind == 'hasteAura' else 'hit'
    kr = dict(old); kr['id'] = kind; kr['kindOf'] = k + '.when=' + w; kr['sknew1'] = AT + ': the old ' + k + ' row, now its {when: ' + w + '} kind (TOKSK1); price unchanged'
    put(kr, after=k)
new = {
 'harden':  {'scale':'n','value':3.0,'pow':0.3,'label':'Harden'},
 'embolden':{'scale':'n','value':4.5,'pow':0.3,'label':'Embolden'},
 'enfeeble':{'scale':'n','value':2.8,'pow':0.3,'label':'Enfeeble'},
 'brittle': {'scale':'n','value':3.5,'pow':0.3,'label':'Embrittle'},
 'haste':   {'scale':'n','value':1.5,'pow':0.5,'label':'Hasten'},
}
for k, v in new.items():
    old = get(k)
    if old and old.get('sknew1'): continue
    row = dict({'id':k}, **v); row.update({'theoretical':True,'ownerSet':False,'sknew1':AT + ' (TOKSK1, owner 12-12 01:24): the plain key gives N tokens every turn (its old On Hit / aura row moved to its kind); ' + EST})
    put(row)
adds = [
 ('dart', 'Sleep Dart', {'scale':'n','value':1.8}, 'Sleep Dart N: when played, one shot: N Sleep on the enemy facing it (else the nearest)'),
 ('poisonDart', 'Poison Dart', {'scale':'n','value':0.8}, 'Poison Dart N: when played, one shot: N Poison'),
 ('iceDart', 'Ice Dart', {'scale':'n','value':3.0}, 'Ice Dart N: when played, one shot: Frozen N rounds'),
 ('fireDart', 'Fire Dart', {'scale':'n','value':0.7}, 'Fire Dart N: when played, one shot: N Burn'),
 ('serratedDart', 'Serrated Dart', {'scale':'n','value':0.9}, 'Serrated Dart N: when played, one shot: N Bleed'),
 ('blast', 'Ice Blast', {'scale':'n','value':4.0}, 'Ice Blast N: every 2nd Ready round, an Ice Bolt N at the target and both units beside it'),
 ('fireBlast', 'Fire Blast', {'scale':'n','value':4.5}, 'Fire Blast N: as Ice Blast, Fire Bolts'),
 ('waterBlast', 'Water Blast', {'scale':'n','value':3.0}, 'Water Blast N: as Ice Blast, Water Bolts'),
 ('poisonBlast', 'Poison Blast', {'scale':'n','value':3.0}, 'Poison Blast N: as Ice Blast, Poison Bolts'),
 ('shockBlast', 'Electric Blast', {'scale':'n','value':4.5}, 'Electric Blast N: as Ice Blast, Shock Bolts'),
 ('serratedArrow', 'Serrated Arrow', {'scale':'n','value':5.0,'pow':0.556}, 'Serrated Arrow N: an arrow of N each round, a landed hit leaves 1 Bleed'),
 ('poisonArrow', 'Poison Arrow', {'scale':'n','value':3.5,'pow':0.8}, 'Poison Arrow N: an arrow of N poison each round (N Poison)'),
 ('endurance', 'Endurance', {'scale':'fixed','value':2.5}, 'Endurance: once a fight, a killing blow leaves it at 1 Health'),
 ('temper', 'Temper', {'scale':'n','value':1.5}, 'Temper N: On Ready, an ally beside it gets Tempered N (+N Armor) for the fight'),
 ('sharpen', 'Sharpen', {'scale':'n','value':2.0}, 'Sharpen N: On Ready, an ally beside it gets Sharp N (+N Attack) for the fight'),
 ('gorge', 'Gorge', {'scale':'fixed','value':1.0}, 'Gorge: costs no Lumber and uses no play; the next turn has no play'),
]
kinds = {'poisonDart':'dart.type=poison','iceDart':'dart.type=ice','fireDart':'dart.type=fire','serratedDart':'dart.type=serrated','fireBlast':'blast.type=fire','waterBlast':'blast.type=water','poisonBlast':'blast.type=poison','shockBlast':'blast.type=shock','serratedArrow':'arrow.type=serrated','poisonArrow':'arrow.type=poison'}
for k, label, v, why in adds:
    old = get(k)
    if old and old.get('sknew1'): continue
    row = {'id':k, 'label':label}
    if k in kinds: row['kindOf'] = kinds[k]
    row.update(v); row.update({'theoretical':True,'ownerSet':False,'sknew1':AT + ' (decision SKMAP1-1 a): ' + why + '; ' + EST})
    put(row)
h = get('hibernate')
if h and not h.get('sknew1'):
    put({'id':'hibernate','label':'Hibernate','scale':'fixed','value':0.5,'theoretical':True,'ownerSet':False,'sknew1':AT + ': the new Hibernate (asleep its first 2 rounds, then healed in full and +1/+1); ' + EST,'sknew1Was':{k: h[k] for k in h if k != 'id'}})
rows = [i for i in range(start + 1, end) if lines[i].strip().startswith('{')]
for i in rows: lines[i] = lines[i].rstrip().rstrip(',') + (',' if i != rows[-1] else '')
txt = '\n'.join(lines); json.loads(txt); open(P, 'w').write(txt)
print('ok')
