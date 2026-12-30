import json,os,sys
from PIL import Image
P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','art','village','kit','palette.json')))['colors']
rgb=[tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in P]
def lab(c):
    def f(u):
        u/=255; return ((u+0.055)/1.055)**2.4 if u>0.04045 else u/12.92
    r,g,b=map(f,c); x=(0.4124*r+0.3576*g+0.1805*b)/0.95047; y=0.2126*r+0.7152*g+0.0722*b; z=(0.0193*r+0.1192*g+0.9505*b)/1.08883
    h=lambda t: t**(1/3) if t>0.008856 else 7.787*t+16/116
    return (116*h(y)-16, 500*(h(x)-h(y)), 200*(h(y)-h(z)))
L=[lab(c) for c in rgb]; cache={}
LAMP={(242,201,76),(255,255,255)} # 2026-12-30: too hot for ground and walls
OUT=(21,16,10) # the darkest tone is for outlines only
def near(c,piece=False):
    k=(c,piece)
    if k not in cache:
        l=lab(c); ok=[i for i in range(48) if (piece or rgb[i] not in LAMP) and (rgb[i]!=OUT or sum(c)<75)]
        if c[2]>c[0]+90 and c[2]>170: ok=[rgb.index((111,179,204)),rgb.index((159,211,230)) if (159,211,230) in rgb else rgb.index((255,255,255)),rgb.index((63,122,130))] # 2026-12-30: a blue flame stays blue
        if c[1]>=c[0]-6 and c[1]>c[2]+7 and sum(c)>=75: ok=[i for i in ok if rgb[i][1]>=rgb[i][0]-24 and rgb[i][1]>rgb[i][2]+10] or ok # 2026-12-30: olive shadows stay olive, never brown-grey
        cache[k]=rgb[min(ok,key=lambda i:sum((a-b)**2 for a,b in zip(l,L[i])))]
    return cache[k]
def q(im,piece=False):
    im=im.convert('RGBA'); d=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=d[x,y]
            d[x,y]=(*near((r,g,b),piece),255) if a>=128 else (0,0,0,0)
    return im
if __name__=='__main__':
    q(Image.open(sys.argv[1])).save(sys.argv[2])
