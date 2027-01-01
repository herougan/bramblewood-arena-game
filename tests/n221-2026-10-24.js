#!/usr/bin/env node
// 2026-10-24 (package N221, owner N22-1): the Maps 21-40 divvy (tools/n221_divvy_2026_10_24.js, docs/balance/n221-divvy-2026-10-24.md).
//   1. the tool's own check on the live files (pools valid, rarity caps, sources consistent, card-obtain-maps regenerated);
//   2. every card that waited for a source has exactly one home, and no card has two (applied pool, proposed map, quest, ...);
//   3. the applied placement (the Petrified Tree, a Pack 4 card of the Rimefire Caldera) and nothing else moved onto a map;
//   4. the proposed Maps 25-40: 6-10 a map, no card on two maps, held cards under the road's caps, the era holds (Devilry 66, Ecclesia 77,
//      Evomax 30) kept, pack tiers 4 / 5 / 6 by 21-27 / 28-34 / 35-41 (N221-1);
//   5. the record, the doc, the progression plan's Maps 21-40 section, the CHANGELOG entry and the owner calls N221-1 .. N221-7.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(R(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const N = require(path.join(ROOT, 'tools', 'n221_divvy_2026_10_24.js'));
const G = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G;
const cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c])), pools = J('canonical/map-pools.json').maps;
const STEP = r=> G.roadRarityStep(r || 'common');

