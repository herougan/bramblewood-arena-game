#!/usr/bin/env python3
"""The polish bar's machine half (2026-12-25, package POLISHBAR1; docs/polish-bar.md).

    bash tools/pipeline/locked.sh --class ui python3 tools/ui/polish_check.py                    # every screen, one table
    bash tools/pipeline/locked.sh --class ui python3 tools/ui/polish_check.py shop nest          # the screens you touched
    python3 tools/ui/polish_check.py --md docs/release/x.md --levels levels.json                 # table from the saved results
    python3 tools/ui/polish_check.py --page tests/fixtures/polish/faults.html                    # one html file (the test)

Opens each screen of the built game (build first) at 390 and 1366, English and German, with shot.py's server and fresh-guest
start, and names every element that breaks a rule: tap (under 44 px), cut (text clipped or spilling), small (under 12 px),
covered (a button under something else), scroll (the page scrolls sideways), contrast (under 4.5:1, 3:1 for large text,
where the background is one flat colour), stale (the committed picture in docs/screens is older than the page's code).
Pictures: tests/out/polish/<screen>-<width>-<lang>.png and squint sheets squint-<width>.png; results: <screen>.json.
Exit 0 = clean, 2 = findings, 1 = a screen did not open.
"""
import argparse, asyncio, glob, importlib.util, json, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'tests', 'out', 'polish')
RULES = ['tap', 'cut', 'small', 'covered', 'scroll', 'contrast', 'stale']


def load(rel):
    spec = importlib.util.spec_from_file_location(os.path.basename(rel)[:-3], os.path.join(ROOT, rel))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def play(sub):
    return f"playSubTab='{sub}'; switchTab('play')"


def codex(sub):
    return f"codexSubTab='{sub}'; switchTab('codex')"


def S(js, src='', css='', shots='', root=None):
    """js opens the screen; src = functions (or files) that draw it, css = its class prefix: both date the page; shots = picture names."""
    return dict(js=js, src=src.split(), css=css, shots=shots.split(), root=root)


