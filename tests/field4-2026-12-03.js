#!/usr/bin/env node
// 2026-12-03 (package FIELD4, owner 12-03 15:18: "There shouldnt be field effects with effects that reference a skill that hasnt premiered yet."):
// no field effect on Maps 0-40 names a skill before it premieres on the road.
//   - premieres: tools/skdist2_premieres.py, the hub's Skills view computation (tools/hub/mapcards_skills.py: the first road list whose cards carry
//     a skill at any level, a side map at the number it opens on), plus the kinds the engine reads apart (Quick, Darksight ...);
//   - what each field names: docs/design/skdist2-2026-12-03.json field4.refs / field4.boons, read from each field's Environment text (text and
//     short; the Map Codex detail lines are notes, not checked) and the rule behind it (Glass-storm brings Sandstorm's Dry exception);
//   - the fields: every fight of a map that opens by Map 40 through the game's fightRules (canonical/map-fields.json first, then the node, the
//     map's own field and the map tables; the endless dungeons' floors included), its selfish boon, and the pools of the maps not built yet.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, E = require(path.join(ROOT, 'bramblewood-engine.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } return !!c; };
const J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

// ---- 1. the premiere computation (the hub's) and the reference table
const run = cp.spawnSync('python3', [path.join(ROOT, 'tools', 'skdist2_premieres.py')], {cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26});
if(!ok(run.status === 0, '1. tools/skdist2_premieres.py runs (' + (run.stderr || '').slice(-200) + ')')){ console.log(`field4: ${fail} of ${n} checks failed`); process.exit(1); }
const P = JSON.parse(run.stdout);
ok(Object.keys(P.families).length >= 60 && Object.values(P.families).every(v=> v >= 0 && v <= 50), `1. ${Object.keys(P.families).length} skill families premiere on Maps 0-50`);
ok(P.families.flying === 0 && P.families.pounce != null, '1. Flying premieres on Map 0; Pounce has a premiere');
const at = k=> P.families[k] != null ? P.families[k] : P.kinds[k] != null ? P.kinds[k] : P.forms[k] != null ? P.forms[k] : Infinity;
const D = J('docs/design/skdist2-2026-12-03.json').field4, REFS = D.refs, BOONS = D.boons;
const F3 = J('docs/design/field3-2026-12-01.json'), FIELDS = F3._fields;
ok(Object.keys(FIELDS).every(f=> Array.isArray(REFS[f])), '1. every FIELD3 field has a reference row: ' + Object.keys(FIELDS).filter(f=> !Array.isArray(REFS[f])).join(', '));
ok(Object.keys(E.SELFISH_BOONS).every(b=> Array.isArray(BOONS[b])), '1. every selfish boon has a reference row: ' + Object.keys(E.SELFISH_BOONS).filter(b=> !Array.isArray(BOONS[b])).join(', '));

// ---- 2. the fields a fight plays (the FIELD3 ids its rules hold, the blinding Sandstorm, a Frostbite tune) and its boon
function fieldsOf(r){
  const ids = Object.keys(FIELDS).filter(f=> Object.entries(FIELDS[f].rules).every(([k, v])=> r[k] === v || (v === true && !!r[k]) || (k === 'heatLevel' && r.field === 'heatwave' && r.heatLevel > 0)));
  if(r.sandstorm === 'blind') ids.push('sandstormBlind');
  if(Number(r.frostbite) > 0) ids.push('frostbiteTune');
  return ids; }
const bad = [];
let fights = 0;
G.CONQUEST_MAPS.forEach(m=>{ if(m.tower || m.reserved) return; const no = G.mapUnlockNumberOf ? G.mapUnlockNumberOf(m.id) : G.mapNumberOf(m.id); if(no == null || no > 40) return;
  (m.nodes || []).forEach(nd=>{ if(/tutorial|raidboss/.test(nd.kind || '')) return; fights++; const r = G.fightRules(m.id, nd) || {};
    fieldsOf(r).forEach(f=> (REFS[f] || []).forEach(k=>{ if(at(k) > no) bad.push(`Map ${no} ${m.id} ${nd.key}: ${f} names ${k} (first on ${isFinite(at(k)) ? 'Map ' + at(k) : 'no map'})`); }));
    if(r.boon) ok(Array.isArray(BOONS[r.boon]), `2. ${m.id} ${nd.key}: its boon ${r.boon} has a reference row`);
    if(r.boon) (BOONS[r.boon] || []).forEach(k=>{ if(at(k) > no) bad.push(`Map ${no} ${m.id} ${nd.key}: boon ${r.boon} names ${k} (first on ${isFinite(at(k)) ? 'Map ' + at(k) : 'no map'})`); }); }); });
