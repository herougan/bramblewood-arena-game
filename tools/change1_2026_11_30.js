#!/usr/bin/env node
// 2026-11-30 (package CHANGE1, owner 02:14: "Remove Changelings from 0-20 btw."). Hedge and Glass Changeling were only ever given by the faction
// pool (tier 11, shared, from Map 5) and the Mystery Booster (tier 99, from Map 13), neither gated per card; Puddle Changeling was already out of
// play. All three are unattainable now (source {pack, tier 1}, in no list: the Puddle's way), the cards stay in the data, stats unchanged. Decks that
// held one (ref-ladder, ref5-prog; no PRO / PvP / road deck did) get the copy on the same-cost map-list card nearest in power (as NOC7).
//   node tools/change1_2026_11_30.js [--apply]
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), APPLY = process.argv.includes('--apply');
const O = require('./opt/deckopt.js'), D1 = require('./opt/deck1_2026_10_30.js'), SC = require('./skill_costs.js');
const T = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'skill-costs.json'), 'utf8')));
const GONE = ['hedge-changeling', 'glass-changeling'], gm = O.loadGame(ROOT), G = gm.G;
const CARDS = path.join(ROOT, 'canonical', 'cards.json'), cards = JSON.parse(fs.readFileSync(CARDS, 'utf8')), by = Object.fromEntries(cards.map(c => [c.id, c]));
const pw = id => T.budget(by[id], { level: 1 }).x1, log = [], rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// role: same cost (filtered), the same Swarm / Flying skill, then the nearest attack and health (power x1 breaks ties)
const dist = (id, g) => (Object.keys(by[g].effects).some(k => k !== 'changeling' && (by[id].effects || {})[k]) ? 0 : 100) + Math.abs(by[id].attack - by[g].attack) + Math.abs(by[id].health - by[g].health) / 2 + Math.abs(pw(id) - pw(g)) / 100;
function swap(counts, pool, where) {
  const out = Object.assign({}, counts), vals = Object.values(counts); const cap = Math.max(4, ...vals);
  GONE.forEach(g => { const n = out[g]; if (!n) return; delete out[g];
    const ok = pool.filter(id => !GONE.includes(id) && by[id] && by[id].cost === by[g].cost && (out[id] || 0) + n <= cap).sort((a, b) => dist(a, g) - dist(b, g) || (a < b ? -1 : 1));
    if (!ok.length) throw new Error('no replacement for ' + where); out[ok[0]] = (out[ok[0]] || 0) + n; swap.to[g] = ok[0];
    log.push(`${where}: ${g} x${n} -> ${ok[0]} (${by[ok[0]].attack}/${by[ok[0]].health}, ${by[ok[0]].rarity}, cost ${by[ok[0]].cost})`); });
  return Object.keys(out).sort().reduce((o, k) => (o[k] = out[k], o), {});
}
swap.to = {};
const reparts = (parts, to) => { const m = {}; parts.forEach(([id, n, lv]) => { const k = (GONE.includes(id) ? to[id] : id) + '|' + lv; m[k] = (m[k] || 0) + n; });
  return Object.keys(m).map(k => { const [id, lv] = k.split('|'); return [id, m[k], +lv]; }).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[2] - b[2]); };
const poolOf = id => { const m = G.CONQUEST_MAPS.find(x => x.id === id); if (!m) throw new Error('no map ' + id); const p = D1.deck1Pools(gm, m); return p.anchor.length ? p.anchor : p.list.filter(x => O.deckable(gm, x) && !p.rule(x)); };
const save = (f, j, k) => APPLY && fs.writeFileSync(path.join(ROOT, f), JSON.stringify(j, null, k) + '\n');
// 1. cards: unattainable like the Puddle
GONE.forEach(id => { const c = by[id]; c.source = { kind: 'pack', tier: 1 }; c.unattainable = true;
  c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + '2026-11-30 (CHANGE1, owner 02:14): "Remove Changelings from 0-20"; taken out of the ' + (id === 'hedge-changeling' ? 'faction pool' : 'Mystery Booster') + ', unattainable like the Puddle Changeling; stats kept.'; });
if (APPLY) fs.writeFileSync(CARDS, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
// 2. reference ladder
{ const f = 'docs/balance/ref/ref-ladder.json', j = JSON.parse(rd(f));
  Object.keys(j.ladder).forEach(mid => (j.ladder[mid].decks || []).forEach((d, i) => { if (d && d.counts && GONE.some(g => d.counts[g])) { swap.to = {}; d.counts = swap(d.counts, poolOf(mid), `${f} ${mid} deck ${i}`); if (d.parts) d.parts = reparts(d.parts, swap.to);
    if (d.name && GONE.includes(d.name.lead)) throw new Error('lead ' + mid); } }));
  save(f, j, 1); }
// 3. REF5 progression decks (one row per line); map number -> main map
{ const f = 'docs/balance/ref/ref5-prog.json', lines = rd(f).split('\n'), mainOf = { 12: 'mh', 13: 'mr', 14: 'm5', 15: 'ml', 19: 'm3' };
  const PP = JSON.parse(rd('docs/balance/ref/ref5-prog-pools.json')), out = lines.map(line => { if (!GONE.some(g => line.includes(g))) return line; const m = /^"(\d+)":(\[.*\])(,?)$/.exec(line); const arr = JSON.parse(m[2]);
    arr.forEach((d, i) => { if (d.counts && GONE.some(g => d.counts[g])) { const own = PP.maps[m[1]].seeds[d.seed], list = poolOf(mainOf[m[1]]); swap.to = {};
      d.counts = swap(d.counts, list.filter(id => own.pool.includes(id)), `${f} Map ${m[1]} deck ${i}`); if (d.parts) d.parts = reparts(d.parts, swap.to); } });
    return `"${m[1]}":${JSON.stringify(arr)}${m[3]}`; });
  if (APPLY) fs.writeFileSync(path.join(ROOT, f), out.join('\n')); }
console.log(log.join('\n') + `\n${log.length} swap(s)${APPLY ? ' written' : ' (dry run)'}`);
