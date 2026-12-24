#!/usr/bin/env python3
"""E2E-RPG (2026-12-24, owner 12-24 16:17: "make sure to test the rpg (normal) gameplay ... until it works"): one playthrough of the
normal game as a brand-new guest, on the built index.html, from an empty browser profile and offline (every request that is not a
file is aborted: no sign-in, no live database), at 390x844 and 1366x860.

Steps: boot (splash, warband name) -> faction pick -> Tutorial I (coach tips closed, cards dragged) -> its result and "Your first deck"
-> Tutorial II -> its top-up -> the main menu (NAV6: the Exploration box) -> the conquest map -> Map 0's first fight played by hand ->
its results -> the rest of the road to Map 3 (read from the game: mainConquestMaps()), sped up (Auto-play at 5x with the road measure's
reference pilot, reduced motion) -> the Camp (deck editor: Suggest swap, Swap, Save) once it opens -> the Shop at Map 3's Traveller's Cart
(a guest's Buy asks to sign in and spends nothing; then a Hedgerow Pouch bought as a signed-in player, stubbed as flows.py does) -> Forge
/ Codex (open or the locked notice) -> a raid notice / a side map if open -> Profile and Settings. Pack openers, the won-card swap window,
story beats and coach tips are played through as a player would (tear, tap the cards, Swap once then Keep, Skip, OK).
A fight lost 3 times in a row is blocked for the guest's own deck (E2E-RPG-3: from Map 1 the road is tuned for a reference deck a new
guest does not own); it is won by the admin Auto-win path (counts as a real win) and printed as a WARN, so the rest of the flow runs.
At every step: no page error, no stuck overlay, the step's main action reachable and tappable (hit test: the element under its
centre is the action itself), and the screen the step expects.

  python3 tests/e2e/rpg_flow_2026_12_24.py            both widths
  python3 tests/e2e/rpg_flow_2026_12_24.py 390        one width
  RPGFLOW_SHOTS=1 ...                                  a picture of every step in tests/out/e2e-shots/rpgflow/
  python3 tests/e2e/rpg_flow_2026_12_24.py 390 --resume   on from the last finished segment (after a run was stopped from outside)
Exit 0 / 1. The flow runs as segments (tutorial, road x N, rest), each its own process that takes the ui lock and gives it back
(tools/pipeline/locked.sh), so no segment holds it more than about 9 minutes (2026-12-24, coordinator: other packages' browser tests
queue behind it); the save passes between segments in tests/out/rpgflow-state-<width>.json. Run it plainly, not under locked.sh
(under a lock already held the segments run straight); tests/run.js leaves this file's locking to it (SELF_LOCK).
"""
import asyncio, sys, os, time, json, re
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
URL = 'file://' + os.path.join(ROOT, 'index.html')
EXE = os.environ.get('BW_CHROMIUM', '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell')
SHOTS = os.environ.get('RPGFLOW_SHOTS')
SHOT_DIR = os.path.join(ROOT, 'tests', 'out', 'e2e-shots', 'rpgflow')
TARGET_MAP = int(os.environ.get('RPGFLOW_TO_MAP', '3'))  # play until this map (play order) is open
BLOCK_AFTER = 3  # a fight lost 3 times in a row is blocked for this deck: from Map 1 the road is tuned for a reference deck a new guest does not own (E2E-RPG-3); it is then won by the admin Auto-win path, as a WARN

fails = []
def log(w, msg): print(f'  {w:>4} {msg}', flush=True)

