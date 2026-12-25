#!/usr/bin/env node
// 2026-12-04 (package CARDPOW3, measure only): the in-play cards of Maps 0-50 read two ways after the 12-03 reshape (SHAPE1, BUFF1, BUFF1b,
// FIXC2b): play = the card power test (docs/balance/bal25/card-power.json, tools/card_balance.js --v3, re-rated this package) and budget =
// the card editor's fill B / N at Level 1 (docs/balance/cardpow1/cardpow1-2026-11-16.json, tools/cardpow1/cardpow1_2026_11_16.js, re-read
// this package). No card changes. Writes docs/balance/cardpow3/cardpow3-2026-12-04.json and docs/balance/cardpow3-2026-12-04.md (tables).
//   node tools/cardpow3/report_2026_12_04.js [--old <card-power.json before the re-rate>]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), J = f => JSON.parse(fs.readFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), 'utf8'));
const args = process.argv.slice(2), oi = args.indexOf('--old'), OLD = oi >= 0 ? J(args[oi + 1]) : null;
const CP = J('docs/balance/bal25/card-power.json'), BUD = J('docs/balance/cardpow1/cardpow1-2026-11-16.json');
const CARDS = {}; J('canonical/cards.json').forEach(c => { CARDS[c.id] = c; });
const SC = require('../skill_costs.js').make(J('canonical/skill-costs.json'));
const FAR = 20, OFF = 10; // play "far off" its budget: |for its budget| >= FAR (the fit's rmse is ~17); the reverse: out of the budget band but OFF+ the other way
const cp = {}; CP.rows.forEach(r => { cp[r.id] = r; });
const old = {}; if (OLD) OLD.rows.forEach(r => { old[r.id] = r; });
// in play: cardpow1's reading (obtainable, not a token, field, egg, spell or equipment), first map 0-50, rated on 20+ played games
const inPlay = b => b.obtainable && b.kind !== 'field' && !['egg', 'spell', 'equipment'].includes(b.verdict) && b.map <= 50;
const rated = r => r && Number.isFinite(r.winRate) && !r.lowSample && r.forBudget != null;
// a card's skills as the budget prices them (label, price): skill keys, shorthands, triggers ("on → do"); 0-price keys such as Flying count too
const skillsOf = c => (SC.cardS((c && c.effects) || {}, c).parts || []).map(p => ({ k: p[0] === 'trigger' ? 'trigger ' + p[1] : p[1], s: Math.round((p[2] || 0) * 100) / 100 }));
const rows = BUD.cards.filter(inPlay).map(b => { const r = cp[b.id]; if (!rated(r)) return null; const o = old[b.id];
  return { id: b.id, name: b.name, map: b.map, rarity: b.rarity, A: b.attack, H: b.health, W: b.wait, L: b.lumber, skillsText: b.skills, skills: skillsOf(CARDS[b.id]),
    owner: b.owner, fill: b.fillL1, budget: b.verdict, N: r.N, S: b.S1, basic: r.winRate, adv: r.advRate, band: r.band, bandVerdict: r.verdict, power: r.power, expected: r.expected, fb: r.forBudget,
    bandGap: r.winRate > r.band[1] ? Math.round((r.winRate - r.band[1]) * 10) / 10 : r.winRate < r.band[0] ? Math.round((r.winRate - r.band[0]) * 10) / 10 : 0,
    oldPower: o && o.power != null ? o.power : null, oldFb: o && o.forBudget != null ? o.forBudget : null }; }).filter(Boolean);
