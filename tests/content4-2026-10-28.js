#!/usr/bin/env node
// 2026-10-28 (package CONTENT4): the map field effects (L2) and the map card pool proposal (L7). docs/balance/content4-2026-10-28.md.
//   1. the eleven maps carry their mapField, and fightRules puts it on every fight of that map (a fight's own rule wins, false switches it off);
//   2. every main and side map has a map-level field effect (shared by all its fights, or the board's Tundra-family Frigid), except the endless
//      dungeons and exactly one vanilla map in Maps 20-40: the Quiet Summit;
//   3. the before / after measures exist for every fight of the changed maps;
//   4. L7 is a proposal: the plan files and script exist and agree with the live pools, which are unchanged; no card was sent to awaiting by it;
//   5. the owner calls CONTENT4-1 .. 5 and the CHANGELOG entry.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(R(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const G = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, MAPS = G.CONQUEST_MAPS;

// ---- 1. mapField
const WANT = {mf: {undergrowth: true}, mq: {thunderstorm: true}, mu: {sporeCloud: true}, mn: {mirage: true, mirageAs: 'reflections'} /* BIOME3 (2026-12-06): Reflections, Mirage's rule under the side cave's name */, mh: {graspingBriars: true}, my: {canopy: true, field: 'rain'} /* ENG16 (2026-11-02, JJ18): + Spring Rain */,
  mi: {slippery: 30}, m9: {ashy: true}, mx: {sulphurFumes: true}, m23: {arrowSlits: true}, m24: {arrowSlits: true, bishopPath: true} /* ENG16 (2026-11-02, JJ18): + Bishop's Path */};
const fights = m=> m.nodes.filter(nd=> !/tutorial|raidboss/.test(nd.kind || '') && !nd.virtual);
const F3 = J('canonical/map-fields.json').maps;
Object.entries(WANT).forEach(([id, rules])=>{ const m = MAPS.find(x=> x.id === id);
  ok(m && JSON.stringify(m.mapField) === JSON.stringify(rules), `1. ${id} carries mapField ${JSON.stringify(rules)} (${m && JSON.stringify(m.mapField)})`);
  // 2026-12-03 (TESTFIX24): FIELD3 (owner FIELD3-1 a, 12-01): a fight canonical/map-fields.json lists plays its file's fields (over mapField); tests/eng16 checks the pools
  if(m) fights(m).filter(nd=> !((F3[id] || {}).fights || {})[nd.key]).forEach(nd=>{ const r = G.fightRules(id, nd); Object.entries(rules).forEach(([k, v])=> ok(r[k] === ((nd.rules || {})[k] != null ? nd.rules[k] : v), `1. ${id} ${nd.key}: ${k} is on`)); }); });
ok(MAPS.filter(m=> m.mapField).length === Object.keys(WANT).length + 3 /* 2026-10-28 (BAL7, CONTENT4-4): + the Tundra family's Frigid (mt, m6, m22: field frozen) */ + 10 /* ENG16 (2026-11-02, JJ18): mo ml mk m7 md m3 mv ms m4 mz (tests/eng16-2026-11-02.js) */ + 4 /* 2026-12-05 (BIOME2-B): the Waterfall Gorge, Bamboo Forest, Jungle River and Ice Floes each carry one */ + 3 /* BIOME3 (2026-12-06): Smugglers' Grotto's Cove Tide, Murgle Mayhem's Frog Chorus, the Long Burrow's Burrow Dust */ + 5 /* 2026-12-16 (TESTDEBT2): MAPS2's new maps mtg mrf mdd msf msn (12-12) */ + 11 /* and MAPS3's mfs mtp msr mcq mbs mdv mtr mbc mkf mbk mfj (12-13) */, '1. no other map carries a mapField');
// 2026-12-03 (TESTFIX24): FIELD3 lists every Morel Hollow fight (its file's fields win), so the example is Volcano Lair, a map FIELD3 does not list
{ const m = MAPS.find(x=> x.id === 'mx'), nd = Object.assign({}, fights(m)[0], {rules: {sulphurFumes: false}});
  ok(!F3.mx && G.fightRules('mx', nd).sulphurFumes === false, "1. a fight's own rule wins (false switches the map's effect off)"); }
