#!/usr/bin/env node
// 2026-12-17 (package LEAD1, decision LEAD1-1): eight cards lost the Natural Leader passive, so reference decks that named one of them led
// with a card a player can no longer field (tests/fix6). Each such deck gets a new leader by its set's own rule, kept out of the deck:
//   ladder (docs/balance/ref/ref-ladder.json), BAL24 maps: the strongest card that may lead in that simulated player's collection
//     (docs/balance/bal24/pools/<map>.json.gz: the deck pool + its old leader), ref5_prog chooseLeader at the pool's arrival, else the Traveller;
//   ladder, BAL13-sampled maps (Maps 21-22, no player): lib_leader's leaderFor rule (the strongest card that may lead in the map-true pool at
//     the Map reference's level), minus cards the deck plays;
//   prog "Reference (Random)" (docs/balance/ref/ref5-prog.json): chooseLeader over that seed's pool (docs/balance/ref/ref5-prog-pools.json).
// Decks whose leader can still lead are not touched. Then: node tools/opt/ref_decks.js --apply, rebuild.
//   node tools/lead1/relead_refs_2026_12_17.js [--apply]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), APPLY = process.argv.includes('--apply');
const R5 = require(path.join(ROOT, 'tools', 'opt', 'ref5_prog.js')), O = require(path.join(ROOT, 'tools', 'opt', 'deckopt.js')), LL = require(path.join(ROOT, 'tools', 'bal13', 'lib_leader_2026_11_02.js'));
const g5 = R5.game(), gm = O.loadGame(ROOT), G = gm.G;
const canLead = id => LL.canLead(g5, g5.D[id]);
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), JZ = f => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, f))));
const moved = {};
const note = (set, from, to) => { const k = set + ': ' + from + ' -> ' + to; moved[k] = (moved[k] || 0) + 1; };
// BAL13's leaderFor, with the deck's own cards left out
function bal13Leader(map, counts) {
  let pool = []; try { pool = O.poolsFor(gm, map, { mode: 'map-true' }).p1; } catch (e) {}
  const lv = (() => { try { return G.referenceDeckFor(map.id, (map.nodes || []).find(n => n.deck)).level || 1; } catch (e) { return 1; } })();
  const score = id => { const d = gm.D[id]; let st = d; try { st = G.statsAtLevel(d, lv); } catch (e) {} return G.skirmishCardScore(Object.assign({}, d, { attack: st.attack, health: st.health })); };
  const c = pool.filter(id => id !== LL.DEFAULT_LEADER && LL.canLead(gm, gm.D[id]) && !(counts[id] > 0)).sort((a, b) => score(b) - score(a) || (a < b ? -1 : 1));
  return c[0] || LL.DEFAULT_LEADER;
}
// the ladder
const lad = J('docs/balance/ref/ref-ladder.json');
for (const [mid, m] of Object.entries(lad.ladder)) {
  const bad = m.decks.filter(d => d.leader && d.leader !== LL.DEFAULT_LEADER && !canLead(d.leader)); if (!bad.length) continue;
  const pf = 'docs/balance/bal24/pools/' + mid + '.json.gz', pools = m.source === 'bal24-sim' && fs.existsSync(path.join(ROOT, pf)) ? JZ(pf) : null;
  for (const d of bad) { let to;
    if (pools) { const ent = Object.values(pools.maps)[0], s = ent.seeds[String(d.player)]; if (!s) throw new Error(mid + ': no pool for player ' + d.player);
      to = R5.chooseLeader(g5, s.pool.concat([s.leader]), pools.arrival, d.counts); }
    else { const map = G.CONQUEST_MAPS.find(x => x.id === mid); to = bal13Leader(map, d.counts); }
    note('ladder ' + mid, d.leader, to); d.leader = to; }
  const n = {}; m.decks.forEach(d => { n[d.leader] = (n[d.leader] || 0) + 1; }); if (m.leader && !canLead(m.leader)) m.leader = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; // the map's summary field: its most common leader
}
// Reference (Random)
const prog = J('docs/balance/ref/ref5-prog.json'), pp = J('docs/balance/ref/ref5-prog-pools.json');
for (const [no, list] of Object.entries(prog.decks)) for (const d of list) {
  if (!d.leader || d.leader === LL.DEFAULT_LEADER || canLead(d.leader)) continue;
  const s = pp.maps[no] && pp.maps[no].seeds[String(d.seed)]; if (!s) throw new Error('prog ' + no + ': no pool for seed ' + d.seed);
  const to = R5.chooseLeader(g5, s.pool, +no, d.counts); note('prog ' + no, d.leader, to); d.leader = to;
}
// checks: every deck now names a leader that may lead (or the Traveller) and is not in the deck
const left = [];
Object.entries(lad.ladder).forEach(([mid, m]) => m.decks.forEach(d => { if (d.leader && d.leader !== LL.DEFAULT_LEADER && !canLead(d.leader)) left.push('ladder ' + mid); if (d.counts[d.leader] > 0) left.push('ladder ' + mid + ' leader in deck'); }));
Object.entries(prog.decks).forEach(([no, l]) => l.forEach(d => { if (d.leader && d.leader !== LL.DEFAULT_LEADER && !canLead(d.leader)) left.push('prog ' + no); if (d.counts[d.leader] > 0) left.push('prog ' + no + ' leader in deck'); }));
const tot = Object.values(moved).reduce((a, b) => a + b, 0);
const by = {}; Object.entries(moved).forEach(([k, v]) => { const [set] = k.split(':'), to = k.split(' -> ')[1], key = set.split(' ')[0] + ' -> ' + to; by[key] = (by[key] || 0) + v; });
console.log('re-led ' + tot + ' decks; ' + JSON.stringify(by)); console.log('problems left: ' + (left.length ? left.join(', ') : 'none'));
if (APPLY && !left.length) {
  fs.writeFileSync(path.join(ROOT, 'docs/balance/ref/ref-ladder.json'), JSON.stringify(lad, null, 1) + '\n');
  fs.writeFileSync(path.join(ROOT, 'docs/balance/ref/ref5-prog.json'), JSON.stringify(prog, null, 0).replace(/,"(\d+)":\[/g, ',\n"$1":[') + '\n'); // ref5_prog's own writer format
  console.log('written: docs/balance/ref/ref-ladder.json, docs/balance/ref/ref5-prog.json');
}
