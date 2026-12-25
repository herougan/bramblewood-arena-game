#!/usr/bin/env node
// 2026-12-18 (package FIELDKINDS2-M): a field-kinds placement's before / after on the road, Maps 0-40 main fights, both lenses: the Map reference
// (the headline; in band = lo <= win <= hi) and the Fave set (EVAL2's line, tools/eval2/report.js --anchors 54,22,15,10: its JSON gives each
// fight's Fave target; band +/- 8). Each side is the mean of its seeds' measures (e.g. A 7300 and B 9100, 400 games each); the per-seed moves show
// whether a move holds on both seeds. Writes <out>.json and <out>.md.
//   node tools/fieldkinds2m/compare.js --before=<mapTagA>,<mapTagB> --after=<..>,<..> --before-fave=<..>,<..> --after-fave=<..>,<..>
//        --fave-line=<eval2 json> --placement=<file> --out=docs/balance/fieldkinds2m/<name>
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), DIR = path.join(ROOT, 'docs', 'balance');
const arg = k => { const a = process.argv.find(x => x.startsWith(k + '=')); return a ? a.slice(k.length + 1) : null; };
const tags = k => (arg(k) || '').split(',').filter(Boolean);
const read = tag => { const by = {}; fs.readFileSync(path.join(DIR, `skirmish-pass-${tag}.jsonl`), 'utf8').split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l); by[r.map + ':' + r.key] = r; }); return by; };
const at = r => Math.max(r.mapNo, r.unlock || 0), road = r => r.target != null && !r.endless && !['mtut', 'mm', 'muc'].includes(r.map) && r.curve !== false && at(r) <= 40 && !r.side;
const r1 = x => x == null ? null : Math.round(x * 10) / 10, mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : null, s = x => x == null ? '-' : (x > 0 ? '+' : '') + r1(x);
const TOL = 8;
const BM = tags('--before').map(read), AM = tags('--after').map(read), BF = tags('--before-fave').map(read), AF = tags('--after-fave').map(read);
const line = arg('--fave-line') ? Object.fromEntries(JSON.parse(fs.readFileSync(arg('--fave-line'), 'utf8')).fights.map(f => [f.map + ':' + f.code, f.target])) : {};
const placed = arg('--placement') ? Object.fromEntries(JSON.parse(fs.readFileSync(arg('--placement'), 'utf8')).maps.map(m => [m.map, m])) : {};
const winOf = (sets, k) => { const w = sets.map(b => b[k] && b[k].win).filter(x => x != null); return w.length === sets.length ? mean(w) : null; };
const fights = Object.entries(BM[0]).filter(([, r]) => road(r)).map(([k, r]) => {
  const o = { k, code: r.code, map: r.map, mapNo: at(r), name: r.mapName, target: r.target, lo: r.lo, hi: r.hi,
    before: winOf(BM, k), after: AM.length ? winOf(AM, k) : null, perSeed: AM.length ? BM.map((b, i) => r1(AM[i][k].win - b[k].win)) : [],
    faveT: line[r.map + ':' + r.code] ?? null, faveBefore: BF.length ? winOf(BF, k) : null, faveAfter: AF.length ? winOf(AF, k) : null };
  const inb = w => w != null && o.lo <= w && w <= o.hi, finb = w => w != null && o.faveT != null && Math.abs(w - o.faveT) <= TOL;
  Object.assign(o, { inBefore: inb(o.before), inAfter: inb(o.after), fInBefore: finb(o.faveBefore), fInAfter: finb(o.faveAfter),
    pushedOut: inb(o.before) && o.after != null && !inb(o.after) });
  return o; });
const count = (os, w, inK, t) => ({ n: os.length, inBand: os.filter(o => o[inK]).length, within10: os.filter(o => o[w] != null && Math.abs(o[w] - o[t]) <= 10).length, beyond20: os.filter(o => o[w] != null && Math.abs(o[w] - o[t]) > 20).length });
const parts = { 'Maps 0-20': o => o.mapNo <= 20, 'Maps 21-40': o => o.mapNo > 20 };
const totals = Object.fromEntries(Object.entries(parts).map(([p, f]) => { const os = fights.filter(f);
  return [p, { mapBefore: count(os, 'before', 'inBefore', 'target'), mapAfter: count(os, 'after', 'inAfter', 'target'), faveBefore: count(os, 'faveBefore', 'fInBefore', 'faveT'), faveAfter: count(os, 'faveAfter', 'fInAfter', 'faveT') }]; }));
