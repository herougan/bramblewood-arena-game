#!/usr/bin/env node
// Package TILES1-FIELDS20 (2026-12-14, TILESPLAN1 row 2; owner's design session 12-13, MAPS 0-40 fields column; TILES1-8 YET, its default a):
// the Maps 0-20 fields that lay or change tiles, each proved on a seeded board, plus the data and the app's wiring.
//   1 the data: the six fields, the pools and fights of Maps 1, 6, 8, 9, 12-16, 18, 20 as the owner's list, Cave-in gone, the orchard untouched
//   2 Gator Channels   3 High Branches   4 Mud Flats   5 Stalactites   6 Timberfall   7 Desert Chill   8 Rubble at the centre, the CPU and the tiles
//   9 the real fights lay them (fightRules)   10 the app (rows, grades, log, looks, cues, art keys, texts x12)
//   node tests/tiles1-fields20-2026-12-14.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const H = require('./lib/harness.js'), E = H.Engine, B = require('../tools/lib_bramble.js'), G = B.G;
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(rd(f));
const {TEXT, TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } return !!c; };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:40, wait:9, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {'f-wall': U('f-wall'), 'f-tide': U('f-tide', {tide:true}), 'f-fly': U('f-fly', {flying:true}), 'f-swift': U('f-swift', {swift:true, pounce:2}),
  'f-cold': U('f-cold', {}, {resist:['cold']}), 'f-unit': U('f-unit', {}, {wait:0})});
const mk = (rules, seed, o)=>{ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), Object.assign({recordEvents:true, battleMode:'open', rules}, o || {})); return {e, P:{1:e.newPlayer(1, {}), 2:e.newPlayer(2, {})}}; };
const live = pl=> H.boardCards(pl).filter(c=> c && !c.gap && c.hp > 0);
const at = (pl, sl)=> live(pl).find(c=> c.slot === sl) || null;
const put = (e, P, pid, id, sl)=>{ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, []); // spawn, then stand it in its slot (as tests/field3 does)
  const c = H.boardCards(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = sl; const cs = H.boardCards(pl);
  pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot); e.syncSlots(pl); return c; };
const row5 = (e, P, id1, id2)=>{ const u = {1:{}, 2:{}}; [-2, -1, 0, 1, 2].forEach(sl=>{ u[1][sl] = put(e, P, 1, id1 || 'f-wall', sl); u[2][sl] = put(e, P, 2, id2 || id1 || 'f-wall', sl); }); return u; };
const round = (e, P, r)=>{ const ev = []; e.roundStart(P, r, so, {}, ev); return ev; };
const kinds = (e, kind)=> Object.entries(e.getFloors()).filter(([, f])=> f.kind === kind).map(([k])=> k).sort();
const colsOf = (e, kind, pid)=> kinds(e, kind).filter(k=> k.startsWith(pid + ':')).map(k=> Number(k.split(':s')[1])).sort((a, b)=> a - b);

// ---- 1. the data
ok(cp.spawnSync('python3', [path.join(ROOT, 'tools/field3_apply.py'), '--check']).status === 0, '1. canonical/map-fields.json is tools/field3_apply.py\'s output');
const F3 = J('docs/design/field3-2026-12-01.json'), FL = F3._fields, MF = J('canonical/map-fields.json').maps;
const WANT = {gatorChannels:{gatorChannels:2}, stalactites:{stalactites:25}, timberfall:{timberfall:25}, mudFlats:{mudFlats:2, tide:true}, highBranches:{highBranches:2}, desertChill:{desertChill:true}};
Object.entries(WANT).forEach(([f, r])=> ok(FL[f] && JSON.stringify(FL[f].rules) === JSON.stringify(r) && FL[f].built, `1. field ${f}: ${JSON.stringify(r)}`));
ok(!FL.caveIn && !Object.values(MF).some(m=> m.map <= 40 && (m.pool.includes('caveIn') || Object.values(m.fights).some(f=> f.fields.includes('caveIn')))), '1. Cave-in is gone from Maps 0-40 (Stalactites replace it)');
// 2026-12-19 (FIELDFIX1, decision FIELDFIX1-1, the owner's rules 12-03 / 12-06): Map 1 Twilight -> Restless Sky (Twilight names Nocturnal, Map 7),
// Map 9 -Sulphur Fumes (names Dry, Map 19) +Thick Fog, Map 12 -Fern Thicket (names Evasive, Map 15) +Thunderstorm; was his TILES1 list for these three
const POOL = {mf:['restless', 'midsummer', 'rain'], mw:['gatorChannels', 'cypressKnees', 'fog', 'tide'], mu:['sporeCloud', 'funkySpores', 'longNight', 'rain'], m4:['dark', 'stalactites', 'echoes', 'fog'],
  mr:['timberfall', 'fog', 'rain', 'timberFair', 'thunderstorm'], mk:['mudFlats', 'tide', 'mangroveRoots', 'fog'], m2:['slippery', 'tide', 'dark'], m7:['awash', 'tide', 'thunderstorm'],
  ml:['tallGrass', 'midsummer', 'windy'], my:['highBranches', 'undergrowth', 'lianas', 'rain'], mpd:['mirage', 'desertChill', 'heatwave2', 'quicksand']};
