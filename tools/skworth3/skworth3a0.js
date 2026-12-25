#!/usr/bin/env node
// 2026-11-28 (package SKWORTH3): the worth of the SKILLS3-B skills in budget points, in RESBENCH's frame (tools/resbench/resbench.js,
// resbench2.js): the A-0 deck (Level 1 plain bodies sized by bramblewood-budget.js), 4 of its twelve 0-Lumber 2/7s get the skill, paired games
// (game g has the same engine seed in every variant of a context; the swapped cards sit in the same deck positions), against a Map reference
// deck under that map's first fight's rules (or the A-0 mirror). Worth a copy = (ΔWR of the skill - ΔWR of the placebo) / slope / 4; the slope is
// each context's own calibration (RESBENCH2's bumps: 1, 2, 4 copies of +1 Attack = 3 points or +2 Health = 2), ΔWR per budget point.
// Contexts share RESBENCH2's ids, seeds and decks, so its saved base and calibration games are re-used when they replay identically (checked).
// Measurement only: no card, deck, price or budget edit.
//   Dogfighter N, Warning Colours N: Maps 1, 2, 3 (4-8 Flyers of 20) and no-Flyer controls (A-0 mirror Map 0 field, Map 4, Map 8).
//   Electricity 1 and a shock swing (dmgType shock, priced 0) when the foe is Wet: Map 2 with its Tide, the A-0 mirror with the Tide / Spring Rain,
//     Map 10; dry: Map 2 without its field, Map 4, Map 8, the Map 0 mirror.
//   Attunement 1 / 2 - fire: h of the twelve 0-Lumber slots hit with fire (dmgType heat), 2 of those carry it; h = 2, 6, 12 (its own calibration:
//     the 2 carriers +1 Attack, +2 Health, both).
//   node tools/skworth3/skworth3a0.js plan | run --games 1200 --shard 0/2 | report
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..');
const O = require(path.join(ROOT, 'tools', 'opt', 'deckopt.js'));
const BL = require(path.join(ROOT, 'tools', 'bench', 'lib.js'));
const R1 = require(path.join(ROOT, 'tools', 'resbench', 'resbench.js'));
const OUT = path.join(ROOT, 'docs', 'balance', 'skworth3'), RB2 = path.join(ROOT, 'docs', 'balance', 'resbench'), VERSION = '1.0.0 (2026-11-28, SKWORTH3 A-0 frame)';
const gm = R1.gm, G = () => gm().G;

const DF = ['dogfighter1', 'dogfighter2'], WC = ['warningColours1', 'warningColours2'], EL = ['electricity1', 'shockSwing'];
// {id (RESBENCH2's where it has one), opp: 'mirror' | map, field: null | map | 'tide' | 'rain', skills, fly: Flyers of 20 in the foe deck}
const CTX = [
  { id: 'ref1', opp: 1, field: null, skills: DF.concat(WC), fly: 4, why: 'Map 1 reference (4 Flyers), no field (A-0 25% in the RESBENCH2 scan; 20% with it)' },
  { id: 'ref2f', opp: 2, field: 2, skills: DF.concat(WC, EL), fly: 4, why: 'Map 2 reference (4 Flyers) under its field: Tide (Wet)' },
  { id: 'ref3f', opp: 3, field: 3, skills: DF.concat(WC), fly: 8, why: 'Map 3 reference (8 Flyers, the most on Maps 0-20) under its field' },
  { id: 'mirror0f', opp: 'mirror', field: 0, skills: ['dogfighter1'].concat(WC, EL), fly: 0, why: 'A-0 mirror under Map 0\'s field: no Flyer, dry' },
  { id: 'ref4', opp: 4, field: null, skills: ['dogfighter1'].concat(WC, EL), fly: 0, why: 'Map 4 reference, no field: no Flyer, dry' },
  { id: 'ref8f', opp: 8, field: 8, skills: ['dogfighter1'].concat(WC, EL), fly: 0, why: 'Map 8 reference under its field: no Flyer, dry' },
  { id: 'ref2', opp: 2, field: null, skills: EL, why: 'Map 2 reference without its field: dry (its deck has no Tide unit)' },
  { id: 'mirrorTide', opp: 'mirror', field: 'tide', skills: EL, why: 'A-0 mirror with only the Tide on (Wet)' },
  { id: 'mirrorRain', opp: 'mirror', field: 'rain', skills: EL, why: 'A-0 mirror under Spring Rain (every unit Wet; heals 2 a round)' },
  { id: 'ref10f', opp: 10, field: 10, skills: EL, why: 'Map 10 reference under its field: Tide, 8 Tide units (Wet; A-0 16%, little room)' },
  { id: 'attMirror', opp: 'mirror', field: null, att: true, why: 'Attunement - fire: A-0 mirror, no field' },
  { id: 'attRef2', opp: 2, field: null, att: true, why: 'Attunement - fire: Map 2 reference, no field' },
  { id: 'attRef4', opp: 4, field: null, att: true, why: 'Attunement - fire: Map 4 reference, no field' },
];
const ATT_H = [2, 6, 12];
const FX = {
  placebo: { effects: { resbench1Placebo: true } },
  dogfighter1: { effects: { dogfighter: 1 } }, dogfighter2: { effects: { dogfighter: 2 } },
  warningColours1: { effects: { warningColours: 1 } }, warningColours2: { effects: { warningColours: 2 } },
  electricity1: { effects: { electricity: 1 } }, shockSwing: { dmgType: 'shock' },
  attunement1: { effects: { attunement: 1, attunementEl: 'heat' } }, attunement2: { effects: { attunement: 2, attunementEl: 'heat' } },
};

