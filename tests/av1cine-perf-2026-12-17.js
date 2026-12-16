#!/usr/bin/env node
// 2026-12-17 (package AV1-CINE): what a cinematic sequence costs on a busy fight board at 390, before (the same board, no sequence) and after
// (a full sequence playing). A measure for the report, not in run-all.sh (the 2-core box is too noisy for a gate): the perf agent's method,
// headless Chromium, one page a CPU rate, modes alternated, medians over --runs. Per 6.5 s window: long tasks (> 50 ms), frame gaps
// (p95, max, count over 33 ms) from rAF, main-thread CPU (thread time from a Chrome trace).
//   node tests/av1cine-perf-2026-12-17.js [--runs 3] [--rates 1,4] [--modes none,meteor,eruption,swarm,stampede] [--level high|med|low] [--notrace]
//   (--notrace: frames and long tasks without the trace's own overhead; mainCPU then reads 0)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "window.__fr = []; window.__lt = []; (()=>{ let l = performance.now(); const f = t=>{ window.__fr.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); try{ new PerformanceObserver(o=> o.getEntries().forEach(e=> window.__lt.push(e.duration))).observe({entryTypes: ['longtask']}); }catch(e){} })();";
const med = a=>{ const s = a.slice().sort((x, y)=> x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const pct = (a, p)=>{ const s = a.slice().sort((x, y)=> x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
(async()=>{
  const runs = +opt('--runs', 3), rates = opt('--rates', '1,4').split(',').map(Number), modes = opt('--modes', 'none,meteor,eruption,swarm,stampede').split(',');
  const http = require('http'); const srv = await new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    const f = path.join(ROOT, p); if(!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
  const b = await pw().chromium.launch({executablePath: EXE, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']});
  const out = {};
  for(const rate of rates){
    const ctx = await b.newContext({viewport: {width: 390, height: 844}}), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
    await pg.waitForFunction("typeof startConquestMatch === 'function' && typeof BramblewoodCinematic === 'object'", null, {timeout: 120000}); await pg.waitForTimeout(1500);
    await pg.evaluate(async()=>{ adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
      saveEnergyState({current: 60, lastRegenAt: Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.playDialogue = async ()=>({});
      forcedNextSeed = 777; switchTab('play'); startConquestMatch('mw', '5-3', {skipEnergyCost: true, noOpener: true}); await new Promise(r=> setTimeout(r, 2600)); try{ skipTriggerLesson(); }catch(e){}
      const h = document.getElementById('toastHost'); if(h) h.remove(); window.showToast = ()=>{};
      // a busy board: three units a side (their idles run), the camera at rest
      const m = matchState, so = m.sideOf || (id=> id === 1 ? 'A' : 'B'); ['left', 'right', 'left'].forEach(l=> [1, 2].forEach(p=> m.engine.debugSpawnCard(m.players, so, p, p === 1 ? 'ant-scout' : 'honey-bee', l, m.stats, [])));
      renderMatchUI(); await new Promise(r=> setTimeout(r, 2500)); });
    const cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', {rate});
    for(let r = 0; r < runs; r++) for(const mode of modes){
      const evs = [], on = d=>{ for(const e of d.value) evs.push(e); }; cdp.on('Tracing.dataCollected', on);
      await pg.evaluate("window.__fr.length = 0; window.__lt.length = 0;");
      if(!args.includes('--notrace')) await cdp.send('Tracing.start', {transferMode: 'ReportEvents', traceConfig: {includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'], recordMode: 'recordContinuously'}});
      const info = await pg.evaluate(async([mode, level])=>{ const W = ms=> new Promise(r=> setTimeout(r, ms)), h = document.getElementById('battlefieldEl'); let p = null;
        if(mode !== 'none') p = BramblewoodCinematic[mode](h, {level, reduced: false});
        await W(6500); if(p) p.stop(); return {left: document.querySelectorAll('.cn-root,.cn-cv').length}; }, [mode, opt('--level', 'high')]);
      if(!args.includes('--notrace')) await new Promise(async res=>{ cdp.once('Tracing.tracingComplete', res); await cdp.send('Tracing.end'); }); cdp.off('Tracing.dataCollected', on);
      const fr = await pg.evaluate("window.__fr.slice()"), lt = await pg.evaluate("window.__lt.slice()");
      const main = new Set(evs.filter(e=> e.name === 'thread_name' && e.args && e.args.name === 'CrRendererMain').map(e=> e.pid + ':' + e.tid));
      const mainMs = evs.filter(e=> e.ph === 'X' && e.name === 'RunTask' && main.has(e.pid + ':' + e.tid)).reduce((t, e)=> t + (e.tdur || 0), 0) / 1000;
      const k = rate + 'x ' + mode; (out[k] = out[k] || []).push({mainMs, lt: lt.filter(x=> x > 50).length, ltMax: Math.max(0, ...lt), p95: pct(fr, .95), max: Math.max(0, ...fr), over33: fr.filter(x=> x > 33.5).length, frames: fr.length, left: info.left});
      await pg.waitForTimeout(400);
    }
    if(errs.length) console.log('  page errors at ' + rate + 'x: ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log('rate mode       mainCPU  long>50 ltMax  p95ms  maxGap  >33ms frames left   (6.5 s window, medians of ' + runs + ')');
  Object.keys(out).forEach(k=>{ const R = out[k], m = f=> med(R.map(f));
    console.log(k.padEnd(16), m(x=> x.mainMs).toFixed(0).padStart(6), String(m(x=> x.lt)).padStart(8), m(x=> x.ltMax).toFixed(0).padStart(6), m(x=> x.p95).toFixed(1).padStart(6), m(x=> x.max).toFixed(0).padStart(7), String(m(x=> x.over33)).padStart(6), String(m(x=> x.frames)).padStart(6), String(Math.max(...R.map(x=> x.left))).padStart(4)); });
  if(opt('--json', '')) fs.writeFileSync(opt('--json'), JSON.stringify(out, null, 1));
})();