SCREENS = {
    'home': S("switchTab('home')", 'homeVillageHTML bramblewood-village.js', r'\.vl-', 'home village'),  # 2026-12-31 (VILLAGE2): the village is the main menu
    'home-list': S("villageMenuSet('list'); switchTab('home')", 'nav5MenuHTML', r'\.n5-', 'home-list'),
    'map': S(play('conquest'), 'renderConquestSubTab', r'\.cq-', 'map map-node'),
    'worldmap': S("playSubTab='conquest'; switchTab('play'); conquestWorldView=true; renderPlay()", 'renderConquestWorld', r'\.wm-', 'map-world'),
    'fight': S("switchTab('play'); startConquestMatch('m1','0-2',{skipEnergyCost:true,noOpener:true,refSet:'ladder'})", 'renderMatchUI', r'\.hand-strip', 'fight battle'),
    'codex-cards': S(codex('browse'), 'renderCodex renderCodexGrid', r'\.cx-', 'codex codex-cards'),
    'codex-skills': S(codex('skills'), 'renderSkillBook', r'\.sb-', 'codex-skills'),
    'codex-maps': S(codex('maps'), 'mapCodexHTML', r'\.mc-', 'codex-maps'),
    'codex-brambles': S(codex('brambles'), 'bramblesTabHTML', r'\.br-', 'codex-brambles'),
    'codex-hof': S(codex('halloffame'), 'hallOfFameTabHTML', r'\.hof-', 'codex-hof'),
    'card-detail': S("switchTab('codex'); openCardDetail('otter-kit')", 'openCardDetail', r'\.detail-', 'detail card-detail', '.modal-overlay'),
    'forge': S(codex('forge'), 'renderForge', r'\.forge-', 'forge'),
    'deck-list': S("switchTab('deck')", 'renderDeckSection', r'\.ne-', 'decklist deck'),
    'deck-editor': S("switchTab('deck'); const d=createNewDeck(); deckEditingId=d.id; deckShowList=false; renderDeckSection()", 'renderDeckSectionInner', r'\.deck-', 'editor deck-editor'),
    'nest': S("switchTab('nest')", 'renderNest', r'\.nest-', 'nest'),
    'shop': S("switchTab('shop')", 'renderShop', r'\.shop-', 'shop'),
    'shop-premium': S("shopMode='premium'; switchTab('shop')", 'renderShop', r'\.shop-', 'shop-premium'),
    'inventory': S("switchTab('inventory')", 'renderInventory openInventory', r'\.inv-', 'inventory', '.bw-sheet-ov'),
    'profile': S("switchTab('profile')", 'renderProfile', r'\.pf-', 'profile'),
    'settings': S("switchTab('home'); document.getElementById('settingsBtn').click()", 'wireSettingsButton', r'\.settings-', 'settings', '#settingsPanel, .settings-panel:not([hidden])'),
    'ranking': S("switchTab('ranking')", 'renderRanking', r'\.rk-', 'ranking'),
    'achievements': S("switchTab('achievements')", 'renderAchievementsPage', r'\.ach', 'achievements'),
    'arena': S(play('arena'), 'renderArenaSubTab', r'\.arena-', 'arena'),
    'practice': S(play('practice'), 'renderPracticeSubTab', r'\.practice-', 'practice'),
    'raid': S(play('raid'), 'renderRaidSubTab', r'\.raid-', 'raid'),
    'expedition': S(play('expedition'), 'renderExpeditionSubTab', r'\.ex', 'expedition'),
    'guild': S("switchTab('guild')", 'renderGuild', r'\.guild-', 'guild'),
    'friends': S("switchTab('friends')", 'renderFriends', r'\.friend', 'friends'),
    'market': S("switchTab('market')", 'renderFleaMarket', r'\.market-', 'market'),
    'trail': S("switchTab('trail')", 'renderTrailPage', r'\.trail-', 'trail'),
    'stomp': S("switchTab('stomp')", 'renderStomp', r'\.stomp-', 'stomp'),
    'paths': S("switchTab('paths')", 'renderWildpaths', r'\.wp-', 'paths'),
    'promotion': S("switchTab('promotion')", 'renderPromotionPage', r'\.promo', 'promotion'),
}

# 2026-12-25 (MAPS2238): the small stops on the road map, one screen each (way-<key>); opened only when named
SCREENS.update({f'way-{k}': S(f"pzCall('wayCurio', MAP_CURIOSITIES.find(c=> c.key === '{k}'))", 'wayCurio wayTalk', r'\.way-', f'way-{k}', '.way-scene')
                for k in re.findall(r"\{key:'([\w-]+)', map:'\w+', icon:[^\n]*dialogue:'cur_", open(os.path.join(ROOT, 'arena_app.js'), encoding='utf-8').read())})

SCREENS['hide'] = S("hideCall('hdOpen', {map: 'mp'})", 'bramblewood-hide.js', r'\.hd-', 'hide', '.hd')  # 2027-01-02 (HIDE1)
SCREENS['hide-seek'] = S("hideCall('hdOpen', {map: 'mp', spot: 1, who: 'frog', from: 'Hazel'})", 'bramblewood-hide.js', r'\.hd-', 'seek', '.hd')
# 2027-01-02 (DRAW1): the page before a fight by link, with a friend who says nothing; stages by name
def draw_page(then):
    return ("(async()=>{ await ensureGroup('draw'); const d = duelLentDeck(7); standardMatchActive = true; _stdDefsCache = null; startLiveRankedMatch({standard: true, friendly: true, battleMode: Registry.defaultBattleMode(), matchId: 'link-x', role: 'peer', mySeat: 2, oppName: 'Hazel', "
            "myDeck: d, oppDeck: d, myCharacter: 'castle', oppCharacter: 'castle', duel: {code: 'x', host: false, who: 'frog'}}); liveMatchSub = {send(){}}; const m = matchState; m.drawing = true; m.duelDecks = [['box-turtle', 'house-cat', 'fox-kit'], ['garden-snail']]; switchTab('play'); Object.keys(DR1_MS).forEach(k=>{ DR1_MS[k] = 9e6; }); drawOpen(m); const D = DR1; D.met0 = new Set(); dr1Step(D); " + then + " })()")