const mapOf = n => G().CONQUEST_MAPS.find(x => !x.sub && !x.reserved && G().mapNumberOf(x.id) === n);
function rulesOf(c) { // as resbench2's, + Spring Rain
  if (c.field == null) return {}; if (c.field === 'tide') return { tide: true }; if (c.field === 'rain') return { field: 'rain' };
  const m = mapOf(c.field), f = O.fightsOf(m)[0]; return JSON.parse(JSON.stringify(G().fightRules(m.id, f) || {}));
}
const refOf = n => G().referenceDeckFor(mapOf(n).id);

let DEFS = null;
function defs() { if (DEFS) return DEFS; DEFS = R1.ctxDefs().defs; return DEFS; }
function tDef(tag, over) { // a clone of the A-0 0-Lumber 2/7 with a skill, a damage type or a bump
  const D = defs(), id = 'sw3-' + tag; if (D[id]) return id; const d = Object.assign({}, D['rb-v0'], { id, name: id });
  if (over.dmgType) d.dmgType = over.dmgType; if (over.effects) d.effects = Object.assign({}, d.effects || {}, JSON.parse(JSON.stringify(over.effects)));
  if (over.attack) d.attack += over.attack; if (over.health) d.health += over.health; D[id] = d; return id;
}
const TAIL = [['rb-v1', 5], ['rb-v2', 2], ['rb-v3', 1]];
function attSlots(h, car) { return [['rb-v0', 12 - h], [tDef('heat', { dmgType: 'heat' }), h - 2], [car, 2]].concat(TAIL).filter(x => x[1] > 0); }

function variants(ctxs) {
  const out = [];
  ctxs.forEach(c => {
    const add = (slots, info) => out.push(Object.assign({ key: c.id + '|' + R1.slotKey(slots), ctx: c.id, slots }, info));
    if (!c.att) {
      add(R1.deckA(0, null), { label: 'A-0', group: 'base' });
      [['rb-v0-a1', 3], ['rb-v0-h2', 2]].forEach(([id, pts]) => [1, 2, 4].forEach(k => add(R1.deckA(0, null, { at: 'v0', id, k }), { label: id + ' x' + k, group: 'calib', pts: pts * k })));
      ['placebo'].concat(c.skills).forEach(s => add(R1.deckA(0, null, { at: 'v0', id: tDef(s, FX[s]), k: 4 }), { label: s + ' x4', group: s === 'placebo' ? 'placebo' : 'skill', skill: s, copies: 4 }));
    } else ATT_H.forEach(h => {
      const hd = (t, o) => tDef('heatc-' + t, Object.assign({ dmgType: 'heat' }, o));
      add(attSlots(h, hd('plain', {})), { label: 'h' + h + ' base', group: 'base', h });
      [['a1', { attack: 1 }, 3], ['h2', { health: 2 }, 2], ['a1h2', { attack: 1, health: 2 }, 5]].forEach(([t, o, p]) => add(attSlots(h, hd(t, o)), { label: 'h' + h + ' cal ' + t, group: 'calib', pts: p * 2, h }));
      add(attSlots(h, hd('placebo', FX.placebo)), { label: 'h' + h + ' placebo', group: 'placebo', h, copies: 2 });
      ['attunement1'].concat(h === 6 ? ['attunement2'] : []).forEach(s => add(attSlots(h, hd(s, FX[s])), { label: 'h' + h + ' ' + s, group: 'skill', skill: s, copies: 2, h }));
    });
  });
  return out;
}