ok(/\.mapField; if\(mf\) Object\.keys\(mf\)\.forEach\(k=>\{ if\(r\[k\] == null\) r\[k\] = mf\[k\]; \}\)/.test(R('arena_app.js')), '1. fightRules reads mapField, the fight first');

// ---- 2. every map has a map-level field effect but the endless dungeons and the Quiet Summit
const FIELD2 = 'landslide consternation crushingDepths rookRow bishopPath mirage canopy undergrowth tallGrass slippery glassStorm hail lavaSpout leylines1 leylines2 leylines3 haunted sulphurFumes ashRain ashy arrowSlits psychicDampener awash quietContemplation sporeCloud thunderstorm tangledRoots graspingBriars fogOfWar wildfire windfall seasons'.split(' ');
function keysOf(r){ const k = new Set();
  if(r.volcano || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null) k.add('volcano'); else if(Number(r.eruption) > 0) k.add('scorched');
  if(r.wind || r.sandstorm || r.glassStorm) k.add('wind'); if(r.dark) k.add('dark'); if(r.cloudy) k.add('cloudy'); if(r.misty) k.add('misty'); if(r.phase === 'night') k.add('night');
  if(r.twilight) k.add('twilight'); if(r.permaTide) k.add('permaTide'); if(r.swampFever) k.add('swampFever'); if(r.freezing) k.add('freezing'); if(r.sandstorm) k.add('sandstorm');
  if(r.tide || r.highTide || r.tideSpout) k.add('tide'); if(r.frostWait || r.frostCount || r.frostbite) k.add('frost'); if(r.field) k.add('field:' + r.field); if(r.firstBlood) k.add('firstBlood');
  FIELD2.forEach(f=>{ if(r[f]) k.add(f); });
  if((r.phase === 'cycle' || r.phase === 'nightFirst') && (Number(r.phaseDay) > 0 || Number(r.phaseNight) > 0) && Number(r.phaseDay) !== Number(r.phaseNight)) k.add('glow');
  return k; }
