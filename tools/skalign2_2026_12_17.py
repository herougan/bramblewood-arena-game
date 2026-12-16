# 2026-12-17 SKALIGN2: PREMIER2 Maps 21-40 list moves (sheet rows applied separately from the proposal)
import json
f='canonical/map-pools.json'
p=json.load(open(f));m=p['maps']
m['mt']['cards'].remove('owl-sentinel'); m['mfs']['cards'].append('owl-sentinel')
m['mv']['cards'].remove('golden-eagle-diver'); m['mv']['cards'].append('eagle-diver')
m['m4']['submaps']['mjd'].append('fruit-bat-familiar')
json.dump(p,open(f,'w'),indent=1,ensure_ascii=False)
# fights (arena_app.js node lines): P2 repeats. Map 30 (68-x): Flagellant Vulture -> Booming Bittern (a swamp-bird, new species on the map); Map 40 (20-5): elite leader Deep Cave Troll -> Obsidian Scorpion
import re
L=open('arena_app.js').read().split('\n')
for i,l in enumerate(L):
    if re.search(r'key:"68-[467]"',l): L[i]=l.replace('flagellant-vulture','booming-bittern')
    if 'key:"20-5"' in l: L[i]=l.replace('leaders:["deep-cave-troll"]','leaders:["obsidian-scorpion"]')
open('arena_app.js','w').write('\n'.join(L))
# Map 26 list: 4 moles -> 3 (Quarry Mole off; it stays on The Glimmer Depths)
p=json.load(open(f)); p['maps']['mcq']['cards'].remove('quarry-mole'); json.dump(p,open(f,'w'),indent=1,ensure_ascii=False)
# Map 38 (The Frozen Crown, id m21): swap three off-biome cards (swamp hare, pond newt, cave-war bear) for tundra ones; deck 21-5 follows the newt
p=json.load(open(f)); l=p['maps']['m21']['cards']
for a,b in (('marsh-mallow-hare','musk-ox-matriarch'),('newt-doctor','frost-thistle-lynx'),('cave-warlord','saiga')): l[l.index(a)]=b
json.dump(p,open(f,'w'),indent=1,ensure_ascii=False)
L=open('arena_app.js').read().split('\n')
for i,x in enumerate(L):
    if 'key:"21-5"' in x and 'owl-sentinel' in x and 'newt-doctor' in x: L[i]=x.replace('newt-doctor','frost-thistle-lynx')
open('arena_app.js','w').write('\n'.join(L))
# decks: Owl Sentinel out of Map 21's 16-3/4/6/7 for Owl Nightwatch (now on the Map 21 list), into Map 22's 61-2; Golden Eagle out of Map 24's 11-A-1/4 for Eagle Diver
import re
p=json.load(open(f)); p['maps']['mt']['cards'].append('owl-nightwatch'); json.dump(p,open(f,'w'),indent=1,ensure_ascii=False)
L=open('arena_app.js').read().split('\n')
for i,x in enumerate(L):
    if re.search(r'key:"16-[3467]"',x) and 'owl-sentinel' in x: L[i]=x.replace('owl-sentinel','owl-nightwatch')
    if re.search(r'key:"11-A-[14]"',x) and 'golden-eagle-diver' in x: L[i]=x.replace('golden-eagle-diver','eagle-diver')
    if 'key:"61-2"' in x: L[i]=x.replace('"ice-petrel":2','"owl-sentinel":2')
open('arena_app.js','w').write('\n'.join(L))
