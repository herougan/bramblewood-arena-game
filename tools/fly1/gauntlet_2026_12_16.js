#!/usr/bin/env node
// FLY1 (2026-12-16): DECKS1's gauntlet (the 34 PRO / BPRO decks of Maps 15-20 as Level 6 mirrors, CPU Smart both seats, seats swapped,
// the PRO map's average field; and the road bosses 20-9, 29-7, 20-10 as the game builds them; score 75% mirrors + 25% bosses) for fixed
// decks and their variants, sharded for GitHub (.github/workflows/gauntlet.yml, by hand). The game core is DECKS1's driver
// (/home/claude/decks1/tools/d1.js, outside the repo: it reads the owner's collection), trimmed to fixed decks; Vulnerable (Rend) benched
// as there, so the numbers compare with DECKS1's.
//   node tools/fly1/gauntlet_2026_12_16.js run --variants <json> [--only a,b] [--games 32] [--seed fly1-a] [--shard i --of n] [--workers k] [--out f.jsonl]
//   node tools/fly1/gauntlet_2026_12_16.js sum <rows.jsonl> [more.jsonl]    the weighted win rate per variant (± 95%)
// Variant mods (my seat only; the opponent's copies of the same card keep theirs): see applyMods. A fit grows the stats back to the card's
// budget use before the edit (tools/skill_costs.js budget at Level 1, the shape kept), then levels them to 6 by the game's statsAtLevel.
'use strict';
const path = require('path'), fs = require('fs');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..', '..');
const O = require(path.join(ROOT, 'tools/opt/deckopt.js')), PS = require(path.join(ROOT, 'tools/opt/pro_skirmishes.js'));
const LEVEL = 6, AI = 1;
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const arg = (a, k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };

function benchVulnerable(D) { // as DECKS1: Rend off (FRAG1-1)
  Object.keys(D).forEach(id => { const d = D[id]; if (!d) return; const e = d.effects;
    if (e) { if (e.rend != null) delete e.rend; if (Array.isArray(e.triggers)) e.triggers = e.triggers.filter(x => !(x && x.do === 'rend')); }
    if (d.levelSkills) Object.values(d.levelSkills).forEach(s => { if (s && s.rend != null) delete s.rend; });
    if (d.levelBonus) Object.values(d.levelBonus).forEach(b => { if (b && b.skills && b.skills.rend != null) delete b.skills.rend; }); });
}
function loadAll() { const gm = O.loadGame(ROOT); benchVulnerable(gm.D); gm.pro = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/pro-skirmishes.json'), 'utf8')); return gm; }
function proEntry(gm, id) { for (const mid of Object.keys(gm.pro.maps)) { const ent = gm.pro.maps[mid]; for (const k of ['pro', 'bpro', 'wpro']) for (const e of ent[k] || []) if (e.id === id) return { mid, ent, e }; } throw new Error('no PRO ' + id); }
function fightNode(gm, key) { for (const m of gm.G.CONQUEST_MAPS) { const n = (m.nodes || []).find(x => x.key === key); if (n) return { map: m, node: n }; } throw new Error('no fight ' + key); }
function levelled(gm, mapId, node, deck, leader) {
  const d = Object.assign({}, deck); if (leader) d[leader] = (d[leader] || 0) + 1;
  const c = gm.G.referenceFightSetup(mapId, node, { deck: d, level: LEVEL, noLeader: true });
  const mine = Object.assign({}, c.mine); let lid = null;
  if (leader) { lid = Object.keys(mine).find(x => x === leader || x.indexOf(leader + '@p') === 0); if (--mine[lid] <= 0) delete mine[lid]; }
  return { c, mine, lid };
}
function gauntlet(gm) {
  const mir = [].concat(...Object.values(gm.pro.maps).filter(x => x.map >= 15 && x.map <= 20 && !x.side).map(x => (x.pro || []).concat(x.bpro || []).map(e => e.id)));
  const roads = ['20-9', '29-7', '20-10'];
  return mir.map(id => ({ key: 'm|' + id, kind: 'mirror', id, weight: 0.75 / mir.length })).concat(roads.map(id => ({ key: 'r|' + id, kind: 'road', id, weight: 0.25 / roads.length })));
}
function makeContexts(gm, entries, seed) {
  return entries.map(en => {
    if (en.kind === 'mirror') {
      const { mid, ent, e } = proEntry(gm, en.id), map = gm.G.CONQUEST_MAPS.find(m => m.id === mid);
      const probe = PS.proNode(gm, map, { id: 'probe-' + e.id, name: 'probe', deck: {}, level: LEVEL, leaders: [] }, ent.field || {});
      const L = levelled(gm, map.id, probe, e.deck, (e.leaders || [])[0]);
      const opp = {}; Object.keys(L.mine).concat(L.lid ? [L.lid] : []).forEach(id => { if (id.indexOf('@') > 0) opp[id] = L.c.defs[id]; });
      return { en, kind: 'mirror', mapId: map.id, node: probe, rules: L.c.rules, mode: L.c.mode, myCastle: L.c.myCastle, oppMine: L.mine, oppLeader: L.lid, oppDefs: opp, seedBase: fnv(seed + '|' + en.key) };
    }
    const { map, node } = fightNode(gm, en.id);
    return { en, kind: 'road', mapId: map.id, node, seedBase: fnv(seed + '|' + en.key) };
  });
}

// ---------------------------------------------------------------- variants
let SC_T = null;
function costTable() { if (!SC_T) { const SC = require(path.join(ROOT, 'tools/skill_costs.js')); SC_T = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/skill-costs.json'), 'utf8'))); } return SC_T; }
// a card's line after an edit (Flying off, a Lumber cost): the stats grown (Attack 0-3 up, Health up) to the budget use it had before the
// edit (tools/skill_costs.js budget at Level 1), the shape kept
function fitLine(base, edit) {
  const T = costTable(), b0 = T.budget(base, {}), use0 = b0.x1 / b0.N, ed = Object.assign({}, base, edit);
  const A0 = +base.attack || 0, H0 = +base.health || 0, e = ed.effects || {}, lockA = A0 === 0 || !!(e.archer && !(Number(e.archer) < 0)), cands = [];
  for (const dA of lockA ? [0] : [0, 1, 2, 3]) for (let dH = 0; dH <= 30; dH++) {
    const t = Object.assign({}, ed, { attack: A0 + dA, health: H0 + dH }), b = T.budget(t, {});
    if (!(b.x1 <= b.N + 1e-9 && b.x2 <= b.N2 + 1e-9)) break;
    cands.push({ A: A0 + dA, H: H0 + dH, use: b.x1 / b.N, shape: Math.abs((A0 + dA) / (H0 + dH) - A0 / Math.max(1, H0)) });
  }
  if (!cands.length) return { attack: A0, health: H0, use0, use: null };
  cands.sort((a, b) => Math.abs(a.use - use0) - Math.abs(b.use - use0) || a.shape - b.shape);
  return { attack: cands[0].A, health: cands[0].H, use0, use: cands[0].use };
}
function groundLine(base) { const e = Object.assign({}, base.effects); delete e.flying; return Object.assign(fitLine(base, { effects: e }), { effects: e }); }
// my seat's copies under the variant's mods, renamed (~v) so an opponent's copy of the same card keeps its own def. Deck cards and leader:
// 'nofly' Flying off (same stats); 'ground' Flying off + fit; 'nofly:<ids>' Flying off those cards. Deck cards only: 'cost1' a free card
// costs 1 Lumber (same stats); 'cost1fit' + fit. Leader only: 'noesprit' (Esprit off at every level), 'nokinship'; 'leaderfit' + its stats
// back to its Level-6 budget use.
const LEADER_KEYS = { noesprit: ['esprit', 'espritHp', 'espritWho'], nokinship: ['kinship'] };
function applyMods(gm, defs, mine, lid, mods) {
  if (!mods || !mods.length) return { defs, mine, lid };
  const D2 = Object.assign({}, defs), mine2 = {}, only = new Set(), has = k => mods.includes(k);
  mods.filter(m => m.indexOf('nofly:') === 0).forEach(m => m.slice(6).split(',').forEach(x => only.add(x)));
  const conv = (id, isLeader) => { const d = defs[id]; if (!d) return id; const root = d.derivedFrom || d.id, base = gm.D[root], e0 = d.effects || {};
    const offFly = !!e0.flying && (has('nofly') || has('ground') || only.has(root)), cost1 = !isLeader && !(+d.cost > 0) && (has('cost1') || has('cost1fit'));
    const lk = isLeader ? [].concat(...Object.keys(LEADER_KEYS).filter(has).map(k => LEADER_KEYS[k])).filter(k => e0[k] != null) : [];
    if (!offFly && !cost1 && !lk.length) return id;
    const nid = id + '~v'; if (D2[nid]) return nid; const o = Object.assign({}, d, { id: nid, effects: Object.assign({}, e0) });
    if (offFly) delete o.effects.flying; lk.forEach(k => delete o.effects[k]); if (cost1) o.cost = 1;
    if (lk.length && has('leaderfit')) { // the leader's stats grown back to its Level-6 budget use before the skills came off (at Level 6)
      const T = costTable(), at = (A, H, e) => T.budget(Object.assign({}, d, { id: root, attack: A, health: H, effects: e, levelSkills: undefined, levelBonus: undefined }), { level: d.level || LEVEL }); // id: the card's own (its obtain map)
      const b0 = at(d.attack, d.health, e0), use0 = b0.x1 / b0.N, c = [];
      for (const dA of [0, 1, 2, 3]) for (let dH = 0; dH <= 30; dH++) { const b = at(d.attack + dA, d.health + dH, o.effects); if (!(b.x1 <= b.N + 1e-9 && b.x2 <= b.N2 + 1e-9)) break; c.push({ A: d.attack + dA, H: d.health + dH, u: b.x1 / b.N, sh: Math.abs((d.attack + dA) / (d.health + dH) - d.attack / d.health) }); }
      c.sort((a, b) => Math.abs(a.u - use0) - Math.abs(b.u - use0) || a.sh - b.sh); if (c.length) { o.attack = c[0].A; o.health = c[0].H; } }
    const fit = (offFly && has('ground')) || (cost1 && has('cost1fit'));
    if (fit) { const be = Object.assign({}, base.effects); if (offFly) delete be.flying; const g = fitLine(base, Object.assign({ effects: be }, cost1 ? { cost: 1 } : {}));
      const st = gm.G.statsAtLevel(Object.assign({}, base, { attack: g.attack, health: g.health, effects: be }, cost1 ? { cost: 1 } : {}), d.level || LEVEL); o.attack = st.attack; o.health = st.health; }
    D2[nid] = o; return nid; };
  Object.keys(mine).forEach(id => { const n = conv(id, false); mine2[n] = (mine2[n] || 0) + mine[id]; });
  return { defs: D2, mine: mine2, lid: lid ? conv(lid, true) : lid };
}

function mineIn(gm, ctx, v) {
  ctx.cache = ctx.cache || new Map(); let m = ctx.cache.get(v.id); if (m) return m;
  const L = levelled(gm, ctx.mapId, ctx.node, v.deck, v.leader || null);
  const X = applyMods(gm, L.c.defs, L.mine, L.lid, v.mods);
  m = ctx.kind === 'mirror' ? { defs: Object.assign({}, X.defs, ctx.oppDefs), mine: X.mine, lid: X.lid } : { defs: X.defs, mine: X.mine, lid: X.lid, c: L.c };
  ctx.cache.set(v.id, m); return m;
}
function playOne(gm, ctx, v, g) {
  const E = gm.E, G = gm.G, m = mineIn(gm, ctx, v), seed = (ctx.seedBase + Math.imul(g + 1, 2654435761)) >>> 0;
  const mirror = ctx.kind === 'mirror', aFirst = !mirror || g % 2 === 0, c = m.c;
  const engine = E.makeSimEngine(m.defs, gm.seededRng(seed), { recordEvents: false, battleMode: mirror ? ctx.mode : c.mode, rules: mirror ? ctx.rules : c.rules, aiAim: true, aiLevel: mirror ? AI : c.cpu });
  const sideOf = id => id === 1 ? 'A' : 'B', st = {}; let P;
  if (mirror) {
    const mc = ctx.myCastle; P = { 1: engine.newPlayer(1, aFirst ? m.mine : ctx.oppMine, mc), 2: engine.newPlayer(2, aFirst ? ctx.oppMine : m.mine, mc) };
    P[1].loopCards = []; P[2].loopCards = [];
    const l1 = aFirst ? m.lid : ctx.oppLeader, l2 = aFirst ? ctx.oppLeader : m.lid;
    if (l1) G.dealPlayerLeader(P[1], l1, m.defs); if (l2) G.dealPlayerLeader(P[2], l2, m.defs);
  } else {
    P = { 1: engine.newPlayer(1, m.mine, c.myCastle), 2: engine.newPlayer(2, c.enemyDeck, c.sc.character) };
    P[1].loopCards = []; P[2].loopCards = [];
    Object.assign(P[2].hq, c.setup.hq); if (c.setup.hq.shieldLayers) P[2].hq.shieldLayers = c.setup.hq.shieldLayers.slice();
    if (c.setup.reserveLeaders) P[2].reserveLeaders = c.setup.reserveLeaders.slice(); if (c.setup.openingExtra) P[2].openingExtra = c.setup.openingExtra;
    if (m.lid) G.dealPlayerLeader(P[1], m.lid, m.defs);
  }
  engine.draw(P[1], 3, 'A', st, null); engine.draw(P[2], 3, 'B', st, null);
  let r = 1, over = false, lastSig = null, stalled = 0;
  for (; r <= E.DRAW_ROUND_CAP && !over; r++) {
    engine.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1, 2].forEach(p => { P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if (r > 1) engine.roundStart(P, r, sideOf, st, null);
    engine.setAiLevel(AI); engine.aiTakeTurn(P, sideOf, 1, st, null); engine.setAiLevel(mirror ? AI : c.cpu); engine.aiTakeTurn(P, sideOf, 2, st, null);
    over = engine.resolveCombat(P, sideOf, st, null, r % 2 === 0 ? 1 : 2); if (over) break;
    const sig = E.boardSignature(P); stalled = (sig === lastSig && E.noActionsLeft(P)) ? stalled + 1 : 0; lastSig = sig; if (stalled >= 2 && r >= E.STALL_DRAW_FROM_ROUND) break;
    engine.draw(P[1], 1, 'A', st, null); engine.draw(P[2], 1, 'B', st, null);
  }
  const me = aFirst ? 1 : 2, foe = 3 - me, meDead = P[me].hq.hp <= 0, foeDead = P[foe].hq.hp <= 0;
  const w = over && foeDead && !meDead ? 1 : 0, l = meDead && !foeDead ? 1 : 0;
  return { s: mirror ? (w ? 1 : l ? 0 : 0.5) : w, w, l, r };
}

// ---------------------------------------------------------------- workers
if (!isMainThread && workerData && workerData.fly1) {
  const gm = loadAll(), ctxs = makeContexts(gm, gauntlet(gm), workerData.seed), V = workerData.variants;
  parentPort.on('message', ([vi, ei, a, b]) => { try { let s = 0, w = 0, l = 0, rr = 0; for (let g = a; g < b; g++) { const x = playOne(gm, ctxs[ei], V[vi], g); s += x.s; w += x.w; l += x.l; rr += x.r; }
    parentPort.postMessage({ ok: [vi, ei, s, b - a, w, l, rr] }); } catch (e) { parentPort.postMessage({ err: String(e && e.stack || e) }); } });
  parentPort.postMessage({ ready: true });
}
function loadVariants(file, only) {
  const J = JSON.parse(fs.readFileSync(file, 'utf8')), byId = {};
  const out = J.variants.map(v => { const b = v.base ? byId[v.base] : null; const x = Object.assign({}, b ? { deck: b.deck, leader: b.leader, mods: b.mods || [] } : {}, v);
    if (v.base && v.mods) x.mods = (b.mods || []).concat(v.mods); if (v.leader === null) x.leader = null; byId[v.id] = x; return x; });
  return only ? out.filter(v => only.includes(v.id)) : out;
}
async function cmdRun(a) {
  const seed = arg(a, 'seed', 'fly1-a'), games = +arg(a, 'games', 32), shard = +arg(a, 'shard', 0), of = +arg(a, 'of', 1), nw = +arg(a, 'workers', 2);
  const only = arg(a, 'only', null), V = loadVariants(arg(a, 'variants'), only ? only.split(',') : null), outF = arg(a, 'out', null);
  const gm = loadAll(), entries = gauntlet(gm);
  const jobs = []; V.forEach((v, vi) => entries.forEach((e, ei) => jobs.push([vi, ei, 0, games]))); const mine = jobs.filter((j, i) => i % of === shard);
  const t0 = Date.now(), rows = [], ws = [];
  await new Promise((done, fail) => { let next = 0, live = 0;
    const feed = w => { if (next < mine.length) { live++; w.postMessage(mine[next++]); } else if (!live) done(); };
    for (let i = 0; i < Math.min(nw, mine.length || 1); i++) { const w = new Worker(__filename, { workerData: { fly1: true, seed, variants: V } }); ws.push(w);
      w.on('message', m => { if (m.err) return fail(new Error(m.err)); if (m.ready) return feed(w); live--; const [vi, ei, s, n, wn, l, rr] = m.ok;
        rows.push({ variant: V[vi].id, entry: entries[ei].key, kind: entries[ei].kind, weight: entries[ei].weight, s, n, w: wn, l, rounds: Math.round(rr / n * 100) / 100, seed }); feed(w); if (!live && next >= mine.length) done(); });
      w.on('error', fail); } });
  ws.forEach(w => w.terminate());
  const txt = rows.map(r => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : '');
  if (outF) fs.appendFileSync(outF, txt); else process.stdout.write(txt);
  console.error(`fly1 gauntlet: shard ${shard}/${of}, ${mine.length} jobs, ${mine.length * games} games in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
function cmdSum(files) {
  const rows = [].concat(...files.map(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(JSON.parse))), by = {};
  rows.forEach(r => { const v = by[r.variant] = by[r.variant] || {}; const e = v[r.entry] = v[r.entry] || { s: 0, n: 0, weight: r.weight, kind: r.kind }; e.s += r.s; e.n += r.n; });
  const out = [];
  Object.keys(by).forEach(id => { const E = Object.values(by[id]); let f = 0, se2 = 0, W = 0, mS = 0, mN = 0, rS = 0, rN = 0;
    E.forEach(e => { const p = e.s / e.n; f += e.weight * p; W += e.weight; se2 += e.weight * e.weight * Math.max(p * (1 - p), 0.25 / e.n) / e.n; if (e.kind === 'mirror') { mS += e.s; mN += e.n; } else { rS += e.s; rN += e.n; } });
    out.push({ id, f: f / W, ci: 1.96 * Math.sqrt(se2) / W, mirror: mS / mN, road: rS / rN, games: mN + rN, entries: E.length }); });
  out.sort((a, b) => b.f - a.f).forEach(o => console.log(`${o.id.padEnd(18)} ${(o.f * 100).toFixed(1)}% ±${(o.ci * 100).toFixed(1)}  PRO/BPRO ${(o.mirror * 100).toFixed(1)}  bosses ${(o.road * 100).toFixed(1)}  games ${o.games} (${o.entries} entries)`));
  return out;
}
if (isMainThread && require.main === module) {
  const a = process.argv.slice(2);
  (a[0] === 'run' ? cmdRun(a) : a[0] === 'sum' ? Promise.resolve(cmdSum(a.slice(1))) : Promise.reject(new Error('usage: run | sum'))).catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { loadAll, gauntlet, makeContexts, playOne, groundLine, fitLine, applyMods, loadVariants, cmdSum };
