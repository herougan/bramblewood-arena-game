#!/usr/bin/env python3
"""VILLAGEART1 (2026-12-30): cut the chosen cells out of the PixelLab sheets, reduce them to the kit palette and write
art/village/kit/<piece>.png + kit.json (size, foot anchor, layer). Prompts per sheet: village_prompts.json.
  python3 tools/art/village_cut.py <dir with the pulled sheets> [...]"""
import glob, json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from village_quant import q
KIT = os.path.join(HERE, '..', '..', 'art', 'village', 'kit')
# piece: (sheet id, cells across, cell, layer, group); layer 1 lies flat, 2 stands (sorted by its foot), 3 flies above
P = {
 'plot': ('78528f4022',4,0,1,'plot'), 'plot-b': ('78528f4022',4,3,1,'plot'),
 'notice-1': ('26470fbb4a',4,0,2,'notice'), 'notice-2': ('6cb9ef0162',4,0,2,'notice'),
 'camp-1': ('138007700e',4,0,2,'camp'), 'camp-2': ('fd0c717754',4,2,2,'camp'),
 'market-1': ('0bc369b889',4,0,2,'market'), 'market-2': ('284eeada0a',4,0,2,'market'),
 'arena-1': ('7a9a66dfd9',4,1,2,'arena'), 'arena-2': ('0800ee026c',4,0,2,'arena'),
 'library-1': ('b87ca5e411',4,2,2,'library'), 'library-2': ('e71c7da40a',4,0,2,'library'),
 'tavern-1': ('a1a58e14b0',4,2,2,'tavern'), 'tavern-2': ('82fab07019',4,4,2,'tavern'),
 'port': ('288db79d91',2,2,1,'port'), 'lighthouse': ('074abaeefc',4,4,2,'lighthouse'), 'gate': ('e244f45371',4,0,2,'gate'),
 'well': ('fba044071b',4,0,2,'well'), 'circle': ('522d9b36a9',4,0,2,'circle'), 'windmill': ('4713214c81',4,0,2,'windmill'),
 'bridge': ('9d414fefe7',4,0,1,'bridge'), 'watchtower': ('a71c9e13f1',4,4,2,'watchtower'), 'shrine': ('cb60fbda5e',4,5,2,'shrine'),
 'beehives': ('75c39698d9',4,0,2,'beehives'), 'nest-tree': ('2cb2485caa',4,4,2,'nest-tree'), 'forge': ('ccee45e29d',4,0,2,'forge'),
 'greenhouse': ('226b143afc',4,0,2,'greenhouse'), 'plinth': ('5c33f9009d',4,2,2,'plinth'), 'signpost': ('a5dafddfef',4,5,2,'signpost'),
 'lamp-lit': ('17af53f0f4',4,0,2,'lamp'), 'lamp-unlit': ('ea3574d765',4,8,2,'lamp'), 'cart': ('f0c3e3c707',4,0,2,'cart'),
 'crates': ('ec8221a12c',4,0,2,'crates'), 'nets': ('0728e1b034',4,0,2,'nets'),
 'boat-row': ('8646fb076e',4,0,2,'boat'), 'boat-sail': ('8646fb076e',4,1,2,'boat'), 'boat-awning': ('8646fb076e',4,10,2,'boat'),
 'tree-a': ('97aa326916',4,1,2,'tree'), 'tree-b': ('97aa326916',4,5,2,'tree'), 'tree-c': ('97aa326916',4,9,2,'tree'),
 'pine-a': ('a3f4f93664',4,0,2,'tree'), 'pine-b': ('a3f4f93664',4,1,2,'tree'), 'pine-c': ('a3f4f93664',4,5,2,'tree'),
 'rock-a': ('7e5a73cd00',8,0,2,'rock'), 'rock-b': ('7e5a73cd00',8,8,2,'rock'), 'rock-c': ('7e5a73cd00',8,40,2,'rock'), 'rock-d': ('7e5a73cd00',8,32,2,'rock'),
 'fence': ('7bfbd1d1bb',8,0,2,'fence'), 'flowers-a': ('4d4b1ad587',8,0,1,'flowers'), 'flowers-b': ('4d4b1ad587',8,2,1,'flowers'),
 'bush-a': ('b2fe080a4d',8,0,2,'bush'), 'bush-b': ('b2fe080a4d',8,8,2,'bush'), 'bunting': ('b2be89056c',4,0,2,'bunting'),
 'stall-a': ('0bc369b889',4,1,2,'stall'), 'stall-b': ('0bc369b889',4,10,2,'stall'), 'stall-c': ('0bc369b889',4,14,2,'stall'),
 'campfire-1': ('73b235f1f4',8,0,2,'campfire'), 'campfire-2': ('73b235f1f4',8,6,2,'campfire'), 'campfire-3': ('73b235f1f4',8,39,2,'campfire'),
 'bird-1': ('f3dbdb028d',8,1,3,'bird'), 'bird-2': ('f3dbdb028d',8,40,3,'bird'), 'bird-3': ('f3dbdb028d',8,56,3,'bird'),
}
FILES = {}
for d in sys.argv[1:]:
    ix = json.load(open(os.path.join(d, 'index.json')))
    FILES.update({k: os.path.join(d, e['file']) for k, e in ix.items()})
kit, cut = {}, []
for name, (sheet, across, n, layer, group) in P.items():
    im = Image.open(FILES[sheet]).convert('RGBA'); c = im.width // across
    cell = im.crop((n % across * c, n // across * c, n % across * c + c, n // across * c + c))
    cell.putalpha(cell.getchannel('A').point(lambda a: 255 if a >= 128 else 0))
    box = cell.getbbox()
    if box[0] == 0 or box[1] == 0 or box[2] == c or box[3] == c: cut.append(name)  # touches its cell: maybe a cut side
    piece = q(cell.crop(box), piece=True); piece.save(os.path.join(KIT, name + '.png'))
    kit[name] = {'w': piece.width, 'h': piece.height, 'foot': [piece.width // 2, piece.height - 1], 'layer': layer,
                 'group': group, 'sheet': sheet, 'cell': n, 'map': None}  # map: the village design (VILLAGE1) sets when a place opens
for g in ('notice', 'camp', 'market', 'arena', 'library', 'tavern'):
    for age, name in enumerate(('plot', g + '-1', g + '-2')):
        kit[name].setdefault('ages', {})[g] = age
json.dump(kit, open(os.path.join(KIT, 'kit.json'), 'w'), indent=1)
print(len(kit), 'pieces; touching a cell edge:', cut)
