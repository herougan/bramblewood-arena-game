#!/usr/bin/env node
// 2026-12-03 (package ROAD51): one line per road fight: kind, leaders, showcase, deck, Shield (rule / override), Enemy level (road / override), rules.
//   node tools/road51/dump.js <code|key|map> [...]
'use strict';
const B = require('../lib_bramble.js'), G = B.G, D = B.CARD_DEFS_BASELINE;
const want = process.argv.slice(2);
for(const m of G.CONQUEST_MAPS){ if(m.reserved || m.tower) continue; const no = G.mapNumberOf(m.id); if(no == null) continue;
  const sibs = G.CONQUEST_MAPS.filter(x=> x.sub && x.parent === m.parent && !x.endless);
  m.nodes.forEach((n, i)=>{ if(!n.deck) return; const code = n.code || (m.sub ? `${no}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${i+1}` : `${no}-${i+1}`);
    if(!want.includes(code) && !want.includes(n.key) && !want.includes(m.id)) return; G.NODE_MAP_HINT.set(n, m.id);
    const c = Object.assign({}, n); delete c.shieldOverride; G.NODE_MAP_HINT.set(c, m.id);
    const deck = Object.entries(n.deck).map(([id, k])=> `${id}x${k}(${(D[id]||{}).rarity||'?'} ${(D[id]||{}).cost}c ${(D[id]||{}).attack}/${(D[id]||{}).health})`).join(' ');
    console.log(`${code} ${n.key} ${m.id} ${n.kind} "${n.name}" lead=${(n.leaders||[]).join(',')} show=${n.showcase||''} shield rule ${G.ruleShieldOf(c)} ov ${JSON.stringify(n.shieldOverride)} hqHp ${n.hqHp||''} Lv road ${G.roadEnemyLevelExact(n)} ov ${n.enemyLevel==null?'':n.enemyLevel} early ${G.earlyEnemyLevel(n)} rules ${JSON.stringify(n.rules||{})} field ${n.field||''}\n   ${deck}`); }); }
