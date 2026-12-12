#!/usr/bin/env node
// 2026-12-12 (package MAPS2, owner 12-12 01:57): the Maps 0-40 order must not cost a player any progress. tests/fixtures/maps2-old-saves-2026-12-12.json holds three
// saves made on the build before the package (tools/maps2_fixture_2026_12_12.js): each loads here with every fight result kept, every map that was open still open,
// every map that was cleared still cleared; plus the order itself, the six new maps, the Open Blue after Map 40, skirmish codes from position, the new-save line.
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path');
const B = require('../tools/lib_bramble.js');
let fail = 0, n = 0; const ok = (c, m) => { n++; if(!c){ fail++; console.log('  ✗', m); } };
const MAPS = B.G.CONQUEST_MAPS, mains = MAPS.filter(m => !m.sub), by = id => MAPS.find(m => m.id === id);
const KEY = 'bramblewood_conquest_progress_v1', store = {};
const names = ['MO1_OLD_CHAIN', 'MO3_OLD_CHAIN', 'MO4_OLD_CHAIN', 'mo1OldOpen', 'loadConquestProgress', 'isMapUnlocked', 'conquestMapCleared', 'conquestNodeId', 'baseKind', 'KIND_BASE', 'dungeonHiddenFromPlayer', 'mainConquestMaps'];
const ctx = vm.createContext({CONQUEST_MAPS: MAPS, adminModeEnabled: false, Date, JSON, Set, Object, Array, Math, console,
  localStorage: {getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }},
  CONQUEST_PROGRESS_KEY: KEY, loadDialogueFlags: () => ({}), migrateNodeIdString: s => s, rankAtLeast: () => false, saveConquestProgress: p => { store[KEY] = JSON.stringify(p); }});
vm.runInContext(names.map(B.grab).join('\n') + '\nthis.api = {loadConquestProgress, isMapUnlocked, conquestMapCleared};', ctx);
vm.runInContext(['mapNumberOf', 'skirmishCode'].map(B.grab).join('\n') + '\nthis.code = skirmishCode;', ctx);
const A = ctx.api, code = ctx.code;
// 1. the order, by number
const ORDER = ['m1','mf','mq','mb','mp','mc','mw','m8','mu','m4','mh','mtg','mr','mk','m2','m7','ml','m5','my','md','mpd','mt','m6','mi','m22','m10','mv','m21','mbb','mcm','mrf','mo','mwg','mjr','mdd','msf','msn','m3','m9','me','m11'];
ORDER.forEach((id, i) => ok(mains[i] && mains[i].id === id && B.G.mapNumberOf(id) === i, `Map ${i} is ${id} (${mains[i] && mains[i].id})`));
ok(by('mh').name === 'Briar Garden' && by('mtg').name === 'Tranquil Glade' && by('mj').name === 'The Open Blue' && B.G.mapNumberOf('mj') === 43, 'Briar Garden renamed, Tranquil Glade new, the Open Blue is Map 43 (after Map 40)');
ok(mains.length === 51 && mains[50].id === 'tw', 'the Babel Spire stays Map 50 (51 main slots)');
ok(['mtg', 'mcm', 'mrf', 'mdd', 'msf', 'msn'].every(id => by(id) && by(id).nodes.length === 7 && by(id).nodes[6].kind !== 'skirmish' && by(id).nodes.every(x => x.deck && Object.keys(x.deck).length)), 'six new maps: seven fights each, a boss slot, decks that are not empty');
const keys = mains.flatMap(m => m.nodes.map(x => m.id + ':' + x.key)); ok(new Set(keys).size === keys.length, 'every fight id (mapId:key) is unique');
// 2. skirmish codes are computed from position
ok(code('m4', '8-1') === '9-1' && code('mo', by('mo').nodes[0].key) === '31-1' && code('mtg', by('mtg').nodes[0].key) === '11-1', 'codes follow position: Caves 9-1, Old Bramble 31-1, Tranquil Glade 11-1');
// 3. old saves
const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'maps2-old-saves-2026-12-12.json'), 'utf8'));
const allIds = new Set(MAPS.flatMap(m => m.nodes.map(x => m.id + ':' + x.key)));
fx.saves.forEach(s => {
  Object.keys(store).forEach(k => delete store[k]); store[KEY] = JSON.stringify({completed: s.completed, raidUnlocked: [], ranks: {}});
  const p = A.loadConquestProgress();
  ok(JSON.stringify(JSON.parse(store[KEY]).completed) === JSON.stringify(s.completed) || JSON.stringify(p.completed) === JSON.stringify(s.completed), `${s.label}: fight results untouched`);
  ok(p.maps2 === 1, `${s.label}: migrated once (maps2)`);
  ok(s.completed.every(id => allIds.has(id)), `${s.label}: every saved fight still exists`);
  const lost = s.openBefore.filter(id => by(id) && !A.isMapUnlocked(by(id), p)); ok(!lost.length, `${s.label}: every map open before is open now (${lost.join(', ')})`);
  const unclr = s.clearedBefore.filter(id => by(id) && !A.conquestMapCleared(id)); ok(!unclr.length, `${s.label}: every map cleared before is cleared now (${unclr.join(', ')})`);
});
// 4. a new save starts on the new chain; a migrated one is not migrated again
{ Object.keys(store).forEach(k => delete store[k]); const p = A.loadConquestProgress(); ok(p.maps2 === 1 && !p.keepOpen, 'a new save needs no migration');
  const s = fx.saves[1]; store[KEY] = JSON.stringify({completed: s.completed, raidUnlocked: [], ranks: {}}); const q = A.loadConquestProgress(), n1 = (q.keepOpen || []).length; const r = A.loadConquestProgress(); ok((r.keepOpen || []).length === n1, 'a migrated save is not migrated twice'); }
// 5. on the new chain alone: Tranquil Glade opens when the Briar Garden is cleared, the Open Blue after Goldfeather Keep
ok(by('mtg').unlockAfter === 'mh' && by('mr').unlockAfter === 'mtg' && by('mj').unlockAfter === 'm24' && by('m23').unlockAfter === 'm11', 'chain: Briar Garden -> Tranquil Glade -> Redwood Deep; Sundered Peak -> Goldfeather Siege; Goldfeather Keep -> Open Blue');
console.log(`maps2-2026-12-12: ${n - fail} of ${n} passed`);
process.exit(fail ? 1 : 0);
