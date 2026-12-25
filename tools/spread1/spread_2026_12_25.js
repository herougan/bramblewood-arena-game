#!/usr/bin/env node
// Package SPREAD1 (2026-12-25, owner 12-25 03:12: "Spread ALL mechanics and activities well for me."): where every skill family, field, RPG place,
// puzzle and Expedition activity first appears and how often after it, Maps 0-49 and Expedition rounds 1-20, and the clumps and gaps.
// Read only; every number comes from the data and the game's own tables:
//   skills   tools/hub (mapcards_data / mapcards_skills: a family on a road list's card at any level; a side map counts at the number it opens on),
//            tools/skdist2_premieres.py, the light flags of tools/skspread1_2026_12_06.js, the game's plan MAP_FOCUS_SKILLS (arena_app.js);
//   fields   canonical/map-fields.json (each fight's named fields);
//   places   FEATURE_SPOTS, MAP_CURIOSITIES, MAP_FREE_PACKS evaluated from arena_app.js (tools/lib_bramble.js grab), CONQUEST_MAPS node kinds / chests
//            and side maps, bramblewood-coop.js DUNGEONS; puzzles: the placement table of docs/design/puzzle1-2026-12-16.md section 3 by map name;
//   Expedition  bramblewood-rogue.js activityFor / dayOf over --days, run lengths from a constant match-win model checked against the saved league
//            (docs/balance/rogue/explead1-league-2026-12-24.txt); the activity-weight proposals are modelled here (bramblewood-rogue.js is not changed).
//   node tools/spread1/spread_2026_12_25.js [--days 0-1999] [--p 0.52] [--move stomp:24,testlab:27] [--write]   (--write: docs/design/spread1-2026-12-25.json and the md's generated block)
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; }, WRITE = process.argv.includes('--write');
const MAXMAP = 49, J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, SK = require(path.join(ROOT, 'tools/skspread1_2026_12_06.js'));
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));

// ---- maps: the main road 0-49 by number, side maps at the number they open on
const isMain = m => !m.sub && !m.reserved && !m.endless && !m.tower && G.mapNumberOf(m.id) != null;
const MAIN = []; G.CONQUEST_MAPS.filter(isMain).forEach(m => { MAIN[G.mapNumberOf(m.id)] = m; });
const unlockNo = id => { try { return G.mapUnlockNumberOf(id); } catch (e) { return G.mapNumberOf(id); } };
const SIDES = G.CONQUEST_MAPS.filter(m => m.sub && !m.reserved && !['mtut', 'mtut12'].includes(m.id)).map(m => ({ id: m.id, name: m.name, n: unlockNo(m.id), endless: !!m.endless, parent: m.parent }));
const nums = []; for (let n = 0; n <= MAXMAP; n++) if (MAIN[n]) nums.push(n);

