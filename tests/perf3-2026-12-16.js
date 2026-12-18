#!/usr/bin/env node
// 2026-12-16 (package PERF3, B2 B4): guards for the slow-tap fixes.
//   1. shader contexts are parked and reused (no loseContext inside the tap), the overflow is freed later, one per tick
//   2. the palette read-back canvas is a CPU canvas (willReadFrequently)
//   3. the fight ticket's card hash is the native baseline hash when nothing is overridden, and equals the JS hash
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };
const S = rd('bramblewood-shaders.js'), A = rd('arena_app.js');
{ const d = S.slice(S.indexOf('function destroy(layer, lost)'), S.indexOf('let frameNo'));
  ok(!/loseContext/.test(d) && /freeContextLater\(gl\)/.test(d) && /takeParked\(poolKey\)/.test(S) && /PARK_MAX = 2/.test(S), 'shaders: destroy parks the context, the overflow is freed later (no loseContext in destroy)');
  ok(/lateT = setTimeout\(drain, 250\)/.test(S), 'shaders: one free per tick'); }
ok(/getContext\('2d', \{willReadFrequently:true\}\); g\.drawImage\(img, 0, 0, 8, 8\)/.test(A), 'app: fightPaletteFromArt reads back from a CPU canvas');
ok(/key === '\{\}\|' && _baselineHash/.test(A), 'app: the card hash of an unmodified deck is the baseline hash');
ok(/first && !mountBattleWeather\._wait/.test(A) && /mountBattleWeather\._wait = false/.test(A), 'app: the first battle layer is deferred');
ok(/function destroyAll\(\)[^\n]*parkedGl/.test(S), 'shaders: destroyAll frees the parked pool');
ok(/Package PERF3/.test(rd('docs/CHANGELOG.md')) && /tests\/perf3-2026-12-16\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, run-all.sh');
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high');";
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']}); const errs = [];
  try{
    const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof currentCardDataHash === 'function' && window.BramblewoodShaders && BramblewoodShaders.mount, null, {timeout: 120000});
    const r = await pg.evaluate(async()=>{
      const S = BramblewoodShaders, mk = ()=>{ const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:200px'; document.body.appendChild(h); return h; };
      const out = {};
      const h1 = mk(), a = S.mount(h1, {preset: 'map', kind: 2, prepend: true, className: 'bw-shader-map'}); a.cv.style.opacity = '0.3';
      const cv1 = a.cv, gl1 = a.gl; a.destroy();
      out.gone = !S._layers.has(a) && !cv1.isConnected && !h1.classList.contains('has-shader'); out.notLost = !gl1.isContextLost();
      const h2 = mk(), b = S.mount(h2, {preset: 'map', kind: 5, prepend: true}); out.reuse = b.cv === cv1 && b.gl === gl1 && b.cv.style.opacity === '' && b.cv.className === 'bw-shader ';
      await new Promise(r=> setTimeout(r, 400)); out.drawn = !!b.drawn && b.w > 0;
      // three at once, all destroyed: two stay parked, the third is freed later
      const c = S.mount(mk(), {preset: 'map', kind: 1}), d = S.mount(mk(), {preset: 'map', kind: 1}), gls = [b.gl, c.gl, d.gl]; [b, c, d].forEach(l=> l.destroy());
      out.lostNow = gls.filter(g=> g.isContextLost()).length; await new Promise(r=> setTimeout(r, 1500)); out.lostLater = gls.filter(g=> g.isContextLost()).length;
      // the battle layer is deferred, once, and mounts exactly once
      const bf = document.createElement('div'); bf.id = 'battlefieldEl'; bf.style.cssText = 'position:fixed;left:0;top:300px;width:300px;height:300px'; document.body.appendChild(bf);
      const saveM = matchState, m = {mode: 'test', players: {}, engine: {}}; matchState = m; try{ battleWeather = null; try{ localStorage.setItem(SHADER_KEY, 'on'); }catch(e){} out.shadersOn = shadersEnabled();
        mountBattleWeather(m); mountBattleWeather(m); out.sync = battleWeather === null && mountBattleWeather._wait === true;
        // 2026-12-18 (TESTFIX1218): the wait follows the mount (it waits for the board's first frame), up to 5 s, then 300 ms more for a second mount, instead of a fixed
        // 500 ms: red in 2 of 5 CI runs on identical code since tonight's run-all.sh lines put it beside rainfx1 (2 jobs on 2 vCPUs); 8 local runs (plain, 4-20x CPU, one core beside busy loops) never failed
        for(let t = 0; t < 5000 && (mountBattleWeather._wait || !battleWeather); t += 50) await new Promise(r=> setTimeout(r, 50)); await new Promise(r=> setTimeout(r, 300));
        out.after = !!battleWeather && mountBattleWeather._wait === false && bf.querySelectorAll('canvas.bw-shader-battle').length === 1;
        out.state = {layer: !!battleWeather, wait: mountBattleWeather._wait, canvases: bf.querySelectorAll('canvas.bw-shader-battle').length, sameMatch: matchState === m, shaders: shadersEnabled(), sameEl: document.getElementById('battlefieldEl') === bf}; }catch(e){ out.err = String(e); }
      finally{ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } matchState = saveM; bf.remove(); }
      // the card hash: the native baseline first (checkGameVersion), then no JS fallback in currentCardDataHash
      try{ await checkGameVersion(true); }catch(e){} out.base = !!_baselineHash; _cardHashMemo = {key: null, hash: ''};
      const t0 = performance.now(); out.hash = currentCardDataHash(); out.hashMs = performance.now() - t0; out.viaBaseline = out.hash === _baselineHash; out.js = BramblewoodIntegrity.cardDataHash(effectiveCardDefsForHash());
      return out; });
    ok(r.gone && r.notLost, `page: a destroyed layer leaves the DOM and the layer set, its context stays (${JSON.stringify(r)})`);
    ok(r.reuse, 'page: the next layer takes the parked canvas and context, with its style reset');
    ok(r.lostNow === 0 && r.lostLater === 1, `page: the overflow context is freed later (${r.lostNow} lost at once, ${r.lostLater} after 1.5 s)`);
    ok(r.sync, `page: the first battle layer is deferred (not mounted in the call, one wait) ${JSON.stringify({sync: r.sync, err: r.err, shadersOn: r.shadersOn})}`);
    ok(r.after, 'page: the deferred layer mounts once and clears the wait ' + JSON.stringify(r.state || r.err));
    ok(r.base && r.viaBaseline && r.hash === r.js, `page: the native baseline hash is set, currentCardDataHash returns it (not the JS path, ${Math.round(r.hashMs)} ms) and it equals the JS hash`);
  }finally{ await b.close(); srv.close(); }
  ok(errs.length === 0, 'no page errors ' + errs.join(' | ').slice(0, 200));
  console.log(fail ? `FAIL ${fail}/${n}` : `OK ${n} checks`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