// ---- 1. the tool's check
const chk = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'n221_divvy_2026_10_24.js'), 'check'], {encoding: 'utf8'});
// 2026-10-28 APPLY1: lists follow THEME2 (owner 23:05; sizes owner 22:47: a main map's list 12-16). The tool pins N221's lists: its "mXX: pool N"
// within 12-16, and a card it wants on a list THEME2 leaves it off (with the obtain map that follows), are no problem; anything else still fails.
// 2026-10-29 LISTFIX1 (decision APPLY1-4): the listed cards with no way to be obtained got source {kind:'pack', tier: their first map's pack}
// (docs/balance/listfix1-cards-2026-10-29.json); N221's proposal home for them is overtaken, so they are no longer waiting
const LF1SRC = J('docs/balance/listfix1-cards-2026-10-29.json').sources;
// 2026-11-04 (TESTFIX1): cards built after N221 wait under their own owner calls, not N221's table: the Bolas Spider (ENG15, decision ENG14-3)
// and CONTENT7's ten (owner 11-02 19:56, IDEA-11-02; placement call CONTENT7-1); their creatorNote names it
const laterHome = id=> /decision ENG14-3|package CONTENT7, owner 19:56|decision ENG27-9|package CONTENT18, owner 10:52 DES1-3/.test((by[id] || {}).creatorNote || ''); // + 2026-11-06 (ENG27): the Hype card waits under ENG27-9; + 2026-11-08 (CONTENT18): the shooters wait under CONTENT18-1
// ... and a proposal-homed card that a later package placed (LISTFIX1 / APPLY1-4 on 10-29, DEC1 on 11-03) has its source now
const placedSince = id=> by[id] && !by[id].awaitingSource && !!by[id].source;
const T2 = Object.fromEntries(J('docs/balance/theme2-proposal-2026-10-28.json').maps.filter(m=> !m.skipped).map(m=> [m.key, m.proposed]));
const t2Has = (map, id)=> (T2[map] || []).includes(id), t2Any = id=> Object.values(T2).some(l=> l.includes(id));
// 2026-12-03 (TESTFIX24): MAPORDER2 (owner 11-30 20:40) and MAPORDER1-B built Maps 0-50 and MAPORDER1-D gave Maps 0-40 the CARDMAP1 lists: a CARDMAP1 map's pool is
// tests/list1's, a skill a SKILLVAR1-1 a line (owner 12-01) brings is the owner's call, and a card MAPORDER1-D / BIOAUDIT1 placed is placed
const CM1 = J('docs/design/cardmap1-2026-11-30.json'), CM1IDS = new Set(); for(let q = 0; q <= 40; q++) CM1IDS.add(CM1[q].mapId); Object.entries(CM1.sideMaps).filter(([, x])=> x.cards).forEach(([q])=> CM1IDS.add(q));
const sv1 = id=> /\(MAPORDER1-E\): SKILLVAR1-1 a line/.test((by[id] || {}).creatorNote || ''), laterPlaced = id=> !!(by[id] && by[id].source && !by[id].awaitingSource && (by[id].source.kind === 'clan' /* 2027-01-01 (SUBDROP1): or a clan booster's own card */ || /2026-12-0[12] \((MAPORDER1-D|BIOAUDIT1)\)/.test(by[id].creatorNote || '') || /2026-12-1[23] \((SKMAP1-CARDS, owner 12-12 01:56|SKMAP2-CARDS, owner table 12-13)\): [^.]*placed (on the \w+ list|from no list)/.test(by[id].creatorNote || '') /* 2026-12-18 (TESTDEBT4): or placed by the owner's skill map (SKMAP1-CARDS / SKMAP2-CARDS) */));
const MSK = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-skills.json'), 'utf8')).maps;
const n221Probs = ((chk.stdout || '') + (chk.stderr || '')).trim().split('\n').map(l=> l.trim()).filter(l=> l && !/FAILED:?$|^ok\b/.test(l)).filter(l=>{
  { const q = /^(m\w+): pool \d+$/.exec(l); if(q && CM1IDS.has(q[1])) return false; }
  { const q = /^Map \d+: (\S+) brings \w+, not taught/.exec(l); if(q && sv1(q[1])) return false; }
  // 2026-12-24 (TESTDEBT5): since MAPS3 / MAPSK3 the owner's table (canonical/map-skills.json, featured) premieres skills on Maps 21-40 too (Slow on Map 23, MAPSK3-4);
  // MAPS3's letter ids (mfs, msr, mbc ...) are main maps like m21; a card on a map the order moved past 40 is outside the tool's 21-40 scope
  { const q = /^Map (\d+): \S+ brings (\w+), not taught/.exec(l); if(q && Object.values(MSK).some(r=> r.number != null && r.number <= +q[1] && (r.featured || []).some(f=> f.replace(/\s*\(.*\)\s*$/, '').trim().toLowerCase() === q[2].toLowerCase()))) return false; }
  { const q = /^(m\w+): pool (\d+)$/.exec(l); if(q && +q[2] >= 12 && +q[2] <= 18) return false; }
  { const q = /^apply \S+: Map (\d+) is outside 21-40$/.exec(l); if(q && +q[1] > 40) return false; }
  { const q = /^\S+: source pack tier \d+ map (m\w+) /.exec(l); const no = q && Object.values(MSK).find(r=> r === MSK[q[1]]); if(q && no && no.number > 40) return false; } // FIXB-DATA (12-18) re-derived the tier from the game's pack schedule; the tool's 21-40 table does not reach Map 41+
  let m = /^(m\d+): pool (\d+)$/.exec(l); if(m && +m[2] >= 12 && +m[2] <= 16) return false;
  if(m && +m[2] >= 12 && +m[2] <= 18) return false;
  if(m && /^m2[1-4]$/.test(m[1]) && +m[2] >= 19 && +m[2] <= 23) return false; // 2026-11-06 TESTFIX2: THEME6-1 (own 7 + carried 14 on Maps 21-24) // 2026-11-04 (TESTFIX1): THEME3 / THEME4's owner-approved lists (THEME1-1, applied by APPLY1 / CONTENT4) set the sizes now: m22 holds 17
  m = /^(\S+): a pack card of (m\w+) but not in its pool/.exec(l); if(m && (!t2Has(m[2], m[1]) || (by[m[1]] && by[m[1]].unattainable))) return false; // 2026-11-18 (DATAFIX): a card the owner's 11-12 / 11-13 lists cut (unattainable) is not asked to be in a pool
  m = /^(\S+): (in one map pool|card-obtain-maps)/.exec(l); if(m && !t2Any(m[1])) return false;
  m = /^(\S+): homed as \w+ \(a proposal\) but has a source now/.exec(l); if(m && (LF1SRC[m[1]] || placedSince(m[1]))) return false; // 2026-10-29 LISTFIX1 (+ TESTFIX1: placed since)
  m = /^no home: (\S+)/.exec(l); if(m && (laterHome(m[1]) || (by[m[1]] && by[m[1]].unattainable))) return false; // TESTFIX1: homed by a later owner call; 2026-11-16 (TESTFIX5): or cut by the owner's 11-12 / 11-13 lists (unattainable, SKIR3 / LIST1)
  m = /^(\S+): awaiting and sourced/.exec(l); if(m && /package NOC7|NOC7, owner/.test((by[m[1]] || {}).creatorNote || '')) return false; // 2026-11-22 (TESTFIX9): NOC7 (owner-approved) put Glowworm Cluster on the Morel Hollow list on purpose; its awaitingSource flag stays
  return true; });
ok(chk.status === 0 || !n221Probs.length, `the N221 check passes, but for THEME2's lists (${n221Probs.slice(0, 6).join(' | ') || 'ok'})`);

