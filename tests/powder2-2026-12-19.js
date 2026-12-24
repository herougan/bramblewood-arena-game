#!/usr/bin/env node
// 2026-12-19 (package POWDER2, owner 12-19 02:58: "Powder attacks btw, are different from bolts - they attack surrounding enemies. (aka front 3)"):
// 1 the three in front (open board: its lane and the lane either side; the one facing it first), 2 the nearest when none of the three,
// 3 an area (no Taunt / Guardian pull; one puff a unit, a Huge unit once), 4 each puff is a spit (Evasive per puff, sleep / stun / poison
// rules per unit), 5 rows that close up (the Trident's lanes), 6 determinism, 7 texts, docs.
'use strict';
const H = require('./lib/harness.js');
const E = H.Engine;
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(rd(f));
let fail = 0, pass = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } else pass++; };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'p2-sleep': U('p2-sleep', {sleepPowder:1}),
  'p2-poison': U('p2-poison', {poisonPowder:2}),
  'p2-stun': U('p2-stun', {paralysisPowder:1}),
  'p2-hitter': U('p2-hitter', {}, {attack:4}),
  'p2-guard': U('p2-guard', {guardian:true}, {attack:4}),
  'p2-taunt': U('p2-taunt', {taunt:true}, {attack:4}),
  'p2-evasive': U('p2-evasive', {evasive:true}, {attack:1}),
  'p2-huge': U('p2-huge', {huge:true}, {attack:4}),
  'p2-venomaster': U('p2-venomaster', {venomMaster:1}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed, o){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 11), Object.assign({recordEvents:true, battleMode:'open'}, o || {}));
  return {e, P:{1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})}}; }
function put(e, P, pid, id, slot){ e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const pl = P[pid], c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncPhaseStats(P, so, []); return c; }
const fight = (e, P, r)=>{ const ev = []; e.resolveCombat(P, so, {}, ev, r || 1); return ev; };
const puffsOf = (ev, uid)=> ev.filter(x=> x.type === 'powder' && x.uid === uid);
const slotsHit = (ev, uid, ts)=> puffsOf(ev, uid).map(x=> (ts.find(t=> t.uid === x.targetUid) || {}).slot).join(',');

// ---- 1. the three in front ----
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-poison', 0), ts = [-2, -1, 0, 1, 2].map(s=> put(e, P, 2, 'p2-hitter', s)); const ev = fight(e, P);
  ok(slotsHit(ev, p.uid, ts) === '0,-1,1', `a puff at each of the three in front, the one facing it first, then left, right (${slotsHit(ev, p.uid, ts)})`);
  ok(ts.map(t=> t.poison || 0).join() === '0,2,2,2,0', `Poison Powder 2 on each of the three, none two lanes away (${ts.map(t=> t.poison || 0).join()})`);
  ok(ts.every(t=> t.hp === 500), 'no damage');
  ok(puffsOf(ev, p.uid).map(x=> x.front3).join() === '0,1,2' && new Set(puffsOf(ev, p.uid).map(x=> x.targetUid)).size === 3, 'one powder event a target, front3 its place in the set (the app can puff the three at once)'); }
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-sleep', 0), ts = [-1, 1].map(s=> put(e, P, 2, 'p2-hitter', s)); const ev = fight(e, P);
  ok(slotsHit(ev, p.uid, ts) === '-1,1' && ts.every(t=> t.asleep === 1), `nothing facing it: both units beside its lane, Sleep 1 each (${slotsHit(ev, p.uid, ts)})`); }
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-stun', -3), ts = [-3, -2].map(s=> put(e, P, 2, 'p2-hitter', s)); const ev = fight(e, P);
  ok(slotsHit(ev, p.uid, ts) === '-3,-2' && ts.every(t=> t.stunned >= 1), `at the row's end: the two there, Stun 1 each (${slotsHit(ev, p.uid, ts)})`); }

// ---- 2. none of the three: the nearest, one puff ----
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-sleep', 0), far = put(e, P, 2, 'p2-hitter', 2), farther = put(e, P, 2, 'p2-hitter', 3); const ev = fight(e, P);
  ok(puffsOf(ev, p.uid).length === 1 && puffsOf(ev, p.uid)[0].targetUid === far.uid && !(farther.asleep > 0), 'none of the three lanes holds a unit: one puff at the nearest (POWDER1)'); }
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-poison', 0); const ev = fight(e, P);
  ok(!puffsOf(ev, p.uid).length && P[2].hq.hp === 500, 'no enemy unit: no puff, the bramble untouched'); }

