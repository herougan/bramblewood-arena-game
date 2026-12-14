#!/usr/bin/env node
// Package TILES1-CORE (2026-12-13, TILESPLAN1 row 1; TILES1-1 YET, its default a): the floors are tiles. Each part does something on a seeded board:
//   1 the table and the placer (TILE_KINDS, aliases, layTile: 3 rounds, all fight, the same kind keeps the higher, another kind replaces)
//   2 Trap folded in: a once tile, sprung by any entry (played, spawned, and now moved in), its kill dies at once; Slash & Burn's Hot Coal once
//   3 the Maps 0-20 tiles: Hot Coal, Deep Water, Mud, High Ground, Confusion Spores (+ the wind), Camouflage, Stage, Rubble
//   4 the layTile action (facing, its own slot, a row, under the unit hit)   5 hidden tiles   6 the app (icons, names, tips, log, looks, editor, texts x12)
//   node tests/tiles1-core-2026-12-13.js
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js'), E = H.Engine;
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:1, health:20, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  't-unit': U('t-unit', {}, {attack:2}), 't-wall': U('t-wall', {}, {attack:0, health:40, wait:9}), 't-fly': U('t-fly', {flying:true}, {attack:0, wait:9}),
  't-tide': U('t-tide', {tide:true}, {attack:0, wait:9}), 't-quick': U('t-quick', {quick:true, swift:true, pounce:3}, {attack:2}), 't-arch': U('t-arch', {arrow:2}, {attack:0, health:30}),
  't-trap': U('t-trap', {trap:true}, {attack:0, wait:9}), 't-slash': U('t-slash', {slashBurn:true}, {attack:50}), 't-big': U('t-big', {}, {attack:30, health:60}),
  't-mudder': U('t-mudder', {triggers:[{on:'onSpawn', do:'layTile', kind:'mud', amount:1}]}, {attack:0, wait:9}),
  't-row': U('t-row', {triggers:[{on:'onSpawn', do:'layTile', kind:'hotCoal', amount:1, row:3}]}, {attack:0, wait:9}),
  't-self': U('t-self', {triggers:[{on:'onSpawn', do:'layTile', kind:'stage', amount:1, who:'self'}]}, {attack:0, wait:9}),
  't-hitter': U('t-hitter', {triggers:[{on:'onHit', do:'layTile', kind:'spores', amount:1, sub:'subject'}]}, {attack:1}),
});
const mk = (seed, o)=>{ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), Object.assign({recordEvents:true, battleMode:'open'}, o || {})); return {e, P:{1:e.newPlayer(1, {}), 2:e.newPlayer(2, {})}}; };
const live = pl=> H.boardCards(pl).filter(c=> c && !c.gap && c.hp > 0);
const at = (pl, sl)=> live(pl).find(c=> c.slot === sl) || null;
const put = (e, P, pid, id, sl, ev)=>{ e.debugSpawnCard(P, so, pid, id, sl, {}, ev || []); return at(P[pid], sl); };
const moveTo = (e, pl, c, sl)=>{ ['left', 'center', 'right'].forEach(k=>{ const i = pl.row[k].indexOf(c); if(i >= 0) pl.row[k].splice(i, 1); }); c.slot = sl; (sl === 0 ? pl.row.center : sl < 0 ? pl.row.left : pl.row.right).push(c); e.syncSlots(pl); };
const fx = c=> (defs[c.defId] || {}).effects || {};

