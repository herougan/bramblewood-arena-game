#!/usr/bin/env node
'use strict';
// 2026-12-15 (package PERFSCAN1): the automatic slowdown finder. Every main screen in headless Chromium at 390 px with 4x CPU slowdown (a phone)
// and at 1366 px with none, through the DevTools protocol (trace + CPU profile + metrics): per screen / action window the long tasks (> 50 ms),
// total blocking time, style recalc and layout counts and ms, frame p50 / p95, JS heap, DOM nodes; plus load (page weight, FCP, load, last long
// task = time to interactive proxy, boot CPU). Fights on Maps 1 / 10 / 20 with Effects Medium and High, idle and one played turn.
//   bash tools/pipeline/locked.sh node tools/perf/scan.js            everything, one shard after another, then the report (about 25 min: shard it, below)
//   node tools/perf/scan.js --shard load,screens-390,screens-1366,fights-390-med,fights-390-high,fights-1366-med,fights-1366-high   (one or more shards; each < 10 min)
//   node tools/perf/scan.js --report                                 merge the shards into docs/perf/scan-<date>.json + .md (ranked top 15)
//   options: --only <regex on screen / fight name>, --n <windows per measure, default 1; the median is kept>, --date YYYY-MM-DD
// Read CPU / counts, not wall time (the 2-core box is noisy); run alone. Build first (reads index.html). Fixes and where-in-code notes live in tools/perf/scan-fixes.json.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const L = require('../audit/lib');
const ROOT = L.ROOT, PARTS = path.join(ROOT, 'docs/perf/.scan-parts');
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const DATE = opt('--date', '2026-12-15'), N = +opt('--n', 1), ONLY = opt('--only', '') ? new RegExp(opt('--only', ''), 'i') : null;
const CFG = {390: {w: 390, h: 800, rate: 4, mobile: true}, 1366: {w: 1366, h: 800, rate: 1, mobile: false}};
const med = L.med, r1 = x=> Math.round(x * 10) / 10;
// the seeded-fight setup strings (a fight is the same fight every run) live in the PERF2 bench; read them from there
const src = fs.readFileSync(path.join(ROOT, 'tests/perf2-2026-11-11.js'), 'utf8');
const lit = n=>{ const j = src.indexOf('const ' + n + ' = ') + n.length + 9, q = src[j]; let k = j + 1; while(src[k] !== q || src[k - 1] === '\\') k++; return src.slice(j, k + 1); };
const SKIP = eval(lit('SKIP')), INSTR = eval(lit('INSTR')), OWN = eval(lit('OWN'));
const fxInit = fx=> `localStorage.setItem('bramblewood_fx_level','${fx}'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','["*"]');`;
// the page-side probe: frame gaps and long tasks, counted only while __sc.on
const PROBE = `window.__sc = {on:false, frames:[], lt:[]}; try{ new PerformanceObserver(l=>{ if(__sc.on) l.getEntries().forEach(e=> __sc.lt.push(e.duration)); }).observe({entryTypes:['longtask']}); }catch(e){}
  (()=>{ let prev = 0; const f = t=>{ if(__sc.on && prev) __sc.frames.push(t - prev); prev = t; requestAnimationFrame(f); }; requestAnimationFrame(f); })();`;
// 2026-12-15 (package LAG1): LAG1_COUNT=1 also counts getBoundingClientRect / getComputedStyle calls and the ms inside them in each window (rect_n, rect_ms, cs_n): a count does not move with the machine's load
const COUNT = process.env.LAG1_COUNT ? `(()=>{ window.__cnt = {rn:0, rms:0, cn:0}; const g = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function(){ const t = performance.now(); const r = g.call(this); __cnt.rn++; __cnt.rms += performance.now() - t; return r; };
  const gc = window.getComputedStyle; window.getComputedStyle = function(){ __cnt.cn++; return gc.apply(this, arguments); }; })();` : '';
const W = ms=> `await new Promise(r=> setTimeout(r, ${ms}));`;