DRAW_LINES = "D.foe.id = 'garden-snail'; D.foe.ids = [1, 2]; D.foe.got = new Map([[1, [1, 1, [90, 200, 150, 140, 210, 200, 150, 250, 120, 210]]], [2, [2, 4, [60, 270, 230, 270]]]]); D.foe.done = true; D.foe.doneAt = Date.now(); D.my.id = 'box-turtle'; "
SCREENS['draw-pick'] = S(draw_page(''), 'bramblewood-draw.js', r'\.dr1-', 'draw-pick', '.dr1-page')
SCREENS['draw'] = S(draw_page("dr1Pick(D, 'box-turtle');"), 'bramblewood-draw.js', r'\.dr1-', 'draw', '.dr1-page')
SCREENS['draw-guess'] = S(draw_page(DRAW_LINES + "dr1Go(D, 'guess');"), 'bramblewood-draw.js', r'\.dr1-', 'draw-guess', '.dr1-page')
SCREENS['draw-show'] = S(draw_page(DRAW_LINES + "D.my.got = D.foe.got; D.my.ids = [1, 2]; D.my.done = true; D.g = 'fox-kit'; D.foe.g = 'box-turtle'; await dr1Settle(D); dr1Go(D, 'show');"), 'bramblewood-draw.js', r'\.dr1-', 'draw-show', '.dr1-page')
# (screen or '*', rule, regex on the element's name, why it stays). Keep it short; every row needs a reason.
EXCEPT = [
    ('*', 'small', r'(card-tile|board-card|hq-tile|div\.nm|div\.stats)', 'card-face text is drawn at card scale (style guide section 2)'),
    ('*', 'small', r'compass', 'the N on a drawn compass is decoration'),
    ('deck-editor', 'cut', r'dt-smear', 'the blurred copy of the cards behind the banner (aria-hidden)'),
    ('raid', 'contrast', r'raid-preview-card', 'locked raid teasers are blurred on purpose'),
]

