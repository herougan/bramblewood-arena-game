#!/usr/bin/env node
// RAIDPOLISH1 (2026-12-25, release gate G2): win rates of every dungeon kind a player can enter, on GitHub (gauntlet.yml's run / sum CLI).
//   {"id": "vault-solo", "coop": "solo", "deck": "ref16"}   whole Tidelock Vault runs (tools/mp1_coop_sim.js's playRun): solo | duo
//   {"id": "mm-1", "map": "mm", "floor": 1, "deck": 11}     one endless floor, or {"map": "mjd", "key": "10-B-4", "deck": 22}: the Map <deck>
//                                                          reference at that map's level (the game's own simulateReferenceFight)
//   node tools/raidpolish1/gh_dungeons_2026_12_25.js run --variants f [--only ids] --games N --seed g0 --shard i --of n --out f | sum rows.jsonl
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), a = process.argv.slice(2), opt = (k, d)=>{ const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
if(a[0] === 'run'){
  const only = opt('only', '') ? opt('only').split(',') : null, V = JSON.parse(fs.readFileSync(path.resolve(ROOT, opt('variants')), 'utf8')).variants.filter(v=> !only || only.includes(v.id));
  const N = +opt('games', 60), g0 = Number(opt('seed', 0)) || 0, sh = +opt('shard', 0), of = +opt('of', 1), out = opt('out', 'part.jsonl'), G = require(path.join(ROOT, 'tools/lib_bramble.js')).G, jobs = [];
  let coop = null; V.forEach(v=>{ for(let g = 0; g < N; g++) jobs.push([v, g0 + g]); }); fs.writeFileSync(out, '');
  jobs.forEach(([v, g], i)=>{ if(i % of !== sh) return; const row = {v: v.id, g};
    if(v.coop){ coop = coop || require(path.join(ROOT, 'tools/mp1_coop_sim.js')); const h = coop.C.DUNGEONS.hollow; h.orig = h.orig || h.floors.map(f=> f.castle); h.floors.forEach((f, k)=>{ f.castle = Math.round(h.orig[k] * (v.castleMult || 1)); }); // castleMult: every part's bramble; ally: the CPU ally's ghost-deck stage (trials)
      const Gh = require(path.join(ROOT, 'bramblewood-ghosts.js')); Gh.gen0 = Gh.gen0 || Gh.generateGhostDeck; Gh.generateGhostDeck = (d, st, sd)=> Gh.gen0(d, v.ally || st, sd);
      const seed = (7100 + 7919 * g) >>> 0, r = coop.playRun(coop.seatsFor(v.coop, coop.decksFor(v.deck), seed), seed); row.win = r.cleared ? 1 : 0; row.parts = r.parts.filter(p=> p.won).length; row.rounds = r.rounds; }
    else { const m = G.CONQUEST_MAPS.find(x=> x.id === v.map); if(v.stage) m.shieldMap = v.stage; /* the map its fights count as, a trial */ let n = m.nodes.find(x=> v.key ? x.key === v.key : x.floor === v.floor); if(v.edit) n = Object.assign({}, n, v.edit); /* a trial of the fight's own numbers */ const roads = Object.keys(G.WINRATE_REF_DECKS.road).map(Number).filter(k=> k <= v.deck); G.NODE_MAP_HINT.set(n, v.map);
      const r = G.simulateReferenceFight(v.map, n, 1, {seed0: 9100 + 37 * g, deck: G.WINRATE_REF_DECKS.road[Math.max(...roads)], level: G.referencePlayerLevel(v.deck)}); row.win = r.win; }
    fs.appendFileSync(out, JSON.stringify(row) + '\n'); });
} else if(a[0] === 'sum'){
  const by = {}; fs.readFileSync(a[1], 'utf8').split('\n').filter(Boolean).map(JSON.parse).forEach(r=> (by[r.v] = by[r.v] || []).push(r));
  Object.keys(by).sort().forEach(k=>{ const rs = by[k], w = rs.reduce((t, r)=> t + r.win, 0); console.log(`${k}: wins ${w}/${rs.length} (${(100 * w / rs.length).toFixed(1)}%)${rs[0].parts != null ? `, parts won ${(rs.reduce((t, r)=> t + r.parts, 0) / rs.length).toFixed(2)}, ${Math.round(rs.reduce((t, r)=> t + r.rounds, 0) / rs.length)} rounds` : ''}`); });
} else { console.log('usage: run | sum'); process.exit(2); }
