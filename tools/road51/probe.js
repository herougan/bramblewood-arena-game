#!/usr/bin/env node
// 2026-12-03 (package ROAD51): what walls a fight: the map reference's win rate against the fight as it is and with one lever moved at a time
// (Enemy level 0, Shield 0, no CPU leader, no rules, as a plain skirmish, half the deck). A diagnosis aid; nothing is written.
//   node tools/road51/probe.js <code> [games=60] [seed=6100]
'use strict';
const B = require('../lib_bramble.js'), G = B.G;
const [code, games = 60, seed = 6100] = process.argv.slice(2);
let f = null;
for(const m of G.CONQUEST_MAPS){ if(m.reserved || m.tower || f) continue; const no = G.mapNumberOf(m.id); if(no == null) continue; const sibs = G.CONQUEST_MAPS.filter(x=> x.sub && x.parent === m.parent && !x.endless);
  m.nodes.forEach((n, i)=>{ const c = n.code || (m.sub ? `${no}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${i+1}` : `${no}-${i+1}`); if(c === code && n.deck) f = {m, n}; }); }
if(!f) throw new Error('no fight ' + code);
const run = (label, patch)=>{ const nn = Object.assign({}, f.n, patch); G.NODE_MAP_HINT.set(nn, f.m.id); const r = G.simulateReferenceFight(f.m.id, nn, +games, {seed0: +seed});
  console.log(label.padEnd(26), 'win', String(Math.round(r.win * 1000) / 10).padEnd(5), 'rounds', r.avgRounds == null ? '-' : r.avgRounds.toFixed(1), 'hpLost', Math.round(r.hpLost * 100), 'hp', r.hp, 'shield', r.shield, 'cpu', r.cpu, 'ref lv', r.level); };
run('as is', {});
run('enemyLevel 0', {enemyLevel: 0});
run('shield 0', {shieldOverride: 0});
run('no CPU leader', {leaders: []});
run('no rules', {rules: {}});
run('kind skirmish', {kind: 'skirmish'});
run('Lv0 sh0 noLead', {enemyLevel: 0, shieldOverride: 0, leaders: []});
const half = {}; Object.entries(f.n.deck).forEach(([id, k])=>{ half[id] = Math.max(1, Math.floor(k / 2)); }); run('half deck', {deck: half});
