#!/usr/bin/env node
// 2026-11-30 (package MAPORDER1-B, owner 11-30 20:40 "OK. passed." on MAPORDER2, docs/design/maporder1-2026-11-30.md): the 0-50 map order, its
// unlock chain (reserved and endless slots skipped), the side maps re-pointed to their host's new number, the Map 20 finale, and the one-time
// unlock migration: a save from before the reorder keeps every map it could open under the old chain, a new save does not migrate.
// Reads arena_app.js and canonical/map-pools.json (through tools/lib_bramble.js).
'use strict';
const vm = require('vm');
const B = require('../tools/lib_bramble.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const MAPS = B.G.CONQUEST_MAPS, by = id=> MAPS.find(m=> m.id === id), mains = MAPS.filter(m=> !m.sub);

// 1. the order (MAPORDER2): ids by number, reserved and endless slots
// 2026-12-12 (MAPS2, owner 12-12 01:57): the owner's Maps 0-40 order (Caves & Alcoves 9, Briar Garden 10, Tranquil Glade 11 ... six new maps, the Open Blue after 40 at 43)
// 2026-12-24 (MAPSK3, owner 12-24 11:51: "Swap map 2 with 3"): Pebble Beach is Map 2, Clovermead Map 3
const R = 'R', ORDER = ['m1','mf','mb','mq','mp','mc','mw','m8','mu','m4','mh','mtg','mr','mk','m2','m7','ml','m5','my','md','mpd',
  'mt','mfs','mtp','mv','msr','mcq','mbs','mpc','mdv','mtr','mbc','mrf','mkf','mdd','msf','mbk','mfj','m21','m3','m11','m23','m24','m6','mi','m22','m10','mbb','mcm','mo','tw','mwg','mjr','msn','m9','me','mj',R,R,R,R,R,R]; // 2026-12-13 (MAPS3, owner table SKMAP2): Maps 21-40 follow the table, the 13 maps no longer in 0-40 follow Goldfeather Keep, the Babel Spire stays Map 50
const NEWMAPS = ['mtg','mcm','mrf','mdd','msf','msn','mfs','mtp','msr','mcq','mbs','mpc','mdv','mtr','mbc','mkf','mbk','mfj']; // empty map-pools entries until the next card package
ok(mains.length === 63 && B.G.mapNumberOf('tw') === 50, `63 main slots (MAPS3), the Babel Spire stays Map 50 (${mains.length})`);
ORDER.forEach((id, i)=>{ const m = mains[i]; if(!m) return ok(false, `Map ${i} exists`);
  if(id === R) ok(m.reserved && !m.nodes.length, `Map ${i} is a Reserved slot (${m.id})`); else ok(m.id === id && !m.reserved, `Map ${i} is ${id} (${m.id})`); });
['mq','mp','mo','mj','my','mpd','mi','mv','m9','me','mwg','mbb','mjr',...NEWMAPS].forEach(id=> ok(by(id) && !by(id).sub && !by(id).entry && by(id).shieldMap == null, `${id} is a main map (no sub / entry / shieldMap)`));
ok(B.G.mapNumberOf('mpd') === 20 && B.G.mapNumberOf('m11') === 40 && B.G.mapNumberOf('mjr') === 52 && B.G.mapNumberOf('m24') === 42 && B.G.mapNumberOf('mj') === 56, 'Pale Desert 20, Sundered Peak 40, Jungle River 52, Goldfeather Keep 42, Open Blue 56 (MAPS3)' /* 2026-12-05 (BIOME2-B): Maps 34-36 are Waterfall Gorge, Bamboo Forest, Jungle River */);

// 2. the chain: each playable main map opens after the previous playable one (reserved and endless slots are passed over)
let prev = null; mains.forEach((m, i)=>{ if(i === 0){ ok(!m.unlockAfter, 'Map 0 needs nothing'); prev = m.id; return; }
  if(m.reserved) return; ok(m.unlockAfter === (m.id === 'tw' ? 'm24' /* the Spire opens after Goldfeather Keep, the Open Blue (Map 43) is a side step */ : prev), `Map ${i} ${m.id} opens after ${prev} (${m.unlockAfter})`); if(!m.endless && m.nodes.length) prev = m.id; });
// 2026-12-05 (BIOME2-B): Goldfeather Siege now follows the Jungle River (Map 36); Glimmer Depths, Deep Dark and Long Burrow are side maps of Caves & Alcoves
ok(by('m23').unlockAfter === 'm11' && by('m10').unlockAfter === 'm22', 'gaps skipped (MAPS2 order): Goldfeather Siege after the Sundered Peak, Eyrie after Rimefire Springs');
['mn', 'mjd', 'mlb'].forEach(id=> ok(by(id).sub && by(id).parent === 'm4', `${id} is a side map of Caves & Alcoves (BIOME2-B)`));

// 3. side maps re-pointed: the same distance from their host's new number
const ent = id=> by(id).entry || {};
ok(by('mg').parent === 'mb' && ent('mg').afterMapCleared === 'mu' && by('mg').shieldMap === 8 /* 2026-12-05 (MAPORDER3): was 9 */, "Smugglers' Grotto: Pebble Beach (3), after Map 8, Shield 8 (MAPORDER3 order)");
ok(by('mz').parent === 'mu' && ent('mz').afterMapCleared === 'mh' && by('mz').shieldMap === 10 /* 2026-12-12 (MAPS2): Briar Garden is Map 10 */, 'Mycelium Deep: Morel Hollow (8), after Map 10, Shield 10 (MAPS2 order)');
ok(by('ms').parent === 'mw' && ent('ms').afterMapCleared === 'm7' && by('ms').shieldMap === 15 /* 2026-12-12 (MAPS2): Coral Current is Map 15 */, 'Sunken Grove: Gatorback (6), after Map 15, Shield 15 (MAPS2 order)');
ok(by('mm').parent === 'm8' && ent('mm').afterMapCleared === 'mh' && by('mm').nodes[0].key === '6-MM-1' && by('mm').nodes[0].code === '7-MM-1' /* 2026-12-05 (MAPORDER3): was 8-MM-1 */, 'Murgle Mayhem: Map 7, after Map 9 (REL1-3, MAPORDER3 order); keys stay 6-MM-n, codes read 7-MM-n');
ok(by('mlb').nodes[0].key === '22-LB-1' && by('mlb').nodes[0].code === '9-LB-1' /* 2026-12-31 (TESTDEBT9, TESTDEBT5-1 a): the host map's number */ && by('mlb').preview, 'the Long Burrow (side dungeon of Map 33): keys stay 22-LB-n, hidden');
ok(by('mx').parent === 'm11' && ent('mx').after === '20-10', 'the Volcano Lair stays with the Sundered Peak');
// the finale
ok(by('mpd').finalBoss === true && by('mpd').nodes.some(x=> x.ender) && !by('mpd').nodes.some(x=> x.finalBoss), 'Map 20 (The Pale Desert) carries the finale flair on the map; its boss has her painting (2027-01-02)');
ok(!MAPS.some(m=> m.id !== 'mpd' && m.finalBoss), 'only one finale');

// 4. every playable map has a card list as the game reads it
const pools = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'canonical', 'map-pools.json'), 'utf8')).maps;
mains.filter(m=> !m.reserved && m.id !== 'tw').forEach(m=> ok(pools[m.id] && (pools[m.id].cards.length > 0 || NEWMAPS.includes(m.id)), `${m.id} has its own map-pools entry`));
ok(!Object.values(pools).some(e=> Object.keys(e.submaps || {}).some(k=> by(k) && !by(k).sub)), 'no main map is still listed as a submap');

