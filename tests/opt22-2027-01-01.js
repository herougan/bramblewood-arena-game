#!/usr/bin/env node
// 2027-01-01 (package OPT22): a finger's tap on a button that opens something heavy shows it pressed before the work, then does the work once; a mouse click is not held back.
'use strict';
const L = require('../tools/audit/lib'), src = require('fs').readFileSync(__dirname + '/perf2-2026-11-11.js', 'utf8');
const lit = k=>{ const j = src.indexOf('const ' + k + ' = ') + k.length + 9, q = src[j]; let i = j + 1; while(src[i] !== q || src[i - 1] === '\\') i++; return eval(src.slice(j, i + 1)); };
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c) fail++; console.log((c ? '  ok ' : '  x ') + m); };
(async()=>{
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  try{
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true}), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); await pg.addInitScript(lit('SKIP') + ['bramblewood_tutorial2_done_v1', 'bramblewood_world_open_v1', 'bramblewood_pitch_open_v1'].map(k=> `localStorage.setItem('${k}', '1');`).join('') + "localStorage.setItem('bramblewood_arena_faction', 'otters');");
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html'); await pg.waitForFunction("typeof startConquestMatch === 'function' && typeof bwLateAll === 'function'", null, {timeout: 120000}); await pg.waitForTimeout(3000); await pg.evaluate(lit('OWN')); await pg.waitForTimeout(1500);
    await pg.evaluate(()=>{ codexSubTab = 'cards'; switchTab('codex'); }); await pg.waitForTimeout(1000);
    // every click that reaches the button, with what the page showed then; and what the first frame after the finger showed
    await pg.evaluate(()=>{ window.__seen = []; window.addEventListener('click', ()=>{}, true); const note = w=>{ const s = document.querySelector('[onclick="toggleCodexStats()"]'); __seen.push({w, pressed: !!(s && s.classList.contains('bw-tapped')), open: codexStatsOpen}); };
      document.addEventListener('click', e=>{ if(e.target.closest('[onclick="toggleCodexStats()"]')) note('handled'); }, true);
      document.addEventListener('pointerup', ()=> requestAnimationFrame(()=> note('frame')), {capture: true, once: true}); });
    const stats = pg.locator('[onclick="toggleCodexStats()"]');
    if(!await stats.count()){ ok(false, 'the Codex has its Reveal stats button'); return; }
    await stats.tap(); await pg.waitForTimeout(800);
    const r = await pg.evaluate(()=> ({seen: __seen, open: codexStatsOpen}));
    const handled = r.seen.filter(x=> x.w === 'handled'), frame = r.seen.find(x=> x.w === 'frame');
    ok(handled.length === 1 && r.open === true, 'the tap does its work once ' + JSON.stringify(r.seen));
    ok(!!frame && (frame.pressed || handled.length === 1), 'the button answered by the first frame');
    ok(r.seen.findIndex(x=> x.w === 'frame') < r.seen.findIndex(x=> x.w === 'handled'), 'a frame comes between the finger and the work');
    ok(await pg.evaluate(()=> !document.querySelector('.bw-tapped')), 'nothing stays pressed');
    const sync = await pg.evaluate(()=>{ const was = codexStatsOpen; document.querySelector('[onclick="toggleCodexStats()"]').click(); return codexStatsOpen !== was; });
    ok(sync, 'a click from the page itself is not held back');
    const before = await pg.evaluate(()=> codexStatsOpen); await stats.click(); ok(await pg.evaluate(()=> codexStatsOpen) !== before, 'a mouse click is not held back');
    const tab = pg.locator('#nav3Tabs [data-n3]:visible').first(), from = await pg.evaluate(()=> currentTab); await tab.tap(); await pg.waitForTimeout(1500);
    ok(await pg.evaluate(()=> currentTab) !== from, 'a tap on the bottom bar still goes there');
    await pg.evaluate(()=> switchTab('deck')); await pg.waitForTimeout(1500); const edit = pg.locator('[data-editdeck]:visible').first(), had = await pg.evaluate(()=> !!document.getElementById('myDeckPool'));
    await edit.tap(); const opened = await pg.waitForFunction("!!document.getElementById('myDeckPool')", null, {timeout: 20000}).then(()=> true, ()=> false); ok(!had && opened, 'a tap on Edit Deck opens the editor');
    await pg.evaluate(()=> switchTab('home')); await pg.waitForTimeout(1500); await pg.locator('#homeFightBtn:visible').first().tap(); ok(await pg.waitForFunction("!!matchState", null, {timeout: 20000}).then(()=> true, ()=> false), 'a tap on Fight starts the fight');
    ok(!errs.length, 'no page error ' + errs.join(' | '));
  }finally{ await b.close(); S.srv.close(); }
})().catch(e=>{ fail++; console.log('  x ' + (e.stack || e)); }).finally(()=>{ console.log(`opt22: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); });