// ---- skills (the hub's road lists; one python run)
const py = `import json,sys;sys.path.insert(0,'tools');sys.path.insert(0,'tools/hub')
import mapcards_data as MD, skdist2_premieres as P
c=json.load(open('canonical/cards.json',encoding='utf-8'));d=MD.mapcards('.',c);S=d['skills']
print(json.dumps({'cols':S['cols'],'sk':[{f:v[0] for f,v in m['sk'].items()} for m in S['maps']],'names':[{f:v[1][:3] for f,v in m['sk'].items()} for m in S['maps']],'prem':P.premieres()}))`;
const H = JSON.parse(execFileSync('python3', ['-I', '-c', py], { cwd: ROOT, maxBuffer: 1 << 28 }).toString());
const LIGHT = new Set(['flying', 'tide', 'diurnal', 'nocturnal', 'crepuscular', 'dry', 'heat', 'frostbite', 'mountainClimber', 'keenSense', 'darksight', 'purblind', 'slow', 'recoil', 'fragile', 'feeble', 'heavyMetal', 'hatchling']); // tools/skspread1_2026_12_06.js LIGHT (not exported)
const onMain = {}; H.cols.forEach(([key, no, sub], i) => { if (sub || no > MAXMAP) return; Object.entries(H.sk[i]).forEach(([f, k]) => { if (k > 0) ((onMain[f] = onMain[f] || {})[no] = (onMain[f][no] || 0) + k); }); });
const skills = Object.entries(H.prem.families).filter(([, n]) => n != null && n <= MAXMAP).map(([f, first]) => {
  const at = onMain[f] || {}, seen = nums.filter(n => n >= first && at[n]), after = seen.filter(n => n > first);
  // hole: the longest run of main maps without it between two maps that carry it (first counts even when it is a side map's); last: the last main map
  let hole = 0; [first].concat(seen).forEach((n, i, a) => { if (i) hole = Math.max(hole, nums.filter(m => m > a[i - 1] && m < n).length); });
  const ci = H.cols.findIndex(([, no], i) => no === first && H.sk[i][f] > 0);
  return { f, first, light: LIGHT.has(f), after: after.length, last: seen.length ? seen[seen.length - 1] : first, hole, cards: Object.values(at).reduce((t, k) => t + k, 0),
    where: ci >= 0 ? H.cols[ci][0] + (H.cols[ci][2] ? ' (side)' : '') : '', by: ci >= 0 ? (H.names[ci][f] || []) : [] };
}).sort((a, b) => a.first - b.first || a.f.localeCompare(b.f));
const focus = Function('return ' + B.src.match(/^const MAP_FOCUS_SKILLS = (\{[^\n]*\});/m)[1])();
const planAt = {}; Object.keys(focus).map(Number).sort((a, b) => a - b).forEach(n => focus[n].forEach(k => { if (planAt[k] == null) planAt[k] = n; }));
const cardFirst = k => H.prem.families[k] != null ? H.prem.families[k] : H.prem.kinds[k];
// a plan key the hub's families and kinds do not name (the bolt elements: one action with a damage type) is left to tests/skprem*, not judged here
const planCheck = Object.entries(planAt).filter(([, n]) => n <= MAXMAP).map(([k, n]) => { const sk = skills.find(x => x.f === k) || {};
  return { k, plan: n, cards: cardFirst(k) == null ? null : cardFirst(k), light: LIGHT.has(k), where: sk.where || '', by: sk.by || [] }; })
  .filter(x => x.cards != null && x.cards !== x.plan && !(x.light && x.cards < x.plan)).sort((a, b) => a.plan - b.plan);

// ---- fields (named fields of each fight)
const MF = J('canonical/map-fields.json').maps, fieldsAt = {};
Object.entries(MF).forEach(([id, v]) => { const n = G.mapNumberOf(id); if (n == null || n > MAXMAP || !isMain(G.CONQUEST_MAPS.find(m => m.id === id) || {})) return;
  const s = new Set(); Object.values(v.fights || {}).forEach(f => (f.fields || []).forEach(x => s.add(x))); fieldsAt[n] = [...s].sort(); });
const fieldFirst = {}; nums.forEach(n => (fieldsAt[n] || []).forEach(f => { if (fieldFirst[f] == null) fieldFirst[f] = n; }));
const fields = Object.entries(fieldFirst).map(([f, first]) => ({ f, first, after: nums.filter(n => n > first && (fieldsAt[n] || []).includes(f)).length })).sort((a, b) => a.first - b.first || a.f.localeCompare(b.f));

// ---- RPG places (the game's own tables, evaluated)
const ctx = { mainConquestMaps: () => MAIN, CONQUEST_MAPS: G.CONQUEST_MAPS, mapNumberOf: G.mapNumberOf, mapIdAt: n => (MAIN[n] || { id: '~map' + n }).id,
  nthFightKey: () => null, gdThemedName: () => 'Group dungeon', mapRewardNodeKey: () => null, TX: k => k, myCurrencies: {}, out: null };
vm.createContext(ctx);
vm.runInContext(['GD_OPEN_AFTER_MAP', 'FEATURE_SPOTS', 'MAP_CURIOSITIES', 'MAP_FREE_PACKS'].map(B.grab).join('\n') +
  '\nout = {spots: FEATURE_SPOTS.filter(s => !s.adminOnly && !s.mapHidden).map(s => ({key: s.key, name: s.name, n: s.mapNumber, map: s.map, merchant: !!s.merchant, vanish: !!s.vanish})), cur: MAP_CURIOSITIES.map(c => ({key: c.key, map: c.map})), fp: MAP_FREE_PACKS};', ctx);
