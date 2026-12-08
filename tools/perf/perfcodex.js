#!/usr/bin/env node
// Package PERFCODEX (2026-12-08): tapping Codex -> a painted Codex. Per sample a fresh page (cold = first open after load; warm = Home, then Codex again).
// Reads: time to the first frame after switchTab('codex') (two rAFs), time until settled (+idle), long tasks, CDP task/script/layout/style, trace paint, tiles / images made. --profile adds top self-time functions (cold).
//   node tools/perf/perfcodex.js [--n 5] [--rates 1,4] [--vps 390x844,1366x768] [--profile] [--label x]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const ROOT = path.resolve(opt('--page', path.join(__dirname, '..', '..')));
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','[\"*\"]'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek']));";
const OWN = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const ids = Object.keys(getCardDefs()); ids.forEach(id=>{ try{ unlockCardForPlayer(id, 'admin'); }catch(e){} }); noteSighted(ids); 1";
const HELP = `window.__lt = []; new PerformanceObserver(l=> l.getEntries().forEach(e=> window.__lt.push(e.duration))).observe({entryTypes:['longtask']});
window.__open = async()=>{ __lt.length = 0; const t0 = performance.now(); switchTab('codex'); await new Promise(r=> requestAnimationFrame(()=> requestAnimationFrame(r))); const t1 = performance.now();
  await new Promise(r=> setTimeout(r, 1500)); const g = document.getElementById('view-codex');
  return {frame: Math.round(t1 - t0), long: Math.round(__lt.reduce((a, b)=> a + b, 0)), n50: __lt.length, tiles: g.querySelectorAll('.card-tile').length, imgs: g.querySelectorAll('img').length, nodes: g.getElementsByTagName('*').length}; };`;
const PH = opt('--phase', 'cold'), med = a=>{ const s = a.slice().sort((x, y)=> x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, n = +opt('--n', 5), prof = args.includes('--profile');
  const b = await pw().chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  for(const vp of opt('--vps', '390x844,1366x768').split(',')) for(const rate of opt('--rates', '1,4').split(',').map(Number)){
    const [vw, vh] = vp.split('x').map(Number), out = {cold: [], warm: []}; let top = null;
    for(let k = 0; k < n + (prof ? 1 : 0); k++){
      const ctx = await b.newContext({viewport: {width: vw, height: vh}}), pg = await ctx.newPage(); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof getCardDefs === 'function', null, {timeout: 120000}); await pg.waitForTimeout(2500);
      await pg.evaluate(OWN); await pg.waitForTimeout(800); if(!args.includes('--keep-packs')) await pg.evaluate('try{ packRevealQueue.length = 0; }catch(e){}'); /* 2026-12-09 (PERFCODEX2): OWN grants packs whose reveal opens over the Codex 1.5 s in (about 280 ms at 4x): not the Codex, so off unless --keep-packs */ if(opt('--pre', '')) await pg.evaluate(opt('--pre', '')); await pg.evaluate(HELP);
      const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {rate});
      const metrics = async()=>{ const m = {}; (await cdp.send('Performance.getMetrics')).metrics.forEach(x=> m[x.name] = x.value * 1000); return m; };
      const doProf = prof && k === n;
      for(const phase of ['cold', 'warm']){
        if(phase === 'warm'){ await pg.evaluate("switchTab('home')"); await pg.waitForTimeout(600 * rate); }
        if(doProf && phase === PH){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 300}); await cdp.send('Profiler.start'); }
        const tev = []; const onData = e=> tev.push(...e.value); cdp.on('Tracing.dataCollected', onData); const done = new Promise(r=> cdp.once('Tracing.tracingComplete', r));
        await cdp.send('Tracing.start', {traceConfig: {includedCategories: ['devtools.timeline']}}); const m0 = await metrics();
        const r = await pg.evaluate('__open()'); const m1 = await metrics(); await cdp.send('Tracing.end'); await done; cdp.off('Tracing.dataCollected', onData);
        const sum = names=> Math.round(tev.filter(e=> e.ph === 'X' && names.includes(e.name)).reduce((a, e)=> a + e.dur, 0) / 1000), d = key=> Math.round(m1[key] - m0[key]);
        if(doProf && phase === PH){ const {profile} = await cdp.send('Profiler.stop'), byId = new Map(profile.nodes.map(x=> [x.id, x])), self = new Map(); let tot = 0;
          profile.samples.forEach((id, i)=>{ const cf = byId.get(id).callFrame, key = `${cf.functionName || '(anon)'} ${(cf.url || '').split('/').pop()}:${cf.lineNumber + 1}`, dt = (profile.timeDeltas[i] || 0) / 1000; self.set(key, (self.get(key) || 0) + dt); if(cf.functionName !== '(idle)') tot += dt; });
          const par = new Map(); profile.nodes.forEach(x=> (x.children || []).forEach(c=> par.set(c, x.id))); const chain = id=>{ const o = []; let x = par.get(id); for(let i = 0; x && i < (+opt('--depth', 5)); i++){ const cf = byId.get(x).callFrame; o.push((cf.functionName || '(anon)') + ':' + (cf.lineNumber + 1) + ((cf.url || '').includes('app.') ? '' : '@' + (cf.url || '').split('/').pop().slice(0, 18))); x = par.get(x); } return o.join(' < '); };
          const cself = new Map(); profile.samples.forEach((id, i)=>{ const cf = byId.get(id).callFrame, key = `${cf.functionName || '(anon)'}:${cf.lineNumber + 1} <= ${chain(id)}`, dt = (profile.timeDeltas[i] || 0) / 1000; cself.set(key, (cself.get(key) || 0) + dt); });
          if(args.includes('--callers')) [...cself.entries()].sort((a, c)=> c[1] - a[1]).slice(0, 14).forEach(e=> console.log('   ', Math.round(e[1]), e[0]));
          if(args.includes('--incl')){ const inc = new Map(); profile.samples.forEach((id, i)=>{ const dt = (profile.timeDeltas[i] || 0) / 1000, seen = new Set(); for(let x = id; x; x = par.get(x)){ const cf = byId.get(x).callFrame, key = `${cf.functionName || '(anon)'}:${cf.lineNumber + 1}`; if(!seen.has(key)){ seen.add(key); inc.set(key, (inc.get(key) || 0) + dt); } } });
            [...inc.entries()].sort((a, c)=> c[1] - a[1]).slice(0, 45).forEach(e=> console.log('  INC', Math.round(e[1]), e[0])); }
          top = {tot: Math.round(tot), rows: [...self.entries()].filter(e=> !/\(idle\)|\(program\)/.test(e[0])).sort((a, c)=> c[1] - a[1]).slice(0, 16).map(e=> `${Math.round(e[1])} ms  ${e[0]}`)}; continue; }
        if(!doProf) out[phase].push(Object.assign({cpu: d('ThreadTime'), task: d('TaskDuration'), script: d('ScriptDuration'), layout: d('LayoutDuration'), style: d('RecalcStyleDuration'), paint: sum(['Paint', 'PrePaint', 'Layerize'])}, r));
      }
      await ctx.close();
    }
    for(const ph of ['cold', 'warm']){ const rows = out[ph]; if(!rows.length) continue; const c = k=> med(rows.map(x=> x[k]));
      console.log(`${opt('--label', '')} ${vw}px ${rate}x ${ph} n=${rows.length}: first frame ${c('frame')} ms, long tasks ${c('long')} ms (${c('n50')}), main-thread CPU ${c('cpu')} ms (task wall ${c('task')}) = script ${c('script')} + style ${c('style')} + layout ${c('layout')} (+ paint ${c('paint')}), tiles ${c('tiles')}, imgs ${c('imgs')}, nodes ${c('nodes')}`); }
    if(top){ console.log('  top self time cold (ms of ' + top.tot + '):'); top.rows.forEach(x=> console.log('    ' + x)); }
  }
  await b.close(); srv.close();
})();