// ---- 1. the table and the placer
{ const {e} = mk(1); const K = e.TILE_KINDS;
  ['lava', 'deepWater', 'rubble', 'mud', 'highGround', 'spores', 'trap', 'camouflage', 'stage', 'scorch', 'ice', 'poison', 'gas'].forEach(k=> ok(K[k], `1. TILE_KINDS has ${k}`));
  ok(e.TILE_ALIAS.hotCoal === 'lava' && e.TILE_ALIAS.poisonPool === 'poison', '1. Hot Coal and Poison Pool read as the stored lava / poison (old saves, the hazard cards)');
  ok(K.trap.once && K.scorch.once && K.spores.wind && K.mud.grant && K.stage.grant.encore && K.camouflage.grant.stealth, '1. once, wind and grant flags');
  ok(e.hazardOf({hazard:{kind:'hotCoal', n:2}}).kind === 'lava' && e.hazardOf({hazard:{kind:'mud'}}).kind === 'mud', '1. hazardOf reads any tile kind and the aliases'); }
{ const {e, P} = mk(2); const ev = [];
  ok(e.layTile(2, 0, 'hotCoal', 2, null, so, ev, {by:1}) && e.floorAt(2, 0).kind === 'lava' && e.floorAt(2, 0).rounds === 3, '1. layTile: 3 rounds by default (TILES1-1 default a)');
  ok(ev.some(x=> x.type === 'floorSet' && x.kind === 'lava' && x.rounds === 3 && x.side === 'A' && x.targetSide === 'B'), '1. floorSet names who laid it and whose row');
  e.layTile(2, 1, 'deepWater', 1, null, so, ev, {by:1, rounds:null});
  for(let r = 2; r <= 6; r++) e.roundStart(P, r, so, {}, []);
  ok(!e.floorAt(2, 0) && e.floorAt(2, 1) && e.floorAt(2, 1).rounds === null, '1. a field tile (rounds: null) stays all fight; the 3-round one is gone');
  e.layTile(2, 1, 'deepWater', 3, null, so, [], {by:1}); ok(e.floorAt(2, 1).n === 3 && e.floorAt(2, 1).rounds === null, '1. the same kind keeps the higher number and the longer time');
  e.layTile(2, 1, 'mud', 1, null, so, [], {by:1}); ok(e.floorAt(2, 1).kind === 'mud', '1. another kind replaces it (one tile a slot)');
  ok(!e.layTile(2, 2, 'nonsense', 1, null, so, [], {}), '1. an unknown kind lays nothing'); }

// ---- 2. Trap and Slash & Burn
{ const {e, P} = mk(3); put(e, P, 2, 't-wall', 0); put(e, P, 1, 't-wall', 0); const ev = []; const tr = put(e, P, 1, 't-trap', 1, ev);
  const set = ev.find(x=> x.type === 'hazardSet');
  ok(tr && set && set.kind === 'trap' && set.n === 5 && set.srcDefId === 't-trap' && e.getHazards()['2:s1'] && e.getHazards()['2:s1'].trap === 5, '2. the Trap skill lays a Trap 5 tile on the empty enemy slot facing it (hazardSet, getHazards)');
  ok(e.floorAt(2, 1).once && e.floorAt(2, 1).rounds === null, '2. a trap is a once tile: it waits until sprung');
  for(let r = 2; r <= 6; r++) e.roundStart(P, r, so, {}, []); ok(e.getHazards()['2:s1'], '2. ... rounds later it is still there');
  // moved in: the rule change (was: played or spawned only)
  const w = at(P[2], 0); moveTo(e, P[2], w, 1); const ev2 = []; e.floorScan(P, so, {}, ev2);
  ok(w.hp === 35 && ev2.some(x=> x.type === 'hazardSprung' && x.kind === 'trap' && x.dmg === 5 && x.dmgType === 'physical') && !e.getHazards()['2:s1'] && !e.floorAt(2, 1), `2. a unit that MOVES in springs it and spends it (${w.hp})`); }
{ const {e, P} = mk(4); e.layTile(2, 0, 'trap', 5, null, so, [], {by:1}); const ev = []; const f = put(e, P, 2, 't-fly', 0, ev);
  ok(f && f.hp === 15 && ev.some(x=> x.type === 'hazardSprung'), '2. a spawned flyer springs it too (as before)');
  e.layTile(2, 1, 'trap', 30, null, so, [], {by:1}); const ev2 = []; e.debugSpawnCard(P, so, 2, 't-unit', 1, {}, ev2);
  ok(!at(P[2], 1) && ev2.some(x=> x.type === 'death' || x.type === 'dies' || x.type === 'cardDied' || x.type === 'hazardSprung'), '2. a trap that kills: the unit dies at once (no body left at 0)'); }
{ const {e, P} = mk(5); put(e, P, 2, 't-unit', 0); put(e, P, 1, 't-slash', 0); const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  const hz = e.getHazards()['2:s0']; ok(hz && hz.scorch === 3, `2. Slash & Burn: its kill leaves Hot Coal once (scorch 3) (${JSON.stringify(e.getHazards())})`);
  const ev2 = []; const c = put(e, P, 2, 't-wall', 0, ev2);
  ok(c && c.hp === 37 && ev2.some(x=> x.type === 'hazardSprung' && x.kind === 'scorch' && x.dmgType === 'heat') && !e.getHazards()['2:s0'], `2. the next unit that comes in burns for 3 and the coal is spent (${c && c.hp})`); }

