#!/usr/bin/env node
// 2026-12-13 (package MAPS3, owner 12-12 01:57): the Maps 0-40 order must not cost a player any progress. tests/fixtures/maps3-old-saves-2026-12-13.json holds three
// saves made on the build before the package (tools/maps3_fixture_2026_12_13.js): each loads here with every fight result kept, every map that was open still open,
// every map that was cleared still cleared; plus the order itself, the six new maps, the Open Blue after Map 40, skirmish codes from position, the new-save line.
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path');
const B = require('../tools/lib_bramble.js');
let fail = 0, n = 0; const ok = (c, m) => { n++; if(!c){ fail++; console.log('  ✗', m); } };
const MAPS = B.G.CONQUEST_MAPS, mains = MAPS.filter(m => !m.sub), by = id => MAPS.find(m => m.id === id);
const KEY = 'bramblewood_conquest_progress_v1', store = {};
const names = ['MO1_OLD_CHAIN', 'MO3_OLD_CHAIN', 'MO4_OLD_CHAIN', 'MO5_OLD_CHAIN', 'MO6_OLD_CHAIN' /* 2026-12-24 (MAPSK3) */, 'mapsk3OwedOf', 'mapsk3PayOwed', 'mapRewardNodeKey', 'mo1OldOpen', 'loadConquestProgress', 'isMapUnlocked', 'conquestMapCleared', 'conquestNodeId', 'baseKind', 'KIND_BASE', 'dungeonHiddenFromPlayer', 'mainConquestMaps'];
const ctx = vm.createContext({CONQUEST_MAPS: MAPS, adminModeEnabled: false, Date, JSON, Set, Object, Array, Math, console,
  localStorage: {getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }},
  CONQUEST_PROGRESS_KEY: KEY, loadDialogueFlags: () => ({}), migrateNodeIdString: s => s, rankAtLeast: () => false, saveConquestProgress: p => { store[KEY] = JSON.stringify(p); }});
vm.runInContext(names.map(B.grab).join('\n') + '\nthis.api = {loadConquestProgress, isMapUnlocked, conquestMapCleared, mapsk3PayOwed};', ctx);
vm.runInContext(['mapNumberOf', 'skirmishCode'].map(B.grab).join('\n') + '\nthis.code = skirmishCode;', ctx);
const A = ctx.api, code = ctx.code;
// 1. the order, by number (the owner's table, SKMAP2)
// 2026-12-24 (MAPSK3, owner 12-24 11:51 "Swap map 2 with 3"): Pebble Beach is Map 2, Clovermead Map 3
const ORDER = ['m1','mf','mb','mq','mp','mc','mw','m8','mu','m4','mh','mtg','mr','mk','m2','m7','ml','m5','my','md','mpd','mt','mfs','mtp','mv','msr','mcq','mbs','mpc','mdv','mtr','mbc','mrf','mkf','mdd','msf','mbk','mfj','m21','m3','m11'];
ORDER.forEach((id, i) => ok(mains[i] && mains[i].id === id && B.G.mapNumberOf(id) === i, `Map ${i} is ${id} (${mains[i] && mains[i].id})`));
const NAMES = {mtg:'Windfall Orchard', mr:'Redwood Giants', mv:'The Scout Camp', mrf:'The Watchtowers', mdd:'The Jungle', msf:'The Cenote', m21:'The Frozen Crown', m3:'Ashen Slopes'};
ok(Object.entries(NAMES).every(([id, n]) => by(id).name === n), 'the eight renames');
const MOVED = ['m6','mi','m22','m10','mbb','mcm','mo','mwg','mjr','msn','m9','me','mj'];
ok(MOVED.every(id => by(id) && B.G.mapNumberOf(id) > 40 && by(id).nodes.length > 0), 'the 13 maps no longer in 0-40 sit after Map 40, fights kept');
ok(MOVED.map(id => B.G.mapNumberOf(id)).every((n, i, a) => !i || n > a[i - 1]), 'they keep their relative order');
ok(mains.length === 63 && B.G.mapNumberOf('tw') === 50, 'the Babel Spire stays Map 50 (63 main slots)');
const NEWM = ['mfs','mtp','msr','mcq','mbs','mpc','mdv','mtr','mbc','mkf','mbk','mfj'];
ok(NEWM.every(id => by(id) && by(id).nodes.length === 7 && by(id).nodes.every(x => x.deck && Object.keys(x.deck).length)), 'twelve new maps: seven fights each, decks not empty');
ok(NEWM.every(id => { const k = by(id).nodes[6].kind, n = B.G.mapNumberOf(id); return k === (n % 5 === 0 ? 'boss' : 'miniboss'); }), 'boss slot on every 5th new map, a miniboss else');
const keys = mains.flatMap(m => m.nodes.map(x => m.id + ':' + x.key)); ok(new Set(keys).size === keys.length, 'every fight id (mapId:key) is unique');
{ const chain = mains.filter(m => !m.reserved && m.id !== 'tw').map(m => m.unlockAfter || ''); let okc = true; mains.filter(m => !m.reserved && m.id !== 'tw').forEach((m, i, a) => { if (i && m.unlockAfter !== a[i - 1].id) okc = false; }); ok(okc, 'each main map opens after the one before it (the Babel Spire aside)'); }
// 2. skirmish codes are computed from position
ok(code('m4', '8-1') === '9-1' && code('mo', by('mo').nodes[0].key) === '49-1' && code('mtp', by('mtp').nodes[0].key) === '23-1', 'codes follow position: Caves 9-1, Old Bramble 49-1, Tide Pools 23-1');
// 3. old saves
const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'maps3-old-saves-2026-12-13.json'), 'utf8'));
const allIds = new Set(MAPS.flatMap(m => m.nodes.map(x => m.id + ':' + x.key)));
fx.saves.forEach(s => {
  Object.keys(store).forEach(k => delete store[k]); store[KEY] = JSON.stringify({completed: s.completed, raidUnlocked: [], ranks: {}});
  const p = A.loadConquestProgress();
  ok(JSON.stringify(JSON.parse(store[KEY]).completed) === JSON.stringify(s.completed) || JSON.stringify(p.completed) === JSON.stringify(s.completed), `${s.label}: fight results untouched`);
  ok(p.maps3 === 1, `${s.label}: migrated once (maps3)`);
  ok(s.completed.every(id => allIds.has(id)), `${s.label}: every saved fight still exists`);
  const lost = s.openBefore.filter(id => by(id) && !A.isMapUnlocked(by(id), p)); ok(!lost.length, `${s.label}: every map open before is open now (${lost.join(', ')})`);
  const unclr = s.clearedBefore.filter(id => by(id) && !A.conquestMapCleared(id)); ok(!unclr.length, `${s.label}: every map cleared before is cleared now (${unclr.join(', ')})`);
});
// 4. a new save starts on the new chain; a migrated one is not migrated again
{ Object.keys(store).forEach(k => delete store[k]); const p = A.loadConquestProgress(); ok(p.maps3 === 1 && !p.keepOpen, 'a new save needs no migration');
  const s = fx.saves[1]; store[KEY] = JSON.stringify({completed: s.completed, raidUnlocked: [], ranks: {}}); const q = A.loadConquestProgress(), n1 = (q.keepOpen || []).length; const r = A.loadConquestProgress(); ok((r.keepOpen || []).length === n1, 'a migrated save is not migrated twice'); }