ok(fights >= 300, `2. ${fights} fights read on the maps that open by Map 40 (the endless floors included)`);
ok(!bad.length, `2. no fight on Maps 0-40 plays a field that names a skill before its premiere (${bad.length}): ` + bad.slice(0, 12).join('; '));

// ---- 3. the maps not built yet: their pools (canonical/map-fields.json) wait for their fights, and the same rule holds
const MF = J('canonical/map-fields.json').maps, pend = [];
Object.entries(MF).forEach(([mid, e])=>{ if(!(e.map <= 40)) return; (e.pool || []).forEach(f=>{ ok(Array.isArray(REFS[f]), `3. ${mid}: pool field ${f} has a reference row`); (REFS[f] || []).forEach(k=>{ if(at(k) > e.map) pend.push(`Map ${e.map} ${mid}: pool ${f} names ${k}`); }); }); });
ok(!pend.length, '3. no Maps 0-40 pool holds a field that names a skill before the map (pending maps too): ' + pend.slice(0, 10).join('; '));

// ---- 4. the FIELD4 swaps stand (docs/design/skdist2-2026-12-03.md section 7)
const rule = (mid, key)=> G.fightRules(mid, G.CONQUEST_MAPS.find(m=> m.id === mid).nodes.find(x=> x.key === key));
// 2026-12-19 (FIELDFIX1, TESTDEBT4-B11): Twilight names Nocturnal (first on Map 7 since then): Restless Sky, the other sky field, is Thistlewood's own
ok(rule('mf', '1-1').phase === 'cycle' && rule('mf', '1-1').phaseLen === 1 && !rule('mf', '1-1').twilight && !rule('mf', '1-1').undergrowth, '4. Thistlewood 1-1: Restless Sky (Twilight names Nocturnal, Map 7; Undergrowth Pounce and Swift)');
ok(rule('ml', '15-3').phase === 'day' && !rule('ml', '15-3').tallGrass && !rule('ml', '15-2').firstBlood, '4. The Long Grass: no Tall Grass (Stealth, Backstab) or First Blood (Quick)');
// 2026-12-19 (FIELDFIX1): Undergrowth (Fern Thicket) names Evasive, first on Map 15: Spring Rain from the map's own pool
ok(!rule('mr', '13-1').undergrowth && !rule('mr', '13-1').canopy && rule('mr', '13-1').field === 'rain', '4. The Redwood Deep 13-1: Spring Rain (Fern Thicket names Evasive, Map 15; High Canopy Bounty, Map 24)');
// 2026-12-03 (PACKS3b, FIELD4-1 a): Dune Jackal carries Dry, so Dry premieres on the Glass Dunes and the Sandstorm is back there (18-4's Sand Veil included);
// the boss is tuned to Quicksand 3, as the blinding Sandstorm names Keen Sense, Sonar and Storm. Was: no Sandstorm before the Pale Desert.
// 2026-12-31 (BALROAD17-9): off 18-1 (19-1), the map's first fight, too hard; 18-3, 18-4, 18-6 and 18-7 keep it
ok(at('dry') <= 19 && rule('md', '18-4').boon === 'sandVeil' && rule('md', '18-4').sandstorm === true && rule('md', '18-7').sandstorm !== 'blind', '4. the Sandstorm is back on the Glass Dunes (Dry premieres on Map 19: Dune Jackal); 18-4 Sand Veil has its storm; the boss does not blind');
// 2026-12-19 (FIELDFIX1): Mountain Climber premieres on Map 28 now, so Icefall left the Scout Camp (Map 24) too
ok(rule('mi', '17-A-2').field === 'frozen' && !rule('mi', '17-A-2').icefall && !rule('mv', '11-A-2').icefall && rule('mv', '11-A-2').undergrowthAs === 'prairieGrass', '4. Icefall (Mountain Climbers) is on neither the Ice Hollow nor the Scout Camp (Prairie Grass there)');
ok(!rule('mj', '10-A-2').fogOfWar && rule('mj', '10-A-2').awash === true && !rule('m4', '8-2').fogOfWar, '4. no Fog of War (True Sight is on no card) on Maps 16 and 33');
ok(!rule('mr', '13-4').boon && !rule('m11', '20-4').boon, '4. Wild Rage (Rage, on no Maps 0-40 card) left 13-4 and 20-4');

console.log(fail ? `field4: ${fail} of ${n} checks failed` : `field4: all ${n} checks passed`);
process.exit(fail ? 1 : 0);
