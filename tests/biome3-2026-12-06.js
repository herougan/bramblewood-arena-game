#!/usr/bin/env node
// 2026-12-06 (package BIOME3, owner BIOMESURVEY1-3 11:43: "one each map. b is not good enough for duplicate effects. Each map can share field effects
// BUT there must be 1 unique one at least."): every Maps 0-40 map, side maps included as docs/design/biomesurvey1-2026-12-06.md lists them, plays
// a field no other map plays.
//   - a map's fields: every fight through the game's fightRules (canonical/map-fields.json, the node, mapField, the map tables), named by the
//     FIELD3 table (docs/design/field3-2026-12-01.json _fields); a renamed field (rules.<key>As = its id) counts as itself, not its base. Maps
//     not built yet: their pool. The Tutorial plays Map 0's Mist on purpose (the survey), so it counts as Map 0. Scorched Ground (the Volcano
//     Lair's world boss) is the game's row for an eruption without volcano odds.
//   - every field a map plays has a name and a player text in all 12 packs (the Environment row the game builds, or the weather card's words);
//   - a renamed field plays its base rule exactly: same seed, same events (the engine never reads <key>As); runs repeat on a seed.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const H = require('./lib/harness.js'), E = H.Engine, B = require('../tools/lib_bramble.js'), G = B.G, MAPS = G.CONQUEST_MAPS;
const {TEXT, TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } return !!c; };
const R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(R(f));
const F3 = J('docs/design/field3-2026-12-01.json'), FL = F3._fields, MF = J('canonical/map-fields.json').maps, app = R('arena_app.js');

