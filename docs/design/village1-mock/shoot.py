#!/usr/bin/env python3
"""VILLAGE1 mock-up pictures (2026-12-30): every state at 390 x 844 and 1366 x 768, then one contact sheet.
   bash tools/pipeline/locked.sh --class ui python3 docs/design/village1-mock/shoot.py [--bars wood] [--out DIR] [--sheet]
States in mid-moment: a place opening at 1.5 s, the age change at 4.3 s, the old save at 1.4 s. --measure: only the tags at other window sizes."""
import argparse, functools, http.server, os, socketserver, threading
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
ap = argparse.ArgumentParser(); ap.add_argument('--bars', default='cream,wood'); ap.add_argument('--out', default=os.path.join(ROOT, 'tests/out/village1')); ap.add_argument('--sheet', action='store_true'); ap.add_argument('--measure', action='store_true'); ap.add_argument('--only-sheet', action='store_true'); ap.add_argument('--states', default='1,2,3,4,5,6,7'); A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_address[1]}/docs/design/village1-mock/index.html?panel=0'
NAMES = ['First visit', 'A place opens', 'Something to collect', 'The village comes of age', 'Everything open', 'Night']
BOXES = """()=>{ const r=e=>e.getBoundingClientRect(), L=[...document.querySelectorAll('.sg>span')].map(e=>[e.textContent,r(e)]), U=['#dock','#nav','#age','#top .sp','#top .me'].map(q=>[q,r(document.querySelector(q))]), hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1, out=[];
  L.forEach(([n,a],i)=>{ L.slice(i+1).forEach(([m,b])=>hit(a,b)&&out.push(n+' x '+m)); U.forEach(([m,b])=>hit(a,b)&&out.push(n+' under '+m)); if(a.left<(innerWidth>=900?224:0)||a.right>innerWidth) out.push(n+' cut'); }); return out; }"""
errs = []
if not A.only_sheet:
  with sync_playwright() as p:
      b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell')
      if A.measure:
          for w, h, d in ((390, 844, 3), (412, 915, 2.625), (360, 640, 3), (1280, 720, 1), (1440, 789, 1), (1920, 940, 1)):
              pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=d); pg.on('pageerror', lambda e: errs.append(str(e)))
              for s in (1, 2, 3, 5): pg.goto(f'{U}&s={s}', wait_until='load'); pg.wait_for_selector('body[data-ready]'); print(w, h, d, s, pg.evaluate("getComputedStyle(document.getElementById('game')).getPropertyValue('--k')"), pg.evaluate(BOXES) or 'clear')
              pg.close()
      for w, h, d in () if A.measure else ((390, 844, 2), (1366, 768, 1)):
          for bars in A.bars.split(','):
              pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=d); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
              for s in map(int, A.states.split(',')):
                  pg.goto(f'{U}&s={s}&bars={bars}', wait_until='networkidle'); pg.wait_for_selector('body[data-ready]'); over = pg.evaluate(BOXES)
                  if s == 2: pg.wait_for_timeout(300); pg.screenshot(path=f'{A.out}/{s}a-{w}-{bars}.png'); pg.evaluate("MOCK.tap('market')"); pg.wait_for_timeout(1500)
                  elif s == 4: pg.evaluate('MOCK.show(3)'); pg.wait_for_timeout(4300)
                  elif s == 7: pg.evaluate('MOCK.show(6)'); pg.wait_for_timeout(1400)
                  else: pg.wait_for_timeout(500)
                  pg.screenshot(path=f'{A.out}/{s}-{w}-{bars}.png'); print(w, bars, s, 'labels:', over or 'clear')
                  if s == 3 and bars == 'cream': pg.evaluate("MOCK.sheet('notice')"); pg.wait_for_timeout(200); print('   sheet on top:', pg.evaluate("(()=>{ const r = document.querySelector('.sheet').getBoundingClientRect(); let n = 0; for(let i = 1; i < 12; i++) for(let j = 1; j < 12; j++) if(!document.elementFromPoint(r.left + r.width * i / 12, r.top + r.height * j / 12)?.closest('.sheet')) n++; return n ? n + ' points covered' : 'yes'; })()")); pg.screenshot(path=f'{A.out}/sheet-{w}.png')
              pg.close()
      b.close()
print('page errors:', errs or 'none')
if A.sheet or A.only_sheet:
    f = ImageFont.load_default(24)
    PW, PH, DW, DH, G = 260, 563, 1000, 563, 16; cw = PW + DW + 3 * G; S = Image.new('RGB', (cw * 2, 60 + 6 * (PH + 44)), (47, 32, 19)); dr = ImageDraw.Draw(S)
    for c, bars in enumerate(('cream', 'wood')):
        dr.text((c * cw + G, 16), ('A  The bars as they are: the scene is painted in their colours' if bars == 'cream' else 'B  The bars as carved wood on this page'), fill=(255, 246, 228), font=f)
        for i, n in enumerate(NAMES):
            y = 60 + i * (PH + 44); dr.text((c * cw + G, y), f'{i + 1}  {n}', fill=(242, 201, 76), font=f)
            for k, (w, W2) in enumerate(((390, PW), (1366, DW))): S.paste(Image.open(f'{A.out}/{i + 1}-{w}-{bars}.png').convert('RGB').resize((W2, PH), Image.LANCZOS), (c * cw + G + k * (PW + G), y + 32))
    S.save(os.path.join(HERE, 'sheet.webp'), quality=86, method=6); print('sheet', S.size)
    # the two kinds of bar side by side, everything open and by night: bars.webp
    f = ImageFont.load_default(34); w = 390 + 1366 * 844 // 768 + 24; B = Image.new('RGB', (w * 2 + 48, (844 + 64) * 2), (30, 22, 14)); dr = ImageDraw.Draw(B)
    for c, (bars, t) in enumerate((('cream', 'A  Cream bars, as on every page'), ('wood', 'B  Wooden bars, on this page'))):
        for r, s in enumerate((5, 6)):
            x, y = 12 + c * (w + 24), r * 908; dr.text((x, y + 12), t if r == 0 else 'The same by night', fill=(255, 246, 228), font=f); a = Image.open(f'{A.out}/{s}-390-{bars}.png').convert('RGB').resize((390, 844), Image.LANCZOS); b = Image.open(f'{A.out}/{s}-1366-{bars}.png').convert('RGB').resize((1366 * 844 // 768, 844), Image.LANCZOS); B.paste(a, (x, y + 60)); B.paste(b, (x + 402, y + 60))
    B.save(os.path.join(HERE, 'bars.webp'), quality=88, method=6); print('bars', B.size)