Object.entries(POOL).forEach(([mid, p])=>{ const m = MF[mid]; if(!ok(m, `1. ${mid} in the file`)) return; ok([...m.pool].sort().join() === [...p].sort().join(), `1. Map ${m.map} ${m.name}: pool ${p.join(', ')} (${m.pool.join(', ')})`);
  ok(Object.values(m.fights).every(f=> f.fields.every(x=> p.includes(x))), `1. Map ${m.map}: every fight plays its pool's fields`);
  const own = p[0]; if(['gatorChannels', 'stalactites', 'timberfall', 'mudFlats', 'highBranches', 'desertChill', 'tallGrass'].includes(own)) ok(Object.values(m.fights).filter(f=> f.fields.includes(own)).length >= 3, `1. Map ${m.map}: its own ${own} plays in 3+ fights`); });
ok(MF.mh.name === 'Briar Garden', '1. Map 10 is "Briar Garden" (was The Briar Glade)');
// 2026-12-19 (FIELDFIX1-1): Seasons is the orchard's own field until Windfall, Harvest Moon and Wasp Nest are built (TILES1-8 / -9)
ok(JSON.stringify(MF.mtg.pool) === JSON.stringify(['rain', 'windy', 'timberFair', 'seasons']), '1. Map 11 (the orchard): its three fields and Seasons (FIELDFIX1); Windfall, Harvest Moon, Wasp Nest wait for TILES1-8 / -9');
{ const r = (mid, k)=> G.fightRules(mid, G.CONQUEST_MAPS.find(m=> m.id === mid).nodes.find(x=> x.key === k));
  ok(r('m4', '8-8').stalactites === 50 && r('m4', '8-8').dark === 'pitch' && !r('m4', '8-8').landslide, '1. the Caves boss: Stalactites 1 in 2 (was Cave-in 50) and Pitch Black');
  ok(r('mpd', '18-A-9').heatLevel === 3 && r('mpd', '18-A-9').quicksand === 3 && r('mpd', '18-A-1').desertChill === true && r('mpd', '18-A-2').heatLevel === 2 && !r('mpd', '18-A-3').sandstorm, '1. the Pale Desert: Desert Chill, Scorching II, no Sandstorm; the finale tunes Scorching III');
  ok(r('mk', '9-1').mudFlats === 2 && r('mk', '9-1').tide === true && !r('mk', '9-5').swampFever, '1. Mangrove Shallows: Mud Flats bring the Tide; no Swamp Fever');
  ok(r('mw', '5-1').gatorChannels === 2 && !r('mw', '5-1').swampFever && !r('mw', '5-7').swampFever, '1. Gatorback Swamp: Gator Channels, Swamp Fever is Map 7\'s own');
  ok(!r('m2', '4-1').permaTide && r('m2', '4-1').slippery && !r('m7', '10-2').rapids && r('ml', '15-1').tallGrass && !r('ml', '15-1').undergrowth && !r('my', '14-A-4').thunderstorm, '1. Sea Surge, River Rapids, Prairie Grass and the Canopy\'s storm are off their maps'); }