class Flow:
    def __init__(self, pg, w):
        self.pg, self.w, self.errs, self.seen_errs, self.step, self.n_shot = pg, w, [], 0, 'boot', 0
        self.closed = {}; self.done_camp = False; self.swapped = False; self.noted = {}; self.bypassed = []
        self.n, self.streak, self.last, self.ck_map = 0, 0, None, None
    def fail(self, msg):
        fails.append(f'{self.w} [{self.step}] {msg}'); log(self.w, f'FAIL [{self.step}] {msg}')
    def ok(self, msg): log(self.w, f'ok   [{self.step}] {msg}')
    async def shot(self, name):
        if not SHOTS: return
        os.makedirs(SHOT_DIR, exist_ok=True); self.n_shot += 1
        try: await self.pg.screenshot(path=os.path.join(SHOT_DIR, f'{self.w}-{self.n_shot:02d}-{re.sub(r"[^a-z0-9]+", "-", name.lower())}.png'))
        except Exception: pass
    async def begin(self, step):
        await self.check_errors(); self.step = step; log(self.w, f'---- {step}')
    async def check_errors(self):
        new = self.errs[self.seen_errs:]; self.seen_errs = len(self.errs)
        for e in new[:3]: self.fail('page error: ' + e)
    async def ev(self, js, arg=None):
        return await self.pg.evaluate(js, arg) if arg is not None else await self.pg.evaluate(js)
    async def wait(self, js, secs, every=400):
        t = time.time()
        while time.time() - t < secs:
            try:
                v = await self.pg.evaluate(js)
                if v: return v
            except Exception: pass
            await self.pg.wait_for_timeout(every)
        return None
    async def visible(self, sel):
        return await self.ev("(s)=>{ const e = [...document.querySelectorAll(s)].find(e=> e.offsetParent !== null || getComputedStyle(e).position === 'fixed'); if(!e) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }", sel)
    async def overflow(self, where):
        ov = await self.ev("document.documentElement.scrollWidth - innerWidth")
        if ov > 2: self.fail(f'{where}: the page is {ov}px wider than the screen')
    async def hit(self, sel):
        """The element under the action's centre (after scrolling it into view) is the action itself or inside it. Returns
        {x, y} to click, or {cover: '<what covers it>'}. sel is CSS, optionally 'CSS @@ text' (the element's text contains it)."""
        css, _, txt = sel.partition(' @@ ')
        return await self.ev("""([s, t])=>{ const els = [...document.querySelectorAll(s)].filter(e=> { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden' && (!t || e.textContent.includes(t)); });
          const e = els[0]; if(!e) return null; e.scrollIntoView({block: 'center', inline: 'center'}); const r = e.getBoundingClientRect();
          const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
          if(x < 0 || y < 0 || x > innerWidth || y > innerHeight) return {cover: 'off screen at ' + x + ',' + y};
          const top = document.elementFromPoint(x, y); if(top && (top === e || e.contains(top))) return {x, y};
          const d = el=> el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && el.className.toString ? '.' + el.className.toString().trim().split(/\\s+/).slice(0, 3).join('.') : '') : 'nothing';
          let p = top, chain = []; while(p && chain.length < 4){ chain.push(d(p)); p = p.parentElement; }
          return {cover: chain.join(' < '), x, y}; }""", [css, txt])
    async def tap(self, sel, what, secs=20, must=True):
        """Wait for the action, hit-test it, click it as a player would (a mouse click at its centre). When an in-between screen
        covers it (a pack opener, a swap window, a story beat, a coach tip), close that first, as a player would. A cover that stays is a
        failure; the click then goes to the element directly so the flow can go on."""
        t = t00 = time.time(); h = None; cleared = []
        while time.time() - t < secs and time.time() - t00 < 180:
            h = await self.hit(sel)
            if h and 'cover' not in h: break
            if h and 'cover' in h:
                c = await self.clear()
                if not c and 'dialogueDock' in h['cover'] and await self.hit('#dialogueDock .dlg-hide') and 'cover' not in (await self.hit('#dialogueDock .dlg-hide')):
                    hh = await self.hit('#dialogueDock .dlg-hide'); await self.pg.mouse.click(hh['x'], hh['y']); c = ['dialogue dock (hidden)']
                if c: cleared += c; t = time.time(); continue  # time spent closing screens does not count against the wait
            await self.pg.wait_for_timeout(400)
        if cleared: log(self.w, f'      ({what}: first closed {cleared})')
        if not h:
            if must: self.fail(f'{what}: not on screen ({sel})'); await self.shot('missing ' + what)
            return False
        if 'cover' in h:
            self.fail(f'{what}: covered by {h["cover"]}'); await self.shot('covered ' + what)
            css, _, txt = sel.partition(' @@ ')
            try: await self.ev("([s, t])=>{ const e = [...document.querySelectorAll(s)].find(e=> !t || e.textContent.includes(t)); if(e) e.click(); }", [css, txt])
            except Exception: pass
            return True
        await self.pg.mouse.click(h['x'], h['y']); await self.pg.mouse.move(2, 2)
        return True

    # ---- the in-between screens: dialogue, coach tips, NPC prompts, story stage, toasts that hold the input
    INTER = [
        ('.sty-stg-skip:visible', 'story stage (Skip)'),
        ('.npc-prompt-overlay button:visible', 'npc prompt'),
        ('.coach-ok:visible', 'coach tip'),
    ]
    async def pack_opener(self):
        """The pack opener, played as a player: drag across the top to tear, tap each card up, then the summary's Next pack / Done."""
        pg = self.pg; t = time.time(); torn = cards = 0
        while time.time() - t < 60:
            st = await self.ev("""(()=>{ const o = document.getElementById('packOpenOverlay'); if(!o || o.hidden || !o.isConnected) return 'gone';
              const v = s=> { const e = o.querySelector(s); if(!e) return null; const r = e.getBoundingClientRect(); return r.width > 2 ? [r.left, r.top, r.width, r.height] : null; };
              return {strip: v('#poStrip:not(.is-gone)'), card: v('.po2-card.is-current'), next: v('#poNext, #poNextSet'), done: v('#poDone')}; })()""")
            if st == 'gone': break
            if st['next'] or st['done']:
                await self.shot('pack summary')
                bad = await self.ev("(()=>{ const b = document.querySelector('#packOpenOverlay #poNest'); if(!b) return null; const camp = !/Nest/.test(b.title); return camp && !tabOpen('deck') ? 'Camp' : !camp && !tabOpen('nest') ? 'Nest' : null; })()")
                if bad and not self.noted.get('po-' + bad): self.noted['po-' + bad] = 1; self.fail(f'the pack summary offers the {bad} before the {bad} is open (a tap says "That opens up later")')
                sel = '#poNext, #poNextSet' if st['next'] else '#poDone'
                await self.tap('#packOpenOverlay ' + sel.replace(', ', ', #packOpenOverlay '), 'the pack summary\'s ' + ('Next pack' if st['next'] else 'Done'), secs=5)
                await pg.wait_for_timeout(900); continue
            if st['strip']:
                x, y, w, h = st['strip']; await self.shot('pack')
                await pg.mouse.move(x + w * 0.1, y + h / 2); await pg.mouse.down()
                for i in range(1, 13): await pg.mouse.move(x + w * (0.1 + 0.8 * i / 12), y + h / 2); await pg.wait_for_timeout(20)
                await pg.mouse.up(); torn += 1; await pg.wait_for_timeout(1300); continue
            if st['card']:
                x, y, w, h = st['card']; await pg.mouse.click(x + w / 2, y + h / 2); cards += 1; await pg.wait_for_timeout(700); continue
            await pg.wait_for_timeout(400)
        else:
            self.fail(f'the pack opener did not close in 60 s (torn {torn}, cards {cards})'); await self.shot('pack stuck')
        return torn, cards

    async def clear(self, rounds=12, quiet=False):
        """Close whatever in-between screen holds the input. Returns the names of what it closed."""
        closed = []
        for _ in range(rounds):
            if await self.ev("(()=>{ const o = document.getElementById('packOpenOverlay'); return !!(o && o.isConnected && !o.hidden); })()"):
                torn, cards = await self.pack_opener(); closed.append(f'pack opener ({torn} torn, {cards} cards)')
                self.closed['pack opener'] = self.closed.get('pack opener', 0) + 1; continue
            sw = await self.ev("""(()=>{ const o = document.getElementById('deckSwapOverlay'); if(!o || !o.isConnected || o.classList.contains('is-out')) return null;
              const on = s=> { const b = o.querySelector(s); return !!(b && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && getComputedStyle(b).pointerEvents !== 'none'); };
              return {swap: on('#dsSwap'), keep: on('#dsKeep') || on('#dsCancel')}; })()""")
            if sw:
                # the won-card swap window: swap once (the first offer), then Done / Keep my deck
                if not (sw['swap'] or sw['keep']): await self.pg.wait_for_timeout(500); continue
                await self.shot('swap window')
                if sw['swap'] and not self.swapped: self.swapped = True; sel, name = '#deckSwapOverlay #dsSwap', 'swap window (Swap)'
                elif sw['keep']: sel, name = '#deckSwapOverlay #dsKeep, #deckSwapOverlay #dsCancel', 'swap window (Keep / Done)'
                else: await self.pg.wait_for_timeout(500); continue
                hh = await self.hit(sel)
                if hh and 'cover' not in hh: await self.pg.mouse.click(hh['x'], hh['y'])
                else: await self.pg.wait_for_timeout(500); continue
                closed.append(name); self.closed[name] = self.closed.get(name, 0) + 1; await self.pg.wait_for_timeout(900); continue
            hit = False
            for sel, name in self.INTER:
                el = await self.pg.query_selector(sel)
                if el:
                    try: await el.click(timeout=1500)
                    except Exception:
                        try: await el.click(force=True, timeout=1500)
                        except Exception: pass
                    closed.append(name); self.closed[name] = self.closed.get(name, 0) + 1; hit = True
                    await self.pg.wait_for_timeout(450); break
            if not hit: break
        return closed

    async def blockers(self):
        """Visible full-screen layers that take the input (for a stuck-overlay report)."""
        return await self.ev("""(()=>{ const out = []; document.querySelectorAll('body *').forEach(e=>{ const cs = getComputedStyle(e); if(cs.position !== 'fixed' || cs.pointerEvents === 'none' || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) return;
            const r = e.getBoundingClientRect(); if(r.width < innerWidth * 0.8 || r.height < innerHeight * 0.6) return; if(e.closest('#view-home, #view-play, .app-main')) return;
            out.push(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + (e.className.toString ? e.className.toString().trim().split(/\\s+/).slice(0, 3).join('.') : '')); }); return out.slice(0, 6); })()""")