PROBE = r"""(rootSel) => {
  const out = [], skipped = {contrast: 0}, vw = innerWidth, vh = innerHeight;
  const roots = rootSel ? [...document.querySelectorAll(rootSel)].filter(vis) : [];
  const scope = roots.length ? roots[roots.length - 1] : document.body;
  function vis(el){ const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && el.checkVisibility({opacityProperty: true, visibilityProperty: true}); }
  const sel = el => { const one = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + [...e.classList].slice(0, 2).map(c => '.' + c).join('');
    const p = el.parentElement; return (p && p !== document.body ? one(p) + ' > ' : '') + one(el); };
  const label = el => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  const add = (rule, el, note) => out.push({rule, sel: sel(el), text: label(el), note: note || ''});
  const scroller = (el, axis) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(a)['overflow' + axis])) return true; } return false; };
  const offside = (el, r) => (r.right <= 0 || r.left >= vw) && !scroller(el, 'X');
  const fixedUp = el => { for (let a = el; a && a !== document.body; a = a.parentElement) if (/fixed|sticky/.test(getComputedStyle(a).position)) return a; };

  // sideways page scroll
  if (document.documentElement.scrollWidth > vw + 1) {
    const wide = [...document.body.querySelectorAll('*')].filter(e => vis(e) && e.getBoundingClientRect().right > vw + 1 && !scroller(e, 'X'))[0];
    add('scroll', wide || document.body, document.documentElement.scrollWidth + 'px wide on ' + vw);
  }

  const taps = [...scope.querySelectorAll('button,a[href],[role=button],[role=tab],input:not([type=hidden]),select,textarea,summary,[onclick]')]
    .filter(e => vis(e) && !e.disabled && !offside(e, e.getBoundingClientRect()) && getComputedStyle(e).pointerEvents !== 'none');
  const mine = (el, top) => top && (el === top || el.contains(top) || (el.labels && [...el.labels].some(l => l.contains(top))) || (el.closest('label') && el.closest('label').contains(top)));
  const hit = el => { const r = el.getBoundingClientRect(), y = r.top + r.height / 2;
    const pts = [.5, .2, .8].map(f => document.elementFromPoint(r.left + r.width * f, y));
    const bad = pts.filter(t => t && !mine(el, t) && !t.contains(el));
    return (pts[0] && bad.includes(pts[0])) || bad.length > 1 ? bad[0] : null; };

  // pop-ups covering a button before any scrolling (a toast or banner: it sits on top where the player lands)
  scrollTo(0, 0);
  const done = new Set();
  for (const el of taps) { const t = hit(el); const pop = t && t.closest('[class*=toast i],[id*=toast i],[class*=banner i],[id*=banner i]');
    if (pop && !pop.contains(el)) { add('covered', el, 'under ' + sel(pop)); done.add(el); } }

  for (const el of taps) {
    el.scrollIntoView({block: 'center', inline: 'nearest'});
    const box = (el.matches('input') && el.closest('label')) || el, r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!done.has(el)) { const t = hit(el); if (t) add('covered', el, 'under ' + sel(fixedUp(t) || t)); }
    const inline = getComputedStyle(el).display === 'inline' && el.tagName === 'A' && el.parentElement.textContent.trim().length > el.textContent.trim().length + 10;
    if (!inline && (r.width < 43.5 || r.height < 43.5)) {
      const reach = (dx, dy) => mine(el, document.elementFromPoint(cx + dx, cy + dy));   // a padded ::after hit area counts
      const wOk = r.width >= 43.5 || (reach(-21, 0) && reach(21, 0)), hOk = r.height >= 43.5 || (reach(0, -21) && reach(0, 21));
      if (!(wOk && hOk)) add('tap', el, Math.round(r.width) + 'x' + Math.round(r.height));
    }
  }

  // text: size, cut, contrast
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx2 = cv.getContext('2d', {willReadFrequently: true});
  for (const el of scope.querySelectorAll('select')) {   // a chosen option wider than its box is cut with no sign in the DOM
    if (!vis(el) || !el.selectedOptions[0]) continue;
    const s = getComputedStyle(el); cx2.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const room = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - (s.appearance === 'none' ? 0 : 16);
    if (cx2.measureText(el.selectedOptions[0].textContent.trim()).width > room + 2) add('cut', el, 'chosen option does not fit');
  }
  const rgba = c => { cx2.clearRect(0, 0, 1, 1); cx2.fillStyle = c; cx2.fillRect(0, 0, 1, 1); const d = cx2.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => [0, 1, 2].reduce((s, i) => { const v = c[i] / 255; return s + [.2126, .7152, .0722][i] * (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); }, 0);
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3]));
  const solid = document.head.appendChild(Object.assign(document.createElement('style'), {textContent: '*{pointer-events:auto!important}'}));
  const background = (el, x, y) => {   // the flat colour behind the text, or null when art or a gradient is in the way
    const stack = document.elementsFromPoint(x, y), at = stack.indexOf(el); if (at < 0) return null;
    const layers = [];
    for (const n of stack.slice(at)) {
      const cs = getComputedStyle(n), before = getComputedStyle(n, '::before');
      if (/^(IMG|CANVAS|VIDEO|svg|image)$/i.test(n.tagName) && n !== el) return null;
      if (cs.backgroundImage !== 'none' || (before.content !== 'none' && (before.backgroundImage !== 'none' || rgba(before.backgroundColor)[3] > .5))) return null;
      const c = rgba(cs.backgroundColor); if (c[3] > 0) layers.push(c);
      if (c[3] > .99) return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255]);
    }
    return null;
  };
  const walk = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT), seen = new Set();
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const node of nodes) {
    const el = node.parentElement;
    if (!el || seen.has(el) || !/[\p{L}\p{N}]/u.test(node.textContent) || /^(SCRIPT|STYLE|OPTION)$/.test(el.tagName) || !vis(el)) continue;
    seen.add(el);
    el.scrollIntoView({block: 'center', inline: 'nearest'});
    const range = document.createRange(); range.selectNodeContents(node);
    const tr = range.getBoundingClientRect(), cs = getComputedStyle(el), px = parseFloat(cs.fontSize);
    if (tr.width < 2 || offside(el, tr)) continue;
    if (px < 11.5) add('small', el, Math.round(px * 10) / 10 + 'px');
    let why = '';
    if ((cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) || (cs.webkitLineClamp !== 'none' && el.scrollHeight > el.clientHeight + 2)) why = 'shortened';
    let sx = false, sy = false; const tol = Math.max(4, px * .3);
    for (let a = el; a && a !== document.body && !why; a = a.parentElement) {
      const s = getComputedStyle(a), r = a.getBoundingClientRect();
      sx = sx || /auto|scroll/.test(s.overflowX); sy = sy || /auto|scroll/.test(s.overflowY);
      if (!sx && /hidden|clip/.test(s.overflowX) && (tr.left < r.left - 2 || tr.right > r.right + 2)) why = 'clipped by ' + sel(a);
      if (!sy && /hidden|clip/.test(s.overflowY) && (tr.top < r.top - tol || tr.bottom > r.bottom + tol)) why = 'clipped by ' + sel(a);
      if (!why && a.matches('button,[role=button],[role=tab]') && (tr.left < r.left - 3 || tr.right > r.right + 3)) why = 'spills out of ' + sel(a);
    }
    if (!why && !sx && (tr.right > vw + 1 || tr.left < -1)) why = 'off the screen edge';
    if (why) add('cut', el, why);
    if (el.closest('[disabled],[aria-disabled=true]')) continue;
    const bg = background(el, Math.min(vw - 1, Math.max(0, tr.left + tr.width / 2)), tr.top + Math.min(tr.height / 2, px));
    if (!bg) { skipped.contrast++; continue; }
    const fg = rgba(cs.color); for (let a = el; a; a = a.parentElement) fg[3] *= parseFloat(getComputedStyle(a).opacity);
    const l1 = lum(over(fg, bg)), l2 = lum(bg), ratio = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
    const need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
    if (ratio < need - .05) add('contrast', el, ratio.toFixed(2) + ':1');
  }
  solid.remove(); scrollTo(0, 0);
  return {out, unmeasured: skipped.contrast};
}"""


