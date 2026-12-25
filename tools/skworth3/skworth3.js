#!/usr/bin/env node
// 2026-11-28 (package SKWORTH3): the worth of the SKILLS3-B skills in budget points, with RESBENCH's paired method (tools/resbench/resbench.js:
// same engine seed for game g in every variant of a context, the swapped cards in the same deck positions, ΔWR / calibration slope).
// Measurement only: no card, deck, price or budget edit.
//   Dogfighter N, Warning Colours N: 4 copies of a test creature T (a plain Common body sized by bramblewood-budget.js at the map's level, the
//     replaced card's cost and Wait) in place of one 4-copy card of the map's reference deck, against that reference deck (the mirror) under
//     the map's first fight's rules. Maps 2, 3, 12, 18 (4-8 Flyers of 20 in the foe's deck) and Map 8 (no Flyer: Dogfighter's zero).
//   Electricity 1 and a shock swing (dmgType shock, priced 0) on the 4 copies, when the foe is Wet: Maps 2, 9, 10 with their Tide, Map 9 without
//     its Tide (its 8 Tide units stay Wet), Map 8 under Spring Rain; dry: Map 8 as is.
//   Attunement N – fire: Maps 19 and 20; 8 slots (two 4-copy cards) become T, h of them fire hitters (dmgType heat), 2 of those the carriers.
// Calibration (every deck): the carriers +1 Health, +2 Health, +1 Attack (3A + H points); slope = ΔWR per point through the origin.
//   node tools/skworth3/skworth3.js plan
//   node tools/skworth3/skworth3.js run --games 800 --shard 0/2      # resumable; progress saved every minute
//   node tools/skworth3/skworth3.js report                           # -> docs/balance/skworth3/skworth3-<date>.json
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..');
const O = require(path.join(ROOT, 'tools', 'opt', 'deckopt.js'));
const BL = require(path.join(ROOT, 'tools', 'bench', 'lib.js'));
const R1 = require(path.join(ROOT, 'tools', 'resbench', 'resbench.js'));
const OUT = path.join(ROOT, 'docs', 'balance', 'skworth3'), VERSION = '1.0.0 (2026-11-28, SKWORTH3)', AI = 1, BRAMBLE = 30;
const gm = R1.gm, G = () => gm().G;

// ---------------------------------------------------------------- contexts
// kind 'k4': T x4 in place of one 4-copy card; kind 'att': T x8 in place of two, h heat hitters of which 2 carry Attunement
const DFWC = ['dogfighter1', 'dogfighter2', 'warningColours1', 'warningColours2'], ELEC = ['electricity1', 'shockSwing'];
const CTX = [
  { id: 'm2', map: 2, kind: 'k4', skills: DFWC.concat(ELEC), why: 'Map 2: 4 Flyers in the foe deck; Tide field (Wet)' },
  { id: 'm3', map: 3, kind: 'k4', skills: DFWC, why: 'Map 3: 8 Flyers (the most on Maps 0-20)' },
  { id: 'm12', map: 12, kind: 'k4', skills: DFWC, why: 'Map 12: 4 Flyers, Level 3' },
  { id: 'm18', map: 18, kind: 'k4', skills: DFWC, why: 'Map 18: 4 Flyers (archers), Level 3.5' },
  { id: 'm8', map: 8, kind: 'k4', skills: DFWC.concat(ELEC), why: 'Map 8: no Flyer, no Tide, no water (Dogfighter zero; Electricity dry)' },
  { id: 'm9', map: 9, kind: 'k4', skills: ELEC, why: 'Map 9: Tide field, 8 Tide units (Wet)' },
  { id: 'm9dry', map: 9, kind: 'k4', skills: ELEC, dry: true, why: 'Map 9 without its Tide field (its 8 Tide units stay Wet)' },
  { id: 'm10', map: 10, kind: 'k4', skills: ELEC, why: 'Map 10: Tide field, awash, 8 Tide units (Wet)' },
  { id: 'm8rain', map: 8, kind: 'k4', skills: ELEC, field: 'rain', why: 'Map 8 under Spring Rain (every unit Wet)' },
  { id: 'm19', map: 19, kind: 'att', why: 'Map 19 (fire map, heatwave): Attunement - fire' },
  { id: 'm20', map: 20, kind: 'att', why: 'Map 20 (fire map, eruption): Attunement - fire' },
];
const ATT_H = [2, 4, 8]; // heat hitters among the 8 T (the 2 carriers always heat)
const FX = {
  dogfighter1: { effects: { dogfighter: 1 } }, dogfighter2: { effects: { dogfighter: 2 } },
  warningColours1: { effects: { warningColours: 1 } }, warningColours2: { effects: { warningColours: 2 } },
  electricity1: { effects: { electricity: 1 } }, shockSwing: { dmgType: 'shock' },
  attunement1: { effects: { attunement: 1, attunementEl: 'heat' } }, attunement2: { effects: { attunement: 2, attunementEl: 'heat' } },
};
const CAL = [['h1', { health: 1 }, 1], ['h2', { health: 2 }, 2], ['a1', { attack: 1 }, 3]];

