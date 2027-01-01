#!/usr/bin/env node
'use strict';
// 2026-12-16 (package PERFLAB1, objectives B0 B1 B2 B3 B5): the lab measure. The built page (index.html), Chromium, real taps (Playwright touchscreen / mouse), per action:
// INP-style latency (the Event Timing entry of the tap: input -> next paint; also its handler time), long tasks (count, max, total), CLS in the action's window, and for
// the cold load: LCP, CLS, time until the Home screen is interactive. Profiles: phone = 390 x 844, 4x CPU throttle, Fast 4G (9 Mbps down, 1.5 up, 60 ms RTT);
// desktop = 1366 x 768, no throttle. --runs N fresh pages per profile; median and p75 per number. External hosts are blocked (the lab measures our own bytes).
// Pages are served gzip-compressed (as Vercel does). Raw PerformanceObserver; no web-vitals library, no new runtime dependency.
//   node tools/perf/lab.js [--page index.html] [--runs 5] [--profiles phone,desktop] [--out docs/perf/lab-<today>.json] [--fx none|low|med|high]
// Run it on GitHub (.github/workflows/perf-lab.yml): this machine's 2 shared cores give numbers 2-4x off. Compare CPU-bound numbers, not wall clock, when local.
const fs = require('fs'), path = require('path'), http = require('http'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..');
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'};
const GZ = new Set(['.html', '.js', '.json', '.svg', '.css']), gzCache = new Map();
const PROFILES = {
  phone: {viewport: {width: 390, height: 844}, mobile: true, cpu: 4, net: {offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8}},
  desktop: {viewport: {width: 1366, height: 768}, mobile: false, cpu: 1, net: null}
};
// the targets (docs/smart-objectives.md B1 B2 B3 B5; CWV good at p75, RAIL)
const TARGETS = {lcp: 2500, cls: 0.1, inp: 200, handler: 50, firstFeedback: 200, allCards: 1000};
function serve(page){ return new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
  const f = p === '/index.html' ? page : path.join(ROOT, p), ext = path.extname(f), ae = String(q.headers['accept-encoding'] || '');
  fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } const h = {'content-type': TYPES[ext] || 'application/octet-stream'};
    if(GZ.has(ext) && /gzip/.test(ae)){ let z = gzCache.get(f); if(!z){ z = zlib.gzipSync(d, {level: 6}); gzCache.set(f, z); } h['content-encoding'] = 'gzip'; d = z; }
    r.writeHead(200, h); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); }); }
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek']));";
// the observers, installed before the page's own scripts; window.__lab.take() returns what happened since the last take()
const OBS = `(()=>{ const L = window.__lab = {lt: [], ls: [], ev: [], lcp: null, t0: 0};
  const ob = (type, fn, extra)=>{ try{ new PerformanceObserver(l=> l.getEntries().forEach(fn)).observe(Object.assign({type, buffered: true}, extra || {})); }catch(e){} };
  ob('longtask', e=> L.lt.push([e.startTime, e.duration]));
  ob('layout-shift', e=> L.ls.push([e.startTime, e.value, e.hadRecentInput ? 1 : 0]));
  ob('largest-contentful-paint', e=>{ L.lcp = {t: e.startTime, el: (e.element && (e.element.id || e.element.className || e.element.tagName)) + '', url: (e.url || '').slice(-60)}; });
  ob('event', e=>{ if(e.interactionId) L.ev.push({n: e.name, id: e.interactionId, start: e.startTime, dur: e.duration, ps: e.processingStart, pe: e.processingEnd}); }, {durationThreshold: 16});
  addEventListener('pointerdown', e=>{ L.down = e.timeStamp; }, true); // the tap's own start (capture phase), for timings that must not include the script's waits
  L.take = ()=>{ const r = {lt: L.lt.slice(), ls: L.ls.slice(), ev: L.ev.slice()}; L.lt.length = 0; L.ls.length = 0; L.ev.length = 0; return r; };
})();`;
const OWN = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const ids = Object.keys(getCardDefs()); ids.forEach(id=>{ try{ for(let k = 0; k < 4; k++) grantCardCopy(id); }catch(e){} }); cloudUserId = 'lab'; cloudIsAnonymous = false; myCurrencies.gold = 99999; myCurrencies.gems = 999; 1";
const CLEAR_PACKS = "try{ packRevealQueue.length = 0; packOpenStop && packOpenStop(); }catch(e){} 1"; // the feature unlocks above grant reward packs whose reveal opens over the screen
const med = a=>{ const s = a.filter(x=> x != null && !isNaN(x)).sort((x, y)=> x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const p75 = a=>{ const s = a.filter(x=> x != null && !isNaN(x)).sort((x, y)=> x - y); return s.length ? s[Math.min(s.length - 1, Math.ceil(s.length * 0.75) - 1)] : null; };
const round = (x, d)=> x == null ? null : Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0);

// ---- the steps (an action = one tap; "after" says when it is done) ----
// each step: name, run(pg, ctx) does the tap(s) and returns {firstMs?, allMs?} extras; the harness wraps it with take() before and after (settle).
async function tap(pg, sel, mobile){ if(/handStrip|dropDiscard|rowMine|skipZone|n3fPass/.test(sel)) await pg.evaluate("(()=>{ const b = document.querySelector('.coach-tip .coach-ok'); if(b) b.click(); })()"); // a coach tip docked over the Graveyard takes the tap: the player's Got it first
   if(mobile) await pg.tap(sel, {timeout: 20000}); else await pg.click(sel, {timeout: 20000}); }
const pickCard = pg=> pg.evaluate(()=>{ const m = matchState, pl = m.players[1], c = pl.hand.find(h=> m.engine.canPlay(pl, h.defId, h.uid)); return c ? c.uid : (pl.hand[0] && pl.hand[0].uid); });
const STEPS = [
  {name: 'open-play', run: (pg, mo)=> tap(pg, '[data-n3="road"]', mo) /* 2026-12-18 (TESTFIX1218D): UIUX1-C removed Home's Play hero; the bar's Map is the route to the maps */},
  {name: 'open-world', run: (pg, mo)=> tap(pg, '#conquestWorldBtn', mo)},
  {name: 'open-map', run: (pg, mo)=> tap(pg, '.world-diamond[data-world-map]', mo) /* 2026-12-31 (NAVMAP2): the strip of maps is a list behind the title now; the world's diamonds are what a player taps */},
  {name: 'select-node', run: (pg, mo)=> tap(pg, '.map-node.kind-skirmish', mo)},
  {name: 'start-fight', settle: 3000, run: async (pg, mo)=>{ await tap(pg, '#mapDockFight, #cnpFightBtn', mo) /* NAVMAP2: the map's own dock */; await pg.waitForFunction("typeof matchState !== 'undefined' && matchState && matchState.players && document.querySelector('#handStrip [data-handuid]')", null, {timeout: 60000}); }},
  {name: 'play-card', run: async (pg, mo)=>{ const u = await pickCard(pg); await tap(pg, `#handStrip [data-handuid="${u}"]`, mo); await pg.waitForTimeout(500); await pg.evaluate("window.__lab.take()"); await tap(pg, '#rowMine [data-slot]', mo); }},
  {name: 'pass', settle: 2500, run: (pg, mo)=> tap(pg, '#n3fPass', mo) /* 2026-12-18 (TESTFIX1218B): layout A moves the real HUD buttons off screen; the fight bar's copies are the taps */},
  {name: 'pitch', run: async (pg, mo)=>{ await pg.waitForFunction("matchState && !matchState.resolving", null, {timeout: 60000}); await pg.waitForTimeout(1500); const u = await pg.evaluate(()=> matchState.players[1].hand[0].uid); await tap(pg, `#handStrip [data-handuid="${u}"]`, mo); await pg.waitForTimeout(500); await pg.evaluate("window.__lab.take()"); await tap(pg, '#dropDiscard', mo); }},
  {name: 'quit-to-home', settle: 2000, run: async (pg, mo)=>{ let q = '#n3fQuit'; /* 2026-12-31 (BATTLE3): the bar has its own door; behind ⋯ only where there is no room */ if(!(await pg.isVisible(q))){ await tap(pg, '#n3fMore', mo); q = '#nav3Sheet [data-real="quitMatchBtn"]'; } await tap(pg, q, mo); await tap(pg, q, mo); /* tap twice to quit */ }},
  {name: 'open-deck', run: (pg, mo)=> tap(pg, '[data-n3="camp"]' /* 2026-12-18 (TESTFIX1218D): Home's tile list moved to the bar */, mo), pre: 'home'},
  {name: 'return-home-from-deck', run: async (pg, mo)=> tap(pg, await homeDoor(pg), mo)},
  {name: 'open-codex', settle: 2500, run: (pg, mo)=> tap(pg, '[data-n3="codex"]' /* 2026-12-18 (TESTFIX1218D): Home's tile list moved to the bar */, mo), pre: 'home'},
  {name: 'return-home-from-codex', run: async (pg, mo)=> tap(pg, await homeDoor(pg), mo)},
  {name: 'open-shop', run: (pg, mo)=> tap(pg, '[data-n3="shop"]' /* 2026-12-18 (TESTFIX1218D): Home's tile list moved to the bar */, mo), pre: 'home'},
  {name: 'open-pack', special: 'pack'},
  {name: 'return-home', run: async (pg, mo)=> tap(pg, await homeDoor(pg), mo)}
];
const IS_HOME = "document.body.dataset.tab === 'home'";
const homeDoor = async pg=> (await pg.isVisible('#brandHomeBtn')) ? '#brandHomeBtn' : '[data-n3="home"]'; // 2026-12-31 (VILLAGE2): the map has no logo; the bar's Village is the way home
async function goHome(pg, mo){ if(!(await pg.evaluate(IS_HOME))){ await tap(pg, await homeDoor(pg), mo); await pg.waitForFunction(IS_HOME, null, {timeout: 20000}); await pg.waitForTimeout(1500); } }
// reduce a take(): the tap's interaction (longest event duration of the interaction with the longest), handler ms (processingEnd - processingStart summed over its events), long tasks, CLS
function reduceTake(t){
  const byId = {}; t.ev.forEach(e=>{ (byId[e.id] = byId[e.id] || []).push(e); });
  let inp = 0, handler = 0; Object.values(byId).forEach(es=>{ const d = Math.max(...es.map(e=> e.dur)), h = es.reduce((s, e)=> s + Math.max(0, e.pe - e.ps), 0); if(d > inp){ inp = d; handler = h; } });
  const lt = t.lt.map(x=> x[1]);
  return {inp: inp || 16, handler: inp ? handler : 16, /* a tap under the Event Timing threshold (16 ms) counts as 16, not as missing */ longTasks: lt.length, longMax: lt.length ? Math.max(...lt) : 0, longTotal: lt.reduce((a, b)=> a + b, 0),
    cls: t.ls.filter(x=> !x[2]).reduce((s, x)=> s + x[1], 0), clsAll: t.ls.reduce((s, x)=> s + x[1], 0)};
}
async function packStep(pg, mo, cdp, prof){
  // tap Open (buys and opens). Every time is taken inside the page from the tap's own pointerdown (capture phase, e.timeStamp), so no script wait is in a number:
  // firstFeedback = the first frame that shows the pack (the next frame's start after it is in the DOM), firstCardUp = a card turned face up, allCards = the summary
  // of all cards shown. An in-page driver (one requestAnimationFrame loop) tears the pack and taps each card as soon as the page accepts it.
  await pg.evaluate(`(()=>{ window.__lab.take(); const P = window.__pk = {done: false, seen: 0, pack: null, up: null, all: null}, clicked = new Map(), stamp = k=>{ if(P[k] == null) P[k] = performance.now(); };
    const loop = ()=>{ const d = document;
      if(!P.seen && d.querySelector('#poPack.po2-pack')){ P.seen = 1; requestAnimationFrame(()=> stamp('pack')); }
      const strip = d.querySelector('#poStrip'); if(strip && !strip.dataset.labTorn){ strip.dataset.labTorn = '1'; strip.click(); }
      if(d.querySelector('.po2-card.is-revealed')) stamp('up');
      const c = d.querySelector('.po2-card.is-current'); if(c){ const n = clicked.get(c) || 0; if(n === 0 || (n === 1 && c.classList.contains('is-revealed'))){ clicked.set(c, n + 1); c.click(); } }
      if(d.querySelector('.po2-summary .po2-sum-card')){ stamp('all'); P.done = true; return; }
      requestAnimationFrame(loop); };
    requestAnimationFrame(loop); })()`);
  await tap(pg, '#view-shop .btn.primary:visible >> nth=0', mo);
  await pg.waitForFunction("window.__pk.pack > 0", null, {timeout: 60000});
  if(opt('--cpuprof', '') === 'open-pack-first'){ await printProf(cdp, 'open-pack tap -> first feedback', prof); await cdp.send('Profiler.start'); }
  const first = reduceTake(await pg.evaluate("window.__lab.take()"));
  await pg.waitForFunction("window.__pk.done", null, {timeout: 90000});
  if(opt('--cpuprof', '') === 'open-pack-first') await printProf(cdp, 'open-pack first feedback -> summary', prof);
  const T = await pg.evaluate("({d: window.__lab.down, pack: __pk.pack, up: __pk.up, all: __pk.all})"), rest = reduceTake(await pg.evaluate("window.__lab.take()"));
  await pg.waitForTimeout(800);
  await pg.evaluate(CLEAR_PACKS); await pg.waitForTimeout(500);
  return Object.assign({}, first, {firstFeedback: round(T.pack - T.d), firstCardUp: round(T.up - T.d), allCards: round(T.all - T.d), clsTotal: first.cls + rest.cls, clsAllTotal: first.clsAll + rest.clsAll, longTasks: first.longTasks + rest.longTasks, longMax: Math.max(first.longMax, rest.longMax)});
}
async function printProf(cdp, name, prof){ const {profile} = await cdp.send('Profiler.stop'); const self = new Map(), dt = profile.timeDeltas; const byId = new Map(profile.nodes.map(n=> [n.id, n]));
  profile.samples.forEach((id, i)=>{ const n = byId.get(id), cf = n.callFrame, k = (cf.functionName || '(anon)') + ' ' + cf.url.split('/').pop() + ':' + (cf.lineNumber + 1); self.set(k, (self.get(k) || 0) + (dt[i] || 0) / 1000); });
  { const par = new Map(); profile.nodes.forEach(n=> (n.children || []).forEach(c=> par.set(c, n.id))); const by = new Map(); // callers of the forced-layout builtins (who pays for them)
    profile.samples.forEach((id, i)=>{ const n = byId.get(id); if(!/^(getBoundingClientRect|focus|getClientRects|offsetWidth|getComputedStyle|scrollIntoView|getImageData|loseContext|getContext|sha256|stableStringify|digest)$/.test(n.callFrame.functionName)) return; let q = par.get(id), p = byId.get(q); while(p && !p.callFrame.url) p = byId.get(par.get(p.id)); const k = n.callFrame.functionName + ' <- ' + (p ? p.callFrame.functionName + ' ' + p.callFrame.url.split('/').pop() + ':' + (p.callFrame.lineNumber + 1) : '?'); by.set(k, (by.get(k) || 0) + (dt[i] || 0) / 1000); });
    console.log('FORCED-LAYOUT CALLERS'); [...by.entries()].sort((a, c)=> c[1] - a[1]).slice(0, 10).forEach(([k, v])=> console.log('  ' + v.toFixed(0).padStart(6) + '  ' + k)); }
  console.log('CPUPROF ' + name + ' (ms self, throttle ' + prof.cpu + 'x)'); [...self.entries()].sort((a, c)=> c[1] - a[1]).slice(0, 25).forEach(([k, v])=> console.log('  ' + v.toFixed(0).padStart(6) + '  ' + k)); }
async function runOnce(b, url, prof){
  const mo = prof.mobile, ctx = await b.newContext({viewport: prof.viewport, hasTouch: mo, isMobile: mo, deviceScaleFactor: mo ? 2 : 1});
  await ctx.route(u=> !/^https?:\/\/127\.0\.0\.1/.test(u.toString()) && !/^(data|blob):/.test(u.toString()), r=> r.abort());
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 160)));
  await pg.addInitScript(INIT + (opt('--fx', '') ? `localStorage.setItem('bramblewood_fx_level', '${opt('--fx', '')}');` : '') + OBS);
  const cdp = await ctx.newCDPSession(pg);
  if(prof.net){ await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', prof.net); } if(prof.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', {rate: prof.cpu});
  const out = {cold: null, steps: {}, errors: errs};
  // ---- cold load ----
  await pg.goto(url, {waitUntil: 'commit'});
  await pg.waitForFunction("!!document.querySelector('.home-menu-btn, .vl-hit')", null, {timeout: 180000, polling: 'raf'}).catch(()=>{}); // 2027-01-02 (TESTDEBT22): the village has no tiles: every run waited 180 s here and wrote that as Home interactive
  const home = await pg.evaluate("(()=>{ const t = performance.now(), lt = window.__lab.lt.slice(); return {tile: t, lt}; })()");
  await pg.waitForFunction("document.readyState === 'complete'", null, {timeout: 180000}); await pg.waitForTimeout(prof.cpu > 1 ? 6000 : 3500);
  const cold = await pg.evaluate(`(()=>{ const L = window.__lab, nav = performance.getEntriesByType('navigation')[0], paint = {}; performance.getEntriesByType('paint').forEach(p=> paint[p.name] = p.startTime);
    const tx = []; performance.getEntriesByType('resource').forEach(r=> tx.push(r.transferSize || 0)); return {lcp: L.lcp, fcp: paint['first-contentful-paint'] || null, lt: L.lt.slice(), ls: L.ls.slice(), dcl: nav && nav.domContentLoadedEventEnd, load: nav && nav.loadEventEnd, resources: tx.length, bytes: tx.reduce((a, b)=> a + b, 0) + (nav ? nav.transferSize : 0)}; })()`);
  // Home interactive = the Home tile is in the DOM and the main thread has gone quiet: end of the last long task that started before the first 500 ms gap with none after the tile showed
  const tile = home.tile; let tti = tile; cold.lt.sort((a, c)=> a[0] - c[0]).forEach(([s, d])=>{ if(s + d > tti && s < tti + 500) tti = s + d; });
  const tbt = cold.lt.filter(x=> x[0] < tti + 500).reduce((s, x)=> s + Math.max(0, x[1] - 50), 0);
  out.cold = {lcp: cold.lcp ? round(cold.lcp.t) : null, lcpEl: cold.lcp ? cold.lcp.el.slice(0, 50) + (cold.lcp.url ? ' ' + cold.lcp.url : '') : null, fcp: round(cold.fcp), homeTile: round(tile), homeInteractive: round(tti), tbt: round(tbt), longTasks: cold.lt.length, longMax: round(Math.max(0, ...cold.lt.map(x=> x[1]))), cls: round(cold.ls.filter(x=> !x[2]).reduce((s, x)=> s + x[1], 0), 4), clsAll: round(cold.ls.reduce((s, x)=> s + x[1], 0), 4), dcl: round(cold.dcl), load: round(cold.load), requests: cold.resources, kb: round(cold.bytes / 1024)};
  // ---- onboard (not measured): unlock the tabs, money, cards; clear the reward-pack reveals the unlocks queue ----
  await pg.waitForFunction("typeof switchTab === 'function' && typeof getCardDefs === 'function'", null, {timeout: 120000});
  await pg.evaluate(OWN); for(let k = 0; k < 10; k++){ await pg.evaluate(CLEAR_PACKS); await pg.waitForTimeout(300); }
  await pg.waitForTimeout(1500); await pg.evaluate(CLEAR_PACKS);
  await pg.evaluate("window.__lab.take()");
  // ---- the interactions, in order, one page ----
  const ONLY = opt('--steps', '') ? opt('--steps', '').split(',') : null, PROF = opt('--cpuprof', ''); // 2026-12-16 (PERF2): --steps a,b runs only those steps (the Home pre-step still applies); --cpuprof <step> prints that step's top self-time functions
  for(const st of STEPS){
    if(ONLY && !ONLY.includes(st.name)) continue;
    try{
      if(PROF === st.name || PROF === 'all' || (PROF === 'open-pack-first' && st.name === 'open-pack')){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 200}); await cdp.send('Profiler.start'); }
      if(st.pre === 'home') await goHome(pg, mo);
      await pg.evaluate("window.__lab.take()");
      let r;
      if(st.special === 'pack'){ r = await packStep(pg, mo, cdp, prof); }
      else { await st.run(pg, mo); await pg.waitForTimeout(st.settle || 1800); r = reduceTake(await pg.evaluate("window.__lab.take()")); }
      out.steps[st.name] = r;
      if(PROF === st.name || PROF === 'all') await printProf(cdp, st.name, prof); // 2026-12-16 (PERF3): --cpuprof all = every step in the sequence, so costs that leak between steps show
    }catch(e){ out.steps[st.name] = {error: String(e).slice(0, 900)}; errs.push(st.name + ": " + String(e).slice(0, 900)); if(['open-play', 'open-world', 'open-map', 'select-node'].includes(st.name) === false && st.name === 'start-fight') break; }
  }
  await ctx.close(); return out;
}
function summarise(runs){
  const S = {cold: {}, steps: {}};
  const colKeys = ['lcp', 'fcp', 'homeTile', 'homeInteractive', 'tbt', 'longTasks', 'longMax', 'cls', 'clsAll', 'dcl', 'load', 'requests', 'kb'];
  colKeys.forEach(k=>{ const a = runs.map(r=> r.cold && r.cold[k]); S.cold[k] = {median: round(med(a), k.startsWith('cls') ? 4 : 1), p75: round(p75(a), k.startsWith('cls') ? 4 : 1), runs: a}; });
  S.cold.lcpEl = runs[0].cold && runs[0].cold.lcpEl;
  const names = [...new Set(runs.flatMap(r=> Object.keys(r.steps)))];
  names.forEach(n=>{ const o = {}; const keys = [...new Set(runs.flatMap(r=> Object.keys(r.steps[n] || {})))].filter(k=> k !== 'error');
    keys.forEach(k=>{ const a = runs.map(r=> r.steps[n] && r.steps[n][k]); const d = /cls/i.test(k) ? 4 : 1; o[k] = {median: round(med(a), d), p75: round(p75(a), d), runs: a}; });
    o.failed = runs.filter(r=> r.steps[n] && r.steps[n].error).length; S.steps[n] = o; });
  S.errors = runs.flatMap(r=> r.errors).slice(0, 12);
  return S;
}
function verdicts(S){ // vs the targets; INP target applies to the tap's latency, handler to its handler time
  const v = []; const ck = (id, name, val, tgt, unit)=> v.push({id, name, value: val, target: tgt, unit, pass: val != null && val <= tgt});
  ck('B1', 'cold LCP p75', S.cold.lcp.p75, TARGETS.lcp, 'ms'); ck('B5', 'cold CLS p75', S.cold.cls.p75, TARGETS.cls, '');
  Object.keys(S.steps).forEach(n=>{ const o = S.steps[n]; if(o.inp) ck('B2', n + ' INP p75', o.inp.p75, TARGETS.inp, 'ms'); if(o.handler) ck('B2', n + ' handler p75', o.handler.p75, TARGETS.handler, 'ms');
    const c = o.clsTotal || o.cls; if(c) ck('B5', n + ' CLS p75', c.p75, TARGETS.cls, ''); });
  const pk = S.steps['open-pack']; if(pk && pk.firstFeedback){ ck('B3', 'pack tap -> first feedback p75', pk.firstFeedback.p75, TARGETS.firstFeedback, 'ms'); ck('B3', 'pack tap -> all cards p75', pk.allCards && pk.allCards.p75, TARGETS.allCards, 'ms'); }
  return v;
}
(async()=>{
  const page = path.resolve(opt('--page', path.join(ROOT, 'index.html'))), runs = +opt('--runs', 5), profs = opt('--profiles', 'phone,desktop').split(',');
  const s = await serve(page), url = `http://127.0.0.1:${s.address().port}/index.html`;
  const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const result = {generated: new Date().toISOString().slice(0, 10), page: path.basename(page), runs, targets: TARGETS, profiles: {}, note: 'ms unless noted; INP = the tap\'s Event Timing duration (input -> next paint); handler = processingEnd - processingStart; cls = layout shifts not caused by recent input (CWV), clsAll = every shift'};
  for(const pn of profs){ const prof = PROFILES[pn]; const all = [];
    for(let i = 0; i < runs; i++){ const t = Date.now(); all.push(await runOnce(b, url, prof)); console.log(`${pn} run ${i + 1}/${runs} ${Math.round((Date.now() - t) / 1000)} s`); }
    const S = summarise(all); S.verdicts = verdicts(S); S.profile = {viewport: prof.viewport, cpuSlowdown: prof.cpu, network: prof.net ? 'Fast 4G 9 Mbps / 1.5 Mbps / 60 ms' : 'none'}; result.profiles[pn] = S; }
  await b.close(); s.close();
  const out = path.resolve(opt('--out', path.join(ROOT, 'docs/perf/lab-' + new Date().toISOString().slice(0, 10) + '.json'))); fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, JSON.stringify(result, null, 1));
  // the summary table (also the workflow's job-log line)
  Object.keys(result.profiles).forEach(pn=>{ const S = result.profiles[pn]; console.log(`\n== ${pn} (${S.profile.viewport.width}px, ${S.profile.cpuSlowdown}x CPU, ${S.profile.network}) medians / p75 of ${runs} ==`);
    console.log(`cold: LCP ${S.cold.lcp.median}/${S.cold.lcp.p75} (${S.cold.lcpEl}) | FCP ${S.cold.fcp.median} | Home interactive ${S.cold.homeInteractive.median}/${S.cold.homeInteractive.p75} | TBT ${S.cold.tbt.median} | CLS ${S.cold.cls.median}/${S.cold.cls.p75} | ${S.cold.kb.median} KB, ${S.cold.requests.median} requests`);
    Object.keys(S.steps).forEach(n=>{ const o = S.steps[n], g = k=> o[k] && o[k].median != null ? o[k].median + '/' + o[k].p75 : '-'; console.log(`${n.padEnd(24)} INP ${g('inp').padEnd(11)} handler ${g('handler').padEnd(11)} long ${g('longTasks').padEnd(7)} longMax ${g('longMax').padEnd(11)} CLS ${g('clsTotal') !== '-' ? g('clsTotal') : g('cls')}${o.firstFeedback ? ` | feedback ${g('firstFeedback')} firstCard ${g('firstCardUp')} all ${g('allCards')}` : ''}${o.failed ? ' FAILED x' + o.failed : ''}`); });
    const miss = S.verdicts.filter(x=> !x.pass); console.log(`misses: ${miss.length}/${S.verdicts.length}${miss.length ? ' -> ' + miss.map(x=> `${x.name} ${x.value}${x.unit} > ${x.target}`).join('; ') : ''}`); });
  console.log('LAB_SUMMARY ' + JSON.stringify(Object.fromEntries(Object.entries(result.profiles).map(([pn, S])=> [pn, {lcp: S.cold.lcp.p75, cls: S.cold.cls.p75, homeInteractive: S.cold.homeInteractive.p75, misses: S.verdicts.filter(x=> !x.pass).length, checks: S.verdicts.length}]))));
})();
