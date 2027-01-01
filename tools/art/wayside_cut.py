#!/usr/bin/env python3
"""MAPACT1 (2026-12-25): the road's small stops as sprites, cut from art the game already owns (nothing generated or bought).

python3 tools/art/wayside_cut.py [--sheet out.png] [--models dir] [names...]
  models: u2net.onnx and isnet-general-use.onnx (rembg's GitHub release files, as tools/art/cutout.py), default ~/.u2net

Row: name: (source, how, crop, extra). how: 'u' u2net, 'i' isnet, 'a' the source's own alpha, 'g' grabCut inside the crop, 'p' the crop is a traced outline, 'c' the grey water inside the crop, 'd' the black inside the crop. crop: x0,y0,x1,y1 in source px (a card: on a 128 px grid).
extra: big = keep only the largest body, sky = drop light blue between antlers, fill = close holes, glare / path = drop the bright scrap beside or behind it, glass = pale tint, pale = no colour of its own, (r, g, b) = clay of that colour on the body, eyes and spikes left alone. Writes art/wayside/<name>.png: trimmed, 1 px warm outline, palette PNG.
"""
import argparse, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); OUT = os.path.join(ROOT, 'art', 'wayside')
SCENE, BLD = 'art_staging/village/scene.webp', 'art_staging/village/buildings.webp'
# the lantern in the badger's paw, traced by hand on the 256 px picture (a mask cannot tell it from the lit fur beside it)
LAMP = [(91, 142.5), (102, 142.5), (103, 147), (107.5, 150.5), (111, 152.5), (111, 154.5), (108, 155), (108.7, 184), (111, 186.5), (111, 189), (107.5, 191.5), (82.5, 191.5), (76.5, 187.5), (77, 184.5), (78.3, 183.5), (78.3, 156), (77, 153), (78.5, 151), (83, 147.3), (88.5, 146.5), (89, 144)]
T = {
 # map curiosities (MAP_CURIOSITIES)
 'signpost': ('sergeant-bramblefox', 'i'), 'scarecrow': ('straw-training-dummy', 'u', (78, 0, 128, 128), 'big'), 'beehive': ('nest', 'u', (50, 0, 128, 54), 'big'),
 'bottle': ('shell-drop-gull', 'i'), 'crab': ('driftwood-crab', 'u'), 'lantern': ('parish-sergeant', 'p', LAMP), 'ashcairn': (BLD, 'a', (443, 494, 534, 588), 'big'),
 'peddler': ('ore-smelter-mole', 'u'), 'echo': ('torch', 'u', None, 'big'), 'glowpool': ('glowworm-cluster', 'u'), 'baobab': ('old-willow-of-the-ford', 'u'), 'drum': ('rivergate-drummer', 'u'),
 'icefish': ('ice-fish', 'u', None, 'big'), 'shell': ('moonshell-snail', 'u', None, 'big'), 'wreck': ('barnacle-fortress', 'u', None, 'big'), 'wisp': ('marsh-wisp', 'u', None, 'big'), 'anvil': ('tempering-stone', 'u', None, 'big'),
 'bones': ('bone-diviner', 'u'), 'kelpknot': ('kelpborn-otter', 'u'), 'thread': ('gallery-orb-weaver', 'u', None, 'big'), 'cartwheel': ('pack-mule', 'i', None, 'big'), 'antler': ('ur-elk', 'u', None, 'big', 'sky'),
 'wolfsbane': ('wolfsbane-harrier', 'u'), 'glassrose': ('rafflesia', 'u', None, 'big', 'glass'), 'kettle': ('teatime-toad', 'u', None, 'big'), 'payroll': ('magnate-duck', 'u'), 'coin': ('golden-magpie', 'u'),
 # 2026-12-25 (MAPS2238): the discoveries of Maps 22-38, each named after the card it is cut from
 'harp-seal-pup': ('harp-seal-pup', 'u', None, 'big'), 'open-ocean-hermit-crab': ('open-ocean-hermit-crab', 'u', None, 'big'), 'salvager-hermit-crab': ('salvager-hermit-crab', 'u', None, 'big'), 'smoke-raccoon': ('smoke-raccoon', 'u', None, 'big'),
 'electric-ray': ('electric-ray', 'u', None, 'big'), 'prospector-mole': ('prospector-mole', 'u', None, 'big'), 'courier-pigeon': ('courier-pigeon', 'u', None, 'big'), 'horned-lizard': ('horned-lizard', 'u', None, 'big', 'pale'), **{'lizard-' + k: ('horned-lizard', 'u', None, 'big', 'pale', v) for k, v in {'red': (214, 72, 44), 'yellow': (236, 188, 52), 'blue': (84, 138, 206)}.items()},
 'boulder': ('trebuchet-crew', 'p', [(162 + 22 * np.cos(t), 56 + 22 * np.sin(t)) for t in np.linspace(0, 6.28, 40)]), 'tar': ('art/maps/mtr.png', 'd', (198, 0, 252, 30), 'big'), 'pool': ('spring-rain', 'c', (15, 87, 108, 112), 'big'),
 'pale-oryx': ('pale-oryx', 'u', None, 'big'), 'carrion-beetle': ('carrion-beetle', 'u', None, 'big'), 'ammonite-fossil': ('ammonite-fossil', 'u', None, 'big'), 'snow-owl-sentinel': ('snow-owl-sentinel', 'i', None, 'big'), 'octopus-tactician': ('octopus-tactician', 'u', None, 'big'),
 'glimmer-spider': ('glimmer-spider', 'i', None, 'big'), 'garden-tiger-moth': ('garden-tiger-moth', 'i', None, 'big'), 'slow-loris': ('slow-loris', 'u', None, 'big'), 'trebuchet-crew': ('trebuchet-crew', 'i', None, 'big'), 'snow-ermine': ('snow-ermine', 'u', None, 'big'), 'snow-leopard': ('snow-leopard', 'i', None, 'big'),
 # the well, the small cave, the courier, the riddle, the wandering merchants, the Ambush
 'well': (SCENE, 'g', (808, 590, 892, 708), 'big', 'path'), 'dweller': ('tiny-cave-dweller', 'u'), 'courier': ('art/npc/mouse.png', 'g', (26, 18, 102, 122), 'big', 'glare'), 'owl': ('vigil-owl', 'i', None, 'big'),
 'marrow': ('elder-tortoise', 'u'), 'juniper': ('cunning-vixen', 'u'), 'bristle': ('parish-sergeant', 'i'), 'raider-bird': ('crimson-wing-duelist-cadet', 'u'), 'raider-otter': ('otter-centurion', 'u'),
 # places that open on the road (FEATURE_SPOTS); arena, nest, market, raid keep their art/areas sprite
 'deck': (BLD, 'a', (440, 632, 560, 752), 'big'), 'forge': (BLD, 'a', (100, 572, 248, 706), 'big'), 'fieldkit': ('sworn-shieldbearer', 'u'), 'backpack': ('daily-post', 'u'), 'shop': ('millipede-hauler', 'u'),
 'shop3': ('dromedary', 'i'), 'shop5': ('lichen-tortoise', 'u', None, 'big'), 'hamper': ('pack-rat-looter', 'u'), 'wanderer': ('monitor-rambler', 'i'), 'codex': ('owl-fletcher', 'i', None, 'big'),
 'skillcodex': ('alpine-marmot', 'u'), 'mapcodex': ('woodcock-lookout', 'u'), 'testlab': ('demo-panda', 'u'), 'stomp': ('war-elephant', 'u'), 'tavern': ('buzzed-chipmunk', 'u'), 'gauntlet': ('great-gate', 'u'),
 # errand givers without a cut-out in art/portraits
 'mole': ('art/npc/mole.png', 'u', None, 'fill'), 'heron': ('art/npc/heron.png', 'g', (30, 14, 104, 122), 'big'),
}
# 2027-01-01 (ART35): redrawn by art35_curios_2027_01_01.py; a run without names leaves them alone
REDRAWN = {'garden-tiger-moth', 'electric-ray', 'horned-lizard', 'carrion-beetle', 'trebuchet-crew', 'snow-ermine'}
_S = {}
def net(im, how, d):
    import onnxruntime as ort
    name, n = ('u2net', 320) if how == 'u' else ('isnet-general-use', 1024)
    s = _S.get(name) or _S.setdefault(name, ort.InferenceSession(os.path.join(d, name + '.onnx'), providers=['CPUExecutionProvider']))
    a = np.asarray(im.convert('RGB').resize((512, 512), Image.NEAREST).resize((n, n), Image.LANCZOS)).astype(np.float32); a /= max(a.max(), 1e-6)
    a = (a - np.array([.485, .456, .406], np.float32)) / np.array([.229, .224, .225], np.float32) if how == 'u' else a - .5
    o = s.run(None, {s.get_inputs()[0].name: a.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]; o = (o - o.min()) / (o.max() - o.min() + 1e-9)
    return np.asarray(Image.fromarray((o * 255).astype(np.uint8)).resize(im.size, Image.BOX)) > 127
def grab(im):
    import cv2
    a = np.asarray(im.convert('RGB'))[:, :, ::-1].copy(); h, w = a.shape[:2]; k = 4; a = cv2.resize(a, (w * k, h * k), interpolation=cv2.INTER_NEAREST)
    m = np.zeros(a.shape[:2], np.uint8); cv2.setRNGSeed(1); cv2.grabCut(a, m, (k * 2, k * 2, (w - 4) * k, (h - 4) * k), np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_RECT)
    return np.asarray(Image.fromarray(((m == 1) | (m == 3)).astype(np.uint8) * 255).resize((w, h), Image.BOX)) > 127
def cut(name, d):
    src, how, crop, *ex = (list(T[name]) + [None])[:3] + list(T[name][3:])
    im = Image.open(os.path.join(ROOT, src if '/' in src else 'art/cards/%s.png' % src)).convert('RGBA')
    if crop and how != 'p' and '/' not in src: crop = [round(c * im.width / 128) for c in crop]
    if how == 'p':
        k = Image.new('L', im.size); ImageDraw.Draw(k).polygon(crop, fill=255); m = np.asarray(k) > 0
    elif how == 'g':
        im = im.crop(crop); m = grab(im)
    else:
        q = np.asarray(im).astype(int); m = net(im, how, d) if how in 'ui' else q[..., 3] > 127 if how == 'a' else q[..., :3].max(2) < 62 if how == 'd' else (np.ptp(q[..., :3], 2) < 44) & (q[..., 2] >= q[..., 0] - 2) & (q[..., :3].mean(2) > 96)
        if crop: k = np.zeros_like(m); k[crop[1]:crop[3], crop[0]:crop[2]] = True; m = m & k
    lab, n = ndi.label(m, np.ones((3, 3))); size = ndi.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, [int(np.argmax(size)) + 1] if 'big' in ex else [i + 1 for i, s in enumerate(size) if s >= .006 * size.max()])
    hole, n = ndi.label(~m)   # only pin holes are closed: a gap between legs stays a gap
    for i, s in enumerate(ndi.sum(~m, hole, range(1, n + 1))):
        if s <= 6: m |= hole == i + 1
    a = np.asarray(im).copy()
    if 'sky' in ex: m &= ~((a[..., 2] > 150) & (np.arange(a.shape[0])[:, None] < .4 * a.shape[0]))
    if 'glare' in ex: m &= ~((a[..., 0] > 205) & (a[..., 1] > 185) & (np.arange(a.shape[0])[:, None] < .4 * a.shape[0])); m = ndi.binary_opening(m) | (m & (np.arange(a.shape[0])[:, None] > .4 * a.shape[0]))
    if 'path' in ex: m &= ~((a[..., 0] > 200) & (a[..., 1] > 175) & (a[..., 2] > 120)) # the pale road seen between the posts
    if 'fill' in ex: m = ndi.binary_fill_holes(m)
    if how == 'c': m = ndi.binary_fill_holes(m); a[..., :3] = np.clip(a[..., :3] * [.72, 1.02, 1.3], 0, 255) # rain water, a little bluer
    if 'pale' in ex: a[..., :3] = np.clip(70 + a[..., :3].mean(2, keepdims=True) * 1.35 * [1, .97, .9], 0, 255)
    if 'glass' in ex:
        L = a[..., :3].mean(2) / 255; a[..., :3] = np.clip(np.stack([120 + 150 * L, 150 + 170 * L, 190 + 120 * L], -1), 0, 255)
    a[..., 3] = m * 255
    p = np.pad(a, ((1, 1), (1, 1), (0, 0))); m = np.pad(m, 1); p[ndi.binary_dilation(m) & ~m] = (30, 24, 20, 255); p[~ndi.binary_dilation(m)] = 0
    o = Image.fromarray(p); o = o.crop(o.getbbox()); clay = [e for e in ex if isinstance(e, tuple)]
    if clay: # the lizard: below the spikes, round the eyes
        q = np.asarray(o).copy(); yy, xx = np.mgrid[:q.shape[0], :q.shape[1]]; on = (yy > 46) & (np.hypot(xx - 80, yy - 62) > 13) & (np.hypot(xx - 143, yy - 62) > 13); L = q[..., :3].mean(2, keepdims=True) / 235
        q[..., :3] = np.where(on[..., None], np.clip(L * np.array(clay[0]) * .85 + q[..., :3] * .15, 0, 255), q[..., :3]); o = Image.fromarray(q)
    return o
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('names', nargs='*'); ap.add_argument('--sheet'); ap.add_argument('--models', default=os.path.expanduser('~/.u2net')); a = ap.parse_args(); os.makedirs(OUT, exist_ok=True)
    done = []
    for n in a.names or [n for n in T if n not in REDRAWN]:
        o = cut(n, a.models); o.quantize(200, method=Image.Quantize.FASTOCTREE).save(os.path.join(OUT, n + '.png'), optimize=True); done.append((n, o))
    if a.sheet:
        w = 150; S = Image.new('RGB', (9 * w, (len(done) + 8) // 9 * (w + 12)), (96, 140, 80))
        for k, (n, o) in enumerate(done):
            z = min(w / o.width, w / o.height); t = o.resize((int(o.width * z), int(o.height * z)), Image.NEAREST); x, y = k % 9 * w, k // 9 * (w + 12); S.paste(t, (x, y), t); ImageDraw.Draw(S).text((x + 2, y + w), '%s %dx%d' % (n, *o.size), fill='white')
        S.save(a.sheet)
