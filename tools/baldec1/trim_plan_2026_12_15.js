#!/usr/bin/env node
// 2026-12-15 (package BALDEC1, decision SKMAP2-4 a): Maps 24, 34, 39 (and 22, which SKPREM1 took to 13) trimmed to 12 new cards; the extras move
// to a later map in the map's biome (MAP_BIOME_OF). Writes a tools/consist1/apply_2026_12_13.js plan: lists (del / add), pack (the moved pack
// cards of the old map become pack cards of the new one), fights (each fight copy of a moved card swapped for cards left on the old map's
// list: same rarity first, then the nearest 2A+H and cost; within the copy caps; never another fight's reward).
//   node tools/baldec1/trim_plan_2026_12_15.js > docs/design/baldec1/plan-trim.json
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..', '..');
const L = require('../skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D;
const pools = require(path.join(ROOT, 'canonical/map-pools.json')).maps;
const MOVES = { // old map -> {card: new map}
  // applied as m10 / mbb, then corrected by docs/design/baldec1/plan-trim-fix.json: Eyrie Warden, Peak Condor, Stonedrop Vulture already sat on The Frozen Crown's
  // list (m21, alpine; MAPEXEC1) and Hooded Pitohui on The Cenote's (msf), so those are their later maps
  mv: {'eyrie-warden': 'm21', 'peregrine-stooper': 'm10', 'peak-condor': 'm21', 'alpine-salamander': 'm10', 'chipmunk-hoarder': 'm10', 'stonedrop-vulture': 'm21'} /* field-mouse (an owner card) stays: at Map 46 its map term put it under the budget floor */,
  mdd: {'night-monkey-lookout': 'msf', 'bullet-ant-sentry': 'msf', 'hooded-pitohui': 'msf'},
  m3: {'bogfire-newt': 'm11'},
  mfs: {'old-sturgeon': 'mfj'},
};
const WHY = {mv: 'The Scout Camp (alpine) 18 -> 12 new cards: to Eyrie Heights, the later alpine map', mdd: 'The Jungle (forest) 15 -> 12: to The Cenote / Bamboo Forest, later forest maps',
  m3: 'Ashen Slopes (ash) 13 -> 12: to The Sundered Peak, the next ash map', mfs: 'Frostbitten Shore (tundra) 13 -> 12 (SKPREM1 took it to 13): to The Frozen Fjord, the next tundra map'};
const plan = {_about: "BALDEC1 (2026-12-15, decision SKMAP2-4 a): the owner's 5-12 new cards a map; Maps 24, 34, 39 trimmed to 12 (and 22, at 13 since SKPREM1). Built by tools/baldec1/trim_plan_2026_12_15.js; applied by tools/consist1/apply_2026_12_13.js --stamp '2026-12-15 (BALDEC1)'.", lists: {}, pack: {}, fights: {}};
const score = d => 2 * (d.attack || 0) + (d.health || 0);
const RANK = ['common', 'uncommon', 'rare', 'veryrare', 'superrare', 'ultrarare', 'unique', 'legendary'];
Object.entries(MOVES).forEach(([mid, mv]) => {
  const moved = Object.keys(mv);
  plan.lists[mid] = Object.assign(plan.lists[mid] || {}, {del: moved, why: WHY[mid]});
  moved.forEach(id => { const to = mv[id]; (plan.lists[to] = plan.lists[to] || {add: [], why: 'BALDEC1 (SKMAP2-4 a): from ' + mid}).add = (plan.lists[to].add || []).concat(id);
    const s = (D[id] || {}).source || {}; if (s.kind === 'pack' && s.map === mid) plan.pack[id] = to; });
  const m = G.CONQUEST_MAPS.find(x => x.id === mid), left = (pools[mid].cards || []).concat(pools[mid].special || []).filter(id => !moved.includes(id));
  L.fightsOf(m).forEach(n => {
    const deck = Object.assign({}, n.deck || {}), hit = moved.filter(id => deck[id]);
    const lead = (n.leaders || []).filter(id => moved.includes(id)), show = moved.includes(n.showcase);
    if (!hit.length && !lead.length && !show) return;
    const f = L.fight(m, n), swap = {}, newDeck = Object.assign({}, deck);
    // a problem the fight already had, or one about the moved cards themselves (their kept / showcase line), is not new
    const old = new Set(f.problems(deck)), fresh = d => f.problems(d).filter(p => !old.has(p) && !moved.some(id => p.indexOf(id) >= 0));
    const own = new Set((pools[mid].cards || []).filter(c => !moved.includes(c)));
    hit.forEach(id => { let k = newDeck[id]; delete newDeck[id]; const d0 = D[id];
      const dist = c => (own.has(c) ? 0 : 1000) + 100 * Math.abs(RANK.indexOf(D[c].rarity) - RANK.indexOf(d0.rarity)) + Math.abs(score(D[c]) - score(d0)) + 3 * Math.abs((D[c].cost || 0) - (d0.cost || 0))
        + ((d0.effects || {}).flying && !(D[c].effects || {}).flying ? 50 : 0);
      const cands = left.filter(c => D[c] && f.pool.includes(c)).sort((a, b) => dist(a) - dist(b) || (a < b ? -1 : 1));
      for (const c of cands) { if (!k) break; let t = Math.min(f.cap(c) - (newDeck[c] || 0), k); for (; t > 0; t--) { const tr = Object.assign({}, newDeck, {[c]: (newDeck[c] || 0) + t}); if (!fresh(Object.assign({}, tr, k - t ? {[id]: k - t} : {})).length) break; }
        if (t <= 0) continue; newDeck[c] = (newDeck[c] || 0) + t; k -= t; (swap[id] = swap[id] || []).push(c + ' x' + t); }
      if (k) throw new Error(`${mid} ${n.key}: no room for ${k} of ${id}`); });
    const fx = {deck: newDeck, why: 'BALDEC1 (SKMAP2-4 a): ' + hit.concat(lead).join(', ') + ' moved to a later map (' + hit.map(id => id + ' -> ' + (swap[id] || []).join(' + ')).join('; ') + ')'};
    if (lead.length) { const top = Object.keys(newDeck).sort((a, b) => score(D[b]) - score(D[a]))[0]; fx.leaders = (n.leaders || []).map(id => moved.includes(id) ? top : id); }
    if (show) { fx.showcase = Object.keys(newDeck).filter(c => c !== (fx.leaders || [])[0]).sort((a, b) => score(D[b]) - score(D[a]) || (a < b ? -1 : 1))[0]; }
    const probs = fresh(newDeck); if (probs.length) fx.check = probs;
    plan.fights[mid + ':' + n.key] = fx; });
});
process.stdout.write(JSON.stringify(plan, null, 1) + '\n');
