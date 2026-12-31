#!/usr/bin/env node
// 2026-12-01 (package FIELD3-A/B, owner FIELD3-1..3 "a", docs/design/field3-2026-12-01.md): every Maps 0-40 fight gets its fields from
// canonical/map-fields.json (tools/field3_apply.py) through fightRules; no two fights in a row share a set; each boss's tune applies (and only
// there, inside the damage rule); Funky Spores (every E-th round, N units a side, blue Asleep / pink Confused / green 1 Poison, poison-proof
// spared); the units-a-side counts; Fog odds; Icefall. Plus the app's wiring (rows, pips, logs, looks, the music warp).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const H = require('./lib/harness.js'), E = H.Engine, B = require('../tools/lib_bramble.js');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } return !!c; };
const R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---- 1. the data: the file is the tool's output; every listed fight gets its fields, the boss its tune
ok(cp.spawnSync('python3', [path.join(ROOT, 'tools/field3_apply.py'), '--check']).status === 0, '1. canonical/map-fields.json is tools/field3_apply.py\'s output');
const D = JSON.parse(R('docs/design/field3-2026-12-01.json')), MF = JSON.parse(R('canonical/map-fields.json')), G = B.G, MAPS = G.CONQUEST_MAPS;
const COUNT = {sporeCloud:'sporeCloudCount', tangledRoots:'tangledRootsCount', graspingBriars:'graspingBriarsCount', haunted:'hauntedCount', thunderstorm:'thunderstormCount', awash:'awashCount'};
const want = (fid, tuned)=>{ const r = Object.assign({}, D._fields[fid].rules); Object.entries(tuned || {}).forEach(([k, v])=>{ if(k === 'count') r[COUNT[D._fields[fid].as || fid]] = v; /* BIOME3 (2026-12-06): a renamed field counts on its base's key */ else if(k === 'every') r.funkySporesEvery = v; else r[k] = v; }); return r; };
const setOf = r=> Object.keys(D._fields).filter(fid=> Object.entries(D._fields[fid].rules).every(([k, v])=> r[k] === v || (v === true && r[k]) || (k === 'heatLevel' && r.field === 'heatwave' && r.heatLevel > 0))).sort().join('+');
let fights = 0;
for(let i = 0; i <= 40; i++){ const e = D[String(i)], mid = e.mapId, map = MAPS.find(m=> m.id === mid);
  if(e.pending){ ok(!Object.keys((MF.maps[mid] || {}).fights || {}).length, `1. Map ${i} (${mid}) is pending: no fights in the file`); continue; }
  ok(map && MF.maps[mid], `1. Map ${i} ${mid} is built and in the file`); if(!map) continue;
  const node = k=> map.nodes.find(x=> x.key === k), order = Object.keys(e.fights).concat(e.boss.node);
  let prev = null;
  order.forEach(k=>{ const nd = node(k); if(!ok(nd, `1. ${mid} ${k} exists`)) return; fights++;
    const isBoss = k === e.boss.node, ids = isBoss ? e.boss.picks : e.fights[k], r = G.fightRules(mid, nd);
    ids.forEach(fid=>{ const w = want(fid, isBoss ? e.boss.tuned[fid] : null);
      Object.entries(w).forEach(([kk, v])=> ok(JSON.stringify(r[kk]) === JSON.stringify(v), `1. ${mid} ${k}: ${fid} sets ${kk}=${JSON.stringify(v)} (${JSON.stringify(r[kk])})`)); });
    // fields the fight leaves out stay off (the pool's others)
    e.pool.filter(fid=> !ids.includes(fid) && !(isBoss && e.boss.tuned[fid])).forEach(fid=>{ const w = D._fields[fid].rules;
      const on = Object.entries(w).every(([kk, v])=> JSON.stringify(r[kk]) === JSON.stringify(v)) && !ids.some(x=> Object.keys(D._fields[x].rules).some(kk=> kk in w));
      ok(!on, `1. ${mid} ${k}: ${fid} is off`); });
    const s = ids.slice().sort().join('+'); ok(s !== prev, `2. ${mid} ${k}: not the same set as the fight before (${s})`); prev = s;
    // tunes only on the boss; the damage rule (1 to every unit, 2 to one)
    if(!isBoss) ['fogOdds', 'funkySporesEvery', ...Object.values(COUNT)].forEach(kk=> ok(r[kk] == null, `3. ${mid} ${k}: no ${kk} off the boss`));
    ok(!(Number(r.thunderstorm) > 2) && !(Number(r.hail) > 1) && !(Number(r.crushingDepths) > 1) && !(Number(r.glassStorm) > 1) && !(Number(r.lavaSpout) > 1), `3. ${mid} ${k}: inside the damage rule`); }); }