// 5. the unlock migration, on old saves
const src = B.src, names = ['MO1_OLD_CHAIN', 'mo1OldOpen', 'loadConquestProgress', 'isMapUnlocked', 'conquestMapCleared', 'conquestNodeId', 'baseKind', 'KIND_BASE', 'dungeonHiddenFromPlayer', 'healMapProgress', 'mainConquestMaps'];
const store = {};
const ctx = vm.createContext({CONQUEST_MAPS: MAPS, adminModeEnabled: false, Date, JSON, Set, Object, Array, Math, console,
  localStorage: {getItem: k=> (k in store ? store[k] : null), setItem: (k, v)=>{ store[k] = String(v); }, removeItem: k=>{ delete store[k]; }},
  CONQUEST_PROGRESS_KEY: 'bramblewood_conquest_progress_v1', loadDialogueFlags: ()=> ({}), migrateNodeIdString: s=> s, rankAtLeast: ()=> false,
  saveConquestProgress: p=>{ store.bramblewood_conquest_progress_v1 = JSON.stringify(p); }});
vm.runInContext(names.map(B.grab).join('\n') + '\nthis.api = {loadConquestProgress, isMapUnlocked, healMapProgress, mo1OldOpen};', ctx);
const A = ctx.api, KEY = 'bramblewood_conquest_progress_v1';
const story = id=> by(id).nodes.filter(x=> (!/raidboss|worldboss|megaraid|tutorial/.test(x.kind || '') || (x.ender && x.kind === 'worldboss' /* MAPS2: the Sundered Peak is Map 40 now, its last fight reads World Boss; it was a story fight in the old order */)) && !(x.chance > 0) && !x.secret && !x.ambush).map(x=> id + ':' + x.key);
const OLD = ['m1','mf','mb','mc','m2','mw','m8','mu','m4','mk','m7','m10','mh','mr','m5','ml','mt','m6','md','m3','m11','m21','m22','m23','m24']; // old Maps 0-24
function save(completed, extra){ Object.keys(store).forEach(k=> delete store[k]); store[KEY] = JSON.stringify(Object.assign({completed, raidUnlocked: [], ranks: {}}, extra || {})); }
function oldOpenSet(completed){ return new Set(A.mo1OldOpen({completed, clearedAt: {}})); }
function check(label, completed){
  save(completed); const before = oldOpenSet(completed), p = A.loadConquestProgress();
  ok(p.mo1130 === 1 && Array.isArray(p.keepOpen), `${label}: migrated once (flag + keepOpen)`);
  const lost = [...before].filter(id=> by(id) && !A.isMapUnlocked(by(id), p));
  ok(!lost.length, `${label}: no map open before is locked now (${lost.join(', ')})`);
  ok(JSON.parse(store[KEY]).completed.length === completed.length, `${label}: fight results untouched`);
  return {p, before};
}
// a. Map 0 cleared, the tutorials won
const t = ['mtut:tutorial', 'mtut:tutorial2'];
{ const {p, before} = check('old Map 0 cleared', t.concat(story('m1')));
  ok(before.has('mf') && !before.has('mb'), 'old chain: Thistlewood open, Pebble Beach not');
  ok(A.isMapUnlocked(by('mf'), p) && !A.isMapUnlocked(by('mq'), p) && !A.isMapUnlocked(by('mb'), p), 'new chain: Thistlewood open, Clovermead and Pebble Beach wait'); }