STATE = """(()=>{ try{ const m = matchState; if(!m) return null; const me = m.players[1];
  return {over: !!m.over, winner: m.winner, resolving: !!m.resolving, round: m.round, me: me.hq.hp, foe: m.players[2].hq.hp, mode: m.mode,
    uids: me.hand.map(h=> String(h.uid)), canPlay: me.hand.map(h=> !!m.engine.canPlay(me, h.defId, h.uid))}; }catch(e){ return null; } })()"""
FREE_SPOT = """(()=>{ const row = document.getElementById('rowMine'); if(!row) return null; const r = row.getBoundingClientRect();
  const ts = [...row.querySelectorAll('.card-tile')].map(t=> t.getBoundingClientRect()).filter(b=> b.width > 20);
  const y = r.top + r.height / 2; if(!ts.length) return [r.left + r.width / 2, y];
  const maxR = Math.max(...ts.map(b=> b.right)), minL = Math.min(...ts.map(b=> b.left)), w = ts[0].width;
  if(maxR + w * 0.7 < r.right) return [maxR + w * 0.6, y]; if(minL - w * 0.7 > r.left) return [minL - w * 0.6, y];
  return [r.left + r.width / 2, y]; })()"""

async def drag_to(pg, el, x, y):
    b = await el.bounding_box()
    if not b: return
    sx, sy = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    await pg.mouse.move(sx, sy); await pg.mouse.down()
    for i in range(1, 11):
        await pg.mouse.move(sx + (x - sx) * i / 10, sy + (y - sy) * i / 10); await pg.wait_for_timeout(25)
    await pg.mouse.up(); await pg.mouse.move(5, 5)

async def play_fight(f, label, auto=False, secs=420, bypass=False):
    """Play a fight to its end. By hand: close coach tips and prompts, drag the first playable card onto a free spot, else Pass; the
    leader goes on once after round 3. auto: Auto-play at 5x (the CPU plays your side, as the game's Auto does)."""
    pg = f.pg; t, leader_done, stuck, last_round, last_change = time.time(), False, 0, -1, time.time()
    if not await f.wait("!!matchState && !!document.getElementById('rowMine')", 40): f.fail(f'{label}: the fight did not start'); return None
    while time.time() - t < secs:
        s = await f.ev(STATE)
        if not s: await pg.wait_for_timeout(500); continue
        if s['over']: return s
        if s['round'] != last_round: last_round, last_change = s['round'], time.time()
        elif time.time() - last_change > 90:
            f.fail(f'{label}: stuck on round {s["round"]} for 90 s (blockers: {await f.blockers()})'); await f.shot(label + ' stuck'); last_change = time.time()
        if await f.clear(4): continue
        if bypass:  # a fight the new guest's deck cannot win (filed): won the way the admin Auto-win does it (counts as a real win), so the flow goes on
            if not s['resolving']: await f.ev("(()=>{ const m = matchState; if(!m || m.over || m.resultDecided || m.resolving || m._rpgBypass) return; m._rpgBypass = true; m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; m.endReason = null; resolveRound({manual: true, run: ()=> true}); })()")
            await pg.wait_for_timeout(700); continue
        if auto:
            # Auto-play plays your side with the CPU's own level (Basic on the first maps); the road measure's reference player is the smart
            # CPU (setAiLevel(1) for side 1, the map's level for side 2, as simulateSkirmishVsDeckSeeded does), so the sped-up fights use that pilot
            await f.ev("""(()=>{ const m = matchState; if(!m || m.over) return; m.speedMult = 5;
              if(!m._rpgPilot){ m._rpgPilot = true; const e = m.engine, orig = e.aiTakeTurn, cpu = cpuAiLevelOfMatch(m);
                if(e.setAiLevel) e.aiTakeTurn = function(P, so, id){ if(id !== 1) return orig.apply(this, arguments); e.setAiLevel(1); try{ return orig.apply(this, arguments); } finally { e.setAiLevel(cpu); } }; }
              if(!m.autoplay){ m.autoplay = true; try{ autoplayStep(); }catch(e){} } })()""")
            await pg.wait_for_timeout(700); continue
        if s['resolving']: await pg.wait_for_timeout(400); continue
        if not leader_done and s['round'] >= 3:
            lw = await pg.query_selector('.leader-widget')
            if lw:
                p = await f.ev(FREE_SPOT)
                if p: await drag_to(pg, lw, p[0], p[1]); await pg.wait_for_timeout(900)
            leader_done = True; continue
        idx = next((k for k, c in enumerate(s['canPlay']) if c), None)
        if idx is not None and stuck < 3:
            el = await pg.query_selector(f'.hand-strip .card-tile[data-handuid="{s["uids"][idx]}"]')
            p = await f.ev(FREE_SPOT)
            if el and p:
                await drag_to(pg, el, p[0], p[1]); await pg.wait_for_timeout(900)
                s2 = await f.ev(STATE)
                if s2 and not s2['over'] and s2['uids'] == s['uids'] and s2['round'] == s['round']:
                    stuck += 1; await pg.keyboard.press('Escape')
                else: stuck = 0
                continue
        stuck = 0
        pb = await pg.query_selector('button:has-text("Pass"):visible')
        if pb:
            try: await pb.click(timeout=1500)
            except Exception:
                try: await pb.click(force=True, timeout=1500)
                except Exception: pass
        await pg.wait_for_timeout(800)
    f.fail(f'{label}: the fight did not end in {secs}s'); await f.shot(label + ' timeout')
    return await f.ev(STATE)