// per seed: the same counts on each seed's own win rates (Map reference)
const perSeedTotals = Object.fromEntries(Object.entries(parts).map(([p, f]) => [p, BM.map((b, i) => { const os = fights.filter(f).map(o => ({ t: o.target, lo: o.lo, hi: o.hi, b: b[o.k].win, a: AM.length ? AM[i][o.k].win : null }));
  const c3 = w => ({ inBand: os.filter(o => o[w] != null && o.lo <= o[w] && o[w] <= o.hi).length, within10: os.filter(o => o[w] != null && Math.abs(o[w] - o.t) <= 10).length, beyond20: os.filter(o => o[w] != null && Math.abs(o[w] - o.t) > 20).length });
  return { before: c3('b'), after: c3('a') }; })]));
const byMap = {}; fights.forEach(o => (byMap[o.mapNo] = byMap[o.mapNo] || []).push(o));
const perMap = Object.keys(byMap).map(Number).sort((a, b) => a - b).map(n => { const os = byMap[n], g = (w, t) => r1(mean(os.filter(o => o[w] != null).map(o => o[w] - o[t])));
  const P = placed[n], used = P ? (P.palette || [...new Set([].concat(P.fieldKinds || [], ...Object.values(P.byFight || {})))]) : [];
  return { map: n, name: os[0].name, fights: os.length, fieldKinds: used, byFight: !!(P && P.byFight && Object.keys(P.byFight).length), reason: placed[n] ? placed[n].reason : '',
    gapBefore: g('before', 'target'), gapAfter: g('after', 'target'), inBefore: os.filter(o => o.inBefore).length, inAfter: os.filter(o => o.inAfter).length,
    perSeed: os[0].perSeed.map((_, i) => r1(mean(os.map(o => o.perSeed[i])))), faveGapBefore: g('faveBefore', 'faveT'), faveGapAfter: g('faveAfter', 'faveT'),
    pushedOut: os.filter(o => o.pushedOut).map(o => `${o.code} ${r1(o.before)}->${r1(o.after)} (${r1(o.lo)}-${r1(o.hi)})`) }; });
const doc = { about: 'tools/fieldkinds2m/compare.js: Maps 0-40 main road fights, mean of the seeds; Map reference in band = lo..hi; Fave band = its EVAL2 line +/- 8. Win rates in %.',
  before: tags('--before'), after: tags('--after'), beforeFave: tags('--before-fave'), afterFave: tags('--after-fave'), totals, perSeedTotals, perMap,
  fights: fights.map(o => ({ code: o.code, map: o.mapNo, target: r1(o.target), band: [r1(o.lo), r1(o.hi)], before: r1(o.before), after: r1(o.after), perSeed: o.perSeed, faveLine: o.faveT, faveBefore: r1(o.faveBefore), faveAfter: r1(o.faveAfter), pushedOut: o.pushedOut })) };
const c = x => `${x.inBand} / ${x.within10} / ${x.beyond20}`;
const md = [`# FIELDKINDS2-M: ${doc.after.join(' + ') || doc.before.join(' + ')}`, '', `Map reference: before ${doc.before.join(', ')}, after ${doc.after.join(', ') || '-'}; Fave: before ${doc.beforeFave.join(', ') || '-'}, after ${doc.afterFave.join(', ') || '-'}. Mean of the seeds, Maps 0-40 main fights.`, '',
  '| Part: in band / within 10 / beyond 20 | Map ref before | Map ref after | Fave before | Fave after |', '|---|---|---|---|---|',
  ...Object.entries(totals).map(([p, t]) => `| ${p} (${t.mapBefore.n}) | ${c(t.mapBefore)} | ${c(t.mapAfter)} | ${c(t.faveBefore)} | ${c(t.faveAfter)} |`), '',
  'Map reference per seed (' + doc.before.join(' / ') + '): ' + Object.entries(perSeedTotals).map(([p, ss]) => `${p} ` + ss.map(x => `${c(x.before)} -> ${c(x.after)}`).join(' ; ')).join('; '), '',
  '| Map | field kinds | Map ref gap before -> after | in band | move per seed | Fave gap before -> after | pushed out of band |', '|---|---|---|---|---|---|---|',
  ...perMap.map(m => `| ${m.map} ${m.name} | ${m.fieldKinds.map(x => typeof x === 'string' ? x : x.id).join(', ') || '-'}${m.byFight ? ' (by fight)' : ''} | ${s(m.gapBefore)} -> ${s(m.gapAfter)} | ${m.inBefore} -> ${m.inAfter} of ${m.fights} | ${m.perSeed.map(s).join(' / ')} | ${s(m.faveGapBefore)} -> ${s(m.faveGapAfter)} | ${m.pushedOut.join(', ') || '-'} |`)].join('\n');
const out = arg('--out'); if (out) { fs.writeFileSync(out + '.json', JSON.stringify(doc) + '\n'); fs.writeFileSync(out + '.md', md + '\n'); }
console.log(md);
