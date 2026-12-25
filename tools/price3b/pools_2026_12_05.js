// 2026-12-05 (package PRICE3b): the pools of the context measures. PRICE3 left 6 skills that read nothing in the global test because nothing
// there uses them. Each context here = a home map's fields and level (run.sh measure --map M) with a pool (--pool-file) of: the map's own
// cards (the bench's bpro pool) + the cards of its fight decks (the foes met there) + (add: true) every in-play card that uses the skill's
// effect and is met by that map (first met on Map <= M: cardObtainMap, a fight deck or a reward). Both decks of a fight are drawn from it.
// Healers: the same rule at Map 22 gives 54% healers (every healer met so far), more than any road fight, so Wound plays on Map 33's own
// cards and foes (19% of its cards heal; 31% of its fight-deck copies, the road's most healer-dense map), nothing added.
//   node tools/price3b/pools_2026_12_05.js        writes docs/balance/price3b/pool-<name>.json and prints each pool's enabler share
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..', '..');
const L = require(path.join(ROOT, 'tools', 'bench', 'lib.js')), LMP = require(path.join(ROOT, 'tools', 'lib_map_pools.js'));
const gm = L.O.loadGame(ROOT), G = gm.G, D = gm.D;
const trig = (e, re) => (e.triggers || []).some(t => t && re.test(t.on + '>' + t.do));
const pays = (e, r) => (e.triggers || []).some(t => t && t.pay && t.pay[r] > 0);
// what each context needs on the board (the engine's routes: applyHeal / noHeal, crackSoak, payGap / sk2PayFor, payOreCosts)
const USES = {
  heal: d => { const e = d.effects || {}; return !!(e.regen || e.nursing || e.healing || e.heal || e.herbalist || e.banana || trig(e, />heal$/)); },
  shield: d => { const e = d.effects || {}; return !!(e.shield || trig(e, />grantShield$/)); },
  stone: d => (d.stoneCost || 0) > 0 || pays(d.effects || {}, 'stone'),
  uranium: d => (d.uraniumCost || 0) > 0 || pays(d.effects || {}, 'uranium'),
};
const CTX = [ // name, home map, enabler
  { name: 'heal', map: 33, use: 'heal', add: false, why: 'Wound 1 / 2 (Wolfsbane Harrier, Map 22): healers to stop, on the most healer-dense map' },
  { name: 'shield', map: 26, use: 'shield', add: true, why: 'Crack 2 / 4 (Snow Leopard, Map 26): Shield foes' },
  { name: 'stone', map: 32, use: 'stone', add: true, why: 'Masonry 2 (Badger Stonemason), Delivery {Stone} (Gravel Mole), Huge (Sperm Whale Elder), Map 32: Stone spenders' },
  { name: 'uranium', map: 13, use: 'uranium', add: true, why: 'Delivery {Uranium} (Irradiated Axolotl, Map 13): the Uranium card of its map' },
];
module.exports = { USES, CTX };
if (require.main === module) {
// the first map a player meets each card on (as tools/price3/carriers_2026_12_04.js)
const first = {}; const note = (id, no) => { if (no != null && (first[id] == null || no < first[id])) first[id] = no; };
for (const m of G.CONQUEST_MAPS) { if (m.reserved || m.tower) continue; const no = G.mapNumberOf(m.id); if (no == null) continue;
  for (const n of m.nodes) { let sm = no; try { const x = G.nodeMapNumber(n); if (x != null) sm = x; } catch (e) {}
    Object.keys(n.deck || {}).forEach(id => note(id, sm)); let r = []; try { r = G.nodeRewardCardIds(n) || []; } catch (e) {} r.forEach(id => note(id, sm)); } }
Object.keys(D).forEach(id => { const d = D[id]; if (!d || d.test || /^test-/.test(id) || LMP.isOutOfPlay(G, d)) return; let om = null; try { om = G.cardObtainMap(d); } catch (e) {} note(id, om); });
const out = path.join(ROOT, 'docs', 'balance', 'price3b'); fs.mkdirSync(out, { recursive: true });
for (const c of CTX) {
  const X = L.contextOf(gm, { kind: 'map', map: String(c.map), k: 6, bramble: 15 }), map = L.O.resolveMap(gm, String(c.map));
  const decks = new Set(); L.O.fightsOf(map).forEach(n => Object.keys(n.deck || {}).forEach(id => decks.add(id)));
  const extra = !c.add ? [] : Object.keys(D).filter(id => first[id] != null && first[id] <= c.map && !D[id].test && !LMP.isOutOfPlay(G, D[id]) && USES[c.use](D[id]));
  const pool = [...new Set([...X.pool, ...decks, ...extra])].filter(id => D[id] && L.C.fieldable(gm, id)).sort();
  const en = pool.filter(id => USES[c.use](D[id]));
  fs.writeFileSync(path.join(out, `pool-${c.name}.json`), JSON.stringify(pool) + '\n');
  console.log(`${c.name.padEnd(8)} map ${c.map} (L ${X.level}): pool ${pool.length} (own ${X.pool.length}, fight decks ${decks.size}, added ${extra.filter(id => !X.pool.includes(id) && !decks.has(id)).length}); ${c.use} ${en.length} (${Math.round(100 * en.length / pool.length)}%): ${en.join(', ')}`);
}
}
