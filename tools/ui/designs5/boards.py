#!/usr/bin/env python3
"""2026-12-30 (package DESIGNS5): builds the boards from cards.py, wires.py, notes.py and tools/ui/label.py's raw shots.
    python3 tools/ui/designs5/boards.py build                                               # HTML and canvas files (no browser)
    bash tools/pipeline/locked.sh --class ui python3 tools/ui/designs5/boards.py render [board ...]   # WebP into docs/design/designs5
Canvas folder: $R5CANVAS (default /home/claude/r5canvas/project): canvas.json, *.dc.html, img-designs5/. Nothing here publishes."""
import hashlib, html, json, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); UI = os.path.dirname(HERE); ROOT = os.path.dirname(os.path.dirname(UI))
sys.path += [HERE, UI, os.path.dirname(UI)]
import cards as K, label as L
from label_pages import pages
from wires import W
import notes as N
CANVAS = os.environ.get('R5CANVAS', '/home/claude/r5canvas/project'); HTML = '/home/claude/out/designs5/html'; OUT = os.path.join(ROOT, 'docs/design/designs5')
RAW, RAWB = L.RAW, '/home/claude/out/designs5/raw-before'
IMG = os.path.join(CANVAS, 'img-designs5'); esc = html.escape
CSS = """body{margin:0;background:#efe7d6}.sheet{box-sizing:border-box;position:relative;background:#f7f0e0;color:#2c1e14;font:600 16px/1.4 Nunito,system-ui,sans-serif;padding:32px}.sheet *{box-sizing:border-box}
.sheet h1{font:800 36px/1.1 "Baloo 2",system-ui,sans-serif;margin:0}.sheet h2{font:800 22px/1.2 "Baloo 2",system-ui,sans-serif;margin:0 0 6px}.sheet p{margin:0}.lead{color:#665240;font-size:18px;margin:6px 0 24px!important;max-width:1200px}.mut{color:#665240}.sheet a{color:#1f5a86}
.pin{display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:13px;background:#c41470;color:#fff;font:800 14px/1 Nunito,sans-serif;flex:none}.leg{display:grid;gap:7px;margin:12px 0 0;padding:0;list-style:none}.leg li{display:flex;gap:9px;align-items:flex-start;font-size:15px;line-height:1.35}
.tag{display:inline-block;background:#e6d9ba;border-radius:4px;padding:1px 7px;font-size:14px;font-weight:700}"""
FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&amp;family=Nunito:wght@600;700;800&amp;family=Caveat:wght@700&amp;display=swap">'
MARKS = {}  # board -> what it was made of, so a measured height is used only for the same board
BOARDS = []  # (file key, title, canvas page, w, h, css, body)
def add(key, title, page, w, css, body, h=None, est=1700): BOARDS.append(dict(key=key, title=title, page=page, w=w, h=h, css=css, body=body, est=est))  # est: the height until the board is rendered again