def git(*args, root=ROOT):
    return subprocess.run(['git', '-C', root, *args], capture_output=True, text=True).stdout


BLAME = {}


def line_times(rel, root=ROOT):
    """Commit time of every line of a file (uncommitted lines count as now)."""
    if (root, rel) not in BLAME:
        times, t = [], {}
        sha = None
        for ln in git('blame', '-p', '--', rel, root=root).split('\n'):
            m = re.match(r'^([0-9a-f]{40}) ', ln)
            if m: sha = m.group(1)
            elif ln.startswith('committer-time '): t[sha] = int(ln.split()[1])
            elif ln.startswith('\t'): times.append(t[sha])
        BLAME[(root, rel)] = times
    return BLAME[(root, rel)]


def page_time(screen, root=ROOT):
    """Newest commit among the lines that draw the page: its functions, its files, its CSS prefix."""
    newest = 0
    js = open(os.path.join(root, 'arena_app.js'), encoding='utf-8').read().split('\n') if os.path.exists(os.path.join(root, 'arena_app.js')) else []
    for name in screen['src']:
        if name.endswith(('.js', '.html', '.css')):
            newest = max([newest] + line_times(name, root)); continue
        start = next((i for i, l in enumerate(js) if re.match(rf'(async )?function {name}\b', l)), None)
        if start is None: continue
        end = next((i for i in range(start, len(js)) if js[i].startswith('}') or (i == start and js[i].rstrip().endswith('}'))), start)
        newest = max([newest] + line_times('arena_app.js', root)[start:end + 1])
    if screen['css'] and os.path.exists(os.path.join(root, 'arena_template.html')):
        times = line_times('arena_template.html', root)
        for i, l in enumerate(open(os.path.join(root, 'arena_template.html'), encoding='utf-8').read().split('\n')):
            if i < len(times) and re.search(screen['css'], l): newest = max(newest, times[i])
    return newest


