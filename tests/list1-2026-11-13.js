#!/usr/bin/env node
// 2026-11-13 (package LIST1, owner 11:08 #10 / #12 / #14):
//   1. the fold: the owner's live picks (docs/balance/server-overrides/map-picks-dump-2026-11-13.json) are the picks file and the lists: each main map's
//      MAP tier = his Yes + Claude's admin adds (+ Barrel Cactus on Map 18); each side list holds his Yes; no fight of Maps 0-21 and their side maps
//      loses a deck card to the fold (a dropped card it fields sits on SPECIAL);
//   2. #10: a map over its NEW! target keeps that count as its target (LIST1_NEW_TARGETS; Maps 1-3 11/11), ui37Targets reads it;
//   3. #12: on a side map a later main map's card is no proposal, an earlier main map's Yes card shows as Carried only if it fits (LIST1_SIDE_FIT);
//      on a main map a side map's own card past its unlock is Carried (list1SideOwnIndex);
//   4. #14: each gap has Claude's picks that close it: existing cards on no list and unique nowhere, concepts with existing skills; never a Yes;
//   5. the doc, the record, CHANGELOG, run-all.sh.
//   node tests/list1-2026-11-13.js
'use strict';
const { withListMoves } = require('./lib/redesign.js');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f => JSON.parse(rd(f));
let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  x ' + m); } };
const app = rd('arena_app.js');
const fn = name => { const i = app.indexOf('function ' + name + '('); if (i < 0) return ''; const j = app.indexOf('\n}\n', i), k = app.indexOf('\n', i); const e = (app[k - 1] === '}' && (j < 0 || j > k)) ? k : j + 2; return app.slice(i, e); };
const grab = n => JSON.parse((app.match(new RegExp('^const ' + n + ' = (\\{.*?\\});$', 'm')) || [0, 'null'])[1]);
const same = (a, b) => JSON.stringify([...new Set(a)].sort()) === JSON.stringify([...new Set(b)].sort());