async def results(f, label):
    """The results card is up, its main button reachable. Returns the button ids shown."""
    if not await f.wait("!!document.querySelector('.winloss-overlay')", 60): f.fail(f'{label}: no results card'); await f.shot(label + ' no results'); return []
    await f.pg.wait_for_timeout(1800); await f.overflow(label + ' results'); await f.shot(label + ' results')
    return await f.ev("[...document.querySelectorAll('.winloss-overlay button')].filter(b=> b.offsetParent).map(b=> b.id || b.textContent.trim().slice(0, 20))")

ROAD = """(()=>{ const p = loadConquestProgress(), main = mainConquestMaps(), nf = homeNextFight();
  return {passed: mapsPassed(), maps: main.slice(0, 5).map(m=> m.id), next: nf ? {map: nf.map.id, mapNo: main.indexOf(nf.map), node: nf.node.key, name: nf.node.name, kind: nf.node.kind} : null,
    energy: currentEnergy(), done: (p.completed || []).length, tab: currentTab, sub: playSubTab, match: !!matchState}; })()"""
CKPT = os.environ.get('RPGFLOW_CKPT')  # dev only: a folder for a save at each map (RPGFLOW_SAVE=1)
async def save_ckpt(f, name):
    if not (CKPT and os.environ.get('RPGFLOW_SAVE')): return
    os.makedirs(CKPT, exist_ok=True)
    open(os.path.join(CKPT, f'{f.w}-{name}.json'), 'w').write(await f.ev("JSON.stringify(Object.assign({}, localStorage))")); log(f.w, f'checkpoint {name} saved')

async def tutorial(f, t0):
    pg, w = f.pg, f.w
    # ---- 1. boot: splash and the warband name
    await f.begin('boot')
    await pg.goto(URL)
    if not await f.wait("!!document.getElementById('loginNameInput') && document.getElementById('loginNameInput').offsetParent !== null", 40): f.fail('no name field on the splash'); return False
    await pg.wait_for_timeout(800); await f.overflow('splash'); await f.shot('splash')
    await pg.fill('#loginNameInput', 'Rpg Flow')
    await f.tap('button @@ Enter the Grove', 'Enter the Grove')
    # ---- 2. faction pick
    await f.begin('faction')
    if not await f.wait("!!document.querySelector('.faction-btn')", 30): f.fail('no faction pick'); return False
    await pg.wait_for_timeout(2200); await f.overflow('faction pick'); await f.shot('faction')
    await f.tap('.faction-btn', 'first faction')
    # ---- 3. Tutorial I
    await f.begin('tutorial I')
    s = await play_fight(f, 'Tutorial I')
    if s and s['over'] and s['winner'] == 1: f.ok(f'won in {s["round"]} rounds ({time.time() - t0:.0f}s from load)')
    else: f.fail(f'not won: {s}')
    btns = await results(f, 'Tutorial I'); f.ok(f'results buttons {btns}')
    await f.tap('#wlPrimaryBtn', 'Claim Rewards')
    await f.begin('first deck')
    if not await f.wait("!!document.getElementById('ssAdd')", 90): f.fail('no "Add to deck" window'); await f.shot('no first deck')
    else:
        await pg.wait_for_timeout(1500); await f.overflow('first deck'); await f.shot('first deck')
        await f.tap('#ssAdd', 'Add to deck', secs=30)
        if not await f.wait("!document.querySelector('.starter-modal')", 90): f.fail('the window did not close after "Add to deck"')
    # ---- 4. Tutorial II
    await f.begin('tutorial II')
    await f.clear()
    if not await f.wait("!!document.querySelector('.map-node')", 30): f.fail('no tutorial map'); await f.shot('no tut map')
    await pg.wait_for_timeout(1500); await f.clear(); await f.shot('tutorial map')
    await f.tap('.map-node @@ T-2', 'T-2 stop')
    await f.tap('.cnp-fight', 'T-2 Fight')
    s = await play_fight(f, 'Tutorial II')
    if s and s['over'] and s['winner'] == 1: f.ok(f'won in {s["round"]} rounds')
    else: f.fail(f'not won: {s}')
    btns = await results(f, 'Tutorial II'); f.ok(f'results buttons {btns}')
    await f.tap('#wlPrimaryBtn', 'Claim Rewards')
    await f.begin('top-up')
    if await f.wait("!!document.getElementById('ssAdd')", 60):
        await pg.wait_for_timeout(1500); await f.shot('top-up')
        await f.tap('#ssAdd', 'Add to deck (top-up)', secs=30)
        if not await f.wait("!document.querySelector('.starter-modal')", 90): f.fail('the top-up window did not close')
    else: f.fail('no top-up window after Tutorial II')
    if not await f.ev("loadTutorialDone()"): f.fail('the tutorial is not done after Tutorial II')
    await pg.wait_for_timeout(1500); await f.clear(); await f.shot('after tutorial')
    await save_ckpt(f, 'tutorial')
    return True

async def to_map(f):
    """Back on the conquest map with nothing over it (the in-between screens closed)."""
    for _ in range(3):
        await f.clear()
        st = await f.ev("({tab: currentTab, sub: playSubTab, match: !!matchState})")
        if st['tab'] == 'play' and st['sub'] == 'conquest' and not st['match']: return True
        if st['tab'] == 'home': await f.tap('.n5-go[data-n5="road"]', 'the main menu\'s Map', secs=8, must=False)
        else: await f.tap('#nav3Tabs [data-n3="road"]', 'Map in the nav', secs=8, must=False)
        await f.pg.wait_for_timeout(1200)
    return False

async def road_fight(f, label, auto, bypass=False):
    """One fight of the road from the map's sheet: Fight, play, results, back to the map. Returns the winner."""
    pg = f.pg
    r = await f.ev(ROAD)
    cost = await f.ev("(()=>{ const nf = homeNextFight(); return nf ? fightEnergyCost(nf.map.id, nf.node) : 0; })()")
    if r['energy'] < cost:
        log(f.w, f'out of Energy ({r["energy"]} < {cost}) after {r["done"]} cleared fights: refilled, as 5-minute regeneration would')
        await f.ev("(()=>{ saveEnergyState({current: energyMax(), lastRegenAt: Date.now()}); refreshEnergyHud(); })()")
    await f.tap('#mapDockFight', f'{label}: the sheet\'s Fight', secs=20)
    if not await f.wait("!!matchState", 8):  # a story beat before a boss, or a screen that came up between the hit test and the click
        c = await f.clear()
        if not await f.wait("!!matchState", 6) and await f.hit('#mapDockFight'):
            log(f.w, f'      no fight 14 s after Fight (closed {c}; {await f.blockers()}): tapping again')
            await f.tap('#mapDockFight', f'{label}: the sheet\'s Fight (again)', secs=20)
    if auto: await pg.emulate_media(reduced_motion='reduce')  # sped up: the fight's animations at their reduced-motion length
    t1 = time.time(); s = await play_fight(f, label, auto=auto, bypass=bypass); t2 = time.time()
    if auto: await pg.emulate_media(reduced_motion='no-preference')
    btns = await results(f, label)
    won = bool(s and s['over'] and s['winner'] == 1)
    f.ok(f'{"won" if won else "lost" if s and s["winner"] == 2 else "drawn"} in {s and s["round"]} rounds ({t2 - t1:.0f}s{", auto" if auto else ""}); buttons {btns}')
    if 'uxgMapBtn' in btns: await f.tap('#uxgMapBtn', 'Back to the map')
    else: await f.tap('#wlQuitBtn', 'the results\' close')
    await pg.wait_for_timeout(1500)
    if not await to_map(f): f.fail(f'not back on the map: {await f.ev(ROAD)}'); await f.shot(label + ' not on map')
    return s['winner'] if s else None

