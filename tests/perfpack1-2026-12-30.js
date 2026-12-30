// 2026-12-30 (package PERFPACK1, owner C-1: laggy packs on a Mac): the pack screen's budget, as counts (timings: tests/e2e/pack_perf.py).
// While the opener is up, the page under it is not painted and runs no loop, and the pack's foil moves by transform only.
'use strict';
const L = require('../tools/modesweep/lib');
let bad = 0; const ok = (c, m)=>{ console.log((c ? '  ok ' : '  FAIL ') + m); if(!c) bad++; };
(async()=>{
  const {chromium} = L.pwLib();
  const b = await chromium.launch({args: ['--no-sandbox']}), s = await L.serve();
  const pg = await L.open(b, `http://127.0.0.1:${s.address().port}/index.html`, 1366, 768);
  await pg.evaluate(()=>{ playSubTab = 'conquest'; switchTab('play'); });
  await L.sleep(2000);
  const under = ()=> pg.evaluate(()=> document.getAnimations().filter(a=> a.animationName && a.playState === 'running' && document.getElementById('appWrap').contains(a.effect.target)).length);
  ok(await under() > 0, 'the map has loops of its own');
  await pg.evaluate(()=> grantFactionPack(myFactionPackId(), 1));
  await pg.waitForSelector('#poStrip', {timeout: 60000}); await L.sleep(800);
  ok(await under() === 0, 'opener up: no loop runs under it');
  ok(await pg.evaluate(()=> getComputedStyle(document.getElementById('appWrap')).visibility === 'hidden'), 'and the page under it is not painted');
  ok(await pg.evaluate(()=>{ const a = document.querySelector('.po2-foil').getAnimations()[0]; return !a || a.effect.getKeyframes().every(k=> !('backgroundPosition' in k)); }), 'the foil moves by transform');
  await pg.keyboard.press('Escape'); await L.sleep(300); await pg.keyboard.press('Escape'); await L.sleep(800);
  ok(await pg.evaluate(()=> document.getElementById('packOpenOverlay').hidden && getComputedStyle(document.getElementById('appWrap')).visibility === 'visible'), 'closed: the page is back');
  ok(await under() > 0, 'and its loops go on');
  await b.close(); s.close();
  console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