// ---- 1. the data
ok(cp.spawnSync('python3', [path.join(ROOT, 'tools/field3_apply.py'), '--check']).status === 0, '1. canonical/map-fields.json is tools/field3_apply.py\'s output');
const asKey = f=> Object.keys(FL[f].rules).find(k=> k.endsWith('As'));
const RENAMED = Object.keys(FL).filter(asKey);
ok(RENAMED.length >= 25 && RENAMED.every(f=> FL[f].rules[asKey(f)] === f && FL[f].rules[asKey(f).slice(0, -2)] != null), `1. ${RENAMED.length} renamed fields, each naming itself on its base's rule key`);
ok(RENAMED.every(f=> !FL[f].as || Object.entries(FL[FL[f].as].rules).every(([k, v])=> FL[f].rules[k] === v)), '1. a renamed field carries its base\'s rules unchanged');
const ASBLOCK = (app.match(/\nconst FIELD_AS = \{([\s\S]*?)\n\};/) || [])[1] || '';
const asIds = [...ASBLOCK.matchAll(/(\w+):\{icon:/g)].map(m=> m[1]);
ok(asIds.length === RENAMED.length && RENAMED.every(f=> asIds.includes(f)), `1. arena_app.js FIELD_AS names every renamed field (${asIds.length}/${RENAMED.length}): ` + RENAMED.filter(f=> !asIds.includes(f)).concat(asIds.filter(f=> !RENAMED.includes(f))).join(', '));

// ---- 2. one field of its own on every map
const nonAlias = {}; Object.entries(FL).forEach(([id, f])=>{ if(asKey(id)) return; Object.keys(f.rules).forEach(k=> (nonAlias[k] = nonAlias[k] || new Set()).add(id)); });
const loose = k=> nonAlias[k] && nonAlias[k].size === 1; // a key only one field uses: a boss's tuned number is still that field
const hit = (r, k, v)=> r[k] === v || (loose(k) && v !== false && r[k] != null && r[k] !== false && !(typeof v === 'string' && /As$/.test(k)));
function fieldsOf(r){
  const m = Object.keys(FL).filter(f=> Object.entries(FL[f].rules).every(([k, v])=> hit(r, k, v)));
  const out = m.filter(b=> !m.some(a=> a !== b && Object.keys(FL[b].rules).every(k=> k in FL[a].rules) && Object.keys(FL[a].rules).length > Object.keys(FL[b].rules).length)); // a renamed field hides its base
  if(Number(r.eruption) > 0 && !r.volcano && r.lavaTideChance == null && r.petrifyChance == null && r.eruptionChance == null) out.push('scorchedGround');
  return out; }
const fights = m=> (m.nodes || []).filter(nd=> !/tutorial|raidboss/.test(nd.kind || '') && !nd.virtual);
const SIDE = ['mg', 'ms', 'mm', 'mz', 'mif', 'mn', 'mjd', 'mlb', 'mx']; // the survey's side maps on Maps 0-40 (the Goldfeather maps are 41-44; the Undercroft replays other maps' lands)
const sets = {}, label = {};
for(let i = 0; i <= 40; i++){ const e = F3[String(i)], mid = e.mapId, s = new Set(); label[mid] = `Map ${i} ${e.name}`;
  if(e.pending) e.pool.forEach(f=> s.add(f));
  else { const m = MAPS.find(x=> x.id === mid); if(!ok(m, `2. Map ${i} ${mid} is built`)) continue; fights(m).forEach(nd=> fieldsOf(G.fightRules(mid, nd)).forEach(f=> s.add(f))); }
  sets[mid] = s; }
fights(MAPS.find(m=> m.id === 'mtut')).forEach(nd=> fieldsOf(G.fightRules('mtut', nd)).forEach(f=> sets.m1.add(f))); // the Tutorial is Map 0's
SIDE.forEach(mid=>{ const m = MAPS.find(x=> x.id === mid); if(!ok(m, `2. side map ${mid} exists`)) return; const s = new Set(); label[mid] = m.name;
  fights(m).forEach(nd=> fieldsOf(G.fightRules(mid, nd)).forEach(f=> s.add(f))); sets[mid] = s; });
const users = {}; Object.entries(sets).forEach(([mid, s])=> s.forEach(f=> (users[f] = users[f] || []).push(mid)));
const own = mid=> [...sets[mid]].filter(f=> users[f].length === 1);
const none = Object.keys(sets).filter(mid=> !own(mid).length);
ok(Object.keys(sets).length === 41 + SIDE.length, `2. ${Object.keys(sets).length} maps read (41 on Maps 0-40, ${SIDE.length} side maps)`);
ok(!none.length, `2. every map plays a field no other map plays (${none.length} without): ` + none.map(mid=> `${label[mid]} [${[...sets[mid]].map(f=> f + ' ' + (users[f] || []).join('/')).join(', ')}]`).join('; '));
ok(own('ml').length && own('mm').length, '2. the Long Grass and Murgle Mayhem have a field of their own: ' + own('ml') + ' / ' + own('mm'));
ok(!users.haunted, '2. no Maps 0-40 map plays a field named Haunted (natural maps: Owl Calls, Wolf Howl, Echoes ...): ' + (users.haunted || []).join(', '));
const RE_USED = RENAMED.filter(f=> users[f]);
ok(RE_USED.every(f=> users[f].length === 1), '2. each renamed field belongs to one map: ' + RE_USED.filter(f=> users[f].length > 1).map(f=> f + ' ' + users[f]).join('; '));
if(!process.env.QUIET) console.log('  own: ' + Object.keys(sets).map(mid=> `${(label[mid] || mid).replace(/^Map (\d+) .*/, '$1')}=${own(mid).join('+')}`).join(' '));

// ---- 3. a name and a player text in every pack
const CODES = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
const L = app.split('\n'), lineOf = (re, from)=> L.findIndex((l, i)=> i >= (from || 0) && re.test(l));
const stub = new Proxy(function(){ return ''; }, {get:(t, k)=> k === Symbol.toPrimitive ? ()=> '' : stub, apply:()=> ''});
const g0 = {TX, console, Math, JSON, Object, Array, String, Number, Set, Map, RegExp, Date, Symbol, Boolean, Error, parseInt, parseFloat, isNaN, Infinity, NaN, undefined, escapeHtml: s=> String(s), adminModeEnabled: false};
const ctx = vm.createContext(new Proxy(g0, {has: ()=> true, get: (t, k)=> k in t ? t[k] : (typeof k === 'string' && /^[A-Z_]+$/.test(k) ? {} : stub), set: (t, k, v)=>{ t[k] = v; return true; }}));
const a3 = lineOf(/^const VOLCANO_LEVELS = /), b3 = lineOf(/^function simulateSkirmishVsDeckSeeded\(/, a3);
let X = null; try{ vm.runInContext(L.slice(a3, b3).join('\n') + '\n' + B.grab('CLOUDY_TEXT') + '\n' + B.grab('FIELD_TEXT') + '\n' + B.grab('arenaExtraRows') + '\n;this.__X = {fieldConditionRows, FIELD_AS, FIELD_TEXT, arenaExtraRows};', ctx); X = ctx.__X; }
catch(e){ ok(false, '3. the Environment rows load in a sandbox: ' + e.message); }
const peel = s=> String(s).replace(/<[^>]*>/g, '').replace(/ ×\d+$/, '').replace(/ · .*$/, '').replace(/ Chance each round: .*$/, '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
const PACK = {}; CODES.forEach(c=>{ const d = Object.assign({}, J(`lang/ui/${c}.json`), J(`lang/cards/${c}.json`), J(`lang/${c}.json`)); /* the build's merge order (a weather card's name lives in lang/cards) */ const tpl = Object.keys(d).filter(k=> /\{\w+\}/.test(k)).map(k=> new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{\w+\\?\}|\{\w+\}/g, '(.+?)') + '$'));
  PACK[c] = s=> d[s] != null || tpl.some(re=> re.test(s)); });
const missing = [], texts = {};
function need(where, s){ const t = peel(s); if(!t) { missing.push(`${where}: empty`); return; } texts[t] = 1; CODES.forEach(c=>{ if(!PACK[c](t)) missing.push(`${where} [${c}]: ${t.slice(0, 70)}`); }); }
if(X){
  const used = Object.keys(users);
  used.forEach(f=>{ const rules = f === 'scorchedGround' ? {eruption: 3} : FL[f].rules;
    let rows = X.fieldConditionRows(Object.assign({}, rules));
    if(!rows.length && rules.field){ const t = X.FIELD_TEXT[rules.field] || {}; rows = [{name: t.name, text: t.text}]; }
    if(!rows.length) rows = X.arenaExtraRows({rules});
    if(!ok(rows.length, `3. ${f} has an Environment row or a weather card`)) return;
    rows.forEach(row=>{ need(`${f} name`, row.name); need(`${f} text`, row.text); }); });
  Object.keys(X.FIELD_AS).forEach(id=>{ const a = X.FIELD_AS[id]; need(`${id} (FIELD_AS) name`, a.name); if(a.text) need(`${id} (FIELD_AS) text`, a.text); });
  ok(!missing.length, `3. every field a map plays has its name and text in all 12 packs (${missing.length} missing): ` + missing.slice(0, 16).join('; '));
  ok(Object.keys(texts).length >= 80, `3. ${Object.keys(texts).length} field names and texts checked`);
  // the row a renamed field builds: the map's name and icon on the base's key, the boss's ×N kept, the Geyser's own words
  const ow = X.fieldConditionRows({haunted: true, hauntedAs: 'owlCalls', hauntedCount: 2}).find(r=> r.key === 'haunted');
  // 2026-12-14 (TILES1-FIELDS20, the owner's grades 12-13: "the base level has no numeral; stronger versions are II, III"): the boss's ×2 is its numeral II now
  ok(ow && ow.as === 'owlCalls' && ow.icon === '🦉' && ow.name === TX('ui.tf20-grade-2', {name: TX('ui.b3-owl-calls')}) && ow.name === 'Owl Calls II' && ow.text.startsWith(TEXT['ui.fx-haunted']), '3. Owl Calls: Haunted\'s rule and text, its own name and icon, its grade II kept (' + (ow && ow.name) + ')');
  const gy = X.fieldConditionRows({lavaSpout: true, lavaSpoutAs: 'geyser'}).find(r=> r.key === 'lavaSpout');
  ok(gy && gy.name === 'Geyser' && gy.text === TEXT['ui.b3-geyser-text'] && !/lava/i.test(gy.text), '3. Geyser: its own words (no lava)');
  const st = X.fieldConditionRows({permaTide: true, permaTideAs: 'stillWater'}).find(r=> r.key === 'permaTide');
  ok(st && st.name === 'Still Water' && /Always Flooded/.test(st.text), '3. Still Water: Perma-tide\'s rule under the pond\'s name');
  ok(X.fieldConditionRows({haunted: true}).find(r=> r.key === 'haunted').name === 'Haunted', '3. the base field keeps its name where no map renames it (the raids, Edit skirmish)');
}
ok(/if\(row && row\.as\) return \(FIELD_AS\[row\.as\] \|\| \{\}\)\.art \|\| null;/.test(app), '3. a renamed field shows its own picture or its icon, not its base\'s');
ok(/fieldAsActive\(ev\.field\); if\(fa\) return \{cls:'', text:`\$\{fa\.icon\} \$\{fa\.name\}`\};/.test(app), '3. the battle log names a renamed field\'s round');
ok(/\.\.\.\(cfg\.mapField \? \{mapField: cfg\.mapField\} : \{\}\)/.test(app), '3. an endless dungeon carries its own field (Murgle Mayhem, the Long Burrow)');

// ---- 4. a renamed field plays its base rule: same seed, same events; a seed repeats
const so = id=> id === 1 ? 'A' : 'B', all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
const U = (id, effects, o)=> Object.assign({id, name:id, attack:2, health:40, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {'b3-a': U('b3-a'), 'b3-b': U('b3-b', {nocturnal:true}), 'b3-c': U('b3-c', {tide:true}), 'b3-d': U('b3-d', {flying:true}), 'b3-e': U('b3-e', {pounce:2})});
function play(rules, seed){
  const e = E.makeSimEngine(defs, E.mulberry32(seed), {recordEvents:true, battleMode:'open', rules}); const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})};
  ['b3-a', 'b3-b', 'b3-c', 'b3-d', 'b3-e'].forEach((id, i)=> [1, 2].forEach(pid=>{ e.debugSpawnCard(P, so, pid, id, 'left', {}, []); const c = all(P[pid]).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = i - 2;
    const cs = all(P[pid]); P[pid].row.center = cs.filter(x=> x.slot === 0); P[pid].row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); P[pid].row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot); e.syncSlots(P[pid]); }));
  const out = []; for(let r = 1; r <= 5; r++){ const ev = []; e.roundStart(P, r, so, {}, ev); e.resolveCombat(P, so, {}, ev, r); e.endOfRoundUpkeep(P, so, {}, ev); out.push(ev); }
  return JSON.stringify(out) + JSON.stringify([1, 2].map(pid=> all(P[pid]).map(c=> [c.defId, c.hp, c.slot])));
}
const strip = r=>{ const o = Object.assign({}, r); Object.keys(o).forEach(k=>{ if(k.endsWith('As')) delete o[k]; }); return o; };
let same = 0; const diff = [];
RENAMED.forEach(f=>{ const r = FL[f].rules; [11, 29].forEach(seed=>{ const a = play(r, seed), b = play(strip(r), seed); if(a === b) same++; else diff.push(`${f} (seed ${seed})`); }); });
ok(!diff.length && same === RENAMED.length * 2, `4. every renamed field plays its base rule event for event (${same} runs): ` + diff.join(', '));
ok(play(FL.owlCalls.rules, 5) === play(FL.owlCalls.rules, 5) && play(FL.geyser.rules, 7) === play(FL.geyser.rules, 7), '4. a seed repeats (determinism)');
ok(play(FL.owlCalls.rules, 5) !== play({}, 5), '4. a renamed field does something (Owl Calls frightens)');
ok(!/As\b/.test((R('bramblewood-engine.js').match(/rules\.\w+As\b/g) || []).join(' ')), '4. the engine never reads a <key>As name');