const KIND5 = (()=>{ const m = /const MAP_KIND = (\{[^}]*\})/.exec(R('bramblewood-shaders.js')); const o = m ? Function('return ' + m[1].replace(/\/\*[^]*?\*\//g, ''))() : {}; return new Set(Object.keys(o).filter(k=> o[k] === 5)); })();
ok(['m6', 'mt', 'm22'].every(id=> KIND5.has(id)), '2. the Tundra-family maps get the board\'s Frigid (MAP_KIND 5)');
const ENDLESS = new Set(['mm', 'muc', 'mlb']), none = [];
// 2026-12-03 (TESTFIX24): FIELD3 (owner FIELD3-1 a) gives each map it lists a pool of 3-4 fields in changing pairs (the Quiet Summit too), so a listed
// map's field set is its pool (tests/eng16 checks them unique), not a field every fight shares; the maps FIELD3 does not list keep the shared-field rule
ok(Object.values(F3).every(x=> (x.pool && x.pool.length >= 1) || x.pending), '2. every FIELD3 map has a field pool (or is marked pending)'); // 2026-12-16 (TESTDEBT2): MAPS2's Caravan Market (mcm) is a placeholder map the file marks pending, as tests/field4 reads it
MAPS.forEach(m=>{ const f = fights(m); if(!f.length || ENDLESS.has(m.id)) return; if(KIND5.has(m.id) || F3[m.id]) return;
  const sets = f.map(nd=> keysOf(G.fightRules(m.id, nd))), shared = [...sets[0]].filter(k=> sets.every(s=> s.has(k)));
  if(!shared.length) none.push(m.id); });
ok(JSON.stringify(none) === '[]', `2. every map FIELD3 does not list has a map-level field effect (the Quiet Summit has its FIELD3 pool) (${none.join(', ')})`);
ok(G.mapNumberOf('m21') >= 20 && G.mapNumberOf('m21') <= 40, '2. and it sits in Maps 20-40');

// ---- 3. the measures
{ const rd = f=> R(f).trim().split('\n').map(l=> JSON.parse(l)), b = rd('docs/balance/skirmish-pass-content4-l2-before.jsonl'), a = rd('docs/balance/skirmish-pass-content4-l2-after.jsonl');
  Object.keys(WANT).forEach(id=>{ const m = MAPS.find(x=> x.id === id); fights(m).filter(nd=> !(id === 'mi' && ['17-A-5', '17-A-6', '17-A-7'].includes(nd.key)) /* 2026-12-05 (BIOME2-B): the Ice Hollow's new fights were never in the 10-28 measure */).forEach(nd=>{
    ok(b.some(x=> x.map === id && x.key === nd.key && x.games === 40) && a.some(x=> x.map === id && x.key === nd.key && x.games === 40), `3. ${id} ${nd.key} measured before and after (40 games)`); }); }); }

// ---- 4. L7 is a proposal
const { listAdded, withListMoves } = require('./lib/redesign.js');
// 2026-11-18 (TESTFIX): BOLT2 (owner 11-17 17:32) moved Archerfish from the Uncommons list to Map 21 and took Fire Salamander off it
const BOLT2_ON = { m21: 'archerfish' }, BOLT2_OFF = { muc: ['archerfish', 'fire-salamander'] };
{ const plan = J('docs/balance/content4-map-pools-plan-2026-10-28.json'), pools = J('canonical/map-pools.json').maps, cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
  ok(fs.existsSync(path.join(ROOT, 'docs/balance/content4-map-pools-trim-2026-10-28.js')) && fs.existsSync(path.join(ROOT, 'docs/balance/content4-map-pools-apply-2026-10-28.py')) && fs.existsSync(path.join(ROOT, 'docs/balance/content4-map-pools-plan-2026-10-28-keeppro.json')), '4. the script, the apply step and both plans exist');
  // 2026-10-28 APPLY1: lists follow THEME2 (owner 23:05). The lists THEME2 rewrote are its proposal now (main map: the proposal; submap: the
  // proposal minus the parent's MAP cards, tools/apply1_theme2_2026_10_28.py); L7 stays not applied, and the lists THEME2 kept are L7's "before".
  const T2 = Object.fromEntries(J('docs/balance/theme2-proposal-2026-10-28.json').maps.filter(m=> !m.skipped).map(m=> [m.key, m])), T3 = Object.fromEntries(Object.entries(JSON.parse(require('fs').readFileSync(require('path').join(ROOT, 'canonical', 'map-review.json'), 'utf8')).maps).map(([k, e])=> [k, e.chosen.map(c=> c.id)]));
  // 2026-12-03 (TESTFIX24): MAPORDER1-D's CARDMAP1 lists (owner CARDMAP1-1 a, 11-30) replaced the 11-13 lists on Maps 0-40; a list CARDMAP1 records
  // is checked against it by tests/list1-2026-11-13.js, and the LIST1 / THEME3 expectations bind the rest
  const CM1 = J('docs/design/cardmap1-2026-11-30.json'), CM1IDS = new Set(); for(let q = 0; q <= 40; q++) CM1IDS.add(CM1[q].mapId); Object.entries(CM1.sideMaps).filter(([, x])=> x.cards).forEach(([q])=> CM1IDS.add(q));
  Object.entries(plan.lists).forEach(([k, L])=>{ if(CM1IDS.has(L.sub || L.map)) return; const live = L.sub ? (pools[L.map].submaps || {})[L.sub] : pools[L.map].cards;
    const t2 = T2[L.sub || L.map];
    // 2026-10-29 LISTFIX1 (decision APPLY1-1): a submap stores its whole proposal (a submap fight reads only its own list + SPECIAL)
    // 2026-10-29 THEME3: lists follow the owner's 23:35/00:10 notes: the expected list is THEME3's (canonical/map-review.json `chosen`, written by tools/theme3_2026_10_29.py with the file), THEME2's where THEME3 has none
    // 2026-10-29 RELFIX3: each map's boss card (Heroic / Unique, over the rarest its fights may hold) moved from MAP to SPECIAL (tools/opt/relfix3_boss_special_2026_10_29.py)
    const RELFIX3_BOSS = {mb:'old-shell', mc:'the-gannet-queen', m2:'drowned-matriarch', mw:'old-snapjaw', m8:'heron-hag', m4:'echo-matriarch', m7:'reef-admiral', m5:'pride-queen', m6:'wolfsbane-alpha', m3:'yeti-chieftain', m23:'triumvirate'};
    // 2026-11-12 (TESTFIX1): SKIR3 rebuilt Maps 0-21 and the side lists from the owner's 11-12 picks under the unique-card limits (docs/balance/skir3/lists-2026-11-12.json, `main` / `side` `list`);
    // that record is the expectation where it has the list (THEME3's / THEME2's stays for the rest), and a main map's list is also checked against the owner's Yes picks (+ SKIR3's three adds)
    const S3 = J('docs/balance/skir3/lists-2026-11-12.json'), s3r = L.sub ? S3.side[L.sub] : S3.main[L.map], PK = J('docs/design/map-picks-owner-2026-11-13.json').maps;
    // 2026-11-13 (SIDE2, TESTFIX1's way): LIST1 folded the owner's 11-13 picks into the lists (docs/balance/list1/fold-2026-11-13.json, no cuts): where its
    // record has the map, the expectation is LIST1's (a side map: his Yes + the kept Carried cards; a main map: SKIR3's list less LIST1's drops plus its
    // adds), compared as a set; the Yes check reads his 11-13 picks (docs/design/map-picks-owner-2026-11-13.json, LIST1's file of them)
    const L1 = J('docs/balance/list1/fold-2026-11-13.json'), l1 = L.sub ? L1.side[L.sub] : L1.main[L.map], sameSet = (a, b)=> JSON.stringify([...new Set(a)].sort()) === JSON.stringify([...new Set(b)].sort());
    // 2026-11-18 (TESTFIX): + FOLD6's list moves and CONTENT13's cards (OWN-1117-3), tests/lib/redesign.js
    if(!L.sub && PK[L.map]) ok(live && live.every(id=> PK[L.map].yes.includes(id) || ['barrel-cactus', 'planarian-splitter', 'nutria-reedcutter'].includes(id) || listAdded(L.map, id) || BOLT2_ON[L.map] === id), `4. ${L.map}: every listed card is one of the owner's 11-13 Yes picks (or a SKIR3 add)`);
    // 2026-12-18 (TESTFIX1218C): MAPS4060-DATA1 (12-18) re-wrote the Map 41-49 lists as whole entries (docs/design/maps4060-lists-41-49-2026-12-18.json,
    // `mapPools`, reasons in `perMap`); where that record has the list it is the expectation, compared as a set
    const M4 = J('docs/design/maps4060-lists-41-49-2026-12-18.json'), m4 = !L.sub && M4.mapPools[L.map];
    // 2026-12-24 (TESTDEBT5): + the later dated moves MAPRM2 (12-24) logs on those maps (tests/lib/maprm2.js moves)
    const m4Now = m4 && require('./lib/maprm2.js').moves(J('canonical/map-pools.json')._changes).filter(([, , m])=> m === L.map).reduce((acc, [op, id])=> op === 'drop' ? acc.filter(x=> x !== id) : acc.includes(id) ? acc : acc.concat(id), m4.cards.slice());
    if(m4){ ok(live && sameSet(live, m4Now), `4. ${k}: the live list is MAPS4060-DATA1's, with MAPRM2's moves (${live && live.length} vs ${m4Now.length})`); return; }
    if(t2 && l1){ const want1 = L.sub ? l1.ownerYes.concat(l1.keptCarried) : ((s3r && s3r.list) || []).filter(id=> !(l1.dropped || []).includes(id)).concat(l1.added || []);
      ok(live && sameSet(live, withListMoves(L.map, L.sub, want1, live).concat(BOLT2_ON[L.sub || L.map] && live.includes(BOLT2_ON[L.sub || L.map]) ? [BOLT2_ON[L.sub || L.map]] : [])), `4. ${k}: the live list is LIST1's (the owner's 11-13 picks; ${live && live.length} vs ${new Set(want1).size})`); return; }
    if(t2){ const want = ((s3r && s3r.list) || (T3[L.sub || L.map]) || t2.proposed).filter(id=> L.sub || RELFIX3_BOSS[L.map] !== id || !(pools[L.map].special || []).includes(id));
      // 2026-11-04 (TESTFIX1): CONTENT8 (2026-11-02, owner 21:12, CONTENT7-1 / KK17) placed new sea cards on four lists after THEME3; they are not THEME3's to list
      const c8 = id=> /package CONTENT8, owner 21:12, CONTENT7-1 \/ KK17\): placed on the /.test((by[id] || {}).creatorNote || ''), liveT = live && live.filter(id=> !c8(id));
      // 2026-11-05 (CONTENT10): map-review.json now lists CONTENT8's placements too (so the Map cards window counts them); they stay aside here
      const wantT = withListMoves(L.map, L.sub, want, live).filter(id=> !c8(id));
      // 2026-12-03 (TESTFIX24): MAPEXEC1 (owner 11-25 00:22) moved cards onto Maps 23-24's lists (docs/design/mapexec1-ops-2026-11-25.json); its ops apply, compared as a set
      const key = L.sub || L.map, MX = J('docs/design/mapexec1-ops-2026-11-25.json'), mxOps = (Array.isArray(MX) ? MX : MX.ops).filter(x=> x.map === key || x.to === key), mx = wantT.slice();
      mxOps.forEach(x=>{ if(x.map === key && (x.kind === 'move' || x.kind === 'drop') && mx.includes(x.card)) mx.splice(mx.indexOf(x.card), 1); if(((x.kind === 'move' && x.to === key) || (x.kind === 'add' && x.map === key)) && !mx.includes(x.card)) mx.push(x.card); });
      ok(live && (JSON.stringify(liveT) === JSON.stringify(wantT) || (mxOps.length && sameSet(liveT, mx))), `4. ${k}: the live list is THEME3's (THEME2's where THEME3 has none; MAPEXEC1's moves; ${liveT && liveT.length} vs ${(mxOps.length ? mx : wantT).length}, CONTENT8's placements aside)`); return; }
    // 2026-12-18 (TESTFIX1218C): MAPS4060-DATA1 took six Maps 41-49 own cards off the Undercroft (`undercroftDrop`, its `why`: first listed on their own map)
    const off = (BOLT2_OFF[L.sub || L.map] || []).concat(L.sub && M4.undercroftDrop.from === `maps.${L.map}.submaps.${L.sub}` ? M4.undercroftDrop.remove : []);
    ok(live && live.length + off.filter(id=> !live.includes(id)).length === L.before, `4. ${k}: the live pool is the plan's "before" (${live && live.length} vs ${L.before}, BOLT2's and MAPS4060-DATA1's drops aside): not applied`);
    if(!L.skipped){ ok(L.afterNew <= Math.max(7, L.keptNew.filter(s=> / \(/.test(s)).length), `4. ${k}: new cards capped (${L.afterNew})`);
      ok(L.keep.every(id=> live.includes(id) || (L.addedOld || []).includes(id)), `4. ${k}: the plan keeps only cards of its list (or carried deck cards)`); } });
  ok(plan.awaiting.every(a=> by[a.id] && !by[a.id].awaitingSource && by[a.id].source), '4. none of the plan\'s cards was sent to awaiting (nothing applied)');
  ok(plan.summary.awaiting === plan.awaiting.length && plan.awaiting.length > 0, `4. the plan names the cards that would wait (${plan.awaiting.length})`); }

// ---- 5. decisions and changelog
{ const d = J('docs/decisions.json').items, ids = ['CONTENT4-1', 'CONTENT4-2', 'CONTENT4-3', 'CONTENT4-4', 'CONTENT4-5'];
  // 2026-10-28 (RELFIX2): CONTENT4-1 was re-opened (owner 16:43) as YET with new options and a proposal as its default, which is not one of the options' wording; a re-opened call needs options and a default, a filled one its default among the options
  ids.forEach(id=>{ const x = d.find(y=> y.id === id); ok(x && (x.status === 'YET' || (x.status === 'DONE' && x.outcome)) /* 2026-10-28 (BAL7): the calls were filled (owner 10-26 23:33) */ && x.options && (x.options.includes(x.default) || (x.status === 'YET' && x.options.length >= 2 && x.default)), `5. ${id} is an open owner call with its default among the options (or a re-opened call with options)`); });
  ok(/^## 2026-10-28 \(package CONTENT4/m.test(R('docs/CHANGELOG.md')), '5. the CHANGELOG entry');
  ok(fs.existsSync(path.join(ROOT, 'docs/balance/content4-2026-10-28.md')), '5. the report'); }

console.log(`content4-2026-10-28: ${n - fail}/${n} ok`);
process.exit(fail ? 1 : 0);
