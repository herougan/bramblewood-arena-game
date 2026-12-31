'use strict';
// 2026-12-31 (package BALROAD18): three rules every road deck holds, read by the solver (tools/balroad17/mapsolve.js), the trials (tools/road4160c/trials.js) and
// `skirmish_pass.js apply`, so no tuning pass writes a deck that breaks one (45 skirmishes were under the Rare share and 25 held one or two copies of their leader).
//   Rare share  Maps 21-24 at least 5% of a skirmish's cards Rare or better, Maps 25-40 a quarter (owner 2026-10-16: "For Map 21-40, rares are much more common
//               place"; tests/road-rarity-2026-10-16.js; a side map counts as its main map)
//   leader      a skirmish from Map 2 that names its leader does not hold it as 1-2 copies (SKLEAD1, owner 2026-12-01 22:43; tests/lead-2026-10-23.js)
//   copies      no card over its rarity's copy limit (Common 5, Uncommon 4, Rare 3 ...)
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
  return out;
}
module.exports = { hard, leaderRule, shareWanted, mainNo };