// ---- 5. Headwind does nothing; Tunnel Wind (owner 21:44 #3: "change Headwind's effect on Flying creatures to not double skill but instead, just
// have 0 effect. In a tunnel map ... perma headwind on the player's side but tailwind on the opposing side")
// a board of units at given slots: [[pid, defId, slot], ...]
function board(rules, seed, units, defs2){
  const e = E.makeSimEngine(defs2 || defs, E.mulberry32(seed), {recordEvents:true, battleMode:'open', rules}); const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})};
  units.forEach(([pid, id, slot])=>{ e.debugSpawnCard(P, so, pid, id, 'left', {}, []); const c = all(P[pid]).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
    const cs = all(P[pid]); P[pid].row.center = cs.filter(x=> x.slot === 0); P[pid].row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); P[pid].row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot); e.syncSlots(P[pid]); });
  return {e, P, rounds: k=>{ const out = []; for(let r = 1; r <= k; r++){ const ev = []; e.roundStart(P, r, so, {}, ev); e.resolveCombat(P, so, {}, ev, r); e.endOfRoundUpkeep(P, so, {}, ev); out.push(ev); } return out; }};
}
Object.assign(defs, {'b3-fly': U('b3-fly', {flying:true}, {attack:3, health:200}), 'b3-arch': U('b3-arch', {flying:true, arrow:2}, {attack:3, health:200}), 'b3-wall': U('b3-wall', {}, {attack:0, health:200})});
{ // a heavy gale every round: no -1 / -2 Attack, no 'headwind' event, no shot twice on the side it blows into
  let headHits = 0, cut = 0, hwEv = 0, heavy = 0, twice = 0;
  [3, 8, 21].forEach(seed=>{ const b = board({wind:'gale', heavyWind:1}, seed, [[1, 'b3-fly', 0], [2, 'b3-fly', 0], [1, 'b3-arch', 1], [2, 'b3-arch', 1], [1, 'b3-wall', -1], [2, 'b3-wall', -1]]);
    b.rounds(6).forEach(ev=>{ const w = ev.find(x=> x.type === 'wind'); if(!w || !w.windy) return; if(w.kind === 'heavy') heavy++; const head = w.from === 'A' ? 'B' : 'A';
      ev.forEach(x=>{ if(x.type === 'statusFx' && x.kind === 'headwind') hwEv++;
        if(x.type === 'hit' && x.side === head && /^b3-(fly|arch)$/.test(x.attDefId) && !x.fork && !x.ranged){ headHits++; if(x.dmg !== 3) cut++; } });
      const shots = {}; ev.forEach(x=>{ if(x.type === 'arrow' && x.side === head) shots[x.uid] = (shots[x.uid] || 0) + 1; }); if(Object.values(shots).some(v=> v > 1)) twice++; }); });
  ok(heavy >= 6 && headHits >= 6 && !cut && !hwEv && !twice, `5. a Headwind does nothing to a Flyer, heavy or not (${heavy} heavy gusts, ${headHits} Headwind swings at full Attack, ${cut} cut, ${hwEv} headwind events, ${twice} doubled shots)`);
}
{ // Tunnel Wind: from Player 2's end every round, no roll; their Flyers are Quick, ours get nothing
  const run = seed=>{ const b = board({tunnelWind:true}, seed, [[1, 'b3-fly', 0], [2, 'b3-fly', 0]]); const out = b.rounds(5); return {b, out}; };
  const t = run(4), winds = t.out.map(ev=> ev.find(x=> x.type === 'wind'));
  ok(winds.every(w=> w && w.windy && w.from === 'B' && w.tunnel), '5. Tunnel Wind blows from their end every round: ' + winds.map(w=> w ? w.from : '-').join(''));
  const tails = t.out.map(ev=> ev.filter(x=> x.type === 'statusFx' && x.kind === 'tailwind').map(x=> x.side).join('')).join('|');
  ok(tails === 'B|B|B|B|B', '5. only their Flyer gets the Tailwind, every round (' + tails + ')');
  ok(t.b.e.windSideOf(1) === 'head' && t.b.e.windSideOf(2) === 'tail' && (t.b.e.forecast().wind || {}).mode === 'tunnel', '5. our side is the Headwind side, theirs the Tailwind; the forecast says so');
  ok(JSON.stringify(run(4).out) === JSON.stringify(t.out) && JSON.stringify(run(9).out) === JSON.stringify(run(9).out), '5. Tunnel Wind repeats on a seed (determinism)');
  const plain = board({}, 4, [[1, 'b3-fly', 0], [2, 'b3-fly', 0]]).rounds(5);
  ok(JSON.stringify(plain) !== JSON.stringify(t.out), '5. Tunnel Wind does something (their Flyer swings first)');
  // 2026-12-19 (FIELDFIX1, TESTDEBT4-B11): The Ice Hollow is Map 44 since MAPS3 (outside this read); Tunnel Wind is Painted Canyon's own (the canyon funnels the wind)
  ok(JSON.stringify(users.tunnelWind) === '["mpc"]', '5. Tunnel Wind is Painted Canyon\'s own field: ' + JSON.stringify(users.tunnelWind));
  if(X){ const tr = X.fieldConditionRows({tunnelWind: true}); ok(tr.length === 1 && tr[0].key === 'tunnelWind' && tr[0].name === TX('ui.b3-tunnel-wind'), '5. its Environment row: ' + tr.map(r=> r.key + ' ' + r.name).join(', ')); }
}

