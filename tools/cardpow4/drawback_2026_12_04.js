#!/usr/bin/env node
// 2026-12-04 (package CARDPOW4, BUDGETF1-1 c): what one point of Wait or Lumber costs, read on each card itself by paired swaps
// (tools/bench/lib.js, the same context and fights as run_2026_12_04.sh: global, brambles 15, 6 copies). Variants of each card in the slot:
//   base, Wait - 1 (cards with Wait 1+), Lumber - 1 (Lumber 1+), and the stat yardstick +1 Attack and +3 Health (stats kept otherwise;
//   Wait / Lumber changed after levelling, so the body is the same). The yardstick's x1 gain is the budget's own (tools/skill_costs.js budgetAt
//   on the variant: (3A + H) x m + S). One Wait (Lumber) step is worth  d(Wait - 1) / (yardstick gain per x1 point)  x1 points: the budget
//   credit that would pay for that step. Pooled per Wait (Lumber) level as a ratio of means over the cards, with a bootstrap over cards; then
//   the step credits c(W) - c(W - 1) = LV x (perWait + perWait2 x (2W - 1)) are solved for perWait / perWait2 (weighted by cards), and the same
//   for Lumber. LV = N points a Base point at the level played (scale x (1 + L/levelDiv)).
//   node tools/cardpow4/drawback_2026_12_04.js [--games 400] [--level 1] [--only heavy|all]   -> docs/balance/cardpow4/drawback-L<L>-<M>.json
// Resumable: games are cached in docs/balance/cardpow4/bench-cache (re-run the same command).
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), BL = require('../bench/lib.js'), L3 = require('../budget3/lib_2026_12_03.js');
const args = process.argv.slice(2), opt = (k, d)=> args.includes(k) ? args[args.indexOf(k) + 1] : d;
const M = +opt('--games', 400), LEVEL = +opt('--level', 1), ROOT = BL.ROOT, OUT = path.join(ROOT, 'docs/balance/cardpow4');
const sel = JSON.parse(fs.readFileSync(path.join(OUT, 'cards.json'), 'utf8')), ids = sel.heavy.concat(opt('--only', 'all') === 'heavy' ? [] : sel.control);
const ctx = L3.load(), cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const D = ctx.BB.DEFAULTS, Bt = ctx.table.budget || {}, g = k=> Bt[k] != null ? +Bt[k] : +D[k], LV = g('scale') * (1 + LEVEL / g('levelDiv'));
const r2 = v=> v == null || !isFinite(v) ? null : Math.round(v * 100) / 100;
// x1 of the card (or a variant) at the level played, from its own base level (the editor's reading)
function x1Of(c, dA, dH){ const d = ctx.LB.CARD_DEFS_BASELINE[c.id] || c, from = ctx.G.cardBaseLevel(d), f = ctx.T.formAt(c, LEVEL, from);
  const v = Object.assign({}, f, {attack: (f.attack || 0) + (dA || 0), health: (f.health || 0) + (dH || 0)}); return ctx.T.budget(v, {level: LEVEL}).x1; }
const VARS = c=> [{k: 'base', v: {base: c.id}}].concat((c.wait || 0) >= 1 ? [{k: 'w', v: {base: c.id, dW: -1}}] : [], (c.cost || 0) >= 1 ? [{k: 'c', v: {base: c.id, dC: -1}}] : [],
  [{k: 'a', v: {base: c.id, dA: 1}}, {k: 'h', v: {base: c.id, dH: 3}}]);

