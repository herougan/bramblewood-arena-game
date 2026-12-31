#!/usr/bin/env node
// 2027-01-01 (package FXGAPS1, owner 01-01 03:43 "Vfx sfx too. And for any item we are missing that."): what a player meets on Maps 0-40, counted by playing it.
// Every fight of those maps is played n times with the road's own player and the engine's events are written down by moment: type and what tells two of them apart
// (kind, field, hook, cause). Each keeps one real event as a sample, which tools/fx/gaps.js then fires in the built page.
//   bash tools/pipeline/locked.sh --class sim node tools/fx/gaps_play.js --out tests/out/fxgaps/play.json [--games 2] [--max 40] [--seed 7300]
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d)=>{ const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const keyOf = ev=> [ev.type, ev.kind || ev.field || ev.hook || ev.floor || ev.tile || ev.cause || ev.why || (ev.type === 'hit' && ev.dmgType !== 'physical' && ev.dmgType) || ''].filter(Boolean).join(':');
// the skills of the unit that did it (or, with nobody named, of the one it happened to): a moment nearly always done by holders of one skill is that skill's
const skills = (ev, defs)=>{ const d = defs[ev.attDefId || ev.fromDefId || ev.defId || ev.targetDefId] || {}; return Object.keys(d.effects || {}).concat((d.triggers || []).map(t=> 'on:' + (t.hook || t.on))); };
if(require.main === module){
  const E = require(path.join(ROOT, 'bramblewood-engine.js')), make = E.makeSimEngine; let on = null;
  E.makeSimEngine = (defs, rnd, o)=>{ const e = make(defs, rnd, on ? Object.assign({}, o, {recordEvents: true}) : o); if(!on) return e; const w = Object.assign({}, e);
    [['roundStart', 4], ['aiTakeTurn', 4], ['resolveCombat', 3]].forEach(([n, pos])=>{ w[n] = function(...a){ const ev = []; a[pos] = ev; const r = e[n].apply(e, a); on(ev, defs); return r; }; }); return w; };
  const {G, MAPS} = require('../lib_bramble.js'), max = +arg('max', 40), games = +arg('games', 2), seed = +arg('seed', 7300), out = {}, t0 = Date.now(); let fights = 0;
  MAPS.filter(m=>{ const n = G.mapNumberOf(m.id); return n != null && n >= 0 && n <= max; }).forEach(m=> (m.nodes || []).filter(n=> n.deck && !n.locked).forEach(n=>{ let ctx; try{ G.NODE_MAP_HINT.set(n, m.id); ctx = G.referenceFightSetup(m.id, n, {seed0: seed}); }catch(e){ return; } fights++;
    for(let g = 0; g < games; g++){ const met = new Set(); on = (evs, defs)=> evs.forEach(ev=>{ const k = keyOf(ev), o = out[k] || (out[k] = {n: 0, games: 0, maps: [], by: {}, ev: null}); o.n++; if(!met.has(k)){ met.add(k); o.games++; }
        const no = G.mapNumberOf(m.id); if(!o.maps.includes(no)) o.maps.push(no); skills(ev, defs).forEach(s=> o.by[s] = (o.by[s] || 0) + 1); if(!o.ev) o.ev = JSON.parse(JSON.stringify(ev)); });
      try{ G.playReferenceGame(ctx, g); }catch(e){ console.log('! ' + m.id + ' ' + n.key, String(e.message).slice(0, 100)); } on = null; } }));
  const cards = {}, seen = new Set(), P = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')).maps; // carriers: the cards on those maps' lists
  Object.keys(P).forEach(id=>{ const n = G.mapNumberOf(id); if(n == null || n > max) return; [].concat(P[id].cards || [], P[id].special || [], ...Object.values(P[id].submaps || {})).forEach(c=>{ const d = G.getCardDefs()[c]; if(!d || seen.has(c)) return; seen.add(c); Object.keys(d.effects || {}).forEach(k=> cards[k] = (cards[k] || 0) + 1); }); });
  const file = path.resolve(ROOT, arg('out', 'tests/out/fxgaps/play.json')); fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, JSON.stringify({fights, games: fights * games, seed, max, cards, keys: out}));
  console.log(`${fights} fights, ${fights * games} games, ${Object.keys(out).length} moments, ${Math.round((Date.now() - t0) / 1000)} s`);
}
module.exports = {keyOf};
