#!/usr/bin/env node
// 2026-12-31 (package OPT20): work a player waits for, taken out of a fight and of the music.
//   1. a piece of music laid out in slices (5 ms, then the page's turn) is the same piece, sample by sample, as laid out in one go; no slice keeps the page long
//   2. the fight's parked buttons (layouts A and C) are not fitted: no measuring; layout B still fits its row
'use strict';
const L = require('../tools/audit/lib');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c) fail++; console.log((c ? '  ok ' : '  x ') + m); };
(async()=>{
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  try{
    const pg = await b.newPage({viewport: {width: 390, height: 844}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); await pg.addInitScript(L.INIT);
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html'); await pg.waitForFunction("typeof startConquestMatch === 'function' && typeof bwLateAll === 'function'", null, {timeout: 120000}); await pg.evaluate(()=> bwLateAll().then(()=> 1));
    const r = await pg.evaluate(async()=>{ await ensureGroup('sound3'); await Music2.wait;
      const key = Object.keys(SONGBOOK).find(k=> Music2.arrange(k, true).sting) || Object.keys(SONGBOOK)[0], turns = {n: 0}, st = window.setTimeout; window.setTimeout = function(f, ms){ if(ms === 4) turns.n++; return st.apply(window, arguments); };
      const go = async whole=>{ if(whole) Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> true}); const x = await Music2.render(key, {lite: true, sr: 16000}); if(whole) delete document.hidden; return x; };
      const a = await go(false), sliced = turns.n, c = await go(true); window.setTimeout = st; let diff = 0; for(let ch = 0; ch < 2; ch++){ const p = a.buf.getChannelData(ch), q = c.buf.getChannelData(ch); if(p.length !== q.length) diff = 9; for(let k = 0; k < p.length; k++) diff = Math.max(diff, Math.abs(p[k] - q[k])); }
      return {key, events: a.events, sliced, whole: turns.n - sliced, diff}; });
    ok(r.diff < 1e-6 && r.whole === 0, `${r.key} (${r.events} notes): in ${r.sliced} extra turns the same samples as in one go (largest difference ${r.diff})`);
    await pg.evaluate(()=>{ switchTab('play'); document.getElementById('view-play').insertAdjacentHTML('beforeend', '<div class="top-play-row"><div class="top-right-stack"><div class="top-row-controls"><button class="btn small">x</button></div></div></div>'); });
    const f = await pg.evaluate(()=>{ const row = document.querySelector('#view-play .top-row-controls'), d = document.documentElement, was = d.dataset.layout, go = l=>{ d.dataset.layout = l; fitTopRowControls._memo = null; fitTopRowControls(); return !!fitTopRowControls._memo; }; const A = go('A'), C = go('C'), B = go('B'); d.dataset.layout = was; fitTopRowControls(); return {A, B, C, was, there: !!row}; });
    ok(f.there && !f.A && !f.C && f.B, 'the row is fitted in layout B only ' + JSON.stringify(f)); ok(!errs.length, 'no page error ' + errs.join(' | '));
  }finally{ await b.close(); S.srv.close(); }
})().catch(e=>{ fail++; console.log('  x ' + (e.stack || e)); }).finally(()=>{ console.log(`opt20: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); });
