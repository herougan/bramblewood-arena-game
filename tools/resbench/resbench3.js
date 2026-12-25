#!/usr/bin/env node
// 2026-12-01 (package RESBENCH3, owner 12-01 00:00: "Make sure skills like resources with tertiary effects are measured effectively and
// correctly such as delivery and a skill that gives all allies +N armour until end of turn when ready."). Measurement only: no card, deck,
// price or budget edit. The SKWORTH3 reference-deck frame (tools/skworth3/skworth3.js) with RESBENCH's paired method and SKWORTH3-A0's placebo:
//   - context = a home map of the skill: its reference deck (at its level) against the same deck, under the map's first fight's rules;
//   - T = a plain Common test creature sized by bramblewood-budget.js at the map's level with the replaced card's cost and Wait; 4 copies of T
//     take the place of one 4-copy card of the reference deck (the 4-copy card with the fewest skills, not Flying / Tide / an archer);
//   - every variant of a context plays the same games (game g = the same engine seed, the swapped cards in the same deck positions);
//   - calibration: the 4 T +2 Health (8 points), +1 Attack (12), +1/+2 (20); slope = ΔWR per budget point (3A + H) through the origin;
//   - placebo: T with an effect key the engine does not know (the CPU's +1.5-a-key bias), x4 and x1; worth a copy = (ΔWR skill - ΔWR placebo
//     at the same copies) / slope / copies; SE = bootstrap over games with the pairs kept (carries the slope's error).
// Skills (k = carriers among the 4 T):
//   Delivery 1 / 2 (Lumber, once on Ready), Forestry 1, Nursing 1, Herbalist 1, Inspiring 1 / 2: k = 4.
//   Team Armor N (not a built skill): "all allies +N Armor until end of turn" composed from built parts only (engine triggers, nothing new):
//     every turn while Ready  = [{perTurn: Grant {Armor N} to every ally}, {onDeath: Grant {Armor 0} to every ally}]
//     once (its first Ready turn) = [{perTurn: Grant {Armor 0} to every ally}, {perTurn, once: Grant {Armor N} to every ally}, {onDeath: Grant {Armor 0}}]
//     Per Turn fires at the round's start, before any swing, only while Ready (not Waiting, Stunned, Frozen, Asleep); a later Grant of the same
//     key replaces the earlier one, so Armor 0 ends it (next round's start, or the carrier's death). Two carriers would not stack, so k = 1.
//   node tools/resbench/resbench3.js plan | run --games 1200 --shard 0/2 | report
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..');
const O = require(path.join(ROOT, 'tools', 'opt', 'deckopt.js'));
const BL = require(path.join(ROOT, 'tools', 'bench', 'lib.js'));
const R1 = require(path.join(ROOT, 'tools', 'resbench', 'resbench.js'));
const OUT = path.join(ROOT, 'docs', 'balance', 'resbench'), VERSION = '1.0.0 (2026-12-01, RESBENCH3)', AI = 1, BRAMBLE = 30;
const gm = R1.gm, G = () => gm().G;

// ---------------------------------------------------------------- skills
const grantAll = n => ({ do: 'grant', who: 'ally', sub: 'all', skill: 'armor', armor: n });
const taEvery = n => ({ triggers: [Object.assign({ on: 'perTurn' }, grantAll(n)), Object.assign({ on: 'onDeath' }, grantAll(0))] });
const taOnce = n => ({ triggers: [Object.assign({ on: 'perTurn' }, grantAll(0)), Object.assign({ on: 'perTurn', once: true }, grantAll(n)), Object.assign({ on: 'onDeath' }, grantAll(0))] });
const FX = {
  placebo: { resbench1Placebo: true },
  delivery1: { delivery: 1 }, delivery2: { delivery: 2 }, forestry1: { forestry: 1 },
  nursing1: { nursing: 1 }, herbalist1: { herbalist: 1 }, inspiring1: { inspiring: 1 }, inspiring2: { inspiring: 2 },
  taEvery1: taEvery(1), taEvery2: taEvery(2), taOnce1: taOnce(1), taOnce2: taOnce(2),
};
const K = s => /^ta/.test(s) ? 1 : 4; // carriers among the 4 T
const TA = ['taEvery1', 'taEvery2', 'taOnce1', 'taOnce2'];