// ---- 2. Gator Channels: two columns a side, the same on both, Deep Water all fight; Wet and 1 water a round, not Tide units or flyers
{ const {e, P} = mk({gatorChannels:2}, 3); const ev1 = round(e, P, 1), c1 = colsOf(e, 'deepWater', 1);
  ok(c1.length === 2 && JSON.stringify(c1) === JSON.stringify(colsOf(e, 'deepWater', 2)) && c1.every(s=> Math.abs(s) <= 2), `2. two middle columns a side, mirrored (${c1})`);
  ok(ev1.some(x=> x.type === 'fieldTick' && x.field === 'gatorChannels' && JSON.stringify(x.cols) === JSON.stringify(c1)) && ev1.filter(x=> x.type === 'floorSet' && x.field === 'gatorChannels').length === 4, '2. one header event, four tiles marked as the field\'s');
  const s = c1[0], w = put(e, P, 1, 'f-wall', s), t = put(e, P, 2, 'f-tide', s), f = put(e, P, 1, 'f-fly', c1[1]); e.floorScan(P, so, {}, []);
  ok(w.water > 0 && t.water > 0 && !(f.water > 0), '2. a unit placed there is Wet (a Tide unit too), a flyer above it is not');
  for(let r = 2; r <= 6; r++) round(e, P, r);
  ok(w.hp === 35 && t.hp === 40 && f.hp === 40, `2. 1 water a round to the non-Tide unit, none to the Tide unit or the flyer (${w.hp}/${t.hp}/${f.hp})`);
  ok(kinds(e, 'deepWater').length === 4 && Object.values(e.getFloors()).every(x=> x.rounds == null), '2. the channels stay all fight'); }
{ const pick = (seed, rules)=>{ const {e, P} = mk(rules || {gatorChannels:true}, seed); round(e, P, 1); return colsOf(e, 'deepWater', 1).join(); };
  ok(pick(11) === pick(11), '2. a seed repeats its columns'); ok(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(s=> pick(s))).size > 2, '2. the columns vary with the seed');
  ok(pick(4, {gatorChannels:3}).split(',').length === 3, '2. rules.gatorChannels 3: three columns a side'); }
{ const {e, P} = mk({}, 3); round(e, P, 1); ok(!Object.keys(e.getFloors()).length, '2. no field, no tiles'); }
{ const {e, P} = mk({gatorChannels:2}, 3); round(e, P, 5); ok(kinds(e, 'deepWater').length === 4, '2. a resumed fight (a new engine, its first round start past round 1) lays them again');
  round(e, P, 6); ok(kinds(e, 'deepWater').length === 4, '2. ... once'); }

// ---- 3. High Branches: High Ground on two columns a side, all fight; a unit there gets its shots +1 (TILES1-CORE's rule)
{ const {e, P} = mk({highBranches:2}, 5); round(e, P, 1); const c = colsOf(e, 'highGround', 1);
  ok(c.length === 2 && JSON.stringify(c) === JSON.stringify(colsOf(e, 'highGround', 2)), `3. High Ground on two mirrored columns (${c})`);
  const a = put(e, P, 1, 'f-wall', c[0]); ok(e.floorAt(1, a.slot).kind === 'highGround' && e.floorAt(1, a.slot).n === 1, '3. a unit placed there stands on High Ground 1');
  for(let r = 2; r <= 5; r++) round(e, P, r); ok(kinds(e, 'highGround').length === 4, '3. the branches stay all fight'); }

// ---- 4. Mud Flats: Mud on two columns a side at each Ebb, gone at the Flow; a unit standing there sinks in (Wait +1) and loses Swift
{ const {e, P} = mk({mudFlats:2, tide:true}, 9); const u = row5(e, P, 'f-swift'); const mudAt = [];
  for(let r = 1; r <= 6; r++){ const ev = round(e, P, r); mudAt.push(kinds(e, 'mud').length + (ev.some(x=> x.type === 'tide' && x.tide === 'ebb') ? 'e' : '')); }
  ok(JSON.stringify(mudAt) === JSON.stringify(['0', '0', '4e', '0', '4e', '0']), `4. Mud on the Ebb rounds only (3, 5), 2 a side (${mudAt})`);
  const {e: e2, P: P2} = mk({mudFlats:2, tide:true}, 9); const v = row5(e2, P2, 'f-swift'); round(e2, P2, 1); round(e2, P2, 2); const w0 = v[1][-2].wait; round(e2, P2, 3);
  const c = colsOf(e2, 'mud', 1), sunk = v[1][c[0]], dry = v[1][[-2, -1, 0, 1, 2].find(s=> !c.includes(s))];
  ok(sunk.wait === (w0 || 9) + 1 && dry.wait === 9, `4. the unit standing there sinks in: Wait +1 (${sunk.wait}), a dry one does not (${dry.wait})`);
  ok((e2.tileGrantOf(sunk, 1) || {}).swift === false && !e2.tileGrantOf(dry, 1), '4. on the Mud it has no Swift or Pounce (Mud\'s grant)');
  round(e2, P2, 4); ok(!kinds(e2, 'mud').length, '4. the Flow takes the mud away');
  const {e: e3, P: P3} = mk({mudFlats:2}, 9); row5(e3, P3); for(let r = 1; r <= 5; r++) round(e3, P3, r); ok(!kinds(e3, 'mud').length, '4. no Tide, no Ebb, no mud');
  const s1 = (()=>{ const {e, P} = mk({mudFlats:2, tide:true}, 21); round(e, P, 1); round(e, P, 2); round(e, P, 3); const a = colsOf(e, 'mud', 1).join(); round(e, P, 4); round(e, P, 5); return [a, colsOf(e, 'mud', 1).join()]; })();
  ok(s1[0] && s1[0] === s1[1], `4. the same columns each Ebb (${s1})`); }