// ---- 1. the fold ----
const dump = J('docs/balance/server-overrides/map-picks-dump-2026-11-13.json').rows, picks = J('docs/design/map-picks-owner-2026-11-13.json').maps;
const pools = J('canonical/map-pools.json'), P = pools.maps, ADM = grab('UI47_ADMIN_ADD'), CARDS = J('canonical/cards.json'), C = {}; CARDS.forEach(c => { C[c.id] = c; });
ok(dump.length >= 30 && dump.every(r => /^__cfg:map-picks:/.test(r.id) && r.data && Array.isArray(r.data.yes)), '1. the dump holds the __cfg:map-picks rows');
dump.forEach(r => ok(picks[r.data.mapId] && same(picks[r.data.mapId].yes, r.data.yes), `1. ${r.data.mapId}: the picks file is the row's Yes`));
const MX1 = J('docs/design/mapexec1-ops-2026-11-25.json');
const parentOf = s => Object.keys(P).find(t => (P[t].submaps || {})[s]);
// 2026-12-01 (MAPORDER1-D): the CARDMAP1 lists (owner CARDMAP1-1 a, 11-30) replaced the 11-13 picks on Maps 0-40 and their side maps: such a list is
// checked against CARDMAP1 (own + carried; Map 0 keeps its starter cards, a Baby card stays where it was), the others against the picks as before
const CM1 = J('docs/design/cardmap1-2026-11-30.json'), cm1 = {}; for (let n = 0; n <= 40; n++) cm1[CM1[n].mapId] = CM1[n].cards.concat(CM1[n].carried); Object.entries(CM1.sideMaps).filter(([, x]) => x.cards).forEach(([k, x]) => { cm1[k] = x.cards.concat(x.carried); });
const kept = id => C[id] && (C[id].kind === 'baby' || C[id].rarity === 'starter' || !C[id].source || C[id].source.kind === 'base');
// 2026-12-03 (TESTFIX24): later packages swap single cards with a dated map-pools.json note (BIOAUDIT1, NEWCARDS4, REWFIX1 from 12-02), applied in order (as tests/skir1 reads them)
const SWAPS = J('canonical/map-pools.json')._changes.map(x => x.match(/^(\d{4}-\d\d-\d\d) [A-Z][A-Z0-9-]* (\S+) \(Map \d+\) \w+: (\S+) -> (\S+)/)).filter(x => x && x[1] >= '2026-12-02');
const BIOME2_OPS = J('docs/balance/biome2c/list-ops-2026-12-06.json').ops; // 2026-12-06 (BIOME2-C)
// 2026-12-07 (TESTFIX33): later packages add cards with a dated map-pools.json note "<date> <PKG> <map> (Map N) cards: + a, + b (why)" (CIV2 on mh, 12-06)
const ADDS = J('canonical/map-pools.json')._changes.map(x => x.match(/^(\d{4}-\d\d-\d\d) [A-Z][A-Z0-9-]* (\S+) \(Map \d+\) cards: ((?:\+ [a-z0-9-]+(?:, )?)+)/)).filter(x => x && x[1] >= '2026-12-06').map(x => [x[2], x[3].match(/[a-z0-9-]+/g)]);
// 2026-12-16 (TESTDEBT2): + the later packages' dated list moves, in the notes' order (as tests/skir1 reads them): the plan lines of SKMAP1-CARDS, SKMAP2-CARDS and SKPREM1
// ("<date> (<PKG>): ... <plan>.json: <map> +a,b -c; ..."), and "<date> (<PKG>) add|drop <id> on|off <map>:" from any package (SKPREM1, BALROAD3, BALDEC1; CONSIST1 writes it without the brackets)
const MOVES = [];
J('canonical/map-pools.json')._changes.forEach(x => {
  if (x.slice(0, 10) < '2026-12-02') return; // after CARDMAP1 (the base), as SWAPS: MAPEXEC1's 11-25 add / drop notes are in it already
  const p = x.match(/^\d{4}-\d\d-\d\d \([A-Z][A-Z0-9-]*\): .*?\.json: (.+)$/);
  if (p) return p[1].split('; ').forEach(s => { const m = s.match(/^([a-z0-9-]+) \+(\S*) -(\S*)$/); if (m) { m[3].split(',').filter(Boolean).forEach(id => MOVES.push(['drop', id, m[1], x.slice(0, 10)])); m[2].split(',').filter(Boolean).forEach(id => MOVES.push(['add', id, m[1], x.slice(0, 10)])); } });
  const a = x.match(/^\d{4}-\d\d-\d\d \(?[A-Z][A-Z0-9-]*\)? (add|drop) (\S+) (?:on|off) (?:\S+\/)?([a-z0-9-]+):/); if (a) MOVES.push([a[1], a[2], a[3], x.slice(0, 10)]);
  // 2026-12-18 (TESTDEBT4): BALROAD15 (12-17, BALROAD15-1, owner 12-17 on Maps 38-40) logs a swap as "<out> -> <in> on <map> (Map N):"
  const w = x.match(/^\d{4}-\d\d-\d\d \([A-Z][A-Z0-9-]*\) ([a-z0-9-]+) -> ([a-z0-9-]+) on ([a-z0-9-]+)[ :]/); if (w) MOVES.push(['drop', w[1], w[3], x.slice(0, 10)], ['add', w[2], w[3], x.slice(0, 10)]);
  // 2026-12-18 (TESTDEBT4): the coordinator's BALROAD11 finding (12-17) reads "drop <out> off <map>, <back> back:"
  const bk = x.match(/^\d{4}-\d\d-\d\d \([^)]*\) drop ([a-z0-9-]+) off ([a-z0-9-]+), ([a-z0-9-]+) back:/); if (bk) MOVES.push(['drop', bk[1], bk[2], x.slice(0, 10)], ['add', bk[3], bk[2], x.slice(0, 10)]); });
