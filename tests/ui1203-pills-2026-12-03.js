#!/usr/bin/env node
// 2026-12-03 (package UI1203, owner 00:55 / 00:59): the pills on a board card's top edge (status chips) and bottom edge (context pips) stay
// centred on their edge whatever pips or statuses come and go, and every page of the 3-by-3 pip paging (4, 5, 6, 7 pips) is centred, not left-aligned.
// Also: a map with art/grounds/<id>.png stands on it (bfg class), another map keeps its angled floor. Browser at 390 and 1366.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
ok(/\.badges \.badge-cycle\.is-gone\{display:none/.test(tpl), 'a short pip page drops its empty slots');
ok(!/waitbadge ~ \.badges-bottom\.status-chips\{left:/.test(tpl), 'the status strip does not slide for the Wait clock');
ok(/^## 2026-12-03 Package UI1203/m.test(fs.readFileSync(path.join(ROOT, 'docs', 'CHANGELOG.md'), 'utf8')), 'CHANGELOG entry');
(async()=>{
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return done(); } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return done(); }
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const SHOT = process.env.UI1203_SHOTS ? path.join(ROOT, 'tests', 'out', 'screens', 'ui1203') : '';
  if(SHOT) fs.mkdirSync(SHOT, {recursive: true});
  const b = await pw.chromium.launch({executablePath: EXE}); const errs = [];
  // 2026-12-23 (TESTFIX1223): PIPS5's .badge-pill (a live Diurnal) is a drawn pip too; a Wet unit's strip holds only its hidden chip
  const MEASURE = `(()=>{ const bc = [...document.querySelectorAll('#rowMine .board-card')].find(e=> e.querySelector('.card-tile')), t = bc.querySelector('.card-tile'), T = t.getBoundingClientRect();
    const cx = e=>{ const r = e.getBoundingClientRect(); return r.left + r.width / 2; };
    const strip = t.querySelector('.status-chips'), pills = t.querySelector('.badges');
    const kids = (el, sel)=> [...el.querySelectorAll(sel)].filter(k=> getComputedStyle(k).display !== 'none' && k.getBoundingClientRect().width && !k.classList.contains('is-empty'));
    const union = els=>{ if(!els.length) return null; const l = Math.min(...els.map(e=> e.getBoundingClientRect().left)), r = Math.max(...els.map(e=> e.getBoundingClientRect().right)); return (l + r) / 2; };
    const shownPips = pills ? (pills.classList.contains('has-cycle') ? [...pills.querySelectorAll('.bc-item.is-shown:not(.is-empty), :scope > .badge-pill')] : [...pills.children]) : []; // the pips drawn, not the empty slots around them
    const pipCx = shownPips.length ? union(shownPips) : null;
    const chipCx = strip ? union([...strip.children].filter(k=> getComputedStyle(k).display !== 'none')) : null;
    return {tile: T.left + T.width / 2, strip: strip ? cx(strip) : null, chips: chipCx, pills: pills ? cx(pills) : null, pips: pipCx, nPips: shownPips.length, cyc: pills ? pills.classList.contains('has-cycle') : false}; })()`;
  try{
    for(const [w, h, mobile] of [[390, 844, true], [1366, 768, false]]){
      const ctx = await b.newContext({viewport:{width:w, height:h}, isMobile:mobile, hasTouch:mobile}); const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil:'domcontentloaded', timeout:120000}); await pg.waitForTimeout(2500);
      await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); playSubTab='arena'; switchTab('play'); startMatch('ai'); 1");
      await pg.waitForTimeout(1500); await pg.evaluate("document.querySelectorAll('.vs-screen').forEach(e=> e.click()); 1"); await pg.waitForTimeout(1500);
      await pg.evaluate(`(()=>{ const m = matchState, E = m.engine, P = m.players[1]; E.allBoardCards(P).slice().forEach(c=>{ c.hp = 0; }); E.removeDeadCards(m.players, m.sideOf, {}, m.stats, []);
        const defs = getCardDefs(), id = Object.keys(defs).find(i=> !defs[i].token && !defs[i].hidden && (defs[i].attack||0) >= 2 && (defs[i].health||0) >= 4 && defs[i].art && !defs[i].cardType && !defs[i].leader);
        window.__id = id; window.__eff = JSON.parse(JSON.stringify(defs[id].effects || {})); E.debugSpawnCard(m.players, m.sideOf, 1, id, 0, m.stats, []);
        window.__c = E.allBoardCards(P)[0]; window.__c.wait = 0; E.setField(null); renderPlay(); 1; })()`);
      await pg.addStyleTag({content: '[class^="coach-"], .coach-tip, .coach-pointer, .coach-spotlight, .coach-shield{display:none !important;}'});
      const setPips = async k=>{ await pg.evaluate(`(()=>{ // abilityBadges is wrapped: the board card gets ${k} extra chip skills
        if(!window.__ab){ window.__ab = abilityBadges; abilityBadges = (d, o)=> window.__fx && o && o.live && o.compact ? window.__ab(Object.assign({}, d, {effects: Object.assign({}, d.effects, window.__fx)}), o) : window.__ab(d, o); }
        const fx = {}; CHIP_FALLBACK_SKILLS.filter(s=> window.__ab({id:'x', name:'x', effects:{[s]:1}}, {compact:true, live:{wait:0}}) !== '').slice(0, ${k}).forEach(s=> fx[s] = 1); window.__fx = fx; document.querySelectorAll('#rowMine .board-card').forEach(e=> e.remove()); renderPlay(); 1; })()`); await pg.waitForTimeout(1000); };
      const near = (a, c, m)=> ok(a != null && Math.abs(a - c) <= 1, `${w}: ${m} (off by ${a == null ? 'n/a' : (a - c).toFixed(2)})`);
      // status chips on the top edge: 1..7 statuses, with and without the Wait clock
      for(const [wait, label] of [[0, 'no clock'], [2, 'Wait clock']]) for(const [name, js] of [['1', 'c.poison=1'], ['3', 'c.poison=3;c.bleed=1;c.asleep=2'], ['4', 'c.poison=3;c.bleed=2;c.asleep=2;c.frozen=1'], ['7', 'c.poison=12;c.bleed=3;c.asleep=2;c.frozen=1;c.scar=2;c.exposed=2;c.corrode=1'], ['0', 'c.poison=0;c.bleed=0;c.asleep=0;c.frozen=0;c.scar=0;c.exposed=0;c.corrode=0']]){
        await pg.evaluate(`(()=>{ const c = window.__c; c.wait = ${wait}; ${js}; renderBoard(); 1; })()`); await pg.waitForTimeout(700);
        const r = await pg.evaluate(MEASURE); if(r.strip != null){ near(r.strip, r.tile, `status strip centred (${name} statuses, ${label})`); if(r.chips != null) near(r.chips, r.tile, `status chips centred (${name} statuses, ${label})`); } }
      // the Wait clock with 2, 3 and 5 statuses: no chip within 2 px of the clock (a shot at 390 of the 3-chip case)
      for(const [nm, js] of [['2', 'c.poison=3;c.bleed=1'], ['3', 'c.poison=3;c.bleed=2;c.asleep=2'], ['5', 'c.poison=3;c.bleed=2;c.asleep=2;c.frozen=1;c.scar=2']]){
        await pg.evaluate(`(()=>{ const c = window.__c; c.poison = 0; c.bleed = 0; c.asleep = 0; c.frozen = 0; c.scar = 0; c.wait = 2; ${js}; renderBoard(); 1; })()`); await pg.waitForTimeout(700);
        const g = await pg.evaluate(`(()=>{ const t = [...document.querySelectorAll('#rowMine .board-card')].find(e=> e.querySelector('.card-tile')).querySelector('.card-tile'), wb = t.querySelector('.waitbadge'), s = t.querySelector('.status-chips'); if(!wb || !s) return null;
          const W = wb.getBoundingClientRect(); return Math.min(...[...s.children].filter(k=> getComputedStyle(k).display !== 'none').map(k=>{ const c = k.getBoundingClientRect(); return Math.max(W.left - c.right, c.top - W.bottom, W.top - c.bottom, c.left - W.right); })); })()`);
        ok(g != null && g >= 2, `${w}: Wait clock and ${nm} statuses: gap chip to clock ${g == null ? 'n/a' : g.toFixed(1)} px >= 2`);
        if(SHOT && w === 390 && nm === '3') await pg.screenshot({path: path.join(SHOT, 'clock-3chips-390.png'), clip:(await pg.evaluate(`(()=>{ const r = [...document.querySelectorAll('#rowMine .board-card')].find(e=> e.querySelector('.card-tile')).getBoundingClientRect(); return {x: Math.max(0, r.left - 50), y: Math.max(0, r.top - 30), width: r.width + 100, height: r.height + 60}; })()`))}); }
      await pg.evaluate(`(()=>{ const c = window.__c; c.wait = 0; renderBoard(); 1; })()`);
      // context pips on the bottom edge: 4..7 pips; the 3-by-3 paging shows every page, each centred
      for(const k of [2, 4, 5, 6, 7]){
        await setPips(k); const first = await pg.evaluate(MEASURE); if(!first.cyc){ near(first.pips, first.tile, `${k} pips: one row centred`); continue; }
        const pages = await pg.evaluate(`document.querySelector('#rowMine .board-card .badges.has-cycle .badge-cycle').querySelectorAll(':scope > .bc-item').length`);
        for(let p = 0; p < pages; p++){
          await pg.evaluate(`(()=>{ document.querySelectorAll('#rowMine .board-card .badge-cycle').forEach(el=>{ const it = el.querySelectorAll(':scope > .bc-item'); it.forEach((x, i)=> x.classList.toggle('is-shown', i === ${p})); el.classList.toggle('is-gone', it[${p}].classList.contains('is-empty')); }); 1; })()`); await pg.waitForTimeout(900);
          const r = await pg.evaluate(MEASURE); near(r.pips, r.tile, `${k} pips, page ${p + 1} of ${pages} centred (${r.nPips} slots)`);
          if(SHOT && k === 5 && p === 1) await pg.screenshot({path: path.join(SHOT, `pips-5-page2-${w}.png`), clip:(await pg.evaluate(`(()=>{ const r = document.querySelector('#rowMine .board-card .card-tile').getBoundingClientRect(); return {x: Math.max(0, r.left - 60), y: Math.max(0, r.top - 30), width: r.width + 120, height: r.height + 70}; })()`))}); }
      }
      await ctx.close();
    }
    // the floor: a map with a ground wears bfg, one without keeps the angled floor
    const ctx = await b.newContext({viewport:{width:390, height:844}}); const pg = await ctx.newPage(); await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil:'domcontentloaded', timeout:120000}); await pg.waitForTimeout(2000);
    const cls = await pg.evaluate(`['m1','mb','mu','md','m3'].map(id=> [id, art19Cls(id, {})])`);
    for(const [id, c] of cls){ const has = fs.existsSync(path.join(ROOT, 'art', 'grounds', id + '.png')); ok(/\bbfg\b/.test(c) === has, `map ${id}: ${has ? 'top-down ground' : 'old floor'} (${c.trim()})`); }
    await ctx.close();
  }catch(e){ ok(false, 'browser: ' + e.message); }
  await b.close(); ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | ')); done();
})();
function done(){ console.log(fail ? `ui1203: ${fail} failed of ${n}` : `ui1203: ${n} checks passed`); process.exit(fail ? 1 : 0); }
