#!/usr/bin/env python3
"""Squint test: each screen beside a grey, blurred copy, plus the type ladder and small tap targets (2026-12-14, package UITOOLS1).

    python3 tools/ui/squint.py /home/claude/page10-canvas/project/home-v2-*.dc.html --out /tmp/home-squint.png
    python3 tools/ui/squint.py tests/out/shots/home-390.webp --out /tmp/live-home-squint.png   # a tools/shot.py picture

In the blurred copy only hierarchy survives: you should still find the one primary action, then two or three
groups, in that order (the squint test of Refactoring UI, Wathan and Schoger, and Impeccable's layout pass).
For html it also prints the font sizes in use (a step under 1.2x reads flat; text under 12 px is too small on a
phone) and every button, link or [role=button] smaller than 44 x 44 px (the thumb rule). One contact sheet out.
"""
import argparse, functools, http.server, os, socketserver, threading
from PIL import Image, ImageDraw, ImageFilter, ImageOps

PROBE = r"""() => {
  const sizes = {}, small = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode.textContent.trim(), el = w.currentNode.parentElement;
    if (!/[\p{L}\p{N}]/u.test(t) || !el || !el.getClientRects().length) continue;  // emoji-only text is an icon, not type
    const px = Math.round(parseFloat(getComputedStyle(el).fontSize));
    sizes[px] = (sizes[px] || 0) + t.length;
  }
  document.querySelectorAll('button,a[href],[role=button],input,select').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width && (r.width < 44 || r.height < 44)) small.push(`${(el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 18)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  });
  return {sizes, small};
}"""


def serve(folder):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Srv(socketserver.ThreadingTCPServer):
        daemon_threads = True
        def handle_error(self, *a): pass  # the browser drops connections it no longer needs
    httpd = Srv(('127.0.0.1', 0), functools.partial(Quiet, directory=folder))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def shoot(files, vw, vh):
    from playwright.sync_api import sync_playwright
    out, httpd = [], serve(os.path.dirname(os.path.abspath(files[0])))
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': vw, 'height': vh})
        for f in files:
            pg.goto(f'http://127.0.0.1:{httpd.server_address[1]}/{os.path.basename(f)}')
            pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(250)
            m = pg.evaluate(PROBE)
            sizes = sorted((int(k), v) for k, v in m['sizes'].items())
            steps = [b2 / a2 for (a2, _), (b2, _) in zip(sizes, sizes[1:])]
            flat = [f'{a2}>{b2}' for ((a2, _), (b2, _)), r in zip(zip(sizes, sizes[1:]), steps) if r < 1.2]
            print(f'{os.path.basename(f)}: sizes {[s for s, _ in sizes]}' + (f'  flat steps {flat}' if flat else '')
                  + (f'  UNDER 12px {[s for s, _ in sizes if s < 12]}' if sizes and sizes[0][0] < 12 else '')
                  + (f'\n  small targets: {m["small"]}' if m['small'] else ''))
            out.append((os.path.basename(f), Image.open(__import__('io').BytesIO(pg.screenshot())).convert('RGB')))
        b.close()
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('files', nargs='+', help='html files from one folder, or png screenshots')
    ap.add_argument('--out', default='/tmp/squint.png')
    ap.add_argument('--viewport', default='390x844')
    ap.add_argument('--scale', type=float, default=0.5, help='size of each picture in the sheet')
    a = ap.parse_args()
    vw, vh = map(int, a.viewport.split('x'))
    pngs = [f for f in a.files if f.endswith('.png')]
    pics = [(os.path.basename(f), Image.open(f).convert('RGB')) for f in pngs]
    htmls = [f for f in a.files if not f.endswith('.png')]
    pics += shoot(htmls, vw, vh) if htmls else []
    w, h = int(vw * a.scale), int(vh * a.scale)
    cols = min(len(pics), 4)
    rows = (len(pics) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * (2 * w + 12), rows * (h + 22)), 'white')
    d = ImageDraw.Draw(sheet)
    for i, (name, im) in enumerate(pics):
        im = im.resize((w, int(im.height * w / im.width))).crop((0, 0, w, h))
        sq = ImageOps.grayscale(im).filter(ImageFilter.GaussianBlur(max(2, w / 60))).convert('RGB')
        x, y = (i % cols) * (2 * w + 12), (i // cols) * (h + 22)
        sheet.paste(im, (x, y + 18)); sheet.paste(sq, (x + w, y + 18))
        d.text((x + 2, y + 3), name.replace('.dc.html', ''), fill='black')
    sheet.save(a.out)
    print('sheet:', a.out)


if __name__ == '__main__':
    main()