// ---- 5. Stalactites: from round 2, P% a round: 2 to a unit (not a flyer), its slot Rubble on its own side for 3 rounds
{ const {e, P} = mk({stalactites:100}, 3); const u = row5(e, P); const ev1 = round(e, P, 1); ok(!ev1.some(x=> x.field === 'stalactites'), '5. nothing on round 1');
  const ev = round(e, P, 2), h = ev.find(x=> x.type === 'fieldTick' && x.field === 'stalactites'), hit = ev.find(x=> x.field === 'stalactiteHit');
  ok(h && hit && hit.dmg === 2 && hit.uid === h.uid, `5. one stalactite: 2 to the unit it falls on (${hit && hit.dmg})`);
  const pid = h && h.side === 'A' ? 1 : 2, other = 3 - pid;
  ok(h && (e.floorAt(pid, h.col) || {}).kind === 'rubble' && !(e.floorAt(other, h.col) || {}).kind && e.floorAt(pid, h.col).rounds === 3, '5. its slot turns to Rubble on its own side only, for 3 rounds');
  ok(ev.some(x=> x.type === 'floorSet' && x.kind === 'rubble' && x.field === 'stalactites'), '5. the Rubble is marked as the field\'s'); }
{ const {e, P} = mk({stalactites:100}, 3); const f = put(e, P, 1, 'f-fly', 0); round(e, P, 1); const ev = round(e, P, 2); const h = ev.find(x=> x.field === 'stalactites');
  ok(h && h.clear && f.hp === 40 && (e.floorAt(1, 0) || {}).kind === 'rubble', '5. a flyer is clear of it (no damage), the ground still turns to Rubble'); }
{ let k = 0; for(let s = 1; s <= 400; s++){ const {e, P} = mk({stalactites:true}, s); put(e, P, 1, 'f-wall', 0); round(e, P, 1); if(round(e, P, 2).some(x=> x.field === 'stalactites')) k++; }
  ok(k > 70 && k < 130, `5. 1 in 4 by default (${k}/400)`); }
{ const {e, P} = mk({stalactites:100}, 3); put(e, P, 1, 'f-wall', 0); round(e, P, 1); round(e, P, 2); const kept = []; for(let r = 3; r <= 6; r++){ round(e, P, r); kept.push(kinds(e, 'rubble').length); }
  ok(kept.some(x=> x >= 1), '5. the Rubble stays its rounds (' + kept + ')'); }

// ---- 6. Timberfall: a column, both sides: 4 to each unit there (not a flyer), both slots Rubble
{ const {e, P} = mk({timberfall:100}, 5); const u = row5(e, P); round(e, P, 1); const ev = round(e, P, 2), h = ev.find(x=> x.type === 'fieldTick' && x.field === 'timberfall'), hits = ev.filter(x=> x.field === 'timberfallHit');
  ok(h && hits.length === 2 && hits.every(x=> x.dmg === 4) && u[1][h.col].hp === 36 && u[2][h.col].hp === 36, `6. a redwood falls along column ${h && h.col}: 4 to both units`);
  ok(h && (e.floorAt(1, h.col) || {}).kind === 'rubble' && (e.floorAt(2, h.col) || {}).kind === 'rubble', '6. both slots turn to Rubble');
  ok([-2, -1, 0, 1, 2].filter(s=> s !== h.col).every(s=> u[1][s].hp === 40 && u[2][s].hp === 40), '6. the other columns are untouched'); }
{ const {e, P} = mk({timberfall:100}, 5); const f = put(e, P, 1, 'f-fly', 0), w = put(e, P, 2, 'f-wall', 0); round(e, P, 1); const ev = round(e, P, 2);
  ok(f.hp === 40 && w.hp === 36 && ev.filter(x=> x.field === 'timberfallHit').length === 1, '6. a flyer is above the falling tree'); }