// ---- 3. an area: no pull, one puff a unit ----
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-sleep', 0), a = put(e, P, 2, 'p2-hitter', 0), g = put(e, P, 2, 'p2-guard', 1), b = put(e, P, 2, 'p2-hitter', -1); const ev = fight(e, P), pf = puffsOf(ev, p.uid);
  ok(pf.length === 3 && [a, g, b].every(t=> t.asleep === 1) && !pf.some(x=> x.guardianRedirect), 'a Guardian beside the one facing it takes no puff of the others: Sleep 1 on each of the three'); }
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-poison', 0), a = put(e, P, 2, 'p2-hitter', 0), t = put(e, P, 2, 'p2-taunt', 1); const ev = fight(e, P), pf = puffsOf(ev, p.uid);
  ok(pf.length === 2 && a.poison === 2 && t.poison === 2 && !pf.some(x=> x.taunted), 'a Taunt unit in the three draws no extra puff: 2 Poison on each'); }
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-poison', 0), h = put(e, P, 2, 'p2-huge', 0); const ev = fight(e, P);
  const tail = h.hugeDir ? h.slot + h.hugeDir : null;
  ok(tail != null && Math.abs(tail) <= 1 && puffsOf(ev, p.uid).length === 1 && h.poison === 2, `a Huge unit in two of the three lanes: one puff (${puffsOf(ev, p.uid).length}, tail ${tail})`); }

// ---- 4. each puff is a spit: its own dodge, the status rules per unit ----
{ let sideDodged = 0, sideLanded = 0, mid = 0; for(let s = 1; s <= 30; s++){ const {e, P} = mk(500 + s); put(e, P, 1, 'p2-poison', 0); const m = put(e, P, 2, 'p2-hitter', 0), ev2 = put(e, P, 2, 'p2-evasive', 1); const ev = fight(e, P);
    if(ev.some(x=> x.type === 'evaded' && x.targetUid === ev2.uid && x.ranged)) sideDodged++; if(ev2.poison > 0) sideLanded++; if(m.poison === 2) mid++; }
  ok(sideDodged > 5 && sideLanded > 5 && mid === 30, `Evasive beside the one facing it dodges its own puff about 1 in 2 (${sideDodged} dodged, ${sideLanded} landed); the one facing it always takes its puff (${mid})`); }
{ const {e, P} = mk(); put(e, P, 1, 'p2-sleep', 0); const ts = [-1, 0, 1].map(s=> put(e, P, 2, 'p2-hitter', s)); fight(e, P, 1); const ev = fight(e, P, 2);
  ok(!ev.some(x=> x.type === 'statusFx' && x.kind === 'sleep'), 'not on a unit asleep: round 2 puts none of the three to sleep again'); }
{ const {e, P} = mk(); put(e, P, 1, 'p2-poison', 0); put(e, P, 1, 'p2-venomaster', 3); const ts = [-1, 0, 1].map(s=> put(e, P, 2, 'p2-hitter', s)); fight(e, P);
  ok(ts.every(t=> t.poison === 3), `Venom Master adds 1 on each puff (${ts.map(t=> t.poison).join()})`); }

// ---- 5. rows that close up (no open slots): the Trident's lanes ----
function rowFight(nMine, nTheirs){ const e = E.makeSimEngine(defs, E.mulberry32(5), {recordEvents:true}), P = {1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})};
  e.debugSpawnCard(P, so, 1, 'p2-poison', 'right', {}, []); for(let i = 1; i < nMine; i++) e.debugSpawnCard(P, so, 1, 'p2-hitter', i % 2 ? 'left' : 'right', {}, []);
  for(let i = 0; i < nTheirs; i++) e.debugSpawnCard(P, so, 2, 'p2-hitter', i % 2 ? 'left' : 'right', {}, []);
  const ev = fight(e, P); return ev.filter(x=> x.type === 'powder').length; }