// ---------------------------------------------------------------- one game: resbench2's play() (its seeds, so its saved games are re-usable)
const base = new Map();
function ctxBase(c) {
  let b = base.get(c.id); if (b) return b; const D = defs(); let oppMine, level = null;
  if (c.opp === 'mirror') oppMine = R1.mineOf(R1.deckA(0, null)); else { const r = refOf(c.opp); level = r.level; oppMine = O.mineFor(gm(), D, r.deck, r.level); }
  b = { oppMine, level, rules: rulesOf(c), seedBase: BL.fnv((c.att ? 'skworth3|' : 'resbench2|') + c.id) }; // the Attunement decks are new: own seeds
  base.set(c.id, b); return b;
}
function play(c, v, g) {
  const D = defs(), b = ctxBase(c), mine = R1.mineOf(v.slots), castle = { id: 'castle', name: 'Bramble', icon: '🏰', health: R1.BRAMBLE, rarity: 'common', archetypes: ['Castle'], effects: {} };
  const ctx = { en: { kind: 'mirror' }, defs: D, rules: b.rules, mode: 'open', cpu: R1.AI, myCastle: castle, mineCache: new Map([[O.deckKey(mine), mine]]), oppMine: b.oppMine, seedBase: b.seedBase };
  const s = O.playOne(gm(), { level: R1.LEVEL, ai: R1.AI, beeTank: false }, ctx, mine, g);
  return s === 1 ? '1' : s === 0 ? '0' : 'h';
}

// ---------------------------------------------------------------- saved games
function fingerprint() {
  const h = crypto.createHash('sha1'); h.update(VERSION); h.update(R1.fingerprint()); h.update(JSON.stringify([CTX, FX, ATT_H, tDef.toString(), attSlots.toString(), ctxBase.toString(), play.toString(), rulesOf.toString()]));
  const D = gm().D, used = new Set();
  [...new Set(CTX.map(c => c.opp).concat(CTX.map(c => c.field)).filter(x => typeof x === 'number'))].sort((a, b) => a - b).forEach(m => { const r = refOf(m); h.update(m + JSON.stringify(rulesOf({ field: m })) + JSON.stringify(r)); Object.keys(r.deck).forEach(id => used.add(id)); });
  [...used].sort().forEach(id => h.update(JSON.stringify(D[id] || null)));
  return h.digest('hex').slice(0, 10);
}
const gamesFile = (fp, shard) => path.join(OUT, 'a0-games-' + fp + '-' + shard.replace('/', 'of') + '.json');
function loadDir(dir, pre) { const all = {}; if (!fs.existsSync(dir)) return all; fs.readdirSync(dir).filter(f => f.startsWith(pre) && f.endsWith('.json')).forEach(f => {
  Object.entries(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).games).forEach(([k, s]) => { if (s.length > (all[k] || '').length) all[k] = s; }); }); return all; }
const loadAll = fp => loadDir(OUT, 'a0-games-' + fp + '-');
function saveShard(fp, shard, games) { fs.mkdirSync(OUT, { recursive: true }); const f = gamesFile(fp, shard), t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify({ tool: 'tools/skworth3/skworth3a0.js ' + VERSION, fingerprint: fp, games })); fs.renameSync(t, f); }