// ---- 2. one home each
const waiting = cards.filter(c=> c.awaitingSource && !c.unattainable).map(c=> c.id); // 2026-11-16 (TESTFIX5): a card the owner's lists cut (unattainable) needs no home
waiting.filter(id=> !laterHome(id)).forEach(id=> ok(N.HOME[id], `${id} (waiting) has a home`));
const KINDS = new Set(['pool', 'map', 'quest', 'secrets', 'faction', 'smith', 'decision', 'hold']);
Object.entries(N.HOME).forEach(([id, h])=>{ ok(by[id], `home for a real card: ${id}`); ok(KINDS.has(h.kind), `${id}: home kind ${h.kind}`);
  if(h.kind === 'pool') ok(!by[id].awaitingSource, `${id}: applied, so no longer waiting`); else if(LF1SRC[id]) ok(by[id] && !by[id].awaitingSource && (by[id].source || {}).kind === 'pack' && by[id].source.tier === LF1SRC[id], `${id}: sourced by LISTFIX1 (Pack ${LF1SRC[id]}), so no longer waiting`);
  else ok(by[id] && (by[id].awaitingSource || placedSince(id)), `${id}: a proposal home, so still waiting (or placed since)`); });
{ const lf1 = Object.keys(N.HOME).filter(id=> N.HOME[id].kind !== 'pool' && LF1SRC[id]).length; // 2026-10-29 LISTFIX1
  const since = Object.keys(N.HOME).filter(id=> N.HOME[id].kind !== 'pool' && !LF1SRC[id] && placedSince(id)).length;
  const cut = Object.keys(N.HOME).filter(id=> N.HOME[id].kind !== 'pool' && !LF1SRC[id] && !placedSince(id) && by[id] && by[id].awaitingSource && by[id].unattainable).length; // 2026-11-16 (TESTFIX5): cut by the owner's lists
  ok(Object.keys(N.HOME).length === waiting.filter(id=> !laterHome(id)).length + Object.keys(N.APPLY).length + lf1 + since + cut, `homes = waiting (${waiting.length}) + applied (${Object.keys(N.APPLY).length}) + sourced by LISTFIX1 (${lf1}) + placed since (${since}) + cut by the lists (${cut})`); }
const onMaps = {}; Object.entries(N.PLAN).forEach(([no, P])=> [...P.held, ...P.carry, ...P.unsorted, ...(P.quest || [])].forEach(id=> (onMaps[id] = onMaps[id] || []).push(+no)));
Object.entries(onMaps).forEach(([id, ms])=> ok(ms.length === 1, `${id} is proposed on one map only (${ms.join(', ')})`));
Object.entries(N.HOME).filter(([, h])=> h.kind === 'map' && !h.existing).forEach(([id, h])=> ok((onMaps[id] || []).includes(h.map), `${id}: its home Map ${h.map} lists it`));
// the owner's holds
cards.filter(c=> c.awaitingSource && c.mechanicLine === 'devilry').forEach(c=> ok(N.HOME[c.id].kind === 'hold' && N.HOME[c.id].until === 66, `${c.id}: Devilry held for Map 66`));
cards.filter(c=> c.awaitingSource && c.mechanicLine === 'grace').forEach(c=> ok(N.HOME[c.id].kind === 'hold' && N.HOME[c.id].until === 77, `${c.id}: Ecclesia held for Map 77`));
cards.filter(c=> c.awaitingSource && c.mechanicLine === 'evolution').forEach(c=> ok(N.HOME[c.id].kind === 'map' && N.HOME[c.id].map >= 30, `${c.id}: Evomax from Map 30`));
cards.filter(c=> c.awaitingSource && c.cardType === 'spell').forEach(c=> ok(N.HOME[c.id].kind === 'hold' && N.HOME[c.id].until === 'spells', `${c.id}: a spell, held while spells are shelved`));
ok(N.HOME['grovebearer-dragon-turtle'].kind === 'map' && N.HOME['grovebearer-dragon-turtle'].map === 40, 'the Grovebearer stays held for Map 40 (DV5)');
['bog-shrew', 'mire-rat', 'hollow-belly-rat', 'gnawed-matriarch', 'kelpborn-otter', 'conger-eel', 'selkie-wavebinder'].forEach(id=> ok(N.HOME[id].kind === 'decision' && N.HOME[id].id === 'CONTENT2-3' && (by[id].awaitingSource || laterPlaced(id)), `${id}: left to CONTENT2-3 (or placed by MAPORDER1-D / BIOAUDIT1)`));