// the two SKMAP1-CARDS moves (12-12) its notes don't spell out: Anvil Thrush back on mb (a free-text note: the owner's MAPEXEC1 pick); the Man o' War left m7 unplaced
// (docs/design/skmap1/plan-11-20c.json: a CONTENT7 proposal awaiting the owner's placement; its note reads "m7 + -")
MOVES.push(['add', 'anvil-thrush', 'mb'], ['drop', 'man-o-war', 'm7']);
// 2026-12-24 (TESTDEBT5): + MAPRM2's (12-24, MAPRM2-9 / -10 / -11 / -14) and FIXB-DATA's (12-18, TESTDEBT4-B22) own note forms (tests/lib/maprm2.js moves)
MOVES.push(...require('./lib/maprm2.js').moves(J('canonical/map-pools.json')._changes));
// 2026-12-31 (FOLD11): + BALROAD18's "add <id> to <map>:" notes, and every dated move in its order (the owner took the Hazel Coppice off a week after MAPRM2 put it on)
J('canonical/map-pools.json')._changes.forEach(x => { const t = x.match(/^(\d{4}-\d\d-\d\d) [A-Z][A-Z0-9-]* add (\S+) to (\S+):/); if (t) MOVES.push(['add', t[2], t[3], t[1]]); });
MOVES.forEach((m, i) => { m.at = i; }); MOVES.sort((a, b) => (a[3] || '2026-12-12') < (b[3] || '2026-12-12') ? -1 : (a[3] || '2026-12-12') > (b[3] || '2026-12-12') ? 1 : a.at - b.at);
const SETS = {}, SET_AT = {}; J('canonical/map-pools.json')._changes.forEach(x => { const f = x.match(/^\d{4}-\d\d-\d\d \(MAPS4060-DATA1\): (docs\/design\/\S+\.json):/); if (!f) return;
  const r = J(f[1]); Object.entries(r.mapPools || {}).forEach(([k, e]) => { SETS[k] = (e.cards || []).slice(); SET_AT[k] = x.slice(0, 10); Object.entries(e.submaps || {}).forEach(([sk, l]) => { if (Array.isArray(l)) { SETS[sk] = l.slice(); SET_AT[sk] = x.slice(0, 10); } }); }); });
