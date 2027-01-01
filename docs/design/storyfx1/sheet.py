#!/usr/bin/env python3
"""2027-01-02 (STORYFX1): the contact sheets from sheet.js's pictures: python3 docs/design/storyfx1/sheet.py <in dir>  (1,800 px wide at most, WebP)"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
HERE, IN = os.path.dirname(os.path.abspath(__file__)), sys.argv[1]
N = {3: 'Clovermead · the dry river', 6: 'Gatorback Swamp · lily pads', 7: 'Sable Swampmire · fireflies', 9: 'Caves & Alcoves · echo', 14: 'The Sea Grotto · shining algae', 15: 'Coral Current · soup', 18: 'The Canopy · the rain stops', 21: 'Pinewood Taiga · snow, lantern', 24: 'The Scout Camp · a bridge', 28: 'Painted Canyon · sandstorm', 33: 'Kelp Forest · light in the water', 35: 'The Cenote · echo', 36: 'The Broken Siege · building', 39: 'Ashen Slopes · earthquake', 42: 'Goldfeather Keep · fire', 45: 'Rimefire Springs · quiet snow', 48: 'The Caravan Market · dunes', 49: 'The Old Bramble · the comet'}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
def sheet(w, cols, cw, out):
    L = sorted(glob.glob(IN + '/%d-*.png' % w)); ims = [(int(os.path.basename(f)[len(str(w)) + 1:-4]), Image.open(f).convert('RGB')) for f in L]; h = round(cw * ims[0][1].height / ims[0][1].width); rows = -(-len(ims) // cols)
    S = Image.new('RGB', (cols * (cw + 12) + 12, rows * (h + 40) + 12), '#1a140e'); d = ImageDraw.Draw(S)
    for i, (m, im) in enumerate(ims):
        x, y = 12 + i % cols * (cw + 12), 12 + i // cols * (h + 40); S.paste(im.resize((cw, h), Image.LANCZOS), (x, y + 24)); d.text((x, y), '%d  %s' % (m, N[m]), fill='#f4e3b0', font=font)
    S.save(os.path.join(HERE, out), quality=82, method=6); print(out, S.size, os.path.getsize(os.path.join(HERE, out)) // 1024, 'KB')
sheet(390, 6, 285, 'scenes-390.webp'); sheet(1366, 2, 880, 'big-1366.webp')