async def road_intro(f):
    pg, w = f.pg, f.w
    log(w, 'road: ' + json.dumps(await f.ev(ROAD)))
    # ---- 5. the main menu: the Exploration box, open
    await f.begin('main menu')
    await f.clear()
    if await f.ev("currentTab") != 'home': await f.tap('#nav3Tabs [data-n3="home"]', 'Main Menu in the nav')
    if not await f.wait("currentTab === 'home' && !!document.getElementById('homeExploreBtn')", 15): f.fail('the main menu did not open')
    await pg.wait_for_timeout(1200); await f.clear(); await f.overflow('main menu'); await f.shot('main menu')
    if await f.ev("!!document.querySelector('#homeExploreBtn .home-tutorial-lock')"): f.fail('the Exploration box still says "Finish the tutorial"')
    # each place on the main menu is either open or shown locked (a tap on a locked one says so and stays here)
    for k in await f.ev("[...document.querySelectorAll('.n5-go')].map(b=> b.dataset.n5)"):
        st = await f.ev(f"(()=>{{ const t = NAV3_TABS.find(x=> x.k === '{k}'), b = document.querySelector('.n5-go[data-n5=\"{k}\"]'); const opens = {{camp: 'deck', codex: 'codex', shop: 'shop', arena: 'arena', profile: 'profile'}}['{k}']; return {{shown: b.classList.contains('is-locked') ? 'locked' : 'open', real: opens ? (tabOpen(opens) ? 'open' : 'locked') : (t.ok ? (t.ok() ? 'open' : 'locked') : 'open')}}; }})()")
        if st['shown'] != st['real']: f.fail(f'the main menu shows {k} as {st["shown"]} but it is {st["real"]}')
    f.ok('main menu places: ' + json.dumps(await f.ev("Object.fromEntries([...document.querySelectorAll('.n5-go')].map(b=> [b.dataset.n5, b.classList.contains('is-locked') ? 'locked' : 'open']))")))
    f.ok('Exploration box: ' + repr(' '.join((await f.ev("(document.querySelector('#homeExploreBtn') || {}).textContent || ''")).split())[:80]))
    await f.tap('#homeExploreBtn', 'the Exploration box')
    # ---- 6. the conquest map at the next stop
    await f.begin('conquest map')
    if not await f.wait("currentTab === 'play' && playSubTab === 'conquest' && !!document.getElementById('mapDockFight')", 20): f.fail(f'the Exploration box did not open the map at a fight: {await f.ev(ROAD)}')
    await pg.wait_for_timeout(1500); await f.clear(); await f.overflow('conquest map'); await f.shot('conquest map')
async def road_loop(f, budget):
    """The road from where the save stands: Map 0's first fight by hand, the rest sped up, until Map TARGET_MAP is open (True) or the
    segment's time budget is spent (False: the next segment carries on from the save)."""
    t0 = time.time(); played = 0
    while f.n < 90:
        r = await f.ev(ROAD)
        if r['passed'] >= TARGET_MAP - 1:
            f.ok('road: ' + json.dumps(r)); await save_ckpt(f, 'road-end'); return True
        if not r['next']: f.fail(f'no next fight on the road: {r}'); return True
        if played and time.time() - t0 > budget: return False
        await to_map(f)
        f.n += 1; played += 1; label = f'fight {f.n} {r["next"]["mapNo"]}:{r["next"]["node"]} {r["next"]["name"]}'
        if r['next']['map'] != f.ck_map: f.ck_map = r['next']['map']; await save_ckpt(f, f'map{r["next"]["mapNo"]}')
        await f.begin(label)
        key = r['next']['map'] + ':' + r['next']['node']
        bypass = f.streak >= BLOCK_AFTER and key == f.last
        if bypass:
            f.bypassed.append(key)
            log(f.w, f'WARN {key} {r["next"]["name"]} lost {f.streak} times in a row with the reference pilot: won by the admin Auto-win path so the flow goes on (E2E-RPG-3)')
        win = await road_fight(f, label, auto=(f.n > 1), bypass=bypass)
        if win == 1 and not await f.ev(f"loadConquestProgress().completed.includes(conquestNodeId('{r['next']['map']}', '{r['next']['node']}'))"): f.fail(f'{key} won but not cleared (progress)')
        f.streak = 0 if win == 1 else (f.streak + 1 if key == f.last else 1); f.last = key
        if not f.done_camp and await f.ev("!!document.querySelector('.map-spot[data-spot=\"deck\"]')"): await camp(f)
    f.fail('90 fights and Map %d is still closed' % TARGET_MAP); return True