(async ()=>{
  const B = new BL.Bench({workers: 2, cacheDir: path.join(OUT, 'bench-cache'), chunk: 25}), X = B.context({kind: 'global', seed: 'tools1', k: 6, level: LEVEL, bramble: 15});
  const items = []; ids.forEach(id=> VARS(by[id]).forEach(x=> items.push({v: x.v, card: id})));
  B.log(`drawback (${X.name}, Level ${X.level}, ${X.k} copies, ${M} fights a variant): ${ids.length} cards, ${items.length} variants`);
  try { await B.need(X, items, M); } finally { B.close(); }
  const mean = a=>{ let s = 0; for(const x of a) s += x; return s / a.length; };
  const rows = ids.map(id=>{ const c = by[id], base = B.scores(X, {base: id}, id, M), d = k=>{ const x = VARS(c).find(y=> y.k === k); return x ? mean(BL.diff(B.scores(X, x.v, id, M), base)) * 100 : null; };
    const x0 = x1Of(c), xa = x1Of(c, 1, 0) - x0, xh = x1Of(c, 0, 3) - x0, dA = d('a'), dH = d('h');
    return {id, W: c.wait || 0, Lu: c.cost || 0, group: sel.heavy.includes(id) ? 'heavy' : 'control', x1: r2(x0), dWait: r2(d('w')), dLumber: r2(d('c')), dAtk: r2(dA), dHp3: r2(dH), x1Atk: r2(xa), x1Hp3: r2(xh),
      perX1: r2((dA + dH) / (xa + xh))}; });
  // pooled per level: step worth in x1 points = mean(d step) / (mean(dA + dH) / mean(xa + xh)), bootstrap over cards
  const rng = BL.O.mulberry(BL.fnv('cardpow4-drawback|' + LEVEL));
  function pooled(rs, key){ const f = s=>{ const yard = mean(s.map(r=> r.dAtk + r.dHp3)) / mean(s.map(r=> r.x1Atk + r.x1Hp3)); return mean(s.map(r=> r[key])) / yard; };
    const est = f(rs), bs = []; for(let b = 0; b < 1000; b++){ const s = rs.map(()=> rs[Math.floor(rng.next() * rs.length)]); bs.push(f(s)); } bs.sort((a, b)=> a - b);
    return {n: rs.length, stepPower: r2(mean(rs.map(r=> r[key]))), yardPerX1: r2(mean(rs.map(r=> r.dAtk + r.dHp3)) / mean(rs.map(r=> r.x1Atk + r.x1Hp3))), stepX1: r2(est), lo: r2(bs[25]), hi: r2(bs[974])}; }
  const steps2 = (key, lvKey, lvls, keep)=> lvls.map(([nm, t])=>{ const rs = rows.filter(r=> r[key] != null && t(r[lvKey]) && (!keep || keep(r))); return Object.assign({level: nm, meanLevel: r2(mean(rs.map(r=> r[lvKey])))}, rs.length >= 3 ? pooled(rs, key) : {n: rs.length}); });
  const steps = (key, lvKey, lvls)=> steps2(key, lvKey, lvls, null);
  const WL = [['1', w=> w === 1], ['2', w=> w === 2], ['3', w=> w === 3], ['4+', w=> w >= 4]];
  const wait = steps('dWait', 'W', WL), lumber = steps('dLumber', 'Lu', [['1', l=> l === 1], ['2', l=> l === 2], ['3+', l=> l >= 3]]);
  // 2026-12-04: the Wait steps on Lumber 0-1 cards alone: on Lumber 2+ cards stats barely move power (yardstick near 0), so mixed in they blur the ratio
  const waitLight = steps2('dWait', 'W', WL, r=> r.Lu <= 1);
  // today's step credit c(W) - c(W-1) at this level, and the per / per2 that fit the measured steps (weighted by n)
  const stepNow = (p1, p2, w)=> LV * (p1 + p2 * (2 * w - 1));
  function solve(st){ let s11 = 0, s12 = 0, s22 = 0, t1 = 0, t2 = 0; st.filter(s=> s.stepX1 != null).forEach(s=>{ const x = 2 * s.meanLevel - 1, y = s.stepX1 / LV, w = s.n; s11 += w; s12 += w * x; s22 += w * x * x; t1 += w * y; t2 += w * x * y; });
    const det = s11 * s22 - s12 * s12; return {per: r2((t1 * s22 - t2 * s12) / det), per2: r2((s11 * t2 - s12 * t1) / det)}; }
  wait.concat(waitLight).forEach(s=>{ if(s.meanLevel == null) return; s.stepNowX1 = r2(stepNow(g('perWait'), g('perWait2'), s.meanLevel)); s.stepBudgetF1 = r2(stepNow(1.5, 0.5, s.meanLevel)); });
  lumber.forEach(s=>{ s.stepNowX1 = r2(stepNow(g('perLumber'), g('perLumber2'), s.meanLevel)); s.stepBudgetF1 = r2(stepNow(2, 0.8, s.meanLevel)); });
  const out = {_about: 'CARDPOW4 (2026-12-04): tools/cardpow4/drawback_2026_12_04.js; paired Wait - 1 / Lumber - 1 / +1 Attack / +3 Health variants, global context, brambles 15, 6 copies',
    level: LEVEL, games: M, fingerprint: BL.fingerprint(), nPerBase: r2(LV), now: {perWait: g('perWait'), perWait2: g('perWait2'), perLumber: g('perLumber'), perLumber2: g('perLumber2')},
    wait, waitLight, lumber, fit: {wait: solve(wait), waitLight: solve(waitLight.filter(x=> x.stepX1 != null)), lumber: solve(lumber)}, rows};
  const f = path.join(OUT, `drawback-L${LEVEL}-${M}.json`); fs.writeFileSync(f, JSON.stringify(out, null, 1) + '\n');
  const ln = s=> `${s.level} n${s.n} step ${s.stepPower} pts / ${s.yardPerX1} a point = ${s.stepX1} [${s.lo}, ${s.hi}] x1 vs now ${s.stepNowX1}, BUDGETF1 ${s.stepBudgetF1}`;
  console.log('Wait steps:\n  ' + wait.map(ln).join('\n  ')); console.log('Wait steps, Lumber 0-1 cards:\n  ' + waitLight.filter(x=> x.stepX1 != null).map(ln).join('\n  ')); console.log('Lumber steps:\n  ' + lumber.map(ln).join('\n  '));
  console.log('fit ' + JSON.stringify(out.fit) + ' now ' + JSON.stringify(out.now) + ' -> ' + path.relative(ROOT, f));
})().catch(e=>{ console.error(e && e.stack || e); process.exit(1); });