// ---- 3. the Maps 0-20 tiles
{ const {e, P} = mk(6); e.layTile(2, 0, 'hotCoal', 2, null, so, [], {by:1}); e.layTile(2, 1, 'hotCoal', 2, null, so, [], {by:1});
  const c = put(e, P, 2, 't-wall', 0), f = put(e, P, 2, 't-fly', 1); const ev = []; e.roundStart(P, 2, so, {}, ev);
  ok(c.hp === 38 && f.hp === 20 && ev.some(x=> x.type === 'floorTick' && x.kind === 'lava' && x.dmgType === 'heat'), `3. Hot Coal: 2 fire at the round's start, flyers above it (${c.hp}, ${f.hp})`); }
{ const {e, P} = mk(7); [0, 1, 2].forEach(s=> e.layTile(2, s, 'deepWater', 1, null, so, [], {by:1, rounds:null}));
  const ev = []; const c = put(e, P, 2, 't-wall', 0, ev), t = put(e, P, 2, 't-tide', 1), f = put(e, P, 2, 't-fly', 2);
  ok(c.water > 0 && ev.some(x=> x.type === 'floorTick' && x.action === 'status' && x.status === 'wet'), '3. Deep Water: Wet on coming in (floorTick status wet)');
  c.water = 0; c.burn = 2; const ev2 = []; e.roundStart(P, 2, so, {}, ev2);
  ok(c.hp === 39 && c.water > 0 && !(c.burn > 0), `3. Deep Water: 1 water a round soaks it and puts its Burn out (${c.hp}, burn ${c.burn})`);
  ok(t.hp === 20 && f.hp === 20 && !(f.water > 0), `3. ... not to a Tide unit, and flyers are above it (${t.hp}, ${f.hp})`); }
{ const {e, P} = mk(8); e.layTile(1, 0, 'mud', 1, null, so, [], {by:2}); const ev = []; const q = put(e, P, 1, 't-quick', 0, ev); put(e, P, 2, 't-wall', 0);
  ok(q.wait === 1 && ev.some(x=> x.type === 'floorTick' && x.action === 'wait' && x.wait === 1), `3. Mud: Wait +1 on coming in (${q.wait})`);
  ok(!fx(q).quick && !fx(q).swift && !ev.some(x=> x.type === 'pounce'), '3. Mud: no Quick, Swift or Pounce from it');
  moveTo(e, P[1], q, 1); e.floorScan(P, so, {}, []); ok(fx(q).quick && fx(q).swift, '3. off the Mud its Quick and Swift come back');
  const {e: e2, P: P2} = mk(8); e2.layTile(1, 0, 'mud', 1, null, so, [], {by:2}); const ev3 = []; const q2 = put(e2, P2, 1, 't-unit', 0, ev3);
  ok(q2.defId === 't-unit', '3. Mud masks nothing on a unit without those skills (no derived card)'); }
{ const hits = hg=>{ const {e, P} = mk(9); if(hg) e.layTile(1, 0, 'highGround', 1, null, so, [], {by:1, rounds:null}); put(e, P, 1, 't-arch', 0); const t = put(e, P, 2, 't-wall', 0); e.resolveCombat(P, so, {}, [], 1); return 40 - t.hp; };
  const a = hits(false), b = hits(true); ok(b === a + 1 && a > 0, `3. High Ground: its shots deal 1 more (${a} -> ${b})`);
  const fog = hg=>{ let m = 0; for(let s = 1; s <= 12; s++){ const {e, P} = mk(s, {rules:{fogOdds:100}, field:'fog'}); if(hg) e.layTile(1, 0, 'highGround', 1, null, so, [], {by:1, rounds:null}); put(e, P, 1, 't-unit', 0); put(e, P, 2, 't-wall', 0); const ev = []; e.resolveCombat(P, so, {}, ev, 1); m += ev.filter(x=> x.type === 'evaded' && x.reason === 'fog' && x.side === 'A').length; } return m; };
  const m0 = fog(false), m1 = fog(true); ok(m0 > 0 && m1 === 0, `3. High Ground: its swings never miss in the fog (${m0} -> ${m1})`); }
{ const {e, P} = mk(10); e.layTile(2, 0, 'spores', 1, null, so, [], {by:1}); const ev = []; const c = put(e, P, 2, 't-wall', 0, ev);
  ok(c.confused > 0 && ev.some(x=> x.type === 'floorTick' && x.status === 'confused'), '3. Confusion Spores: Confused on coming in');
  c.confused = 0; e.roundStart(P, 2, so, {}, []); ok(c.confused > 0, '3. ... and at the round\'s start');
  let blown = false; for(let s = 1; s <= 6 && !blown; s++){ const {e: g, P: Q} = mk(s, {rules:{wind:'gale'}}); g.layTile(2, 0, 'spores', 1, null, so, [], {by:1}); g.layTile(2, 1, 'mud', 1, null, so, [], {by:1}); put(g, Q, 2, 't-wall', 0); const ev2 = []; g.roundStart(Q, 2, so, {}, ev2);
    blown = ev2.some(x=> x.type === 'wind' && x.windy) && !g.floorAt(2, 0) && !!g.floorAt(2, 1) && ev2.some(x=> x.type === 'floorEnd' && x.kind === 'spores' && x.why === 'wind'); }
  ok(blown, '3. a strong wind blows the spores away (floorEnd why wind); Mud stays'); }
{ const {e, P} = mk(11); e.layTile(1, 0, 'camouflage', 1, null, so, [], {by:1, rounds:null}); const a = put(e, P, 1, 't-unit', 0), b = put(e, P, 2, 't-wall', 0);
  ok(fx(a).stealth, '3. Camouflage: Stealth while it stands there');
  const hq0 = P[2].hq.hp; e.resolveCombat(P, so, {}, [], 1); ok(P[2].hq.hp === hq0 - 2 && b.hp === 40 && !fx(a).stealth, `3. its first swing goes past the blocker to the bramble, then its cover is spent (${hq0} -> ${P[2].hq.hp})`);
  const hq1 = P[2].hq.hp; e.roundStart(P, 2, so, {}, []); e.resolveCombat(P, so, {}, [], 1); ok(P[2].hq.hp === hq1 && b.hp === 38, '3. the next swing meets the blocker');
  moveTo(e, P[1], a, 1); e.floorScan(P, so, {}, []); moveTo(e, P[1], a, 0); e.floorScan(P, so, {}, []); ok(fx(a).stealth, '3. coming back onto it: a new Camouflage'); }
{ const {e, P} = mk(12); e.layTile(1, 0, 'stage', 1, null, so, [], {by:1, rounds:null}); const a = put(e, P, 1, 't-big', 0); put(e, P, 2, 't-unit', 0); put(e, P, 2, 't-wall', 1);
  ok(fx(a).encore === true, '3. Stage: Encore while it stands there');
  const ev = []; e.resolveCombat(P, so, {}, ev, 1); ok(ev.some(x=> x.type === 'frenzy' && x.encore && x.attUid === a.uid), '3. a killing swing earns one more (the Encore frenzy)'); }
{ const {e, P} = mk(13); put(e, P, 2, 't-wall', 0); e.layTile(2, 1, 'rubble', 1, null, so, [], {by:1}); ok(!e.legalSlots(P[2]).includes(1), '3. Rubble still blocks its slot for that side'); }

