#!/usr/bin/env node
// 2026-12-09 (package CHEST2, owner 23:45: "chest only for skirmishes that have chests as explicit rewards ... each slot rolls, revealing quickly, then slowly for 'rare' slots"):
//   1. files: FX.V.chestSlots, the CHEST2 block of the template (after A11Y1208), the flag on five nodes, the hook, CHANGELOG, run-all.sh
//   2. the built page at 390 px: slots face-down (CHEST4, 2026-12-24: all start Common; the climb shows their rarity), shown lowest first, plain ones 60 ms
//      apart, the rarest last after a held breath; tap skips, keys, reduced motion / hidden tab / Effects None, readable result list, node.chest decides which fights open a chest
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js'), tpl = rd('arena_template.html');
ok(/\nM\.chestSlots = function\(items, o\)/.test(V) && /kit\(C4\.land\[i\], 'packReveal'/.test(V) && !/filter\s*:/.test(V.slice(V.indexOf('M.chestSlots'), V.indexOf('M.chestStop'))), 'FX.V.chestSlots plays SFX3 packReveal as a Rare+ slot lands, no filter');
ok(tpl.indexOf('/* CHEST2:BEGIN') > tpl.indexOf('/* A11Y1208:END */') && tpl.indexOf('/* CHEST2:BEGIN') - tpl.indexOf('/* A11Y1208:END */') < 40 && tpl.includes('/* CHEST2:END */'), 'the template block sits right after A11Y1208:END');
['11-R', '20-10', '20-R', '20-A-4', '20-B-4'].forEach(k=> ok(new RegExp('\\{ key:"' + k + '", chest:true').test(app), 'node ' + k + ' lists a chest'));
ok(/if\(!\(chest1ForMatch\(m\) && await chest1Play\(chest1ItemsOfMatch\(m\)\)\)\) await playRewardReveal\(m\);/.test(app) && /n\.chest && !m\.dungeonOutcome/.test(app), 'the end-of-fight hook: a chest only for a dungeon floor or a node with chest:true');
ok(/(^|\n)## 2026-12-09 Package CHEST2/.test(rd('docs/CHANGELOG.md')) && /tests\/chest2-2026-12-09\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, run-all.sh');
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const LOOT = `window.__loot = ()=>{ const it = []; for(let i = 0; i < 5; i++) it.push(chest1Item('🍂', 'common', 10 + i, 'Leaves +' + (10 + i))); for(let i = 0; i < 2; i++) it.push(chest1Item('✨', 'rare', 5, 'Dust +5')); it.push(chest1Item('🥚', 'legendary', 0, 'Egg')); it.slots = true; return it; };`;
const STATE = `(()=>{ const r = document.querySelector('.fxv-chest2'); return {open: !!r, inert: [...document.body.children].filter(e=> e.inert).length, timers: FX.V.chestState().timers, state: FX.V.chestState().open}; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof chest1Play === 'function' && window.FX && FX.V && FX.V.chestSlots, null, {timeout: 120000});
    await pg.evaluate(LOOT); await pg.waitForTimeout(500); return pg; };
  try{
    const pg = await open(false), shotDir = process.env.CHEST2_SHOTS;
    const a = await pg.evaluate(async()=>{ window.__d = null; chest1Play(__loot()).then(v=> window.__d = v); await new Promise(r=> setTimeout(r, 40));
      const r = document.querySelector('.fxv-chest2'), s = [...r.querySelectorAll('.c4-slot')], st = FX.V.chestState();
      const back = s.map(e=> +getComputedStyle(e.querySelector('.c2-back')).opacity), front = s.map(e=> +getComputedStyle(e.querySelector('.c2-front')).opacity);
      return {n: s.length, tiers: r.dataset.tiers, colors: new Set(s.map(e=> getComputedStyle(e).color)).size, back: back.join(','), front: Math.max(...front), plan: st.plan, role: r.getAttribute('role'), labels: s.map(e=> e.getAttribute('aria-label')).join('|'), list: r.querySelector('ul').getAttribute('role'), inert: [...document.body.children].filter(e=> e.inert && e !== r).length}; });
    ok(a.n === 8 && a.tiers === '31100000' && a.colors === 1 && a.back.split(',').every(x=> x === '1') && a.front === 0, `eight face-down slots, the rarest first, all Common grey before the climb (CHEST4) ${JSON.stringify([a.n, a.tiers, a.colors, a.back])}`);
    const f = a.plan.flips; const gaps = [7, 6, 5, 4].map(i=> f[i - 1] - f[i]);
    ok(gaps.every(g=> g >= 55 && g <= 65), `plain slots show 60 ms apart, lowest first (${gaps})`);
    ok(f[2] - f[3] >= 55 && f[1] - f[2] >= 105 && f[1] - f[2] <= 115 && f[0] - f[1] >= 600 && f[0] - f[1] <= 800, `rare slots a beat apart; the rarest last after a held breath ${f[0] - f[1]} ms`);
    ok(a.role === 'dialog' && a.list === 'list' && a.labels.includes('Egg') && a.inert > 0, 'a dialog with a readable list; the page behind is inert');
    if(shotDir) await pg.screenshot({path: path.join(shotDir, 'c2-facedown-390.png')});
    const mid = await pg.evaluate(t=>{ const st = FX.V.chestState(); st.anims.forEach(a=>{ a.pause(); a.currentTime = t; }); const s = [...document.querySelectorAll('.c4-slot')]; const o = {front: s.map(e=> +getComputedStyle(e.querySelector('.c2-front')).opacity > .9 ? 1 : 0).join('')}; st.anims.forEach(a=> a.play()); return o; }, f[3] + 100);
    if(shotDir) await pg.screenshot({path: path.join(shotDir, 'c2-roll-390.png')});
    ok(/^0{3}1{5}$/.test(mid.front), `mid-sequence: the plain slots are shown, the rare and the rarest not yet (${mid.front})`);
    await pg.evaluate(async()=>{ for(let k = 0; k < 3; k++){ const r = document.querySelector('.fxv-chest'); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); window.dispatchEvent(new PointerEvent('pointerup')); await new Promise(r=> setTimeout(r, 40)); } for(let k = 0; k < 200; k++){ const s = FX.V.chestState(); if(!s || s.anims[0].currentTime > s.plan.burst + 80) break; await new Promise(r=> setTimeout(r, 40)); } document.querySelector('.fxv-chest2').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); }); await pg.waitForTimeout(150); // 2027-01-02 (OPEN1): three taps open it, the next one skips
    const sk = await pg.evaluate(()=>{ const r = document.querySelector('.fxv-chest2'); return {front: [...r.querySelectorAll('.c2-front')].every(e=> +getComputedStyle(e).opacity === 1), sr: r.querySelector('.c2-sr').textContent, settled: r.classList.contains('is-settled'), timers: FX.V.chestState().timers}; });
    ok(sk.front && sk.settled && sk.sr.includes('Egg') && sk.sr.includes('Leaves +10'), `a tap skips to all revealed; the result is in a status line (${sk.sr})`);
    if(shotDir) await pg.screenshot({path: path.join(shotDir, 'c2-done-390.png')});
    await pg.waitForTimeout(500); await pg.evaluate(()=> document.querySelector('.fxv-chest2').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}))); await pg.waitForTimeout(500);
    const after = await pg.evaluate(STATE); ok(!after.open && after.inert === 0 && after.timers === 0 && !after.state, `a second tap closes it, nothing left (${JSON.stringify(after)})`);
    // keys
    for(const key of ['Enter', ' ', 'Escape']){
      await pg.evaluate(()=>{ chest1Play(__loot()); }); await pg.waitForTimeout(100); if(key !== 'Escape') await pg.evaluate(async()=>{ for(let k = 0; k < 3; k++){ const r = document.querySelector('.fxv-chest'); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); window.dispatchEvent(new PointerEvent('pointerup')); await new Promise(r=> setTimeout(r, 40)); } for(let k = 0; k < 200; k++){ const s = FX.V.chestState(); if(!s || s.anims[0].currentTime > s.plan.burst + 80) break; await new Promise(r=> setTimeout(r, 40)); } }); await pg.keyboard.press(key === ' ' ? 'Space' : key); await pg.waitForTimeout(100);
      const s1 = await pg.evaluate(()=> document.querySelector('.fxv-chest2').classList.contains('is-settled')); await pg.waitForTimeout(100); await pg.keyboard.press(key === ' ' ? 'Space' : key); await pg.waitForTimeout(600);
      ok(s1 && !(await pg.evaluate(STATE)).open, `${key === ' ' ? 'Space' : key}: skips, then closes`); }
    // hidden tab: all revealed at once (the game's own gate already skips the chest there; this is the function called directly)
    await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> true}); FX.V.chestSlots(__loot(), {level: 'high'}); });
    await pg.waitForTimeout(100); const hid = await pg.evaluate(()=>{ const r = document.querySelector('.fxv-chest2'); return !!r && r.classList.contains('is-settled'); }); ok(hid, 'a hidden tab: everything revealed at once');
    await pg.evaluate(()=>{ FX.V.chestStop(); delete document.hidden; });
    // Effects None: no chest at all
    await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); applyFxLevel(); });
    const none = await pg.evaluate(async()=> { const v = await chest1Play(__loot()); return {v, open: !!document.querySelector('.fxv-chest')}; }); ok(none.v === false && !none.open, 'Effects None: no chest, no animation');
    await pg.close();
    // reduced motion: a quick fade per slot, no flicker
    const rg = await open(true);
    const red = await rg.evaluate(async()=>{ chest1Play(__loot()); await new Promise(r=> setTimeout(r, 60)); const r = document.querySelector('.fxv-chest2'); const p = FX.V.chestState().plan; await new Promise(x=> setTimeout(x, p.settle + 150));
      return {level: r.dataset.level, done: [...r.querySelectorAll('.c2-front')].every(e=> +getComputedStyle(e).opacity === 1), flips: p.flips, scaleAnims: FX.V.chestState().anims.filter(a=> a.effect && a.effect.getKeyframes().some(k=> 'scale' in k || 'translate' in k)).length}; });
    ok(red.level === 'reduced' && red.done && red.scaleAnims === 0 && Math.max(...red.flips) < 1200, `reduced motion: a quick fade per slot, no motion, all shown within 1.2 s (${JSON.stringify(red)})`); await rg.close();
    // which fights open a chest
    const pg2 = await open(false);
    const r2 = await pg2.evaluate(()=>{ const won = {mode:'conquest', winner:1, conquestRewardEarned:{gold:200, dust:100}, rewardCardIds:[]};
      const flagged = {mapId:'m11', nodeId:'20-10', chest:true}, plain = {mapId:'m0', nodeId:'0-1'};
      return {flag: chest1ForMatch(Object.assign({}, won, {conquestNode: flagged})), plain: chest1ForMatch(Object.assign({}, won, {conquestNode: plain})), none: chest1ForMatch(won), dun: chest1ForMatch({mode:'conquest', dungeonOutcome:{won:true}}),
        slots: chest1ItemsOfMatch(won).slots === true, preview: (()=>{ const nd = CONQUEST_MAPS.flatMap(m=> m.nodes || []).find(x=> x.key === '20-10'); return !!(nd && nd.chest); })()}; });
    ok(r2.flag && !r2.plain && !r2.none && r2.dun && r2.slots && r2.preview, `only a node with chest:true (or a dungeon floor) opens a chest (${JSON.stringify(r2)})`);
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  }catch(e){ ok(false, 'threw ' + (e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `chest2: ${fail} of ${n} checks failed` : `chest2: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