Object.entries(picks).forEach(([k, e]) => {
  if (cm1[k]) { const l = parentOf(k) ? P[parentOf(k)].submaps[k] : (P[k] || {}).cards || [], want = cm1[k].map(id => ({ 'tide-spirit': 'leafy-sea-dragon', 'rimefire-salamander': 'cinder-stoker', 'ashbone-ghoul': 'grave-grin-hyena', 'cinder-skeleton': 'scree-goat', 'phoenix-fledgling': 'secretary-bird-stomper', 'the-contradiction': 'giant-tube-worm', 'salamander-pyromancer': 'komodo-warlord' })[id] || id) /* SKILLVAR1-3's swaps */;
    const wantNow0 = BIOME2_OPS.filter(o => o.map === k).reduce((acc, o) => o.op === 'remove' ? acc.filter(x => x !== o.id) : acc.includes(o.id) ? acc : acc.concat(o.id), SWAPS.reduce((acc, [, , mid, a, b]) => mid === k ? acc.map(x => x === a ? b : x) : acc, want)).concat(...ADDS.filter(([m]) => m === k).map(([, ids]) => ids)); // 2026-12-03 (TESTFIX24): + the later dated swaps; 2026-12-06 (BIOME2-C): + the adds / removes of BIOME2-B and -C (docs/balance/biome2c/list-ops-2026-12-06.json)
    // 2026-12-18 (TESTDEBT4): MAPS4060-DATA1 (MAPS4060-1, 12-18) set whole lists for Maps 41-49; its _changes line is cut short, the full lists are in the record it names (mapPools)
    const SET = SETS[k], wantNow = MOVES.filter(([, , m, d]) => m === k && (!SET || (d && d >= SET_AT[k]))).reduce((acc, [op, id]) => op === 'drop' ? acc.filter(x => x !== id) : acc.includes(id) ? acc : acc.concat(id), SET || wantNow0); // 2026-12-16 (TESTDEBT2): + MOVES
    ok(same(l.filter(id => !(kept(id) && !wantNow.includes(id))), wantNow), `1. ${k}: the list is CARDMAP1's, with the later dated swaps (${l.filter(x => !wantNow.includes(x) && !kept(x)).concat(wantNow.filter(x => !l.includes(x))).join(' ')})`); return; }
  if (e.sub) { const l = parentOf(k) ? P[parentOf(k)].submaps[k] : (P[k] || {}).cards || []; /* 2026-11-30 (MAPORDER1-B): a promoted side map's list is its own entry */ ok(e.yes.filter(id => C[id] && !(k === 'm9' && id === 'granite-ox-golem')).every(id => l.includes(id)) /* 2026-11-19 DEC19-DATA (LIST1-1 a): Granite Ox Golem left the Basalt Foundry for Malachite Golem */, `1. side ${k}: every Yes is on its list`); return; }
  // 2026-11-18 (TESTFIX): + BOLT2's moves (owner 11-17 17:32), then FOLD6's list moves and CONTENT13's cards (OWN-1117-3)
  const BOLT2 = { m21: ['archerfish'], m11: ['fire-salamander'] };
  const want0 = withListMoves(k, null, e.yes.concat(ADM[k] || []).filter(id => C[id]).concat(k === 'md' ? ['barrel-cactus'] : []).concat((BOLT2[k] || []).filter(id => P[k].cards.includes(id))), P[k].cards);
  const want = MX1.reduce((l, o) => o.kind === 'add' ? (o.map === k && !l.includes(o.card) ? l.concat(o.card) : l) : (o.map === k ? l.filter(x => x !== o.card) : o.kind === 'move' && o.to === k && !l.includes(o.card) ? l.concat(o.card) : l), want0); // 2026-11-25 (MAPEXEC1): + the swaps applied to the file (docs/design/mapexec1-ops-2026-11-25.json); the owner's picks rows follow with supabase/proposed/mapexec1-2026-11-25.sql
  ok(same(P[k].cards, want), `1. ${k}: the MAP tier is his Yes + Claude's admin adds (${P[k].cards.filter(x => !want.includes(x)).concat(want.filter(x => !P[k].cards.includes(x))).join(' ')})`);
});
const LB = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = LB.G, LP = require(path.join(ROOT, 'tools', 'lib_map_pools.js'));
const rec = J('docs/balance/list1/fold-2026-11-13.json'), dropped = {}; Object.entries(rec.main).concat(Object.entries(rec.side)).forEach(([k, r]) => { dropped[k] = r.dropped || []; });
let fights = 0;
G.CONQUEST_MAPS.forEach(m => { if (!dropped[m.id]) return; const pool = LP.fightPool(pools, m.id, m.sub ? m.parent : null);
  // 2026-12-03 (TESTFIX24): a fight's leaders are in its pool (SKIR1's rule; SKLEAD1, owner 12-01 22:43: any card may lead): SKDESIGN1 led 19-A-7 with the Basalt Boar
  (m.nodes || []).forEach(n => { if (!n.deck) return; fights++; const off = Object.keys(n.deck).filter(id => dropped[m.id].includes(id) && !pool.has(id) && !(n.leaders || []).includes(id));
    ok(!off.length, `1. ${n.key} (${m.id}): a card the fold took off its list is still in its pool (${off.join(' ')})`); }); });