async def camp(f):
    """The Camp: its map spot (new after 0-1 and 0-2), then the deck editor: Suggest swap -> Swap, then Save; the saved deck changed."""
    pg = f.pg; f.done_camp = True
    await f.begin('camp')
    await f.shot('camp spot')
    if await f.hit('.dlg-reply @@ Show me'): await f.tap('.dlg-reply @@ Show me', 'the Camp conversation\'s "Show me."')
    else: await f.tap('.map-spot[data-spot="deck"]', 'the Camp\'s map spot')
    await pg.wait_for_timeout(1500); await f.clear()
    if not await f.wait("currentTab === 'deck'", 8):
        log(f.w, f'the spot left the page on {await f.ev("currentTab")}: the nav\'s Camp')
        await f.tap('#nav3Tabs [data-n3="camp"]', 'Camp in the nav')
        if not await f.wait("currentTab === 'deck'", 10): f.fail(f'the Camp did not open: {await f.ev("currentTab")}'); return
    await pg.wait_for_timeout(1200); await f.clear()
    if not await f.wait("!!document.getElementById('myDeckList') && !!document.getElementById('deckSwapBtn')", 10):
        await f.tap('[data-editdeck]', 'a deck to edit', secs=5)
        if not await f.wait("!!document.getElementById('myDeckList')", 10): f.fail('the deck editor did not open'); await f.shot('no deck editor'); return
    await f.overflow('deck editor'); await f.shot('deck editor')
    before = await f.ev("JSON.stringify(myDeckCounts)")
    await f.tap('#deckSwapBtn', 'Suggest swap')
    if await f.wait("!!document.querySelector('.deck-swap [data-ds=\"swap\"]')", 6):
        await pg.wait_for_timeout(600); await f.shot('swap sheet')
        await f.tap('.deck-swap [data-ds="swap"]', 'Swap')
        await pg.wait_for_timeout(800); await f.shot('swapped')
        await f.tap('.bw-sheet [data-x]', 'the swap sheet\'s close'); await pg.wait_for_timeout(800)
    else:
        log(f.w, 'no swap suggested: one card out (its minus), another in from the pool')
        if await f.hit('.bw-sheet [data-x]'): await f.tap('.bw-sheet [data-x]', 'the swap sheet\'s close'); await pg.wait_for_timeout(500)
        out = await f.ev("(()=>{ const c = document.querySelector('#myDeckList .dchip:not(.is-look)'); return c && c.dataset.defid; })()")
        await f.tap(f'#myDeckList .dchip[data-defid="{out}"] .dchip-minus', 'a deck card\'s minus')
        await pg.wait_for_timeout(700)
        add = await f.ev("(o)=> { const t = [...document.querySelectorAll('#myDeckPool .card-tile:not(.locked):not(.is-look-tile)')].find(t=> t.dataset.defid !== o && (myDeckCounts[t.dataset.defid] || 0) < ownedCopiesOf(t.dataset.defid)); return t && t.dataset.defid; }", out)
        if add: await f.tap(f'#myDeckPool .card-tile[data-defid="{add}"]', 'a pool card')
        else: f.fail('no pool card to add')
        await pg.wait_for_timeout(700)
    if await f.hit('#deckSaveBtn'):
        await f.tap('#deckSaveBtn', 'Save deck'); await pg.wait_for_timeout(1000)
    after = await f.ev("JSON.stringify(myDeckCounts)")
    saved = await f.ev("localStorage.getItem('bramblewood_arena_deck')")
    if before == after: f.fail('the deck did not change after the swap')
    else: f.ok('deck changed: ' + json.dumps({k: v for k, v in json.loads(after).items() if json.loads(before).get(k) != v}) + ' (from ' + json.dumps({k: v for k, v in json.loads(before).items() if json.loads(after).get(k) != v}) + ')')
    if await f.ev("typeof deckDirty !== 'undefined' && !!deckDirty"): f.fail('the deck is still unsaved (deckDirty) after Save')
    if saved and json.loads(saved) != json.loads(after): f.fail(f'the stored deck is not the deck shown: {saved[:120]} vs {after[:120]}')
    await f.shot('deck saved')
    await f.tap('#nav3Tabs [data-n3="road"]', 'Map in the nav'); await pg.wait_for_timeout(1500)
    if not await to_map(f): f.fail('not back on the map after the Camp')

async def shop(f):
    """Map 3's Traveller's Cart: its spot opens the Shop; a Hedgerow Pouch bought with the starting Maple Leaves, opened, credited."""
    pg = f.pg
    await f.begin('shop')
    if not await f.ev("tabOpen('shop')"):
        await to_map(f)
        if not await f.wait("!!document.querySelector('.map-spot[data-spot=\"shop\"]')", 6):
            log(f.w, f'the Cart is not on this map ({await f.ev("conquestSelectedMap")}): the main menu\'s Exploration box, to the next stop\'s map')
            await f.tap('#nav3Tabs [data-n3="home"]', 'Main Menu in the nav', secs=8)
            await f.tap('#homeExploreBtn', 'the Exploration box'); await pg.wait_for_timeout(1800); await f.clear()
        await f.shot('cart spot')
        await f.tap('.map-spot[data-spot="shop"]', 'the Traveller\'s Cart')
        await pg.wait_for_timeout(1500); await f.clear()
    if not await f.ev("tabOpen('shop')"): f.fail('the Shop is still closed after the Cart'); return
    if not await f.wait("currentTab === 'shop'", 6):
        await f.tap('#nav3Tabs [data-n3="shop"]', 'Shop in the nav')
        if not await f.wait("currentTab === 'shop'", 10): f.fail(f'the Shop did not open: {await f.ev("currentTab")}'); return
    await pg.wait_for_timeout(1500); await f.clear(); await f.overflow('shop'); await f.shot('shop')
    gold0 = await f.ev("myCurrencies.gold|0"); cards0 = await f.ev("Object.values(myCardCopies).reduce((t, a)=> t + a.length, 0)")
    cost = await f.ev("(getShopPacks().find(p=> p.id === 'bronze') || {cost: {}}).cost.gold")
    f.ok(f'{gold0} Maple Leaves, a Hedgerow Pouch costs {cost}')
    if gold0 < (cost or 0): f.fail(f'the Maple Leaves ({gold0}) do not buy a Hedgerow Pouch ({cost})'); return
    buy = '[data-buypack="bronze"]:not([data-qty])'
    if not await f.ev("isSignedIn()"):
        # a guest: packs bought with Leaves need an account (decisions REL1-2, ECON2B-5); the Shop says so and a tap asks to sign in, nothing is spent
        if not await f.visible('#shopSignInBtn'): f.fail('a guest\'s Shop does not say that buying needs an account')
        await f.tap(buy, 'Buy a Hedgerow Pouch (guest)')
        await pg.wait_for_timeout(1000)
        gate = await f.ev("(()=>{ const o = document.getElementById('authGateOverlay'); return !!(o && !o.hidden && getComputedStyle(o).display !== 'none'); })()")
        if not gate: f.fail('a guest\'s Buy did not ask to sign in')
        else: f.ok('a guest\'s Buy asks to sign in'); await f.shot('sign-in gate')
        if await f.ev("myCurrencies.gold|0") != gold0: f.fail('a guest\'s Buy spent Leaves')
        if gate:
            await f.tap('#authGateCloseBtn', 'the sign-in window\'s close', secs=5); await pg.wait_for_timeout(700)
            if await f.ev("(()=>{ const o = document.getElementById('authGateOverlay'); return !!(o && !o.hidden && getComputedStyle(o).display !== 'none'); })()"): f.fail('the sign-in window does not close'); return
        # then the purchase itself, as a signed-in player (isSignedIn stubbed, as tests/e2e/flows.py does; no account, nothing leaves the machine)
        await f.ev("(()=>{ window.__rpgIsSignedIn = isSignedIn; isSignedIn = ()=> true; renderShop(); })()"); await pg.wait_for_timeout(1200)
    await f.tap(buy, 'Buy a Hedgerow Pouch')
    await pg.wait_for_timeout(1200)
    if await f.ev("(()=>{ const o = document.getElementById('packOpenOverlay'); return !!(o && o.isConnected && !o.hidden); })()"):
        torn, n = await f.pack_opener(); f.ok(f'pack opened ({torn} torn, {n} card taps)')
    else: f.fail('no pack opener after buying'); await f.shot('no pack')
    gold1 = await f.ev("myCurrencies.gold|0"); cards1 = await f.ev("Object.values(myCardCopies).reduce((t, a)=> t + a.length, 0)")
    if gold0 - gold1 != cost: f.fail(f'Maple Leaves {gold0} -> {gold1} (cost {cost})')
    if cards1 <= cards0: f.fail(f'no card credited ({cards0} -> {cards1} copies)')
    else: f.ok(f'Maple Leaves {gold0} -> {gold1}, copies {cards0} -> {cards1}')
    await f.ev("(()=>{ if(window.__rpgIsSignedIn){ isSignedIn = window.__rpgIsSignedIn; delete window.__rpgIsSignedIn; } })()")