// --move key:n,... models a FEATURE_SPOTS key on another map (a proposal; arena_app.js is not changed)
const MOVE = Object.fromEntries((arg('--move', '') || '').split(',').filter(Boolean).map(x => x.split(':')).map(([k, n]) => [k, Number(n)]));
ctx.out.spots.forEach(s => { if (MOVE[s.key] != null) { s.n = MOVE[s.key]; s.map = (MAIN[s.n] || {}).id; } });
const places = [];
const placeAdd = (n, kind, name, note) => { if (n != null && n <= MAXMAP) places.push({ n, kind, name, note: note || '' }); };
ctx.out.spots.forEach(s => { const side = G.CONQUEST_MAPS.find(m => m.id === s.map && m.sub); placeAdd(side ? unlockNo(s.map) : s.n, s.merchant ? 'shop' : s.key === 'raid' ? 'raid' : s.key === 'coop' ? 'dungeon' : 'place', s.name, side ? 'on ' + side.name + ' (opens Map ' + unlockNo(s.map) + '; listed ' + s.n + ')' : ''); });
const C = require(path.join(ROOT, 'bramblewood-coop.js')); Object.values(C.DUNGEONS || {}).forEach(d => { if (d.id !== 'hollow' && !d.preview && d.mapNumber != null) placeAdd(d.mapNumber, 'dungeon', 'Group dungeon ' + d.id); });
SIDES.forEach(s => placeAdd(s.n, s.endless ? 'dungeon' : 'side map', s.name, s.endless ? 'endless dungeon' : 'side map of ' + (G.CONQUEST_MAPS.find(m => m.id === s.parent) || {}).name));
const curAt = {}; ctx.out.cur.forEach(c => { const n = G.mapNumberOf(c.map); if (n != null) curAt[n] = (curAt[n] || 0) + 1; });
const fpAt = ctx.out.fp;
const fightsAt = {}; nums.forEach(n => { const k = {}; MAIN[n].nodes.forEach(nd => { const kk = nd.kind || 'skirmish'; k[kk] = (k[kk] || 0) + 1; if (nd.chest) k.chest = (k.chest || 0) + 1; }); fightsAt[n] = k; });
nums.forEach(n => { const k = fightsAt[n]; if (k.raidboss) placeAdd(n, 'raid', 'Raid boss on the road'); if (k.chest) placeAdd(n, 'chest', k.chest + ' chest fight' + (k.chest > 1 ? 's' : '')); });