const unrated = BUD.cards.filter(inPlay).filter(b => !rated(cp[b.id])).map(b => ({ id: b.id, name: b.name, why: (cp[b.id] && (cp[b.id].unplayedWhy || (cp[b.id].lowSample ? 'under 20 played games' : ''))) || 'no row' }));
const med = a => { a = a.filter(Number.isFinite).sort((x, y) => x - y); return a.length ? (a.length % 2 ? a[a.length >> 1] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : null; };
const r1 = v => v == null ? null : Math.round(v * 10) / 10, sg = v => v == null ? 'n/a' : (v > 0 ? '+' : '') + r1(v);
// "for its budget" by map tier: the tool's fit is over the Maps 0-20 cards (their field and advanced pool are Maps 0-20 cards) and reads the
// Maps 21-50 cards about +22 on the whole (basic rates near 100%), which would put most of them on the "plays above" lists for their map alone.
// Maps 0-20 keep the tool's number (the editor's); Maps 21-50 keep the tool's line (slope on N) re-centred on their own median. (A line fitted
// on the Maps 21-50 cards alone slopes down, -0.78 a point of N, r2 0.08: against a Maps 0-20 field the cheap fast cards win most.)
const tierOf = r => r.map <= 20 ? '0-20' : '21-50';
const SHIFT21 = med(rows.filter(r => tierOf(r) === '21-50').map(r => r.fb));
rows.forEach(r => { r.tier = tierOf(r); r.fbTool = r.fb; if (r.tier === '21-50') r.fb = r1(r.fb - SHIFT21); });
// the rarity band as tools/balance/contribution.js groups it (starter, common, uncommon, rare, very rare and up): power minus the band's median
const BB = require(path.join(ROOT, 'bramblewood-budget.js'));
const bandOf = r => { const k = BB.rarityParts(r).rank; return ['starter', 'common', 'uncommon', 'rare'].includes(k) ? k : 'veryrare+'; };
const RB = {}; rows.forEach(r => { const k = tierOf(r) + ' ' + bandOf(r.rarity); (RB[k] = RB[k] || []).push(r.power); }); // within the map tier
const RBM = Object.fromEntries(Object.entries(RB).map(([k, v]) => [k, med(v)]));
rows.forEach(r => { r.rarityBand = bandOf(r.rarity); r.vsRarity = r1(r.power - RBM[tierOf(r) + ' ' + r.rarityBand]); });
// strongest / weakest against their rarity band: "for its budget" (power minus what N, which carries rarity, map, Wait and Lumber, predicts)
const byFb = rows.slice().sort((a, b) => b.fb - a.fb || b.power - a.power);
const strongest = byFb.slice(0, 20), weakest = byFb.slice(-20).reverse();
// disagreements: in band by budget (85-100% at L1, caps kept) but far off by play; or out of band by budget and the other way by play
const inBand = r => r.budget === 'in band', under = r => r.budget === 'under', over = r => r.budget.startsWith('over');
const D = {
  bandStrong: rows.filter(r => inBand(r) && r.fb >= FAR).sort((a, b) => b.fb - a.fb),
  bandWeak: rows.filter(r => inBand(r) && r.fb <= -FAR).sort((a, b) => a.fb - b.fb),
  underStrong: rows.filter(r => under(r) && r.fb >= OFF).sort((a, b) => b.fb - a.fb),
  overWeak: rows.filter(r => over(r) && r.fb <= -OFF).sort((a, b) => a.fb - b.fb) };
// heavy cards (Wait 3+ or Lumber 2+) play far under their N whatever their skills (the Wait / Lumber terms of N, or a test that cannot pay
// them), so the skill tally reads the light cards only; the heavy ones are counted apart
const heavy = r => r.W >= 3 || r.L >= 2;
const cheap = D.bandStrong.concat(D.underStrong).filter(r => !heavy(r)), dear = D.bandWeak.concat(D.overWeak).filter(r => !heavy(r)); // plays above / below what the budget reads
// skills: how often each shows up among the disagreements, against how common it is in play, and the mean "for its budget" of its in-band cards
const sk = {}; const add = (r, f) => { new Set(r.skills.map(x => x.k)).forEach(k => { const e = sk[k] = sk[k] || { skill: k, inPlay: 0, inBandN: 0, inBandFb: [], cheap: 0, dear: 0, prices: [] }; f(e, r); }); };
const light = rows.filter(r => !heavy(r));
light.forEach(r => add(r, (e, x) => { e.inPlay++; const p = x.skills.find(y => y.k === e.skill); if (p) e.prices.push(p.s); if (inBand(x)) { e.inBandN++; e.inBandFb.push(x.fb); } }));
cheap.forEach(r => add(r, e => { e.cheap++; })); dear.forEach(r => add(r, e => { e.dear++; }));
const base = { cheap: cheap.length / light.length, dear: dear.length / light.length };
const skills = Object.values(sk).map(e => ({ skill: e.skill, inPlay: e.inPlay, price: r1(med(e.prices)), cheap: e.cheap, dear: e.dear,
  cheapLift: e.inPlay ? r1(e.cheap / e.inPlay / base.cheap) : null, dearLift: e.inPlay ? r1(e.dear / e.inPlay / base.dear) : null,
  inBandN: e.inBandN, inBandFb: r1(med(e.inBandFb)), lean: e.cheap - e.dear })).sort((a, b) => (b.cheap + b.dear) - (a.cheap + a.dear) || a.skill.localeCompare(b.skill));
// the lean of a skill: under-priced when its cards keep beating their budget (cheap >> dear, in-band median fb up), over-priced the other way
const MINN = 4;
// (a skill with no light card in band, Swift, reads on its "under 85% but strong" cards alone)
const underPriced = skills.filter(s => s.inPlay >= MINN && s.cheap >= 3 && s.cheap > 2 * s.dear && s.cheapLift >= 1.2 && (s.inBandFb == null || s.inBandFb >= 5)).sort((a, b) => b.cheap - a.cheap || b.inBandFb - a.inBandFb);
const overPriced = skills.filter(s => s.inPlay >= MINN && s.dear >= 3 && s.dear > 2 * s.cheap && s.dearLift >= 1.2 && (s.inBandFb == null || s.inBandFb <= -5)).sort((a, b) => b.dear - a.dear || a.inBandFb - b.inBandFb);
const spread = Object.fromEntries(['0-20', '21-50'].map(t => { const rs = rows.filter(r => r.tier === t), by = f => { const o = {}; rs.forEach(r => { const k = f(r); (o[k] = o[k] || []).push(r.fb); }); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { n: v.length, medianFb: r1(med(v)) }])); };
  return [t, { wait: by(r => Math.min(r.W, 4) + (r.W >= 4 ? '+' : '')), lumber: by(r => Math.min(r.L, 3) + (r.L >= 3 ? '+' : '')), skills: by(r => Math.min(r.skills.length, 4) + (r.skills.length >= 4 ? '+' : '')), heavy: by(r => heavy(r) ? 'heavy' : 'light') }]; }));
