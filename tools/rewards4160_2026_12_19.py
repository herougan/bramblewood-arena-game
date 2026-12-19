# REWARDS4160 (2026-12-19): Maps 41-56 first-clear rewards and one skirmish exclusive per map (TESTDEBT4-B30).
import json,re
C='canonical/cards.json'; cards=json.load(open(C)); by={c['id']:c for c in cards}
EXC={'icefletch-fox':('m6','17-2'),'badger-berserker':('mi','17-A-3'),'scree-goat':('m22','22-4'),
     'magpie-collector':('mcm','26-5'),'static-fennec':('msn','30-5'),'shoal-shark':('mj','10-A-3')}
for i,(m,n) in EXC.items():
    c=by[i]; c['source']={'kind':'map','id':m,'node':n}
    c['creatorNote']=(c.get('creatorNote') or '')+f" 2026-12-19 (REWARDS4160): source pack -> map {m} {n}: the skirmish-exclusive first-clear card of its own map (Maps 41-56 pay one a map)."
json.dump(cards,open(C,'w'),indent=2,ensure_ascii=True); open(C,'a').write('\n')
A='arena_app.js'; s=open(A).read()
for k in ['m6:17-2','mi:17-A-3','m22:22-4','mj:10-A-3','mi:17-A-1']:
    s,n=re.subn(r"  '%s': '[^']+',[^\n]*\n"%re.escape(k),'',s); assert n==1,k
NEW={'mcm:26-1':'tithe-collector','mcm:26-2':'elephant','mcm:26-3':'alley-cat','msn:30-1':'spectral-tarsier','msn:30-2':'okapi','msn:30-3':'voltwing-bat','mi:17-A-1':'snow-ermine'}
rows=''.join(f"  '{k}': '{v}', // 2026-12-19 (REWARDS4160): Maps 41-56 pay a first clear too: a pack card of the map's list in the fight's deck (GD-5)\n" for k,v in NEW.items())
i=s.index('/* GD5-TABLE-END */'); j=s.rindex('};',0,i); s=s[:j]+rows+s[j:]
open(A,'w').write(s)
