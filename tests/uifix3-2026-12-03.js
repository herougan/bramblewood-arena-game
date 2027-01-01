#!/usr/bin/env node
// 2026-12-03 (package UIFIX3, owner 15:18): rain, creature chatter, leader arrival, skirmish panel.
//   1. the effects auto-lower gives a round change (the Tide turning) a grace window; the CSS (low-res) rain draws half the streaks, thinner
//   2. rain is a seeded weather event: the same seed gives the same schedule, desert maps rarely rain, rainy biomes often, caves never; lightning only in rain
//   3. creature bubbles: meaningful moments only, one at a time, a cooldown per side
//   4. (browser, 390 and 1366) a leader's arrival plays once
//   5. (browser, 390 and 1366, light and dark) the skirmish panel's Fight pill and rank emblem sit inside it
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const fnSrc = name=>{ const i = src.indexOf(`\nfunction ${name}(`); if(i < 0) return ''; let d = 0, j = src.indexOf('{', i); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}' && --d === 0) return src.slice(i, k + 1); } return ''; };
const lineOf = re=> (src.match(re) || [''])[0];

// ---- 1. the grace window and the thinner CSS rain
ok(/settleUntil = now \+ 2500/.test(src) && /if\(now < settleUntil\)/.test(src), '1. FxAutoLower ignores the frames of a round change');
// 2026-12-05 (PERF1205): the Low rain is now one translating sheet (.fxv-lowrain > i) and the full ::after sheet is gone, so "half or less" reads
// against the old full sheet's 17 streaks: at most 9
// 2026-12-17 (RAINFX1): the streak sheet is gone; the one rain layer is pinned in tests/rainfx1-2026-12-17.js

// ---- 2. rain schedule
const code = ['seededRng', 'rainChanceFor', 'rainAtRound'].map(fnSrc).join('\n') + '\n' + lineOf(/\nconst RAIN_BIOME_CHANCE = [^\n]*/) + '\n' + lineOf(/\nconst MAP_BIOME_OF = [^\n]*/) + '\nthis.X = {rainAtRound, rainChanceFor};';
const ctx = {mapIsOutdoors: id=> id !== 'm4' && id !== 'mn'}; vm.createContext(ctx); vm.runInContext(code, ctx); const X = ctx.X;
const sched = (seed, map, season)=> Array.from({length: 12}, (_, r)=> X.rainAtRound(seed, map, season, r + 1) ? 1 : 0).join('');
ok(sched(12345, 'mm', 'spring') === sched(12345, 'mm', 'spring') && sched(777, 'm1', 'autumn') === sched(777, 'm1', 'autumn'), '2. the same seed gives the same rain schedule');
ok(new Set(Array.from({length: 40}, (_, i)=> sched(1000 + i * 7919, 'mm', 'spring'))).size > 10, '2. different seeds give different schedules');
const share = (map, season)=>{ let r = 0, N = 2000; for(let i = 0; i < N; i++) if(X.rainAtRound(i * 2654435761 >>> 0, map, season, 1)) r++; return r / N; };
ok(share('md', 'autumn') < .03, `2. a desert map rarely rains (${share('md', 'autumn')})`);
ok(share('mm', 'spring') > .35 && share('mm', 'spring') > share('m1', 'summer') && share('m1', 'spring') > share('m1', 'summer'), '2. a swamp in spring rains most, seasons shift it');
ok(share('m4', 'spring') === 0 && share('mn', 'spring') === 0, '2. caves never rain');
ok(/m\.rainSeed = currentMatchSeed/.test(src) && !/rainAtRound[^\n]*Math\.random/.test(fnSrc('rainAtRound')), '2. the fight rolls from its seed, no Math.random');
ok(/\(f\.id \|\| f\) === 'rain'\) return true/.test(fnSrc('matchIsRainy')), "2. the engine's Rain field always shows rain (visual never contradicts Wet)");
ok(/k !== 10 && k !== 11\) return; \} \/\/ 2026-12-03 \(UIFIX3\)/.test(src), '2. a lightning strike checks that it is raining');
ok(/ambienceFxForMatch[\s\S]{0,400}matchIsRainy\(m\)/.test(src.slice(src.indexOf('function ambienceFxForMatch'))), '2. the rain sound layer reads the same matchIsRainy');

