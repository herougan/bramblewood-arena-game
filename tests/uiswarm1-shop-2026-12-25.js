// 2026-12-25 (package UISWARM1-SHOP, CRIT2-4): at 390 the pack summary reads: tiles 100 px and up, names 9 px and up, no badge over a name, Done hit-tests itself.
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } };
(async ()=>{
  if(!fs.existsSync(EXE)){ console.log('uiswarm1-shop: browser part skipped (no Chromium)'); return; }
  const b = await require('playwright').chromium.launch({executablePath: EXE});
  try{
    const pg = await b.newPage({viewport: {width: 390, height: 844}});
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg.goto('file://' + path.join(ROOT, 'index.html'), {timeout: 90000}); await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 60000}); await pg.waitForTimeout(1500);
    await pg.evaluate(`(async()=>{ await ensureGroup('pack'); const d = getCardDefs(), ids = ['warren-scout','shell-drop-gull','water-vole','farm-dog','honey-bee']; openPackAnimation(getShopPacks()[0], [{results: ids.map((id, i)=> ({id, isNew: i < 2, seenNew: i === 0, bonusCopy: i === 2}))}]); })()`);
    await pg.waitForTimeout(500); await pg.keyboard.press('Escape'); await pg.waitForTimeout(2500);
    const r = await pg.evaluate(`(()=>{ const box = e=> e.getBoundingClientRect(), hit = (a, b)=> a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const cards = [...document.querySelectorAll('.po2-sum-card')], names = cards.map(c=> c.querySelector('.nm')), badges = [...document.querySelectorAll('.po2-sum-card :is(.po2-new-tag, .po2-x)')], done = document.getElementById('poDone'), d = box(done);
      return {w: Math.min(...cards.map(c=> box(c.querySelector('.card-tile')).width)), f: Math.min(...names.map(e=> parseFloat(getComputedStyle(e).fontSize))), badges: badges.length,
        over: badges.filter(x=> names.some(y=> hit(box(x), box(y)))).length, done: document.elementFromPoint(d.left + d.width / 2, d.top + d.height / 2) === done}; })()`);
    ok(r.w >= 100, 'summary tiles are at least 100 px (' + r.w + ')'); ok(r.f >= 9, 'names are at least 9 px (' + r.f + ')');
    ok(r.badges >= 3 && r.over === 0, 'no NEW / GET / xN badge over a name (' + r.over + ' of ' + r.badges + ')'); ok(r.done, 'Done hit-tests itself');
  } finally { await b.close(); }
})().then(()=>{ console.log(fail ? `uiswarm1-shop: ${fail} of ${n} FAILED` : `uiswarm1-shop: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log(e.stack); process.exit(1); });