// ---- 7. Desert Chill: Frigid's chill on the night rounds only (day 1-3, night 4-6), one unit a side; cold-resistant units spared; with Scorching by day
{ const {e, P} = mk({desertChill:true, phase:'cycle'}, 3); row5(e, P); const per = [];
  for(let r = 1; r <= 9; r++){ const ev = round(e, P, r); per.push(ev.filter(x=> x.type === 'fieldTick' && x.field === 'desertChill').length + (e.getPhase() === 'night' ? 'n' : 'd')); }
  ok(JSON.stringify(per) === JSON.stringify(['0d', '0d', '0d', '2n', '2n', '2n', '0d', '0d', '0d']), `7. a chill a side on each night round, none by day (${per})`); }
{ const {e, P} = mk({desertChill:true, phase:'cycle'}, 3); const c = put(e, P, 1, 'f-cold', 0), w = put(e, P, 2, 'f-wall', 0); for(let r = 1; r <= 4; r++) round(e, P, r);
  ok(!(c.frozen > 0) && w.frozen > 0, '7. a cold-resistant unit is spared, the other gets its freeze counter'); }
{ const {e, P} = mk({desertChill:true, phase:'cycle', field:'heatwave', heatLevel:2}, 3); row5(e, P); const k = {heat:[], chill:[]};
  for(let r = 1; r <= 6; r++){ const ev = round(e, P, r); k.heat.push(ev.filter(x=> x.field === 'heatwave').length); k.chill.push(ev.filter(x=> x.field === 'desertChill').length); }
  ok(k.heat.slice(0, 3).every(x=> x > 0) && k.heat.slice(3).every(x=> x === 0) && k.chill.slice(0, 3).every(x=> x === 0) && k.chill.slice(3).every(x=> x > 0), `7. Scorching II by day, Desert Chill by night (${k.heat} / ${k.chill})`); }
{ const per = rules=>{ const {e, P} = mk(rules, 3); row5(e, P); for(let r = 1; r <= 3; r++) round(e, P, r); const ev = round(e, P, 4); return ev.filter(x=> x.type === 'fieldTick').map(x=> x.uid).join(); };
  ok(per({field:'frozen'}) === per({field:'frozen'}), '7. Frigid\'s chill is unchanged by the move into frostTick (a seed repeats)'); }

// ---- 8. the Rubble at the centre, the CPU and the field's tiles
{ const {e, P} = mk({}, 3); e.layTile(1, 0, 'rubble', 1, null, so, [], {by:1, rounds:3});
  ok(JSON.stringify(e.legalSlots(P[1])) === JSON.stringify([-1, 1]), `8. a side with no unit and Rubble at the centre starts beside it (${e.legalSlots(P[1])})`);
  ok(JSON.stringify(e.legalSlots(P[2])) === JSON.stringify([0]), '8. the other side starts at the centre as ever'); }
{ let wet = 0, tideIn = 0, t = 0;
  for(let s = 1; s <= 30; s++){ const {e, P} = mk({gatorChannels:2}, s, {aiAim:true}); round(e, P, 1); const c = colsOf(e, 'deepWater', 2); put(e, P, 2, 'f-wall', 0);
    if(!e.legalSlots(P[2]).some(x=> !c.includes(x))) continue; // only boards where a dry slot is legal
    const sl = e.aiChooseSlot(P, 2, 'f-unit'), st = e.aiChooseSlot(P, 2, 'f-tide'); t++; if(c.includes(sl)) wet++; if(c.includes(st)) tideIn++; }
  ok(t >= 15 && wet === 0, `8. the CPU keeps a unit out of the channels while a dry slot is legal (${wet}/${t})`); ok(tideIn > 0, `8. a Tide unit may stand in them (${tideIn}/${t})`); }
{ let n0 = 0, n1 = 0; for(let s = 1; s <= 30; s++){ const {e, P} = mk({}, s, {aiAim:true}); round(e, P, 1); put(e, P, 2, 'f-wall', 0); e.layTile(2, 1, 'deepWater', 1, null, so, [], {by:1, rounds:3}); const sl = e.aiChooseSlot(P, 2, 'f-unit'); if(sl === 1) n1++; else n0++; }
  ok(n1 > 0, `8. a tile a card laid is not read by the CPU (as before: ${n1}/${n0 + n1} into it)`); }