function parse(argv) { const o = { cmd: argv[0] || 'plan', games: 1200, shard: '0/1', boot: 400 };
  for (let i = 1; i < argv.length; i++) { const a = argv[i], v = () => argv[++i]; if (a === '--games') o.games = +v(); else if (a === '--shard') o.shard = v(); else if (a === '--boot') o.boot = +v(); }
  return o; }

function cmdRun(o) {
  const fp = fingerprint(), [si, sn] = o.shard.split('/').map(Number), all = loadAll(fp), own = fs.existsSync(gamesFile(fp, o.shard)) ? JSON.parse(fs.readFileSync(gamesFile(fp, o.shard), 'utf8')).games : {};
  const V = variants(CTX).filter((v, i) => i % sn === si), cmap = new Map(CTX.map(c => [c.id, c]));
  // RESBENCH2's saved games for the same key (same deck, seeds, rules): kept only if the first 24 games replay identically
  const rb2 = loadDir(RB2, 'rb2-games-'); let reused = 0, rejected = 0;
  V.forEach(v => { const s = rb2[v.key]; if (!s || (all[v.key] || '').length >= s.length) return; const c = cmap.get(v.ctx); let ok = true;
    for (let g = 0; g < 24 && ok; g++) ok = play(c, v, g) === s[g]; if (ok) { all[v.key] = own[v.key] = s.slice(0, o.games); reused += Math.min(s.length, o.games); } else rejected++; });
  let todo = 0; V.forEach(v => { todo += Math.max(0, o.games - (all[v.key] || '').length); });
  console.log(`skworth3a0 shard ${o.shard}: ${V.length} variants, ${todo} games to play, ${reused} re-used from RESBENCH2 (${rejected} keys rejected) (fp ${fp})`);
  const t0 = Date.now(); let done = 0, last = Date.now();
  for (let upto = Math.min(o.games, 200); ; upto = Math.min(o.games, upto + 200)) {
    for (const v of V) { let s = all[v.key] || ''; const c = cmap.get(v.ctx);
      while (s.length < upto) { s += play(c, v, s.length); done++;
        if (Date.now() - last > 60000) { last = Date.now(); own[v.key] = s; saveShard(fp, o.shard, own); const r = done / ((Date.now() - t0) / 1000); console.log(`  ${done}/${todo} games, ${r.toFixed(1)}/s, ~${Math.round((todo - done) / r / 60)} min left`); } }
      own[v.key] = s; all[v.key] = s; }
    saveShard(fp, o.shard, own); if (upto >= o.games) break;
  }
  console.log(`done: ${done} games in ${Math.round((Date.now() - t0) / 1000)} s`);
}
function prices() { // S with the skill minus S without, on the carrier, at Level 1 (bench lib's budget)
  const D = defs(), out = {};
  Object.keys(FX).filter(s => s !== 'placebo').forEach(s => { const isAtt = /^att/.test(s), b = D[isAtt ? tDef('heatc-plain', { dmgType: 'heat' }) : 'rb-v0'], d = D[isAtt ? tDef('heatc-' + s, Object.assign({ dmgType: 'heat' }, FX[s])) : tDef(s, FX[s])];
    out[s] = Math.round((BL.budgetOf(d, R1.LEVEL).S - BL.budgetOf(b, R1.LEVEL).S) * 100) / 100; });
  return out;
}
function cmdPlan() {
  CTX.forEach(c => { const b = ctxBase(c); console.log(c.id, '| opp', c.opp, 'level', b.level, '| rules', JSON.stringify(b.rules).slice(0, 140)); });
  console.log(variants(CTX).length, 'variants; fp', fingerprint(), '| A-0 0-Lumber body', defs()['rb-v0'].attack + '/' + defs()['rb-v0'].health); console.log('prices', JSON.stringify(prices()));
}

