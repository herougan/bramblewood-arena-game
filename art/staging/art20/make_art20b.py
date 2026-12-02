#!/usr/bin/env python3
"""ART20b (2026-12-02): slot JSON, chalk overlay and mock-ups from one image per map.
Run from the repo root. Slots measured on <id>-top2.png (128 px, centre of each patch)."""
import json
from PIL import Image, ImageDraw, ImageFilter
D='art/staging/art20/'
XS={'m1':[25.2,45.3,65.4,85.5,105.3],'mb':[14.8,39.2,63.1,87.2,112.3],'mu':[17.2,39.9,63.4,86.5,109.1],'md':[18.4,40.8,64,87.1,109.7]}
YS={'m1':(42.9,88.6),'mb':(26,96),'mu':(19.7,105.5),'md':(36.8,92)}
R={'m1':8,'mb':10,'mu':10,'md':10}
CARDS=['cottontail','abbey-goose','badger-lumberjack']
SC=4
def overlay(base,slots,r):
    big=base.resize((128*SC,128*SC),Image.NEAREST).convert('RGBA')
    glow=Image.new('RGBA',big.size,(0,0,0,0)); ring=Image.new('RGBA',big.size,(0,0,0,0))
    g=ImageDraw.Draw(glow); d=ImageDraw.Draw(ring)
    for x,y in slots:
        cx,cy=x*SC,y*SC; R4=(r+1)*SC
        g.ellipse((cx-R4-6,cy-R4-6,cx+R4+6,cy+R4+6),outline=(255,244,205,200),width=10)
        d.ellipse((cx-R4,cy-R4,cx+R4,cy+R4),outline=(255,250,230,235),width=3)
    glow=glow.filter(ImageFilter.GaussianBlur(7))
    return Image.alpha_composite(Image.alpha_composite(big,glow),ring)
for n in XS:
    base=Image.open(D+n+'-top2.png').convert('RGB')
    slots=[[XS[n][i],YS[n][j]] for j in range(2) for i in range(5)]
    json.dump({'image':n+'-top2.png','size':128,'rows':2,'cols':5,'radius':R[n],'slots':slots},open(D+n+'-slots.json','w'))
    plain=base.resize((128*SC,128*SC),Image.NEAREST).convert('RGBA'); hl=overlay(base,slots,R[n])
    for im in (plain,hl):
        for k,si in enumerate((1,7,3)):
            c=Image.open('art/cards/%s.png'%CARDS[k]).convert('RGBA').resize((76,76),Image.NEAREST)
            cx,cy=slots[si][0]*SC,slots[si][1]*SC
            ImageDraw.Draw(im).rectangle((cx-40,cy-40,cx+39,cy+39),fill=(20,14,10,255))
            im.paste(c,(int(cx-38),int(cy-38)))
    m=Image.new('RGB',(128*SC*2+12,128*SC),(18,18,18)); m.paste(plain.convert('RGB'),(0,0)); m.paste(hl.convert('RGB'),(128*SC+12,0))
    m.save('docs/screens/art20/%s-mock2.png'%n)
