#!/usr/bin/env python3
"""2027-01-02 (package VFXHUB1; owner 18:24: "Let's have a VFX hub, shared to this web-battle-game project"): builds and checks .vfxhub/.

    python3 tools/hub/build_vfx.py                builds the Effects Lab and Playground, plays any effect that has no moving tile yet, builds, checks
    python3 tools/hub/build_vfx.py --no-lab       use the Lab already in .fxcat
    python3 tools/hub/build_vfx.py --no-capture   do not play missing effects (their tiles stay still)
A first build on a fresh checkout plays about 1430 effects (some 45 minutes; `vfx_capture.py --minutes 9` does it in parts).
Publishing is not done here: the coordinator publishes .vfxhub/ and puts its address into tools/hub/build_hub.py VFX_HUB_URL."""
import base64, datetime, json, os, re, shutil, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import vfx_data, vfx_capture as C  # noqa: E402
OUT = os.path.join(ROOT, '.vfxhub'); NUMBERS = os.path.join(HERE, 'vfx_numbers.json')
LIMIT, MAX_FILES, MAX_TOTAL, PER_SHEET = 1_500_000, 250, 60_000_000, 24
rd = lambda *p: open(os.path.join(ROOT, *p), encoding='utf-8').read()

# the kinds he looks effects up by; the first pattern that matches the id, name or old type wins
KINDS = [('Story scene', r'story|dialog|cutscene|\bscene\b|bubble'), ('Emote', r'emote'), ('Chest and packs', r'chest|\bpack|loot'),
         ('Expedition', r'expedition|rogue|exfx|exanim|\brw[-_]|wilds|rivals?\b|artefact|campfire'), ('Boss and raid', r'boss|raid|dungeon'),
         ('Death', r'death|\bdie[sd]?\b|dying|\bfell\b|shatter|grave|destroy'), ('Spawn', r'spawn|summon|\bland|arriv|deploy|revive|arise|\bdraw'),
         ('Hit', r'attack / hit|\batk|\bhits?\b|dodge|evade|strike|blow|arrow|damage|\bdmg'), ('Field and weather', r'field|\bfld|weather|zone|\btile|rain|snow|storm|night|\bday\b'),
         ('Status', r'status'), ('Skill', r'skill effect|\bsk-|sk40'), ('Map and world', r'\bmap|world|conquest|village|battlefield|castle|bramble'),
         ('Card look', r'card look|foil|rarity|card-'), ('Atmosphere', r'atmosphere|ambien'), ('Screens and words', r'.')]
def kind(i, name, typ):
    s = f'{i} {name} {typ}'.lower().replace('_', '-')
    return next(k for k, p in KINDS if re.search(p, s))

def manifest_dates(ids):
    """id -> the day the newest Lab manifest that names it was added (so a week's new work sorts first)"""
    out = {}; day = ''; d = 'tools/effects-lab/manifest'  # one log for all of them: older files keep the inventory's own date
    for ln in subprocess.run(['git', 'log', '--since=2026-12-20', '--diff-filter=A', '--name-only', '--format=@%cs', '--', d], cwd=ROOT, capture_output=True, text=True).stdout.split():
        if ln.startswith('@'): day = ln[1:]
        elif os.path.exists(os.path.join(ROOT, ln)):
            for i in set(re.findall(r"""['"]([\w-]+)['"]""", rd(ln))) & ids: out[i] = max(out.get(i, ''), day)
    return out