const mapOf = n => G().CONQUEST_MAPS.find(x => !x.sub && !x.reserved && G().mapNumberOf(x.id) === n);
function rulesOf(c) {
  const m = mapOf(c.map), r = JSON.parse(JSON.stringify(G().fightRules(m.id, O.fightsOf(m)[0]) || {}));
  if (c.dry) ['tide', 'wet', 'permaTide', 'awash', 'saltMap', 'beachMap'].forEach(k => delete r[k]);
  if (c.field) r.field = c.field;
  return r;
}
const refOf = n => G().referenceDeckFor(mapOf(n).id);

// ---------------------------------------------------------------- definitions
let DEFS = null; const META = {};
function defs() { if (!DEFS) DEFS = G().referenceBaseDefs(); return DEFS; }
// the card(s) T replaces: 4-copy, not Flying / Tide / an archer, fewest effect keys (deck order on a tie)
function pickSlots(deck, n) {
  const D = defs(), ok = Object.keys(deck).filter(id => deck[id] === 4).map(id => ({ id, e: (D[id] && D[id].effects) || {} }))
    .filter(x => !x.e.flying && !x.e.mach && !x.e.tide && !x.e.arrow).sort((a, b) => Object.keys(a.e).length - Object.keys(b.e).length);
  return ok.slice(0, n).map(x => x.id);
}
function ctxBase(c) {
  if (META[c.id]) return META[c.id]; const D = defs(), Bu = gm().Budget, r = refOf(c.map), L = Math.round(r.level);
  const repl = pickSlots(r.deck, c.kind === 'att' ? 2 : 1), rd = D[repl[0]];
  const T = { id: 'sw3-T-' + c.id, name: 'sw3-T', icon: '🧪', cost: rd.cost || 0, wait: rd.wait || 0, rarity: 'common', obtainMap: c.map, archetypes: [], effects: {}, dmgType: 'physical', bench: true };
  const b = R1.sizeBody(Bu.nOf(T, L)); Object.assign(T, { attack: b.A, health: b.H });
  const oppMine = O.mineFor(gm(), D, r.deck, r.level); // the reference deck at its level (levelled copies), as resbench2
  const lev = O.mineFor(gm(), D, Object.fromEntries(Object.keys(r.deck).filter(id => !repl.includes(id)).map(id => [id, r.deck[id]])), r.level);
  META[c.id] = { T, L, repl, refLevel: r.level, oppMine, rest: lev, rules: rulesOf(c), seedBase: BL.fnv('skworth3|' + c.id) };
  return META[c.id];
}
function variantDef(c, tag, over) { // a T clone: tag names it; over = {attack/health bumps, effects, dmgType}
  const B = ctxBase(c), D = defs(), id = B.T.id + '|' + tag; if (D[id]) return id;
  const d = Object.assign({}, B.T, { id, name: id });
  if (over.dmgType) d.dmgType = over.dmgType;
  if (over.effects) d.effects = Object.assign({}, d.effects, JSON.parse(JSON.stringify(over.effects)));
  if (over.attack) d.attack += over.attack; if (over.health) d.health += over.health;
  D[id] = d; return id;
}
// the deck: ordered groups (every variant keeps the same key order and positions); T groups first, then the rest of the reference deck
function deckOf(c, groups) { const B = ctxBase(c), m = {}; groups.forEach(([id, k]) => { if (k > 0) m[id] = (m[id] || 0) + k; }); Object.entries(B.rest).forEach(([id, k]) => { m[id] = k; }); return m; }

