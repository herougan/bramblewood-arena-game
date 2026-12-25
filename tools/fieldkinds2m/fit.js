#!/usr/bin/env node
// 2026-12-18 (package FIELDKINDS2-M): who a field-kinds placement touches, per main map of Maps 0-40: for each entry, the share of copies that
// match it in the CPU's deck, the Map reference deck and the Fave set (mean of the 8 decks), and on how many of the map's fights its `when`
// can hold (storm: Thunderstorm; heat: Heatwave; rain: Rain; night: a day / night cycle; wind: a windy fight; tide / ebb: Perma-tide, High Tide or a
// Tide card in either deck). Static: it plays no game. Reads the placement file, not map-fields.json.
//   node tools/fieldkinds2m/fit.js [--placement=<file>] [--json=<out>]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), arg = (k, d) => { const a = process.argv.find(x => x.startsWith(k + '=')); return a ? a.slice(k.length + 1) : d; };
const B = require('../lib_bramble.js'), G = B.G, E = B.E, F = require('../eval2/fave_decks.js');
const P = JSON.parse(fs.readFileSync(arg('--placement', path.join(ROOT, 'docs/balance/fieldkinds2m/placement.json')), 'utf8'));
const pc = x => Math.round(x * 100), mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : 0;
const share = (counts, defs, m) => { let n = 0, t = 0; Object.entries(counts || {}).forEach(([id, c]) => { t += c; if (E.fieldKindMatch(defs[id], m)) n += c; }); return t ? n / t : 0; };
const tideIn = (counts, defs) => Object.keys(counts || {}).some(id => defs[id] && defs[id].effects && (defs[id].effects.tide || defs[id].effects.supremeTide || defs[id].effects.tsunami));
function whenHolds(w, r, decks, defs) { if (!w) return true; const k = String(w).replace(/^!/, ''), not = String(w)[0] === '!';
  const night = !r.misty && !r.crushingDepths && r.phase !== 'off' && r.phase !== 'day';
  const v = k === 'storm' ? !!r.thunderstorm : k === 'heat' ? r.field === 'heatwave' : k === 'rain' ? r.field === 'rain' : k === 'night' ? night : k === 'wind' ? !!r.wind
    : k === 'tide' ? !!(r.permaTide || r.highTide || r.tide || decks.some(d => tideIn(d, defs))) : k === 'ebb' ? !r.permaTide && !!(r.highTide || r.tide || decks.some(d => tideIn(d, defs))) : false;
  return not ? !v : v; }
const out = [];
for (const e of P.maps) {
  const m = G.CONQUEST_MAPS.find(x => x.id === e.id), nodes = m.nodes.filter(n => e.fights === 'all' || e.fights.includes(n.key)).filter(n => n.deck);
  const ents = E.fieldKindEntries(e.fieldKinds || []), row = { map: e.map, name: e.name, fieldKinds: e.fieldKinds, fights: nodes.length, entries: {} };
  for (const fk of ents) {
    const cpu = [], ref = [], fave = []; let holds = 0;
    for (const n of nodes) {
      let ctx; try { ctx = G.referenceFightSetup(e.id, n, {}); } catch (err) { continue; }
      const defs = ctx.defs, M = F.mapFor(F.load(), G.referenceDeckFor(e.id, n).mapNo);
      cpu.push(share(ctx.enemyDeck, defs, fk.match)); ref.push(share(ctx.mine, defs, fk.match));
      fave.push(mean(M.decks.map(d => share(d.counts, defs, fk.match))));
      if (whenHolds(fk.when, ctx.rules, [ctx.enemyDeck, ctx.mine], defs)) holds++;
    }
    row.entries[fk.id] = { side: fk.side, when: fk.when || null, holds, cpu: pc(mean(cpu)), ref: pc(mean(ref)), fave: pc(mean(fave)) };
  }
  out.push(row);
  console.log(`${String(e.map).padStart(2)} ${e.name.padEnd(22).slice(0, 22)} ` + Object.entries(row.entries).map(([id, x]) => `${id}${x.side === 'both' ? '' : '[' + x.side + ']'}${x.when ? '@' + x.when + ' ' + x.holds + '/' + row.fights : ''} cpu ${x.cpu}% ref ${x.ref}% fave ${x.fave}%`).join(' | '));
}
if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify({ about: 'tools/fieldkinds2m/fit.js: share of copies matching each placed field kind (CPU deck, Map reference, Fave mean), % of copies; holds = fights where its when can hold', maps: out }, null, 1) + '\n');