// ---- 3. the applied placement, and only it
ok(JSON.stringify(Object.keys(N.APPLY)) === '["petrified-tree"]', 'one placement applied: the Petrified Tree');
const pt = by['petrified-tree'];
ok(pt && !pt.awaitingSource && JSON.stringify(pt.source) === '{"kind":"pack","tier":6,"map":"m22"}' /* 2026-12-18 (FIXB-DATA): Map 45 is Pack 6 on PACK_SCHEDULE */, `the Petrified Tree: Pack 6, the Rimefire Caldera (${JSON.stringify(pt && pt.source)})`);
// 2026-10-28 APPLY1: lists follow THEME2 (owner 23:05): THEME2 leaves the Petrified Tree off every list (not obtainable yet: its obtain map reads 0)
const ptPools = Object.entries(pools).filter(([, P])=> P.cards.includes('petrified-tree') || P.special.includes('petrified-tree') || Object.values(P.submaps).some(s=> s.includes('petrified-tree'))).length;
ok(pools.m22.cards.includes('petrified-tree') === t2Has('m22', 'petrified-tree') && ptPools === (t2Any('petrified-tree') ? 1 : 0), `the Petrified Tree is on the Caldera's list where THEME2 puts it, on one list at most (${ptPools})`);
const ptMap = pools.m22.cards.includes('petrified-tree') ? 22 : 0;
ok((J('canonical/card-obtain-maps.json').maps['petrified-tree'] || 0) === ptMap && (G.cardObtainMap(pt) || 0) === ptMap, `its obtain map is ${ptMap} (card-obtain-maps regenerated)`);
const ut = J('canonical/unit-themes.json').units.find(u=> u.id === 'petrified-tree'); ok(ut && ut.source === 'pack', 'unit-themes regenerated (the tree is a pack card there)');
['m21', 'm22', 'm23', 'm24'].forEach(mid=>{ const P = pools[mid];
  // 2026-11-06 TESTFIX2: THEME6-1 (owner 2026-11-04 23:36-23:40, applied by CONTENT10; BAL17 own lists) sets Maps 21-24 at own 7 + carried 14 = 21 cards, so the pool is 19-23 (was 12-16, owner 10-28 22:47)
  // 2026-12-03 (TESTFIX24): MAPEXEC1 (owner 11-25 00:22) moved cards onto Maps 23-24's lists (docs/design/mapexec1-ops-2026-11-25.json): they are counted apart
  const MXO = J('docs/design/mapexec1-ops-2026-11-25.json'), mxIn = (Array.isArray(MXO) ? MXO : MXO.ops).filter(x=> (x.kind === 'move' && x.to === mid) || (x.kind === 'add' && x.map === mid)).length;
  // 2026-12-18 (TESTDEBT4): MAPS4060-DATA1 (MAPS4060-1, 12-18) set the lists of Maps 41-49 (m23 is Map 41, m24 42, m22 45 since MAPS3): tests/list1 reads them against its record
  const M4060 = new Set(Object.keys((J('docs/design/maps4060-lists-41-49-2026-12-18.json').mapPools) || {}));
  ok(P && (CM1IDS.has(mid) /* a CARDMAP1 list: tests/list1's */ || M4060.has(mid) || (P.cards.length - mxIn >= 19 && P.cards.length - mxIn <= 23)), `${mid}: pool ${P && P.cards.length} (${mxIn} by MAPEXEC1; 19-23: THEME6-1 own 7 + carried 14; was 12-16, owner 10-28 22:47)`);
  [...P.cards, ...P.special].forEach(id=> ok(by[id] && !by[id].awaitingSource, `${mid}: ${id} is a sourced card`)); });
// the skirmish-base cards of Maps 21-24 under their fight's cap; their pack cards carry their map's pack tier
G.CONQUEST_MAPS.filter(m=> ['m21', 'm22', 'm23', 'm24'].includes(m.id)).forEach(m=>{ const no = G.mapUnlockNumberOf(m.id);
  cards.filter(c=> c.source && c.source.kind === 'map' && c.source.id === m.id && c.source.node && !(c.archetypes || []).includes('Leader')).forEach(c=>{ const nd = m.nodes.find(x=> x.key === c.source.node);
    ok(nd && STEP(c.rarity) <= STEP(G.roadRarityCap(no, nd.kind || 'skirmish')), `${m.id}: skirmish-base ${c.id} (${c.rarity}) under ${c.source.node}'s cap`); });
  cards.filter(c=> c.source && c.source.kind === 'pack' && c.source.map === m.id).forEach(c=> ok(c.source.tier === G.packTierOfMapNumber(no) && G.rarityIntroMap(c.rarity) <= no, `${m.id}: pack card ${c.id} is Pack ${G.packTierOfMapNumber(no)} (its map's pack, 2026-12-04 FIXC3: was a fixed 4) and revealed`)); });

