// 2027-01-01 (package TESTDEBT21): an account with a history, for the starts that must work with it (tools/perf/app_cover.js, oldAccount / oldPlayer). The save speaks the formats the game has carried
// over since October: node ids from before the rename (f-1, x-1), Energy steps, one enchantment a card, unlocks without copies, a renamed card, one bare deck. The published rows are the live ones
// (read-only copies in docs/balance/server-overrides and tests/fixtures) and one small row of every other kind the game reads.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..'), J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const at = '2026-12-01T10:00:00.000+00:00', cfg = (id, data)=> ({id: '__cfg:' + id, data, deleted: false, updated_at: at, deleted_snapshot: null});
function rows(){
  const dump = J('docs/balance/server-overrides/map-cfg-dump-2026-12-01.json').rows.concat(J('docs/balance/server-overrides/card-overrides-dump-2026-12-31.json').rows || J('docs/balance/server-overrides/card-overrides-dump-2026-12-31.json'));
  const live = dump.map(r=> ({id: r.id, data: r.data, deleted: !!r.deleted, updated_at: String(r.updated_at || at).replace(' ', 'T').replace(/\+00$/, '+00:00'), deleted_snapshot: null})), pos = J('tests/fixtures/econ3-live-map-layout-2026-11-03.json').positions;
  const more = Object.keys(pos).filter(m=> !live.some(r=> r.id === '__cfg:map-layout:' + m)).map(m=> cfg('map-layout:' + m, {kind: 'map-layout', mapId: m, positions: pos[m]}));
  return live.concat(more, [cfg('map-pools:m1', {kind: 'map-pools', pool: {cards: ['house-cat', 'farm-dog', 'field-vole'], submaps: {}}}), cfg('map-focus', {kind: 'map-focus', focus: {1: ['guardian']}}), cfg('tutorial', {kind: 'tutorial', cfg: {stage1Hp: 9, rewards: ['quarry-mole']}}),
    cfg('dialogues', {kind: 'dialogues', edits: {}}), cfg('reward3', {r: {m1: ['house-cat']}, f: {}, node: {}, n: {}}), cfg('pack-set', {yes: ['house-cat'], no: [], map: {}, tyes: {}, cuts: {}, tiers: {}}), cfg('forge-tiers', {kind: 'forge-tiers', edits: {2: {gold: 400}}}),
    cfg('raid:murgle', {kind: 'raid', def: {name: 'Old raid'}}), cfg('card-wants:m1', {kind: 'card-wants', wants: [{id: 'w1', text: 'a small bird'}]}),
    {id: 'glacier-yak', data: {id: 'glacier-yak', name: 'Glacier Yak', attack: 4, health: 9, effects: {worthy: 2}}, deleted: false, updated_at: at, deleted_snapshot: null}, // Worthy, from before it was Bounty
    {id: 'an-old-card', data: null, deleted: true, updated_at: at, deleted_snapshot: {id: 'an-old-card', name: 'An Old Card', attack: 1, health: 1}}]);
}
function save(label){
  const old = J('tests/fixtures/maps2-old-saves-2026-12-12.json').saves.find(s=> s.label.startsWith(label || 'Maps 0-12')).completed, legacy = ['mf:f-1', 'mf:f-2', 'mx:x-1', 'mo:o-1', 'mm:mm-3'], S = o=> JSON.stringify(o);
  return {bramblewood_arena_tutorial_done: '1', bramblewood_tutorial2_done_v1: '1', bramblewood_arena_faction: 'otters', bramblewood_arena_profile: S({name: 'Old Otter'}),
    bramblewood_conquest_progress_v1: S({completed: old.concat(legacy), bestRanks: {'mf:f-1': 'A'}, clearedAt: {'mf:f-1': 1}}), bramblewood_map_pawn: S({mf: 'f-2'}), bramblewood_map_layout_v1: S({mf: {'f-1': {x: 15, y: 45}, '~well': {x: 60, y: 70, after: 'f-1'}}}),
    bramblewood_node_edits_v1: S({mf: {patches: {'f-2': {requires: ['f-1'], name: 'Old name'}}, added: [{key: 'mf-c1', kind: 'skirmish', name: 'Mine', requires: ['f-2'], deck: {'house-cat': 4}}], removed: []}}),
    bramblewood_energy_upgrades_v1: '4', bw_soundMuted: '1', bramblewood_arena_unlocked: S(['house-cat', 'farm-dog', 'river-carp', 'ember-tetra-3caj', 'glacier-yak']), bramblewood_enchants_v1: S({'glacier-yak': 'ember', 'house-cat': 'tide'}),
    bramblewood_arena_levels: S({'house-cat': 3, 'ember-tetra-3caj': 2}), bramblewood_arena_deck: S({'house-cat': 4, 'farm-dog': 4, 'river-carp': 4, 'ember-tetra-3caj': 2})};
}
module.exports = {rows, save};