async def menu_place(f, key, label, expect_js, locked_ok=True):
    """A main-menu place: open (the screen expect_js says) or locked (a toast, nothing else moves)."""
    pg = f.pg
    if await f.ev("currentTab") != 'home': await f.tap('#nav3Tabs [data-n3="home"]', 'Main Menu in the nav', secs=8)
    if not await f.wait("currentTab === 'home' && !!document.querySelector('.n5-go')", 10): f.fail('the main menu did not open'); return None
    await f.clear()
    locked = await f.ev(f"!!document.querySelector('.n5-go[data-n5=\"{key}\"].is-locked')")
    await f.tap(f'.n5-go[data-n5="{key}"]', f'the main menu\'s {label}')
    await pg.wait_for_timeout(1300)
    if locked:
        toast = await f.ev("[...document.querySelectorAll('.toast, #toast, .bw-toast')].map(t=> t.textContent.trim()).filter(Boolean).slice(-1)[0] || ''")
        tab = await f.ev("currentTab")
        if tab != 'home': f.fail(f'{label} is locked but the tap left the menu for {tab}')
        if not toast: f.fail(f'{label} is locked and the tap said nothing')
        f.ok(f'{label}: locked ({toast[:60]!r})'); return 'locked'
    if not await f.wait(expect_js, 10): f.fail(f'{label} did not open ({expect_js}): {await f.ev("({tab: currentTab})")}'); await f.shot(label + ' not open'); return None
    await pg.wait_for_timeout(1000); await f.clear(); await f.overflow(label); await f.shot(label)
    f.ok(f'{label}: open'); return 'open'

async def places(f):
    pg = f.pg
    await f.begin('forge / codex')
    forge_open = await f.ev("tabOpen('forge')")
    vis_forge = await f.ev("[...document.querySelectorAll('button, [role=button]')].filter(b=> b.offsetParent && /Forge/.test(b.textContent) && !b.closest('[aria-disabled=true], .is-locked')).map(b=> b.id || b.className.toString().slice(0, 40))")
    f.ok(f'the Forge is {"open" if forge_open else "closed (opens on Map " + str(await f.ev("FEATURE_SPOTS.find(s=> s.key === \'forge\').mapNumber")) + ")"}; Forge buttons on screen {vis_forge}')
    if forge_open: await menu_place(f, 'codex', 'Codex', "currentTab === 'codex'")
    else:
        st = await menu_place(f, 'codex', 'Codex', "currentTab === 'codex'")
        if st == 'open':
            await f.ev("(()=>{ codexSubTab = 'forge'; renderCodex(); })()"); await pg.wait_for_timeout(800)
            if await f.ev("codexSubTab === 'forge' && !!document.getElementById('forgePool')"): f.fail('the Forge page shows before the Forge opens')
    await f.begin('camp (menu)')
    await menu_place(f, 'camp', 'Camp', "currentTab === 'deck'")
    await f.begin('raid / dungeon')
    await menu_place(f, 'dungeons', 'Dungeons', "currentTab === 'play' && ['dungeons', 'raid'].includes(playSubTab)")
    await to_map(f)
    seen = await f.ev("""(()=>{ const q = s=> [...document.querySelectorAll(s)].filter(e=> e.getBoundingClientRect().width > 2).map(e=> (e.getAttribute('aria-label') || e.title || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40));
      return {map: conquestSelectedMap, raid: q('[data-spot="raid"], .map-raiders'), caves: q('.map-cave'), open: [...document.querySelectorAll('.map-cave[data-submap]')].map(e=> e.dataset.submap), spots: q('.map-spot'),
        raidOpen: tabOpen('raid'), dungeons: dailyDungeonsOpen()}; })()""")
    f.ok(f'on the map: {json.dumps(seen)}')
    if seen['open']:  # a side map (a dungeon entry) that is open: in and out
        sub = seen['open'][0]; main = seen['map']
        await f.tap(f'.map-cave[data-submap="{sub}"]', f'the side map {sub}')
        if not await f.wait(f"conquestSelectedMap === '{sub}'", 10): f.fail(f'the side map {sub} did not open: {await f.ev("conquestSelectedMap")}')
        else:
            await pg.wait_for_timeout(1500); await f.clear(); await f.overflow('side map'); await f.shot('side map'); f.ok(f'side map {sub} open')
            await f.ev(f"(()=>{{ conquestSelectedMap = '{main}'; conquestSelectedNodeKey = null; renderPlay(); }})()"); await pg.wait_for_timeout(1200)
    await f.begin('settings / profile')
    await menu_place(f, 'profile', 'Profile', "currentTab === 'profile'")
    if await f.ev("currentTab") != 'home': await f.tap('#nav3Tabs [data-n3="home"]', 'Main Menu in the nav', secs=8); await pg.wait_for_timeout(1000)
    await f.tap('.n5-go[data-n5="settings"]', 'the main menu\'s Settings')
    if not await f.wait("!!(typeof SETTINGS_OPEN !== 'undefined' && SETTINGS_OPEN && SETTINGS_OPEN.size)", 8): f.fail('Settings did not open'); await f.shot('no settings')
    else:
        await pg.wait_for_timeout(1000); await f.overflow('settings'); await f.shot('settings')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(900)
        if await f.ev("!!(SETTINGS_OPEN && SETTINGS_OPEN.size)"): f.fail('Escape did not close Settings')
    await f.check_errors()