# ---- 1. twenty cards
CARDCSS = K.CSS + """.dz{display:grid;grid-template-columns:330px 1fr;gap:28px;padding:22px 0 26px;border-top:2px solid #d9cba6}.dz h2 b{color:#c41470;margin-right:8px}.dz .t p{margin:0 0 8px;font-size:15px}.dz .t b{font-weight:800}
.dz .fs,.pk .fs{display:flex;gap:22px;align-items:flex-start;background:#4a3a2a;border-radius:8px;padding:20px 22px 24px}.dz .sm{display:grid;gap:22px 16px;grid-template-columns:repeat(3,120px);justify-items:start;align-content:start;margin-left:8px}.pick{background:#f4b73c;color:#2a1804;border-radius:4px;padding:2px 9px;font:800 15px/1.3 Nunito;margin-left:8px;vertical-align:3px}
.num{display:flex;gap:6px;flex-wrap:wrap}.num span{background:#e6d9ba;border-radius:4px;padding:2px 7px;font-size:14px;font-weight:700}"""
SURE = {'read': 'source read', 'search': 'search extract', 'earlier': 'checked earlier', 'memory': 'from memory, not checked', 'ours': 'our own game'}
def dz(i, d):
    m = N.METRICS.get(d['key']); pick = N.PICKS.get(d['key'])
    nums = f'<div class="num"><span>number at 64 px: {m["num64"]} px high</span><span>picture seen at 120 px: {m["art120"]}%</span></div>' if m else ''
    small = ''.join(K.face(d, c, 120) for c in K.CARDS) + ''.join(K.face(d, c, 64) for c in K.CARDS)
    return f"""<div class="dz"><div class="t"><h2><b>{i}</b>{esc(d['name'])}{f'<span class="pick">Pick {pick[0]}</span>' if pick else ''}</h2><p>{esc(d['what'])}</p>
<p><b>(a)</b> {esc(d['a'])} <span class="mut">({SURE[d['sure']]})</span><br><b>(b)</b> {esc(d['b'])}</p><p><b>Gives up:</b> {esc(d['gives'])}</p>{f'<p><b>Why:</b> {esc(pick[1])}</p>' if pick else ''}{nums}</div>
<div class="fs">{''.join(K.face(d, c, 240) for c in K.CARDS)}<div class="sm">{small}</div></div></div>"""
def cardboards():
    for n in range(5):
        part = list(enumerate(K.D, 1))[n * 4:n * 4 + 4]
        add(f'cards-{n + 1}', f'Card designs {part[0][0]} to {part[-1][0]}', 'cards', 1680, CARDCSS, f"""<h1>Card designs {part[0][0]} to {part[-1][0]}</h1><p class="lead">The same three real cards at 240, 120 and 64 px: one with skills and a cost, one plain, one building. Rarity colour is left out on purpose.</p>""" + ''.join(dz(i, d) for i, d in part), est=1760)
    cell = lambda i, d: f'<div class="gc"><div class="gh"><b>{i}</b> {esc(d["name"])}{" ★" if d["key"] in N.PICKS else ""}</div><div class="gr">{"".join(K.face(d, c, 120) for c in K.CARDS)}</div><div class="gr">{"".join(K.face(d, c, 64) for c in K.CARDS)}</div></div>'
    today = '<div class="gc now"><div class="gh">Today, in the game</div><img src="img-designs5/today-120.webp" alt="Today\'s card face at 120 and 64 px" style="width:410px;display:block"></div>'
    add('cards-0', 'All twenty at playing size', 'cards', 1880, CARDCSS + '.gg{display:grid;grid-template-columns:repeat(4,1fr);gap:26px 20px}.gc{background:#4a3a2a;border-radius:8px;padding:12px 14px 18px;color:#fff6e4}.gc.now{background:#2f4a2c}.gh{font:800 18px/1.3 "Baloo 2";margin-bottom:10px}.gh b{color:#ffb3d6}.gr{display:flex;gap:16px;margin-bottom:16px}.gr:last-child{margin:0}', f"""<h1>All twenty at playing size</h1><p class="lead">120 px is a list. 64 px is a hard test: a phone's board draws them at 75. Look from a step away: which numbers can you still read? ★ marks my three picks.</p><div class="gg">{today if os.path.exists(os.path.join(IMG, 'today-120.webp')) else ''}{''.join(cell(i, d) for i, d in enumerate(K.D, 1))}</div>""", est=2200)

