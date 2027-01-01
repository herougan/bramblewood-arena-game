#!/usr/bin/env node
// 2026-12-18 (package FIELDPERF2, owner 12-17 20:50: "Field effect vfx lag the game"): snow and heat haze draw a few animated sheets, not dozens of animated flakes / blobs.
//   1. files: the snow is <= 3 sheets and the heat haze <= 2 (no per-flake / per-blob markup); the glow pulse is on ::before; Frigid / Scorching switch their pixel columns off (cssDraws)
//   2. the built page (390 px, Effects High): frozen ground draws 3 or fewer animated snow elements, heat 2 or fewer, no visible pixel columns; Medium fewer; none at Effects None
//   3. frame cost at 4x CPU, dry fight against Frigid / Scorching / fog: style recalc under 3 ms a frame over dry (best of 3, thread CPU from the trace) and under 2500 elements restyled in 3 s (it was 8000+)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const T = rd('arena_template.html'), A = rd('arena_app.js'), V = rd('bramblewood-fx-v.js');
ok(/\.field-snow i:nth-child\(3\)\{/.test(T) && !/\.field-snow i\{[^}]*top:-14px/.test(T), 'snow is sheets (.field-snow i:nth-child(1..3)), no per-flake top:-14px rule');
ok(!/\$\{Array\.from\(\{length: Math\.round\(\(fxAtLeast\('high'\) \? 18 : 10\)/.test(A) && /'<i><\/i>'\.repeat\(/.test(A), 'the app emits sheets for the snow, not 10-29 flakes');
ok(/\.field-heat::before\{[^}]*fieldHeatGlow/.test(T) && !/\.field-heat\{[^}]*animation:field/.test(T), 'the heat glow pulse is on ::before (an opacity animation on the container restyled every blob)');
ok(/<div class="field-fx field-heat" aria-hidden="true"><b>/.test(A) && !/Math\.round\(n\/2\)/.test(A), 'the heat haze is one or two sheets, not n/2 blobs');
ok(/\.field-heat, \.field-heat::before\{animation:none !important/.test(T), 'reduced motion stops the heat glow pulse on ::before too');
ok(/cssDraws\(m\) && l\.dataset\.kind !== 'storm'/.test(V), 'the thunderstorm keeps its rain columns with Frigid / Scorching');
ok(/const cssDraws = m=>/.test(V) && /'no-cols', shaderRain\(\) \|\| \(cssDraws\(m\)/.test(V), 'Frigid / Scorching switch their pixel columns off (their sheets are the one layer)');
ok(/FIELDPERF2/.test(T) && /FIELDPERF2/.test(A) && /FIELDPERF2/.test(V), 'dated FIELDPERF2 comments in the template, the app and fx-v');

function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = lvl=> "localStorage.setItem('bramblewood_shaders_v1','off'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','" + lvl + "'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";

const FIGHT = f=> "(async()=>{ switchTab('play'); startConquestMatch('m1','0-1',{skipEnergyCost:true,noAmbush:true}); await new Promise(r=> setTimeout(r, 2800)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 1200)); "
  + (f ? "matchState.engine.setField('" + f + "', null, 'map'); renderMatchUI(); " : "") + "await new Promise(r=> setTimeout(r, 1000)); return 1; })()";
const COUNT = "(()=>{ const bf = document.getElementById('battlefieldEl'), shown = e=> getComputedStyle(e).display !== 'none'; return {snow: bf.querySelectorAll('.field-snow i').length, heat: bf.querySelectorAll('.field-heat i').length, cols: [...bf.querySelectorAll('.fxv-field .fxv-c, .fxv-field .fxv-r')].filter(shown).length,"
  + " running: [...bf.querySelectorAll('.field-snow i, .field-heat i')].every(e=> e.getAnimations().some(a=> a.playState === 'running'))}; })()";
(async ()=>{
  const {chromium} = pw();
  const b = await chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  async function open(lvl, w){
    const ctx = await b.newContext({viewport: {width: w || 390, height: w > 800 ? 800 : 780}}), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 80)));
    await pg.addInitScript(INIT(lvl)); await pg.goto('file://' + path.join(ROOT, 'index.html') + '?tod=day'); await pg.waitForTimeout(2200); await pg.evaluate(OWNJS + ' 1'); return {ctx, pg, errs};
  }
  try{
    for(const [lvl, f, snow, heat] of [['high', 'frozen', [1, 3], 0], ['high', 'heatwave', 0, [1, 2]], ['med', 'frozen', [1, 2], 0], ['med', 'heatwave', 0, [1, 1]], ['none', 'frozen', 0, 0], ['none', 'heatwave', 0, 0]]){
      const {ctx, pg, errs} = await open(lvl); await pg.evaluate(FIGHT(f)); const s = await pg.evaluate(COUNT), has = (v, x)=> Array.isArray(x) ? v >= x[0] && v <= x[1] : v === x;
      ok(has(s.snow, snow) && has(s.heat, heat) && s.cols === 0, `Effects ${lvl}, ${f}: ${JSON.stringify(s)} (snow ${JSON.stringify(snow)}, heat ${JSON.stringify(heat)}, no pixel columns)`);
      if(lvl !== 'none' && (s.snow || s.heat)) ok(s.running, `Effects ${lvl}, ${f}: the sheets run`);
      ok(errs.length === 0, `Effects ${lvl}, ${f}: no page error (${errs.join('; ')})`); await ctx.close();
    }
    // the sandstorm / ash columns still draw where no CSS sheet exists (Frigid's pixel layer only steps aside for its own sheet)
    { const {ctx, pg} = await open('high'); await pg.evaluate(FIGHT(null)); await pg.evaluate("window.matchFieldRules = ()=>({freezing: true}); window.matchIsRainy = ()=> false; renderMatchUI(); 1"); await pg.waitForTimeout(300); await pg.waitForFunction(COUNT.trim().replace(/;$/, '') + '.cols > 0', null, {timeout: 10000}).catch(()=>{}); // 2026-12-25 (BATCHFIX2): a slow runner had not drawn the first column yet. 2027-01-01 (PLATFILES1): it was not the runner: a fight may draw rain from its seed (UIFIX3), and in the rain the frost's columns stay out (RAINFX1)
      const s = await pg.evaluate(COUNT); ok(s.cols > 0 && s.snow === 0, 'freezing without the Frigid field still draws the pixel frost (' + JSON.stringify(s) + ')'); await ctx.close(); }
    { const {ctx, pg} = await open('high'); await pg.evaluate(FIGHT('frozen')); await pg.evaluate("window.matchFieldRules = ()=>({thunderstorm: true}); renderMatchUI(); 1"); await pg.waitForTimeout(300);
      const s = await pg.evaluate(COUNT); ok(s.cols > 0, 'a thunderstorm on Frigid ground keeps the storm columns (' + JSON.stringify(s) + ')'); await ctx.close(); }
    // 3. frame cost at 4x: thread CPU of style recalc per frame and the elements restyled, from a trace; best of 3 each
    const cost = async (f, w)=>{ const {ctx, pg} = await open('high', w); await pg.evaluate(FIGHT(f)); const cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4}); await pg.waitForTimeout(600);
      const evs = []; let done; const fin = new Promise(r=> done = r); cdp.on('Tracing.dataCollected', e=> evs.push(...e.value)); cdp.on('Tracing.tracingComplete', ()=> done());
      await cdp.send('Tracing.start', {categories: 'devtools.timeline', transferMode: 'ReportEvents'}); await pg.waitForTimeout(3000); await cdp.send('Tracing.end'); await fin;
      const mt = evs.find(e=> e.name === 'thread_name' && e.args.name === 'CrRendererMain'), ult = evs.filter(e=> mt && e.pid === mt.pid && e.tid === mt.tid && e.ph === 'X' && e.name === 'UpdateLayoutTree');
      await ctx.close(); return {ms: ult.reduce((s, e)=> s + (e.tdur || 0), 0) / 1000 / 3 / 60, elems: ult.reduce((s, e)=> s + ((e.args && e.args.elementCount) || 0), 0)}; };
    const best = async (f, w)=>{ const rs = []; for(let i = 0; i < 3; i++) rs.push(await cost(f, w)); return {ms: Math.min(...rs.map(r=> r.ms)), elems: Math.min(...rs.map(r=> r.elems))}; };
    for(const w of [390, 1366]){
      const dry = await best(null, w);
      for(const f of ['frozen', 'heatwave', 'fog']){ const r = await best(f, w);
        ok(r.ms - dry.ms < 3 && r.elems < 2500, `4x CPU, ${w}px: ${f} costs ${(r.ms - dry.ms).toFixed(2)} ms of style a frame over dry (${r.ms.toFixed(2)} vs ${dry.ms.toFixed(2)}; under 3) and restyles ${r.elems} elements in 3 s (dry ${dry.elems}; under 2500)`); }
    }
  } finally { await b.close(); }
  console.log(`fieldperf2: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('fieldperf2 crashed:', e && e.message); process.exit(1); });
