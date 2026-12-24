#!/usr/bin/env node
// 2026-12-24 (package MAPSK3; the MAPRM2-CARDS review asked for it): the cards the To remove tiles and skalign do not read (Special lists, side-map
// lists, first-clear cards, CPU decks and leaders), each skill it shows at that place (the panel's ui28SkillMeet at that map's number) whose premiere
// (mapskPremiere's plan: the sheet rows plus map keywords) is a later map. A side map counts at the number it opens at (mapUnlockNumberOf).
// Needs a fresh index.html.   node tools/mapsk3/handcheck_2026_12_24.js [maxMap=49] [--json]
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..', '..');
const MAXN = Number(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 49);
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof mapskPremiere === 'function' && typeof CONQUEST_MAPS !== 'undefined', null, { timeout: 120000 });
  const res = await p.evaluate(MAXN => {
    const defs = getCardDefs(), ok = id => !!defs[id], prem = Object.fromEntries(mapskPremiere(defs, ok).plan), out = [];
    const check = (ids, n, where) => { [...new Set(ids)].filter(ok).forEach(id => ui19McSkillRows([id], defs).filter(r => ui28SkillMeet(r, defs, n).met).forEach(r => { if (prem[r.key] != null && prem[r.key] > n) out.push({ n, where, card: id, skill: r.key, premiere: prem[r.key] }); })); };
    CONQUEST_MAPS.forEach(m => { if (m.reserved || m.id === 'mtut' || m.id === 'mtut12') return; const top = m.sub ? m.parent : m.id, n = m.sub ? (mapUnlockNumberOf(m.id) || mapNumberOf(top)) : mapNumberOf(top); if (n == null || n > MAXN) return;
      if (!m.sub) { let secs = []; try { secs = mapPoolSections(m.id); } catch (e) { } secs.filter(s => s.key !== 'cards').forEach(s => check(s.ids || [], n, m.id + ' list ' + s.key)); }
      (m.nodes || []).forEach(nd => { const code = skirmishCode(m.id, nd.key) || nd.key; let fc = []; try { fc = nodeFirstClearCardIds(m.id, nd.key) || []; } catch (e) { }
        check(fc, n, code + ' first clear'); check(Object.keys(nd.deck || {}), n, code + ' deck'); check(nd.leaders || [], n, code + ' leader'); }); });
    return out; }, MAXN);
  await b.close();
  if (process.argv.includes('--json')) return console.log(JSON.stringify(res));
  res.sort((x, y) => x.n - y.n || x.where.localeCompare(y.where)).forEach(r => console.log(`Map ${r.n} ${r.where}: ${r.card} shows ${r.skill} (premiere Map ${r.premiere})`));
  console.log('total', res.length);
})().catch(e => { console.error(e); process.exit(1); });