ok(fights >= 200, `1. ${fights} fights checked on Maps 0-40`);
// the boss tunes by name
const bossR = (mid, k)=> G.fightRules(mid, MAPS.find(m=> m.id === mid).nodes.find(x=> x.key === k));
{ const r = bossR('mu', '7-6'); ok(r.funkySpores === 2 && r.funkySporesEvery === 2 && r.phase === 'night' && !r.sporeCloud, '3. the Morel Monarch: Funky Spores ×2 every 2nd round, The Long Night'); }
ok(bossR('mr', '13-8').fogOdds === 50 && bossR('mr', '13-8').field === 'fog', '3. the Stag-Lord: Fog 1 in 2');
ok(bossR('mq', '1-A-5').thunderstormCount === 2 && bossR('m7', '10-9').awashCount === 2 && bossR('m8', '6-8').hauntedCount === 2, '3. Clovermead / Coral Current / Sable Swampmire bosses: ×2 a side');
ok(bossR('mpd', '18-A-9').heatLevel === 3 && bossR('mpd', '18-A-9').quicksand === 3, '3. the Pale Desert finale tunes two');
// 2026-12-03 (FIELD4, owner 12-03 15:18): Icefall names Mountain Climbers, first on Map 26, so it moved from the Ice Hollow (Map 23, now Frigid) to the Aerie Vault (for Hail)
ok(bossR('mi', '17-A-4').slippery === 50 && bossR('mi', '17-A-4').field === 'frozen' && !bossR('mi', '17-A-4').icefall && bossR('mi', '17-A-4').dark === 'dark', '3. the Hollow King: Slippery 50 + Frigid + Darkness');
// 2026-12-19 (FIELDFIX1, TESTDEBT4-B11): Icefall names Mountain Climber (first on Map 28): Prairie Grass, the Scout Camp's own, takes its place,
// and Spring Rain the Gale's (measured back in band)
ok(bossR('mv', '11-A-4').undergrowthAs === 'prairieGrass' && !bossR('mv', '11-A-4').icefall && bossR('mv', '11-A-4').thunderstorm === 2 && bossR('mv', '11-A-4').field === 'rain', '3. the Roost Mother: Storm 2 a bolt + Prairie Grass + Spring Rain (FIELDFIX1; was Gale + Icefall)');
// the table defaults the file turns off, the backdrops it keeps, the fallback
{ const r = bossR('mo', '0-B-4'); ok(!r.misty && r.tangledRootsCount === 2 && r.haunted && r.hauntedAs === 'owlCalls', '4. The Old Bramble boss: Roots ×2 and Owl Calls; Mist is Map 0\'s own (BIOME3, 2026-12-06; was Mist kept)'); }
ok(G.fightRules('m4', MAPS.find(m=> m.id === 'm4').nodes.find(x=> x.key === '8-2')).dark === false, '4. Caves & Alcoves 8-2: no Darkness (Landslide + Fog of War)');
ok(G.fightRules('md', MAPS.find(m=> m.id === 'md').nodes.find(x=> x.key === '18-1')).wind === 'windy', '4. The Glass Dunes keep their Windy backdrop');
ok(G.fightRules('mt', MAPS.find(m=> m.id === 'mt').nodes.find(x=> x.key === '16-2')).phase === 'cycle', '4. The Pinewood Taiga without The Long Night cycles');
ok(G.fightRules('m22', MAPS.find(m=> m.id === 'm22').nodes.find(x=> x.key === '22-8')).eruption === 0, '4. the Rimefire Caldera: no Scorched Ground');
{ const mz = MAPS.find(m=> m.id === 'mz'), r = G.fightRules('mz', mz.nodes[0]); ok(r.sporeCloud === true && r.dark === 'dark', '4. a side map (Mycelium Deep) keeps its mapField and table fields'); }
{ const mlb = MAPS.find(m=> m.id === 'mlb'); ok(!((MF.maps.mlb || {}).fights || {})[mlb.nodes[0].key] && G.fightRules('mlb', mlb.nodes[0]).misty !== false, '4. the Long Burrow (pending) is not in the file'); }

