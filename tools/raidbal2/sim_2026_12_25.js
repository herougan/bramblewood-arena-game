#!/usr/bin/env node
// RAIDBAL2 (2026-12-25): win rates and lengths of the dungeons, with trials on in-memory copies. A row of the variants file:
//   {"id", "coop": "solo"|"duo", "deck": "ref16", "castles": [5 numbers], "free": [3, 5], "ai": 1, "ally": 1, "bossHp": 1.25, "scale": 1.7}
//   {"id", "spire": floor, "deck": 50, "edit": {node fields}}        a Babel Spire floor (built here, lib_bramble leaves the Tower out)
//   {"id", "map": "mjd", "key": "10-B-3", "deck": 22, "edit": {...}} any fight, the Map <deck> reference at that map's level
//   node tools/raidbal2/sim_2026_12_25.js <variants.json> [--games 100] [--seed 0] [--only id,id]   (through tools/pipeline/locked.sh --class sim)
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), a = process.argv.slice(2), opt = (k, d)=>{ const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const N = +opt('games', 100), g0 = +opt('seed', 0), only = opt('only', '') ? opt('only').split(',') : null, V = JSON.parse(fs.readFileSync(a[0], 'utf8')).filter(v=> !only || only.includes(v.id));
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, Gh = require(path.join(ROOT, 'bramblewood-ghosts.js')), gen0 = Gh.generateGhostDeck; let coop = null;
const towers = {}; function spire(salt, f){ const key = (salt || '') + (salt ? f : ''); return towers[key] || (towers[key] = new Function('CARD_DEFS_BASELINE', 'BramblewoodBudget', [...['hashStr', 'DECK_SIZE', 'RARITY_DEFS', 'RATING_WEIGHT', 'ratingWeightOf', 'ratingLevelFactor', 'LEVEL_STEPS', 'LEVEL_STEP_GAIN', 'RARITY_MAX_LEVEL', 'cardBaseLevel', 'TOWER_LEVEL_CAP', 'TOWER_POOLS', 'TOWER_LUMBER_POOL', 'TOWER_RESEED', 'isLumberSource', 'towerNeedsLumber', 'towerTargetBR', 'seededUnit', 'towerDeckBR', 'towerFloorDeck', 'buildTower'].map(B.grab), salt ? `TOWER_RESEED[${f}] = '${salt}';` : '', 'return buildTower();'].join('\n'))(B.CARD_DEFS_BASELINE, require(path.join(ROOT, 'bramblewood-budget.js')))); }
V.forEach(v=>{ let w = 0, rounds = 0, parts = 0; const by = {}, t0 = Date.now();
  for(let g = g0; g < g0 + N; g++){
    if(v.coop){ coop = coop || require(path.join(ROOT, 'tools/mp1_coop_sim.js')); const C = coop.C, h = C.DUNGEONS.hollow; h.o = h.o || JSON.stringify(h.floors); h.floors = JSON.parse(h.o);
      if(v.castles) h.floors.forEach((f, i)=>{ f.castle = v.castles[i]; }); if(v.bossHp) h.floors[4].boss.hpMult = v.bossHp; h.aiLevel = v.ai; h.roundCap = v.cap || 20; if(v.turns) h.floors.forEach((f, i)=>{ f.turns = v.turns[i]; }); C.FREE_TURNS.splice(0, 2, ...(v.free || [3, 5])); h.healthScale[1] = v.scale || 1.7;
      Gh.generateGhostDeck = (d, st, sd)=> gen0(d, v.ally || st, sd); const seed = (7100 + 7919 * g) >>> 0, r = coop.playRun(coop.seatsFor(v.coop, coop.decksFor(v.deck || 'ref16'), seed), seed);
      if(r.cleared){ w++; by.clear = (by.clear || 0) + r.rounds; } rounds += r.rounds; const p = r.parts.filter(x=> x.won).length; parts += p; }
    else { const map = v.spire ? 'tw' : v.map, m = v.spire ? spire(v.salt, v.spire) : G.CONQUEST_MAPS.find(x=> x.id === map); if(v.spire && !G.CONQUEST_MAPS.some(x=> x.id === 'tw' && x.nodes === m.nodes)){ const o = G.CONQUEST_MAPS.find(x=> x.id === 'tw'); if(o) Object.assign(o, {nodes: m.nodes, tower: true, endless: true}); else G.CONQUEST_MAPS.push(m); }
      let n = m.nodes.find(x=> v.spire ? x.floor === v.spire : x.key === v.key); if(v.edit) n = Object.assign({}, n, v.edit); G.NODE_MAP_HINT.set(n, map); const ks = Object.keys(G.WINRATE_REF_DECKS.road).map(Number).filter(k=> k <= v.deck);
      const r = G.simulateReferenceFight(map, n, 1, {seed0: 9100 + 37 * g, deck: G.WINRATE_REF_DECKS.road[Math.max(...ks)], level: v.level != null ? v.level : G.referencePlayerLevel(v.deck)}); w += r.win; if(r.win) rounds += r.avgRounds; by.info = `Lv ${(+r.level || 0).toFixed(1)}, bramble ${r.hp}+${r.shield}`; } }
  console.log(`${v.id}: ${w}/${N} (${(100 * w / N).toFixed(1)}%)` + (v.coop ? `, parts ${(parts / N).toFixed(2)}, rounds ${(rounds / N).toFixed(0)}, a clear ${w ? (by.clear / w).toFixed(0) : '-'}` : `, won in ${w ? (rounds / w).toFixed(1) : '-'} rounds, ${by.info}`) + `  (${((Date.now() - t0) / 1000).toFixed(0)}s)`); });