// ---- one measured window: trace + CPU profile + metrics around an in-page async expression ----
async function windowed(cdp, pg, js, wantProfile){
  const evs = [], on = d=>{ for(const e of d.value) evs.push(e); }; cdp.on('Tracing.dataCollected', on);
  const m = async()=> Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=> [x.name, x.value]));
  await pg.evaluate("(()=>{ __sc.frames.length = 0; __sc.lt.length = 0; if(window.__cnt){ __cnt.rn = 0; __cnt.rms = 0; __cnt.cn = 0; } })()");
  if(wantProfile){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 1000}); await cdp.send('Profiler.start'); }
  await cdp.send('Tracing.start', {transferMode: 'ReportEvents', traceConfig: {includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'].concat(process.env.SCAN_DEEP ? ['disabled-by-default-devtools.timeline.stack'] : []).concat(process.env.SCAN_DEEP === '2' ? ['disabled-by-default-blink.debug', 'disabled-by-default-devtools.timeline.invalidationTracking'] : [])}});
  const m0 = await m(), t0 = Date.now();
  const info = await pg.evaluate(`(async()=>{ __sc.on = true; const r = await (async()=>{ ${js} })(); __sc.on = false; return r || {}; })()`);
  const wall = Date.now() - t0, m1 = await m();
  await new Promise(res=>{ cdp.once('Tracing.tracingComplete', res); cdp.send('Tracing.end'); }); cdp.off('Tracing.dataCollected', on);
  let prof = null; if(wantProfile){ prof = (await cdp.send('Profiler.stop')).profile; await cdp.send('Profiler.disable'); }
  const window_cnt = await pg.evaluate("window.__cnt ? {rect_n: __cnt.rn, rect_ms: Math.round(__cnt.rms), cs_n: __cnt.cn} : {}");
  const P = await pg.evaluate("({f: __sc.frames.slice(), lt: __sc.lt.slice(), nodes: document.getElementsByTagName('*').length})");
  const main = new Set(evs.filter(e=> e.name === 'thread_name' && e.args && e.args.name === 'CrRendererMain').map(e=> e.pid + ':' + e.tid));
  const M = evs.filter(e=> e.ph === 'X' && main.has(e.pid + ':' + e.tid)), sum = nm=> M.filter(e=> e.name === nm).reduce((s, e)=> s + (e.dur || 0), 0) / 1000, cnt = nm=> M.filter(e=> e.name === nm).length;
  const tasks = M.filter(e=> e.name === 'RunTask').map(e=> e.dur / 1000), fr = P.f.slice().sort((a, b)=> a - b);
  const out = Object.assign({wall_ms: wall, cpu_ms: Math.round(m1.TaskDuration * 1000 - m0.TaskDuration * 1000), script_ms: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000),
    tbt_ms: Math.round(tasks.reduce((s, t)=> s + Math.max(0, t - 50), 0)), long_tasks: tasks.filter(t=> t > 50).length, max_task_ms: Math.round(Math.max(0, ...tasks)),
    style_ms: r1(sum('UpdateLayoutTree')), style_n: cnt('UpdateLayoutTree'), layout_ms: r1(sum('Layout')), layout_n: cnt('Layout'), paint_ms: r1(sum('Paint')),
    frames: fr.length, frame_p50: r1(fr[Math.floor(fr.length * .5)] || 0), frame_p95: r1(fr[Math.floor(fr.length * .95)] || 0), frames_over_50: fr.filter(x=> x > 50).length,
    jank_ms: Math.round(fr.reduce((s, x)=> s + Math.max(0, x - 16.7), 0)), heap_mb: r1(m1.JSHeapUsedSize / 1e6), dom_nodes: P.nodes}, window_cnt, info);
  if(process.env.LAG1_COUNT || process.env.SCAN_DEEP){ const by = {}; M.forEach(e=>{ if(e.dur && e.name !== 'RunTask' && !/^(ThreadControllerImpl|RunMicrotasks|TimerFire|FunctionCall|EvaluateScript|FireAnimationFrame)/.test(e.name)) by[e.name] = (by[e.name] || 0) + e.dur / 1000; });
    out.ev_top = Object.entries(by).sort((a, b)=> b[1] - a[1]).slice(0, process.env.SCAN_DEEP ? 24 : 8).map(([k, v])=> k + ' ' + Math.round(v)).join(', '); }
  if(process.env.SCAN_DEEP){ // style passes by size, and the ten longest tasks with what is inside them
    const U = M.filter(e=> e.name === 'UpdateLayoutTree'), H = {}; U.forEach(e=>{ const n = e.args.elementCount || 0, k = n === 0 ? '0' : n < 5 ? '1-4' : n < 20 ? '5-19' : n < 100 ? '20-99' : '100+', h = H[k] = H[k] || {n: 0, ms: 0, elems: 0}; h.n++; h.ms = r1(h.ms + e.dur / 1000); h.elems += n; }); out.style_by_size = H;
    const t0us = Math.min(...M.map(e=> e.ts)); out.tasks_top = M.filter(e=> e.name === 'RunTask').sort((a, b)=> b.dur - a.dur).slice(0, 14).map(t=>{ const by = {}; M.forEach(e=>{ if(e !== t && e.ts >= t.ts && e.ts + (e.dur || 0) <= t.ts + t.dur && /^(UpdateLayoutTree|Layout|Paint|PrePaint|Commit|Layerize|FunctionCall|FireAnimationFrame|TimerFire|RunMicrotasks|MajorGC|MinorGC|ParseHTML|HitTest|Decode Image|EvaluateScript)$/.test(e.name)) by[e.name] = (by[e.name] || 0) + e.dur / 1000; });
      return Math.round(t.dur / 1000) + ' ms at ' + Math.round((t.ts - t0us) / 1000) + ': ' + Object.entries(by).sort((a, b)=> b[1] - a[1]).slice(0, 7).map(([k, v])=> k + ' ' + Math.round(v)).join(', '); }); }
  if(process.env.SCAN_DEEP === '2'){ // the style rules by matching cost, the biggest style passes, and what invalidated the most (slow itself: read shares, not totals)
    const rules = {}, inv = {}; evs.forEach(e=>{ if(e.name === 'SelectorStats') ((e.args.selector_stats || {}).selector_timings || []).forEach(t=>{ const k = t.selector, o = rules[k] = rules[k] || [0, 0, 0, 0]; o[0] += (t['elapsed (us)'] || 0) / 1000; o[1] += t.match_attempts || 0; o[2] += t.match_count || 0; o[3] += t.fast_reject_count || 0; });
      if(e.name === 'StyleRecalcInvalidationTracking' || e.name === 'ScheduleStyleInvalidationTracking' || e.name === 'StyleInvalidatorInvalidationTracking'){ const d = e.args.data || {}, k = e.name.slice(0, 13) + ' | ' + (d.nodeName || '').slice(0, 70) + ' | ' + (d.reason || d.changedClass || d.changedAttribute || d.changedPseudo || '') + ' ' + (d.extraData || '') + ' | ' + ((d.stackTrace || [])[0] ? (d.stackTrace[0].functionName + ':' + d.stackTrace[0].lineNumber) : ''); inv[k] = (inv[k] || 0) + 1; } });
    out.rules = Object.entries(rules).sort((a, b)=> b[1][0] - a[1][0]).slice(0, 60).map(([k, v])=> [k.slice(0, 160), r1(v[0]), v[1], v[2], v[3]]); out.rules_ms = r1(Object.values(rules).reduce((s, v)=> s + v[0], 0));
    out.style_big = M.filter(e=> e.name === 'UpdateLayoutTree').sort((a, b)=> b.dur - a.dur).slice(0, 25).map(e=> [r1(e.dur / 1000), (e.args.elementCount || (e.args.beginData || {}).elementCount || 0), (((e.args.beginData || {}).stackTrace || [])[0] || {}).functionName || '']);
    out.style_elems = M.filter(e=> e.name === 'UpdateLayoutTree').reduce((s, e)=> s + (e.args.elementCount || 0), 0);
    out.inval = Object.entries(inv).sort((a, b)=> b[1] - a[1]).slice(0, 70); }
  if(prof && process.env.SCAN_DEEP){ const byId = new Map(prof.nodes.map(x=> [x.id, x])), par = new Map(); prof.nodes.forEach(x=> (x.children || []).forEach(c=> par.set(c, x.id))); // the page functions inside each of the longest tasks (profile and trace share one clock)
    out.tasks_deep = M.filter(e=> e.name === 'RunTask').sort((a, b)=> b.dur - a.dur).slice(0, 5).map(t=>{ const inc = {}, self = {}; let at = prof.startTime; prof.samples.forEach((id, i)=>{ at += prof.timeDeltas[i] || 0; if(at < t.ts || at > t.ts + t.dur) return; const d = (prof.timeDeltas[i + 1] || 0) / 1000, seen = new Set(), sf = byId.get(id).callFrame; self[sf.functionName + (sf.url ? ':' + (sf.lineNumber + 1) : '')] = (self[sf.functionName + (sf.url ? ':' + (sf.lineNumber + 1) : '')] || 0) + d;
        for(let q = id; q; q = par.get(q)){ const f = byId.get(q).callFrame; if(f.url && f.functionName && /assets\/js/.test(f.url)) seen.add(f.functionName + ':' + (f.lineNumber + 1)); } seen.forEach(k=>{ inc[k] = (inc[k] || 0) + d; }); });
      // every forced style and layout pass of the task in order, with who asked (a read after a write)
      const forced = M.filter(e=> (e.name === 'Layout' || e.name === 'UpdateLayoutTree') && e.dur > 1500 && e.ts >= t.ts && e.ts < t.ts + t.dur).sort((a, b)=> a.ts - b.ts).map(e=>{ const st = ((e.args.beginData || {}).stackTrace || e.args.stackTrace || []).filter(f=> /assets\/js/.test(f.url || '')); return (e.name === 'Layout' ? 'L' : 'S') + Math.round(e.dur / 1000) + ' ' + st.slice(0, 3).map(f=> (f.functionName || '?') + ':' + f.lineNumber).join(' < '); });
      const top = (o, n)=> Object.entries(o).sort((a, b)=> b[1] - a[1]).slice(0, n).map(([k, v])=> k + ' ' + Math.round(v)).join(', '); return Math.round(t.dur / 1000) + ' ms || ' + top(inc, 40) + ' || self: ' + top(self, 16) + ' || forced: ' + forced.join(' | '); }); }
  if(prof) out.profile = summarize(prof);
  return out;
}
// the top functions of a CPU profile: self time and outermost page function (entry), page functions only
function summarize(profile){
  const byId = new Map(profile.nodes.map(n=> [n.id, n])), parent = new Map(), dt = profile.timeDeltas, self = {}, entry = {}; let total = 0;
  profile.nodes.forEach(n=> (n.children || []).forEach(c=> parent.set(c, n.id)));
  const fname = cf=> (cf.functionName || '(anonymous)');
  profile.samples.forEach((id, i)=>{ const cf = byId.get(id).callFrame, d = (dt[i] || 0) / 1000; if(cf.functionName === '(idle)' || cf.functionName === '(program)' && !cf.url) return; total += d;
    const sk = fname(cf) + (cf.url ? ' ' + path.basename(cf.url).replace(/\.[0-9a-f]{10}\./, '.') + ':' + (cf.lineNumber + 1) : ' [native]'); self[sk] = (self[sk] || 0) + d;
    let p = id, e = null, firstNamed = null; while(p){ const c = byId.get(p).callFrame; if(c.url && /assets\/js|index\.html/.test(c.url) && c.functionName){ if(!/^(Al|Qd|tick|_tick|requestAnimationFrame|\(anonymous\))$/.test(c.functionName)) e = c; } p = parent.get(p); }
    const ek = e ? e.functionName : '(native / GSAP / anonymous only)'; entry[ek] = (entry[ek] || 0) + d; });
  // who calls the costly native functions (layout reads, selector queries, canvas reads): the nearest page function above the sample
  const NAT = /^(getBoundingClientRect|getClientRects|querySelectorAll|querySelector|get clientWidth|get clientHeight|get offsetWidth|get offsetHeight|get scrollWidth|getImageData|focus|getComputedStyle|offsetHeight|createPeriodicWave|createStereoPanner|\(garbage collector\))$/, callers = {};
  profile.samples.forEach((id, i)=>{ const cf = byId.get(id).callFrame; if(cf.url || !NAT.test(cf.functionName)) return; let p = parent.get(id), f = '?'; while(p){ const c = byId.get(p).callFrame; if(c.url && c.functionName && /assets\/js/.test(c.url) && !/^(Al|Qd)$/.test(c.functionName)){ f = c.functionName + ':' + (c.lineNumber + 1); break; } p = parent.get(p); }
    const k = cf.functionName + ' <- ' + f; callers[k] = (callers[k] || 0) + (dt[i] || 0) / 1000; });
  const top = (o, k)=> Object.entries(o).sort((a, b)=> b[1] - a[1]).slice(0, k).map(([name, ms])=> ({name, ms: Math.round(ms)}));
  // 2026-12-31 (LAG4): SCAN_DEEP=1 also gives every page function's inclusive time (once per stack), and the page function that forced each native cost
  let deep; if(process.env.SCAN_DEEP){ const inc = {}, chains = new Map(); const chain = id=>{ let c = chains.get(id); if(c) return c; const s = new Set(); let p = id; while(p){ const f = byId.get(p).callFrame; if(f.url && f.functionName && /assets\/js/.test(f.url)) s.add(f.functionName + ' ' + path.basename(f.url).replace(/\.[0-9a-f]{10}\./, '.') + ':' + (f.lineNumber + 1)); p = parent.get(p); } c = [...s]; chains.set(id, c); return c; };
    profile.samples.forEach((id, i)=>{ if(byId.get(id).callFrame.functionName === '(idle)') return; for(const f of chain(id)) inc[f] = (inc[f] || 0) + (dt[i] || 0) / 1000; }); deep = top(inc, 60); }
  return {deep, sampled_ms: Math.round(total), self: top(self, +(process.env.SCAN_TOP || 8)), entry: top(entry, 6), callers: top(callers, 6)};
}

async function newPage(b, cfg, fx, init){
  const ctx = await b.newContext({viewport: {width: cfg.w, height: cfg.h}, isMobile: cfg.mobile, hasTouch: cfg.mobile}), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e=> errs.push(String(e).slice(0, 120)));
  await pg.addInitScript(SKIP + fxInit(fx) + INSTR + PROBE + COUNT + (init || ''));
  return {ctx, pg, errs};
}
async function boot(S, pg){ await pg.goto('http://127.0.0.1:' + S.port + '/index.html'); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(2500); await pg.evaluate(OWN); await pg.waitForTimeout(500); }
async function throttle(cdp, rate){ await cdp.send('Emulation.setCPUThrottlingRate', {rate}); }

