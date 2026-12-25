#!/usr/bin/env node
// 2026-12-04 (package CARDPOW4, BUDGETF1-1 c): PRICE2's fair test (tools/price2/power_fit_2026_12_04.js) on the road-like ratings.
// power = the card's contribution in the bench (run_2026_12_04.sh: 6 copies minus 6 Blanks, win-rate points, brambles 15, global context);
// x1 = the stats and skills it holds at the level played (tools/budget3/lib, from its own base level). Model:
//   power = a + b x1 + g(Wait group) + m(Lumber group)     (OLS; also with a Maps 21-50 term, and weighted by 1 / se^2)
// The credit that pays for a group's drawback is -g / b (N points at the level played); today's credit is the group's median
// (perWait W + perWait2 W^2) x LV x the card's N multiplier, LV = scale x (1 + L / levelDiv). perWait / perWait2 / perLumber / perLumber2 are
// solved from the fair credits (weighted by the group's cards), as PRICE2 did.
//   node tools/cardpow4/fit_2026_12_04.js [--l1 <bench-contrib json>] [--l10 <bench-contrib json>]   (default: the largest stage on file)
//   [--out <file>] (default docs/balance/cardpow4/fit-2026-12-04.json; --l10 none for Level 1 alone) and a summary
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), L3 = require('../budget3/lib_2026_12_03.js');
const args = process.argv.slice(2), opt = k=> args.includes(k) ? args[args.indexOf(k) + 1] : null, ROOT = L3.ROOT, OUT = path.join(ROOT, 'docs/balance/cardpow4');
const ctx = L3.load(), cards = L3.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c])), sel = L3.J('docs/balance/cardpow4/cards.json');
const D = ctx.BB.DEFAULTS, Bt = ctx.table.budget || {}, g = k=> Bt[k] != null ? +Bt[k] : +D[k];
const r2 = v=> v == null || !isFinite(v) ? null : Math.round(v * 100) / 100, mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : null;
const med = a=>{ const s = a.slice().sort((x, y)=> x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
function latest(lv){ const fs_ = fs.readdirSync(OUT).filter(f=> new RegExp('^bench-contrib-global-b15-L' + lv + '-(\\d+)\\.json$').test(f));
  return fs_.length ? path.join(OUT, fs_.sort((a, b)=> +b.match(/-(\d+)\.json$/)[1] - +a.match(/-(\d+)\.json$/)[1])[0]) : null; }
function ols(X, y, w){ const n = X.length, k = X[0].length, A = Array.from({length: k}, ()=> Array(k).fill(0)), v = Array(k).fill(0); w = w || y.map(()=> 1);
  X.forEach((x, i)=>{ for(let a = 0; a < k; a++){ v[a] += w[i] * x[a] * y[i]; for(let b = 0; b < k; b++) A[a][b] += w[i] * x[a] * x[b]; } });
  const inv = A.map((row, i)=> row.concat(Array.from({length: k}, (_, j)=> +(i === j))));
  for(let c = 0; c < k; c++){ let p = c; for(let r = c + 1; r < k; r++) if(Math.abs(inv[r][c]) > Math.abs(inv[p][c])) p = r; [inv[c], inv[p]] = [inv[p], inv[c]];
    const d = inv[c][c]; for(let j = 0; j < 2 * k; j++) inv[c][j] /= d; for(let r = 0; r < k; r++) if(r !== c){ const f = inv[r][c]; for(let j = 0; j < 2 * k; j++) inv[r][j] -= f * inv[c][j]; } }
  const Ai = inv.map(row=> row.slice(k)), beta = Ai.map(row=> row.reduce((s, a, j)=> s + a * v[j], 0));
  const res = y.map((yy, i)=> yy - X[i].reduce((s, a, j)=> s + a * beta[j], 0)), sw = w.reduce((s, x)=> s + x, 0), s2 = res.reduce((s, e, i)=> s + w[i] * e * e, 0) / (n - k) * (n / sw);
  const yb = y.reduce((s, yy, i)=> s + w[i] * yy, 0) / sw, r2v = 1 - res.reduce((s, e, i)=> s + w[i] * e * e, 0) / y.reduce((s, yy, i)=> s + w[i] * (yy - yb) ** 2, 0);
  return {beta, se: Ai.map((row, i)=> Math.sqrt(s2 * row[i] * (sw / n))), cov: Ai.map(row=> row.map(x=> s2 * x * (sw / n))), n, r2: r2v, rmse: Math.sqrt(res.reduce((s, e)=> s + e * e, 0) / (n - k)), res}; }
const WG = [['W1', r=> r.W === 1], ['W2', r=> r.W === 2], ['W3', r=> r.W === 3], ['W4+', r=> r.W >= 4]], LG = [['L1', r=> r.Lu === 1], ['L2', r=> r.Lu === 2], ['L3+', r=> r.Lu >= 3]];
function rowsFor(file, LEVEL){ const res = JSON.parse(fs.readFileSync(file, 'utf8')), LV = g('scale') * (1 + LEVEL / g('levelDiv'));
  const waitB = w=> g('perWait') * w + g('perWait2') * w * w, lumB = l=> g('perLumber') * l + g('perLumber2') * l * l;
  return {LV, games: res.context.fights, fingerprint: res.fingerprint, rows: res.cards.map(r=>{ const c = by[r.id], d = ctx.LB.CARD_DEFS_BASELINE[c.id] || c, from = ctx.G.cardBaseLevel(d), b = ctx.T.budgetAt(c, LEVEL, from), mult = ctx.T.budgetMult(c, LEVEL);
    return {id: r.id, group: sel.heavy.includes(r.id) ? 'heavy' : 'control', map: ctx.G.cardObtainMap(d), W: c.wait || 0, Lu: c.cost || 0, power: r.contribution * 100, se: r.se * 100, x1: b.x1, N: b.N, mult,
      owner: L3.owned(ctx, c), nWait: waitB(c.wait || 0) * LV * mult, nLumber: lumB(c.cost || 0) * LV * mult}; })}; }
// o.split (the main model since the first fits): one stats slope for Lumber 0-1 cards (b) and one for Lumber 2+ cards (b2). Inside the groups,
// with Wait held, power rises about 2 points an x1 point on Lumber 0-1 cards but 0.1-0.6 on Lumber 2+ ones, so one shared slope (PRICE2's model,
// o.split false) mixes the two and under-reads b for the Wait groups. A group's drawback is read at its mean x1 (for Lumber 2+: m + (b2 - b) x1)
// and turned into stat points of a Lumber 0-1 card (/ b): the credit that would pay for it if stats bought power at the light rate.
function model(rows, LV, o){ o = o || {};
  const heavyL = r=> r.Lu >= 2, X = rows.map(r=> [1].concat(o.split ? [heavyL(r) ? 0 : r.x1, heavyL(r) ? r.x1 : 0] : [r.x1], o.tier ? [+(r.map > 20)] : [], WG.map(x=> +x[1](r)), LG.map(x=> +x[1](r))));
  const w = o.weighted ? rows.map(r=> 1 / Math.max(4, r.se * r.se)) : null, f = ols(X, rows.map(r=> r.power), w), b = f.beta[1], k = X[0].length;
  const off = 1 + (o.split ? 2 : 1) + (o.tier ? 1 : 0), out = {n: f.n, r2: r2(f.r2), rmse: r2(f.rmse), b: r2(b), bSe: r2(f.se[1]), a: r2(f.beta[0])};
  if(o.split) out.b2 = {v: r2(f.beta[2]), se: r2(f.se[2]), about: 'power per x1 point on Lumber 2+ cards'};
  if(o.tier) out.tier = {v: r2(f.beta[off - 1]), se: r2(f.se[off - 1])};
  const lin = c=>{ let v = 0, q = 0; for(let i = 0; i < k; i++){ v += c[i] * f.beta[i]; for(let j = 0; j < k; j++) q += c[i] * c[j] * f.cov[i][j]; } return {v, se: Math.sqrt(Math.max(0, q))}; };
  const credit = (grp, i, cur, isL)=>{ const rs = rows.filter(grp[1]), xm = mean(rs.map(r=> r.x1)), c = Array(k).fill(0); c[off + i] = 1;
    if(o.split && isL && grp[0] !== 'L1'){ c[2] += xm; c[1] -= xm; } const d = lin(c);
    return {group: grp[0], n: rs.length, meanX1: r2(xm), drawbackPower: r2(d.v), se: r2(d.se), fairCreditN: r2(-d.v / b), fairLo: r2(-(d.v + 1.96 * d.se) / b), fairHi: r2(-(d.v - 1.96 * d.se) / b), creditNowN: r2(med(rs.map(cur))),
      meanLevel: r2(mean(rs.map(r=> isL ? r.Lu : r.W)))}; };
  out.wait = WG.map((x, i)=> credit(x, i, r=> r.nWait, false)); out.lumber = LG.map((x, i)=> credit(x, WG.length + i, r=> r.nLumber, true));
  // per / per2 from the fair credits: credit(level) = LV (p1 level + p2 level^2), weighted by n
  const solve = gs=>{ let s11 = 0, s12 = 0, s22 = 0, t1 = 0, t2 = 0; gs.forEach(gp=>{ const x = gp.meanLevel, y = gp.fairCreditN / LV, ww = gp.n; s11 += ww * x * x; s12 += ww * x ** 3; s22 += ww * x ** 4; t1 += ww * x * y; t2 += ww * x * x * y; });
    const det = s11 * s22 - s12 * s12; return {p1: r2((t1 * s22 - t2 * s12) / det), p2: r2((s11 * t2 - s12 * t1) / det)}; };
  out.solve = {wait: solve(out.wait), lumber: solve(out.lumber)};
  return out; }
const credits = (LV, p1, p2, lv)=> r2(LV * (p1 * lv + p2 * lv * lv));
const out = {_about: 'CARDPOW4 (2026-12-04): tools/cardpow4/fit_2026_12_04.js; bench contribution (6 copies, brambles 15) against the budget at the level played', levels: {}};
[1, 10].forEach(LEVEL=>{ const file = opt('--l' + LEVEL) || latest(LEVEL); if(!file || file === 'none' || !fs.existsSync(file)) return;
  const R = rowsFor(file, LEVEL), rows = R.rows, LV = R.LV;
  const S = {split: true}, ms = {split: model(rows, LV, S), pooled: model(rows, LV) /* PRICE2's model */, tier: model(rows, LV, {split: true, tier: true}), weighted: model(rows, LV, {split: true, weighted: true}),
    noOwner: model(rows.filter(r=> !r.owner), LV, S), maps0to20: model(rows.filter(r=> r.map <= 20), LV, S)};
  // today's / BUDGETF1's / the fit's credits at whole levels
  const prop = {now: {wait: [g('perWait'), g('perWait2')], lumber: [g('perLumber'), g('perLumber2')]}, budgetf1: {wait: [1.5, 0.5], lumber: [2, 0.8]}, fit: {wait: [ms.split.solve.wait.p1, ms.split.solve.wait.p2], lumber: [ms.split.solve.lumber.p1, ms.split.solve.lumber.p2]}};
  const table = Object.fromEntries(Object.entries(prop).map(([k, p])=> [k, {wait: [1, 2, 3, 4].map(w=> credits(LV, p.wait[0], p.wait[1], w)), lumber: [1, 2, 3].map(l=> credits(LV, p.lumber[0], p.lumber[1], l))}]));
  // the light controls and the heavy cards: residuals of the light-only line (power on x1 over the controls) as CARDPOW3's "for its budget" but on N
  const ctl = rows.filter(r=> r.group === 'control'), fl = ols(ctl.map(r=> [1, r.N]), ctl.map(r=> r.power));
  const fb = r=> r.power - (fl.beta[0] + fl.beta[1] * r.N), spread = Object.fromEntries([['control', r=> r.group === 'control'], ['W2', r=> r.W === 2], ['W3', r=> r.W === 3], ['W4+', r=> r.W >= 4], ['L2', r=> r.Lu === 2], ['L3+', r=> r.Lu >= 3]]
    .map(([k, t])=>{ const rs = rows.filter(t); return [k, {n: rs.length, medianForBudget: r2(med(rs.map(fb))), medianPower: r2(med(rs.map(r=> r.power)))}]; }));
  // how much stats move power inside each group (the common b is the fit's assumption): power on x1 within the group
  const slope = rs=>{ if(rs.length < 4) return null; const f = ols(rs.map(r=> [1, r.x1]), rs.map(r=> r.power)); return {n: rs.length, b: r2(f.beta[1]), se: r2(f.se[1])}; };
  const within = Object.fromEntries([['light (W0-1 L0-1)', r=> r.W <= 1 && r.Lu <= 1], ['W2 L0-1', r=> r.W === 2 && r.Lu <= 1], ['W3+ L0-1', r=> r.W >= 3 && r.Lu <= 1], ['L2', r=> r.Lu === 2], ['L3+', r=> r.Lu >= 3]].map(([k, t])=> [k, slope(rows.filter(t))]));
  out.levels['L' + LEVEL] = {within,file: path.relative(ROOT, file), games: R.games, fingerprint: R.fingerprint, nPerBase: r2(LV), cards: rows.length, medianSe: r2(med(rows.map(r=> r.se))),
    lightLine: {a: r2(fl.beta[0]), perN: r2(fl.beta[1]), r2: r2(fl.r2), n: ctl.length}, spread, models: ms, credits: table,
    rows: rows.map(r=> Object.assign({}, r, {power: r2(r.power), se: r2(r.se), x1: r2(r.x1), N: r2(r.N), nWait: r2(r.nWait), nLumber: r2(r.nLumber), forBudget: r2(fb(r))}))};
  const m = ms.split, ln = x=> `${x.group} n${x.n} ${x.drawbackPower}±${x.se} -> fair ${x.fairCreditN} [${x.fairLo}, ${x.fairHi}] now ${x.creditNowN}`;
  console.log(`L${LEVEL} (${R.games} games, ${rows.length} cards, median se ${r2(med(rows.map(r=> r.se)))}): split b ${m.b}±${m.bSe}, b2 (Lumber 2+) ${m.b2.v}±${m.b2.se}, r2 ${m.r2} rmse ${m.rmse}`);
  console.log('  ' + m.wait.concat(m.lumber).map(ln).join('\n  '));
  ['pooled', 'tier', 'weighted', 'noOwner', 'maps0to20'].forEach(k=> console.log(`  ${k}: b ${ms[k].b} wait fair ${ms[k].wait.map(x=> x.fairCreditN).join('/')} lumber ${ms[k].lumber.map(x=> x.fairCreditN).join('/')} solve ${JSON.stringify(ms[k].solve)}`));
  console.log('  solve ' + JSON.stringify(m.solve) + ' credits ' + JSON.stringify(table));
  console.log('  spread (for its budget on the light line) ' + JSON.stringify(spread));
  console.log('  within-group power per x1 point ' + JSON.stringify(within));
});
fs.writeFileSync(opt('--out') ? path.resolve(opt('--out')) : path.join(OUT, 'fit-2026-12-04.json'), JSON.stringify(out, null, 1) + '\n'); // --out: a sensitivity run's fit apart from the main one
