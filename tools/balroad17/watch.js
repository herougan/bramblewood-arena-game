#!/usr/bin/env node
// 2026-12-25 (package BALROAD17): watch a road fight turn by turn, and count what each side's cards do over many games. It plays the game's own
// playReferenceGame (tools/lib_bramble.js) with the engine wrapped to record events, so a watched game is the road measure's game of that seed.
//   node tools/balroad17/watch.js run --variants <file> --games 3 --seed 7300 [--only id] [--shard i --of n --out f]     (gauntlet.yml's CLI)
//   a variant: {id, map, key, deck?, rules?, leaders?, trace?: N games printed}   (deck / rules / leaders as tools/guestdeck3/probe.js)
//   sum rows.jsonl: a side's cards per game: played, pitched, rounds alive, damage to units and to the bramble, deaths
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const E = require(path.join(ROOT, 'bramblewood-engine.js')), make = E.makeSimEngine;
let W = null; // the watched game: {log, ev, trace}
E.makeSimEngine = (defs, rnd, o) => { const e = make(defs, rnd, W ? Object.assign({}, o, { recordEvents: true }) : o); if (!W) return e; W.defs = defs;
  const w = Object.assign({}, e), hook = (name, pos, after) => { w[name] = function (...a) { const ev = []; a[pos] = ev; const r = e[name].apply(e, a); after(a, ev, r); return r; }; };
  hook('roundStart', 4, (a, ev) => W.on('start', a[1], a[0], ev)); hook('aiTakeTurn', 4, (a, ev) => W.on('turn' + a[2], null, a[0], ev)); hook('resolveCombat', 3, (a, ev) => W.on('combat', null, a[0], ev));
  return w; };
const PR = require('../guestdeck3/probe.js'); // its variant fields (deck, rules, leaders) through the same hook on map-fields.json
const G = PR.G;
const units = p => [].concat(...['left', 'center', 'right'].map(s => (p.row[s] || []).map(c => ({ c, r: 0 }))), ...((p.reserve || []).map((r, i) => Object.values(r || {}).map(c => ({ c, r: i + 1 }))))).filter(x => x.c && x.c.hp > 0).sort((a, b) => a.r - b.r || (a.c.slot || 0) - (b.c.slot || 0));
const root = (defs, id) => { const d = defs[id] || {}; return String(d.derivedFrom ? root(defs, d.derivedFrom) : id).replace(/@.*/, ''); };
const show = (p, defs) => `HQ ${p.hq.hp}${(p.hq.shieldLayers || []).length ? '+sh' + p.hq.shieldLayers.reduce((t, x) => t + (typeof x === 'number' ? x : x.hp || x.amount || 0), 0) : ''} lum ${p.lumber} st ${p.stone} hand ${p.hand.length}[${p.hand.map(h => root(defs, h.defId || h)).join(',')}] deck ${p.deck.length} | ` +
  units(p).map(({ c, r }) => `${r ? 'r' + r + '/' : ''}${c.slot}:${root(defs, c.defId)} ${c.atk}/${c.hp}${c.wait || c.cooldown ? 'w' + (c.wait || c.cooldown) : ''}${c.stunned ? 'STUN' : ''}${c.frozen ? 'FRZ' : ''}${c.equipment ? '+eq' : ''}`).join('  ');