def pickboard():
    from PIL import Image
    src = os.path.join(RAW, 'fight-390.png')
    if not os.path.exists(src): return
    Image.open(src).convert('RGB').crop((158, 800, 630, 1032)).save(os.path.join(IMG, 'today-board.webp'), quality=92, method=6)
    big = lambda d, c: K.face(d, c, 64).replace('--w:64', '--w:180')  # the phone's face, enlarged
    mini = lambda d, c: K.face(d, c, 64).replace('--w:64', '--w:75'); rows = ''
    for d in sorted((d for d in K.D if d['key'] in N.PICKS), key=lambda d: N.PICKS[d['key']][0]):
        n, why = N.PICKS[d['key']]; t, o, b = K.CARDS
        rows += f"""<div class="pk"><div><h2><b>Pick {n}</b> {esc(d['name'])}</h2><p>{esc(why)}</p><p class="mut">Gives up: {esc(d['gives'])}</p></div><div class="fs">{K.face(d, t, 240)}<div class="two">{K.face(d, t, 120)}{K.face(d, K.HURT, 120)}</div><div class="four"><div>{mini(d, t)}{mini(d, K.HURT)}{mini(d, b)}</div><div class="cb">{mini(d, t)}{mini(d, K.HURT)}{mini(d, b)}</div></div><div class="four big"><div>{big(d, K.HURT)}{big(d, b)}</div></div></div></div>"""
    add('cards-01', 'My three picks, in a fight', 'cards', 1650, CARDCSS + """.pk{display:grid;grid-template-columns:380px 1fr;gap:30px;border-top:2px solid #d9cba6;padding:22px 0 26px}.pk h2 b{color:#c41470;margin-right:6px}.pk p{margin:0 0 9px}.two{display:grid;gap:22px}.four{display:grid;gap:26px;align-content:start}.four>div{display:flex;gap:20px}.cb{filter:url(#deut)}.hd{display:grid;grid-template-columns:380px 1fr;gap:30px;margin-bottom:8px}.hd .c4{display:flex;padding-left:22px;font-weight:800;font-size:15px}.hd .c4 span:nth-child(1){width:262px}.hd .c4 span:nth-child(2){width:142px;flex:none}.hd .c4 span:nth-child(1){flex:none}.hd .c4 span:nth-child(3){width:287px;flex:none}.hd .c4 span:nth-child(4){padding-left:8px}.big{margin-left:8px}.now .lg{width:472px;height:232px}.now{display:flex;gap:26px;align-items:flex-start;background:#4a3a2a;border-radius:8px;padding:20px 22px}.now img{width:236px;height:116px;display:block}""",
        f"""<svg width="0" height="0" style="position:absolute"><filter id="deut"><feColorMatrix type="matrix" values="0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.01182 0.04294 0.968881 0 0  0 0 0 1 0"/></filter></svg><h1>My three picks, in a fight</h1><p class="lead">Coral and green are back since today, but on the phone's board two things are still missing. The sword and the heart are gone there, and a number that a fight has changed turns white again, on a red or green chip.</p>
<div class="pk"><div><h2>Today, on a phone</h2><p>Numbers about 9 px high. Health is white because these three are hurt. Without the colours only the place tells you which number is which.</p></div><div class="now"><div><div><img src="img-designs5/today-board.webp" alt="Three units on today's phone board"></div><div class="cb" style="margin-top:12px"><img src="img-designs5/today-board.webp" alt="The same three units as a colour-blind player sees them"></div></div><img class="lg" src="img-designs5/today-board.webp" alt="The same three units, twice as big"></div></div>
<div class="hd"><span></span><div class="c4"><span>Up close</span><span>In a list: new, then hurt</span><span>On a phone: new, hurt, a building. Below: for a colour-blind player (deuteranopia)</span><span>The phone's hurt card and building, enlarged</span></div></div>{rows}""", est=1680)

# ---- 2. comparison boards
WCSS = """.cmp{display:flex;gap:30px;align-items:flex-start}.col{flex:none}.scr{position:relative;background:#e3e1dc;border:3px solid #8d8a84;border-radius:12px;overflow:hidden}.scr.pc{border-radius:8px}.bx{position:absolute;background:#c6c3bc;border-radius:4px}.bx.main{background:#4b4944}.bx.art{background:repeating-linear-gradient(135deg,#cfccc5 0 10px,#d9d6cf 10px 20px)}.bx.in{background:none;display:grid;gap:3%}.bx.in i{background:#b9b6ae;border-radius:3px}.bx.list i{height:auto}
.bx .pin{position:absolute;left:4px;top:4px}.bx.main .pin{left:50%;top:50%;transform:translate(-50%,-50%)}.ours{display:block;width:390px;border-radius:12px}.right{flex:1;min-width:0}.right .cmp{align-items:flex-start}.txt{display:grid;grid-template-columns:1.35fr .8fr 1.05fr;gap:28px;border-top:2px solid #d9cba6;margin-top:26px;padding-top:20px}.txt ul{margin:0;padding-left:20px}.txt li{margin-bottom:6px}.prop{background:#2f4a2c;color:#f6efd8;border-radius:8px;padding:14px 18px;font-size:17px}.prop h2{color:#f4b73c}.src{font-size:14px;margin-top:6px!important}.leg.two{grid-template-columns:1fr 1fr;width:390px}"""
def inner(kind):
    if kind[:3] == 'row': n = int(kind[3]); return f'grid-template-columns:repeat({n},1fr)', '<i></i>' * n
    if kind[:4] == 'grid': c, r = int(kind[4]), int(kind[5]); return f'grid-template-columns:repeat({c},1fr)', '<i></i>' * (c * r)
    if kind == 'list': return 'grid-template-columns:1fr', '<i></i>' * 8
    if kind == 'ring': return '', ''.join(f'<i style="position:absolute;left:{x}%;top:{y}%;width:20%;height:34%"></i>' for x, y in ((40, 0), (6, 18), (74, 18), (20, 64), (60, 64)))
    if kind == 'path': pts = ((46, 96), (24, 78), (62, 78), (12, 58), (44, 60), (74, 56), (24, 38), (60, 36), (40, 18), (72, 16), (50, 2)); return '', ''.join(f'<i style="position:absolute;left:{x}%;top:{y - 3}%;width:11%;height:4.6%;border-radius:50%"></i>' for x, y in pts)
