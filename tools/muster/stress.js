#!/usr/bin/env node
// 2026-12-30 (package SKILLS3): random matches with Muster on half the cards (11 triggers, 6 conditions, both sides): a broken board, a card lost, doubled or still
// in the hand, a replay that ends differently. Run on the simulation line:  bash tools/pipeline/locked.sh node tools/muster/stress.js [matches 500]
'use strict';
const H = require('../../tests/lib/harness.js'), defs = H.loadCardDefs(), ids = H.fieldableIds(defs), N = +process.argv[2] || 500;
const ON = ['onPlay', 'onSpawn', 'onKill', 'onDeath', 'perTurn', 'onReady', 'onAttack', 'onAttacked', 'onLow', 'onBramble', 'onAllyPlayed'], FIT = [undefined, {wait:'<=2'}, {cost:'>=2'}, {type:'Bird'}, {skill:'flying'}, {attack:'==3', health:'<=9'}];
let musters = 0, replays = 0; const bad = [];
for(let i = 0; i < N; i++){
  const r = H.seededRng(4000 + i), pick = a=> a[Math.floor(r() * a.length)], D = Object.assign({}, defs), deck = ()=>{ const d = {}; let k = 0; while(k < 20){ const id = pick(ids); if((d[id] || 0) >= 3) continue; d[id] = (d[id] || 0) + 1; k++; } return d; }, A = deck(), B = deck();
  for(const id of [...Object.keys(A), ...Object.keys(B)]) if(r() < .5){ const e = defs[id].effects || {}, t = {on: pick(ON), do: 'muster'}, f = pick(FIT); if(r() < .3) t.count = 2; if(r() < .3) t.who = 'enemy'; if(f) t.fit = f; D[id] = Object.assign({}, defs[id], {effects: Object.assign({}, e, {triggers: (e.triggers || []).concat([t])})}); }
  const go = ()=> H.runMatch(A, B, {seed: 4000 + i, defs: D, battleMode: i % 2 ? 'open' : 'gravity', maxRounds: 120, recordEvents: true}), end = m=> JSON.stringify([m.winner, m.rounds, m.players[1].hq.hp, m.players[2].hq.hp]);
  try{ const m = go(), inv = H.checkInvariants(m.players, 'end'), from = (m.events || []).filter(e=> e.kind === 'muster').map(e=> e.handUid); musters += from.length;
    if(inv.length) bad.push([i, inv[0]]); if(new Set(from).size !== from.length) bad.push([i, 'one hand card mustered twice']);
    for(const p of [1, 2]){ const pl = m.players[p], hand = pl.hand.map(h=> h.uid), u = [...pl.row.left, ...pl.row.center, ...pl.row.right].map(c=> c.uid).concat(hand); if(new Set(u).size !== u.length) bad.push([i, 'a uid twice']); if(from.some(x=> hand.includes(x))) bad.push([i, 'mustered and still in the hand']); }
    if(i % 5 === 0){ replays++; if(end(go()) !== end(m)) bad.push([i, 'the replay ends differently']); } }catch(e){ bad.push([i, String(e.stack).split('\n').slice(0, 3).join(' | ')]); } }
console.log(`muster stress: ${N} matches, ${musters} musters, ${replays} replays, ${bad.length} bad`, bad.slice(0, 5)); process.exit(bad.length ? 1 : 0);