// ---------------------------------------------------------------- contexts: home maps (canonical/map-pools.json lists and reference decks of Maps 0-40)
const CTX = [
  { id: 'm1', map: 1, skills: ['nursing1', 'herbalist1', 'inspiring1', 'inspiring2'], why: 'Map 1: Nursing (Bee Forager x4 in the deck), Inspiring (Cricket Drummer, Robin); Herbalist with 4 healers in the deck' },
  { id: 'm2', map: 2, skills: ['nursing1', 'herbalist1', 'inspiring1', 'inspiring2'].concat(TA), why: 'Map 2: Nursing (Bee Forager x4), Inspiring (Cricket Drummer x4); Herbalist with 4 healers' },
  { id: 'm5', map: 5, skills: ['delivery1', 'delivery2', 'inspiring1', 'inspiring2'].concat(TA), why: 'Map 5: Delivery (Pika Hoarder), Inspiring (Cricket Drummer x4, Conch Herald)' },
  { id: 'm6', map: 6, skills: ['delivery1', 'delivery2', 'forestry1'], why: 'Map 6: Delivery (Lodge Engineer, Beaver Lumberjack), Forestry (Muskrat Reedgatherer); Tide + Spring Rain' },
  { id: 'm7', map: 7, skills: ['forestry1', 'nursing1', 'herbalist1'].concat(TA), why: 'Map 7: Forestry (Muskrat, Nutria), Nursing and Herbalist (Newt Doctor); no healer in the deck' },
  { id: 'm8', map: 8, skills: ['nursing1', 'herbalist1'], why: 'Map 8: Nursing and Herbalist (Newt Doctor); no healer in the deck' },
  { id: 'm12', map: 12, skills: ['inspiring1', 'inspiring2'].concat(TA), why: 'Map 12 (Level 3): Inspiring (Meerkat Wayfarer x4, Cricket Drummer)' },
  { id: 'm13', map: 13, skills: ['forestry1'], why: 'Map 13 (Level 3): Forestry (Nutria Reedcutter); Tide' },
  { id: 'm14', map: 14, skills: ['delivery1', 'delivery2'].concat(TA), why: 'Map 14 (Level 3): Delivery (Pika Hoarder, Beaver Lumberjack); Perma-tide' },
];
const CAL = [['h2', { health: 2 }, 2], ['a1', { attack: 1 }, 3], ['a1h2', { attack: 1, health: 2 }, 5]];

const mapOf = n => G().CONQUEST_MAPS.find(x => !x.sub && !x.reserved && G().mapNumberOf(x.id) === n);
const rulesOf = c => { const m = mapOf(c.map); return JSON.parse(JSON.stringify(G().fightRules(m.id, O.fightsOf(m)[0]) || {})); };
const refOf = n => G().referenceDeckFor(mapOf(n).id);

