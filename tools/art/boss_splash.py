#!/usr/bin/env python3
"""2027-01-02 (package BIGBOSS1): the small map beside a big boss's painting (art/bossart/<boss>-map.webp, about 6 KB), read by bramblewood-bosssplash.js.
Upper half: how near each spot is (sky dark, boss middle, otter and front rocks light). Lower half: what pours or glows (sand, gold cracks and eyes, lava).
python3 tools/art/boss_splash.py      (writes the maps of all rows below; about 30 s). A new boss: a rough outline `out`, a few strokes inside him `ins`, his horizon in H, his own glow.
The card pictures (art/alt/<boss>-splash.webp) are square crops of the same paintings, 512 px, quality 80: (340,22,870,552), (425,120,965,660), (290,105,810,625)."""
import cv2, numpy as np, os
from PIL import Image
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/bossart/'); W = 728; CUT = {}
# rough boss outlines (polygons, generous), sure-inside strokes
P={
'quicksand-queen':dict(
 out=[(590,35),(700,80),(770,140),(890,140),(985,300),(985,335),(1070,340),(1130,350),(1195,420),(1290,600),(1255,615),(1180,545),(1165,640),(1135,690),(1085,690),(1010,660),(900,610),(850,540),(815,640),(780,720),(735,720),(740,600),(700,520),(560,500),(510,570),(470,650),(430,650),(440,590),(500,470),(500,440),(660,430),(600,435),(525,420),(500,300),(440,200),(360,340),(335,330),(380,200),(470,155),(520,180),(515,90)],
 ins=[[(590,130),(600,330)],[(740,230),(740,420)],[(900,230),(930,330)],[(1040,420),(1070,580)],[(840,360),(900,500)],[(530,470),(690,490)],[(790,540),(765,660)],[(950,500),(1030,460),(1100,640)],[(1130,390),(1200,510),(1255,590)],[(490,540),(460,600)],[(620,390),(560,390)]]),
'cave-warlord':dict(
 out=[(510,280),(600,230),(610,140),(660,140),(740,120),(810,90),(880,125),(945,115),(1000,220),(1110,250),(1150,370),(1195,500),(1190,645),(1080,665),(1000,600),(930,660),(850,670),(830,720),(750,720),(680,700),(680,650),(590,650),(580,540),(510,430)],
 ins=[[(640,330),(620,480)],[(800,200),(900,300),(1050,300)],[(900,420),(850,600)],[(1080,420),(1120,600)],[(740,640),(820,690)],[(650,560),(700,620)],[(650,190),(700,200)]]),
'caldera-wyrm':dict(
 out=[(355,560),(385,470),(365,400),(400,290),(520,180),(640,110),(820,65),(890,95),(1010,150),(1140,210),(1300,330),(1400,440),(1390,560),(1300,650),(1000,690),(850,690),(740,760),(725,740),(790,660),(1000,600),(1250,570),(1260,500),(1170,440),(1160,550),(1010,560),(1000,450),(950,420),(890,600),(730,590),(730,500),(660,490),(640,530),(500,530),(500,480),(420,520),(400,575)],
 ins=[[(470,330),(430,430),(560,430)],[(600,250),(800,200),(1000,250)],[(840,330),(900,400),(840,520)],[(1080,300),(1090,480)],[(1250,350),(1340,480),(1250,610),(950,640),(790,700)],[(600,480),(560,500)],[(760,380),(1000,400)],[(700,350),(760,300)]]),
}
OT=(232,615,410,775)
for k,p in P.items():
    im=cv2.imread(S+k+'.webp'); h,w=im.shape[:2]
    m=np.full((h,w),cv2.GC_BGD,np.uint8)
    poly=np.zeros((h,w),np.uint8); cv2.fillPoly(poly,[np.array(p['out'])],1); m[poly>0]=cv2.GC_PR_FGD
    for s in p['ins']: cv2.polylines(m,[np.array(s)],False,int(cv2.GC_FGD),22)
    b=np.zeros((1,65));f=np.zeros((1,65)); cv2.grabCut(im,m,None,b,f,6,cv2.GC_INIT_WITH_MASK)
    r=((m==1)|(m==3)).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(r); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>1500]); r=keep.astype(np.uint8)
    r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    # otter
    m2=np.full((h,w),cv2.GC_BGD,np.uint8); x0,y0,x1,y1=OT; m2[y0:y1,x0:x1]=cv2.GC_PR_BGD
    for s in [[(325,650),(325,740)],[(300,690),(300,710)],[(340,690),(360,690)],[(390,665),(388,680)],[(355,760),(378,635)],[(270,760),(300,745)],[(342,655),(330,650)]]: cv2.polylines(m2,[np.array(s)],False,int(cv2.GC_FGD),8)
    cv2.grabCut(im,m2,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK); o=((m2==1)|(m2==3)).astype(np.uint8); o=cv2.morphologyEx(o,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    CUT[k]=(r,o)
H={'quicksand-queen':(390,),'cave-warlord':(560,),'caldera-wyrm':(470,)}
for k,(hz,) in H.items():
    im=cv2.imread(S+k+'.webp'); h,w=im.shape[:2]; boss,ot=CUT[k]
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); B,G,R=[im[...,i].astype(int) for i in range(3)]; HH,SS,V=[hsv[...,i].astype(int) for i in range(3)]
    y,x=np.mgrid[0:h,0:w]
    d=np.where(y<hz,.08,.14+.72*np.clip((y-hz)/(h-hz),0,1)**1.15).astype(np.float32)
    if k=='quicksand-queen':
        d[(y>=hz)]=np.minimum(d,.9)[y>=hz]
    if k=='cave-warlord': # the rock frame of the cave: warm and dark, tied to the picture's edge
        warm=((R>B+4)&(boss==0)&(ot==0)&((x<270)|(x>1230)|(y<270))).astype(np.uint8); warm=cv2.morphologyEx(warm,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); warm=cv2.morphologyEx(warm,cv2.MORPH_CLOSE,np.ones((61,61),np.uint8))
        n,l,st,_=cv2.connectedComponentsWithStats(warm); edge=set(l[0])|set(l[:,0])|set(l[:,-1]); edge.discard(0); fr=np.isin(l,list(edge))&(y<700)
        d=np.where(fr,np.maximum(np.where(y<620,d,0),.7),d)
    dd=cv2.GaussianBlur(d,(0,0),13 if k=='cave-warlord' else 8)
    b2=cv2.dilate(boss,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))); hx,hy,hr={'quicksand-queen':(620,260,230),'cave-warlord':(630,400,210),'caldera-wyrm':(480,370,220)}[k]
    bd=.47+.13*np.exp(-((x-hx)**2+(y-hy)**2)/(2*(hr*.7)**2))
    bd=np.where(y>600,np.maximum(bd,np.minimum(d,.6)),bd).astype(np.float32)
    a=cv2.GaussianBlur(cv2.dilate(b2,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),5); dd=dd*(1-a)+bd*a
    a=cv2.GaussianBlur(cv2.dilate(ot,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),3); dd=dd*(1-a)+.8*a
    # what moves
    if k=='quicksand-queen':
        g=((V>185)&(SS>45)&(SS<150)&(HH>12)&(HH<30)).astype(np.float32)
        L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); th=cv2.morphologyEx(L,cv2.MORPH_TOPHAT,np.ones((1,61),np.uint8)); g=np.clip((th.astype(np.float32)-22)/40,0,1)*(SS<160)
        box=np.zeros((h,w),np.float32)
        for x0,y0,x1,y1 in [(535,425,575,610),(635,350,680,690),(835,225,895,680),(905,270,985,660),(1040,540,1075,660),(775,520,835,660),(740,500,765,560),(480,590,520,680)]: box[y0:y1,x0:x1]=1
        box=cv2.GaussianBlur(box,(0,0),7); m=g*box; m=cv2.GaussianBlur(m,(0,0),2.2)*1.25
    elif k=='cave-warlord':
        L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); th=cv2.morphologyEx(L,cv2.MORPH_TOPHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27))); g=((R>205)&(R-B>85)&(th>55)).astype(np.float32); floor=(y>655)&(x>400)&(x<1110); paw=cv2.dilate(boss,np.ones((3,3),np.uint8))>0
        core=g*floor*(~paw); m=np.clip(cv2.GaussianBlur(core,(0,0),1.2)*1.3,0,1)*.6+.4*np.clip(cv2.GaussianBlur(core,(0,0),14)*3,0,1); m*=(~(boss>0))
        eyes=((R>225)&(G>150)&(y>385)&(y<420)&(x>545)&(x<700)).astype(np.float32); m=np.maximum(m,cv2.GaussianBlur(eyes,(0,0),3))
    else:
        g=((R>200)&(G>75)&(B<120)&(R-B>110)).astype(np.float32); g=np.maximum(g,((R>165)&(R-B>95)&(G>50)&(boss>0)&(y<480)&(x>560)).astype(np.float32)); g[:230,:400]=0; g[:, :]*=~((x>360)&(x<410)&(y>625)&(y<700)); g[325:380,490:550]=0
        m=np.clip(cv2.GaussianBlur(g,(0,0),2),0,1)*.75+.25*np.clip(cv2.GaussianBlur(g,(0,0),12)*1.5,0,1)
    hh=round(h*W/w); A=cv2.resize(dd,(W,hh),interpolation=cv2.INTER_AREA); M=cv2.resize(np.clip(m,0,1),(W,hh),interpolation=cv2.INTER_AREA)
    o=(np.vstack([A,M])*255).clip(0,255).astype(np.uint8)
    Image.fromarray(o).convert('RGB').save(S+k+'-map.webp',quality=70,method=6); print(k,o.shape,os.path.getsize(S+k+'-map.webp'),os.path.getsize(S+k+'.webp'))