// ---- 5. the engine: Funky Spores, the counts, Fog odds, Icefall
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {'f3-wall': U('f3-wall'), 'f3-hit': U('f3-hit', {}, {attack:3}), 'f3-fly': U('f3-fly', {flying:true}), 'f3-wake': U('f3-wake', {wakeful:true}),
  'f3-tower': U('f3-tower', {}, {cardType:'structure', archetypes:['Structure']}), 'f3-ghost': U('f3-ghost', {ghost:true})});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(rules, seed, o){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), Object.assign({recordEvents:true, battleMode:'open', rules}, o || {})); return {e, P:{1:e.newPlayer(1, {}), 2:e.newPlayer(2, {})}}; }
function put(e, P, pid, id, slot){ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncSlots(pl); return c; }
const rounds = (e, P, k)=>{ const out = []; for(let r = 1; r <= k; r++){ const ev = []; e.roundStart(P, r, so, {}, ev); out.push(ev); } return out; };
// Funky Spores: rounds 2 and 4 only; N a side; the three colours do their thing; poison-proof spared
{ const seen = {blue:0, pink:0, green:0}; let okRounds = true, okCount = true, okProof = true, okState = true;
  for(let s = 1; s <= 40; s++){ const {e, P} = mk({funkySpores:2, funkySporesEvery:2}, s); const tw = put(e, P, 1, 'f3-tower', -2);
    [-1, 0, 1].forEach(sl=> put(e, P, 1, 'f3-wall', sl)); [-1, 0, 1, 2].forEach(sl=> put(e, P, 2, 'f3-wall', sl));
    const R4 = rounds(e, P, 4);
    R4.forEach((ev, i)=>{ const head = ev.filter(x=> x.type === 'fieldTick' && x.field === 'funkySpores' && x.uid == null), hits = ev.filter(x=> x.field === 'funkySpores' && (x.uid != null || x.targetUid != null));
      if(head.length !== ((i + 1) % 2 === 0 && i > 0 ? 1 : 0)) okRounds = false;
      if(head.length){ ['A', 'B'].forEach(sd=>{ const mine = hits.filter(x=> x.side === sd), u = new Set(mine.map(x=> x.uid != null ? x.uid : x.targetUid)); if(mine.length !== 2 || u.size !== 2) okCount = false; }); }
      hits.forEach(x=>{ seen[x.colour]++; const uid = x.uid != null ? x.uid : x.targetUid; if(uid === tw.uid) okProof = false;
        if(x.colour === 'blue' && !(x.kind === 'sleep' && x.left >= 1)) okState = false; if(x.colour === 'pink' && x.kind !== 'confuse') okState = false; if(x.colour === 'green' && !(x.type === 'fieldTick' && x.poison === 1)) okState = false; }); }); }
  ok(okRounds, '5. Funky Spores: a burst on rounds 2 and 4, none on 1 and 3');
  ok(okCount, '5. Funky Spores ×2: two different units a side each burst');
  ok(okProof, '5. Funky Spores: a Structure (poison-proof) breathes nothing');
  ok(okState, '5. Funky Spores: blue Asleep, pink Confused, green 1 Poison');
  ok(seen.blue > 10 && seen.pink > 10 && seen.green > 10, `5. Funky Spores: all three colours roll (${JSON.stringify(seen)})`); }
{ const {e, P} = mk({funkySpores:1, funkySporesEvery:2}, 3); const a = put(e, P, 1, 'f3-wall', 0); put(e, P, 2, 'f3-wall', 0); e.roundStart(P, 1, so, {}, []); const ev = []; e.roundStart(P, 2, so, {}, ev);
  const x = ev.find(y=> y.field === 'funkySpores' && (y.uid === a.uid || y.targetUid === a.uid));
  ok(x && (x.colour === 'green' ? a.poison === 1 : x.colour === 'blue' ? a.asleep >= 1 : a.confused === 1), `5. the spore's status is on the unit (${x && x.colour})`);
  if(x && x.colour === 'pink'){ e.endOfRoundUpkeep(P, so, {}, []); ok(!(a.confused > 0), '5. a pink spore\'s Confused lasts the round'); } }
{ let wakes = 0; for(let s = 1; s <= 30; s++){ const {e, P} = mk({funkySpores:1}, s); const w = put(e, P, 1, 'f3-wake', 0); e.roundStart(P, 1, so, {}, []); const ev = []; e.roundStart(P, 2, so, {}, ev);
    const x = ev.find(y=> y.field === 'funkySpores' && y.targetUid === w.uid && y.colour === 'blue'); if(x){ wakes++; ok(x.kind === 'wakeful' && !(w.asleep > 0), '5. a Wakeful unit shrugs a blue spore'); } } ok(wakes > 0, `5. a blue spore found the Wakeful unit (${wakes})`); }