ok(fights > 150, '1. the fights of Maps 0-21 and their side maps were read (' + fights + ')');
// 2026-12-01 (MAPORDER1-D): a hold is needed while a fight of the map still fields the card; MAPORDER1-D re-carded the fights to the CARDMAP1 lists
const illegal = (t, id) => G.CONQUEST_MAPS.filter(m => m.id === t || m.parent === t).some(m => (m.nodes || []).filter(n => !/tutorial|raid/.test(n.kind || 'skirmish') /* road fights only, as tools/skir1's fightsOf (a raid boss fields its own boss) */).some(n => ((n.deck || {})[id] || (n.leaders || []).includes(id)) && !(LP.fightPool(pools, m.id, m.sub ? m.parent : null) || new Set()).has(id) && !(n.leaders || []).includes(id)));
Object.entries(rec.special).forEach(([t, l]) => l.forEach(x => ok(P[t].special.includes(x.id) || !illegal(t, x.id), `1. ${x.id} (dropped from ${x.from}, fielded) is on ${t}'s SPECIAL (or every fight fielding it draws it from its list)`)));

// ---- 2. #10 targets ----
const R = J('docs/balance/list1/list1-2026-11-13.json'), T = grab('LIST1_NEW_TARGETS');
ok(T && same(Object.keys(T), Object.keys(R.targets)) && Object.keys(T).every(k => T[k] === R.targets[k]), '2. LIST1_NEW_TARGETS is the record\'s');
ok(T.mf === 11 && T.mb === 11 && T.mc === 11, '2. Maps 1-3: 11/11, not 11/10');
R.maps.forEach(r => ok(r.target === Math.max(r.dflt, r.newNow) || r.newNow < r.dflt, `2. ${r.id}: target ${r.target} = the count where over the default ${r.dflt}`));
{ const ui37Ent = () => ({ t: {} }), mapNumberOf = id => ({ mf: 1, m2: 4 })[id], ui44IsSub = () => false, th6Targets = () => ({ own: 10, carried: 5 });
  const F = new Function('LIST1_NEW_TARGETS', 'ui37Ent', 'mapNumberOf', 'ui44IsSub', 'th6Targets', fn('ui37Targets') + '; return ui37Targets;')({ mf: 11 }, ui37Ent, mapNumberOf, ui44IsSub, th6Targets);
  ok(F('mf').n === 11 && F('mf').dn === 11 && F('m2').n === 10, '2. ui37Targets: the canonical count is the default (11), other maps keep th6');
  ok(/data-ui37-target="\$\{k\}" value="\$\{t\}"/.test(app), '2. the owner can still type his own target'); }