// ---------------------------------------------------------------- variants
function variants(ctxs) {
  const out = [];
  ctxs.forEach(c => {
    const add = (deck, info) => out.push(Object.assign({ key: c.id + '|' + info.label, ctx: c.id, deck }, info));
    if (c.kind === 'k4') {
      add([[variantDef(c, 'c', {}), 4]], { label: 'base', group: 'base' }); // the carriers (all 4 copies) plain
      CAL.forEach(([t, o, p]) => add([[variantDef(c, 'c' + t, o), 4]], { label: 'cal ' + t, group: 'calib', pts: p * 4 }));
      c.skills.forEach(s => add([[variantDef(c, s, FX[s]), 4]], { label: s, group: 'skill', skill: s, copies: 4 }));
    } else ATT_H.forEach(h => { // 2 carriers (heat), h - 2 more heat hitters, 8 - h physical
      const heat = variantDef(c, 'heat', { dmgType: 'heat' }), phys = variantDef(c, 'phys', {}), deck = car => [[car, 2], [heat, h - 2], [phys, 8 - h]];
      const hd = (t, o) => variantDef(c, t, Object.assign({ dmgType: 'heat' }, o));
      add(deck(hd('cheat', {})), { label: 'h' + h + ' base', group: 'base', h });
      CAL.forEach(([t, o, p]) => add(deck(hd('cheat' + t, o)), { label: 'h' + h + ' cal ' + t, group: 'calib', pts: p * 2, h }));
      ['attunement1'].concat(h === 8 ? ['attunement2'] : []).forEach(s => add(deck(hd('heat-' + s, FX[s])), { label: 'h' + h + ' ' + s, group: 'skill', skill: s, copies: 2, h }));
    });
  });
  return out;
}

// ---------------------------------------------------------------- one game (resbench's play(): the mirror, seats swapped every other game)
function play(c, v, g) {
  const B = ctxBase(c), D = defs(), mine = deckOf(c, v.deck), castle = { id: 'castle', name: 'Bramble', icon: '🏰', health: BRAMBLE, rarity: 'common', archetypes: ['Castle'], effects: {} };
  const ctx = { en: { kind: 'mirror' }, defs: D, rules: B.rules, mode: 'open', cpu: AI, myCastle: castle, mineCache: new Map([[O.deckKey(mine), mine]]), oppMine: B.oppMine, seedBase: B.seedBase };
  const s = O.playOne(gm(), { level: B.L, ai: AI, beeTank: false }, ctx, mine, g);
  return s === 1 ? '1' : s === 0 ? '0' : 'h';
}

