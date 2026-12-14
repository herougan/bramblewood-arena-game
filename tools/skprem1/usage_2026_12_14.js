#!/usr/bin/env node
// 2026-12-14 (package SKPREM1): where a card is used, read inside the built game: its source (reward / pack / starter), the map lists holding it
// (main and submap), the fights whose deck, leaders or showcase hold it, the first-clear rewards it is, and the PRO decks (canonical/pro-skirmishes.json).
// Feeds the move / redesign plan (a card moved to a later map leaves these behind).
//   node tools/skprem1/usage_2026_12_14.js <id> [<id> ...] | --violators [assign.json]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let ids = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (process.argv.includes('--violators')) { const A = JSON.parse(fs.readFileSync(ids[0] || path.join(ROOT, 'docs/design/skprem1/assign.json'), 'utf8')); ids = A.cards.filter(c => c.violations.length).map(c => c.id); }
const PRO = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'pro-skirmishes.json'), 'utf8'));
const proUse = id => { const out = []; const walk = (o, where) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach((x, i) => walk(x, where)); return; }
  if (o.deck && typeof o.deck === 'object' && !Array.isArray(o.deck) && o.deck[id]) out.push(o.key || o.id || where); else if (Array.isArray(o.deck) && o.deck.includes(id)) out.push(o.key || o.id || where);
  Object.entries(o).forEach(([k, v]) => { if (k !== 'deck') walk(v, k); }); }; walk(PRO.maps, ''); return [...new Set(out)]; };
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof mpEntry === 'function' && typeof CONQUEST_MAPS !== 'undefined', null, { timeout: 120000 });
  const res = await p.evaluate(ids => { const defs = getCardDefs();
    const lists = {}; Object.keys((MAP_POOLS_BASE || {}).maps || {}).forEach(mid => { const n = mapNumberOf(mid), e = mpEntry(mid);
      (e.cards || []).forEach(c => (lists[c] = lists[c] || []).push(String(n == null ? mid : n)));
      Object.entries(e.submaps || {}).forEach(([sm, l]) => (l || []).forEach(c => (lists[c] = lists[c] || []).push((n == null ? mid : n) + '/' + sm)));
      (e.special || []).forEach(c => (lists[c] = lists[c] || []).push((n == null ? mid : n) + '*')); });
    return ids.map(id => { const d = defs[id]; if (!d) return { id, missing: true }; const fights = [];
      CONQUEST_MAPS.forEach(m => (m.nodes || []).forEach(nd => { const r = [];
        if (nd.deck && nd.deck[id]) r.push('deck' + nd.deck[id]); if ((nd.leaders || []).includes(id) || nd.leader === id) r.push('leader'); if (nd.showcase === id) r.push('showcase');
        try { if (nodeRewardCardIds(m.id, nd.key).includes(id)) r.push('reward'); } catch (e) { } if (nd.rewardCard === id || nd.firstClearCard === id) r.push('reward*');
        if (r.length) fights.push((mapNumberOf(m.id) != null ? mapNumberOf(m.id) : m.id) + ':' + nd.key + '(' + r.join(',') + ')'); }));
      return { id, name: d.name, rarity: d.rarity, src: cardSourceOf(d), kind: cardKindOf(d), base: cardBaseLevel(d), lists: lists[id] || [], fights }; }); }, ids);
  await b.close();
  res.forEach(r => { r.pro = proUse(r.id); console.log(`${r.id.padEnd(28)} ${r.rarity || ''} ${r.kind} src ${JSON.stringify(r.src)} lists [${(r.lists || []).join(' ')}] fights [${(r.fights || []).join(' ')}] pro [${r.pro.join(' ')}]`); });
  if (process.argv.includes('--json')) fs.writeFileSync('/tmp/skprem1-usage.json', JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
