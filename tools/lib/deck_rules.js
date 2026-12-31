'use strict';
// 2026-12-31 (package BALROAD18): four rules every road deck holds, read by the solver (tools/balroad17/mapsolve.js), the trials (tools/road4160c/trials.js) and
// `skirmish_pass.js apply`, so no tuning pass writes a deck that breaks one (45 skirmishes were under the Rare share and 25 held one or two copies of their leader).
//   Rare share  Maps 21-24 at least 5% of a skirmish's cards Rare or better, Maps 25-40 a quarter (owner 2026-10-16: "For Map 21-40, rares are much more common
//               place"; tests/road-rarity-2026-10-16.js; a side map counts as its main map)
//   leader      a skirmish from Map 2 that names its leader does not hold it as 1-2 copies (SKLEAD1, owner 2026-12-01 22:43; tests/lead-2026-10-23.js)
//   copies      no card over its rarity's copy limit (Common 5, Uncommon 4, Rare 3 ...)
//   carried     (K14, owner 10-27 11:22: "limit non map-unique cards to max 1 copy (per), 6 cards max total"; 2 copies on a side map, SIDE2-2 e) a card the map did not bring; map-unique as
//               tools/bal7_k14_decks_2026_10_28.js reads it, its test tests/bal7-2026-10-28.js. 2026-12-31 (BALROAD18b): 49 fights broke it, since the maps moved and the cards' home maps with them
// hard(G, D, mapId, node, deck) -> [string]
const PLAIN = ['common', 'uncommon', 'starter', 'quest'];
const sizeOf = d => Object.values(d).reduce((t, k) => t + k, 0), rareCopies = (D, d) => Object.entries(d).reduce((t, [id, k]) => t + (D[id] && !PLAIN.includes(D[id].rarity || 'common') ? k : 0), 0);
const shareWanted = (no, kind) => (kind || 'skirmish') !== 'skirmish' || no == null || no < 21 || no > 40 ? 0 : no <= 24 ? 0.05 : 0.25;
let _no = null; const mainNo = (G, mapId) => { if (!_no) { _no = {}; const mains = G.CONQUEST_MAPS.filter(m => !m.sub && !m.reserved); G.CONQUEST_MAPS.forEach(m => { const i = mains.indexOf(m.sub ? G.CONQUEST_MAPS.find(x => x.id === m.parent) : m); _no[m.id] = i < 0 || m.reserved ? null : i; }); } return _no[mapId]; };
const offMap = m => !m || m.reserved || m.endless || m.tower || m.id === 'mtut';
function leaderRule(G, mapId, node) { const m = G.CONQUEST_MAPS.find(x => x.id === mapId), no = m && G.mapNumberOf(m.id); return !offMap(m) && no != null && no >= 2 && (node.kind || 'skirmish') === 'skirmish' && Array.isArray(node.leaders) && node.leaders.length === 1; }
function hard(G, D, mapId, node, deck) {
  const out = [], m = G.CONQUEST_MAPS.find(x => x.id === mapId); if (offMap(m)) return out;
  const w = shareWanted(mainNo(G, mapId), node.kind), t = sizeOf(deck); if (w && t && rareCopies(D, deck) / t < w) out.push(`${rareCopies(D, deck)}/${t} Rare or better (at least ${w * 100}%)`);
  if (leaderRule(G, mapId, node)) { const c = deck[node.leaders[0]] || 0; if (c > 0 && c < 3) out.push(`leader ${node.leaders[0]} also in the deck x${c} (none, or 3)`); }
  Object.entries(deck).forEach(([id, k]) => { const c = D[id] && G.maxCopiesForRarity(D[id].rarity); if (c && k > c) out.push(`${id} x${k} over its copy limit ${c}`); });
  return out.concat(carried(G, mapId, node, deck));
}
// K14's own exceptions (REFIT11-2 a, ROAD51-1 a) and exemptions (BAL7-2: Map 0, the tutorial's come-back fights)
const K14_OK = { '6-3': ['constrictor-coil', 2], '0-B-3': ['earthworm', 4] }, uniq = {}, lead = {};
function carried(G, mapId, node, deck) { const m = G.CONQUEST_MAPS.find(x => x.id === mapId); if (offMap(m) || m.id === 'm1' || /^T-/.test(node.key || '') || G.mapNumberOf(m.id) == null) return [];
  const U = uniq[mapId] || (uniq[mapId] = require('../bal7_k14_decks_2026_10_28.js').uniqueOf(mapId)), out = []; let tot = 0;
  const q = mapId + '|' + node.key + '|' + (node.leaders && node.leaders.length ? '' : Object.keys(deck).sort().join()), L = lead[q] || (lead[q] = new Set(G.skirmishLeadersOf(Object.assign({}, node, { deck }), mapId) || []));
  Object.entries(deck).forEach(([id, k]) => { if (U.has(id) || L.has(id)) return; tot += k; const ok = K14_OK[node.key], most = ok && ok[0] === id ? ok[1] : m.sub ? 2 : 1; if (k > most) out.push(`${id} x${k}, a carried card (at most ${most})`); });
  if (tot > 6) out.push(`${tot} carried copies (at most 6)`); return out; }
module.exports = { hard, leaderRule, shareWanted, mainNo, carried };