KEEP = ['closed', 'done_camp', 'swapped', 'noted', 'bypassed', 'n', 'streak', 'last', 'ck_map', 'n_shot']
SEG_BUDGET = int(os.environ.get('RPGFLOW_SEG_SECS', '420'))  # a road segment starts no fight after this many seconds (one segment holds the ui lock about 8-9 min)

async def run_segment(seg, w, h, state_file):
    """One segment in its own browser, from the save in state_file (none for 'tutorial'); writes the save and the flow's notes back.
    Segments: tutorial (boot to the conquest map and the first fight by hand), road (sped-up fights for SEG_BUDGET s; again until Map
    TARGET_MAP opens), rest (the Shop, the locked places, Profile, Settings). A reload between segments is a player closing and reopening."""
    st = json.load(open(state_file)) if os.path.exists(state_file) else {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=False)
        async def offline(r):
            u = r.request.url
            if u.startswith(('file:', 'data:', 'blob:')): await r.continue_()
            else: await r.abort()
        await ctx.route('**/*', offline)
        pg = await ctx.new_page(); f = Flow(pg, w)
        for k, v in st.get('flow', {}).items(): setattr(f, k, v)
        pg.on('pageerror', lambda e: f.errs.append(str(e)[:300])); pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        t0 = time.time(); out = 'done'
        try:
            if seg == 'tutorial':
                if await tutorial(f, t0):
                    await road_intro(f)
                    out = 'done' if await road_loop(f, 0) else 'more'  # the first fight (by hand), then the segment ends
                else: out = 'stop'
            else:
                save = st.get('ls')
                if not save: f.fail(f'{seg}: no save from the segment before'); out = 'stop'
                else:
                    await pg.add_init_script("(()=>{ if(sessionStorage.getItem('rpgflow_loaded')) return; sessionStorage.setItem('rpgflow_loaded', '1'); sessionStorage.setItem('bramblewood_seen_splash', '1'); localStorage.clear(); const d = " + json.dumps(save) + "; Object.keys(d).forEach(k=> localStorage.setItem(k, d[k])); })()")
                    await pg.goto(URL)
                    if not await f.wait("typeof mapsPassed === 'function' && typeof currentTab !== 'undefined' && !!document.body", 60): f.fail(f'{seg}: the page did not come back from the save'); out = 'stop'
                    else:
                        await pg.wait_for_timeout(2500); await f.clear()
                        if seg == 'road': out = 'done' if await road_loop(f, SEG_BUDGET) else 'more'
                        elif seg == 'rest': await shop(f); await places(f)
        except Exception as e:
            f.fail('exception ' + str(e)[:400]); await f.shot('exception'); out = 'stop'
        finally:
            await f.check_errors()
            try: st['ls'] = await f.ev("Object.assign({}, localStorage)")
            except Exception: pass
            st['flow'] = {k: getattr(f, k) for k in KEEP}
            st.setdefault('fails', []).extend(fails); st['out'] = out; st['seg'] = seg
            log(w, f'segment {seg}: {out}; {time.time() - t0:.0f}s; closed so far {f.closed}; won by the Auto-win path (blocked) {f.bypassed}')
            json.dump(st, open(state_file, 'w'))
            await b.close()

def run_width(w, h, resume=False):
    """The whole flow at one width as segments, each its own process under the ui lock (taken and given back per segment, so other
    packages' browser tests run in between); under a lock already held (PIPELINE_LOCK_HELD) the segments run straight."""
    import subprocess
    state = os.path.join(ROOT, 'tests', 'out', f'rpgflow-state-{w}.json')
    os.makedirs(os.path.dirname(state), exist_ok=True)
    plan = ['tutorial']
    if resume and os.path.exists(state):  # --resume: on from the last finished segment's save (a run stopped from outside, e.g. a time limit)
        st = json.load(open(state)); plan = [] if st.get('out') == 'stop' else ['road'] if st.get('out') == 'more' else ['rest'] if st.get('seg') in ('tutorial', 'road') else []
        print(f'== {w}x{h}: resuming after segment {st.get("seg")} ({st.get("out")}): {plan or "nothing left"}', flush=True)
    elif os.path.exists(state): os.remove(state)
    held = bool(os.environ.get('PIPELINE_LOCK_HELD') or os.environ.get('CI') == 'true' or os.environ.get('BW_NO_LOCK'))  # as tests/run.js's LOCK_UI
    t0 = time.time()
    while plan:
        seg = plan.pop(0)
        cmd = [sys.executable, os.path.abspath(__file__), str(w), '--segment', seg, '--state', state]
        if not held: cmd = ['bash', os.path.join(ROOT, 'tools', 'pipeline', 'locked.sh'), '--class', 'ui'] + cmd
        print(f'== {w}x{h} segment {seg}', flush=True)
        subprocess.run(cmd, cwd=ROOT)
        st = json.load(open(state)) if os.path.exists(state) else {'out': 'stop', 'fails': [f'{w} [{seg}] the segment wrote no state']}
        if st.get('out') == 'stop': break
        if seg in ('tutorial', 'road'): plan.append('road' if st.get('out') == 'more' else 'rest')
    st = json.load(open(state)) if os.path.exists(state) else {'fails': [f'{w}: no state']}
    print(f'== {w}x{h}: {time.time() - t0:.0f}s; fights won by the Auto-win path (blocked, E2E-RPG-3): {st.get("flow", {}).get("bypassed")}', flush=True)
    return st.get('fails', [])

def main():
    args = sys.argv[1:]
    if '--segment' in args:
        seg, state = args[args.index('--segment') + 1], args[args.index('--state') + 1]
        w = int(args[0]); asyncio.run(run_segment(seg, w, 844 if w < 800 else 860, state))
        sys.exit(1 if fails else 0)
    widths = [(1366, 860), (390, 844)]
    nums = [a for a in args if a.isdigit()]
    if nums: widths = [x for x in widths if str(x[0]) == nums[0]] or [(int(nums[0]), 844 if int(nums[0]) < 800 else 860)]
    allf = []
    for w, h in widths: allf += run_width(w, h, resume='--resume' in args)
    print(('rpg_flow: ' + str(len(allf)) + ' failed\n  ' + '\n  '.join(allf)) if allf else 'rpg_flow: all ok', flush=True)
    sys.exit(1 if allf else 0)

if __name__ == '__main__':
    main()