// ---- puzzles (PUZZLE1's table, matched to today's maps by name)
const byName = {}; G.CONQUEST_MAPS.forEach(m => { byName[m.name.toLowerCase()] = m; });
const cards = J('canonical/cards.json'), cardByName = {}; cards.forEach(c => { (cardByName[c.name.toLowerCase()] = cardByName[c.name.toLowerCase()] || []).push(c); });
const KIND = { '🔍': 'look', '🦉': 'who', '🧩': 'paths', '🔮': 'next', '🎖️': 'drill' };
const puzzles = fs.readFileSync(path.join(ROOT, 'docs/design/puzzle1-2026-12-16.md'), 'utf8').split('\n').filter(l => /^\| (\d+|9 side) \|/.test(l)).map(l => {
  const p = l.replace(/^\||\|$/g, '').split('|').map(s => s.trim()); const nm = p[1].replace(/\s*\([^)]*\)\s*$/, '').toLowerCase(), m = byName[nm];
  const kind = Object.keys(KIND).find(e => p[3].startsWith(e)); if (!kind || !m) return null;
  const rw = p[5].replace(/\s*\([^)]*\)\s*$/, ''), c = (cardByName[rw.toLowerCase()] || [])[0];
  return { was: p[0], id: m.id, map: m.name, n: m.sub ? unlockNo(m.id) : G.mapNumberOf(m.id), side: !!m.sub, kind: KIND[kind], moment: p[4], reward: rw, rewardId: c ? c.id : null };
}).filter(Boolean).sort((a, b) => a.n - b.n || a.side - b.side);
// a reward card's skills must be met by its puzzle's map (the families' first map on the road; a light flag may come early)
const kitPy = `import json,sys;sys.path.insert(0,'tools/hub')
import mapcards_skills as S
c=json.load(open('canonical/cards.json',encoding='utf-8'));k=S.kit_of('.',c);ids=set(json.loads(sys.argv[1]))
print(json.dumps({i:sorted(k[i]) for i in ids if i in k}))`;
const kit = JSON.parse(execFileSync('python3', ['-I', '-c', kitPy, JSON.stringify(puzzles.map(p => p.rewardId).filter(Boolean))], { cwd: ROOT, maxBuffer: 1 << 26 }).toString());
puzzles.forEach(p => { p.early = (kit[p.rewardId] || []).filter(f => H.prem.families[f] != null && H.prem.families[f] > p.n && !LIGHT.has(f)).map(f => f + ' (Map ' + H.prem.families[f] + ')'); });
puzzles.filter(p => p.kind !== 'none').forEach(p => placeAdd(p.n, 'puzzle', { look: 'Look closer', who: 'Who goes there?', paths: 'Paths', next: 'Next round', drill: 'Drill' }[p.kind], p.side ? p.map : ''));
const puzzleIssues = [];
const perMap = {}; puzzles.forEach(p => { (perMap[p.n] = perMap[p.n] || []).push(p); });
Object.entries(perMap).forEach(([n, ps]) => { if (ps.filter(p => !p.side).length > 2) puzzleIssues.push('Map ' + n + ': ' + ps.length + ' puzzles'); });
['look', 'who', 'paths', 'next', 'drill'].forEach(k => { const at = puzzles.filter(p => p.kind === k && !p.side).map(p => p.n); for (let i = 1; i < at.length; i++) { if (at[i] - at[i - 1] <= 1) puzzleIssues.push(k + ' on neighbouring maps ' + at[i - 1] + ' / ' + at[i]); } });
puzzles.forEach(p => { if (String(p.was) !== String(p.n) && !p.side) puzzleIssues.push(p.map + ' (' + p.kind + ') was Map ' + p.was + ', now Map ' + p.n); if (p.early.length) puzzleIssues.push(p.map + ' reward ' + p.reward + ' carries ' + p.early.join(', ') + ', after its Map ' + p.n); });
const kindGaps = {}; ['look', 'who', 'paths', 'next', 'drill'].forEach(k => { const at = puzzles.filter(p => p.kind === k && !p.side).map(p => p.n); kindGaps[k] = { maps: at, minGap: Math.min(...at.slice(1).map((x, i) => x - at[i])), maxGap: Math.max(...at.slice(1).map((x, i) => x - at[i])) }; });

// ---- inside a map: new skills a fight (SKSPREAD2-1: the first fight 1, no fight more than 2), tools/skspread1_2026_12_06.js analyse()
const A = SK.analyse(MAXMAP), inMap = {}; A.maps.forEach(o => { const c = o.fights.map(f => Object.values(o.debut).filter(k => k === f[0]).length); inMap[o.map] = { premieres: o.premieres.length, first: c[0] || 0, max: Math.max(0, ...c), unshown: o.premieres.filter(f => !o.debut[f]) }; });
// ---- what is new on each map, clumps and gaps
const newAt = nums.map(n => {
  const sk = skills.filter(s => s.first === n), place = places.filter(p => p.n === n && !['puzzle', 'chest'].includes(p.kind));
  const pz = places.filter(p => p.n === n && p.kind === 'puzzle'), firstKind = pz.filter(p => !places.some(q => q.kind === 'puzzle' && q.name === p.name && q.n < n));
  return { n, name: MAIN[n].name, skills: sk.filter(s => !s.light).map(s => s.f), light: sk.filter(s => s.light).map(s => s.f), fields: fields.filter(f => f.first === n).map(f => f.f),
    places: place.map(p => p.name), puzzles: pz.map(p => p.name), puzzleFirst: firstKind.map(p => p.name), curiosities: curAt[n] || 0, freePack: fpAt[n] || null, fights: fightsAt[n], inMap: inMap[n] || null };
});
newAt.forEach(r => { r.other = r.fields.length + r.places.length + r.puzzleFirst.length; r.total = r.skills.length + r.other; });
// a clump: 8+ new things on one map (counted skills, fields, places, a first puzzle kind), 3+ new places, or more than 4 counted skills (PREMIER2-1)
const clumps = newAt.filter(r => r.total >= 8 || r.places.length >= 3 || r.skills.length > 4).map(r => ({ n: r.n, name: r.name, total: r.total, skills: r.skills.length, fields: r.fields, places: r.places, puzzleFirst: r.puzzleFirst }));
const stretches = (pred, from = 0) => { const out = []; let s = null; nums.filter(n => n >= from).forEach(n => { if (!pred(n)) { if (s == null) s = n; } else { if (s != null && n - s >= 5) out.push([s, n - 1]); s = null; } }); if (s != null && MAXMAP + 1 - s >= 5) out.push([s, MAXMAP]); return out; };
const row = n => newAt.find(r => r.n === n);
const gaps = { places: stretches(n => row(n).places.length > 0), fields: stretches(n => row(n).fields.length > 0), skills: stretches(n => row(n).skills.length > 0),
  anything: stretches(n => row(n).total > 0), curiosities: stretches(n => (curAt[n] || 0) > 0), freePacks: stretches(n => !!fpAt[n]),
  // a counted skill of Maps 0-40 that no later main list (to 49) carries, or that is gone 10+ maps before it comes back
  once: skills.filter(s => !s.light && s.first <= 40 && s.after === 0).map(s => ({ f: s.f, first: s.first, where: s.where, by: s.by })),
  holes: skills.filter(s => !s.light && s.first <= 40 && s.hole >= 10).map(s => ({ f: s.f, first: s.first, hole: s.hole, last: s.last })) };