// ---- 3. #12 side maps / main maps ----
{ // world: main m0..m3; side sq (parent m1) opens after Map 2
  const CONQUEST_MAPS = [{ id: 'm0' }, { id: 'm1' }, { id: 'm2' }, { id: 'm3' }, { id: 'sq', sub: true, parent: 'm1', entry: { afterMapCleared: 'm2' } }];
  const MAINS = ['m0', 'm1', 'm2', 'm3'], mpMapById = id => CONQUEST_MAPS.find(m => m.id === id) || null, mainConquestMaps = () => CONQUEST_MAPS.filter(m => !m.sub);
  const mapNumberOf = id => { const m = mpMapById(id); if (!m) return null; return MAINS.indexOf(m.sub ? m.parent : m.id); };
  const mpTopOf = id => { const m = mpMapById(id); return m && m.sub ? m.parent : id; };
  const mapUnlockNumberOf = id => { const m = mpMapById(id), n = mapNumberOf(id); if (!m.sub) return n; const a = m.entry && m.entry.afterMapCleared; return Math.max(n, a ? mapUnlockNumberOf(a) : 0); };
  const ui37Picks = { sq: { yes: ['own1'], no: [] } }, defs = {}; ['f', 'g', 'h', 'own1', 'lst', 'tut1'].forEach(id => { defs[id] = { name: id, rarity: 'common', animal: id }; });
  const MAPS = [{ id: 'm0', n: 0, yes: ['f'], no: [] }, { id: 'm1', n: 1, yes: ['g'], no: [] }, { id: 'm2', n: 2, yes: [], no: [] }, { id: 'm3', n: 3, yes: ['h'], no: [] }];
  const ui37MapsData = () => MAPS, mpEntry = top => top === 'm1' ? { cards: ['g'], submaps: { sq: ['lst'] } } : { cards: [], submaps: {} };
  const UI44_SIDE = { sq: { fits: ['h', 'f'], add: [] } }, LIST1_SIDE_FIT = { sq: ['f', 'h'] }, CLAUDE_NEW = { list1: { sq: { picks: [{ id: 'h', why: 'x' }] } } };
  const body = ['ui37Arr', 'ui37Ent', 'ui47AdminOf', 'ui47IsAdminAdded', 'ui47YesList', 'ui47SuggestedOf', 'ui47SuggestFirst', 'ui37FlagOf', 'ui37CarriedIndex', 'ui41Cap', 'ui44IsSub', 'ui44ProsSubs', 'ui44MainByNo', 'ui44CurrentAfter', 'ui44After', 'ui44Split', 'list1PicksOf', 'list1SideOwnIndex', 'carry1Earlier', 'carry1Carried'].map(fn).join('\n') + '\nconst CARRY1_PICKS = { sq: [{ id: \'f\', why: \'fits\' }] };'; // 2026-11-20 (CARRY1): Claude's explicit picks
  const F = new Function('CONQUEST_MAPS', 'mpMapById', 'mainConquestMaps', 'mapNumberOf', 'mpTopOf', 'mapUnlockNumberOf', 'ui37Picks', 'UI44_SIDE', 'mpEntry', 'ui37MapsData', 'rv1ReviewOf', 'ui38Concept', 'ui38Family', 'roadRarityStep', 'UI38_PROS', 'ui43TutorialCards', 'UI47_TUT', 'UI47_SUGGEST', 'UI47_ADMIN_ADD', 'LIST1_SIDE_FIT', 'CLAUDE_NEW',
    body + '; return {ui44Split, list1SideOwnIndex};')(CONQUEST_MAPS, mpMapById, mainConquestMaps, mapNumberOf, mpTopOf, mapUnlockNumberOf, ui37Picks, UI44_SIDE, mpEntry, ui37MapsData, () => null, () => null, (id, d) => d[id] && d[id].animal, () => 0, { rules: { familyCap: 2 } }, () => ['tut1'], -1, {}, {}, LIST1_SIDE_FIT, CLAUDE_NEW);
  let sp = F.ui44Split('sq', defs, () => true); const has = (l, id) => l.some(p => p.id === id);
  ok(has(sp.car, 'f') && !has(sp.car, 'g'), '3. side map: an earlier main map\'s Yes card Claude picks is Carried (f); one not picked (g) is not suggested (2026-11-20 CARRY1: explicit picks replace the fit list)');
  ok(!has(sp.neu, 'h') && !has(sp.car, 'h'), '3. side map: a later main map\'s card (Map 3) is no proposal, not even Claude\'s fit or a gap pick');
  ok(has(sp.neu, 'own1') && has(sp.neu, 'lst'), '3. side map: its own list and its Yes flags are NEW!');
  ui37Picks.sq.yes.push('g'); sp = F.ui44Split('sq', defs, () => true);
  ok(has(sp.car, 'g'), '3. side map: a non-fitting card the owner flags Yes still shows (Carried)');
  const sx = F.list1SideOwnIndex(3, MAPS);
  ok(sx.get('own1') === 2 && sx.get('lst') === 2 && !sx.has('g'), '3. main map past the unlock: the side map\'s own cards are Carried (pill: Map 2); what it carries is not');
  ok(F.list1SideOwnIndex(2, MAPS).size === 0, '3. main map up to the unlock: nothing from the side map');
}
ok(/const sx = list1SideOwnIndex\(n, maps\), idx2 = new Map\(idx\)/.test(fn('ui37Split')) && /idx: idx2/.test(fn('ui37Split')), '3. ui37Split moves those cards to Carried with their pill');
ok(/p\.src\.has\('list1'\)/.test(fn('ui41Cap')), '3. a gap pick is not hidden by the 2-per-family cap');
const FIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/list1/side-fit.json'), 'utf8')); // 2027-01-01 (TESTDEBT18): the game stopped reading it (CARRY1); it left arena_app.js, which was over 10 MB
ok(FIT && Object.keys(FIT).length === 15 && Object.values(FIT).every(l => Array.isArray(l) && l.length >= 20 && l.every(id => C[id])), '3. LIST1_SIDE_FIT: the 15 side maps, live card ids');
ok(!FIT.mx.includes('rock-pool-starfish') && !FIT.mx.includes('duckling') && FIT.mx.includes('magma-salamander'), '3. Volcano Lair: no Rock Pool Starfish or Duckling, the Magma Salamander fits');
ok(Object.values(R.carriedShrink).every(x => x.after <= x.before) && R.carriedShrink.mx.after < R.carriedShrink.mx.before, '3. the Carried suggestions shrink to the fitting ones');