// ---- 9. the real fights lay them: each map's fight through the game's fightRules, its first rounds on a full row
{ const fightOf = (mid, k)=> G.CONQUEST_MAPS.find(m=> m.id === mid).nodes.find(x=> x.key === k);
  const runFight = (mid, k, rounds)=>{ const r = G.fightRules(mid, fightOf(mid, k)), {e, P} = mk(r, 13); row5(e, P); const ev = []; for(let i = 1; i <= rounds; i++) ev.push(...round(e, P, i)); return {e, ev}; };
  ok(kinds(runFight('mw', '5-1', 1).e, 'deepWater').length === 4, '9. Gatorback Swamp 5-1: the channels are laid');
  ok(kinds(runFight('my', '14-A-1', 1).e, 'highGround').length === 4, '9. The Canopy 14-A-1: the branches are laid');
  ok(runFight('mk', '9-1', 3).ev.some(x=> x.field === 'mudFlats'), '9. Mangrove Shallows 9-1: the mud comes at the first Ebb');
  ok(runFight('m4', '8-8', 8).ev.some(x=> x.field === 'stalactites'), '9. the Caves boss: a stalactite falls within 8 rounds');
  ok(runFight('mr', '13-2', 10).ev.some(x=> x.field === 'timberfall'), '9. Redwood Giants 13-2: a redwood falls within 10 rounds');
  ok(runFight('mpd', '18-A-1', 5).ev.some(x=> x.field === 'desertChill'), '9. the Pale Desert 18-A-1: the night chills');
  { const a = runFight('mw', '5-3', 6).ev.map(x=> x.type + (x.field || '') + (x.uid || '')).join(), b = runFight('mw', '5-3', 6).ev.map(x=> x.type + (x.field || '') + (x.uid || '')).join(); ok(a === b, '9. a seeded fight repeats'); } }