// b. old Maps 0-12 cleared (through The Briar Maze), Clovermead's gate fight won
{ const done = t.concat(...OLD.slice(0, 13).map(story), ['mf:1-1']); const {p, before} = check('old Maps 0-12 cleared', done);
  ['mb', 'mc', 'm2', 'mw', 'm8', 'mu', 'm4', 'mk', 'm7', 'm10', 'mh', 'mr', 'mq'].forEach(id=> ok(A.isMapUnlocked(by(id), p), `old 0-12: ${id} stays open`));
  ok(before.has('mr') && !before.has('m5') && A.isMapUnlocked(by('ml'), p), 'old 0-12: The Long Grass (Map 16) follows Coral Current (Map 15), cleared in that old save: open (MAPS2)');
  ok((p.keepOpen || []).includes('m10'), 'old 0-12: Eyrie Heights (new 25) is kept open');
  ok(A.healMapProgress() && A.healMapProgress().id === 'mq', `old 0-12: the road resumes at the first open, uncleared map, Clovermead (${(A.healMapProgress() || {}).id})`); }
// c. old Maps 0-20 and the Peak's boss: the Spire, the Eye and the Lair stay open
{ const done = t.concat(...OLD.slice(0, 21).map(story)); const {p, before} = check('old Maps 0-20 cleared', done);
  ['me', 'mx', 'm21'].forEach(id=> ok(before.has(id) && A.isMapUnlocked(by(id), p), `old 0-20: ${id} stays open`)); }
// d. a new save never migrates; a migrated save does not run again
{ Object.keys(store).forEach(k=> delete store[k]); const p = A.loadConquestProgress(); ok(p.mo1130 === 1 && !p.keepOpen, 'a new save starts on the new chain');
  save(t.concat(story('m1')), {mo1130: 1}); const q = A.loadConquestProgress(); ok(!q.keepOpen, 'a save already on the new chain is not migrated again'); }
// e. the new chain alone: Map 2 (Pebble Beach since MAPSK3, 2026-12-24; was Clovermead) opens after Thistlewood, the Babel Spire after Goldfeather Keep
{ save(t.concat(story('m1'), story('mf')), {mo1130: 1}); const p = A.loadConquestProgress();
  ok(A.isMapUnlocked(by('mb'), p) && !A.isMapUnlocked(by('mq'), p) && !A.isMapUnlocked(by('ml'), p), 'new chain: Pebble Beach opens after Thistlewood, Clovermead waits');
  ok(by('tw').unlockAfter === 'm24', 'the Babel Spire (Map 50) opens after Goldfeather Keep'); }

console.log(`maporder1-2026-11-30: ${n - fail} of ${n} passed`);
process.exit(fail ? 1 : 0);