// ---------------------------------------------------------------- saved games
function fingerprint() {
  const h = crypto.createHash('sha1'); h.update(VERSION); h.update(JSON.stringify([CTX, FX, CAL, ATT_H, pickSlots.toString(), ctxBase.toString(), variantDef.toString(), deckOf.toString(), play.toString()]));
  ['bramblewood-engine.js', 'bramblewood-budget.js', 'tools/opt/deckopt.js', 'tools/lib_bramble.js'].forEach(f => h.update(fs.readFileSync(path.join(ROOT, f))));
  const D = gm().D, used = new Set();
  CTX.forEach(c => { const r = refOf(c.map); h.update(c.id + JSON.stringify(rulesOf(c)) + JSON.stringify(r)); Object.keys(r.deck).forEach(id => used.add(id)); });
  [...used].sort().forEach(id => h.update(JSON.stringify(D[id] || null)));
  return h.digest('hex').slice(0, 10);
}
const gamesFile = (fp, shard) => path.join(OUT, 'games-' + fp + '-' + shard.replace('/', 'of') + '.json');
function loadAll(fp) { const all = {}; if (!fs.existsSync(OUT)) return all; fs.readdirSync(OUT).filter(f => f.startsWith('games-' + fp + '-') && f.endsWith('.json')).forEach(f => {
  Object.entries(JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')).games).forEach(([k, s]) => { if (s.length > (all[k] || '').length) all[k] = s; }); }); return all; }
function saveShard(fp, shard, games) { fs.mkdirSync(OUT, { recursive: true }); const f = gamesFile(fp, shard), t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify({ tool: 'tools/skworth3/skworth3.js ' + VERSION, fingerprint: fp, games })); fs.renameSync(t, f); }

function parse(argv) { const o = { cmd: argv[0] || 'plan', games: 800, shard: '0/1', boot: 400, only: null };
  for (let i = 1; i < argv.length; i++) { const a = argv[i], v = () => argv[++i]; if (a === '--games') o.games = +v(); else if (a === '--shard') o.shard = v(); else if (a === '--boot') o.boot = +v(); else if (a === '--only') o.only = v().split(','); }
  return o; }

function cmdRun(o) {
  const fp = fingerprint(), [si, sn] = o.shard.split('/').map(Number), all = loadAll(fp), own = fs.existsSync(gamesFile(fp, o.shard)) ? JSON.parse(fs.readFileSync(gamesFile(fp, o.shard), 'utf8')).games : {};
  const V = variants(CTX.filter(c => !o.only || o.only.includes(c.id))).filter((v, i) => i % sn === si), cmap = new Map(CTX.map(c => [c.id, c]));
  let todo = 0; V.forEach(v => { todo += Math.max(0, o.games - (all[v.key] || '').length); });
  console.log(`skworth3 shard ${o.shard}: ${V.length} variants, ${todo} games to play (fp ${fp})`);
  const t0 = Date.now(); let done = 0, last = Date.now();
  // round-robin in blocks of 100 games, so every variant of a context reaches the same count together
  for (let upto = Math.min(o.games, 100); ; upto = Math.min(o.games, upto + 100)) {
    for (const v of V) { let s = all[v.key] || own[v.key] || ''; const c = cmap.get(v.ctx);
      while (s.length < upto) { s += play(c, v, s.length); done++;
        if (Date.now() - last > 60000) { last = Date.now(); own[v.key] = s; saveShard(fp, o.shard, own); const r = done / ((Date.now() - t0) / 1000); console.log(`  ${done}/${todo} games, ${r.toFixed(1)}/s, ~${Math.round((todo - done) / r / 60)} min left`); } }
      own[v.key] = s; all[v.key] = s; }
    saveShard(fp, o.shard, own); if (upto >= o.games) break;
  }
  console.log(`done: ${done} games in ${Math.round((Date.now() - t0) / 1000)} s`);
}
function cmdPlan() {
  const Bu = gm().Budget;
  CTX.forEach(c => { const B = ctxBase(c); console.log(c.id, '| T', B.T.attack + '/' + B.T.health, 'c' + B.T.cost, 'L' + B.L, '| replaces', B.repl.join('+'), '| rules', JSON.stringify(B.rules).slice(0, 120)); });
  console.log(variants(CTX).length, 'variants; fp', fingerprint());
  Object.entries(prices()).forEach(([k, v]) => console.log('price', k, JSON.stringify(v)));
}
// the price the budget gives each skill on T (S with minus S without), per context level
function prices() {
  const out = {};
  CTX.forEach(c => { const B = ctxBase(c), base = BL.budgetOf(B.T, B.L).S; const skills = c.kind === 'att' ? ['attunement1', 'attunement2'] : c.skills;
    skills.forEach(s => { const d = Object.assign({}, B.T, FX[s].dmgType ? { dmgType: FX[s].dmgType } : {}, { effects: Object.assign({}, B.T.effects, (FX[s].effects) || {}) }); (out[s] = out[s] || {})[c.id] = Math.round((BL.budgetOf(d, B.L).S - base) * 100) / 100; }); });
  return out;
}

// ---------------------------------------------------------------- report
function cmdReport(o) {
  const fp = fingerprint(), all = loadAll(fp), res = { tool: VERSION, fingerprint: fp, date: new Date().toISOString().slice(0, 10), prices: prices(), ctx: {}, pooled: {} };
  const Rg = O.mulberry(BL.fnv('skworth3-boot')), p = v => (v >= 0 ? '+' : '') + v.toFixed(2);
  for (const c of CTX) {
    const V = variants([c]), groups = c.kind === 'att' ? ATT_H.map(h => V.filter(v => v.h === h)) : [V];
    groups.forEach(VG => {
      const b = VG.find(v => v.group === 'base'), M = Math.min(...VG.map(v => (all[v.key] || '').length)); if (!M) return;
      const A = v => R1.arr(all[v.key], M), a0 = A(b), cal = VG.filter(v => v.group === 'calib').map(v => ({ pts: v.pts, d: R1.dif(A(v), a0) }));
      const boots = Array.from({ length: o.boot }, () => Array.from({ length: M }, () => Math.floor(Rg.next() * M)));
      const mI = (x, idx) => { let t = 0; idx.forEach(i => { t += x[i]; }); return t / idx.length; }, id0 = Array.from({ length: M }, (_, i) => i);
      const slopeOf = idx => { let sxy = 0, sxx = 0; cal.forEach(q => { sxy += q.pts * mI(q.d, idx); sxx += q.pts * q.pts; }); return sxy / sxx; };
      const slope = slopeOf(id0), slopeB = boots.map(slopeOf), key = c.id + (b.h ? '-h' + b.h : '');
      const r = res.ctx[key] = { why: c.why, map: c.map, h: b.h, T: ctxBase(c).T.attack + '/' + ctxBase(c).T.health, level: ctxBase(c).L, rules: ctxBase(c).rules, games: M, a0: { wr: R1.mean(a0), se: R1.se(a0) }, slope, slopeSe: sd(slopeB), skills: {} };
      VG.filter(v => v.group === 'skill').forEach(v => { const d = R1.dif(A(v), a0), k = v.copies, bs = boots.map((ix, j) => mI(d, ix) / slopeB[j] / k);
        // per copy, in budget points; ptsSe carries the ΔWR's and the slope's error (bootstrap over games, pairs kept)
        r.skills[v.skill] = { dWR: R1.mean(d), dWRse: R1.se(d), pts: R1.mean(d) / slope / k, ptsSe: sd(bs), lo: R1.quant(bs, 0.025), hi: R1.quant(bs, 0.975), price: (res.prices[v.skill] || {})[c.id] }; });
    });
  }
  // pooled: mean over contexts (independent games), SE = sqrt(sum se^2) / k; only contexts with room (base 10-90%)
  const room = id => res.ctx[id] && res.ctx[id].a0.wr > 0.1 && res.ctx[id].a0.wr < 0.9;
  const pool = (ids, s) => { const xs = ids.filter(id => room(id) && res.ctx[id].skills[s]).map(id => res.ctx[id].skills[s]); if (!xs.length) return null;
    return { ctx: ids.filter(id => room(id) && res.ctx[id].skills[s]), pts: xs.reduce((t, x) => t + x.pts, 0) / xs.length, ptsSe: Math.sqrt(xs.reduce((t, x) => t + x.ptsSe * x.ptsSe, 0)) / xs.length, price: xs.reduce((t, x) => t + (x.price || 0), 0) / xs.length }; };
  const FLY = ['m2', 'm3', 'm12', 'm18'];
  res.pooled = {
    dogfighter1Flyers: pool(FLY, 'dogfighter1'), dogfighter2Flyers: pool(FLY, 'dogfighter2'), dogfighter1NoFlyer: pool(['m8'], 'dogfighter1'),
    warningColours1: pool(['m2', 'm3', 'm12', 'm18', 'm8'], 'warningColours1'), warningColours2: pool(['m2', 'm3', 'm12', 'm18', 'm8'], 'warningColours2'),
    electricity1Wet: pool(['m2', 'm9', 'm10', 'm8rain'], 'electricity1'), electricity1TideUnits: pool(['m9dry'], 'electricity1'), electricity1Dry: pool(['m8'], 'electricity1'),
    shockSwingWet: pool(['m2', 'm9', 'm10', 'm8rain'], 'shockSwing'), shockSwingTideUnits: pool(['m9dry'], 'shockSwing'), shockSwingDry: pool(['m8'], 'shockSwing'),
    attunement1H2: pool(['m19-h2', 'm20-h2'], 'attunement1'), attunement1H4: pool(['m19-h4', 'm20-h4'], 'attunement1'), attunement1H8: pool(['m19-h8', 'm20-h8'], 'attunement1'), attunement2H8: pool(['m19-h8', 'm20-h8'], 'attunement2'),
  };
  // Dogfighter road-wide: worth scales with the foe's Flyers; the Flyer share of the Maps 0-20 reference decks
  let fly = 0, tot = 0; for (let n = 0; n <= 20; n++) { const r = refOf(n); Object.entries(r.deck).forEach(([id, k]) => { const e = (gm().D[id] || {}).effects || {}; tot += k; if (e.flying || e.mach) fly += k; }); }
  const flyIn = { m2: 4, m3: 8, m12: 4, m18: 4 }; res.flyShareRoad = fly / tot;
  ['dogfighter1', 'dogfighter2'].forEach(s => { const xs = FLY.filter(id => room(id) && res.ctx[id].skills[s]); if (!xs.length) return; // per Flyer share, fitted through the origin
    const sxx = xs.reduce((t, id) => t + (flyIn[id] / 20) ** 2, 0), per = xs.reduce((t, id) => t + res.ctx[id].skills[s].pts * flyIn[id] / 20, 0) / sxx,
      perSe = Math.sqrt(xs.reduce((t, id) => t + ((flyIn[id] / 20) * res.ctx[id].skills[s].ptsSe) ** 2, 0)) / sxx;
    res.pooled[s + 'Road'] = { perShare: per, ptsAtRoadShare: per * res.flyShareRoad, ptsSe: perSe * res.flyShareRoad, flyShareRoad: res.flyShareRoad }; });
  fs.mkdirSync(OUT, { recursive: true }); const f = path.join(OUT, 'skworth3-refdecks-' + res.date + '.json'); fs.writeFileSync(f, JSON.stringify(res, null, 1));
  Object.entries(res.ctx).forEach(([id, r]) => { console.log(`${id} (${r.games} games, T ${r.T} L${r.level}): base ${(r.a0.wr * 100).toFixed(1)}%, slope ${(r.slope * 100).toFixed(2)} ± ${(r.slopeSe * 100).toFixed(2)} WR pts a point`);
    Object.entries(r.skills).forEach(([k, x]) => console.log(`  ${k.padEnd(16)} ΔWR ${(x.dWR * 100).toFixed(1)} ± ${(x.dWRse * 100).toFixed(1)}  ${p(x.pts)} ± ${x.ptsSe.toFixed(2)} pts a copy [${p(x.lo)}, ${p(x.hi)}]  price ${x.price}`)); });
  Object.entries(res.pooled).forEach(([k, x]) => x && console.log(`pooled ${k.padEnd(22)} ${x.pts != null ? p(x.pts) : p(x.ptsAtRoadShare)} ± ${x.ptsSe.toFixed(2)}${x.price != null ? ' price ' + x.price.toFixed(2) : ''} ${x.ctx ? '(' + x.ctx.join(', ') + ')' : '(road Flyer share ' + (x.flyShareRoad * 100).toFixed(1) + '%, per full share ' + p(x.perShare) + ')'}`));
  console.log('wrote', path.relative(ROOT, f));
}
function sd(a) { const m = a.reduce((t, x) => t + x, 0) / a.length; return Math.sqrt(a.reduce((t, x) => t + (x - m) * (x - m), 0) / (a.length - 1)); }

if (require.main === module) { const o = parse(process.argv.slice(2)); ({ plan: cmdPlan, run: cmdRun, report: cmdReport })[o.cmd](o); }
module.exports = { CTX, variants };