// ---------------------------------------------------------------- definitions (as skworth3.js)
let DEFS = null; const META = {};
function defs() { if (!DEFS) DEFS = G().referenceBaseDefs(); return DEFS; }
function pickSlot(deck) {
  const D = defs(), ok = Object.keys(deck).filter(id => deck[id] === 4).map(id => ({ id, e: (D[id] && D[id].effects) || {} }))
    .filter(x => !x.e.flying && !x.e.mach && !x.e.tide && !x.e.arrow).sort((a, b) => Object.keys(a.e).length - Object.keys(b.e).length);
  return ok[0].id;
}
function ctxBase(c) {
  if (META[c.id]) return META[c.id]; const D = defs(), Bu = gm().Budget, r = refOf(c.map), L = Math.round(r.level), repl = pickSlot(r.deck), rd = D[repl];
  const T = { id: 'rb3-T-' + c.id, name: 'rb3-T', icon: '🧪', cost: rd.cost || 0, wait: rd.wait || 0, rarity: 'common', obtainMap: c.map, archetypes: [], effects: {}, dmgType: 'physical', bench: true };
  const b = R1.sizeBody(Bu.nOf(T, L)); Object.assign(T, { attack: b.A, health: b.H });
  const oppMine = O.mineFor(gm(), D, r.deck, r.level);
  const rest = O.mineFor(gm(), D, Object.fromEntries(Object.keys(r.deck).filter(id => id !== repl).map(id => [id, r.deck[id]])), r.level);
  // the deck's make-up (what the skills' worth may hang on): Lumber sinks, healers
  const prof = { cards: 0, lumberCards: 0, lumberSum: 0, healers: 0 };
  Object.entries(r.deck).filter(([id]) => id !== repl).forEach(([id, k]) => { const d = D[id] || {}, e = d.effects || {}; prof.cards += k; if ((d.cost || 0) > 0) { prof.lumberCards += k; prof.lumberSum += k * d.cost; }
    if (e.nursing || e.nurse || e.heal || e.regeneration || e.lifesteal || JSON.stringify(e.triggers || []).includes('"heal"')) prof.healers += k; });
  prof.cards += 4; if (T.cost > 0) { prof.lumberCards += 4; prof.lumberSum += 4 * T.cost; }
  META[c.id] = { T, L, repl, refLevel: r.level, oppMine, rest, rules: rulesOf(c), prof, seedBase: BL.fnv('resbench3|' + c.id) };
  return META[c.id];
}
function variantDef(c, tag, over) {
  const B = ctxBase(c), D = defs(), id = B.T.id + '|' + tag; if (D[id]) return id;
  const d = Object.assign({}, B.T, { id, name: id });
  if (over.effects) d.effects = Object.assign({}, d.effects, JSON.parse(JSON.stringify(over.effects)));
  if (over.attack) d.attack += over.attack; if (over.health) d.health += over.health;
  D[id] = d; return id;
}
function deckOf(c, groups) { const B = ctxBase(c), m = {}; groups.forEach(([id, k]) => { if (k > 0) m[id] = (m[id] || 0) + k; }); Object.entries(B.rest).forEach(([id, k]) => { m[id] = k; }); return m; }

// ---------------------------------------------------------------- variants
function variants(ctxs) {
  const out = [];
  ctxs.forEach(c => {
    const add = (deck, info) => out.push(Object.assign({ key: c.id + '|' + info.label, ctx: c.id, deck }, info)), plain = variantDef(c, 'c', {});
    const withK = (id, k) => [[id, k], [plain, 4 - k]];
    add([[plain, 4]], { label: 'base', group: 'base' });
    CAL.forEach(([t, o, p]) => add([[variantDef(c, 'c' + t, o), 4]], { label: 'cal ' + t, group: 'calib', pts: p * 4 }));
    [4, 1].forEach(k => add(withK(variantDef(c, 'placebo', { effects: FX.placebo }), k), { label: 'placebo x' + k, group: 'placebo', copies: k }));
    c.skills.forEach(s => add(withK(variantDef(c, s, { effects: FX[s] }), K(s)), { label: s, group: 'skill', skill: s, copies: K(s) }));
  });
  return out;
}

// ---------------------------------------------------------------- one game (skworth3.js's play(): the mirror, seats swapped every other game)
function play(c, v, g) {
  const B = ctxBase(c), D = defs(), mine = deckOf(c, v.deck), castle = { id: 'castle', name: 'Bramble', icon: '🏰', health: BRAMBLE, rarity: 'common', archetypes: ['Castle'], effects: {} };
  const ctx = { en: { kind: 'mirror' }, defs: D, rules: B.rules, mode: 'open', cpu: AI, myCastle: castle, mineCache: new Map([[O.deckKey(mine), mine]]), oppMine: B.oppMine, seedBase: B.seedBase };
  const s = O.playOne(gm(), { level: B.L, ai: AI, beeTank: false }, ctx, mine, g);
  return s === 1 ? '1' : s === 0 ? '0' : 'h';
}

