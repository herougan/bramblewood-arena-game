#!/usr/bin/env node
// 2026-11-30 (package TESTFIX18): CHANGE1 picked each Changeling replacement from the map list, but a simulated ladder deck (BAL24) may only hold its
// player's collection (docs/balance/bal24/pools/<map>.json: pool, owned copies, rarity cap). Re-pick the offending card from that collection, same
// cost, same CHANGE1 nearness rule, never above the owned copies or the rarity cap. Only the decks that break the rule change.
//   node tools/testfix18_2026_11_30.js [--apply]
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), APPLY = process.argv.includes('--apply');
const O = require('./opt/deckopt.js'), SC = require('./skill_costs.js'), G = O.loadGame(ROOT).G;
const T = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'skill-costs.json'), 'utf8')));
const by = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'cards.json'), 'utf8')).map(c => [c.id, c]));
const pw = id => T.budget(by[id], { level: 1 }).x1;
const f = path.join(ROOT, 'docs/balance/ref/ref-ladder.json'), j = JSON.parse(fs.readFileSync(f, 'utf8')), log = [];
const dist = (id, g) => (Object.keys(by[g].effects || {}).some(k => (by[id].effects || {})[k]) ? 0 : 100) + Math.abs(by[id].attack - by[g].attack) + Math.abs(by[id].health - by[g].health) / 2 + Math.abs(pw(id) - pw(g)) / 100;
for (const mid of Object.keys(j.ladder)) { const L = j.ladder[mid]; if (L.source !== 'bal24-sim') continue;
  const seeds = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/bal24/pools', mid + '.json'), 'utf8')).maps)[0].seeds;
  L.decks.forEach(d => { const s = seeds[d.player], own = new Set(s.pool), cap = c => Math.min(G.maxCopiesForRarity(by[c].rarity), s.copies[c] == null ? 99 : s.copies[c]);
    for (const bad of Object.keys(d.counts).filter(c => !own.has(c) || d.counts[c] > cap(c))) {
      const keep = own.has(bad) ? Math.min(d.counts[bad], cap(bad)) : 0, n = d.counts[bad] - keep; if (keep) d.counts[bad] = keep; else delete d.counts[bad];
      const ok = [...own].filter(c => by[c] && !by[c].unattainable && by[c].cost === by[bad].cost && (d.counts[c] || 0) + n <= cap(c) && c !== d.leader && c !== bad).sort((a, b) => dist(a, bad) - dist(b, bad) || (a < b ? -1 : 1));
      if (!ok.length) throw new Error('no replacement ' + mid + ' ' + d.rank); d.counts[ok[0]] = (d.counts[ok[0]] || 0) + n;
      if (d.parts) { let left = n; d.parts = d.parts.map(p => { if (p[0] === bad && left) { const t = Math.min(left, p[1]); left -= t; return [ok[0], t, p[2]]; } return p; }); }
      log.push(`${mid} rank ${d.rank}: ${bad} x${n} -> ${ok[0]}`); }
    d.counts = Object.keys(d.counts).sort().reduce((o, k) => (o[k] = d.counts[k], o), {}); }); }
if (APPLY) fs.writeFileSync(f, JSON.stringify(j, null, 1) + '\n');
console.log(log.join('\n') + `\n${log.length} fix(es)${APPLY ? ' written' : ' (dry run)'}`);
