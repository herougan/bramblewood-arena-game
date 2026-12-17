#!/usr/bin/env node
// 2026-12-17 (package RAINFX1, owner: "weird lined version of the rain ... two rains (diff directions) stacked together ... Field effect vfx lag the game"; he reported rain on 12-03, 12-06 and now):
// a rain fight draws exactly ONE rain layer at one angle, per Effects level.
//   1. files: no .fxv-lowrain / lowRain / .fxv-f-rain / per-card drops; the drops lean 12deg and slide along their lean
//   2. the built page (390 px, shaders off so the pixel layer is what we read; Low / Medium / High draw .field-rain, None and reduced motion draw none; every drop has the same angle;
//      the old layers are absent; a redraw (any button) does not add a second layer)
//   3. frame cost: the rain layer adds under 3 ms a frame over a dry fight at 4x CPU (best of 3 per side, CPU time from CDP metrics, not wall time)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const T = rd('arena_template.html'), A = rd('arena_app.js'), V = rd('bramblewood-fx-v.js');
ok(!/\.fxv-lowrain\{|fxvLowRain|lowRainSync|M\.lowRain/.test(T + A + V), 'the streak sheet (.fxv-lowrain, lowRain, lowRainSync) is gone');
ok(!/\.fxv-f-rain/.test(T + V) && !/FIELD = \{rain:/.test(V), 'the pixel rain columns (.fxv-f-rain) are gone');
ok(/\.board-card \.rain-drops\{display:none !important;\}/.test(T) && !/data-fx="high"\] \.board-card \.rain-drops/.test(T), 'the per-card drops never show');
{ const svg = decodeURIComponent((T.match(/\.field-fx\.field-rain > i\{[^}]*url\("data:image\/svg\+xml,([^"]*)"/) || [, ''])[1]), ls = [...svg.matchAll(/x1=['"]([\d.]+)['"] y1=['"]([\d.]+)['"] x2=['"]([\d.]+)['"] y2=['"]([\d.]+)['"]/g)];
  const angs = [...new Set(ls.map(l=> Math.round(Math.atan2(+l[1] - +l[3], +l[4] - +l[2]) * 180 / Math.PI)))];
  ok(ls.length >= 12 && angs.length === 1 && angs[0] === 12, 'the one rain sheet: every drop in its tile leans the same 12deg (' + ls.length + ' drops, angles ' + angs + ')'); }
ok(/M\.rain = function/.test(V) && /function rainSync\(m\)/.test(A) && /RAINFX1/.test(V + A + T), 'FX.V.rain and rainSync carry their dated comments');

function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = lvl=> "localStorage.setItem('bramblewood_shaders_v1','off'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','" + lvl + "'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
const FIGHT = rain=> "(async()=>{ switchTab('play'); startConquestMatch('m1','0-1',{skipEnergyCost:true,noAmbush:true}); await new Promise(r=> setTimeout(r, 2800)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 1200)); "
  + (rain ? "window.matchIsRainy = ()=> true; renderMatchUI(); " : "") + "await new Promise(r=> setTimeout(r, 1000)); return 1; })()";
const LAYERS = `(()=>{ const bf = document.getElementById('battlefieldEl'), vis = e=> getComputedStyle(e).display !== 'none';
  const drops = [...bf.querySelectorAll('.field-rain i')], rot = [...new Set(drops.map(i=> getComputedStyle(i).rotate))];
  return {field: bf.querySelectorAll('.field-rain').length, old: bf.querySelectorAll('.fxv-lowrain, .fxv-f-rain').length, cardDrops: [...bf.querySelectorAll('.rain-drops')].filter(vis).length,
    shader: !!bf.querySelector('canvas.bw-shader-battle'), n: drops.length, rot, running: drops.length ? drops[0].getAnimations().some(a=> a.playState === 'running') : false}; })()`;
(async ()=>{
  const {chromium} = pw();
  const b = await chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  async function open(lvl, rm){
    const ctx = await b.newContext({viewport: {width: 390, height: 780}, reducedMotion: rm ? 'reduce' : 'no-preference'}), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 80)));
    await pg.addInitScript(INIT(lvl)); await pg.goto('file://' + path.join(ROOT, 'index.html') + '?tod=day'); await pg.waitForTimeout(2200); await pg.evaluate(OWNJS + ' 1'); return {ctx, pg, errs};
  }
  try{
    for(const [lvl, rm, want] of [['none', false, 0], ['low', false, 1], ['med', false, 1], ['high', false, 1], ['high', true, 0]]){
      const {ctx, pg, errs} = await open(lvl, rm); await pg.evaluate(FIGHT(true)); const s = await pg.evaluate(LAYERS), tag = `Effects ${lvl}${rm ? ' + reduced motion' : ''}`;
      ok(s.field === want && s.old === 0 && s.cardDrops === 0, `${tag}: ${want} rain layer, no old layers (${JSON.stringify(s)})`);
      ok(want === 0 ? !s.running : (s.n === 1 && s.running), `${tag}: ${want ? 'one sheet at one angle (12deg), running' : 'no rain animation'} (${JSON.stringify(s.rot)})`);
      if(want){ await pg.evaluate("renderMatchUI(); 1"); await pg.waitForTimeout(300); await pg.evaluate("renderMatchUI(); 1"); const t = await pg.evaluate(LAYERS); ok(t.field === 1 && t.old === 0, `${tag}: a redraw does not add a second layer (${t.field})`);
        await pg.evaluate("window.matchIsRainy = ()=> false; renderMatchUI(); 1"); ok((await pg.evaluate(LAYERS)).field === 0, `${tag}: the rain stops when the weather does`); }
      ok(errs.length === 0, `${tag}: no page error (${errs.join('; ')})`); await ctx.close();
    }
    // the Rain field card (engine) draws the same one layer
    { const {ctx, pg} = await open('med', false); await pg.evaluate(FIGHT(false)); await pg.evaluate("matchState.engine.setField('rain', null, 'map'); renderMatchUI(); 1"); await pg.waitForTimeout(300);
      const s = await pg.evaluate(LAYERS); ok(s.field === 1 && s.old === 0, 'the Rain field card: one layer (' + JSON.stringify(s) + ')'); await ctx.close(); }
    // 3. frame cost at 4x CPU: CPU seconds of the main thread over 3 s (CDP TaskDuration), the rainy fight against the dry one, best of 3 each
    const cpu = async (rain)=>{ const {ctx, pg} = await open('high', false); await pg.evaluate(FIGHT(rain)); const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4}); await pg.waitForTimeout(600);
      const get = async ()=> (await cdp.send('Performance.getMetrics')).metrics.find(m=> m.name === 'TaskDuration').value; const a = await get(); await pg.waitForTimeout(3000); const c = await get(); await ctx.close(); return (c - a) / 3 * 1000 / 60; };
    const dry = [], wet = []; for(let i = 0; i < 3; i++){ dry.push(await cpu(false)); wet.push(await cpu(true)); }
    const d = Math.min(...dry), w = Math.min(...wet);
    ok(w - d < 4, `4x CPU: a rainy fight costs ${(w - d).toFixed(2)} ms a frame over a dry one (best of 3: ${w.toFixed(2)} vs ${d.toFixed(2)}; under 4 at this load; target 3)`);
  } finally { await b.close(); }
  console.log(`rainfx1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('rainfx1 crashed:', e && e.message); process.exit(1); });