def collect():
    """-> (effects, films, old) with numbers. old = the rows of the Master Hub's former VFX tab (all of them are in effects)."""
    old = vfx_data.build(ROOT)[0]
    reg = {r['id']: r for r in json.load(open(os.path.join(C.CACHE, 'registry.json'), encoding='utf-8'))}
    dates = manifest_dates(set(reg))
    eff = []
    for i, name, status, typ, date, note, src in old:
        eff.append({'id': i, 'name': name, 'status': status, 'type': typ, 'date': date, 'words': note, 'src': src})
    have = {e['id'] for e in eff}
    for i, r in reg.items():
        if i in have: continue
        hook = r.get('hook') or ''
        st = 'existing' if hook and not re.search(r'lab only|not hooked|no caller|^future', hook, re.I) else 'proposed'
        eff.append({'id': i, 'name': r['name'], 'status': st, 'type': r['area'], 'date': 'unknown', 'words': r.get('trigger') or '', 'src': 'reg'})
    for e in eff:
        e['date'] = max(e['date'] if re.match(r'\d{4}-', e['date']) else '', dates.get(e['id'], '')) or 'unknown'
        e['kind'] = kind(e['id'], e['name'], e['type'])
        e['v'] = reg[e['id']]['v'] if e['id'] in reg else []
    films = json.loads(rd('docs', 'design', 'vfxhub1', 'films.json'))['films']
    for f in films:
        f['kind'] = kind(f['f'], f['t'], '')
        for i in f['ids']:
            if i not in {e['id'] for e in eff}: print('WARNING: film', f['f'], 'names an unknown effect', i)
    # numbers never move: kept in vfx_numbers.json, new ones appended (oldest first)
    nums = json.load(open(NUMBERS, encoding='utf-8')) if os.path.exists(NUMBERS) else {}
    new = sorted([(e['date'] if e['date'] != 'unknown' else '', e['id']) for e in eff] + [(f['d'], 'film:' + f['f']) for f in films])
    top = max(nums.values(), default=0)
    for _, k in new:
        if k not in nums: top += 1; nums[k] = top
    open(NUMBERS, 'w', encoding='utf-8').write(json.dumps(nums, indent=0, sort_keys=True) + '\n')
    for e in eff: e['n'] = nums[e['id']]
    for f in films: f['n'] = nums['film:' + f['f']]
    return eff, films, old