// ---- 3. creature bubbles
{ let open = false, removed = 0; const c2 = {document: {querySelector: ()=> open ? {} : null, querySelectorAll: ()=> ({forEach: f=>{ removed++; open = false; }})}, Date};
  vm.createContext(c2); vm.runInContext(lineOf(/\nconst CHATTER_GAP_MS = [^\n]*/) + '\n' + fnSrc('chatterAllow') + '\nthis.f = chatterAllow; this.E = CHATTER_EMOTES; this.G = CHATTER_GAP_MS;', c2);
  const f = c2.f, t0 = 1e6;
  ok(f('A', false, false, t0) === true, '3. the first bubble is allowed');
  open = true; ok(f('B', false, false, t0 + 60000) === false, '3. never a second bubble while one is on screen');
  open = false; ok(f('A', false, false, t0 + 2000) === false && f('A', false, false, t0 + c2.G + 1) === true, '3. a cooldown of several seconds per side');
  ok(f('B', false, false, t0 + c2.G + 2) === true, '3. the other side has its own cooldown');
  open = true; ok(f('A', true, true, t0 + c2.G + 3) === true && removed === 1, '3. a leader arrival cuts in on the bubble in the way');
  ok(c2.G >= 5000 && !c2.E.attack && !c2.E.idle && !c2.E.dodge && c2.E.kill && c2.E.death && c2.E.hurtBig, '3. only big hits, kills, deaths and the end speak (attack, idle, dodge do not)'); }
ok(/if\(\(trigKey \|\| bank\) !== 'onDeath'\) return;/.test(src) && /if\(!forced && kind !== 'kill' && kind !== 'death'\) return false;/.test(src), '3. generic lines only on death; barks only on kill, death or a leader arrival');
ok(/voiceLinesMode\(\) !== 'on' \|\| now < barkBusyUntil/.test(src) && /if\(mode === 'off' \|\| uid == null\) return false;/.test(src), '3. the Voice lines setting still rules');

