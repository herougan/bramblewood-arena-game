#!/usr/bin/env node
// 2026-12-24 (package MAPSK3, owner 12-24 11:51): every card that carries one of the given skill keys (any level, the Map cards panel's ux8CardSkillKeys),
// and everywhere it sits: main lists, Special lists and side lists by map number, skirmish decks (fight codes), first-clear cards (nodeFirstClearCardIds),
// its source. Read inside the built page (needs a fresh index.html).
//   node tools/mapsk3/carriers_2026_12_24.js thanatosis,dogfighter,... [out.json]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), KEYS = (process.argv[2] || '').split(',').filter(Boolean), OUT = process.argv[3];
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof MAP_FOCUS_SKILLS !== 'undefined' && typeof mpEntry === 'function', null, { timeout: 120000 });
  const res = await p.evaluate(KEYS => {
    const defs = getCardDefs(), mains = mainConquestMaps().filter(m => !m.reserved), lists = mains.map(m => ({ n: mapNumberOf(m.id), id: m.id, e: mpEntry(m.id) }));
    const decks = {}, fc = {};
    CONQUEST_MAPS.forEach(m => (m.nodes || []).forEach(nd => { const code = skirmishCode(m.id, nd.key) || (m.id + ':' + nd.key);
      Object.entries(nd.deck || {}).forEach(([k, v]) => (decks[k] = decks[k] || []).push(code + 'x' + v + ((nd.leaders || []).includes(k) ? '(leader)' : '')));
      let f = []; try { f = nodeFirstClearCardIds(m.id, nd.key) || []; } catch (e) {} f.forEach(c => (fc[c] = fc[c] || []).push(code)); }));
    const out = {};
    KEYS.forEach(K => { out[K] = Object.keys(defs).filter(c => { const d = defs[c]; if (!d || d.token || d.test) return false; try { return ux8CardSkillKeys(d).some(x => x.key === K); } catch (e) { return false; } }).map(c => {
      const d = defs[c], o = { id: c, name: d.name, rarity: d.rarity, cost: d.cost, atk: d.attack, hp: d.health, lvl: (ux8CardSkillKeys(d).find(x => x.key === K) || {}).lvl, skills: ux8CardSkillKeys(d).map(x => x.key + (x.lvl ? '@L' + x.lvl : '')).join(' '),
        source: d.source ? (d.source.kind + ':' + (d.source.id || d.source.map || d.source.tier || '') + (d.source.node ? ':' + d.source.node : '')) : '', unattainable: !!d.unattainable, pool: [], special: [], submaps: [], decks: decks[c] || [], firstClear: fc[c] || [] };
      lists.forEach(l => { if ((l.e.cards || []).includes(c)) o.pool.push(l.n); if ((l.e.special || []).includes(c)) o.special.push(l.n); Object.entries(l.e.submaps || {}).forEach(([k, v]) => { if (v.includes(c)) o.submaps.push(l.n + ':' + k); }); });
      return o; }); });
    return out;
  }, KEYS);
  await b.close();
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1) + '\n');
  Object.entries(res).forEach(([k, l]) => { console.log('== ' + k + ' (' + l.length + ')');
    l.forEach(o => console.log(`  ${o.id} [${o.rarity} ${o.cost}c ${o.atk}/${o.hp}${o.lvl ? ' from L' + o.lvl : ''}] {${o.skills}} src ${o.source}${o.unattainable ? ' UNATT' : ''} | pool ${o.pool.join(',')} | special ${o.special.join(',')} | sub ${o.submaps.join(',')} | decks ${o.decks.join(' ')} | fc ${o.firstClear.join(' ')}`)); });
})().catch(e => { console.error(e); process.exit(1); });
