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
def near(c):
    if c not in cache:
        l=lab(c); cache[c]=rgb[min(range(48),key=lambda i:sum((a-b)**2 for a,b in zip(l,L[i])))]
    return cache[c]
def q(im):
    im=im.convert('RGBA'); d=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=d[x,y]
            d[x,y]=(*near((r,g,b)),255) if a>=128 else (0,0,0,0)
    return im
if __name__=='__main__':
    q(Image.open(sys.argv[1])).save(sys.argv[2])