// ---- 4 and 5. browser
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const http = require('http'), srv = http.createServer((q, r)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d)=>{ if(e){ r.statusCode = 404; r.end(); } else r.end(d); }); });
  await new Promise(r=> srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const b = await pw.chromium.launch({executablePath: EXE, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  const open = async (w, dark)=>{ const phone = w < 700, ctx = await b.newContext({viewport: {width: w, height: phone ? 844 : 860}, hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 2 : 1, colorScheme: dark ? 'dark' : 'light'});
    const pg = await ctx.newPage(); await pg.route('**/gsap.min.js', r=> fs.existsSync(path.join(ROOT, 'gsap.min.js')) ? r.fulfill({path: path.join(ROOT, 'gsap.min.js')}) : r.continue());
    await pg.addInitScript(INIT); await pg.goto(url); await pg.waitForTimeout(1300); await pg.evaluate(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); return {pg, ctx}; };
  const shots = path.join(ROOT, 'tests', 'out', 'screens', 'uifix3'); fs.mkdirSync(shots, {recursive: true});
  for(const w of [390, 1366]){
    // 4. one leader arrival
    { const {pg, ctx} = await open(w, false);
      await pg.evaluate(async ()=>{ window.__c = {vfx: 0, crown: 0, ribbon: 0, ring: 0}; const o = window.leaderThroneVfx; const w2 = function(){ window.__c.vfx++; return o.apply(this, arguments); }; w2.seen = o.seen; window.leaderThroneVfx = w2;
        new MutationObserver(ms=> ms.forEach(m=> m.addedNodes.forEach(x=>{ if(!x.classList) return; if(x.classList.contains('throne-crown')) __c.crown++; if(x.classList.contains('leader-arrive-ribbon')) __c.ribbon++; if(x.classList.contains('leader-ring') && !x.classList.contains('is-late')) __c.ring++; }))).observe(document.body, {childList: true});
        window.deckSizeOkOrWarn = ()=> true; const m0 = CONQUEST_MAPS[0], n0 = m0.nodes.find(n=> n.kind === 'skirmish'); conquestSelectedMap = m0.id; playSubTab = 'conquest'; switchTab('play');
        startConquestMatch(m0.id, n0.key, {skipEnergyCost: true, noOpener: true}); await new Promise(r=> setTimeout(r, 2500));
        const m = matchState; if(!m.leaderDefId) m.leaderDefId = 'otter-centurion'; m.leaderUid = null; m.caged = null; const me = m.players[1]; me.lumber = 20; me.gold = 20; me.food = 20; renderMatchUI(); await new Promise(r=> setTimeout(r, 500)); });
      const box = await pg.evaluate(()=>{ const r = document.getElementById('leaderWidget').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await pg.evaluate(()=> document.querySelectorAll('.coach-tip, .coach-spotlight, .coach-pointer, .dialogue-dock').forEach(x=> x.remove()));
      if(w < 700) await pg.touchscreen.tap(box[0], box[1]); else await pg.mouse.click(box[0], box[1]);
      await pg.waitForTimeout(1500);
      // a second call for the same card, while the first is still playing, is dropped
      const again = await pg.evaluate(()=>{ const before = __c.vfx; leaderThroneVfx(matchState.leaderUid, {defId: matchState.leaderDefId}); return document.querySelectorAll('.throne-crown').length; });
      await pg.waitForTimeout(3000); const c = await pg.evaluate(()=> window.__c);
      ok(c.vfx === 2 && c.crown === 1 && c.ribbon === 1 && c.ring === 1, `4. ${w}px: one leader arrival, a repeat call draws nothing more (${JSON.stringify(c)}, crowns right after ${again})`);
      // 2026-12-18 (TESTFIX1218): the loaded-CI case without the load: a fresh arrival, then its 3 s stamp aged (a slow device: the repeat came 7 s later at 8x CPU) while
      // its crown is still on screen: the repeat is still dropped (red before the fix: a second crown)
      await pg.waitForFunction(()=> !document.querySelector('.throne-crown'), null, {timeout: 30000}).catch(()=>{}); // 2027-01-01 (TESTDEBT18): on a slow runner the first crown is still there after 3 s, and the game rightly draws no second
      const aged = await pg.evaluate(()=>{ try{ localStorage.setItem(FX_AUTO_KEY, 'off'); setFxLevel('high'); }catch(e){} /* the auto-lowering may have stepped to Low (no crown) during the fight */ const u = matchState.leaderUid, k = String(u), n = ()=> document.querySelectorAll('.throne-crown').length, n0 = n(); leaderThroneVfx.seen[k] = -1e9;
        leaderThroneVfx(u, {defId: matchState.leaderDefId}); const n1 = n(); leaderThroneVfx.seen[k] -= 5000; leaderThroneVfx(u, {defId: matchState.leaderDefId}); return [n0, n1, n()]; });
      ok(aged[1] === aged[0] + 1 && aged[2] === aged[1], `4. ${w}px: past the 3 s, a repeat while the first crown is on screen draws nothing more (crowns ${aged.join(' -> ')})`);
      await ctx.close(); }
    // 5. the skirmish panel
    for(const dark of [false, true]){
      const {pg, ctx} = await open(w, dark);
      await pg.evaluate(()=>{ adminModeEnabled = true; loadTutorial2Done = ()=> true; isMapUnlocked = ()=> true; conquestWorldView = false; conquestSelectedMap = 'm2'; conquestSelectedNodeKey = '4-1'; playSubTab = 'conquest'; switchTab('play'); });
      await pg.waitForTimeout(6500);
      const r = await pg.evaluate(()=>{ const p = document.querySelector('.conquest-node-panel'); if(!p) return null; const q = p.getBoundingClientRect(), g = s=>{ const e = p.querySelector(s); if(!e) return null; const x = e.getBoundingClientRect(); return {t: x.top - q.top, l: x.left - q.left, r: q.right - x.right, b: q.bottom - x.bottom, vt: x.top, vb: x.bottom}; }; return {pill: g('.cnp-fight-wrap'), emblem: g('.cnp-rank-corner'), vh: innerHeight}; });
      const tag = `${w}px ${dark ? 'dark' : 'light'}`;
      ok(r && r.pill, `5. ${tag}: the skirmish panel opens`);
      if(r && r.pill){ ok(r.pill.t >= 6 && r.pill.l >= 6 && r.pill.r >= 6, `5. ${tag}: the Fight pill sits inside the panel with a margin (${JSON.stringify(r.pill)})`); ok(r.pill.vt >= 0 && r.pill.vb <= r.vh, `5. ${tag}: and inside the screen`);
        if(r.emblem) ok(r.emblem.t >= 4 && r.emblem.r >= 4, `5. ${tag}: the rank emblem sits inside (${JSON.stringify(r.emblem)})`);
        if(!dark) await pg.locator('.conquest-node-panel').screenshot({path: path.join(shots, `panel-${w}.png`)}).catch(()=>{});
        else await pg.locator('.conquest-node-panel').screenshot({path: path.join(shots, `panel-${w}-dark.png`)}).catch(()=>{}); }
      await ctx.close(); }
  }
  await b.close(); srv.close();
}
browser().then(()=>{ console.log(fail ? `uifix3: ${fail} of ${n} checks failed` : `uifix3: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part threw', e && e.message); process.exit(1); });
