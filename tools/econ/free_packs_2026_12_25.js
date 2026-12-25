#!/usr/bin/env node
// 2026-12-25 (package MAPS2238, SPREAD1-PACK): what the road's first-clear free packs (MAP_FREE_PACKS) are worth beside what the same maps pay anyway.
// tools/econ/sim.js stops at Map 20, so this reads the same tables for any stretch: first-clear Leaves and Dust (nodeRewardTier), the end-of-map packs, the shop price.
//   node tools/econ/free_packs_2026_12_25.js [--json]
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..', '..'), B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, UC = require(path.join(ROOT, 'canonical/upgrade-costs.json'));
const econSrc = ['ECON_INCOME_MULT', 'ECON_HALVED_KINDS', 'econMult', 'econScale', 'econScaleTable'].map(B.grab).join('\n');
const ev = n=> new Function(econSrc + '\n' + B.grab(n) + '\nreturn ' + n + ';')();
const FREE = ev('MAP_FREE_PACKS'), SHOP = ev('SHOP_PACKS_DEFAULT'), END = new Function(B.grab('MAP_END_PACKS') + '\nreturn MAP_END_PACK_CARDS;')(), FAC = new Function(B.grab('FACTION_PACK_OWN') + '\nreturn FACTION_PACK_OWN + FACTION_PACK_GENERAL;')(), MAT = ev('PACK_MATERIA_PCT');
const MAIN = G.CONQUEST_MAPS.filter(m=> !m.sub && !m.reserved && G.mapNumberOf(m.id) != null).sort((a, b)=> G.mapNumberOf(a.id) - G.mapNumberOf(b.id));
const cost = new Function('CONQUEST_MAPS', 'mainConquestMaps', 'baseKind', B.grab('mapEnergyBase') + '\n' + B.grab('nodeEnergyCost') + '\nreturn nodeEnergyCost;')(G.CONQUEST_MAPS, ()=> MAIN, G.baseKind);
const tier = new Function('baseKind', 'mapUnlockNumberOf', 'mapOfNode', 'CONQUEST_MAPS', 'nodeEnergyCost', econSrc + '\n' + B.grab('CONQUEST_NODE_REWARDS') + '\n' + B.grab('FIRST_CLEAR_MAP_STEP') + '\n' + B.grab('nodeRewardTier') + '\nreturn nodeRewardTier;')(G.baseKind, G.mapUnlockNumberOf, G.mapOfNode, G.CONQUEST_MAPS, cost);
const econ = new Function(econSrc + '\nreturn econScale;')(), dustOf = id=> econ('packDust', 'dust', UC.materiaUnit.dust * (MAT[id] || 0) / 100);
function stretch(from, to){ let gold = 0, dust = 0, cards = 0; MAIN.filter(m=>{ const n = G.mapNumberOf(m.id); return n >= from && n <= to; }).forEach(m=>{ cards += END + FAC; m.nodes.filter(n=> n.kind !== 'tutorial' && n.deck).forEach(n=>{ const t = tier(n, m).first; gold += t.gold; dust += t.dust; }); });
  const packs = Object.keys(FREE).map(Number).filter(n=> n >= from && n <= to).map(n=> SHOP.find(p=> p.id === FREE[n]));
  const o = {maps: from + '-' + to, firstClearLeaves: Math.round(gold), firstClearDust: Math.round(dust), endCards: cards, freePacks: packs.length, freeCards: packs.reduce((s, p)=> s + p.cards, 0), freeLeaves: packs.reduce((s, p)=> s + p.cost.gold, 0), freeDust: Math.round(packs.reduce((s, p)=> s + dustOf(p.id), 0))};
  o.leavesPct = +(100 * o.freeLeaves / o.firstClearLeaves).toFixed(1); o.cardsPct = +(100 * o.freeCards / o.endCards).toFixed(1); return o; }
module.exports = {stretch, FREE, SHOP};
if(require.main === module){ const rows = [stretch(0, 20), stretch(21, 40)]; if(process.argv.includes('--json')) console.log(JSON.stringify(rows)); else console.table(rows); }