const heavyShare = { bandWeak: D.bandWeak.filter(heavy).length, bandStrong: D.bandStrong.filter(heavy).length, underStrong: D.underStrong.filter(heavy).length, all: rows.filter(heavy).length };
const vanilla = { cheap: cheap.filter(r => !r.skills.length).map(r => r.name), dear: dear.filter(r => !r.skills.length).map(r => r.name) };
// how far the ratings moved since the last re-rate (same cards)
const moved = rows.filter(r => r.oldPower != null).map(r => ({ id: r.id, name: r.name, d: r1(r.power - r.oldPower) }));
const S = { inPlay: BUD.cards.filter(inPlay).length, rated: rows.length, maps0to20: rows.filter(r => r.map <= 20).length, maps21to50: rows.filter(r => r.map > 20).length,
  unrated, budget: { inBand: rows.filter(inBand).length, under: rows.filter(under).length, over: rows.filter(over).length },
  rarityBand: { strong: rows.filter(r => r.bandVerdict === 'strong').length, ok: rows.filter(r => r.bandVerdict === 'ok').length, weak: rows.filter(r => r.bandVerdict === 'weak').length },
  medianPower: { m0to20: med(rows.filter(r => r.map <= 20).map(r => r.power)), m21to50: med(rows.filter(r => r.map > 20).map(r => r.power)) },
  medianFb: { m0to20: med(rows.filter(r => r.map <= 20).map(r => r.fb)), m21to50: med(rows.filter(r => r.map > 20).map(r => r.fb)) },
  rarityBandMedianPower: RBM, spread, heavyShare,
  shift21: SHIFT21, toolFit: CP.fit && { a: CP.fit.a, b: CP.fit.b, n: CP.fit.n, r2: CP.fit.r2, rmse: CP.fit.rmse },
  medianToolFb21: med(rows.filter(r => r.tier === '21-50').map(r => r.fbTool)),
  movedByTier: OLD ? Object.fromEntries(['0-20', '21-50'].map(t => { const m = moved.filter(x => tierOf(rows.find(r => r.id === x.id)) === t); return [t, { compared: m.length, medianAbs: med(m.map(x => Math.abs(x.d))), median: med(m.map(x => x.d)), by10: m.filter(x => Math.abs(x.d) >= 10).length, by20: m.filter(x => Math.abs(x.d) >= 20).length }]; })) : null,
  moved: OLD ? { compared: moved.length, medianAbs: med(moved.map(m => Math.abs(m.d))), by10: moved.filter(m => Math.abs(m.d) >= 10).length, by20: moved.filter(m => Math.abs(m.d) >= 20).length,
    up: moved.slice().sort((a, b) => b.d - a.d).slice(0, 8), down: moved.slice().sort((a, b) => a.d - b.d).slice(0, 8) } : null,
  disagreements: { bandStrong: D.bandStrong.length, bandWeak: D.bandWeak.length, underStrong: D.underStrong.length, overWeak: D.overWeak.length }, vanilla };
const out = { about: 'CARDPOW3 (2026-12-04): in-play cards of Maps 0-50, card power (tools/card_balance.js --v3, re-rated) against budget fill at Level 1 (tools/cardpow1). tools/cardpow3/report_2026_12_04.js',
  power: { file: 'docs/balance/bal25/card-power.json', generated: CP.generated, games: CP.games, fit: CP.fit, pool: (CP.advanced || {}).pool ? CP.advanced.pool.length : null },
  budget: { file: 'docs/balance/cardpow1/cardpow1-2026-11-16.json', band: BUD.band, commit: BUD.commit }, thresholds: { far: FAR, off: OFF, minSkillCards: MINN }, summary: S,
  strongest: strongest.map(r => r.id), weakest: weakest.map(r => r.id), disagreements: Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v.map(r => r.id)])),
  underPriced: underPriced.map(s => s.skill), overPriced: overPriced.map(s => s.skill), skills, rows };