// ---- 4. #14 picks ----
const CN = J('canonical/claude-new-cards.json').list1, listed = LP.listedIds(pools);
const skills = rd('canonical/skill-costs.json');
R.maps.filter(r => r.gap > 0).forEach(r => { const e = CN[r.id]; ok(!!e && (e.picks || []).length + (e.concepts || []).length >= r.gap && r.newAfterPicks >= r.target, `4. ${r.id}: the gap of ${r.gap} has picks that close it`); });
Object.entries(CN).filter(([k]) => k !== '_about').forEach(([k, e]) => {
  (e.picks || []).forEach(p => ok(C[p.id] && (!listed.has(p.id) || (k === 'm9' && p.id === 'malachite-golem')) /* 2026-11-19 DEC19-DATA: LIST1-1 a took the pick */ && !C[p.id].pool && p.why, `4. ${k}: ${p.id} is an existing card on no list, with a reason`));
  (e.concepts || []).forEach(c => ok(/^concept-[a-z0-9-]+$/.test(c.id) && !C[c.id] && c.name && c.animal && c.family && c.element && c.rarity && c.role && c.why && skills.includes('"' + c.skill + '"'), `4. ${k}: concept ${c.name} has its fields and an existing skill (${c.skill})`));
  ok(!dump.some(r => r.data.mapId === k && (e.picks || []).concat(e.concepts || []).some(p => r.data.yes.includes(p.id))), `4. ${k}: no pick is written as his Yes`);
});
ok(/list1PicksOf\(top\)\.forEach\(e=> add\(e\.id, 'list1'/.test(app) && /list1PicksOf\(subId\)\.forEach\(e=> prop\(e\.id, 'list1'/.test(app) && /list1: \(\)=> TX\('ui\.ui37-src-claude'\)/.test(app), '4. the window shows them as "Claude\'s pick" on main and side maps');
ok(/CLAUDE_NEW\.list1/.test(fn('list1PicksOf')) && /"list1"\)/.test(rd('assemble_arena.py')) && rd('index.html').includes('concept-summit-tahr'), '4. baked into the page with CLAUDE_NEW');
ok(/CLAUDE_NEW\.list1/.test(app.slice(app.indexOf('const UI38_CONCEPTS'), app.indexOf('function ui38Concept('))), '4. the concepts are known to ui38Concept');

// ---- 5. docs ----
const md = rd('docs/balance/list1-2026-11-13.md');
ok(/## Gaps/.test(md) && /The Quiet Summit/.test(md) && /The Aerie Vault/.test(md) && /## Side maps whose Carried list shrank/.test(md), '5. the doc: gaps with picks, the Carried shrink');
ok(rd('docs/CHANGELOG.md').includes('LIST1'), '5. CHANGELOG entry near the top');
ok(rd('tests/run-all.sh').includes('tests/list1-2026-11-13.js'), '5. listed in run-all.sh');
const dec = J('docs/decisions.json'), di = (Array.isArray(dec) ? dec : dec.decisions || dec.items || []).filter(d => /^LIST1-/.test(d.id));
ok(di.length >= 1 && di.every(d => String(d.body || '').split(/\s+/).length < 100), '5. decisions LIST1-n, under 100 words');
console.log(`list1: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
