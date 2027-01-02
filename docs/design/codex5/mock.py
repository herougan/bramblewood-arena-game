#!/usr/bin/env python3
# 2027-01-02 (CODEX5): the two directions as pictures, before building.  A "a page is a set", B "my cards first".
#   bash tools/pipeline/locked.sh --class ui python3 docs/design/codex5/mock.py
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
D = Path(__file__).resolve().parent; ART = (D.parents[2] / 'art/cards').as_uri()
def card(n, a, h): return f'<div class="s"><div class="c"><img src="{ART}/{n}.png"><em>{n.replace("-", " ").title()}</em><b class="a">{a}</b><b class="h">{h}</b></div></div>'
def sil(n, where): return f'<div class="s"><div class="c sil"><img src="{ART}/{n}.png"><em>{n.replace("-", " ").title()}</em><small>{where}</small></div></div>'
def pocket(where): return f'<div class="s pk"><i>?</i><small>{where}</small></div>'
OWN = [('rodent-king', 3, 15), ('lodge-engineer', 3, 12), ('elder-willow', 0, 42), ('opossum-faker', 2, 11), ('bee-sentry', 1, 2)]
MISS = [sil('thorn-shrike', 'Fight 5'), sil('driftwood-crab', 'Fight 7'), pocket('Fight 8')]
A_PAGE = lambda t, cnt: f'<section><h2>{t}<u>{cnt}</u></h2><div class="g">{"".join(card(*c) for c in OWN)}{"".join(MISS)}</div></section>'
B_PAGE = lambda t, cnt: f'<section><h2>{t}<u>{cnt}</u></h2><div class="g">{"".join(card(*c) for c in OWN)}{card("pond-trout", 2, 8)}{card("honey-bee", 1, 3)}{card("stag-beetle", 3, 9)}</div><h3>Still to find</h3><div class="g tiny">{pocket("")*4}{sil("thorn-shrike", "")}{sil("driftwood-crab", "")}{pocket("")*2}</div></section>'
CSS = '''*{box-sizing:border-box;margin:0;font-family:Nunito,system-ui} body{background:#4a2f1c;padding:10px;color:#2b1d10}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#f1e7cc;border-radius:12px;padding:6px 10px;margin-bottom:8px;font-size:14px;font-weight:800}
.bar span,.bar button{min-height:32px;display:flex;align-items:center;gap:4px} button{background:#fffaf0;border:1px solid #c9b48a;border-radius:9px;padding:0 10px;font-weight:800} .on{background:#8a5a22;color:#fff} .sp{flex:1}
.prog{display:inline-block;width:90px;height:8px;border-radius:4px;background:#d8c9a4} .prog:before{content:"";display:block;width:60%;height:100%;border-radius:4px;background:#8a5a22}
main{display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#3a2515;padding:10px;border-radius:14px} section{background:#e6e0b8;border-radius:8px;padding:8px}
h2{font-size:15px;display:flex;justify-content:space-between;border-bottom:1px solid #bbb08a;padding-bottom:4px;margin-bottom:6px} h2 u{text-decoration:none;font-size:12px} h3{font-size:12px;margin:10px 0 4px}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px} .tiny{grid-template-columns:repeat(8,1fr)}
.s{aspect-ratio:.72;border-radius:8px;position:relative;background:#f3efd3;padding:3px;min-width:0} .c{position:relative;height:100%;border-radius:6px;overflow:hidden;border:2px solid #2f6b3a;background:#b9d6b0}
.c img{width:100%;height:100%;object-fit:cover;image-rendering:pixelated} em{position:absolute;top:3px;left:3px;right:3px;font-style:normal;font-size:10px;font-weight:800;text-align:center;background:#f1da98;border-radius:3px;line-height:1.15}
.a,.h{position:absolute;bottom:3px;color:#fff;font-size:15px;text-shadow:0 0 3px #000,0 0 3px #000} .a{left:6px} .h{right:6px}
.sil{border:2px dashed #9a8c66;background:#d8d2aa} .sil img{filter:brightness(0);opacity:.28} .sil em{background:none;color:#4d4126} .c small,.pk small{position:absolute;bottom:4px;left:0;right:0;text-align:center;font-size:11px;font-weight:800;color:#4d4126}
.pk{border:2px dashed #9a8c66;background:none;display:grid;place-items:center} .pk i{font-style:normal;font-weight:800;font-size:24px;color:#857649}
@media(max-width:600px){main{grid-template-columns:1fr;padding:6px} main section+section{display:none} .hide{display:none!important} .bar{font-size:13px} .tiny{grid-template-columns:repeat(8,1fr)}}'''
def page(kind):
    seg = '<button class="on">By map</button><button>By pack</button><button>All</button>' if kind == 'A' else '<button class="on">All</button><button>By map</button><button>By pack</button>'
    nxt = '<div class="bar"><span>📚 Collection level 2</span><i class="prog"></i><span>3 new cards: a free 🌈 look</span><span class="sp"></span><button>Next: Map 2 · Fight 5 ›</button></div>'
    tools = f'<div class="bar">{seg}<span class="sp"></span><span>◆ 7/11 ◆ 6/6</span><button>🔍<span class="hide">Search</span></button><button>⇅<span class="hide">Sort</span></button><button>⛃<span class="hide">Filter</span></button><button>⋯<span class="hide">More</span></button></div>'
    P = A_PAGE if kind == 'A' else B_PAGE
    return f'<meta charset="utf-8"><style>{CSS}</style>{nxt}{tools}<main>{P("Map 2 · The Ford" if kind == "A" else "Card album", "5 of 8" if kind == "A" else "13 owned")}{P("Map 3 · Reed Marsh" if kind == "A" else "Card album", "5 of 8" if kind == "A" else "page 2")}</main>'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for k in 'AB':
            f = D / f'{k}.html'; f.write_text(page(k))
            for w, h in ((390, 844), (1366, 768)):
                pg = await b.new_page(viewport={'width': w, 'height': h}); await pg.goto(f.as_uri()); await pg.wait_for_timeout(600)
                png = D / f'{k}-{w}.png'; await pg.screenshot(path=str(png)); Image.open(png).save(png.with_suffix('.webp'), quality=80); png.unlink(); await pg.close()
            f.unlink()
        await b.close()
asyncio.run(main())