// ---- 4. the layTile action
{ const {e, P} = mk(14); put(e, P, 1, 't-mudder', 0); ok(e.floorAt(2, 0) && e.floorAt(2, 0).kind === 'mud' && e.floorAt(2, 0).rounds === 3, '4. Lay Tile: Mud on the enemy slot facing it, 3 rounds');
  put(e, P, 1, 't-row', 1); ok(['lava', 'lava', 'lava'].every((k, i)=> (e.floorAt(2, [1, 2, 0][i]) || {}).kind === k), '4. row 3: the slot facing it and both beside it');
  put(e, P, 1, 't-self', -1); ok((e.floorAt(1, -1) || {}).kind === 'stage', '4. who self: its own slot'); }
{ const {e, P} = mk(15); put(e, P, 1, 't-hitter', 0); const t = put(e, P, 2, 't-wall', 0); e.resolveCombat(P, so, {}, [], 1);
  ok((e.floorAt(2, 0) || {}).kind === 'spores', '4. sub subject (On Hit): under the unit it hit'); }
ok(/ACTION_KEYS\.push\('layTile'\)/.test(rd('bramblewood-engine.js')), '4. layTile is in ACTION_KEYS');

// ---- 5. hidden tiles
{ const {e} = mk(16); const ev = []; e.layTile(1, 0, 'trap', 5, null, so, ev, {by:2, hidden:true});
  ok(ev[0] && ev[0].hidden && e.getHazards()['1:s0'].hiddenBy === 2 && e.floorAt(1, 0).hidden, '5. a hidden trap: flagged on the tile, its event and the pip view (only its side sees it)'); }

