#!/usr/bin/env node
// 2026-12-05 (package PERF1205b, owner 01:03 "the lag starts the moment you enter the game. its not battlefield only"; record docs/perf-2026-12-05.md, PERF1205b section):
// what still redrew / re-laid-out from boot on Home and the map screens, counted (not timed: the 2-core box is noisy).
//   1. files: the Home gradient text is stepped (no linear 60 fps slide); the map movers' legs use `translate` (no left / top tween, no left / top in will-change);
//      the night stars carry no mix-blend-mode; the frame loops (atmosphere, ambience) read no layout; the art warm-up caps its decodes and rests after input
//   2. the built page at 390 px, Effects High: Home idle holds few paints a second; a map screen holds few layouts a second, and a mover's leg moves by translate while left / top stay put
//   3. the warm-up: never more than 6 decodes in flight, and nothing new starts for 1.5 s after a tap
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

// ---- 1. files
const T = rd('arena_template.html'), A = rd('arena_app.js'), E = rd('bramblewood-fx-e.js');
{ const g = (T.match(/\.tfx-gradient\{[^}]*\}/) || [''])[0];
  ok(/animation:tfxGradient 3\.6s steps\(\d+\) infinite/.test(g) && !/tfxGradient 3\.6s linear/.test(g), 'the gradient text is stepped, not a linear 60 fps slide of background-position'); }
{ const m = (T.match(/\.map-mover\{[^}]*\}/) || [''])[0];
  ok(m && /will-change:transform, translate/.test(m) && !/will-change:[^;]*\b(left|top)\b/.test(m), 'the map mover keeps a layer for transform / translate only (no left / top in will-change)'); }
{ const i = A.indexOf('async function moverLoop('), j = A.indexOf('function mapDecorHTML('), f = A.slice(i, j);
  ok(i > 0 && j > i && /el\.style\.translate = /.test(f) && !/gsap\.to\(el, \{left:/.test(f), 'a mover leg moves by the translate property; no tween of left / top');
  ok(/onComplete: \(\)=>\{ if\(!alive\(\)\) return; el\.style\.left = tgt\.x/.test(f), 'left / top jump to the target once, at the end of the leg');
  // 2026-12-05 (TESTFIX30): the next leg waits for this leg's tween (GSAP time), not a wall-clock sleep(dur), which a long frame let run ahead (CI: leftMoved 1)
  ok(/const leg = gsap\.to\(prog,/.test(f) && /await leg;/.test(f) && !/await sleep\(dur\*1000\)/.test(f), 'the next leg starts when this leg\'s tween ends, not after a wall-clock sleep'); }
{ const i = E.indexOf('.fxe-tod.tod-night i{'), line = E.slice(i, E.indexOf('\n', i));
  ok(i > 0 && /animation:fxeStar/.test(line) && !/mix-blend-mode/.test(line), 'the night stars twinkle by opacity with no blend mode of their own'); }
{ const i = E.indexOf('function ambLoop('), amb = E.slice(i, E.indexOf('\n}', i)), k = A.indexOf('const frame = t=>{\n    if(document.body.dataset.atmo !== id || cv._run !== run) return;'), atmo = A.slice(k, A.indexOf('\n  };', k));
  ok(i > 0 && k > 0, 'found the two always-on frame loops');
  const reads = /getBoundingClientRect|offsetWidth|offsetHeight|clientWidth|clientHeight|getComputedStyle|scrollTop|scrollHeight/;
  ok(!reads.test(amb) && !reads.test(atmo), 'neither frame loop (ambience, atmosphere) reads layout'); }
ok(/warmInflight < 6/.test(A) && /warmLastInput < 2000/.test(A) && /\['pointerdown','keydown','wheel','touchstart'\]/.test(A) && /PERF1205b/.test(A), 'the art warm-up caps decodes in flight and rests after input');
ok(/PERF1205b/.test(T) && /PERF1205b/.test(E), 'each guardrail carries its dated comment');
ok(/Package PERF1205b/.test(rd('docs/CHANGELOG.md')) && /tests\/perf1205b-2026-12-05\.js/.test(rd('tests/run-all.sh')) && /PERF1205b/.test(rd('docs/perf-2026-12-05.md')), 'CHANGELOG, run-all.sh, the record');

// ---- 2 + 3. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; 1";
(async ()=>{
  const {chromium} = pw();
  const b = await chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  async function open(){
    const ctx = await b.newContext({viewport: {width: 390, height: 780}}), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 80)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForTimeout(2500); await pg.evaluate(OWNJS); return {ctx, pg, errs};
  }
  async function trace(ctx, pg, ms){
    const cdp = await ctx.newCDPSession(pg), evs = []; let done; const fin = new Promise(r=> done = r); cdp.on('Tracing.dataCollected', e=> evs.push(...e.value)); cdp.on('Tracing.tracingComplete', ()=> done());
    await cdp.send('Performance.enable'); const lay = async ()=> (await cdp.send('Performance.getMetrics')).metrics.find(m=> m.name === 'LayoutCount').value;
    await cdp.send('Tracing.start', {categories: 'devtools.timeline', transferMode: 'ReportEvents'}); const l0 = await lay(); await pg.waitForTimeout(ms); const l1 = await lay(); await cdp.send('Tracing.end'); await fin;
    return {paints: evs.filter(e=> e.name === 'Paint').length, layouts: l1 - l0};
  }
  try{
    // Home idle: before, the sliding gradient text made 2 paints a frame (about 120 a second); stepped, about 8 a second. Ceiling 30 a second.
    { const {ctx, pg, errs} = await open(); await pg.evaluate("switchTab('home'); 1"); await pg.waitForTimeout(2500);
      const t = await trace(ctx, pg, 3000);
      ok(t.paints < 3 * 30, `Home idle: ${t.paints} paints in 3 s (under 90; the sliding gradient made about 360)`);
      ok(errs.length === 0, 'no page error on Home (' + errs.join('; ') + ')'); await ctx.close(); }
    // a map screen: butterflies moved by tweening left / top, a layout every frame (about 60 a second). Now the leg is translate; layouts a second stay few.
    { const {ctx, pg, errs} = await open();
      await pg.evaluate("try{ isMapUnlocked = ()=> true; }catch(e){} switchTab('play'); conquestWorldView = false; conquestSelectedMap = 'mu'; conquestSelectedNodeKey = null; conquestZoomIn = false; renderConquestSubTab(document.querySelector('.conquest-main') ? document.querySelector('.conquest-main').parentElement : document.body); 1");
      await pg.waitForTimeout(9000);
      const movers = await pg.evaluate("document.querySelectorAll('.map-mover').length"); ok(movers >= 1, 'the map has its movers (' + movers + ')');
      // watch the movers for a while: when one is mid-leg, translate is set and left / top do not change from one sample to the next
      // 2026-12-05 (TESTFIX30): watched on a slow box on every machine: a 0.55-0.7 s stall every 1.5 s (GSAP's lag smoothing counts each as 33 ms, so the legs' tweens fall
      // behind the wall clock, as on CI); before the fix this caught 4 leaps in 20 s here (CI: 1 in 347 samples)
      const seen = await pg.evaluate(async()=>{ let legs = 0, leftMoved = 0; const last = new Map();
        const stall = setInterval(()=>{ const e = performance.now() + 550 + Math.random()*150; while(performance.now() < e){} }, 1500);
        for(let k = 0; k < 120; k++){ document.querySelectorAll('.map-mover').forEach(el=>{ const tr = el.style.translate, key = el.style.left + '/' + el.style.top;
          if(tr && tr !== '0px 0px'){ legs++; if(last.has(el) && last.get(el) !== key) leftMoved++; last.set(el, key); } else last.delete(el); }); await new Promise(r=> setTimeout(r, 100)); }
        clearInterval(stall); return {legs, leftMoved}; });
      ok(seen.legs > 0, 'a mover was seen mid-leg, moved by translate (' + JSON.stringify(seen) + ')');
      ok(seen.leftMoved === 0, 'while a leg runs, left / top stay put (' + JSON.stringify(seen) + ')');
      const t = await trace(ctx, pg, 3000);
      ok(t.layouts < 3 * 12, `map screen: ${t.layouts} layouts in 3 s (under 36; left / top tweens made about 180)`);
      ok(errs.length === 0, 'no page error on the map (' + errs.join('; ') + ')'); await ctx.close(); }
    // the warm-up
    { const {ctx, pg} = await open();
      const r = await pg.evaluate(async()=>{
        let live = 0, peak = 0, starts = []; const od = HTMLImageElement.prototype.decode;
        HTMLImageElement.prototype.decode = function(){ live++; peak = Math.max(peak, live); starts.push(performance.now()); const p = od.call(this); const done = ()=>{ live--; }; p.then(done, done); return p; };
        warmedArt.clear(); Object.keys(getCardDefs()).slice(0, 300).forEach(id=>{ myDeckCounts[id] = 1; }); /* OPT3: only the deck is warmed, so a big one */ warmCardArt(); await new Promise(r=> setTimeout(r, 4500));
        const before = starts.length; window.dispatchEvent(new Event('pointerdown')); const t0 = performance.now(); await new Promise(r=> setTimeout(r, 1500));
        const during = starts.filter(t=> t >= t0).length; await new Promise(r=> setTimeout(r, 3000));
        HTMLImageElement.prototype.decode = od; return {peak, before, during, after: starts.length - before - during}; });
      ok(r.before > 0, 'the warm-up decodes art (' + JSON.stringify(r) + ')');
      ok(r.peak <= 6, 'never more than 6 decodes in flight (' + r.peak + ')');
      ok(r.during === 0, 'nothing new starts for 1.5 s after a tap (' + r.during + ')');
      ok(r.after > 0, 'and it carries on afterwards (' + r.after + ')'); await ctx.close(); }
  } finally { await b.close(); }
  console.log(`perf1205b: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('perf1205b crashed:', e && e.message); process.exit(1); });
