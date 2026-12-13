'use strict';
// 2026-12-13 (MAPS3): writes tests/fixtures/maps3-old-saves-2026-12-13.json from a tree on the BEFORE build (node tools/maps3_fixture_2026_12_13.js <root of the old tree>):
// three saves made by completing the old build's maps, with the maps that build had open and cleared. tests/maps2-2026-12-13.js loads them on the new build.
const path = require('path'), vm = require('vm'), fs = require('fs'); const ROOT = path.resolve(process.argv[2]);
const B = require(path.join(ROOT, 'tools/lib_bramble.js')); const MAPS = B.G.CONQUEST_MAPS, mains = MAPS.filter(m => !m.sub), by = id => MAPS.find(m => m.id === id);
const names = ['MO1_OLD_CHAIN', 'MO3_OLD_CHAIN', 'MO4_OLD_CHAIN', 'mo1OldOpen', 'loadConquestProgress', 'isMapUnlocked', 'conquestMapCleared', 'conquestNodeId', 'baseKind', 'KIND_BASE', 'dungeonHiddenFromPlayer', 'mainConquestMaps'];
const store = {}, KEY = 'bramblewood_conquest_progress_v1';
const ctx = vm.createContext({CONQUEST_MAPS: MAPS, adminModeEnabled: false, Date, JSON, Set, Object, Array, Math, console,
  localStorage: {getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }},
  CONQUEST_PROGRESS_KEY: KEY, loadDialogueFlags: () => ({}), migrateNodeIdString: s => s, rankAtLeast: () => false, saveConquestProgress: p => { store[KEY] = JSON.stringify(p); }});
vm.runInContext(names.filter(n => { try { B.grab(n); return true; } catch (e) { return false; } }).map(B.grab).join('\n') + '\nthis.api = {loadConquestProgress, isMapUnlocked, conquestMapCleared};', ctx);
const A = ctx.api;
const story = id => by(id).nodes.filter(x => !/raidboss|worldboss|megaraid|tutorial/.test(x.kind || '') && !(x.chance > 0) && !x.secret && !x.ambush).map(x => id + ':' + x.key);
const upTo = n => ['mtut:tutorial', 'mtut:tutorial2'].concat(...mains.slice(0, n + 1).filter(m => !m.reserved && !m.endless).map(m => story(m.id)));
const out = {_about: 'Saves made on the build BEFORE package MAPS3 (the MAPS2 order, 2026-12-12): completed fights, the maps that build had open and cleared. Written by tools/maps3_fixture_2026_12_13.js.', saves: []};
[['Map 0 cleared', 0], ['Maps 0-12 cleared', 12], ['Maps 0-24 cleared (to Rimefire Springs)', 24], ['Maps 0-40 cleared (through the Sundered Peak)', 40]].forEach(([label, n]) => {
  const completed = upTo(n); Object.keys(store).forEach(k => delete store[k]); store[KEY] = JSON.stringify({completed, raidUnlocked: [], ranks: {}});
  const p = A.loadConquestProgress();
  out.saves.push({label, completed, openBefore: MAPS.filter(m => A.isMapUnlocked(m, p)).map(m => m.id), clearedBefore: MAPS.filter(m => A.conquestMapCleared(m.id)).map(m => m.id)});
});
fs.writeFileSync(path.join(__dirname, '..', 'tests/fixtures/maps3-old-saves-2026-12-13.json'), JSON.stringify(out) + '\n');
console.log(out.saves.map(s => s.label + ': ' + s.completed.length + ' fights, ' + s.openBefore.length + ' open, ' + s.clearedBefore.length + ' cleared').join('\n'));