// ---- the owner's two spread rules (2026-12-25, SPREAD1-RULES: SPREAD1 named PREMDENSITY-1 but never checked it)
// PREMDENSITY-1 (owner 12-24 16:03): from Map 40 on, under 1 new skill a map on average. Two counts: the premier table's featured skills
// (canonical/map-skills.json, main maps) and the counted families the road lists' cards first show
const TABLE = Object.values(J('canonical/map-skills.json').maps).filter(e => e.number != null);
const pdRows = nums.filter(n => n >= 40).map(n => ({ n, premier: TABLE.filter(e => e.number === n).reduce((t, e) => t + (e.featured || []).length, 0), families: row(n).skills.length }));
const avg = k => +(pdRows.reduce((t, r) => t + r[k], 0) / pdRows.length).toFixed(2);
const premDensity = { rule: 'under 1 a map on average from Map 40', rows: pdRows, premier: avg('premier'), families: avg('families') };
// SKSPREAD2-1: a map's first fight shows exactly 1 new skill, no fight more than 2 (maps whose own list carries no premiere are not judged)
const skSpread = newAt.filter(r => r.inMap && r.inMap.premieres && (r.inMap.first !== 1 || r.inMap.max > 2)).map(r => ({ n: r.n, first: r.inMap.first, max: r.inMap.max }));

// ---- Expedition rounds 1-20
const D = (arg('--days', '0-1999')).split('-').map(Number), P = Number(arg('--p', '0.52')), ACTS = Object.keys(R.EX.RD.ACTS);
// run length: the activity slots a run gets (an activity after every round it survives), from a constant match-win chance P: 3 hearts, a heart back on
// the HEAL_AT-th win, the run over at 0 hearts or WIN wins (draws are rare: 0% in the league)
function lengths(p) { const dist = {}, wins = {}; const go = (w, h, r, pr) => { if (pr < 1e-9) return; if (h <= 0 || w >= R.EX.WIN) { dist[r - 2] = (dist[r - 2] || 0) + pr; /* r - 1 rounds played; no activity after the last */ wins[w] = (wins[w] || 0) + pr; return; }
  const w2 = w + 1; go(w2, R.EX.HEAL_EVERY ? (w2 % R.EX.HEAL_EVERY ? h : Math.min(R.EX.HEARTS, h + 1)) : (w2 === R.EX.HEAL_AT ? Math.min(R.EX.HEARTS, h + 1) : h), r + 1, pr * p); go(w, h - 1, r + 1, pr * (1 - p)); };
  go(0, R.EX.HEARTS, 1, 1); return { dist, wins }; }
