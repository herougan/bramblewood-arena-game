#!/usr/bin/env node
// 2026-12-24 (package MAPRM2; the owner's view is Admin Mode, ADMIN=1, whose tiles count each map's Yes picks, not its list; owner 02:28: "I see skills that you want rmeoved from maps"): the game's own To remove tiles (the Map cards window's
// .is-focus-remove) of every main map, with the cards carrying each skill and where each card sits. Needs a fresh index.html.
//   node tools/maprm2_list_2026_12_24.js [out.json]   default docs/balance/maprm2/to-remove.json
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2] || path.join(ROOT, 'docs', 'balance', 'maprm2', 'to-remove.json');
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof MAP_FOCUS_SKILLS !== 'undefined' && typeof mpEntry === 'function', null, { timeout: 120000 });
  await p.evaluate(a => { window.__adm = a; }, !!process.env.ADMIN);
  const res = await p.evaluate(async () => {
    await ensureGroup('admin'); // 2026-12-31 (OPT1): the admin tables and the Map cards window are files of their own
    const admin = !!window.__adm; adminModeEnabled = admin;
    const defs = getCardDefs(), mains = mainConquestMaps().filter(m => !m.reserved), ids = l => (l || []).filter(i => defs[i]);
    const lists = mains.map(m => ({ n: mapNumberOf(m.id), id: m.id, e: mpEntry(m.id) }));
    const decks = {}, rewards = {};
    CONQUEST_MAPS.forEach(m => (m.nodes || []).forEach(nd => { const at = { n: mapNumberOf(m.id), map: m.id, node: nd.key };
      Object.entries(nd.deck || {}).forEach(([k, v]) => (decks[k] = decks[k] || []).push(Object.assign({ n2: v }, at)));
      const skip = { deck: 1, leaders: 1, showcase: 1 }; Object.entries(nd).forEach(([key, val]) => { if (skip[key] || !/reward|drop|firstClear|card/i.test(key)) return; const t = JSON.stringify(val || ''); Object.keys(defs).forEach(c => { if (t.includes('"' + c + '"')) (rewards[c] = rewards[c] || []).push(Object.assign({ key }, at)); }); }); }));
    const sits = c => { const d = defs[c], o = { yesOn: lists.filter(x => admin && ui47YesList(x.id).includes(c)).map(x => x.n), pool: [], submaps: [], special: [], decks: decks[c] || [], rewards: rewards[c] || [], source: d.source || null };
      lists.forEach(l => { if ((l.e.cards || []).includes(c)) o.pool.push(l.n); Object.entries(l.e.submaps || {}).forEach(([k, v]) => { if (v.includes(c)) o.submaps.push(l.n + ':' + k); }); if ((l.e.special || []).includes(c)) o.special.push(l.n); });
      return o; };
    return lists.map((l, i) => { pk1OpenMapCards(l.id);
      const rm = [...document.querySelectorAll('#ui19McSkills .is-focus-remove')].map(li => li.dataset.ui19Skill); const o = document.getElementById('pk1MapCardsOverlay'); if (o) o.remove();
      return { n: l.n, id: l.id, name: mains[i].name, focus: MAP_FOCUS_SKILLS[l.n] || [], special: MAP_SPECIAL_SKILL_NAMES[l.n] || [],
        yes: admin ? ui47YesList(l.id) : null, remove: rm.map(k => ({ key: k, name: codexSkillName(k), cards: ids(admin ? ui47YesList(l.id) : l.e.cards).filter(c => ux8CardSkillKeys(defs[c]).some(x => x.key === k)).map(c => Object.assign({ id: c }, sits(c))) })) }; });
  });
  await b.close();
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify({ _about: 'MAPRM2: the game\'s To remove tiles per main map (tools/maprm2_list_2026_12_24.js)', maps: res }, null, 1) + '\n');
  res.filter(m => m.remove.length).forEach(m => console.log(m.n, m.id, m.remove.map(r => r.name + '[' + r.cards.map(c => c.id).join(',') + ']').join('; ')));
  console.log('maps', res.length, 'with To remove', res.filter(m => m.remove.length).length, 'tiles', res.reduce((s, m) => s + m.remove.length, 0), 'cards', new Set([].concat(...res.map(m => [].concat(...m.remove.map(r => r.cards.map(c => m.n + c.id)))))).size);
})().catch(e => { console.error(e); process.exit(1); });
