#!/usr/bin/env node
// 2026-12-06 (package UIFIX5, owner 21:44): (1) board frames only on The Morel Hollow (mu); (9) no low-quality rain sheet flashing in over the shader / pixel rain when a rain
// transition is followed by a click (a redraw); the sheet still shows at Effects Low and under reduced motion.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const A = rd('arena_app.js');
{ const m = A.match(/const ART19_FRAME = (\{[^}]*\});/); const fr = m ? new Function('return ' + m[1])() : null;
  ok(fr && Object.keys(fr).join() === 'mu' && fr.mu === 'mushroom', '1. ART19_FRAME holds only The Morel Hollow (mu: mushroom)');
  ok(fs.existsSync(path.join(ROOT, 'art/boardframes/wood.png')) && fs.existsSync(path.join(ROOT, 'art/boardframes/mushroom.png')), '1. the frame pictures stay in the repo'); }
ok(/function rainSync[\s\S]{0,1200}UIFIX5/.test(A), '9. rainSync carries the UIFIX5 note');
ok(/UIFIX5/.test(rd('docs/CHANGELOG.md')) && /tests\/uifix5-2026-12-06\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, run-all.sh');

function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = lvl=> "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','" + lvl + "'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bramblewood_shaders_v1','on');"
  + "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
const START = (map, key)=> `(async()=>{ switchTab('play'); startConquestMatch('${map}','${key}',{skipEnergyCost:true,noAmbush:true}); await new Promise(r=> setTimeout(r, 2800)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 1200)); return 1; })()`;
// rain off -> on -> off -> on, a redraw (what any button does) right after each switch and again 300 ms later; counts every .fxv-lowrain that gets added
const RUN = `(async()=>{ const w = ms=> new Promise(r=> setTimeout(r, ms)); window.__lr = 0; window.__lrWhen = [];
  new MutationObserver(ms=> ms.forEach(m=> m.addedNodes.forEach(x=>{ if(x.nodeType === 1 && x.classList.contains('field-rain')){ window.__lr++; window.__lrWhen.push(Math.round(performance.now())); } }))).observe(document.body, {childList: true, subtree: true});
  for(const rain of [false, true, false, true, false]){ window.matchIsRainy = ()=> rain; renderMatchUI(); await w(60); renderMatchUI(); await w(300); renderMatchUI(); await w(900); }
  return {added: window.__lr, now: !!document.querySelector('.field-rain')}; })()`;
(async ()=>{
  const {chromium} = pw();
  const b = await chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  async function open(lvl, rm, w){
    const ctx = await b.newContext({viewport: {width: w || 1366, height: 800}, reducedMotion: rm ? 'reduce' : 'no-preference'}), pg = await ctx.newPage();
    await pg.addInitScript(INIT(lvl)); await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForTimeout(2500); await pg.evaluate(OWNJS + ' 1'); return {ctx, pg};
  }
  try{
    for(const lvl of ['high', 'med']){
      const {ctx, pg} = await open(lvl, false); await pg.evaluate(START('m1', '0-1'));
      const r = await pg.evaluate(RUN); ok(r.added === 0, `Effects ${lvl}: no low-quality rain sheet through rain on / off with redraws (${JSON.stringify(r)})`); await ctx.close();
    }
    { const {ctx, pg} = await open('low', false); await pg.evaluate(START('m1', '0-1')); await pg.evaluate("window.matchIsRainy = ()=> true; renderMatchUI(); 1"); await pg.waitForTimeout(300);
      ok(await pg.evaluate("!!document.querySelector('#battlefieldEl > .field-rain')"), 'Effects Low: the sheet still shows when it rains'); await ctx.close(); }
    { const {ctx, pg} = await open('high', true); await pg.evaluate(START('m1', '0-1')); await pg.evaluate("window.matchIsRainy = ()=> true; renderMatchUI(); 1"); await pg.waitForTimeout(300);
      ok(!(await pg.evaluate("!!document.querySelector('#battlefieldEl > .field-rain')")), 'reduced motion: no rain animation (static tint only)'); await ctx.close(); }
    // frames: the computed frame element on a few maps, at 390 and 1366
    for(const w of [1366, 390]){
      const {ctx, pg} = await open('high', false, w);
      for(const [mapId, key, want] of [['m1', '0-1', false], ['mu', null, true], ['m2', null, false]]){
        const r = await pg.evaluate(`(async()=>{ if(matchState){ try{ quitMatch && quitMatch(); }catch(e){} matchState = null; } switchTab('play'); const m = CONQUEST_MAPS.find(x=> x.id === '${mapId}'); startConquestMatch('${mapId}', ${key ? "'" + key + "'" : "m.nodes.find(n=> n.kind !== 'tutorial').key"}, {skipEnergyCost:true,noAmbush:true});
          await new Promise(r=> setTimeout(r, 2600)); const bf = document.getElementById('battlefieldEl'), f = bf && bf.querySelector('.bf-frame'); return bf ? {fd: getComputedStyle(f).display, cls: bf.className.includes('bff')} : null; })()`);
        ok(r && r.cls === want && (r.fd === 'block') === want, `@${w} ${mapId}: board frame ${want ? 'on' : 'off'} (${JSON.stringify(r)})`);
      }
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(`uifix5: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('uifix5 crashed:', e && e.message); process.exit(1); });