// the counts: N different units a side (1 when unset)
const pickCount = (rules, kind, field, seed)=>{ const {e, P} = mk(rules, seed); [-1, 0, 1, 2].forEach(sl=>{ put(e, P, 1, 'f3-wall', sl); put(e, P, 2, 'f3-wall', sl); });
  e.roundStart(P, 1, so, {}, []); const ev = []; e.roundStart(P, 2, so, {}, ev);
  const xs = ev.filter(x=> field ? (x.type === 'fieldTick' && x.field === field && x.uid != null) : (x.type === 'statusFx' && x.kind === kind));
  return ['A', 'B'].map(sd=> new Set(xs.filter(x=> x.side === sd).map(x=> x.uid != null ? x.uid : x.targetUid)).size); };
[['sporeCloud', 'sleep'], ['tangledRoots', 'webbed'], ['graspingBriars', 'tangled'], ['haunted', 'frightened']].forEach(([k, kind])=>{
  const one = pickCount({[k]: true}, kind, null, 5), two = pickCount({[k]: true, [k + 'Count']: 2}, kind, null, 5);
  ok(one[0] === 1 && one[1] === 1, `6. ${k}: 1 unit a side by default (${one})`); ok(two[0] === 2 && two[1] === 2, `6. ${k}Count 2: 2 different units a side (${two})`); });
{ const one = pickCount({thunderstorm:1}, null, 'thunderHit', 5), two = pickCount({thunderstorm:1, thunderstormCount:2}, null, 'thunderHit', 5);
  ok(one.join() === '1,1' && two.join() === '2,2', `6. thunderstormCount 2: two bolts a side (${one} / ${two})`); }
{ const cnt = rules=>{ const {e, P} = mk(rules, 9); [-1, 0, 1].forEach(sl=>{ put(e, P, 1, 'f3-wall', sl); put(e, P, 2, 'f3-wall', sl); }); e.roundStart(P, 1, so, {}, []); const ev = []; e.roundStart(P, 2, so, {}, ev);
    return new Set(ev.filter(x=> x.type === 'fieldTick' && x.field === 'awash' && x.uid != null).map(x=> x.uid)).size; };
  ok(cnt({awash:true}) === 1 && cnt({awash:true, awashCount:2}) === 2, '6. awashCount 2: the currents wash two different units a round'); }
// a count-1 field draws exactly as before (one draw a side): the same unit on the same seed
{ const pick = rules=>{ const {e, P} = mk(rules, 11); [-1, 0, 1].forEach(sl=> put(e, P, 2, 'f3-wall', sl)); e.roundStart(P, 1, so, {}, []); const ev = []; e.roundStart(P, 2, so, {}, ev); return (ev.find(x=> x.kind === 'sleep') || {}).targetUid; };
  ok(pick({sporeCloud:true}) === pick({sporeCloud:true, sporeCloudCount:1}), '6. Count 1 is the old pick'); }
// Fog odds: rules.fogOdds 100 makes every non-flyer swing miss; the default stays 1 in 3
{ const misses = (rules, seeds)=>{ let m = 0, t = 0; for(let s = 1; s <= seeds; s++){ const {e, P} = mk(rules, s, {field:'fog'}); put(e, P, 1, 'f3-hit', 0); put(e, P, 2, 'f3-wall', 0); const ev = []; e.resolveCombat(P, so, {}, ev, 1);
    ev.forEach(x=>{ if(x.side === 'A' && (x.type === 'hit' || (x.type === 'evaded' && x.reason === 'fog'))){ t++; if(x.type === 'evaded') m++; } }); } return [m, t]; };
  const [m1, t1] = misses({fogOdds:100}, 20), [m0, t0] = misses({}, 300);
  ok(t1 > 0 && m1 === t1, `7. fogOdds 100: every swing misses (${m1}/${t1})`); ok(t0 > 0 && m0 / t0 > 0.25 && m0 / t0 < 0.42, `7. Thick Fog's default is 1 in 3 (${m0}/${t0})`); }