// ---- the screens: [name, setup before the window (not measured), the action + a settle (measured), tab expected after] ----
const SCREENS = [
  ['home', `switchTab('play'); ${W(800)}`, `switchTab('home'); ${W(2500)}`, 'home'],
  ['conquest map', `switchTab('home'); ${W(800)}`, `playSubTab = 'conquest'; switchTab('play'); ${W(3000)}`, 'play'],
  ['deck editor', `switchTab('home'); ${W(800)}`, `deckOpenBuilderOnce = true; switchTab('deck'); ${W(3000)}`, 'deck'],
  ['codex cards', `switchTab('home'); codexSubTab = 'browse'; ${W(800)}`, `codexSubTab = 'browse'; switchTab('codex'); ${W(3000)}`, 'codex'],
  ['codex skills', `switchTab('home'); ${W(800)}`, `codexSubTab = 'skills'; switchTab('codex'); ${W(3000)}`, 'codex'],
  ['shop', `switchTab('home'); ${W(800)}`, `switchTab('shop'); ${W(3000)}`, 'shop'],
  ['shop: pack opening', `switchTab('shop'); ${W(2500)}`, `const pack = shopPacksAll().find(p=> packOnSale(p)) || shopPacksAll()[0]; const defs = Object.keys(getCardDefs()).slice(0, 5);
     openPackAnimation(pack, [{results: defs.map(id=> ({id, defId: id, isNew: true, count: 1, rarity: (getCardDefs()[id]||{}).rarity})), leveledId: null}], {}); ${W(5000)}`, 'shop'],
  ['forge', `switchTab('home'); ${W(800)}`, `forgeMode = 'facility'; codexSubTab = 'forge'; switchTab('codex'); ${W(3000)}`, 'codex'],
  ['nest', `switchTab('home'); ${W(800)}`, `switchTab('nest'); ${W(3000)}`, 'nest'],
  ['profile', `switchTab('home'); ${W(800)}`, `switchTab('profile'); ${W(3000)}`, 'profile'],
];
const FIGHTMAPS = [1, 10, 20];
const GROUP = n=> /^fight|pack opening|conquest map|^home/.test(n) ? 'LAG1' : 'CODEXLAG1';