// ---------------------------------------------------------------- saved games (a key holds its games as a string, index = game)
function fingerprint() {
  const h = crypto.createHash('sha1'); h.update(VERSION); h.update(JSON.stringify([CTX, FX, CAL, pickSlot.toString(), ctxBase.toString(), variantDef.toString(), deckOf.toString(), play.toString()]));
  ['bramblewood-engine.js', 'bramblewood-budget.js', 'tools/opt/deckopt.js', 'tools/lib_bramble.js'].forEach(f => h.update(fs.readFileSync(path.join(ROOT, f))));
  const D = gm().D, used = new Set();
  CTX.forEach(c => { const r = refOf(c.map); h.update(c.id + JSON.stringify(rulesOf(c)) + JSON.stringify(r)); Object.keys(r.deck).forEach(id => used.add(id)); });
  [...used].sort().forEach(id => h.update(JSON.stringify(D[id] || null)));
  return h.digest('hex').slice(0, 10);
}
const gamesFile = (fp, shard) => path.join(OUT, 'rb3-games-' + fp + '-' + shard.replace('/', 'of') + '.json');
function loadAll(fp) { const all = {}; fs.readdirSync(OUT).filter(f => f.startsWith('rb3-games-' + fp + '-') && f.endsWith('.json')).forEach(f => {
  Object.entries(JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')).games).forEach(([k, s]) => { if (s.length > (all[k] || '').length) all[k] = s; }); }); return all; }
function saveShard(fp, shard, games) { const f = gamesFile(fp, shard), t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify({ tool: 'tools/resbench/resbench3.js ' + VERSION, fingerprint: fp, games })); fs.renameSync(t, f); }

function parse(argv) { const o = { cmd: argv[0] || 'plan', games: 1200, shard: '0/1', boot: 400, only: null, block: 100 };
  for (let i = 1; i < argv.length; i++) { const a = argv[i], v = () => argv[++i]; if (a === '--games') o.games = +v(); else if (a === '--shard') o.shard = v(); else if (a === '--boot') o.boot = +v(); else if (a === '--only') o.only = v().split(','); else if (a === '--block') o.block = +v(); }
  return o; }

function cmdRun(o) {
  const fp = fingerprint(), [si, sn] = o.shard.split('/').map(Number), all = loadAll(fp), own = fs.existsSync(gamesFile(fp, o.shard)) ? JSON.parse(fs.readFileSync(gamesFile(fp, o.shard), 'utf8')).games : {};
  const V = variants(CTX.filter(c => !o.only || o.only.includes(c.id))).filter((v, i) => i % sn === si), cmap = new Map(CTX.map(c => [c.id, c]));
  let todo = 0; V.forEach(v => { todo += Math.max(0, o.games - (all[v.key] || '').length); });
  console.log(`resbench3 shard ${o.shard}: ${V.length} variants, ${todo} games to play (fp ${fp})`);
  const t0 = Date.now(); let done = 0, last = Date.now();
  // round-robin in blocks, so every variant of a context reaches the same count together (an interrupted run reads at the common count)
  for (let upto = Math.min(o.games, o.block); ; upto = Math.min(o.games, upto + o.block)) {
    for (const v of V) { let s = all[v.key] || own[v.key] || ''; const c = cmap.get(v.ctx);
      while (s.length < upto) { s += play(c, v, s.length); done++;
        if (Date.now() - last > 60000) { last = Date.now(); own[v.key] = s; saveShard(fp, o.shard, own); const r = done / ((Date.now() - t0) / 1000); console.log(`  ${done}/${todo} games, ${r.toFixed(1)}/s, ~${Math.round((todo - done) / r / 60)} min left`); } }
      own[v.key] = s; all[v.key] = s; }
    saveShard(fp, o.shard, own); if (upto >= o.games) break;
  }
  console.log(`done: ${done} games in ${Math.round((Date.now() - t0) / 1000)} s`);
}
// the price bramblewood-budget.js gives each skill on T (S with it minus S without), at the context's level
function prices() {
  const out = {};
  CTX.forEach(c => { const B = ctxBase(c), base = BL.budgetOf(B.T, B.L).S;
    c.skills.forEach(s => { const d = Object.assign({}, B.T, { effects: Object.assign({}, B.T.effects, JSON.parse(JSON.stringify(FX[s]))) }); (out[s] = out[s] || {})[c.id] = Math.round((BL.budgetOf(d, B.L).S - base) * 100) / 100; }); });
  return out;
}
function cmdPlan() {
  CTX.forEach(c => { const B = ctxBase(c); console.log(c.id, '| T', B.T.attack + '/' + B.T.health, 'c' + B.T.cost, 'w' + B.T.wait, 'L' + B.L, '| replaces', B.repl, '| deck', JSON.stringify(B.prof), '| rules', JSON.stringify(B.rules).slice(0, 100)); });
  console.log(variants(CTX).length, 'variants; fp', fingerprint());
  Object.entries(prices()).forEach(([k, v]) => console.log('price', k, JSON.stringify(v)));
}

// ---------------------------------------------------------------- report
const localDate = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }; // the machine's day (the docs' dates)
function sd(a) { const m = a.reduce((t, x) => t + x, 0) / a.length; return Math.sqrt(a.reduce((t, x) => t + (x - m) * (x - m), 0) / (a.length - 1)); }
function cmdReport(o) {
  const fp = fingerprint(), all = loadAll(fp), res = { tool: VERSION, fingerprint: fp, date: localDate(), prices: prices(), compose: { taEvery1: taEvery(1), taOnce1: taOnce(1) }, ctx: {}, pooled: {} };
  const Rg = O.mulberry(BL.fnv('resbench3-boot')), p = v => (v >= 0 ? '+' : '') + v.toFixed(2);
  for (const c of CTX) {
    const V = variants([c]), b = V.find(v => v.group === 'base'), M = Math.min(...V.map(v => (all[v.key] || '').length)); if (!M) continue;
    const A = v => R1.arr(all[v.key], M), a0 = A(b), cal = V.filter(v => v.group === 'calib').map(v => ({ pts: v.pts, d: R1.dif(A(v), a0) }));
    const boots = Array.from({ length: o.boot }, () => Array.from({ length: M }, () => Math.floor(Rg.next() * M)));
    const mI = (x, idx) => { let t = 0; idx.forEach(i => { t += x[i]; }); return t / idx.length; }, id0 = Array.from({ length: M }, (_, i) => i);
    const slopeOf = idx => { let sxy = 0, sxx = 0; cal.forEach(q => { sxy += q.pts * mI(q.d, idx); sxx += q.pts * q.pts; }); return sxy / sxx; };
    const slope = slopeOf(id0), slopeB = boots.map(slopeOf), B = ctxBase(c), pl = k => V.find(v => v.group === 'placebo' && v.copies === k);
    const r = res.ctx[c.id] = { why: c.why, map: c.map, T: B.T.attack + '/' + B.T.health + ' c' + B.T.cost + ' w' + B.T.wait, replaces: B.repl, level: B.L, deck: B.prof, rules: B.rules, games: M, a0: { wr: R1.mean(a0), se: R1.se(a0) }, slope, slopeSe: sd(slopeB),
      cal: cal.map(q => ({ pts: q.pts, dWR: R1.mean(q.d), se: R1.se(q.d) })), placebo: Object.fromEntries([4, 1].map(k => { const d = R1.dif(A(pl(k)), a0); return ['x' + k, { dWR: R1.mean(d), se: R1.se(d) }]; })), skills: {} };
    V.filter(v => v.group === 'skill').forEach(v => { const k = v.copies, raw = R1.dif(A(v), a0), d = R1.dif(A(v), A(pl(k))), bs = boots.map((ix, j) => mI(d, ix) / slopeB[j] / k);
      r.skills[v.skill] = { copies: k, dWRraw: R1.mean(raw), dWR: R1.mean(d), dWRse: R1.se(d), pts: R1.mean(d) / slope / k, ptsSe: sd(bs), lo: R1.quant(bs, 0.025), hi: R1.quant(bs, 0.975), rawPts: R1.mean(raw) / slope / k, price: (res.prices[v.skill] || {})[c.id] }; });
  }
  // pooled: the mean over a skill's contexts (independent games), SE = sqrt(sum se^2) / n; only contexts with room (base 10-90%)
  const room = id => res.ctx[id] && res.ctx[id].a0.wr > 0.1 && res.ctx[id].a0.wr < 0.9;
  const pool = (s, ids) => { ids = (ids || CTX.map(c => c.id)).filter(id => room(id) && res.ctx[id].skills[s]); const xs = ids.map(id => res.ctx[id].skills[s]); if (!xs.length) return null;
    return { ctx: ids, pts: xs.reduce((t, x) => t + x.pts, 0) / xs.length, ptsSe: Math.sqrt(xs.reduce((t, x) => t + x.ptsSe * x.ptsSe, 0)) / xs.length, price: xs.reduce((t, x) => t + (x.price || 0), 0) / xs.length }; };
  Object.keys(FX).filter(s => s !== 'placebo').forEach(s => { res.pooled[s] = pool(s); });
  res.pooled.herbalistWithHealers = pool('herbalist1', ['m1', 'm2']); res.pooled.herbalistNoHealers = pool('herbalist1', ['m7', 'm8']);
  res.pooled.taEvery1L0 = pool('taEvery1', ['m2', 'm5', 'm7']); res.pooled.taEvery1L3 = pool('taEvery1', ['m12', 'm14']);
  const f = path.join(OUT, 'resbench3-' + res.date + '.json'); fs.writeFileSync(f, JSON.stringify(res, null, 1));
  Object.entries(res.ctx).forEach(([id, r]) => { console.log(`${id} (${r.games} games, T ${r.T} L${r.level}, deck ${r.deck.lumberCards}/${r.deck.cards} Lumber cards, ${r.deck.healers} healers): base ${(r.a0.wr * 100).toFixed(1)}%, slope ${(r.slope * 100).toFixed(2)} ± ${(r.slopeSe * 100).toFixed(2)} WR pts a point, placebo x4 ${(r.placebo.x4.dWR * 100).toFixed(1)} x1 ${(r.placebo.x1.dWR * 100).toFixed(1)}`);
    Object.entries(r.skills).forEach(([k, x]) => console.log(`  ${k.padEnd(12)} x${x.copies} ΔWR raw ${(x.dWRraw * 100).toFixed(1)}, net ${(x.dWR * 100).toFixed(1)} ± ${(x.dWRse * 100).toFixed(1)}  ${p(x.pts)} ± ${x.ptsSe.toFixed(2)} pts a copy [${p(x.lo)}, ${p(x.hi)}]  price ${x.price}`)); });
  Object.entries(res.pooled).forEach(([k, x]) => x && console.log(`pooled ${k.padEnd(22)} ${p(x.pts)} ± ${x.ptsSe.toFixed(2)} price ${x.price.toFixed(2)} (${x.ctx.join(', ')})`));
  console.log('wrote', path.relative(ROOT, f));
}

// ---------------------------------------------------------------- the Lumber-sink check (A-0 frame: RESBENCH1's Level 1 test creatures)
// Does Delivery's / Forestry's worth hang on what the deck can spend Lumber on? Two test decks against the same A-0 mirror (no field):
//   A-0 (copies at 0/1/2/3 Lumber: 12/5/2/1, 12 Lumber of costs) and A-heavy (6/6/4/4, 26 Lumber of costs). 4 of the 0-Lumber 2/7s carry
//   the skill (Forestry at 0 Lumber, as RESBENCH1's 0-Lumber variant); Team Armor every turn x1 rides along (its worth against the ally count:
//   A-heavy fields fewer bodies early). Own calibration per deck: 4 of the 0-Lumber 2/7s +1 Attack (12 points), +2 Health (8), 2 of them +1 Attack (6).
//   node tools/resbench/resbench3.js sink-run --games 1600 --shard 0/2 | sink-report
const SINK = { decks: { A0: [12, 5, 2, 1], Aheavy: [6, 6, 4, 4] }, skills: ['delivery1', 'forestry1', 'taEvery1'] };
let SDEFS = null;
function sinkDefs() { if (SDEFS) return SDEFS; const d = R1.ctxDefs().defs; d['rb3-taEvery1'] = Object.assign({}, d['rb-v0'], { id: 'rb3-taEvery1', name: 'rb3-taEvery1', effects: taEvery(1) }); SDEFS = d; return d; }
const sinkCar = { delivery1: 'rb-delivery1-0', forestry1: 'rb-forestry1-0', taEvery1: 'rb3-taEvery1', placebo: 'rb-placebo-0' };
function sinkSlots(shape, id, k) { return [[id, id ? k : 0], ['rb-v0', shape[0] - (id ? k : 0)], ['rb-v1', shape[1]], ['rb-v2', shape[2]], ['rb-v3', shape[3]]].filter(x => x[0] && x[1] > 0); }
function sinkVariants() {
  const out = [];
  Object.entries(SINK.decks).forEach(([dk, sh]) => {
    const add = (slots, info) => out.push(Object.assign({ key: 'sink-' + dk + '|' + R1.slotKey(slots), deck: dk, slots }, info));
    add(sinkSlots(sh, null, 0), { label: 'base', group: 'base' });
    [['rb-v0-a1', 4, 12], ['rb-v0-h2', 4, 8], ['rb-v0-a1', 2, 6]].forEach(([id, k, pts]) => add(sinkSlots(sh, id, k), { label: id + ' x' + k, group: 'calib', pts }));
    [['placebo', 4], ['placebo', 1]].forEach(([s, k]) => add(sinkSlots(sh, sinkCar[s], k), { label: 'placebo x' + k, group: 'placebo', copies: k }));
    SINK.skills.forEach(s => add(sinkSlots(sh, sinkCar[s], K(s)), { label: s, group: 'skill', skill: s, copies: K(s) }));
  });
  return out;
}
let SOPP = null;
function sinkPlay(v, g) {
  const D = sinkDefs(), mine = R1.mineOf(v.slots), castle = { id: 'castle', name: 'Bramble', icon: '🏰', health: R1.BRAMBLE, rarity: 'common', archetypes: ['Castle'], effects: {} };
  if (!SOPP) SOPP = R1.mineOf(R1.deckA(0, null));
  const ctx = { en: { kind: 'mirror' }, defs: D, rules: {}, mode: 'open', cpu: R1.AI, myCastle: castle, mineCache: new Map([[O.deckKey(mine), mine]]), oppMine: SOPP, seedBase: BL.fnv('resbench3sink|' + v.deck) };
  const s = O.playOne(gm(), { level: R1.LEVEL, ai: R1.AI, beeTank: false }, ctx, mine, g);
  return s === 1 ? '1' : s === 0 ? '0' : 'h';
}
function sinkFp() { const h = crypto.createHash('sha1'); h.update(VERSION + 'sink'); h.update(R1.fingerprint()); h.update(JSON.stringify([SINK, sinkCar, taEvery(1), sinkSlots.toString(), sinkPlay.toString()])); return h.digest('hex').slice(0, 10); }
const sinkFile = (fp, shard) => path.join(OUT, 'rb3-sink-games-' + fp + '-' + shard.replace('/', 'of') + '.json');
function sinkLoad(fp) { const all = {}; fs.readdirSync(OUT).filter(f => f.startsWith('rb3-sink-games-' + fp + '-') && f.endsWith('.json')).forEach(f => {
  Object.entries(JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')).games).forEach(([k, s]) => { if (s.length > (all[k] || '').length) all[k] = s; }); }); return all; }
function cmdSinkRun(o) {
  const fp = sinkFp(), [si, sn] = o.shard.split('/').map(Number), all = sinkLoad(fp), own = fs.existsSync(sinkFile(fp, o.shard)) ? JSON.parse(fs.readFileSync(sinkFile(fp, o.shard), 'utf8')).games : {};
  const V = sinkVariants().filter((v, i) => i % sn === si); let todo = 0; V.forEach(v => { todo += Math.max(0, o.games - (all[v.key] || '').length); });
  console.log(`resbench3 sink shard ${o.shard}: ${V.length} variants, ${todo} games (fp ${fp})`); const t0 = Date.now(); let done = 0;
  for (let upto = Math.min(o.games, o.block); ; upto = Math.min(o.games, upto + o.block)) {
    for (const v of V) { let s = all[v.key] || own[v.key] || ''; while (s.length < upto) { s += sinkPlay(v, s.length); done++; } own[v.key] = s; all[v.key] = s; }
    const f = sinkFile(fp, o.shard); fs.writeFileSync(f + '.tmp', JSON.stringify({ tool: 'tools/resbench/resbench3.js sink ' + VERSION, fingerprint: fp, games: own })); fs.renameSync(f + '.tmp', f); if (upto >= o.games) break;
  }
  console.log(`done: ${done} games in ${Math.round((Date.now() - t0) / 1000)} s`);
}
function cmdSinkReport(o) {
  const fp = sinkFp(), all = sinkLoad(fp), res = { tool: VERSION + ' sink', fingerprint: fp, date: localDate(), decks: SINK.decks, opp: 'A-0 mirror, no field', ctx: {} };
  const Rg = O.mulberry(BL.fnv('resbench3-sink-boot')), p = v => (v >= 0 ? '+' : '') + v.toFixed(2);
  Object.keys(SINK.decks).forEach(dk => {
    const V = sinkVariants().filter(v => v.deck === dk), M = Math.min(...V.map(v => (all[v.key] || '').length)); if (!M) return;
    const A = v => R1.arr(all[v.key], M), a0 = A(V.find(v => v.group === 'base')), cal = V.filter(v => v.group === 'calib').map(v => ({ pts: v.pts, d: R1.dif(A(v), a0) }));
    const boots = Array.from({ length: o.boot }, () => Array.from({ length: M }, () => Math.floor(Rg.next() * M))), mI = (x, idx) => { let t = 0; idx.forEach(i => { t += x[i]; }); return t / idx.length; };
    const slopeOf = idx => { let sxy = 0, sxx = 0; cal.forEach(q => { sxy += q.pts * mI(q.d, idx); sxx += q.pts * q.pts; }); return sxy / sxx; };
    const slope = slopeOf(Array.from({ length: M }, (_, i) => i)), slopeB = boots.map(slopeOf), pl = k => V.find(v => v.group === 'placebo' && v.copies === k);
    const sh = SINK.decks[dk], r = res.ctx[dk] = { shape: sh, lumberOfCosts: sh[1] + 2 * sh[2] + 3 * sh[3], games: M, a0: { wr: R1.mean(a0), se: R1.se(a0) }, slope, slopeSe: sd(slopeB), cal: cal.map(q => ({ pts: q.pts, dWR: R1.mean(q.d), se: R1.se(q.d) })), skills: {} };
    V.filter(v => v.group === 'skill').forEach(v => { const k = v.copies, d = R1.dif(A(v), A(pl(k))), bs = boots.map((ix, j) => mI(d, ix) / slopeB[j] / k);
      r.skills[v.skill] = { copies: k, dWR: R1.mean(d), dWRse: R1.se(d), pts: R1.mean(d) / slope / k, ptsSe: sd(bs) }; });
    console.log(`${dk} (${M} games, ${r.lumberOfCosts} Lumber of costs): A-0 side ${(r.a0.wr * 100).toFixed(1)}%, slope ${(slope * 100).toFixed(2)} ± ${(r.slopeSe * 100).toFixed(2)}`);
    Object.entries(r.skills).forEach(([s, x]) => console.log(`  ${s.padEnd(10)} x${x.copies} net ΔWR ${(x.dWR * 100).toFixed(1)} ± ${(x.dWRse * 100).toFixed(1)}  ${p(x.pts)} ± ${x.ptsSe.toFixed(2)} pts a copy`));
  });
  const f = path.join(OUT, 'resbench3-sink-' + res.date + '.json'); fs.writeFileSync(f, JSON.stringify(res, null, 1)); console.log('wrote', path.relative(ROOT, f));
}

if (require.main === module) { const o = parse(process.argv.slice(2)); ({ plan: cmdPlan, run: cmdRun, report: cmdReport, 'sink-run': cmdSinkRun, 'sink-report': cmdSinkReport })[o.cmd](o); }
module.exports = { CTX, FX, variants, play, ctxBase, taEvery, taOnce };