def sheets(eff):
    """24 moving tiles to a file, in the order the page shows them, so one screen loads one or two files"""
    meta = json.load(open(os.path.join(C.CACHE, 'meta.json')))
    have = [e for e in eff if meta.get(e['id']) and os.path.exists(C.thumb(e['id']))]
    os.makedirs(os.path.join(OUT, 't'), exist_ok=True)
    for s in range(0, len(have), PER_SHEET):
        part = have[s:s + PER_SHEET]; img = Image.new('RGB', (C.W * C.N, C.H * PER_SHEET))
        for r, e in enumerate(part):
            one = Image.open(C.thumb(e['id'])).convert('RGB'); n = one.width // C.W
            for k in range(C.N): img.paste(one.crop((min(k, n - 1) * C.W, 0, min(k, n - 1) * C.W + C.W, C.H)), (k * C.W, r * C.H))
            e['t'] = [s // PER_SHEET, r, 1 if n > 1 else 0]
        img.save(os.path.join(OUT, 't', f'{s // PER_SHEET}.webp'), 'WEBP', quality=42, method=4)
    return len(have)

def lab_files():
    """the Lab's page and assets, with its small pictures written into the page (a hub may hold 250 files)"""
    fx = C.cache_dir('.fxcat')
    for dp, _, fs in os.walk(fx):
        for f in fs:
            rel = os.path.relpath(os.path.join(dp, f), fx)
            if rel in ('build.py', 'cards.json', 'fx-src.js', 'effects-lab.js', 'effects-test.html'): continue
            os.makedirs(os.path.dirname(os.path.join(OUT, rel)), exist_ok=True); shutil.copy(os.path.join(fx, rel), os.path.join(OUT, rel))
    small = {}
    for dp, _, fs in os.walk(os.path.join(OUT, 'assets')):
        for f in fs:
            p = os.path.join(dp, f)
            if os.path.getsize(p) < 24_000: small[os.path.relpath(p, OUT).replace(os.sep, '/')] = p
    used = set()
    for page in ('effects.html', 'playground.html'):
        p = os.path.join(OUT, page)
        if not os.path.exists(p): print('WARNING:', page, 'was not built'); continue
        h = open(p, encoding='utf-8').read()
        def rep(m):
            rel = m.group(1)
            if rel not in small: return m.group(0)
            used.add(rel); ext = rel.rsplit('.', 1)[-1]
            mime = {'png': 'image/png', 'webp': 'image/webp', 'jpg': 'image/jpeg', 'svg': 'image/svg+xml', 'woff2': 'font/woff2'}.get(ext, 'application/octet-stream')
            return f'data:{mime};base64,' + base64.b64encode(open(small[rel], 'rb').read()).decode()
        h = re.sub(r'(assets/[\w./-]+\.\w+)(\?v=\w+)?', rep, h)
        if not h.lstrip().lower().startswith('<!doctype'): h = '<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' + h
        if page == 'effects.html': h += '\n<style>' + rd('tools', 'hub', 'vfxhub_solo.css') + '</style><script>' + rd('tools', 'hub', 'vfxhub_solo.js') + '</script>\n'
        open(p, 'w', encoding='utf-8').write(h)
    rest = ''.join(rd('.vfxhub', p) for p in ('effects.html', 'playground.html') if os.path.exists(os.path.join(OUT, p)))
    for rel in used:
        if rel not in rest: os.remove(small[rel])

def build():
    shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
    eff, films, old = collect()
    # newest first; on one day the ones that can be played and move come first
    meta = json.load(open(os.path.join(C.CACHE, 'meta.json')))
    eff.sort(key=lambda e: (e['date'] if e['date'] != 'unknown' else '', meta.get(e['id'], 0) > 1, bool(e['v']), -e['n']), reverse=True)
    moving = sheets(eff)
    os.makedirs(os.path.join(OUT, 'f'), exist_ok=True)
    for f in films:
        src = os.path.join(ROOT, 'docs', 'design', f['f'] + '.webp'); f['file'] = 'f/' + f['f'].replace('/', '-') + '.webp'
        shutil.copy(src, os.path.join(OUT, f['file']))
        im = Image.open(src); f['wh'] = list(im.size); f['anim'] = int(getattr(im, 'n_frames', 1) > 1)
    films.sort(key=lambda f: (f['d'], f['anim'], -f['n']), reverse=True)
    lab_files()
    today = max(f['d'] for f in films)
    week = (datetime.date.fromisoformat(today) - datetime.timedelta(days=7)).isoformat()
    rows = [[e['n'], e['id'], e['name'], e['status'], e['kind'], e['date'], e['words'], e['src'], e['v'], e.get('t', 0)] for e in eff]
    data = json.dumps({'rows': rows, 'films': [[f['n'], f['file'], f['t'], f['w'], f['kind'], f['d'], f['ids'], f['anim'], f['wh']] for f in films],
                       'week': week, 'per': PER_SHEET, 'old': len(old)}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    theme = rd('tools', 'hub', 'hub_app.css').split('*{box-sizing')[0]  # the Master Hub's own colours, both themes
    fonts = '<link rel="stylesheet" href="fonts/fonts.css">' if os.path.exists(os.path.join(OUT, 'fonts', 'fonts.css')) else \
        '<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet">'
    page = rd('tools', 'hub', 'vfxhub.html').replace('/*FONTS*/', fonts).replace('/*CSS*/', theme + rd('tools', 'hub', 'vfxhub_app.css'))
    page = page.replace('/*DATA*/', data).replace('/*JS*/', rd('tools', 'hub', 'vfxhub_app.js'))
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page)
    print(f'vfx hub: {len(rows)} effects ({len(old)} from the former tab, {sum(1 for r in rows if r[8])} playable, {moving} moving tiles), {len(films)} films')
    return eff, old

def check(eff, old):
    ok = True
    files = [os.path.join(dp, f) for dp, _, fs in os.walk(OUT) for f in fs]; total = sum(map(os.path.getsize, files)); size = os.path.getsize(os.path.join(OUT, 'index.html'))
    print(f'check: index.html {size / 1e6:.2f} MB (limit 1.5), {len(files)} files (cap {MAX_FILES}), whole .vfxhub {total / 1e6:.1f} MB (cap 60)')
    if size >= LIMIT or len(files) > MAX_FILES or total >= MAX_TOTAL: print('FAIL: over a limit'); ok = False
    missing = {r[0] for r in old} - {e['id'] for e in eff}
    if missing: print('FAIL: effects of the former tab missing:', sorted(missing)[:5]); ok = False
    for p in files:
        if not p.endswith(('.html', '.css')): continue
        bad = [u for u in re.findall(r'''(?:src=|href=|url\()["']?(https?://[^"')\s>]+)''', open(p, encoding='utf-8').read()) if not re.match(r'https?://(fonts\.(googleapis|gstatic)\.com|www\.w3\.org)', u)]
        if bad: print('FAIL: outside address in', os.path.relpath(p, OUT), bad[:3]); ok = False
    print('vfx hub check:', 'ok' if ok else 'FAILED'); return ok

def main(a):
    if '--no-lab' not in a:
        for s in ('build.py', 'build_playground.py'):
            r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'effects-lab', s)], cwd=ROOT, capture_output=True, text=True)
            if r.returncode: print('WARNING: effects-lab/' + s + ' failed, the cached page is used:', (r.stderr or r.stdout).strip()[-300:])
    # --no-capture still needs the Lab's list of players (registry.json): --minutes 0 writes it and plays nothing
    quick = ['--minutes', '0'] if '--no-capture' in a else []
    if not quick or not os.path.exists(os.path.join(C.CACHE, 'registry.json')): subprocess.run([sys.executable, os.path.join(HERE, 'vfx_capture.py')] + quick, cwd=ROOT, check=True)
    eff, old = build()
    return 0 if check(eff, old) else 1

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