async function runScreens(S, b, c){
  const cfg = CFG[c], rows = [];
  const {ctx, pg, errs} = await newPage(b, cfg, 'high'); await boot(S, pg);
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable'); await throttle(cdp, cfg.rate);
  for(const [name, setup, act, tab] of SCREENS){
    if(ONLY && !ONLY.test(name)) continue;
    const runs = [];
    for(let i = 0; i < N + 1; i++){ // the first pass warms the screen's lazy parts (a cold open is the first run; keep it as "first_open")
      try{ await pg.evaluate(`(async()=>{ ${setup} })()`); await pg.waitForTimeout(600 * cfg.rate);
        const w = await windowed(cdp, pg, act + ` return {tab: document.body.dataset.tab};`, i === 0 || !!process.env.SCAN_PROFILE_ALL); // 2026-12-15 (LAG2): SCAN_PROFILE_ALL=1 profiles the warm windows too and keeps the median window's profile
        w.landed = w.tab === tab; runs.push(w); }catch(e){ runs.push({error: String(e).slice(0, 140)}); }
    }
    const good = runs.filter(r=> !r.error), first = good[0], rest = good.slice(1);
    const pick = (rest.length ? rest : good).slice().sort((a, b2)=> a.tbt_ms - b2.tbt_ms)[Math.floor(((rest.length ? rest : good).length - 1) / 2)];
    rows.push(good.length ? Object.assign({name, group: GROUP(name), cfg: c, first_open_tbt_ms: first.tbt_ms, first_open_cpu_ms: first.cpu_ms, profile: first.profile}, pick, {profile: process.env.SCAN_PROFILE_ALL && pick.profile ? pick.profile : first.profile})
      : {name, group: GROUP(name), cfg: c, error: runs[0] && runs[0].error});
    console.log(' ', c, name, rows[rows.length - 1].error || `cpu ${rows[rows.length - 1].cpu_ms} tbt ${rows[rows.length - 1].tbt_ms} long ${rows[rows.length - 1].long_tasks} p95 ${rows[rows.length - 1].frame_p95} first-open tbt ${first.tbt_ms}`);
  }
  if(errs.length) rows.push({name: 'page errors', group: 'info', cfg: c, errors: errs.slice(0, 5)});
  await ctx.close(); return rows;
}
async function runFights(S, b, c, fx){
  const cfg = CFG[c], rows = [];
  for(const mapNo of FIGHTMAPS){
    const name = `fight map ${mapNo} (${fx})`; if(ONLY && !ONLY.test(name)) continue;
    const {ctx, pg, errs} = await newPage(b, cfg, fx); await boot(S, pg);
    const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable');
    try{
      const started = await pg.evaluate(`(async()=>{ adminModeEnabled = true; forcedNextSeed = 777; const m = CONQUEST_MAPS.find(m=> mapNumberOf(m.id) === ${mapNo} && !m.sub); if(!m) return 'no map';
        conquestSelectedMap = m.id; playSubTab = 'conquest'; switchTab('play'); const key = nthFightKey(m.id, 3) || nthFightKey(m.id, 1); startConquestMatch(m.id, key, {skipEnergyCost:true, noOpener:true, noAmbush:true}); ${W(3200)}
        try{ skipTriggerLesson(); }catch(e){} const h = document.getElementById('toastHost'); if(h) h.remove(); window.showToast = ()=>{}; const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); ${W(800)} return matchState ? m.id + ' ' + key : 'no match'; })()`);
      await throttle(cdp, cfg.rate); await pg.waitForTimeout(1500 * cfg.rate);
      if(process.env.SCAN_SHOT){ fs.mkdirSync(process.env.SCAN_SHOT, {recursive: true}); await pg.screenshot({path: path.join(process.env.SCAN_SHOT, `fight-map${mapNo}-${c}.png`)}); } // 2026-12-16 (package LAG3): SCAN_SHOT=dir keeps a picture of the seeded fight (before / after a change)
      if(!/ /.test(started)){ rows.push({name, group: 'LAG1', cfg: c, error: 'fight did not start: ' + started}); await ctx.close(); continue; }
      const idle = [], turn = [], awake = []; // 2026-12-15 (LAG1): LAG1_COUNT adds an 'awake' window: the snap guard woken on a resting board, 2.6 s

      for(let i = 0; i < N; i++){
        if(!process.env.LAG1_AWAKE_ONLY) idle.push(await windowed(cdp, pg, W(5000) + ' return {};', i === 0));
        if(process.env.LAG1_COUNT) awake.push(await windowed(cdp, pg, `snapGuardWake(); ${W(2600)} return {};`, false));
        if(!process.env.LAG1_AWAKE_ONLY) turn.push(await windowed(cdp, pg, `const m = matchState, pl = m.players[1], W = ms=> new Promise(r=> setTimeout(r, ms)); const c0 = pl.hand.find(h=> m.engine.canPlay(pl, h.defId, h.uid));
          if(c0){ await playCardByUid(c0.uid, 'left'); } await W(1200); const r0 = m.round, T0 = performance.now(); afterPlayerAction(1);
          while(m.round === r0 && !m.over && performance.now() - T0 < ${cfg.rate * 40000}) await W(50); for(let k = 0; k < 60 && m.resolving; k++) await W(50); return {played: !!c0, over: !!m.over};`, i === 0));
      }
      const pk = a=> a.slice().sort((x, y)=> x.tbt_ms - y.tbt_ms)[Math.floor((a.length - 1) / 2)];
      for(const [lab, a] of [['idle', idle], ['one turn', turn]].concat(awake.length ? [['awake', awake]] : []).filter(x=> x[1].length)){ const p = pk(a); rows.push(Object.assign({name: `${name} ${lab}`, group: 'LAG1', cfg: c, map: mapNo, fx, started}, p));
        console.log(' ', c, rows[rows.length - 1].name, `cpu ${p.cpu_ms} tbt ${p.tbt_ms} long ${p.long_tasks} p95 ${p.frame_p95} jank ${p.jank_ms}`); }
    }catch(e){ rows.push({name, group: 'LAG1', cfg: c, error: String(e).slice(0, 160)}); }
    if(errs.length) rows.push({name: name + ' page errors', group: 'info', cfg: c, errors: errs.slice(0, 5)});
    await ctx.close();
  }
  return rows;
}
// load: page weight and time to interactive, cold cache, as the page loads for a returning player (intro skipped)
async function runLoad(S, b){
  const rows = [];
  for(const c of [390, 1366]){
    const cfg = CFG[c], reps = [];
    for(let i = 0; i < Math.max(N, 3); i++){
      const ctx = await b.newContext({viewport: {width: cfg.w, height: cfg.h}, isMobile: cfg.mobile, hasTouch: cfg.mobile}), pg = await ctx.newPage();
      await pg.addInitScript(SKIP + fxInit('high') + INSTR + PROBE + COUNT); const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable'); await cdp.send('Network.enable');
      const res = {}; cdp.on('Network.responseReceived', e=> { res[e.requestId] = {u: e.response.url, t: e.type}; }); const enc = {}; cdp.on('Network.loadingFinished', e=> { enc[e.requestId] = e.encodedDataLength; });
      await cdp.send('Network.setCacheDisabled', {cacheDisabled: true}); await throttle(cdp, cfg.rate);
      const evs = [], on = d=>{ for(const e of d.value) evs.push(e); }; cdp.on('Tracing.dataCollected', on);
      await cdp.send('Tracing.start', {transferMode: 'ReportEvents', traceConfig: {includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline']}});
      await pg.evaluate("__sc.on = true").catch(()=>{});
      const t0 = Date.now(); await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'commit'}); await pg.evaluate("__sc.on = true");
      await pg.waitForFunction("typeof startConquestMatch === 'function' && document.readyState === 'complete'", null, {timeout: 240000}); const ready = Date.now() - t0; await pg.waitForTimeout(3000);
      const nav = await pg.evaluate(()=>{ const n = performance.getEntriesByType('navigation')[0], f = performance.getEntriesByName('first-contentful-paint')[0]; return {fcp: f ? f.startTime : 0, dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd, lt: window.__sc.lt.length, nodes: document.getElementsByTagName('*').length}; });
      const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=> [x.name, x.value]));
      await new Promise(res2=>{ cdp.once('Tracing.tracingComplete', res2); cdp.send('Tracing.end'); });
      const main = new Set(evs.filter(e=> e.name === 'thread_name' && e.args && e.args.name === 'CrRendererMain').map(e=> e.pid + ':' + e.tid)), t = evs.filter(e=> e.ph === 'X' && e.name === 'RunTask' && main.has(e.pid + ':' + e.tid));
      const navStart = Math.min(...t.map(e=> e.ts)), long = t.filter(e=> e.dur > 50000).map(e=> ({end: (e.ts + e.dur - navStart) / 1000, dur: e.dur / 1000})).filter(x=> x.end < 30000);
      const tti = long.length ? Math.max(...long.map(x=> x.end)) : nav.fcp;
      let total = 0; const byType = {}; for(const id of Object.keys(enc)){ total += enc[id]; const ty = (res[id] || {}).t || 'other'; byType[ty] = (byType[ty] || 0) + enc[id]; }
      const files = Object.keys(enc).map(id=> ({u: ((res[id] || {}).u || '').replace(/^https?:\/\/[^/]+/, ''), kb: Math.round(enc[id] / 102.4) / 10})).sort((a, b2)=> b2.kb - a.kb);
      reps.push({ready_ms: ready, fcp_ms: Math.round(nav.fcp), load_ms: Math.round(nav.load), tti_proxy_ms: Math.round(tti), tbt_ms: Math.round(long.reduce((s, x)=> s + x.dur - 50, 0)), long_tasks: long.length, max_task_ms: Math.round(Math.max(0, ...long.map(x=> x.dur))),
        cpu_ms: Math.round(m.TaskDuration * 1000), script_ms: Math.round(m.ScriptDuration * 1000), style_ms: Math.round(m.RecalcStyleDuration * 1000), style_n: Math.round(m.RecalcStyleCount), layout_ms: Math.round(m.LayoutDuration * 1000), layout_n: Math.round(m.LayoutCount),
        heap_mb: r1(m.JSHeapUsedSize / 1e6), dom_nodes: nav.nodes, transfer_kb: Math.round(total / 102.4) / 10, requests: Object.keys(enc).length, by_type_kb: Object.fromEntries(Object.entries(byType).map(([k, v])=> [k, Math.round(v / 102.4) / 10])), top_files: files.slice(0, 10)});
      await ctx.close();
    }
    const p = reps.slice().sort((a, b2)=> a.tti_proxy_ms - b2.tti_proxy_ms)[Math.floor((reps.length - 1) / 2)];
    rows.push(Object.assign({name: 'load (cold cache)', group: 'LOADCUT1', cfg: c, runs: reps.length}, p));
    console.log(' ', c, 'load', `ready ${p.ready_ms} fcp ${p.fcp_ms} tti~ ${p.tti_proxy_ms} tbt ${p.tbt_ms} cpu ${p.cpu_ms} ${p.transfer_kb} kB`);
  }
  return rows;
}