// ---- 10. the app
const app = rd('arena_app.js'), fxa = rd('bramblewood-fx-a.js'), eng = rd('bramblewood-engine.js');
{ const L = app.split('\n'), lineOf = (re, from)=> L.findIndex((l, i)=> i >= (from || 0) && re.test(l));
  const stub = new Proxy(function(){ return ''; }, {get:(t, k)=> k === Symbol.toPrimitive ? ()=> '' : stub, apply:()=> ''});
  const g0 = {TX, console, Math, JSON, Object, Array, String, Number, Set, Map, RegExp, Date, Symbol, Boolean, Error, parseInt, parseFloat, isNaN, Infinity, NaN, undefined, escapeHtml: s=> String(s), adminModeEnabled: false};
  const ctx = vm.createContext(new Proxy(g0, {has: ()=> true, get: (t, k)=> k in t ? t[k] : (typeof k === 'string' && /^[A-Z_]+$/.test(k) ? {} : stub), set: (t, k, v)=>{ t[k] = v; return true; }}));
  const a3 = lineOf(/^const VOLCANO_LEVELS = /), b3 = lineOf(/^function simulateSkirmishVsDeckSeeded\(/, a3); let X = null;
  try{ vm.runInContext(L.slice(a3, b3).join('\n') + '\n;this.__X = {fieldConditionRows, FIELD2, weatherGradeOf, fieldGradeName};', ctx); X = ctx.__X; }catch(e){ ok(false, '10. the rows load in a sandbox: ' + e.message); }
  if(X){ const row = (r, k)=> X.fieldConditionRows(r).find(x=> x.key === k) || {};
    ok(row({gatorChannels:2}, 'gatorChannels').name === 'Gator Channels' && row({gatorChannels:3}, 'gatorChannels').text === TX('ui.tf20-gator', {n: 3}), '10. Gator Channels\' row says its slots a side');
    ok(row({stalactites:50}, 'stalactites').short === TX('ui.tf20-stalactites-short', {n: 50}) && row({stalactites:true}, 'stalactites').text === TX('ui.tf20-stalactites', {n: 25}), '10. Stalactites\' row says its odds (a boss\'s 50%)');
    ['timberfall', 'mudFlats', 'highBranches', 'desertChill'].forEach(k=> ok(row({[k]: true}, k).name && row({[k]: true}, k).codex, `10. ${k} has a row with a Codex line`));
    ok(row({thunderstorm:1, thunderstormCount:2}, 'thunderstorm').name === 'Thunderstorm II' && row({graspingBriars:true, graspingBriarsCount:2}, 'graspingBriars').name.endsWith(' II') && row({funkySpores:2}, 'funkySpores').name === 'Funky Spores II', '10. a boss\'s ×2 is its grade: II (the owner\'s numerals)');
    ok(row({thunderstorm:1}, 'thunderstorm').name === 'Thunderstorm' && !/ I$/.test(row({haunted:true}, 'haunted').name), '10. the base grade has no numeral');
    ok(X.fieldGradeName('Scorching', X.weatherGradeOf('heatwave', {heatLevel:2})) === 'Scorching II' && X.fieldGradeName('Scorching', X.weatherGradeOf('heatwave', {heatLevel:3})) === 'Scorching III' && X.fieldGradeName('Thick Fog', X.weatherGradeOf('fog', {fogOdds:50})) === 'Thick Fog II' && X.fieldGradeName('Scorching', X.weatherGradeOf('heatwave', {})) === 'Scorching', '10. the weather card\'s grade: Scorching II / III, Thick Fog II, Scorching');
    ok(row({wind:'gale'}, 'gale').name === 'Gale II', '10. Gale is the wind\'s II');
    ok(row({tallGrass:true}, 'tallGrass').text === TX('ui.tf20-tall-grass') && !/Backstab/.test(row({tallGrass:true}, 'tallGrass').text + row({tallGrass:true}, 'tallGrass').short), '10. Tall Grass\'s face names no Backstab (first on Map 34; it is in the Codex line)'); } }
ok(/function tf20LogText/.test(app) && /function tf20Vfx/.test(app) && /try\{ tf20Vfx\(ev\); \}catch\(e\)\{\}/.test(app) && /const t20 = tf20LogText\(ev, nm\); if\(t20\) return t20; \}[^\n]*\n  \{ const q = eqLogText/.test(app), '10. the log (before EQ\'s, so a field\'s tiles log once) and the looks are wired');
['channelsRise', 'branchRustle', 'stalactiteDrop', 'timberFall', 'nightChill'].forEach(k=> ok(new RegExp('\\n    ' + k + '\\(\\)\\{').test(app), `10. SoundKit cue ${k}`));
ok(/o\.spire \? 'fxa-rock fxa-spire' : o\.log \? 'fxa-rock fxa-log'/.test(fxa) && /\.fxa-rock\.fxa-spire\{/.test(fxa) && /\.fxa-rock\.fxa-log\{/.test(fxa), '10. FX.A.landslide\'s spires and logs');
ok(/\['gatorchannels', 'stalactites', 'timberfall', 'mudflats', 'highbranches', 'desertchill'\]\.forEach\(k=>\{ FIELD_ART\[k\]/.test(app), '10. the six art keys (pictures come later)');
ok(/'stalactites', 'timberfall', 'mudFlats', 'desertChill' \/\* TILES1-FIELDS20 \*\/, 'funkySpores', 'icefall' \/\* FIELD3 \*\/\]\.filter/.test(eng), '10. the field breaker pauses them');
ok(fs.existsSync(path.join(ROOT, 'tools/effects-lab/manifest/tf20.js')) && /^tf20Ring$/m.test(rd('tools/effects-lab/fx-src-extra.txt')), '10. the Effects Lab entries');
// texts: every key in English and the 12 packs (lang/<code>.json keyed by the English, emoji peeled)
const CODES = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], keys = Object.keys(TEXT).filter(k=> k.startsWith('ui.tf20-'));
ok(keys.length >= 36, `10. ${keys.length} TX keys`);
const peel = s=> s.replace(/^[\s\p{Extended_Pictographic}\p{So}\p{Sk}️‍]*/u, '');
CODES.forEach(c=>{ const p = J(`lang/${c}.json`), miss = keys.filter(k=> p[peel(TEXT[k])] == null); ok(!miss.length, `10. ${c}: every TILES1-FIELDS20 text (${miss.slice(0, 4).join(', ')})`); });

console.log(fail ? `tiles1-fields20: ${fail} of ${n} checks failed` : `tiles1-fields20: all ${n} checks passed`);
process.exit(fail ? 1 : 0);