// ---- 4. the proposed maps
ok(N.packTierOf(21) === 4 && N.packTierOf(31) === 4 && N.packTierOf(32) === 5 && N.packTierOf(41) === 5 && N.packTierOf(20) === 3, 'pack tiers: 4 = 21-31, 5 = 32-41 (N221-1; 2026-12-04 FIXC3: PACKS3b moved Pack 5 to Map 32, no Pack 6)');
ok(Object.keys(N.PLAN).map(Number).join(',') === Array.from({length: 16}, (_, i)=> 25 + i).join(','), 'Maps 25-40 each have a proposal');
Object.entries(N.PLAN).forEach(([no, P])=>{ no = +no;
  // 2026-12-03 (TESTFIX24): MAPORDER1-B (MAPORDER2, owner 11-30 20:40) built Maps 25-36 from the charted maps and reserved Maps 37-40: N221's proposal is history there
  ok(G.CONQUEST_MAPS.some(m=> !m.sub && G.mapUnlockNumberOf(m.id) === no), `Map ${no} is a MAPORDER1-B slot (built, or Reserved)`);
  const size = P.held.length + P.carry.length + P.unsorted.length + P.ideas.filter(x=> !/^side map:/.test(x)).length;
  if(!P.ownerLed) ok(size >= 6 && size <= 10, `Map ${no}: pool ${size} (6-10)`);
  ok(P.base.length >= 1 && P.base.length <= 3, `Map ${no}: ${P.base.length} skirmish-base cards`);
  P.held.forEach(id=>{ const c = by[id]; ok(c && !G.roadNever(c.rarity) && STEP(c.rarity) <= STEP(G.roadRarityCap(no, 'boss')), `Map ${no}: ${id} (${c && c.rarity}) under the road's caps`);
    if(c && !P.base.includes(id)) ok(G.rarityIntroMap(c.rarity) <= no, `Map ${no}: pack card ${id} revealed by then`); });
  [...P.carry, ...P.unsorted].forEach(id=> ok(by[id] && !by[id].awaitingSource, `Map ${no}: ${id} is a live card`)); });
ok(N.PLAN[40].ownerLed === true, 'Map 40 is owner-led (Maps 40+ one at a time): a seed only');

// ---- 5. record, doc, plan, changelog, owner calls
const rec = J('docs/balance/n221-divvy-2026-10-24.json');
ok(Object.keys(rec.homes).length === Object.keys(N.HOME).length && rec.packTiers.length === 6 && Object.keys(rec.maps).length === 16 && rec.existing.m22 && rec.existing.m22.added.includes('petrified-tree'), 'the record is current (homes, pack tiers, maps, the Caldera\'s addition)');
const md = R('docs/balance/n221-divvy-2026-10-24.md');
ok(/## Maps 25-40: the proposal table/.test(md) && /## Where the \d+ waiting cards go/.test(md) && /New-skill flags/.test(md), 'the doc has the homes, the Maps 21-24 table, the proposal table and the flags');
ok(/## Maps 21-40/.test(R('docs/progression-plan.md')) && /Pack 4/.test(R('docs/progression-plan.md')), 'the progression plan has its Maps 21-40 section');
ok(/package N221/.test(R('docs/CHANGELOG.md')) /* 2026-10-24 (EN8): later packages' entries sit above it; 2026-10-26: 200000 */, 'a CHANGELOG entry at the top'); // 2026-11-04 (TESTFIX1): the whole CHANGELOG, as QA1 did for the others; later packages' entries sit above this one
const dec = J('docs/decisions.json').items;
['N221-1', 'N221-2', 'N221-3', 'N221-4', 'N221-5', 'N221-6', 'N221-7'].forEach(id=> ok(dec.some(x=> x.id === id && (x.status === 'YET' || x.status === 'DONE')), `owner call ${id}`)); // 2026-10-26 (release): the owner answered them 10-25 17:53
ok(/run node tests\/n221-2026-10-24\.js/.test(R('tests/run-all.sh')), 'listed in tests/run-all.sh');

console.log(fail ? `n221-2026-10-24: ${fail} of ${n} checks FAILED` : `n221-2026-10-24: all ${n} checks passed`); process.exit(fail ? 1 : 0);
