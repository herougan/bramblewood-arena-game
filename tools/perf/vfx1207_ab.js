#!/usr/bin/env node
// Package VFX1207 (2026-12-07): the cost of the new accents and hit looks in ONE live fight page, switched on and off in turn (so machine state is the same for both):
// 4.5 s of "busy fight" (a round start's three field / map looks every 1.5 s, a volley of six hits with a crit and a landing every second: busier than a real round), `off` = vfx7Draws() false (the same calls, nothing drawn).
// Reads CDP Performance metrics (task / script / layout / style time, ms) and the page's long tasks and frames; medians over --n pairs; --rates 1,4 (CPU slowdown).
//   node tools/perf/vfx1207_ab.js [--n 5] [--rates 1,4] [--vp 390x844]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..', '..');
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
const med = a=>{ const s = a.slice().sort((x, y)=> x - y); return s.length ? s[Math.floor(s.length/2)] : 0; };
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, [vw, vh] = opt('--vp', '390x844').split('x').map(Number), n = +opt('--n', 5);
  const b = await pw().chromium.launch({executablePath: EXE});
  for(const rate of opt('--rates', '1,4').split(',').map(Number)){
    const ctx = await b.newContext({viewport: {width: vw, height: vh}}), pg = await ctx.newPage(); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof vfx7Burst === 'function', null, {timeout: 120000}); await pg.evaluate(OWNJS);
    await pg.evaluate(`(async()=>{ adminModeEnabled = true; forcedNextSeed = 777; switchTab('play'); startConquestMatch('mw', '5-3'); await new Promise(r=> setTimeout(r, 2600)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 800)); window.__draw = vfx7Draws; })()`);
    const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {rate});
    const metrics = async()=>{ const m = {}; (await cdp.send('Performance.getMetrics')).metrics.forEach(x=> m[x.name] = x.value*1000); return m; };
    const run = async on=>{ await pg.evaluate(on=>{ window.vfx7Draws = on ? window.__draw : (()=> false); }, on); await pg.waitForTimeout(800); const m0 = await metrics();
      const r = await pg.evaluate(async()=>{ const frames = [], lt = []; const po = (()=>{ try{ const o = new PerformanceObserver(l=> l.getEntries().forEach(e=> lt.push(e.duration))); o.observe({entryTypes:['longtask']}); return o; }catch(e){ return null; } })();
        let prev = 0, stop = false, live = 0; const f = t=>{ if(prev) frames.push(t - prev); prev = t; live = Math.max(live, document.querySelectorAll('.vfx7-s, .fx1206').length); if(!stop) requestAnimationFrame(f); }; requestAnimationFrame(f);
        const bf = document.getElementById('battlefieldEl').getBoundingClientRect(), units = [...document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]')], keys = Object.keys(VFX7_LOOKS), T0 = performance.now(); let i = 0;
        while(performance.now() - T0 < 4500){ if(i % 6 === 0 && vfx7Draws()) keys.slice((i/6*3) % 45, (i/6*3) % 45 + 3).forEach(k=> vfx7Burst(k, bf, {level:'high', salt:i})); // a round start's three looks every 1.5 s
          if(i % 4 === 0){ units.slice(0, 6).forEach((u, j)=> vfx7Hit(u, 5 + 3*j, {type:'fire', crit: j === 2})); vfx7Land(units[0], 20); } // a volley of six hits and a landing every second
          i++; await new Promise(r=> setTimeout(r, 250)); }
        stop = true; await new Promise(r=> setTimeout(r, 1500)); if(po) po.disconnect(); const s = frames.slice().sort((a, c)=> a - c);
        return {frames: frames.length, p95: Math.round(s[Math.floor(s.length*.95)] || 0), long: Math.round(lt.reduce((a, c)=> a + c, 0)), n50: lt.length, live}; });
      const m1 = await metrics(), d = k=> Math.round(m1[k] - m0[k]); return Object.assign({task: d('TaskDuration'), script: d('ScriptDuration'), layout: d('LayoutDuration'), style: d('RecalcStyleDuration')}, r); };
    const R = {on: [], off: []}; for(let k = 0; k < n; k++){ R.off.push(await run(false)); R.on.push(await run(true)); }
    const line = (nm, a)=> `  ${vw}px ${rate}x ${nm.padEnd(3)} n=${a.length}: task ${med(a.map(x=> x.task))} ms, script ${med(a.map(x=> x.script))}, layout ${med(a.map(x=> x.layout))}, style ${med(a.map(x=> x.style))}, long tasks ${med(a.map(x=> x.long))} ms (${med(a.map(x=> x.n50))}), frames ${med(a.map(x=> x.frames))}, p95 ${med(a.map(x=> x.p95))} ms, most live nodes ${Math.max(...a.map(x=> x.live))}`;
    console.log(line('off', R.off)); console.log(line('on', R.on)); await ctx.close(); }
  await b.close(); srv.close();
})();