async function shard(name){
  const S = await L.serve(), b = await L.launch(), t0 = Date.now(); let rows = [];
  try{
    if(name === 'load') rows = await runLoad(S, b);
    else if(/^screens-(390|1366)$/.test(name)) rows = await runScreens(S, b, +name.split('-')[1]);
    else if(/^fights-(390|1366)-(medium|med|high)$/.test(name)){ const [, c, fx] = name.split('-'); rows = await runFights(S, b, +c, fx === 'med' ? 'medium' : fx); }
    else throw new Error('unknown shard ' + name);
  } finally { await b.close(); S.srv.close(); }
  fs.mkdirSync(PARTS, {recursive: true}); fs.writeFileSync(path.join(PARTS, name + '.json'), JSON.stringify({shard: name, date: DATE, seconds: Math.round((Date.now() - t0) / 1000), load_avg_end: require('os').loadavg().map(x=> Math.round(x * 10) / 10), rows}, null, 1));
  console.log('shard', name, 'done in', Math.round((Date.now() - t0) / 1000), 's');
}
const ALL = ['load', 'screens-390', 'screens-1366', 'fights-390-med', 'fights-390-high', 'fights-1366-med', 'fights-1366-high'];
(async()=>{
  if(args.includes('--report')){ require('./scan_report.js')(DATE); return; }
  const want = opt('--shard', ALL.join(',')).split(',');
  for(const s of want) await shard(s);
  if(!args.includes('--shard')) require('./scan_report.js')(DATE);
})().catch(e=>{ console.error(e); process.exit(1); });
