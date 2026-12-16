# Screenshots every PUZZLE1 mock page at 390x844 (phone) and 1366x860 (run: python3 -I shoot.py [name ...]); no game code involved.
# Same shape as docs/design/rogue2-mock/shoot.py; PNGs become WebP through tools/agent/webp.py (docs keep WebP only). --png keeps the PNGs (for squint / detect).
import sys, pathlib, subprocess
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parent
root = here.parent.parent.parent
keep = '--png' in sys.argv
names = [a for a in sys.argv[1:] if not a.startswith('--')] or [p.stem for p in sorted(here.glob('*.html'))]
out = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for n in names:
        for w, h in ((390, 844), (1366, 860)):
            pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            pg.goto(f'file://{here}/{n}.html'); pg.wait_for_timeout(700)
            f = here / f'{n}-{w}.png'; pg.screenshot(path=str(f)); pg.close(); out.append(str(f))
    b.close()
if not keep:
    subprocess.run([sys.executable, '-I', str(root / 'tools/agent/webp.py'), *out, '--delete'], check=True)