// ---- 6. Quick stacks as max(Speed, 2) (owner 21:44 #4: "if a unit gains quick (speed = 2) while it has speed >2, it stacks like ... Max(N, 2)")
{ const SP = [[{quick:true}, 0], [{quick:true}, 1], [{quick:true}, 3], [{}, 3], [{blitz:true}, 1]]; SP.forEach(([fx], i)=>{ defs['b3-sp' + i] = U('b3-sp' + i, fx); });
  const b = board({}, 1, []), got = SP.map(([, speed], i)=> b.e.swingSpeedOf({defId: 'b3-sp' + i, speed}));
  ok(JSON.stringify(got) === '[2,2,3,3,11]', '6. Quick swings at the higher of 2 and its Speed (Quick 0 / 1 / 3, no Quick 3, Blitz 1): ' + JSON.stringify(got));
  Object.assign(defs, {'b3-q3': U('b3-q3', {quick:true, speed:3}, {attack:1, health:200}), 'b3-s4': U('b3-s4', {speed:4}, {attack:1, health:200})});
  const order = [5, 6, 7].map(seed=> board({}, seed, [[1, 'b3-q3', 0], [2, 'b3-s4', 0]]).rounds(1)[0].filter(x=> x.type === 'hit').map(x=> x.attDefId).join('>'));
  ok(order.every(o=> o === 'b3-s4>b3-q3'), '6. Speed 4 swings before Quick + Speed 3 (was 5 against 4): ' + order.join(', '));
}

