#!/usr/bin/env node
// 2026-12-04 (package PRICE2, CARDPOW3 findings 3 and 5-6): does N's Wait / Lumber credit pay for the drawback, and what do the CARDPOW3
// ratings say the PRICE2 skills are worth? Reads the CARDPOW3 power ratings (docs/balance/cardpow3/cardpow3-2026-12-04.json) and today's
// budget reading at Level 1 (tools/budget3/lib, the editor's numbers).
//   node tools/price2/power_fit_2026_12_04.js            -> docs/balance/price2/power-fit-2026-12-04.json and a short summary
// CARDPOW3's "for its budget" = power - (a + b x N). N already holds the Wait / Lumber credit, so a heavy card whose credit exactly pays for
// its drawback still reads b x (its credit) under the line. The fair test: power against the card's filled budget x1 (stats and skills, what
// N lets it hold) plus a Wait and a Lumber group: power = a + b x1 + g(Wait) + m(Lumber). g and m are what the drawback costs in power, so the
// credit that pays for it is -g / b (in N points at Level 1); compare it with today's credit and solve perWait, perWait2, perLumber, perLumber2.
// Caveat kept in the output: the power test plays 8 / 6 / 4 / 3 copies of a 0 / 1 / 2 / 3+ Lumber card (tools/card_balance.js
// COPIES_BY_COST), so m holds the copy count as well as the Lumber drawback; and it plays both HQs at the engine's 100 Health (newPlayer
// without a character), where a road fight's brambles have 15: long fights pay slow cards and durable skills back more than the road does.
// Skills: the same model plus one 0/1 term a skill (the PRICE2 list); its coefficient / b is what the card plays above its filled budget, in
// x1 points; for a half-miss skill the multiplier that would close it (the carriers' median), for a priced one the price shift.
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const path = require('path'), fs = require('fs'), L = require('../budget3/lib_2026_12_03.js');
const ROOT = L.ROOT, ctx = L.load(), cards = L.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const P3 = L.J('docs/balance/cardpow3/cardpow3-2026-12-04.json'), D = ctx.BB.DEFAULTS, B = ctx.table.budget || {};
const g = k=> B[k] != null ? +B[k] : +D[k], LV1 = g('scale') * (1 + 1 / g('levelDiv')); // N points per Base point at Level 1
const r2 = v=> Math.round(v * 100) / 100, med = a=>{ const s = a.slice().sort((x, y)=> x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : null;
const waitB = w=> g('perWait') * w + g('perWait2') * w * w, lumB = l=> g('perLumber') * l + g('perLumber2') * l * l;
const SKILLS = ['flying', 'evasive', 'swift', 'stealth', 'reach', 'carrion', 'plunder', 'armor', 'nocturnal', 'forestry'], HALF = ['flying', 'evasive', 'swift'];

// rows: every rated in-play card with stats, read at Level 1 from its own base level
const rows = P3.rows.filter(r=> by[r.id] && r.power != null).map(r=>{ const c = by[r.id], d = ctx.LB.CARD_DEFS_BASELINE[c.id] || c, from = ctx.G.cardBaseLevel(d);
  const b = ctx.T.budgetAt(c, 1, from), mult = ctx.T.budgetMult(c, 1);
  const e = ctx.BB.XP ? ctx.BB.XP(c.effects || {}) || {} : c.effects || {}, sk = SKILLS.filter(k=> k === 'swift' ? (e.swift || (e.speed && e.speed.kind === 'swift')) : e[k]);
  return {id: r.id, tier: r.tier, W: r.W, L: r.L, power: r.power, fb: r.fb, x1: b.x1, N: b.N, m: b.m, stat: 3 * (c.attack || 0) + (c.health || 0), skills: sk, nWait: r2(waitB(r.W) * LV1 * mult), nLumber: r2(lumB(r.L) * LV1 * mult)}; })
  .filter(r=> Number.isFinite(r.x1) && Number.isFinite(r.N));

// least squares with standard errors
function ols(X, y){ const n = X.length, k = X[0].length, A = Array.from({length: k}, ()=> Array(k).fill(0)), v = Array(k).fill(0);
  X.forEach((x, i)=>{ for(let a = 0; a < k; a++){ v[a] += x[a] * y[i]; for(let b = 0; b < k; b++) A[a][b] += x[a] * x[b]; } });
  const inv = A.map((row, i)=> row.concat(Array.from({length: k}, (_, j)=> +(i === j))));
  for(let c = 0; c < k; c++){ let p = c; for(let r = c + 1; r < k; r++) if(Math.abs(inv[r][c]) > Math.abs(inv[p][c])) p = r; [inv[c], inv[p]] = [inv[p], inv[c]];
    const d = inv[c][c]; for(let j = 0; j < 2 * k; j++) inv[c][j] /= d;
    for(let r = 0; r < k; r++) if(r !== c){ const f = inv[r][c]; for(let j = 0; j < 2 * k; j++) inv[r][j] -= f * inv[c][j]; } }
  const Ai = inv.map(row=> row.slice(k)), beta = Ai.map(row=> row.reduce((s, a, j)=> s + a * v[j], 0));
  const res = y.map((yy, i)=> yy - X[i].reduce((s, a, j)=> s + a * beta[j], 0)), s2 = res.reduce((s, e)=> s + e * e, 0) / (n - k);
  const ybar = mean(y), r2v = 1 - res.reduce((s, e)=> s + e * e, 0) / y.reduce((s, yy)=> s + (yy - ybar) * (yy - ybar), 0);
  return {beta, se: Ai.map((row, i)=> Math.sqrt(s2 * row[i])), n, r2: r2v, rmse: Math.sqrt(s2)}; }

const WG = [['W1', r=> r.W === 1], ['W2', r=> r.W === 2], ['W3', r=> r.W === 3], ['W4+', r=> r.W >= 4]];
const LG = [['L1', r=> r.L === 1], ['L2', r=> r.L === 2], ['L3+', r=> r.L >= 3]];
function model(sub, withTier){
  const names = ['a', 'b (power per x1 point)'].concat(withTier ? ['tier 21-50'] : [], WG.map(w=> w[0]), LG.map(l=> l[0]));
  const X = sub.map(r=> [1, r.x1].concat(withTier ? [+(r.tier !== '0-20')] : [], WG.map(w=> +w[1](r)), LG.map(l=> +l[1](r))));
  const f = ols(X, sub.map(r=> r.power)), b = f.beta[1], off = withTier ? 3 : 2, out = {n: f.n, r2: r2(f.r2), rmse: r2(f.rmse), coef: {}};
  names.forEach((nm, i)=>{ out.coef[nm] = {v: r2(f.beta[i]), se: r2(f.se[i])}; });
  // the credit that pays for each group's drawback: -coef / b (N points at Level 1); today's credit for the group's typical card
  const credit = (grp, i, cur)=>{ const c = f.beta[off + i], s = f.se[off + i], rs = sub.filter(grp[1]);
    return {group: grp[0], n: rs.length, drawbackPower: r2(c), se: r2(s), fairCreditN: r2(-c / b), fairLo: r2(-(c + 1.96 * s) / b), fairHi: r2(-(c - 1.96 * s) / b), creditNowN: r2(med(rs.map(cur)))}; };
  out.wait = WG.map((w, i)=> credit(w, i, r=> r.nWait)); out.lumber = LG.map((l, i)=> credit(l, WG.length + i, r=> r.nLumber));
  return out; }

// the spread CARDPOW3 printed, and the same with the credit taken back out (power against the line at the card's light N)
const a0 = P3.power.fit.a, b0 = P3.power.fit.b;
function spread(sub){ const grp = (f, keys)=> Object.fromEntries(keys.map(([k, t])=>{ const rs = sub.filter(t); return [k, {n: rs.length, medianFb: r2(med(rs.map(r=> r.fb))), medianFbLightN: r2(med(rs.map(r=> r.power - (a0 + b0 * (r.N - r.nWait - r.nLumber))))), medianCreditN: r2(med(rs.map(f)))}]; }));
  return {wait: grp(r=> r.nWait, [['0', r=> r.W === 0]].concat(WG.map(w=> [w[0].slice(1), w[1]]))), lumber: grp(r=> r.nLumber, [['0', r=> r.L === 0]].concat(LG.map(l=> [l[0].slice(1), l[1]])))}; }

// solve perX, perX2 (Base points) for the fair credits, weighted by the group's n: credit(w) = LV1 x (p1 w + p2 w^2)
function solve(groups, levels){ let s11 = 0, s12 = 0, s22 = 0, t1 = 0, t2 = 0;
  groups.forEach((gp, i)=>{ const x = levels[i], y = gp.fairCreditN / LV1, w = gp.n; s11 += w * x * x; s12 += w * x * x * x; s22 += w * x ** 4; t1 += w * x * y; t2 += w * x * x * y; });
  const det = s11 * s22 - s12 * s12; return {p1: r2((t1 * s22 - t2 * s12) / det), p2: r2((s11 * t2 - s12 * t1) / det)}; }
const typical = (sub, f)=> sub.length ? r2(mean(sub.map(f))) : null;
const m020 = model(rows.filter(r=> r.tier === '0-20'), false), mAll = model(rows, true);
const wLv = [1, 2, 3, typical(rows.filter(r=> r.tier === '0-20' && r.W >= 4), r=> r.W)], lLv = [1, 2, typical(rows.filter(r=> r.tier === '0-20' && r.L >= 3), r=> r.L)];
const prop = {maps0to20: {wait: solve(m020.wait, wLv), lumber: solve(m020.lumber, lLv)}, all: {wait: solve(mAll.wait, [1, 2, 3, typical(rows.filter(r=> r.W >= 4), r=> r.W)]), lumber: solve(mAll.lumber, [1, 2, typical(rows.filter(r=> r.L >= 3), r=> r.L)])}};
// the skills: one more term a skill, on the Wait / Lumber model
function skillModel(sub, withTier){
  const X = sub.map(r=> [1, r.x1].concat(withTier ? [+(r.tier !== '0-20')] : [], WG.map(w=> +w[1](r)), LG.map(l=> +l[1](r)), SKILLS.map(k=> +r.skills.includes(k))));
  const f = ols(X, sub.map(r=> r.power)), b = f.beta[1], off = X[0].length - SKILLS.length;
  return {n: f.n, r2: r2(f.r2), b: r2(b), skills: SKILLS.map((k, i)=>{ const c = f.beta[off + i], s = f.se[off + i], rs = sub.filter(r=> r.skills.includes(k)), pts = c / b;
    const o = {skill: k, n: rs.length, power: r2(c), se: r2(s), x1Points: r2(pts), lo: r2((c - 1.96 * s) / b), hi: r2((c + 1.96 * s) / b)};
    if(HALF.includes(k)){ const mk = ctx.BB.missMultFor(k, B); o.multNow = mk; o.multImplied = r2(med(rs.map(r=> mk * (1 + pts / Math.max(1, r.stat * r.m))))); }
    return o; })}; }
const skills = {maps0to20: skillModel(rows.filter(r=> r.tier === '0-20'), false), allWithTier: skillModel(rows, true)};
const out = {_about: 'PRICE2 (2026-12-04): tools/price2/power_fit_2026_12_04.js; CARDPOW3 power (docs/balance/cardpow3/cardpow3-2026-12-04.json) against the Level 1 budget (tools/budget3/lib)',
  now: {perWait: g('perWait'), perWait2: g('perWait2'), perLumber: g('perLumber'), perLumber2: g('perLumber2'), nPerBaseAtL1: r2(LV1)},
  rows: rows.length, spread: {'0-20': spread(rows.filter(r=> r.tier === '0-20')), '21-50': spread(rows.filter(r=> r.tier === '21-50'))},
  models: {maps0to20: m020, allWithTier: mAll}, levelsUsed: {wait: wLv, lumber: lLv}, proposal: prop, skills,
  caveat: 'the power test plays 8 / 6 / 4 / 3 copies of a 0 / 1 / 2 / 3+ Lumber card (tools/card_balance.js COPIES_BY_COST): the Lumber groups hold the copy count too; and both HQs at 100 Health (the road: brambles 15)', cards: rows};
fs.mkdirSync(path.join(ROOT, 'docs', 'balance', 'price2'), {recursive: true});
fs.writeFileSync(path.join(ROOT, 'docs', 'balance', 'price2', 'power-fit-2026-12-04.json'), JSON.stringify(out, null, 1) + '\n');
Object.entries(skills).forEach(([k, m])=> console.log(`skills ${k} (b ${m.b}, r2 ${m.r2}): ` + m.skills.map(s=> `${s.skill} n${s.n} ${s.x1Points} [${s.lo}, ${s.hi}]${s.multImplied ? ' x' + s.multNow + '->x' + s.multImplied : ''}`).join('; ')));
const line = m=> m.wait.concat(m.lumber).map(x=> `${x.group} n${x.n} cost ${x.drawbackPower}±${x.se} -> fair ${x.fairCreditN} [${x.fairLo}, ${x.fairHi}] vs now ${x.creditNowN}`).join('\n  ');
console.log(`rows ${rows.length}; b Maps 0-20 ${m020.coef['b (power per x1 point)'].v} (r2 ${m020.r2}); all ${mAll.coef['b (power per x1 point)'].v} (r2 ${mAll.r2})`);
console.log('Maps 0-20:\n  ' + line(m020)); console.log('All (tier term):\n  ' + line(mAll));
console.log('spread 0-20 ' + JSON.stringify(out.spread['0-20'])); console.log('spread 21-50 ' + JSON.stringify(out.spread['21-50']));
console.log('proposal ' + JSON.stringify(prop) + ' now ' + JSON.stringify(out.now));
