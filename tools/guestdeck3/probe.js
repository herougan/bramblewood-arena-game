#!/usr/bin/env node
// 2026-12-25 (package GUESTDECK3): one fight's road win rate with a trial deck / Shield / Health / field change, played as `skirmish_pass measure`
// plays it (G.simulateReferenceFight, seeds K + 37g), for the stuck fights where the levers are a card, a gimmick or the fields
// (canonical/map-fields.json is read through a hook, so a trial's fields replace the fight's for that game set only).
//   node tools/guestdeck3/probe.js <variants.json> [--games 200] [--seed 7300] [--only id,id] [--out rows.jsonl]
//   a variant: {id, map, key, deck?, shieldOverride?, hqHp?, rules?: {k: v | null (null drops the key)}, bossGimmick?: id | null, leaders?: [...]}
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const MF = path.join(ROOT, 'canonical', 'map-fields.json'), rd = fs.readFileSync;
fs.readFileSync = function (p, ...a) { const r = rd.call(this, p, ...a); return typeof p === 'string' && path.resolve(p) === MF && /lib_bramble/.test(new Error().stack) ? '(globalThis.__GD3_MF = ' + r + ')' : r; };
const G = require('../lib_bramble.js').G; fs.readFileSync = rd;
const MFO = globalThis.__GD3_MF;
function play(v, games, seed) {
  const m = G.CONQUEST_MAPS.find(x => x.id === v.map), n = m.nodes.find(x => x.key === v.key), nn = Object.assign({}, n);
  if (v.deck) nn.deck = Object.assign({}, v.deck);
  ['shieldOverride', 'hqHp', 'leaders', 'showcase'].forEach(k => { if (v[k] === undefined) return; if (v[k] === null) delete nn[k]; else nn[k] = v[k]; });
  if (v.bossGimmick !== undefined) { nn.rules = Object.assign({}, n.rules || {}); if (v.bossGimmick === null) delete nn.rules.bossGimmick; else nn.rules.bossGimmick = v.bossGimmick; }
  const f3 = MFO.maps[m.id] && MFO.maps[m.id].fights[n.key], saved = f3 ? JSON.stringify(f3.rules) : null;
  if (v.rules) { if (f3) { Object.entries(v.rules).forEach(([k, x]) => { if (x === null) delete f3.rules[k]; else f3.rules[k] = x; }); }
    else { nn.rules = Object.assign({}, nn.rules || n.rules || {}); Object.entries(v.rules).forEach(([k, x]) => { if (x === null) delete nn.rules[k]; else nn.rules[k] = x; }); } }
  G.NODE_MAP_HINT.set(nn, m.id);
  try { const q = G.simulateReferenceFight(m.id, nn, games, { seed0: seed, deck: null, refSet: null });
    return { win: Math.round(q.wins / games * 1000) / 10, loss: Math.round(q.losses / games * 1000) / 10, rounds: q.avgRounds == null ? null : Math.round(q.avgRounds * 10) / 10, hp: q.hp, shield: q.shield };
  } finally { if (f3) f3.rules = JSON.parse(saved); }
}
if (require.main === module) {
  const V = JSON.parse(fs.readFileSync(path.resolve(argv[0]), 'utf8')), list = (V.variants || V), only = (arg('only', '') || '').split(',').filter(Boolean);
  const games = +arg('games', 200), seed = +arg('seed', 7300), out = arg('out', null);
  for (const v of list.filter(x => !only.length || only.includes(x.id))) { const t = Date.now(), r = play(v, games, seed);
    const row = Object.assign({ id: v.id, map: v.map, key: v.key, code: v.code, why: v.why, games, seed }, r, { ms: Date.now() - t });
    console.log(`${(v.id || '').padEnd(14)} ${String(r.win).padStart(5)}  hp ${r.hp} sh ${r.shield} r ${r.rounds}  ${v.why || ''}`);
    if (out) fs.appendFileSync(out, JSON.stringify(Object.assign({}, v, row)) + '\n'); }
}
module.exports = { play, G, MFO };
