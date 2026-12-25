#!/usr/bin/env node
// 2026-12-18 (package EVAL2): the Fave set's road reading (decisions EVAL2-1..3), a second lens beside the Map reference (owner 12-18: it drives no retune). Reads a Fave measure (skirmish_pass measure --ref=fave --bite)
// and a Map reference measure on the same seed, writes docs/balance/eval2/eval2-<fave tag>.json + .md.
//   node tools/eval2/report.js --fave <tag> --map <tag> [--anchors 65,50,40,30]
// ANCHORS (EVAL2-2): fitted on Maps 0-20's main fights with no own target (not a challenge, no curveTarget, not Map 0's boss): the line
// fights' Fave win rate against their place x = (pos - 1) / (of - 1) by least squares (first = x 0, last = x 1), the mini-bosses' and the
// bosses' means; rounded. --anchors sets them instead. A fight's Fave target: its role's anchor (a line fight between first and last by x),
// the side map's step (ROAD_CURVE_SIDE_DR logits a map ahead, as the road curve), plus its own offset from the road curve (a challenge's -10,
// a curveTarget, Map 0's boss +5). Flat at every map. Band +/- 8. A reading, not a target (owner 12-18). Flag: trivial when the Map reference wins over 90% (a boss over 70%).
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), DIR = path.join(ROOT, 'docs', 'balance');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const TOL = 8, TRIVIAL = 90, TRIVIAL_BOSS = 70, BITE_MIN = 8, GAIN_MIN = 5;
const readRows = tag => { const f = path.join(DIR, `skirmish-pass-${tag}.jsonl`), by = {}; fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l); by[r.map + ':' + r.key] = r; }); return by; };
const at = r => Math.max(r.mapNo, r.unlock || 0), road = r => r.target != null && !r.endless && !['mtut', 'mm', 'muc'].includes(r.map) && r.curve !== false && at(r) <= 40;
const r1 = x => x == null || Number.isNaN(x) ? null : Math.round(x * 10) / 10, mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : null;
const sdOf = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((t, x) => t + (x - m) ** 2, 0) / (a.length - 1)); };
const lg = v => Math.log(v / (1 - v)), ilg = z => 1 / (1 + Math.exp(-z));