function watch(ctx, g, trace) {
  const cards = { A: {}, B: {} }, who = {}, tot = { A: { hq: 0, plays: 0, pitch: 0 }, B: { hq: 0, plays: 0, pitch: 0 } }, types = {}, lines = [], curve = []; let round = 1;
  const rec = (s, id) => (cards[s][id] = cards[s][id] || { plays: 0, alive: 0, dmgU: 0, dmgHQ: 0, deaths: 0, swings: 0 });
  W = { defs: null, on(phase, r, P, ev) { const defs = W.defs; if (phase === 'start') round = r;
    for (const x of ev) { const s = x.side, id = x.defId ? root(defs, x.defId) : null; types[x.type] = (types[x.type] || 0) + 1;
      if (x.type === 'play') { tot[s].plays++; rec(s, id).plays++; } else if (x.type === 'death') rec(s, id).deaths++;
      else if (x.type === 'hit' || x.type === 'hitHQ' || x.type === 'pierceHQ') { const as = s, aid = root(defs, x.attDefId || x.fromDefId || x.defId || '?'), n = Number(x.dmg != null ? x.dmg : x.amount != null ? x.amount : x.damage) || 0; const o = rec(as || '?', aid); o.swings++; if (x.type === 'hit') o.dmgU += n; else { o.dmgHQ += n; } } }
    if (phase === 'combat') [['A', 1], ['B', 2]].forEach(([s, i]) => units(P[i]).forEach(({ c }) => rec(s, root(defs, c.defId)).alive++));
    if (phase === 'combat') curve.push([round, P[1].hq.hp, P[2].hq.hp, (P[2].hq.shieldLayers || []).length, units(P[1]).length, units(P[2]).length, P[1].lumber, P[2].lumber, P[2].hand.length]);
    if (trace) { const say = ev.map(x => { const k = Object.assign({}, x); delete k.type; ['uid', 'attUid', 'targetUid', 'pid', 'boardSide', 'side', 'moves'].forEach(z => delete k[z]); Object.keys(k).forEach(z => { if (/DefId$|^defId$/.test(z)) k[z] = root(defs, k[z] || ''); if (k[z] == null || typeof k[z] === 'object') delete k[z]; }); return `${x.type}${x.side ? ':' + x.side : ''}(${Object.entries(k).map(z => z.join('=')).join(' ')})`.slice(0, 150); });
      lines.push(`R${round} ${phase}: ${say.join('; ').slice(0, 2600)}`); if (phase !== 'start') { lines.push('   A ' + show(P[1], defs)); lines.push('   B ' + show(P[2], defs)); } } } };
  let r; try { r = G.playReferenceGame(ctx, g); } finally { W = null; }
  return { r, cards, tot, types, lines, curve };
}
function setup(v, seed, fn) { // probe.js's variant, then fn(ctx) while its fields are in place
  const keep = G.simulateReferenceFight; let out; const m = G.CONQUEST_MAPS.find(x => x.id === v.map), n = m.nodes.find(x => x.key === v.key), nn = Object.assign({}, n);
  if (v.deck) nn.deck = Object.assign({}, v.deck); ['shieldOverride', 'hqHp', 'leaders'].forEach(k => { if (v[k] !== undefined) { if (v[k] === null) delete nn[k]; else nn[k] = v[k]; } });
  const f3 = PR.MFO.maps[m.id] && PR.MFO.maps[m.id].fights[n.key], saved = f3 ? JSON.stringify(f3.rules) : null;
  if (v.rules && f3) Object.entries(v.rules).forEach(([k, x]) => { if (x === null) delete f3.rules[k]; else f3.rules[k] = x; });
  G.NODE_MAP_HINT.set(nn, m.id); try { out = fn(G.referenceFightSetup(m.id, nn, { seed0: seed })); } finally { if (f3) f3.rules = JSON.parse(saved); } return out;
}
function run() {
  const V = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')).variants, only = (arg('only', '') || '').split(',').filter(Boolean), games = +arg('games', 3), seed = Number(arg('seed', 7300)) || 7300, shard = +arg('shard', 0), of = +arg('of', 1), out = arg('out', null);
  if (out) fs.appendFileSync(out, '');
  V.filter(v => !only.length || only.includes(v.id)).filter((v, i) => i % of === shard).forEach(v => setup(v, seed, ctx => { const n = { A: {}, B: {} }, t = { A: { hq: 0, plays: 0 }, B: { hq: 0, plays: 0 } }; let win = 0, loss = 0, rounds = 0, plain = 0; const types = {}, curve = {};
    const lines = []; if (v.trace) lines.push(`#### ${v.id} mine ${JSON.stringify(ctx.mine)} leader ${ctx.ref.leader} L${ctx.ref.level}; foe ${JSON.stringify(ctx.enemyDeck)} leaders ${JSON.stringify(ctx.setup.reserveLeaders)} hq ${JSON.stringify(ctx.sc.hp)} sh ${ctx.sc.shield}; rules ${JSON.stringify(ctx.rules)}`);
    for (let g = 0; g < games; g++) { const x = watch(ctx, g, g < (v.trace || 0)); if (g < 6) { const p = G.playReferenceGame(ctx, g); plain += p.win === x.r.win && p.rounds === x.r.rounds ? 1 : 0; } win += x.r.win; loss += x.r.loss; rounds += x.r.rounds;
      if (g < (v.trace || 0)) lines.push(`## ${v.id} game ${g}: ${x.r.win ? 'player wins' : x.r.loss ? 'CPU wins' : 'draw'} in ${x.r.rounds}`, ...x.lines);
      ['A', 'B'].forEach(s => { t[s].plays += x.tot[s].plays; Object.entries(x.cards[s]).forEach(([id, o]) => { const q = (n[s][id] = n[s][id] || { plays: 0, alive: 0, dmgU: 0, dmgHQ: 0, deaths: 0, swings: 0 }); Object.keys(q).forEach(k => { q[k] += o[k]; }); }); });
      Object.entries(x.types).forEach(([k, c]) => { types[k] = (types[k] || 0) + c; }); x.curve.forEach(c => { const q = (curve[c[0]] = curve[c[0]] || c.map(() => 0).concat(0)); c.forEach((z, i) => { q[i] += z; }); q[c.length]++; }); }
    const row = { id: v.id, map: v.map, key: v.key, games, seed, win: Math.round(win / games * 1000) / 10, loss: Math.round(loss / games * 1000) / 10, rounds: Math.round(rounds / games * 10) / 10, same: plain + '/' + Math.min(6, games), cards: n, types, curve: Object.fromEntries(Object.entries(curve).filter(([r]) => r <= 14).map(([r, c]) => [r, c.slice(1, -1).map(z => Math.round(z / c[c.length - 1] * 10) / 10)])) };
    if (out) fs.appendFileSync(out, JSON.stringify(row) + '\n'); lines.forEach(l => console.log(l)); console.log(brief(row)); }));
}
const brief = r => { const L = [`== ${r.id} ${r.map} ${r.key}: win ${r.win} loss ${r.loss} rounds ${r.rounds} (${r.games} games, seed ${r.seed}; same as unwatched ${r.same})`];
  ['A', 'B'].forEach(s => L.push(`  ${s === 'A' ? 'player' : 'CPU   '} ` + Object.entries(r.cards[s] || {}).sort((a, b) => b[1].plays - a[1].plays).map(([id, o]) => `${id} play ${(o.plays / r.games).toFixed(1)} alive ${(o.alive / Math.max(1, o.plays)).toFixed(1)} dU ${(o.dmgU / r.games).toFixed(1)} dHQ ${(o.dmgHQ / r.games).toFixed(1)}`).join(' | ')));
  L.push('  round: myHQ foeHQ foeShieldLayers myUnits foeUnits myLum foeLum foeHand'); Object.entries(r.curve).forEach(([k, c]) => L.push(`   ${k}: ${c.join(' ')}`)); L.push('  events ' + Object.entries(r.types).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, c]) => `${k} ${(c / r.games).toFixed(1)}`).join(', ')); return L.join('\n'); };
if (argv[0] === 'run') run(); else if (argv[0] === 'sum') argv.slice(1).forEach(f => fs.readFileSync(f, 'utf8').split('\n').filter(l => l.startsWith('{')).forEach(l => console.log(brief(JSON.parse(l)))));
module.exports = { watch, setup };