ok(rowFight(1, 5) === 3, `alone against 5: the three it faces (${rowFight(1, 5)})`);
ok(rowFight(1, 2) === 2, `alone against 2 (between them): both (${rowFight(1, 2)})`);

// ---- 6. determinism ----
{ const run = seed=>{ const {e, P} = mk(seed); put(e, P, 1, 'p2-sleep', 0); put(e, P, 1, 'p2-poison', -1); [-2, -1, 0, 1].forEach(s=> put(e, P, 2, s === 1 ? 'p2-evasive' : 'p2-hitter', s));
    const out = []; for(let r = 1; r <= 4; r++) out.push(fight(e, P, r)); return JSON.stringify(out); };
  ok(run(42) === run(42), 'the same seed replays the same fight'); }

// ---- 6b. the picture: a set's powder events before its statuses; the app puffs them at once, one cue ----
{ const {e, P} = mk(); const p = put(e, P, 1, 'p2-poison', 0); [-1, 0, 1].forEach(s=> put(e, P, 2, 'p2-hitter', s)); const ev = fight(e, P);
  const iP = ev.map((x, i)=> x.type === 'powder' && x.uid === p.uid ? i : -1).filter(i=> i >= 0), iS = ev.map((x, i)=> x.type === 'statusFx' && x.attUid === p.uid ? i : -1).filter(i=> i >= 0);
  ok(iP.length === 3 && iS.length === 3 && Math.max(...iP) < Math.min(...iS) && iP[2] - iP[0] === 2 && ev[iP[0]].front3n === 3, `the three powder events in a row, then the statuses (${iP} / ${iS})`); }
{ const app = rd('arena_app.js'), fxh = rd('bramblewood-fx-h.js');
  ok(/ev\.type==='powder'\) base = \(ev\.front3n > 1 && ev\.front3 < ev\.front3n - 1\) \? 0 : 620/.test(app), 'delayForEvent: 0 ms inside a set, 620 after its last');
  ok(/quiet: ev\.front3 > 0/.test(fxh) && /if\(!o\.quiet\) snd\('sporePuff'/.test(fxh) && /String\(ev\.attUid\) \+ '>' \+ ev\.targetUid/.test(fxh), 'FX.H: one sporePuff cue a set; a dodge thins the right puff');
  ok(/at the three enemies in front \(none there: the nearest; POWDER2/.test(app), 'the editor comment names the three in front'); }

// ---- 7. texts, docs ----
const T = require('../bramblewood-texts.js').TEXT;
['ui.sk-sleep-powder', 'ui.sk-poison-powder', 'ui.sk-paralysis-powder'].forEach(k=> ok(/the 3 enemies in front[,.]/.test(T[k]) && T[k].split(/\s+/).length < 20, `${k}: the three in front, under 20 words`));
ok(/3 enemies in front \(none there: the nearest\)/.test(T['ui.sk-powder-family-codex']) && /bolt/.test(T['ui.sk-powder-family-codex']), 'the Codex note: unlike a bolt, the three in front, else the nearest');
for(const L of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']){ const pk = J('lang/' + L + '.json');
  ok(['ui.sk-sleep-powder', 'ui.sk-poison-powder', 'ui.sk-paralysis-powder', 'ui.sk-powder-family-codex'].every(k=> pk[T[k]] && (!/\{n\}/.test(T[k]) || /\{n\}/.test(pk[T[k]]))), `${L}: the POWDER2 texts are translated, {n} kept`); }
{ const D = J('docs/decisions.json'), list = Array.isArray(D) ? D : (D.items || []), d = list.find(x=> x.id === 'POWDER2-1');
  ok(d && d.status === 'DONE', 'decisions.json: POWDER2-1, the owner\'s rule, DONE'); }
ok(/POWDER2/.test(rd('docs/project-state.md')) && /front 3/.test(rd('docs/project-state.md')), 'project-state: the Powders line names POWDER2 and the owner\'s words');
ok(/## \d{4}-\d\d-\d\d Package POWDER2\b/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG entry'); // 2026-12-24 (TESTDEBT5): later packages' entries push it down (it was "at the top" on its day)
ok(/powder2-2026-12-19/.test(rd('tests/run-all.sh')), 'run-all.sh lists this test');

console.log(`powder2: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