def stale(screen, root=ROOT):
    """A finding when the newest committed picture of the page is older than its code, or there is none."""
    names = '|'.join(map(re.escape, screen['shots']))
    pics = [p for p in git('ls-files', 'docs/screens', root=root).split('\n')
            if re.fullmatch(rf'({names})(-after)?-(390|1366)(-dark)?\.webp', os.path.basename(p)) and '-before' not in p]
    if not pics: return {'rule': 'stale', 'sel': 'docs/screens', 'text': '', 'note': 'no committed picture'}
    shot = max(int(git('log', '-1', '--format=%ct', '--', p, root=root) or 0) for p in pics)
    page = page_time(screen, root)
    if page > shot:
        day = lambda t: time.strftime('%m-%d %H:%M', time.localtime(t))
        return {'rule': 'stale', 'sel': 'docs/screens', 'text': '', 'note': f'picture {day(shot)}, page changed {day(page)}'}


def excused(name, f):
    who = f['sel'] + ' ' + f['text'] + ' ' + f['note']
    return any(s in ('*', name) and r == f['rule'] and re.search(rx, who) for s, r, rx, _ in EXCEPT)


async def check(names, widths, langs, page_file):
    from playwright.async_api import async_playwright
    shot = load('tools/shot.py'); httpd = shot.serve(); base = f'http://127.0.0.1:{httpd.server_address[1]}/'
    os.makedirs(OUT, exist_ok=True)
    screens = {os.path.basename(page_file).split('.')[0]: S('', root=None)} if page_file else {n: SCREENS[n] for n in names}
    url = base + (os.path.relpath(os.path.abspath(page_file), ROOT) if page_file else 'index.html')
    results = {n: {'findings': [], 'unmeasured': 0, 'errors': []} for n in screens}
    async with async_playwright() as p:
        exe = shot.CHROME if os.path.exists(shot.CHROME) else '/opt/pw-browsers/chromium'
        b = await p.chromium.launch(executable_path=exe, args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        for w in widths:
            for lang in langs:
                for n, s in screens.items():
                    res = results[n]
                    # a context per screen: a saved fight or a new deck from one screen must not show on the next
                    ctx = await b.new_context(viewport={'width': w, 'height': 844 if w < 700 else 860}, reduced_motion='reduce', has_touch=w < 700)
                    await ctx.add_init_script(shot.SKIP_INTRO + f"localStorage.setItem('bramblewood_lang_v1','{lang}');")
                    pg = await ctx.new_page()
                    try:
                        await pg.goto(url); await pg.wait_for_timeout(200 if page_file else 1300)
                        if not page_file:
                            await pg.evaluate("(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} })()")
                            await pg.evaluate(f"(async()=>{{ {s['js']} }})()")
                            await pg.wait_for_timeout(6000 if n == 'fight' else 1500)
                        pic = os.path.join(OUT, f'{n}-{w}-{lang}.png')
                        await pg.screenshot(path=pic, animations='disabled', timeout=120000)
                        got = await pg.evaluate(PROBE, s['root'])
                        res['unmeasured'] += got['unmeasured']
                        res['findings'] += [dict(f, width=w, lang=lang) for f in got['out'] if not excused(n, f)]
                    except Exception as e:
                        res['errors'].append(f'{w} {lang}: {str(e).splitlines()[0][:160]}')
                    await ctx.close()
        await b.close()
    httpd.shutdown()
    for n, res in results.items():
        if not page_file:
            old = stale(screens[n])
            if old and not excused(n, old): res['findings'].append(dict(old, width=0, lang=''))
        json.dump(res, open(os.path.join(OUT, n + '.json'), 'w'), ensure_ascii=False, indent=1)
    if not page_file:  # the squint sheet of what was just opened (tools/ui/squint.py)
        for w in widths:
            pics = [os.path.join(OUT, f'{n}-{w}-{langs[0]}.png') for n in screens]
            subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'ui', 'squint.py'), *[x for x in pics if os.path.exists(x)],
                            '--out', os.path.join(OUT, f'squint-{w}.png'), '--viewport', f'{w}x{844 if w < 700 else 860}', '--scale', '0.4' if w < 700 else '0.2'], capture_output=True)
    return results