const LEN = lengths(P);
const league = (() => { try { const t = fs.readFileSync(path.join(ROOT, 'docs/balance/rogue/explead1-league-2026-12-24.txt'), 'utf8'); const l = t.split('\n').filter(x => /^\s+wins: 0:/.test(x)).pop(); const o = {}; l.replace(/(\d+):(\d+)%/g, (_, w, q) => { o[w] = +q; }); return o; } catch (e) { return null; } })();
// a weight model: the game's own activityFor (variant null) or a proposal (W weights, feature x, temple cap a block, noRepeat, bag)
const rng = (...a) => { const h = require(path.join(ROOT, 'bramblewood-ghosts.js')).hashStr(a.join('|')); let s = h >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const pickW = (W, r) => { const ks = Object.keys(W); let x = r() * ks.reduce((t, k) => t + W[k], 0); return ks.find(k => (x -= W[k]) < 0) || ks[ks.length - 1]; };
function seqOf(day, v) {
  if (!v) { const s = []; for (let r = 1; r <= 20; r++) s.push(R.activityFor(day, r)); return s; }
  const feat = R.dayOf(day).feature, s = [];
  if (v.bag) { for (let b = 0; s.length < 20; b++) { const r = rng('spread1', v.id, day, b), bag = ACTS.slice(); if (v.bag === 'feature') bag.push(feat);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    for (let i = 1; i < bag.length; i++) if (bag[i] === bag[i - 1] || (i === 1 && bag[0] === s[s.length - 1])) { const k = bag.findIndex((x, j) => j > i && x !== bag[i - 1] && (j + 1 >= bag.length || bag[j + 1] !== bag[i])); if (k > 0) [bag[i], bag[k]] = [bag[k], bag[i]]; }
    if (bag[0] === s[s.length - 1]) { const k = bag.findIndex(x => x !== bag[0]); [bag[0], bag[k]] = [bag[k], bag[0]]; }
    s.push(...bag); } return s.slice(0, 20); }
  const W = Object.assign({}, v.W); W[feat] *= v.feature; let temple = 0;
  for (let r = 1; r <= 20; r++) { if ((r - 1) % R.EX.RD.ACT === 0) temple = 0; const w = Object.assign({}, W); if (temple >= v.templeCap) delete w.temple; if (v.noRepeat && s.length) delete w[s[s.length - 1]];
    const a = pickW(w, rng('spread1', v.id, day, r)); s.push(a); if (a === 'temple') temple++; }
  return s;
}
const VARIANTS = [null,
  { id: 'flat', W: { shop: 2, forge: 2, lab: 2, altar: 2, camp: 2, temple: 2 }, feature: 2, templeCap: 1 },
  { id: 'norepeat', W: R.EX.RD.ACTS, feature: 2, templeCap: 1, noRepeat: true },
  { id: 'norepeat-t2', W: Object.assign({}, R.EX.RD.ACTS, { temple: 2 }), feature: 2, templeCap: 1, noRepeat: true },
  { id: 'bag', bag: 'feature' }];
function measure(v) {
  const days = []; for (let d = D[0]; d <= D[1]; d++) days.push(d);
  const meet = {}, byRound = [], seen = {}; ACTS.forEach(a => { meet[a] = 0; }); let distinct = 0, repeat = 0, slots = 0, shopBy3 = 0;
  for (let r = 0; r < 20; r++) byRound.push(Object.fromEntries(ACTS.map(a => [a, 0])));
  days.forEach(d => { const s = seqOf(d, v); s.forEach((a, i) => { byRound[i][a]++; });
    Object.entries(LEN.dist).forEach(([L, pr]) => { L = +L; const got = new Set(s.slice(0, L)); ACTS.forEach(a => { if (got.has(a)) meet[a] += pr; }); distinct += pr * got.size; slots += pr * L;
      for (let i = 1; i < L; i++) if (s[i] === s[i - 1]) { repeat += pr; break; } if (s.slice(0, Math.min(L, 3)).includes('shop')) shopBy3 += pr; }); });
  const N = days.length; return { id: v ? v.id : 'game', meet: Object.fromEntries(ACTS.map(a => [a, +(100 * meet[a] / N).toFixed(1)])), distinct: +(distinct / N).toFixed(2), slots: +(slots / N).toFixed(2),
    repeat: +(100 * repeat / N).toFixed(1), shopBy3: +(100 * shopBy3 / N).toFixed(1), byRound: byRound.map(o => Object.fromEntries(ACTS.map(a => [a, +(100 * o[a] / N).toFixed(1)]))) };
}
const ex = VARIANTS.map(measure);
// the card lists a round deals from (cardPool: EX.ACT_MAPS by act) and the skill families that are new to a run at that round
const actMaps = r => R.EX.ACT_MAPS[Math.min(Math.ceil(r / R.EX.RD.ACT), R.EX.ACT_MAPS.length) - 1];
const famsUpTo = hi => new Set(skills.filter(s => s.first <= hi).map(s => s.f));
const exRounds = []; for (let r = 1; r <= 20; r++) { const [lo, hi] = actMaps(r), prev = r > 1 ? actMaps(r - 1)[1] : -1;
  exRounds.push({ r, maps: lo + '-' + hi, newFamilies: hi === prev ? 0 : [...famsUpTo(hi)].filter(f => !famsUpTo(prev).has(f) && !LIGHT.has(f)).length, boss: r === R.EX.BOSS.AFTER, mission: r % R.EX.MISSION.EVERY === 0,
    act: ex[0].byRound[r - 1] }); }
// proposal: the lists grow a map a round (round r deals from Maps 1 to min(20, 5 + r)) instead of a block of maps an act
const growNew = []; for (let r = 1; r <= 20; r++) { const hi = Math.min(20, 5 + r), prev = r > 1 ? Math.min(20, 4 + r) : -1; growNew.push(hi === prev ? 0 : [...famsUpTo(hi)].filter(f => !famsUpTo(prev).has(f) && !LIGHT.has(f)).length); }
const twists = {}; for (let d = D[0]; d <= D[1]; d++) { const t = R.dayOf(d).twist; twists[t] = (twists[t] || 0) + 1; }

const out = { date: '2026-12-25', maxMap: MAXMAP, days: D, p: P, skills, planCheck, fields, places: places.sort((a, b) => a.n - b.n), puzzles, puzzleIssues, kindGaps, newAt, clumps, gaps, premDensity, skSpread,
  expedition: { growNew, lengths: LEN.dist, modelWins: LEN.wins, leagueWins: league, variants: ex, rounds: exRounds, twists } };

// ---- print
const pct = x => (100 * x).toFixed(0) + '%';
console.log(`SPREAD1 Maps 0-${MAXMAP}: ${skills.length} skill families (${skills.filter(s => !s.light).length} counted), ${fields.length} fields, ${places.length} places / puzzles`);
console.log('clumps (8+ new things, 3+ new places, or 5+ counted skills; a side map counts at its opening map):'); clumps.forEach(c => console.log(`  Map ${c.n} ${c.name}: ${c.skills} skills; fields ${c.fields.join(' ') || '-'}; places ${c.places.join(', ') || '-'}; first puzzle ${c.puzzleFirst.join(', ') || '-'}`));
console.log('stretches of 5+ maps with nothing new:'); Object.entries(gaps).filter(([k]) => !['once', 'holes'].includes(k)).forEach(([k, v]) => console.log(`  ${k}: ${v.map(([a, b]) => a + '-' + b).join(', ') || 'none'}`));
console.log(`counted skills of Maps 0-40 on no later main list to ${MAXMAP}: ${gaps.once.length}: ${gaps.once.map(s => `${s.f} ${s.first} ${s.where}`).join(', ')}`);
console.log(`gone 10+ maps, then back: ${gaps.holes.length}: ${gaps.holes.map(s => `${s.f} ${s.first} (hole ${s.hole}, last ${s.last})`).join(', ')}`);
console.log(`plan vs cards (MAP_FOCUS_SKILLS key, plan map / first card map, where, carriers): ${planCheck.map(x => `${x.k} ${x.plan}/${x.cards} ${x.where} [${x.by.join(', ')}]`).join('; ')}`);
console.log(`inside the map (SKSPREAD2-1): first fight 0 new: ${newAt.filter(r => r.inMap && r.inMap.first === 0 && r.skills.length).map(r => r.n).join(' ') || 'none'}; first fight 2+: ${newAt.filter(r => r.inMap && r.inMap.first >= 2).map(r => r.n + ':' + r.inMap.first).join(' ') || 'none'}; a fight 3+: ${newAt.filter(r => r.inMap && r.inMap.max >= 3).map(r => r.n).join(' ') || 'none'}; premieres no fight shows: ${newAt.filter(r => r.inMap && r.inMap.unshown.length).map(r => r.n + ':' + r.inMap.unshown.join('+')).join(' ') || 'none'}`);
console.log(`PREMDENSITY-1, Maps 40-${MAXMAP} (${premDensity.rule}): premier table ${premDensity.premier} a map ${premDensity.premier < 1 ? 'ok' : 'BREAK'}, card families ${premDensity.families} a map ${premDensity.families < 1 ? 'ok' : 'BREAK'} (premier/families: ${pdRows.map(r => r.n + ':' + r.premier + '/' + r.families).join(' ')})`);
console.log(`SKSPREAD2-1: ${skSpread.length} breaks: ${skSpread.map(r => `Map ${r.n} (first fight ${r.first}, most ${r.max})`).join(', ') || 'none'}`);
console.log(`6+ new things (Maps 1-${MAXMAP}): ${newAt.filter(r => r.n && r.total >= 6).map(r => r.n + ':' + r.total).join(' ')}`);
console.log('puzzles:', puzzles.length, '| issues:', puzzleIssues.length); puzzleIssues.forEach(s => console.log('  ' + s));
console.log('puzzle kinds (maps, min / max gap):', Object.entries(kindGaps).map(([k, v]) => `${k} ${v.maps.length} ${v.minGap}/${v.maxGap}`).join(', '));
console.log(`Expedition: activity slots a run (P ${P}): mean ${ex[0].slots}; model wins ${Object.entries(LEN.wins).map(([w, q]) => w + ':' + pct(q)).join(' ')}`);
if (league) console.log(`  league (cached, explead1-league-2026-12-24.txt): ${Object.entries(league).map(([w, q]) => w + ':' + q + '%').join(' ')}`);
ex.forEach(v => console.log(`  ${v.id.padEnd(12)} meet ${ACTS.map(a => a + ' ' + v.meet[a]).join(', ')} | distinct ${v.distinct} | a repeat ${v.repeat}% | Shop by round 3 ${v.shopBy3}%`));
console.log('  new skill families by round:', exRounds.filter(x => x.newFamilies).map(x => 'r' + x.r + ' +' + x.newFamilies).join(', '), '| a map a round:', growNew.map((k, i) => 'r' + (i + 1) + ' +' + k).filter((x, i) => growNew[i]).join(', '));
// the puzzle placement of record for PUZZLE2-4 (PUZZLE1's 43, in today's map order; the 12-16 table's numbers are older than MAPSK3)
const REWARD_WAIT = { 'trickster-fox': { moment: 'a Puncture hit and an Embolden cry in the same round: how much reaches the bramble?', note: "Trickster Fox waits: its swap (Scurry family) premieres on Map 43, after World 1; JUNIOR1 picks a World-1-ready card here" } };
const placement = { _about: 'SPREAD1 (2026-12-25): the 43 World 1 puzzles of docs/design/puzzle1-2026-12-16.md section 3 (PUZZLE1-2 a) at their maps as numbered today (MAPSK3 12-24: Pebble Beach Map 2, Clovermead Map 3), with today\'s premieres of each map (MAP_FOCUS_SKILLS) and its new fields. A reward whose skills premiere after its map waits (reward null). Written by tools/spread1/spread_2026_12_25.js --write; PUZZLE2-4 build from this file.',
  rules: ['at most 2 a map, only the finales (20, 40) hold 2', 'no kind on neighbouring maps', 'Map 0 none', 'firsts one at a time: Look closer 1, Paths 2, Who goes there? 3, Next round 4, Drill 6', "a reward's skills premiere on or before its map"],
  juniorEarliest: { 'Water finds a way (first Paths)': 2, 'Good guess (first Who goes there?)': 3 },
  puzzles: puzzles.map(p => { const w = REWARD_WAIT[p.rewardId]; return { map: p.n, id: p.id, name: p.map, side: p.side, kind: p.kind, wasMap: p.side ? null : Number(p.was), moment: w ? w.moment : p.moment,
    reward: w ? null : p.reward, rewardId: w ? null : p.rewardId, note: w ? w.note : '', premieres: p.side ? [] : (focus[p.n] || []), newFields: p.side ? [] : fields.filter(f => f.first === p.n).map(f => f.f) }; }) };
out.puzzlePlacement = 'docs/design/spread1-puzzles-2026-12-25.json';
if (WRITE && !Object.keys(MOVE).length) { fs.writeFileSync(path.join(ROOT, 'docs/design/spread1-2026-12-25.json'), JSON.stringify(out, null, 1) + '\n'); fs.writeFileSync(path.join(ROOT, out.puzzlePlacement), JSON.stringify(placement, null, 1) + '\n');
  console.log('wrote docs/design/spread1-2026-12-25.json and ' + out.puzzlePlacement); }
module.exports = out;
