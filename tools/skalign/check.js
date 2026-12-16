#!/usr/bin/env node
// 2026-12-16 (package SKALIGN1): the Map cards panel's categories per main map, read inside the built page with the panel's own functions
// (ui19McSkillRows, ui28SkillMeet, ui19McEarlierSkillKeys, mapTableSet). Per map n: tbl = the sheet's skills, miss = sheet skills no card of the list
// carries (the panel's to add / Suggest New), early = skills carried here whose first sheet map is later (premier violated), rm = New! but not in the row.
//   node tools/skalign/check.js [maxMap=20] [--json]
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..', '..');
const MAXN = Number(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 20);
// known exceptions: not a pass, not a failure (owner's call pending). Fork premieres on Map 16 but is octopus-only (decision SKALIGN1-1)
const KNOWN = { 'ml:fork': 'SKALIGN1-1' };
async function run() {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof mapskPremiere === 'function' && typeof CONQUEST_MAPS !== 'undefined', null, { timeout: 120000 });
  const res = await p.evaluate(([MAXN, KNOWN]) => { const defs = getCardDefs(), ok = id => !!defs[id], maps = mainConquestMaps().map(mm => ({ id: mm.id, n: mapNumberOf(mm.id) })).filter(x => x.n != null && x.n >= 0).sort((a, b) => a.n - b.n);
    const prem = mapskPremiere(defs, ok).plan, premier = Object.fromEntries(prem); // the panel's own premiere map per skill (sheet rows + map keywords)
    return maps.filter(x => x.n <= MAXN).map(({ id, n }) => { const sec = mapPoolSections(id).find(s => s.key === 'cards'), ids = [...new Set((sec && sec.ids || []).filter(ok))];
      const rows = ui19McSkillRows(ids, defs).filter(r => ui28SkillMeet(r, defs, n).met), carried = new Set(rows.map(r => r.key)), tbl = [...mapTableSet(id)];
      const early = ui19McEarlierSkillKeys(id, defs, ok), carriers = k => rows.find(r => r.key === k).ids;
      return { n, id, name: (CONQUEST_MAPS.find(m => m.id === id) || {}).name, tbl, miss: tbl.filter(k => !carried.has(k) && !KNOWN[id + ':' + k]), waiting: tbl.filter(k => !carried.has(k) && KNOWN[id + ':' + k]).map(k => k + ' (waiting on ' + KNOWN[id + ':' + k] + ')'),
        before: [...carried].filter(k => premier[k] != null && premier[k] > n).map(k => k + '@' + premier[k] + ' [' + carriers(k).join(',') + ']'),
        rm: [...carried].filter(k => !early.has(k) && !tbl.includes(k)) }; }); }, [MAXN, KNOWN]); // rm: the panel's to-remove tiles (carried, New! here, on no sheet row of this map)
  await b.close(); return res;
}
run().then(res => { if (process.argv.includes('--json')) return console.log(JSON.stringify(res));
  res.forEach(r => console.log(`Map ${r.n} ${r.id} (${r.name}): sheet [${r.tbl.join(' ')}] | MISSING [${r.miss.join(' ')}] | BEFORE PREMIER [${r.before.join('; ')}] | TO REMOVE [${r.rm.join(' ')}]${r.waiting.length ? ' | WAITING [' + r.waiting.join('; ') + ']' : ''}`));
  console.log('missing total', res.reduce((s, r) => s + r.miss.length, 0), 'before total', res.reduce((s, r) => s + r.before.length, 0)); }).catch(e => { console.error(e); process.exit(1); });