function main() {
  const FT = arg('--fave'), MT = arg('--map'); if (!FT || !MT) { console.log('usage: report.js --fave <tag> --map <tag> [--anchors f,l,m,b]'); process.exit(2); }
  const B = require('../lib_bramble.js'), G = B.G, fave = readRows(FT), mref = readRows(MT);
  // each fight's place on the line, its side step and its offset from the road curve, from the game's own curve
  const rows = Object.values(fave).filter(road).map(r => {
    const m = G.CONQUEST_MAPS.find(x => x.id === r.map), node = m.nodes.find(n => n.key === r.key), b = G.skirmishTargetBand(r.map, node), L = G.roadCurveLine(G.nodeMapNumber(node));
    const kind = b.role === 'boss' || b.role === 'miniboss' ? b.role : 'line', x = kind === 'line' ? (b.pos - 1) / Math.max(1, b.of - 1) : null, ahead = b.ahead || 0;
    const sh = v => ahead ? Math.max(0.05, ilg(lg(v) - G.ROAD_CURVE_SIDE_DR * ahead)) : v;
    const lineRef = sh(kind === 'boss' ? L.boss : kind === 'miniboss' ? L.miniboss : L.first - (L.first - L.last) * x);
    const mr = mref[r.map + ':' + r.key];
    return { r, kind, x, ahead, sh, offset: r.target / 100 - lineRef, mapWin: mr ? mr.win : null, mapIn: mr ? mr.lo <= mr.win && mr.win <= mr.hi : null, mapGap: mr ? mr.win - mr.target : null };
  });
  // the anchors
  const fit = rows.filter(o => at(o.r) <= 20 && !o.r.side && Math.abs(o.offset) < 0.005), ln = fit.filter(o => o.kind === 'line');
  const mx = mean(ln.map(o => o.x)), my = mean(ln.map(o => o.r.win)), slope = ln.reduce((t, o) => t + (o.x - mx) * (o.r.win - my), 0) / ln.reduce((t, o) => t + (o.x - mx) ** 2, 0);
  const measured = { first: r1(my - slope * mx), last: r1(my + slope * (1 - mx)), miniboss: r1(mean(fit.filter(o => o.kind === 'miniboss').map(o => o.r.win))), boss: r1(mean(fit.filter(o => o.kind === 'boss').map(o => o.r.win))),
    n: { line: ln.length, miniboss: fit.filter(o => o.kind === 'miniboss').length, boss: fit.filter(o => o.kind === 'boss').length } };
  const given = arg('--anchors') ? arg('--anchors').split(',').map(Number) : null;
  // no mini-boss short of its map's end on Maps 0-20's line: halfway between last and boss on the logit scale, as the road curve's 60 / 50 / 40
  const mini = measured.miniboss != null ? measured.miniboss : r1(ilg((lg(measured.last / 100) + lg(measured.boss / 100)) / 2) * 100);
  const A = given ? { first: given[0], last: given[1], miniboss: given[2], boss: given[3] } : { first: Math.round(measured.first), last: Math.round(measured.last), miniboss: Math.round(mini), boss: Math.round(measured.boss) };
  rows.forEach(o => { const base = (o.kind === 'boss' ? A.boss : o.kind === 'miniboss' ? A.miniboss : A.first - (A.first - A.last) * o.x) / 100;
    o.t = r1(Math.min(95, Math.max(5, (o.sh(base) + o.offset) * 100))); o.gap = r1(o.r.win - o.t); o.in = Math.abs(o.r.win - o.t) <= TOL + 1e-9;
    o.trivial = o.mapWin != null && o.mapWin > (o.kind === 'boss' ? TRIVIAL_BOSS : TRIVIAL); });
  // the counts
  const count = (os, inK, gapK) => ({ n: os.length, inBand: os.filter(o => o[inK]).length, within10: os.filter(o => o[gapK] != null && Math.abs(o[gapK]) <= 10).length, beyond20: os.filter(o => o[gapK] != null && Math.abs(o[gapK]) > 20).length });
  const parts = { 'Maps 0-20 main': o => at(o.r) <= 20 && !o.r.side, 'Maps 0-20 side': o => at(o.r) <= 20 && o.r.side, 'Maps 21-40 main': o => at(o.r) > 20 && !o.r.side, 'Maps 21-40 side': o => at(o.r) > 20 && o.r.side };
  const totals = {}; Object.entries(parts).forEach(([k, f]) => { const os = rows.filter(f); totals[k] = { fave: count(os, 'in', 'gap'), mapRef: count(os.filter(o => o.mapWin != null), 'mapIn', 'mapGap'), trivial: os.filter(o => o.trivial).length }; });
  // per main map
  const maps = {}; rows.filter(o => !o.r.side).forEach(o => { const k = o.r.mapNo; (maps[k] = maps[k] || { map: k, name: o.r.mapName, os: [] }).os.push(o); });
  const perMap = Object.values(maps).sort((a, b) => a.map - b.map).map(M => ({ map: M.map, name: M.name, fights: M.os.length, fave: r1(mean(M.os.map(o => o.r.win))), faveTarget: r1(mean(M.os.map(o => o.t))), faveGap: r1(mean(M.os.map(o => o.gap))),
    faveIn: M.os.filter(o => o.in).length, mapRef: r1(mean(M.os.filter(o => o.mapWin != null).map(o => o.mapWin))), mapGap: r1(mean(M.os.filter(o => o.mapGap != null).map(o => o.mapGap))), mapIn: M.os.filter(o => o.mapIn).length,
    trivial: M.os.filter(o => o.trivial).map(o => o.r.code) }));
  // the field bite (EVAL2-3), per fight: bite = off - as built over the decks under half counter cards; swap = prepared - as built; counterplay =
  // swap - (prepared off - off), the part of the swap the field gives (a file without prepared-off games: the swap alone)
  // 2026-12-18 (EVAL2 review): each group's counter copies a deck holds as built and prepared (mean of 20), from fave-decks.json: preparing
  // reaches half the deck only where the player holds the counter cards (poison on Maps 6-8: about 3)
  const F = require('./fave_decks.js'), set = F.load(), D = require('../opt/deckopt.js').loadGame(ROOT).D;
  const copies = (g, r) => { const M = set.maps[String(r.stage).split(' ')[1]], ok = id => D[id] && F.GROUPS[g].ok(D[id]), n = c => Object.keys(c).filter(ok).reduce((t, id) => t + c[id], 0);
    return M ? M.decks.map(d => { const p = d.prep[g]; return [n(d.counts), p && p.add ? n(F.prepared(d.counts, p)) : n(d.counts)]; }) : []; };
  const bite = {}; Object.values(fave).filter(r => r.bite && at(r) <= 40).forEach(r => Object.entries(r.bite).forEach(([g, ds]) => {
    const un = ds.filter(d => d[2] !== 'r'), pr = ds.filter(d => typeof d[2] === 'number');
    const e = bite[g] = bite[g] || { fights: [], bites: [], swaps: [], gains: [], held: 0, decks: 0, built: [], prep: [], maps: [] };
    e.fights.push(r.code); e.decks += ds.length; e.held += ds.filter(d => d[2] != null).length; e.maps.push(r.mapNo);
    copies(g, r).forEach(([b, p]) => { e.built.push(b); e.prep.push(p); });
    if (un.length) e.bites.push(mean(un.map(d => d[1] - d[0]))); if (pr.length) { e.swaps.push(mean(pr.map(d => d[2] - d[0]))); e.gains.push(mean(pr.map(d => d[3] == null ? d[2] - d[0] : d[2] - d[0] - (d[3] - d[1])))); } }));
  const biteRows = Object.entries(bite).map(([g, e]) => { const b = mean(e.bites), gn = mean(e.gains), se = a => a.length > 1 ? r1(sdOf(a) / Math.sqrt(a.length)) : null;
    return { group: g, fights: e.fights.length, bite: r1(b), biteSE: se(e.bites), swap: r1(mean(e.swaps)), gain: r1(gn), gainSE: se(e.gains), held: Math.round(e.held / e.decks * 100),
      copies: [r1(mean(e.built)), r1(mean(e.prep))], maps: [Math.min(...e.maps), Math.max(...e.maps)],
      flags: [b != null && b < BITE_MIN ? 'defanged even unprepared' : null, gn == null ? 'no counter card held' : gn < GAIN_MIN ? 'no counterplay' : null].filter(Boolean), examples: e.fights.slice(0, 6) }; })
    .sort((a, b) => (a.bite == null) - (b.bite == null) || a.bite - b.bite);
  const doc = { about: 'Package EVAL2: the Fave set (docs/balance/eval2/fave-decks.json) against every road fight of Maps 0-40 (tools/eval2/report.js header). Win rates in %.', fave: FT, mapRef: MT,
    seed: [...new Set(Object.values(fave).map(r => r.seed))].join('/'), games: [...new Set(Object.values(fave).map(r => r.games))].join('/'), anchorsMeasured: measured, anchors: A, tol: TOL, trivial: [TRIVIAL, TRIVIAL_BOSS], totals, perMap, bite: biteRows,
    fights: rows.map(o => ({ code: o.r.code, map: o.r.map, mapNo: o.r.mapNo, at: at(o.r), side: o.r.side, kind: o.kind, x: o.x == null ? null : r1(o.x * 100) / 100, fave: o.r.win, target: o.t, gap: o.gap, mapRef: o.mapWin, mapRefTarget: o.r.target, trivial: o.trivial, decks: (o.r.fave || []).map(d => d.win) })) };
  fs.mkdirSync(path.join(DIR, 'eval2'), { recursive: true });
  fs.writeFileSync(path.join(DIR, 'eval2', `eval2-${FT}.json`), JSON.stringify(doc) + '\n'); fs.writeFileSync(path.join(DIR, 'eval2', `eval2-${FT}.md`), md(doc));
  console.log(md(doc).split('\n').slice(0, 40).join('\n'));
}
function md(d) {
  const c = x => `${x.inBand} / ${x.within10} / ${x.beyond20} of ${x.n}`, s = x => x == null ? '-' : (x > 0 ? '+' : '') + x;
  const L = [`# EVAL2: the road against the Fave set (${d.fave}, Map reference ${d.mapRef})`, '',
    `Fave set: 8 player-like decks a map (docs/balance/eval2/fave-decks.json), ${d.games} games a fight (each deck an eighth), seeds K + 37g, K = ${d.seed}. Map reference on the same seeds.`, '',
    'A second reading beside the Map reference, which stays the headline and the tuning target (owner 12-18: "Nothing changes. It\'s just a different way for us to measure balance"). It shows where for-fun players stand on the road; it drives no retune.', '',
    `**Anchors (EVAL2-2)** measured on Maps 0-20's main fights: first ${d.anchorsMeasured.first}, last ${d.anchorsMeasured.last}, mini-boss ${d.anchorsMeasured.miniboss ?? 'none short of a map end'}, boss ${d.anchorsMeasured.boss} (${d.anchorsMeasured.n.line} line fights, ${d.anchorsMeasured.n.miniboss} mini-bosses, ${d.anchorsMeasured.n.boss} bosses). Used: **${d.anchors.first} / ${d.anchors.last} / ${d.anchors.miniboss} / ${d.anchors.boss}**, flat at every map, band +/- ${d.tol}.`, '',
    '| Part | Fave: in band / within 10 / beyond 20 | Map reference (the headline) | trivial (Map ref > 90, boss > 70) |', '|---|---|---|---|',
    ...Object.entries(d.totals).map(([k, t]) => `| ${k} | ${c(t.fave)} | ${c(t.mapRef)} | ${t.trivial} |`), '',
    '## Per main map', '', '| Map | fights | Fave mean | Fave line | gap | in band | Map ref mean | Map ref gap | in band (Map ref) | trivial |', '|---|---|---|---|---|---|---|---|---|---|',
    ...d.perMap.map(m => `| ${m.map} ${m.name} | ${m.fights} | ${m.fave} | ${m.faveTarget} | ${s(m.faveGap)} | ${m.faveIn} | ${m.mapRef} | ${s(m.mapGap)} | ${m.mapIn} | ${m.trivial.join(' ') || '-'} |`), '',
    '## Field bite (EVAL2-3)', '', `Bite: the field taken out minus as built, over the decks under half counter cards. Swap: the prepared deck (counter cards to half the deck from what the player holds, its weakest copies out) minus as built. Counterplay: the swap's gain with the field minus its gain with the field taken out (what preparing gains because of the field). Flags: bite under ${BITE_MIN} = defanged even unprepared; counterplay under ${GAIN_MIN} = no counterplay.`, '',
    '| Group | fights | bite (SE) | swap | counterplay (SE) | counter copies: as built -> prepared (mean of 20) | decks holding a counter | flags | e.g. |', '|---|---|---|---|---|---|---|---|---|',
    ...d.bite.map(b => `| ${b.group} | ${b.fights} | ${s(b.bite)} (${b.biteSE == null ? '-' : b.biteSE}) | ${s(b.swap)} | ${s(b.gain)} (${b.gainSE == null ? '-' : b.gainSE}) | ${b.copies[0]} -> ${b.copies[1]} | ${b.held}% | ${b.flags.join(', ') || '-'} | ${b.examples.join(' ')} |`), '',
    ...d.bite.filter(b => b.held && b.copies[1] < 6).map(b => `- ${b.group} (fights on ${b.maps[0] === b.maps[1] ? 'Map ' + b.maps[0] : 'Maps ' + b.maps.join('-')}): prepared decks hold only about ${Math.round(b.copies[1])} counter ${Math.round(b.copies[1]) === 1 ? 'copy' : 'copies'}, not 10: the players hold few such cards by then (swap ${s(b.swap)}, counterplay ${s(b.gain)}).`)];
  return L.join('\n') + '\n';
}
if (require.main === module) main();