// Icefall: Landslide's rule as cold
{ const {e, P} = mk({icefall:100}); const a = put(e, P, 1, 'f3-wall', 0), f = put(e, P, 1, 'f3-fly', 1), b = put(e, P, 2, 'f3-wall', 0); e.roundStart(P, 1, so, {}, []); const ev = []; e.roundStart(P, 2, so, {}, ev);
  const h = ev.find(x=> x.type === 'fieldTick' && x.field === 'icefall'), hits = ev.filter(x=> x.field === 'icefallHit');
  ok(h && h.amount === 3 && hits.length === 2 && hits.every(x=> x.dmgType === 'cold') && a.hp === 497 && b.hp === 497 && f.hp === 500, `8. Icefall 100: 3 cold to the units of three columns, Flyers spared (${a.hp}/${b.hp}/${f.hp})`); }
{ let k = 0; for(let s = 1; s <= 400; s++){ const {e, P} = mk({icefall:true}, s); put(e, P, 1, 'f3-wall', 0); e.roundStart(P, 1, so, {}, []); const ev = []; e.roundStart(P, 2, so, {}, ev); if(ev.some(x=> x.field === 'icefall')) k++; }
  ok(k > 70 && k < 130, `8. Icefall's default is 1 in 4 (${k}/400)`); }

// ---- 9. the app's wiring
const app = R('arena_app.js'), fxv = R('bramblewood-fx-v.js'), eng = R('bramblewood-engine.js');
ok(/const MAP_FIELDS_BASE = __MAP_FIELDS__;/.test(app) && /"__MAP_FIELDS__"/.test(R('assemble_arena.py')), '9. the build inlines canonical/map-fields.json');
ok(/funkySpores:\s*\{icon:'🍄'/.test(app) && /icefall:\s*\{icon:'🧊'/.test(app), '9. the Environment rows for Funky Spores and Icefall');
ok(/FIELD_PIP = Object\.fromEntries\(\['funkySpores', 'icefall'/.test(app), '9. their ⏱ pips');
ok(/function field3LogText/.test(app) && /function field3Vfx/.test(app) && /function funkyStamp/.test(app), '9. the log, the board and the timing');
ok(/function warp\(ms\)\{/.test(app) && /get themes\(\)\{ return SONGBOOK; \}, warp,/.test(app) && /Songbook\.warp\(window\.FX/.test(app), '9. the music warp (Songbook.warp since MUSIC2)');
ok(/function field3Event/.test(fxv) && /field3Event\(ev, env, o\)/.test(fxv) && /M\.sporeVolley = /.test(fxv) && /funky:\[18/.test(fxv), '9. FX.V section 9 and the funky layer');
ok(fs.existsSync(path.join(ROOT, 'tools/effects-lab/manifest/field3.js')), '9. the Effects Lab entries');
ok(/'funkySpores', 'icefall' \/\* FIELD3 \*\/\]\.filter/.test(eng), '9. the field-breaker sees both');
// the rows: ×N, a 2-bolt storm, Funky Spores' numbers (the TX keys exist in English)
const tx = R('bramblewood-texts.js');
['ui.f3-funky-name', 'ui.f3-funky', 'ui.f3-funky-short', 'ui.f3-funky-codex', 'ui.f3-icefall', 'ui.f3-icefall-name', 'ui.f3-icefall-short', 'ui.f3-count', 'ui.f3-fog-odds', 'ui.f3-log-funky', 'ui.f3-log-spore-blue', 'ui.f3-log-spore-pink', 'ui.f3-log-spore-green', 'ui.f3-log-icefall', 'ui.f3-log-icefall-hit'].forEach(k=> ok(tx.includes(`"${k}"`), `9. text ${k}`));

console.log(fail ? `field3: ${fail} of ${n} checks failed` : `field3: all ${n} checks passed`);
process.exit(fail ? 1 : 0);