fs.mkdirSync(path.join(ROOT, 'docs', 'balance', 'cardpow3'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs', 'balance', 'cardpow3', 'cardpow3-2026-12-04.json'), JSON.stringify(out, null, 1) + '\n');
// ---- tables for the record (docs/balance/cardpow3-2026-12-04.md); the prose around them is written by hand
const nm = r => `${r.name}${r.owner ? ' **owner-set**' : ''}`, st = r => `${r.A}/${r.H} W${r.W}${r.L ? ' L' + r.L : ''}`;
const sks = r => r.skills.length ? r.skills.map(x => x.k + (x.s ? ' ' + x.s : '')).join(', ') : 'none';
const T = list => ['| Card | Map | Rarity | Stats | Skills (price) | Basic % (band) | Adv % | Power | vs rarity | For budget | Fill L1 |', '|---|---|---|---|---|---|---|---|---|---|---|']
  .concat(list.map(r => `| ${nm(r)} | ${r.map} | ${r.rarity} | ${st(r)} | ${sks(r)} | ${r.basic} (${r1(r.band[0])}-${r1(r.band[1])}, ${r.bandVerdict}) | ${r.adv == null ? 'n/a' : r.adv} | ${r.power} | ${sg(r.vsRarity)} | ${sg(r.fb)} | ${r.fill}% |`));
const CUT = 25, TT = list => T(list.slice(0, CUT)).concat(list.length > CUT ? ['', `Also (${list.length - CUT}; for its budget, map): ` + list.slice(CUT).map(r => `${nm(r)} (${sg(r.fb)}, ${r.map})`).join(', ') + '.'] : []);
const sT = list => ['| Skill | In play | Median price | Beats budget | Under budget | In-band cards (median for budget) |', '|---|---|---|---|---|---|']
  .concat(list.map(s => `| ${s.skill} | ${s.inPlay} | ${s.price} | ${s.cheap} (x${s.cheapLift}) | ${s.dear} (x${s.dearLift}) | ${s.inBandN} (${sg(s.inBandFb)}) |`));
const md = [];
md.push('<!-- tables generated by tools/cardpow3/report_2026_12_04.js -->', '', '## The 20 strongest in-play cards against their rarity band', '', ...T(strongest), '',
  '## The 20 weakest in-play cards against their rarity band', '', ...T(weakest), '',
  `## Budget fit vs play: in band by budget (85-100%), far off by play (for its budget ${FAR}+ off)`, '', `### Plays above its budget (${D.bandStrong.length})`, '', ...TT(D.bandStrong), '',
  `### Plays below its budget (${D.bandWeak.length})`, '', ...TT(D.bandWeak), '',
  `## The reverse: out of band by budget, the other way by play (${OFF}+)`, '', `### Under 85% by budget but strong for its budget (${D.underStrong.length})`, '', ...TT(D.underStrong), '',
  `### Over budget but weak for its budget (${D.overWeak.length})`, '', ...TT(D.overWeak), '',
  '## Skills among the disagreements', '', `Light cards only (Wait 0-2 and Lumber 0-1: ${light.length} of ${rows.length}; the heavy ones play under their N whatever their skills). Beats budget: the card is on one of the two "plays above" lists (${cheap.length} light cards); under budget: on one of the two "plays below" lists (${dear.length}). x = that share against the skill's share of the light cards. Last column: the skill's light in-band cards and their median "for its budget".`, '',
  '### Most likely under-priced', '', ...sT(underPriced), '', '### Most likely over-priced', '', ...sT(overPriced), '',
  '### Every skill on 3+ disagreements', '', ...sT(skills.filter(s => s.cheap + s.dear >= 3)), '');
fs.writeFileSync('/tmp/cardpow3/tables.md', md.join('\n') + '\n');
console.log(JSON.stringify({ spread, heavyShare, light: light.length, cheap: cheap.length, dear: dear.length }));
console.log(JSON.stringify({ shift21: S.shift21, toolFit: S.toolFit, medianToolFb21: S.medianToolFb21, movedByTier: S.movedByTier, rbm: RBM }));
console.log(JSON.stringify({ rated: S.rated, of: S.inPlay, budget: S.budget, rarityBand: S.rarityBand, medianPower: S.medianPower, medianFb: S.medianFb, moved: S.moved && { compared: S.moved.compared, medianAbs: S.moved.medianAbs, by10: S.moved.by10, by20: S.moved.by20 }, disagreements: S.disagreements,
  underPriced: underPriced.map(s => s.skill + ' ' + s.cheap + '/' + s.dear + ' ' + s.inBandFb), overPriced: overPriced.map(s => s.skill + ' ' + s.dear + '/' + s.cheap + ' ' + s.inBandFb), unrated: unrated.length }));
