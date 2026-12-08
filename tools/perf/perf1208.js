#!/usr/bin/env node
// Package PERF1208 (2026-12-08): the IDLE fight page. A fight is started, left alone 3 s to settle, then a 6 s window is read: long tasks, p95 frame, CDP Performance metrics
// (task / script / layout / style) and a trace's paint + composite time; --profile adds the top functions from a CPU profile. Medians of --n windows per setup.
//   node tools/perf/perf1208.js [--page <repo root, default this repo>] [--n 5] [--rates 1,4] [--vps 390x844,1366x768] [--maps m1:0-2,m3:19-3] [--profile] [--label x]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const ROOT = path.resolve(opt('--page', path.join(__dirname, '..', '..')));
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
const med = a=>{ const s = a.slice().sort((x, y)=> x - y); return s.length ? s[Math.floor(s.length/2)] : 0; };
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, n = +opt('--n', 5), prof = args.includes('--profile');
  const b = await pw().chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  for(const vp of opt('--vps', '390x844,1366x768').split(',')) for(const mp of opt('--maps', 'm1:0-2,m3:19-3').split(',')) for(const rate of opt('--rates', '1,4').split(',').map(Number)){
    const [vw, vh] = vp.split('x').map(Number), [map, node] = mp.split(':');
    const ctx = await b.newContext({viewport: {width: vw, height: vh}}), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 120))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function', null, {timeout: 120000}); await pg.waitForTimeout(1500); await pg.evaluate(OWNJS);
    await pg.evaluate(`(async()=>{ adminModeEnabled = true; forcedNextSeed = 777; switchTab('play'); startConquestMatch('${map}', '${node}', {skipEnergyCost:true, noOpener:true}); await new Promise(r=> setTimeout(r, 2800)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 1500)); })()`);
    if(opt('--css', '')) await pg.addStyleTag({content: opt('--css', '')}); // an A/B probe: extra CSS after the board settles
    const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {rate}); await pg.waitForTimeout(rate * 1500);
    const metrics = async()=>{ const m = {}; (await cdp.send('Performance.getMetrics')).metrics.forEach(x=> m[x.name] = x.value*1000); return m; };
    const info = await pg.evaluate(()=> ({nodes: document.getElementsByTagName('*').length, board: document.querySelectorAll('.board-card').length, matchLive: !!window.matchState && typeof matchState === 'object'}));
    const rows = []; let top = null;
    for(let k = 0; k < n + (prof ? 1 : 0); k++){
      const doProf = prof && k === n; if(doProf){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 500}); await cdp.send('Profiler.start'); }
      const tev = []; const onData = e=> tev.push(...e.value); cdp.on('Tracing.dataCollected', onData); const done = new Promise(r=> cdp.once('Tracing.tracingComplete', r));
      await cdp.send('Tracing.start', {traceConfig: {includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline']}}); const m0 = await metrics();
      const r = await pg.evaluate(async()=>{ const frames = [], lt = []; const po = new PerformanceObserver(l=> l.getEntries().forEach(e=> lt.push(e.duration))); po.observe({entryTypes: ['longtask']});
        let prev = 0, stop = false; const f = t=>{ if(prev) frames.push(t - prev); prev = t; if(!stop) requestAnimationFrame(f); }; requestAnimationFrame(f);
        await new Promise(r=> setTimeout(r, 6000)); stop = true; await new Promise(r=> setTimeout(r, 100)); po.disconnect(); const s = frames.slice().sort((a, c)=> a - c);
        return {frames: frames.length, p95: Math.round(s[Math.floor(s.length*.95)] || 0), long: Math.round(lt.reduce((a, c)=> a + c, 0)), n50: lt.length}; });
      const m1 = await metrics(); await cdp.send('Tracing.end'); await done; cdp.off('Tracing.dataCollected', onData);
      const sum = names=> Math.round(tev.filter(e=> e.ph === 'X' && names.includes(e.name)).reduce((a, e)=> a + e.dur, 0) / 1000), d = key=> Math.round(m1[key] - m0[key]);
      if(doProf){ const {profile} = await cdp.send('Profiler.stop'), byId = new Map(profile.nodes.map(x=> [x.id, x])), self = new Map(); let tot = 0;
        profile.samples.forEach((id, i)=>{ const nd = byId.get(id), cf = nd.callFrame, key = `${cf.functionName || '(anon)'} ${(cf.url || '').split('/').pop()}:${cf.lineNumber + 1}`, dt = (profile.timeDeltas[i] || 0) / 1000; self.set(key, (self.get(key) || 0) + dt); if(cf.functionName !== '(idle)') tot += dt; });
        top = {tot: Math.round(tot), rows: [...self.entries()].filter(e=> !/\(idle\)/.test(e[0])).sort((a, c)=> c[1] - a[1]).slice(0, 18).map(e=> `${Math.round(e[1])} ms  ${e[0]}`)}; continue; }
      rows.push(Object.assign({task: d('TaskDuration'), script: d('ScriptDuration'), layout: d('LayoutDuration'), style: d('RecalcStyleDuration'), paint: sum(['Paint', 'PrePaint', 'Layerize']), comp: sum(['Commit', 'CompositeLayers', 'UpdateLayer', 'RasterTask'])}, r));
    }
    const c = k=> med(rows.map(x=> x[k]));
    console.log(`${opt('--label', '')} ${vw}px ${map}:${node} ${rate}x n=${n}: long tasks ${c('long')} ms (${c('n50')}), p95 frame ${c('p95')} ms, frames ${c('frames')}, task ${c('task')} ms = script ${c('script')} + style ${c('style')} + layout ${c('layout')} (+ paint ${c('paint')}, raster/commit ${c('comp')} by trace), nodes ${info.nodes}, board cards ${info.board}${errs.length ? ' ERR ' + errs[0] : ''}`);
    if(top){ console.log('  top self time (ms of ' + top.tot + ' sampled, one 6 s window):'); top.rows.forEach(x=> console.log('    ' + x)); }
    await ctx.close(); }
  await b.close(); srv.close();
})();