// ---- 7. Bulldoze (owner 21:56: "the creature's attack deals damage from opposing all the way to the centre")
Object.assign(defs, {'b3-doz': U('b3-doz', {bulldoze:1}, {attack:3, health:200}), 'b3-dum': U('b3-dum', {}, {attack:0, health:60})});
const dozeRun = (slot, foes, seed, id)=>{ const b = board({}, seed || 2, [[1, id || 'b3-doz', slot]].concat(foes.map(s=> [2, 'b3-dum', s]))); const ev = b.rounds(1)[0];
  const hp = {}, wait = {}; all(b.P[2]).forEach(c=>{ hp[c.slot] = c.hp; wait[c.slot] = c.wait || 0; }); return {ev, hp, wait, line: ev.filter(x=> x.type === 'hit' && x.prong === 'bulldoze').length}; };
{ const r = dozeRun(2, [2, 1, 0, -1]);
  ok(r.hp[2] === 57 && r.hp[1] === 57 && r.hp[0] === 57 && r.hp[-1] === 60 && r.line === 2, '7. from slot 2 it hits 2, 1 and the centre, not -1: ' + JSON.stringify(r.hp));
  const l = dozeRun(-2, [-2, -1, 0, 1]);
  ok(l.hp[-2] === 57 && l.hp[-1] === 57 && l.hp[0] === 57 && l.hp[1] === 60, '7. from the left flank too: ' + JSON.stringify(l.hp));
  const c = dozeRun(0, [1, 0, -1]);
  ok(c.hp[0] === 57 && c.hp[1] === 60 && c.hp[-1] === 60 && !c.line, '7. a unit in the centre hits only the centre: ' + JSON.stringify(c.hp));
  const g = dozeRun(2, [2, 0]);
  ok(g.hp[2] === 57 && g.hp[0] === 57, '7. an empty slot on the way is passed over: ' + JSON.stringify(g.hp));
  ok(![r, l, c, g].some(x=> x.ev.some(y=> y.type === 'statusFx' && y.kind === 'bulldoze')) && [r, l, c, g].every(x=> Object.values(x.wait).every(w=> w === 0)), '7. no Wait shove any more');
  ok(JSON.stringify(dozeRun(2, [2, 1, 0], 13).ev) === JSON.stringify(dozeRun(2, [2, 1, 0], 13).ev), '7. a seed repeats (determinism)');
  // the cards that carry it (base or a level line): each ploughs to the centre from the flank
  const real = H.loadCardDefs(), carriers = Object.keys(real).filter(id=> JSON.stringify(real[id]).includes('"bulldoze"')).sort();
  // 2026-12-10 (RDTEST): the redesign (RD1) dropped Bulldoze from the Roosevelt Elk, the Bison and the Quillguard (it premieres on Map 18, after their maps), leaving
  // two base carriers; a level-line carrier (the Bowhead Whale, Level 2) now ploughs too, at its first Bulldoze level, so every carrier is run
  const lvlDoze = id=>{ const d = real[id], ls = d.levelSkills || {}, lb = d.levelBonus || {}; const k = Object.keys(Object.assign({}, ls, lb)).map(Number).sort((a, b)=> a - b).find(k=> (ls[k] || {}).bulldoze || ((lb[k] || {}).skills || {}).bulldoze); return k == null ? null : (ls[k] || {}).bulldoze || lb[k].skills.bulldoze; };
  const live = carriers.filter(id=> ((real[id].effects || {}).bulldoze) || lvlDoze(id)); Object.assign(defs, Object.fromEntries(live.map(id=> [id, Object.assign({}, real[id], {wait: 0, effects: Object.assign({}, real[id].effects, (real[id].effects || {}).bulldoze ? {} : {bulldoze: lvlDoze(id)})})])));
  const hitLine = live.filter(id=> dozeRun(2, [2, 1, 0], 2, id).line >= 1);
  ok(live.length >= 3 && hitLine.length === live.length, `7. every card with Bulldoze ploughs on (${hitLine.length}/${live.length}: ${live.join(', ')}; carriers incl. level lines: ${carriers.join(', ')})`);
}

console.log(fail ? `biome3: ${fail} of ${n} checks failed` : `biome3: all ${n} checks passed`);
process.exit(fail ? 1 : 0);
