#!/usr/bin/env node
// 2026-12-05 (package PERF1205, owner 00:52 "with the new changes, the game is very laggy ... redrawing stuff" / "the lag starts the moment you enter the game"
// / "the fungal lines in Morel Hollow lag"; record docs/perf-2026-12-05.md): what repainted or redrew without need.
//   1. files: the Low / None rain is the .fxv-lowrain sheet moved by `translate` (no ::after sliding background-position); the soft atmosphere motes draw into a half-size
//      canvas; the map ambience's pools and the fungal threads' still lines are cached sprites (no gradient per frame); the Mycelium foil grows by scale / opacity (no
//      animated mask, no filter); the art warm-up stands still during a fight
//   2. the built page at 390 px, Effects Low, a rainy fight: the sheet exists and runs, the board has no ::after, and a 2 s trace holds a few paints (counts, not times:
//      the sliding background-position repainted the board about 70 times a second); Effects High takes the sheet away; reduced motion keeps it still
//   3. the atmosphere canvas: half the pixels for moonlit / golden, full for rain and autumn, and it still covers the screen
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

// ---- 1. files
const T = rd('arena_template.html'), V = rd('bramblewood-fx-v.js'), E = rd('bramblewood-fx-e.js'), D = rd('bramblewood-fx-d.js'), A = rd('arena_app.js');
// 2026-12-17 (RAINFX1): the streak sheet (.fxv-lowrain) is gone; tests/rainfx1-2026-12-17.js pins the one rain layer and its cost
ok(!/is-raining:not\(\.has-shader\)::after/.test(T) && !/@keyframes rainFall/.test(T), 'the ::after rain with its sliding background-position is gone');
ok(/const K = \(fx==='moonlit' \|\| fx==='golden'\) \? \.5 : 1;/.test(A) && /ctx\.setTransform\(K,0,0,K,0,0\)/.test(A) && /#atmoTint, #atmoCanvas\{position:fixed; inset:0; width:100%; height:100%;/.test(T), 'the atmosphere motes draw half size, CSS keeps them full screen');
ok(/function poolSprite\(c\)/.test(E) && !/\(R\.pools \|\| \[\]\)\.forEach\([^\n]*\n[^\n]*createRadialGradient/.test(E) && /A\._thBase/.test(E), 'ambience pools are cached sprites and the fungal threads\' base lines are drawn once per size');
{ const i = D.indexOf("  mycelium:{label:'Mycelium'"), blk = D.slice(i, D.indexOf("  spores:{label:'Spore glow'")); 
  ok(blk.length > 200 && !/filter\s*:|mask-image|--fxd-g/.test(blk) && /animation:fxdMycGrow/.test(blk) && /scale:1 \.06/.test(blk), 'the Mycelium foil: grows by scale / opacity, no filter, no animated mask'); }
ok(/matchState && !matchState\.over\)\{ setTimeout\(\(\)=> step\(null\), 3000\); return; \}/.test(A), 'the art warm-up waits while a fight is live');
ok(/PERF1205/.test(V) && /PERF1205/.test(E) && /PERF1205/.test(D) && /PERF1205/.test(A), 'each guardrail carries its dated comment');
// 2026-12-05 (TESTFIX30): Map 0 is misty, and its .sky-fx tint loop (mistyTint, 90 s of background-color) repainted the board every frame where the browser does not composite it
// (CI's Chromium 141: 37 paints on DIV.sky-fx in the 2 s trace); stepped, it repaints twice a second
ok(/#battlefieldEl > \.sky-fx\.tone-misty\{[^}]*animation:mistyTint 90s steps\(\d+\) infinite;/.test(T), 'the mist\'s tint loop is stepped, not a smooth background-color slide');
ok(/Package PERF1205/.test(rd('docs/CHANGELOG.md')) && /tests\/perf1205-2026-12-05\.js/.test(rd('tests/run-all.sh')) && fs.existsSync(path.join(ROOT, 'docs/perf-2026-12-05.md')), 'CHANGELOG, run-all.sh, the record');

// ---- 2 + 3. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
// 2026-12-16 (PERFCI1): the WebGL shaders are off here (the 2-core dev box turns them off by itself; GitHub's 4-core runners turn them on, and then the board's WebGL rain, kind 11, takes
// the pixel rain layer's place by design: FX.V.fieldKind returns null, so the layer is there or not by who mounts first). This test reads the pixel layer, so it pins the choice.
const INIT = lvl=> "localStorage.setItem('bramblewood_shaders_v1','off'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','" + lvl + "'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
const FIGHT = "(async()=>{ switchTab('play'); startConquestMatch('m1','0-1',{skipEnergyCost:true,noAmbush:true}); await new Promise(r=> setTimeout(r, 2800)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 1200)); window.matchIsRainy = ()=> true; renderMatchUI(); await new Promise(r=> setTimeout(r, 1200)); return 1; })()";
(async ()=>{
  const {chromium} = pw();
  // 2026-12-05 (TESTFIX30): the same paints on every machine: newer Chromium (157 on the dev box) composites background-color animations and painted 0 where CI's 141 painted
  // every frame, so the feature is off here and the trace counts the main-thread path; and the time of day is pinned (?tod=night, the game's own preview hook: the live
  // atmosphere at its heaviest, the moonlit motes) instead of the runner's clock
  const b = await chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-features=CompositeBGColorAnimation']});
  async function open(lvl, rm){
    const ctx = await b.newContext({viewport: {width: 390, height: 780}, reducedMotion: rm ? 'reduce' : 'no-preference'}), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 80)));
    await pg.addInitScript(INIT(lvl)); await pg.goto('file://' + path.join(ROOT, 'index.html') + '?tod=night'); await pg.waitForTimeout(2500); await pg.evaluate(OWNJS + ' 1'); return {ctx, pg, errs};
  }
  const sheet = ()=> `(()=>{ const e = document.querySelector('#battlefieldEl > .fxv-lowrain'), i = e && e.firstElementChild; const bf = document.getElementById('battlefieldEl'); const af = getComputedStyle(bf, '::after');
    return {has: !!e, running: !!(i && i.getAnimations().filter(a=> a.animationName === 'fxvLowRain' && a.playState === 'running').length), name: i ? getComputedStyle(i).animationName : '', afterContent: af.content, bfAnim: af.animationName, field: !!bf.querySelector(':scope > .fxv-field')}; })()`;
  try{
    { const {ctx, pg} = await open('high', false);
      const r = await pg.evaluate(async()=>{ const out = {}; for(const id of ['moonlit', 'golden', 'rain', 'autumn']){ setAtmosphere(id); await new Promise(r=> setTimeout(r, 150)); const cv = document.getElementById('atmoCanvas'), cs = getComputedStyle(cv); out[id] = [cv.width, cv.height, innerWidth, innerHeight, Math.round(parseFloat(cs.width)), Math.round(parseFloat(cs.height))]; } return out; });
      ok(r.moonlit[0] === Math.round(r.moonlit[2] * .5) && r.golden[1] === Math.round(r.golden[3] * .5), 'moonlit / golden draw half size (' + JSON.stringify([r.moonlit, r.golden]) + ')');
      ok(r.rain[0] === r.rain[2] && r.autumn[1] === r.autumn[3], 'rain / autumn keep full size');
      ok(['moonlit', 'golden', 'rain', 'autumn'].every(k=> r[k][4] === r[k][2] && r[k][5] === r[k][3]), 'and every one still covers the screen in CSS');
      await ctx.close(); }
  } finally { await b.close(); }
  console.log(`perf1205: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('perf1205 crashed:', e && e.message); process.exit(1); });
