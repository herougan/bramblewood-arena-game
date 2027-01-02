#!/usr/bin/env node
// 2027-01-02 (SETZ1, owner 18:24): in a fight nothing of the hand, the deck or the bar lies over the open Settings; the swords and the heart take at most 31% of a card (41% on a small one).
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), L = require('../tools/audit/lib.js'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const src = fs.readFileSync(path.join(ROOT, 'tests/cd1-2026-12-14.js'), 'utf8'), lit = k=>{ const i = src.indexOf('const ' + k + ' = ') + k.length + 9, q = src[i]; let e = i + 1; while(src[e] !== q || src[e - 1] === '\\') e++; let s = src.slice(i, e + 1); if(k === 'SKIP' || k === 'OWNJS') s = src.slice(i, src.indexOf(';\n', e)); return (0, eval)(s); };
(async()=>{
  let b, srv, port; try{ const s = await L.serve(); srv = s.srv; port = s.port; b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + String(e).slice(0, 80) + ')'); process.exit(0); }
  try{ for(const [w, h] of [[390, 844], [820, 1180], [1366, 768]]){ const pg = await b.newPage({viewport: {width: w, height: h}}); await pg.addInitScript(lit('SKIP')); await pg.goto(`http://127.0.0.1:${port}/index.html`); await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(lit('OWNJS')); await pg.evaluate(lit('OPEN')); await pg.waitForTimeout(1500);
    const r = await pg.evaluate(async ()=>{ const big = [...document.querySelectorAll('.board-card .card-tile, #handStrip .card-tile')].map(t=> [t.offsetWidth, Math.max(...[...t.querySelectorAll('.stats .atk, .stats .hp')].map(e=> e.offsetWidth))]).filter(([a, s])=> s > a * (a <= 84 ? .41 : .31)); document.getElementById('settingsBtnHud').click(); await new Promise(r=> setTimeout(r, 700));
      const p = document.getElementById('settingsPanelHud'), q = p.getBoundingClientRect(), over = new Set(); for(let y = q.top + 6; y < Math.min(q.bottom, innerHeight) - 6; y += 12) for(let x = q.left + 6; x < q.right - 6; x += 12){ const e = document.elementFromPoint(x, y); if(e && !p.contains(e)) over.add((e.closest('[id]') || {}).id); } return {open: !p.hidden, over: [...over], big}; });
    ok(r.open && !r.over.length, `${w}: nothing lies over Settings: ` + r.over.join()); ok(!r.big.length, `${w}: the symbols leave the picture room: ` + JSON.stringify(r.big.slice(0, 3))); await pg.close(); } }
  finally{ await b.close(); srv.close(); }
  console.log(fail ? `setz1: FAIL ${fail}/${n}` : `setz1: all ${n} passed`); process.exit(fail ? 1 : 0);
})();
