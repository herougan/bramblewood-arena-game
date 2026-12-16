# 2026-12-17 SKALIGN2 review fixes: deck data only (old comments kept), a dated note per changed fight; lists; card flags
import json,re,subprocess
base=subprocess.check_output(['git','show','c86edd7da:arena_app.js']).decode().split('\n')
bk={}
for l in base:
    m=re.search(r'\{ key:"([0-9A-Za-z-]+)"',l)
    if m: bk.setdefault(m.group(1),l)
L=open('arena_app.js').read().split('\n')
def edit(key,fn,note):
    for i,l in enumerate(L):
        if re.search(r'\{ key:"%s"'%re.escape(key),l) and 'kind:' in l:
            l=bk[key]  # restore the old line exactly, then change the data only
            dm=re.search(r'deck:(\{[^}]*\})',l); d=json.loads(dm.group(1)); lm=re.search(r'leaders:(\[[^\]]*\])',l); ld=json.loads(lm.group(1)) if lm else None
            sm=re.search(r'showcase:"([^"]*)"',l); sc=sm.group(1) if sm else None
            d2,ld2,sc2=fn(dict(d),list(ld) if ld is not None else None,sc)
            out=l.replace(dm.group(0),'deck:'+json.dumps(d2,separators=(',',':'))+' /* 2026-12-17 (SKALIGN2): '+note+'; deck (was '+json.dumps(d,separators=(',',':'))+') */',1)
            if lm and ld2!=ld: out=out.replace(lm.group(0),'leaders:'+json.dumps(ld2,separators=(',',':')),1)
            if sm and sc2!=sc: out=out.replace(sm.group(0),'showcase:"%s"'%sc2,1)
            L[i]=out; return
    raise SystemExit('no '+key)
def sub(a,b):
    def f(d,ld,sc):
        if a in d: d[b]=d.get(b,0)+d.pop(a)
        return d,[b if x==a else x for x in ld] if ld else ld,(b if sc==a else sc)
    return f
def swap_count(a,*bs):
    def f(d,ld,sc):
        n=d.pop(a)
        for b,k in bs: d[b]=d.get(b,0)+k
        return d,ld,sc
    return f
for k,b in (('16-3','dam-keeper-beaver'),('16-4','snowshoe-hare'),('16-6','dam-keeper-beaver'),('16-7','bear-cub')):
    edit(k,sub('owl-sentinel',b),'Owl Sentinel to the Frostbitten Shore (Expose, Prepare premiere there); %s stands in'%b)
edit('11-A-1',sub('golden-eagle-diver','gale-swift'),'Golden Eagle off this map (Daunt premieres on Map 28); a swift stands in')
edit('11-A-4',sub('golden-eagle-diver','skunk-gasser'),'Golden Eagle off this map (Daunt premieres on Map 28); a skunk stands in')
edit('68-4',sub('flagellant-vulture','booming-bittern'),'P2: one special vulture a map; a bittern stands in')
edit('68-6',sub('flagellant-vulture','booming-bittern'),'P2: one special vulture a map; a bittern stands in')
def troll(d,ld,sc):
    d['deep-cave-troll']=2; d['mountain-hare']=d.get('mountain-hare',0)+2
    return d,['obsidian-scorpion'],sc
edit('20-5',troll,'P2: one special bear a map; leader Obsidian Scorpion, 2 Deep Cave Trolls and 2 Mountain Hares for variety')
edit('61-2',swap_count('ice-petrel',('owl-sentinel',2),('ice-petrel',0)) if False else (lambda d,ld,sc:(d.update({'owl-sentinel':2,'ice-petrel':d['ice-petrel']-2}) or (d.pop('ice-petrel') if d['ice-petrel']==0 else None) or d,ld,sc)),'Owl Sentinel (Expose, Prepare) premieres here')
edit('21-5',sub('newt-doctor','frost-thistle-lynx'),'Newt Doctor (a pond card) off the Frozen Crown list; a tundra lynx stands in')
edit('64-1',swap_count('quarry-mole',('tithe-collector',3)),'P2: 3 moles a map; Quarry Mole off the list')
edit('64-4',swap_count('quarry-mole',('magpie-collector',2)),'P2: 3 moles a map; Quarry Mole off the list')
edit('64-5',swap_count('quarry-mole',('honey-badger-fury',2),('marmot-stonecutter',2)),'P2: 3 moles a map; Quarry Mole off the list')
for i,l in enumerate(L):   # Map 38: scree-goat out of any deck
    m=re.search(r'\{ key:"(21-[0-9]+)"',l)
    if m and re.search(r'deck:\{[^}]*"scree-goat"',l) and 'kind:' in l: edit(m.group(1),sub('scree-goat','wallcreeper'),'Map 38 variety: a wallcreeper for a second goat')
open('arena_app.js','w').write('\n'.join(L))
# lists
f='canonical/map-pools.json';p=json.load(open(f));m=p['maps']
m['mt']['cards'].remove('owl-nightwatch'); m['mv']['cards'].remove('eagle-diver')
l=m['m21']['cards']; l[l.index('scree-goat')]='wallcreeper'
m['mb']['submaps']['mg'].append('leafy-sea-dragon'); m['mw']['submaps']['ms'].append('velvet-worm')
for x in ("drop owl-nightwatch off mt","drop eagle-diver off mv","drop scree-goat off m21","add wallcreeper on m21","add leafy-sea-dragon on mg","add velvet-worm on ms"):
    p['_changes'].append("2026-12-17 (SKALIGN2) %s: review fixes, variety / premiere carriers (docs/design/skalign2-2026-12-17.md)"%x.replace(' on ',' on ',1).replace(' off ',' off ',1))
open(f,'w').write(json.dumps(p,indent=1,ensure_ascii=False)+'\n')
# card flags
f='canonical/cards.json';c=json.load(open(f))
for x in c:
    if x['id'] in('frost-thistle-lynx','musk-ox-matriarch'): x.pop('unattainable',None)
    if x['id']=='saiga': x.pop('unattainable',None); x.pop('awaitingSource',None); x['source']={'kind':'pack','tier':4,'map':'m21'}
open(f,'w').write(json.dumps(c,indent=2,ensure_ascii=True)+'\n')