// ---- 6. the app and the texts
{ const app = rd('arena_app.js'), tx = rd('bramblewood-texts.js');
  ok(/const EQ_FLOOR_ICON = \{[^\n]*deepWater:[^\n]*mud:[^\n]*highGround:[^\n]*spores:[^\n]*camouflage:[^\n]*stage:/.test(app), '6. an icon per tile');
  ok(app.includes("ev.action === 'status'") && app.includes("ev.why === 'wind'") && app.includes("'ui.tiles1-log-wait'"), '6. log lines: status, Wait, the wind');
  const vfx = app.slice(app.indexOf('function eqVfx('), app.indexOf('function eqVfx(') + 2500);
  ok(/floorTick' && \(ev\.action === 'status'/.test(vfx) && vfx.includes("ev.type === 'floorSet'") && vfx.includes("ev.type === 'floorEnd' && ev.why === 'wind'"), '6. looks: a tile\'s status or Wait, a tile laid, a tile blown away (eqVfx, called by renderVfxForEvent)');
  ok(/try\{ eqVfx\(ev\); \}catch/.test(app), '6. renderVfxForEvent calls eqVfx');
  ok(app.includes("{key:'layTile'") && app.includes('data-t="tileKind"'), '6. the Codex editor offers Lay Tile and its kind');
  ok(app.includes('tiles1Hidden(') && /\.eq-floor-deepWater\{/.test(app) && /\.eq-floor-stage\{/.test(app), '6. hidden tiles stay hidden; slot tints for the new tiles');
  const keys = ['ui.tiles1-kind-trap', 'ui.tiles1-kind-deep-water', 'ui.tiles1-kind-mud', 'ui.tiles1-kind-high-ground', 'ui.tiles1-kind-spores', 'ui.tiles1-kind-camouflage', 'ui.tiles1-kind-stage',
    'ui.eq-floor-trap', 'ui.eq-floor-scorch', 'ui.eq-floor-deep-water', 'ui.eq-floor-mud', 'ui.eq-floor-high-ground', 'ui.eq-floor-spores', 'ui.eq-floor-camouflage', 'ui.eq-floor-stage',
    'ui.tiles1-left', 'ui.tiles1-all-fight', 'ui.tiles1-log-set-all', 'ui.tiles1-log-wet', 'ui.tiles1-log-confused', 'ui.tiles1-log-wait', 'ui.tiles1-log-wind', 'ui.tiles1-log-trap-set',
    'ui.tiles1-log-scorch-set', 'ui.tiles1-log-trap-sprung', 'ui.tiles1-log-scorch-sprung', 'ui.tiles1-act-lay', 'ui.tiles1-act-lay-desc'];
  const TX = {}; tx.replace(/"(ui\.[a-z0-9-]+)": "((?:[^"\\]|\\.)*)"/g, (m, k, v)=>{ TX[k] = JSON.parse('"' + v + '"'); return m; });
  keys.forEach(k=> ok(TX[k], `6. ${k} in the texts`));
  ok(TX['ui.eq-kind-lava'] === 'Hot Coal' && TX['ui.eq-kind-poison'] === 'Poison Pool' && /the next unit that comes in/.test(TX['ui.eq-floor-trap']), '6. Hot Coal and Poison Pool renamed; the Trap reworded (any unit that comes in)');
  ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(l=>{ const p = JSON.parse(rd('lang/' + l + '.json'));
    const miss = keys.concat(['ui.eq-kind-lava', 'ui.eq-floor-rubble']).filter(k=>{ const en = TX[k] || '', v = p[en] || p[en.replace(/^[^\p{L}{]+/u, '')]; return !(typeof v === 'string' && v.length); }); // the packs key a line without its leading emoji
    ok(!miss.length, `6. the ${l} pack has every tile text (${miss.join(', ')})`); });
  ok(/\n## 2026-12-13 Package TILES1-CORE /.test(rd('docs/CHANGELOG.md')), '6. a CHANGELOG entry'); // 2026-12-14 (TILES1-FIELDS20): its own heading, anywhere (newer entries sit above it; was "TILES1-CORE" in the first 6000 characters)
  ok(/tiles1-core-2026-12-13\.js/.test(rd('tests/run-all.sh')), '6. run-all.sh runs this file'); }

console.log(`tiles1-core: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