def wire(w):
    ww, hh = (300, 640) if w['shape'] == 'phone' else (560, 352); out = ''
    for i, (x, y, bw, bh, kind, _) in enumerate(w['boxes'], 1):
        k = kind if kind in ('main', 'art', 'box') else 'in' + (' list' if kind == 'list' else ''); st, ins = inner(kind) if k[:2] == 'in' else ('', '')
        out += f'<div class="bx {k}" style="left:{x}%;top:{y}%;width:{bw}%;height:{bh}%;{st}">{ins}<span class="pin">{i}</span></div>'
    leg = ''.join(f'<li><span class="pin">{i}</span><span>{esc(b[5])}</span></li>' for i, b in enumerate(w['boxes'], 1))
    return f"""<div class="col" style="width:{ww}px"><h2>{esc(w['game'])}</h2><div class="scr {w['shape']}" style="width:{ww}px;height:{hh}px">{out}</div><p class="src mut">{esc(w['how'])} <a href="{esc(w['link'])}">Source</a></p><ul class="leg">{leg}</ul></div>"""
def controls(key):
    """how many things you can tap on our phone screen, from the shot's own page"""
    dom = L.soup(RAW, key, 390); dom = dom.select_one({'detail': '.card-detail-card', 'pack': '#packOpenOverlay', 'reward': '.winloss-card'}.get(key, 'body')) or dom  # an open window counts alone
    seen = [e for e in dom.select('button, a[href], [role=button], input, select, summary, [data-defid]') if e.get('data-r')]
    return len([e for e in seen if not any(p in seen for p in e.parents)])
