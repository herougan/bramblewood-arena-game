#!/usr/bin/env node
// 2026-12-18 (package UIUX1-B): the icon bar + filter sheet, piloted on Codex cards. Icons have aria-label and a 44 px box; a 450 ms long press shows the label; the funnel shows a count badge;
// the first screen holds <= 8 worded controls at 390 and no row has more than 3 text chips (sheets open included); the rarity ladder is in rank order; Clear and "Show n cards" work.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), C = require('../tools/ui/chips.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
(async()=>{
  const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  for(const k of ['search', 'sort', 'filters', 'show', 'clear']) ok(tx.includes(`"ui.uiux1b-${k}"`), 'text key ' + k);
  for(const c of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']) ok(!!JSON.parse(fs.readFileSync(path.join(ROOT, 'lang/' + c + '.json'), 'utf8'))['Show {n} cards'], 'pack ' + c);
  const errs = [];
  for(const w of [390, 1366]){
    await C.session(w, "switchTab('codex')", async pg=>{
      pg.on('pageerror', e=> errs.push(String(e)));
      const icons = await pg.evaluate(()=> [...document.querySelectorAll('#view-codex .ib-btn')].map(b=>{ const r = b.getBoundingClientRect(); return {k: b.dataset.ib, l: b.getAttribute('aria-label'), t: b.title, w: Math.round(r.width), h: Math.round(r.height)}; }));
      ok(icons.map(i=> i.k).join() === 'search,sort,filters,more', `${w}: four icons in order (${icons.map(i=> i.k)})`);
      icons.forEach(i=> ok(i.l && i.t && i.w >= 44 && i.h >= 44, `${w}: ${i.k} has label, title, 44 px (${i.w}x${i.h})`));
      const rungs = await pg.evaluate(()=> [...document.querySelectorAll('.cx-rung')].map(b=> b.dataset.rung));
      const order = await pg.evaluate(()=> RARITY_DEFS.map(r=> r.key));
      ok(rungs.length >= 5 && rungs.every((k, i, a)=> !i || order.indexOf(a[i - 1]) < order.indexOf(k)), `${w}: rarity gems in rank order (${rungs.length})`);
      const m = await C.measure(pg, '#view-codex'); ok(m.worded <= 8 && m.maxRow <= 3, `${w}: first screen ${m.worded} worded, longest row ${m.maxRow} (${m.items})`);
      ok(await pg.evaluate(()=> document.querySelectorAll('#view-codex .cx-tab[aria-label]').length >= 4 && document.querySelectorAll('#view-codex .cx-tab > span').length === 1), `${w}: section tabs are icons, one labelled`);
      // long press shows the label bubble and does not click
      const s = await pg.$('[data-ib="search"]'), bb = await s.boundingBox(); await pg.mouse.move(bb.x + 20, bb.y + 20); await pg.mouse.down(); await pg.waitForTimeout(600);
      ok(await pg.evaluate(()=> !!document.querySelector('.ib-bubble')), `${w}: long press shows the label`);
      await pg.mouse.up(); await pg.waitForTimeout(100); ok(!(await pg.evaluate(()=> document.querySelector('.ib-bar').classList.contains('ib-search-open'))), `${w}: long press does not open search`);
      await s.click(); ok(await pg.evaluate(()=> document.querySelector('.ib-bar').classList.contains('ib-search-open')), `${w}: tap opens the search field`); await s.click();
      // filters sheet
      ok(!(await pg.$('#cxFiltersToggle .ib-badge')), `${w}: no badge with no filters`);
      await pg.click('[data-ib="filters"]'); await pg.waitForTimeout(400);
      const sm = await C.measure(pg, '.bw-sheet'); ok(sm.maxRow <= 3, `${w}: filter sheet longest row ${sm.maxRow}`);
      ok(await pg.evaluate(()=> /Show \d+ cards/.test(document.querySelector('.bws-actions .primary').textContent)), `${w}: Show n cards button`);
      await pg.selectOption('#cxRarity', 'rare'); await pg.waitForTimeout(300);
      ok(await pg.evaluate(()=> codexFilter.rarity === 'rare'), `${w}: the moved select still filters`);
      ok(await pg.evaluate(()=> !!document.querySelector('#cxFiltersToggle .ib-badge, #cxFiltersToggle .cx-fcount')), `${w}: badge shows with a filter on`);
      ok(await pg.evaluate(()=> document.querySelector('.cx-rung[data-rung="rare"]').getAttribute('aria-pressed') === 'true'), `${w}: the ladder follows the sheet`);
      await pg.click('.bws-actions .ghost'); await pg.waitForTimeout(300);
      ok(await pg.evaluate(()=> codexFilter.rarity === '' && document.getElementById('cxRarity').value === ''), `${w}: Clear empties the filters`);
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
      ok(await pg.evaluate(()=> !!document.getElementById('codexToolbar').contains(document.getElementById('cxRarity'))), `${w}: controls go home when the sheet closes`);
      await pg.click('.cx-rung[data-rung="rare"]'); ok(await pg.evaluate(()=> codexFilter.rarity === 'rare'), `${w}: a gem sets the rarity`);
      for(const k of ['sort', 'more']){ await pg.click(`[data-ib="${k}"]`); await pg.waitForTimeout(300); const r = await C.measure(pg, '.bw-sheet'); ok(r.maxRow <= 3, `${w}: ${k} sheet longest row ${r.maxRow}`); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); }
    });
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2));
  console.log(fail ? `uiux1b: ${fail} failed of ${n}` : `uiux1b: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