def grouped(findings):
    """One row per (rule, element selector): how many places, where, an example."""
    g = {}
    for f in findings:
        x = g.setdefault((f['rule'], f['sel']), {'where': set(), 'text': f['text'], 'note': f['note']})
        x['where'].add(f"{f['width']}{f['lang']}" if f['width'] else 'repo')
    return g


def counts(res):
    c = dict.fromkeys(RULES, 0)
    for rule, _ in grouped(res['findings']): c[rule] += 1
    return c


def table(results, levels):
    """Markdown, worst first: level (judged by eye, from --levels), then the number of faulty elements."""
    rows = []
    for n, res in results.items():
        c = counts(res); lv = levels.get(n, ['-', ''])
        rows.append((lv[0] if isinstance(lv[0], int) else 9, -sum(c.values()), n, c, lv, res))
    out = ['| Screen | Level | Faults | ' + ' | '.join(RULES) + ' | unmeasured text | What the picture shows |',
           '|---|---|---|' + '---|' * (len(RULES) + 2)]
    for _, neg, n, c, lv, res in sorted(rows, key=lambda r: r[:3]):
        note = lv[1] + (' DID NOT OPEN: ' + res['errors'][0] if res['errors'] else '')
        out.append(f'| {n} | {lv[0]} | {-neg} | ' + ' | '.join(str(c[r] or '') for r in RULES) + f" | {res['unmeasured']} | {note} |")
    return '\n'.join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('screens', nargs='*', help='screen names (default: all): ' + ' '.join(SCREENS))
    ap.add_argument('--widths', default='390,1366'); ap.add_argument('--langs', default='en,de')
    ap.add_argument('--page', help='check one html file inside the repo instead of the game')
    ap.add_argument('--md', help='write the table (and the named elements) from the saved results, opening nothing')
    ap.add_argument('--levels', help='json {screen: [level 0-3, one line]} judged by eye')
    a = ap.parse_args()
    if a.md:
        results = {n: json.load(open(os.path.join(OUT, n + '.json'))) for n in SCREENS if os.path.exists(os.path.join(OUT, n + '.json'))}
        levels = json.load(open(a.levels)) if a.levels else {}
        for n, res in results.items(): res['findings'] = [f for f in res['findings'] if not excused(n, f)]  # an exception added after the run
        parts = [table(results, levels), '', '## Faulty elements (first 6 per rule and screen)']
        for n, res in sorted(results.items()):
            parts.append(f'\n### {n}')
            shown = dict.fromkeys(RULES, 0)
            for (rule, sel), x in sorted(grouped(res['findings']).items()):
                shown[rule] += 1
                if shown[rule] <= 6: parts.append(f"- {rule}: `{sel}` {x['text']!r} {x['note']} ({', '.join(sorted(x['where']))})".replace("'' ", ''))
        head = open(a.md, encoding='utf-8').read().split('<!-- table -->')[0] if os.path.exists(a.md) else '# Polish scores\n\n'
        open(a.md, 'w', encoding='utf-8').write(head + '<!-- table -->\n' + '\n'.join(parts) + '\n')
        print('wrote', a.md); return 0
    unknown = [n for n in a.screens if n not in SCREENS]
    if unknown: ap.error('unknown screen: ' + ' '.join(unknown))
    t0 = time.time()
    results = asyncio.run(check(a.screens or [n for n in SCREENS if not n.startswith('way-')], [int(x) for x in a.widths.split(',')], a.langs.split(','), a.page))
    for n, res in results.items():
        g = grouped(res['findings'])
        print(f"{n}: {len(g)} faulty element(s)" + ''.join(f'\n  ERROR {e}' for e in res['errors']))
        for (rule, sel), x in sorted(g.items()):
            print(f"  {rule}: {sel} {x['text']!r} {x['note']} [{', '.join(sorted(x['where']))}]")
    print('\n' + table(results, {}) + f'\n\n{len(results)} screen(s) in {time.time() - t0:.0f} s; pictures and squint sheets in {OUT}')
    if any(r['errors'] for r in results.values()): return 1
    return 2 if any(r['findings'] for r in results.values()) else 0


if __name__ == '__main__':
    raise SystemExit(main())