// ---------------------------------------------------------------- report
function sd(a) { const m = a.reduce((t, x) => t + x, 0) / a.length; return Math.sqrt(a.reduce((t, x) => t + (x - m) * (x - m), 0) / (a.length - 1)); }
function cmdReport(o) {
  const fp = fingerprint(), all = loadAll(fp), res = { tool: VERSION, fingerprint: fp, date: new Date().toISOString().slice(0, 10), prices: prices(), ctx: {}, pooled: {} };
  const Rg = O.mulberry(BL.fnv('skworth3a0-boot')), p = v => (v >= 0 ? '+' : '') + v.toFixed(2);
  for (const c of CTX) {
    const V = variants([c]), groups = c.att ? ATT_H.map(h => V.filter(v => v.h === h)) : [V];
    groups.forEach(VG => {
      const b = VG.find(v => v.group === 'base'), M = Math.min(...VG.map(v => (all[v.key] || '').length)); if (!M) return;
      const A = v => R1.arr(all[v.key], M), a0 = A(b), cal = VG.filter(v => v.group === 'calib').map(v => ({ pts: v.pts, d: R1.dif(A(v), a0) })), pl = VG.find(v => v.group === 'placebo');
      const boots = Array.from({ length: o.boot }, () => Array.from({ length: M }, () => Math.floor(Rg.next() * M)));
      const mI = (x, idx) => { let t = 0; idx.forEach(i => { t += x[i]; }); return t / idx.length; }, id0 = Array.from({ length: M }, (_, i) => i);
      const slopeOf = idx => { let sxy = 0, sxx = 0; cal.forEach(q => { sxy += q.pts * mI(q.d, idx); sxx += q.pts * q.pts; }); return sxy / sxx; };
      const slope = slopeOf(id0), slopeB = boots.map(slopeOf), key = c.id + (b.h ? '-h' + b.h : ''), dp = R1.dif(A(pl), a0);
      const r = res.ctx[key] = { why: c.why, opp: c.opp, field: c.field, h: b.h, fly: c.fly, rules: ctxBase(c).rules, refLevel: ctxBase(c).level, games: M, a0: { wr: R1.mean(a0), se: R1.se(a0) }, slope, slopeSe: sd(slopeB),
        cal: cal.map(q => ({ pts: q.pts, dWR: R1.mean(q.d), se: R1.se(q.d) })), placebo: { dWR: R1.mean(dp), se: R1.se(dp), copies: pl.copies }, skills: {} };
      VG.filter(v => v.group === 'skill').forEach(v => { const raw = R1.dif(A(v), a0), d = FX[v.skill].effects ? R1.dif(A(v), A(pl)) : raw /* a shock swing adds no effect key: no CPU key bias to take off */, k = v.copies, bs = boots.map((ix, j) => mI(d, ix) / slopeB[j] / k);
        // per copy, in budget points, net of the placebo (the skills that add an effect key); ptsSe = bootstrap over games (pairs kept), so it carries the slope's error too
        r.skills[v.skill] = { dWRraw: R1.mean(raw), dWR: R1.mean(d), dWRse: R1.se(d), pts: R1.mean(d) / slope / k, ptsSe: sd(bs), lo: R1.quant(bs, 0.025), hi: R1.quant(bs, 0.975), rawPts: R1.mean(raw) / slope / k, price: res.prices[v.skill] }; });
    });
  }
  const room = id => res.ctx[id] && res.ctx[id].a0.wr > 0.1 && res.ctx[id].a0.wr < 0.9;
  const pool = (ids, s) => { const use = ids.filter(id => room(id) && res.ctx[id].skills[s]), xs = use.map(id => res.ctx[id].skills[s]); if (!xs.length) return null;
    return { ctx: use, pts: xs.reduce((t, x) => t + x.pts, 0) / xs.length, ptsSe: Math.sqrt(xs.reduce((t, x) => t + x.ptsSe * x.ptsSe, 0)) / xs.length, price: res.prices[s] }; };
  const FLY = ['ref1', 'ref2f', 'ref3f'], NOFLY = ['mirror0f', 'ref4', 'ref8f'], WET = ['ref2f', 'mirrorTide', 'mirrorRain', 'ref10f'], DRY = ['ref2', 'ref4', 'ref8f', 'mirror0f'];
  res.pooled = {
    dogfighter1Flyers: pool(FLY, 'dogfighter1'), dogfighter2Flyers: pool(FLY, 'dogfighter2'), dogfighter1NoFlyer: pool(NOFLY, 'dogfighter1'),
    warningColours1: pool(FLY.concat(NOFLY), 'warningColours1'), warningColours2: pool(FLY.concat(NOFLY), 'warningColours2'),
    electricity1Wet: pool(WET, 'electricity1'), electricity1Dry: pool(DRY, 'electricity1'), shockSwingWet: pool(WET, 'shockSwing'), shockSwingDry: pool(DRY, 'shockSwing'),
    attunement1H2: pool(['attMirror-h2', 'attRef2-h2', 'attRef4-h2'], 'attunement1'), attunement1H6: pool(['attMirror-h6', 'attRef2-h6', 'attRef4-h6'], 'attunement1'),
    attunement1H12: pool(['attMirror-h12', 'attRef2-h12', 'attRef4-h12'], 'attunement1'), attunement2H6: pool(['attMirror-h6', 'attRef2-h6', 'attRef4-h6'], 'attunement2'),
  };
  // Dogfighter road-wide: its worth scales with the foe's Flyers; fitted through the origin on the Flyer share (0 for the controls), read at the
  // Flyer share of the Maps 0-20 reference decks
  let fly = 0, tot = 0; for (let n = 0; n <= 20; n++) { const r = refOf(n); Object.entries(r.deck).forEach(([id, k]) => { const e = (gm().D[id] || {}).effects || {}; tot += k; if (e.flying || e.mach) fly += k; }); }
  res.flyShareRoad = fly / tot;
  ['dogfighter1', 'dogfighter2'].forEach(s => { const xs = FLY.concat(NOFLY).filter(id => room(id) && res.ctx[id].skills[s]); if (!xs.length) return;
    const f = id => res.ctx[id].fly / 20, sxx = xs.reduce((t, id) => t + f(id) ** 2, 0); if (!sxx) return;
    const per = xs.reduce((t, id) => t + res.ctx[id].skills[s].pts * f(id), 0) / sxx, perSe = Math.sqrt(xs.reduce((t, id) => t + (f(id) * res.ctx[id].skills[s].ptsSe) ** 2, 0)) / sxx;
    res.pooled[s + 'Road'] = { ctx: xs, perShare: per, pts: per * res.flyShareRoad, ptsSe: perSe * res.flyShareRoad, flyShareRoad: res.flyShareRoad, price: res.prices[s] }; });
  fs.mkdirSync(OUT, { recursive: true }); const f = path.join(OUT, 'skworth3-' + res.date + '.json'); fs.writeFileSync(f, JSON.stringify(res, null, 1));
  Object.entries(res.ctx).forEach(([id, r]) => { console.log(`${id} (${r.games} games): A-0 ${(r.a0.wr * 100).toFixed(1)}%, slope ${(r.slope * 100).toFixed(2)} ± ${(r.slopeSe * 100).toFixed(2)} WR pts a point, placebo x${r.placebo.copies} ΔWR ${(r.placebo.dWR * 100).toFixed(1)} ± ${(r.placebo.se * 100).toFixed(1)}`);
    Object.entries(r.skills).forEach(([k, x]) => console.log(`  ${k.padEnd(16)} ΔWR raw ${(x.dWRraw * 100).toFixed(1)}, net ${(x.dWR * 100).toFixed(1)} ± ${(x.dWRse * 100).toFixed(1)}  ${p(x.pts)} ± ${x.ptsSe.toFixed(2)} pts a copy [${p(x.lo)}, ${p(x.hi)}] (raw ${p(x.rawPts)})  price ${x.price}`)); });
  Object.entries(res.pooled).forEach(([k, x]) => x && console.log(`pooled ${k.padEnd(20)} ${p(x.pts)} ± ${x.ptsSe.toFixed(2)} price ${x.price} (${x.ctx.join(', ')})${x.perShare != null ? ' per full Flyer share ' + p(x.perShare) + ', road share ' + (x.flyShareRoad * 100).toFixed(1) + '%' : ''}`));
  console.log('wrote', path.relative(ROOT, f));
}

if (require.main === module) { const o = parse(process.argv.slice(2)); ({ plan: cmdPlan, run: cmdRun, report: cmdReport })[o.cmd](o); }
module.exports = { CTX, variants };