// 5. the chain: Scout Camp after the Tide Pools, the Frozen Crown after the Frozen Fjord, Wolfsbane after Goldfeather Keep, Waterfall Gorge after the Old Bramble (the Babel Spire aside)
ok(by('mv').unlockAfter === 'mtp' && by('m21').unlockAfter === 'mfj' && by('m6').unlockAfter === 'm24' && by('mwg').unlockAfter === 'mo' && by('tw').unlockAfter === 'm24', 'chain follows the table');
// 6. 2026-12-24 (MAPSK3, owner 12-24 11:51 "Swap map 2 with 3"; coordinator review): a save from just before the swap (every older step done) keeps every map
// it had open and opens Pebble Beach after Thistlewood; Map 3's free pack and the first egg came from Pebble Beach then and come from Clovermead now, so a save
// that cleared Clovermead and not Pebble Beach is owed them (held pack, egg), paid once
{ const flags = {}, held = [], eggs = []; Object.assign(ctx, {MAP_FREE_PACKS: {3: 'bronze'}, holdPackForArmoury: r => held.push(r), grantEgg: (k, f) => eggs.push(k + '@' + f),
    loadDialogueFlags: () => flags, setDialogueFlag: (k, v) => { flags[k] = v; }});
  const all = id => by(id).nodes.map(x => id + ':' + x.key), pre = {mo1130: 1, mo1205: 1, bio1205: 1, maps2: 1, maps3: 1};
  const load = done => { Object.keys(store).forEach(k => delete store[k]); store[KEY] = JSON.stringify(Object.assign({completed: done, raidUnlocked: [], ranks: {}}, pre)); return A.loadConquestProgress(); };
  let p = load(all('m1').concat(all('mf'), all('mq').slice(0, 2)));
  ok(p.mapsk3 === 1 && A.isMapUnlocked(by('mq'), p) && A.isMapUnlocked(by('mb'), p) && !A.isMapUnlocked(by('mp'), p), 'MAPSK3: Thistlewood cleared, Clovermead half done: Clovermead stays open, Pebble Beach opens, Lilypad Reach waits');
  ok(JSON.stringify(p.mapsk3Owed) === JSON.stringify(['egg']), `MAPSK3: Clovermead half done, no Pebble Beach fight: the first egg is owed, the pack not yet (Clovermead's ender pays it) (${JSON.stringify(p.mapsk3Owed)})`);
  p = load(all('m1').concat(all('mf'), all('mq')));
  ok(JSON.stringify(p.mapsk3Owed) === JSON.stringify(['pack3', 'egg']) && A.isMapUnlocked(by('mb'), p), `MAPSK3: Clovermead cleared, Pebble Beach not: Map 3's pack and the egg are owed (${JSON.stringify(p.mapsk3Owed)})`);
  const paid = A.mapsk3PayOwed(), again = A.mapsk3PayOwed();
  ok(paid === 2 && again === 0 && JSON.stringify(held) === JSON.stringify([{kind: 'free', id: 'bronze'}]) && JSON.stringify(eggs) === JSON.stringify(['water@mq']) && flags['egg:first'] === true && !A.loadConquestProgress().mapsk3Owed, `MAPSK3: paid once: a held bronze pack, a water egg, the egg flag set (${JSON.stringify([paid, again, held, eggs])})`);
  p = load(all('m1').concat(all('mf'), all('mq'), all('mb')));
  ok(!p.mapsk3Owed, 'MAPSK3: Pebble Beach cleared too: nothing owed (its ender paid the pack and its first clear the egg)');
  Object.keys(store).forEach(k => delete store[k]); ok(A.loadConquestProgress().mapsk3 === 1 && !A.loadConquestProgress().mapsk3Owed, 'MAPSK3: a new save starts on the new chain, owes nothing'); }
console.log(`maps3-2026-12-13: ${n - fail} of ${n} passed`);
process.exit(fail ? 1 : 0);