def compare():
    P = {p['key']: p for p in pages()}
    for key, wires in W.items():
        n, s = N.COMPARE.get(key), P[key]
        if not n or not os.path.exists(os.path.join(RAW, key + '-390.png')): continue
        im, bx = L.pinned(RAW, s, 390, 780, 26); im.save(os.path.join(IMG, f'ours-{key}.webp'), quality=84, method=6)
        rows = [(i + 1, p[0]) for i, (p, b) in enumerate(zip(s['parts'], bx)) if b]
        leg = ''.join(f'<li><span class="pin">{i}</span><span>{esc(t)}</span></li>' for i, t in rows)
        ours = f"""<div class="col" style="width:390px"><h2>Ours today</h2><img class="ours" src="img-designs5/ours-{key}.webp" alt="Our {esc(s['title'])} on a phone with numbered pins"><p class="src mut">{(lambda c: f'{c} thing' + ('s' if c != 1 else ''))(controls(key))} to tap on a phone. Say "{L.say(s)}, number {rows[0][0] if rows else 1}".</p><ul class="leg two">{leg}</ul></div>"""
        name = L.say(s); right = max(1010, sum((300 if w['shape'] == 'phone' else 560) + 30 for w in wires) - 30); rowsH = 330 + 844 + 34 * ((len(rows) + 1) // 2)
        body = f"""<h1>{esc(name)}, beside other games</h1><p class="lead">Grey boxes are our own drawings of where things sit, with none of their pictures or words. The dark box is the one main action.</p><div class="cmp">{ours}<div class="right"><div class="cmp">{''.join(wire(w) for w in wires)}</div>
<div class="txt"><div><h2>What they do that we don't</h2><ul>{''.join(f'<li>{esc(x)}</li>' for x in n['they'])}</ul></div><div><h2>Principle</h2><p>{esc(n['principle'])}</p></div><div class="prop"><h2>Proposal</h2><p>{esc(n['proposal'])}</p></div></div></div></div>"""
        add(f'compare-{key}', f"{name}, beside other games", 'compare', 64 + 390 + 30 + right, WCSS, body, est=max(rowsH, 1480))

# ---- 3. principles, before and after
def cut(src, dst, w, box=None):
    """our own picture, cut to box (fractions) and scaled to w px"""
    from PIL import Image
    im = Image.open(src).convert('RGB')
    if box: im = im.crop((int(box[0] * im.width), int(box[1] * im.height), int(box[2] * im.width), int(box[3] * im.height)))
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(os.path.join(IMG, dst), quality=84, method=6); return im.size
def principles():
    css = """.pr{display:grid;grid-template-columns:330px 1fr;gap:28px;border-top:2px solid #d9cba6;padding:22px 0}.pr .ba{display:flex;gap:20px;align-items:flex-start}.pr figure{margin:0}.pr img{display:block;border-radius:6px}.pr figcaption{font-weight:800;margin-bottom:6px}.pr p{margin:0 0 9px!important}.v{display:inline-block;border-radius:4px;padding:2px 9px;font-weight:800;color:#fff}.v.yes{background:#2f6d2a}.v.part{background:#8a5a00}.v.no{background:#a33333}"""
    out = ''
    for i, c in enumerate(N.CHANGES, 1):
        figs = ''
        for side in ('before', 'after'):
            src, w, box, cap = c[side]
            if not os.path.exists(src): figs += f'<figure style="width:{w}px"><figcaption>{side.capitalize()}: {esc(cap)}</figcaption><p class="mut">No picture of this yet.</p></figure>'; print('missing', src); continue
            cut(src, f'pr-{i}-{side}.webp', w * 2 if w < 420 else w, box); figs += f'<figure><figcaption>{side.capitalize()}: {esc(cap)}</figcaption><img src="img-designs5/pr-{i}-{side}.webp" alt="{side}: {esc(cap)}" style="width:{w}px"></figure>'
        out += f"""<div class="pr"><div><h2>{i}. {esc(c['name'])}</h2><p>{esc(c['what'])}</p><p><b>(a)</b> {esc(c['a'])}<br><b>(b)</b> {esc(c['b'])}</p><p><span class="v {c['verdict'][0]}">{esc(c['verdict'][1])}</span></p><p>{esc(c['honest'])}</p></div><div class="ba">{figs}</div></div>"""
    add('principles', 'How I used the principles', 'principles', 1680, css, f'<h1>How I used the principles</h1><p class="lead">{esc(N.PRLEAD)}</p>{out}', est=3000)

def today():
    """today's face of the same three cards, cut from the game (cardset shot, 2x): 120 px row over 64 px row"""
    from PIL import Image
    f = os.path.join(RAW, 'cardset-1366.png')
    if not os.path.exists(f): return
    im = Image.open(f).convert('RGB'); W2 = Image.new('RGB', (820, 612), (58, 44, 32)); r = [[int(v) for v in e['data-r'].split(',')] for e in L.soup(RAW, 'cardset', 1366).select('#uglSet .card-tile')]
    for i, (x, y, w, h) in enumerate(r[3:9]): W2.paste(im.crop((2 * x - 14, 2 * y - (0 if i == 4 else 16), 2 * (x + w) + 14, 2 * (y + h) + 56)), ((i % 3) * (274 if i < 3 else 164), 0 if i < 3 else 378 + (16 if i == 4 else 0)))  # the plain card has no badge on top, and the shot's row above reaches into that gap
    W2.save(os.path.join(IMG, 'today-120.webp'), quality=90, method=6)

def labels():
    from PIL import Image
    for s in pages():
        f = os.path.join(OUT, f"label-{s['key']}.webp")
        if not os.path.exists(f): continue
        shutil.copy(f, IMG); w, h = Image.open(f).size
        add('label-' + s['key'], s['title'] + ', with names', 'labels', w, '', f'<img src="img-designs5/label-{s["key"]}.webp" alt="{esc(s["title"])} with numbered parts" style="display:block;width:{w}px;height:{h}px">', h)

def build():
    from PIL import Image
    for d in (CANVAS, HTML, IMG, OUT): os.makedirs(d, exist_ok=True)
    for c in K.CARDS: Image.open(os.path.join(ROOT, 'art/cards', c['id'] + '.png')).convert('RGB').resize((256, 256), Image.NEAREST).save(os.path.join(IMG, c['id'] + '.png'), optimize=True)
    for n, t in (('img-designs5', IMG), ('fonts', os.path.join(ROOT, 'fonts'))):
        p = os.path.join(HTML, n)
        if not os.path.islink(p): os.symlink(t, p)
    today(); labels(); cardboards(); pickboard(); compare(); principles()
    sizes = json.load(open(SIZES)) if os.path.exists(SIZES) else {}
    for b in BOARDS:
        bare = b['key'].startswith('label-'); sheet = b['body'] if bare else f'<div class="sheet" style="width:{b["w"]}px">{b["body"]}</div>'; css = 'body{margin:0}' if bare else CSS + b['css']
        open(os.path.join(HTML, b['key'] + '.html'), 'w').write(f'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="fonts/fonts.css"><style>{css}</style>{sheet}')
        mark = hashlib.md5((css + b['body']).encode()).hexdigest()[:10]; old = sizes.get(b['key']); MARKS[b['key']] = mark; b['h'] = b['h'] or (old[0] if isinstance(old, list) and old[1] == mark else b['est'])
        open(os.path.join(CANVAS, b['key'] + '.dc.html'), 'w').write(f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(b['title'])}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{'' if bare else FONT}
<style>{css}</style>
</helmet>
{sheet}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{b['w']},"height":{b['h']}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
""")
    names = [('labels', 'Our pages, with names'), ('compare', 'Beside other games'), ('cards', 'A normal card: 20 designs'), ('principles', 'How I used the principles')]; boards = {}; at = {}
    order = lambda b: (b['page'], b['key'] != 'cards-0')
    for b in sorted(BOARDS, key=lambda b: [n for n, _ in names].index(b['page'])):
        cols = {'labels': 4, 'compare': 2, 'cards': 2, 'principles': 1}[b['page']]; a = at.setdefault(b['page'], dict(i=0, x=0, y=0, row=0))
        if a['i'] and a['i'] % cols == 0: a['x'] = 0; a['y'] += a['row'] + 120; a['row'] = 0
        boards[b['key'] + '.dc.html'] = dict(x=a['x'], y=a['y'], w=b['w'], h=b['h'], title=b['title'], page=b['page']); a['x'] += b['w'] + 80; a['row'] = max(a['row'], b['h']); a['i'] += 1
    json.dump({'v': 3, 'createdOnFiles': {'v': 1, 'at': '2026-12-30T10:00:00Z'}, 'title': 'Bramblewood designs: round 5 (12-30)', 'launch': {'view': 'canvas'}, 'pages': [dict(id=i, name=n) for i, n in names], 'boards': boards}, open(os.path.join(CANVAS, 'canvas.json'), 'w'), indent=1)
    keep = {b['key'] + '.dc.html' for b in BOARDS}
    for f in os.listdir(CANVAS):
        if f.endswith('.dc.html') and f not in keep: os.remove(os.path.join(CANVAS, f))
    used = '\n'.join(open(os.path.join(CANVAS, f)).read() for f in keep); open(os.path.join(os.path.dirname(CANVAS), 'designs5-images.txt'), 'w').write('\n'.join(sorted('img-designs5/' + f for f in os.listdir(IMG) if 'img-designs5/' + f in used)) + '\n')
    json.dump(MARKS, open(SIZES + '.marks', 'w'))
    print(len(BOARDS), 'boards', {n: sum(b['page'] == n for b in BOARDS) for n, _ in names}, 'heights to measure:', [b['key'] for b in BOARDS if not b['key'].startswith('label-') and not (isinstance(sizes.get(b['key']), list) and sizes[b['key']][1] == MARKS[b['key']])])

SIZES = '/home/claude/out/designs5/sizes.json'; METR = '/home/claude/out/designs5/metrics.json'
METRICJS = """()=>{ const out = {}; document.querySelectorAll('.dz .c[data-d]').forEach(c=>{ const k = c.dataset.d, s = c.dataset.s; const o = out[k] = out[k] || {over: []};
  if(s === '64' && c.dataset.c === 'sea-turtle-elder'){ const b = c.querySelector('.a b'); if(b){ const f = getComputedStyle(b), x = document.createElement('canvas').getContext('2d'); x.font = f.fontWeight + ' ' + f.fontSize + ' "Baloo 2"'; o.num64 = Math.round(x.measureText('4').actualBoundingBoxAscent); } }
  const R = c.getBoundingClientRect(); c.querySelectorAll('.nm, .a, .h, .sk, .cost, .wait').forEach(e=>{ if(getComputedStyle(e).display === 'none') return; const r = e.getBoundingClientRect(); if(e.scrollWidth > e.clientWidth + 1 || r.left < R.left - 8 || r.right > R.right + 8) o.over.push(c.dataset.c + ' ' + s + ' ' + e.className); }); }); return out; }"""
def render(names):
    import asyncio, functools, http.server, socketserver, threading, shot, io
    from playwright.async_api import async_playwright
    from PIL import Image, ImageChops
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    httpd = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=HTML)); httpd.daemon_threads = True; threading.Thread(target=httpd.serve_forever, daemon=True).start()
    marks = json.load(open(SIZES + '.marks')); sizes = json.load(open(SIZES)) if os.path.exists(SIZES) else {}; met = json.load(open(METR)) if os.path.exists(METR) else {}
    async def go():
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=shot.CHROME if os.path.exists(shot.CHROME) else '/opt/pw-browsers/chromium')
            for f in sorted(os.listdir(HTML)):
                k = f[:-5]
                if not f.endswith('.html') or k.startswith('label-') or (names and not any(k.startswith(n) for n in names)): continue
                pg = await b.new_page(viewport={'width': 1800, 'height': 1200}); await pg.goto(f'http://127.0.0.1:{httpd.server_address[1]}/{f}'); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(300)
                el = pg.locator('.sheet'); box = await el.bounding_box(); sizes[k] = [round(box['height'] + .5), marks.get(k)]
                im = Image.open(io.BytesIO(await el.screenshot(timeout=120000))).convert('RGB'); path = os.path.join(OUT, k + '.webp')
                for q in (90, 84, 76, 66, 55):
                    im.save(path, quality=q, method=6)
                    if os.path.getsize(path) < 900_000: break
                print(k, im.size, os.path.getsize(path) // 1024, 'KB', 'q', q, flush=True)
                if k.startswith('cards-') and k != 'cards-0':
                    for d, m in (await pg.evaluate(METRICJS)).items(): met.setdefault(d, {}).update(m)
                    await pg.add_style_tag(content='.c .art{background-image:none!important;background-color:#ff00ff!important}')
                    for h in await pg.query_selector_all('.dz .c[data-s="120"][data-c="sea-turtle-elder"]'):
                        t = Image.open(io.BytesIO(await h.screenshot())).convert('RGB').resize((120, 150)); hit = sum(1 for r, g, bb in zip(*[iter(t.tobytes())] * 3) if r > 200 and g < 60 and bb > 200); met[await h.get_attribute('data-d')]['art120'] = round(100 * hit / (120 * 150))
                await pg.close()
            await b.close()
    asyncio.run(go()); httpd.shutdown(); json.dump(sizes, open(SIZES, 'w')); json.dump(met, open(METR, 'w'), indent=1)
    for d, m in met.items(): print(d, {k: v for k, v in m.items() if k != 'over'}, 'OVERFLOW ' + str(m['over'][:4]) if m.get('over') else '')

if __name__ == '__main__':
    if sys.argv[1:2] == ['render']: render(sys.argv[2:])
    else: build()
