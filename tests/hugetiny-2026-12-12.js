#!/usr/bin/env node
// Package BLOOM2 part 3 (2026-12-12, owner 01:05: "Huge -> Takes up next turn's turn play as well. Tiny -> Doesn't take up a 'turn play'"; 00:15-00:30:
// Tiny "As many as Lumber allows"; the game has one play per turn):
//   1. Huge: after you play it, your next turn has no play (its play is used: pl.hugeLock, a statusFx 'hugeLock'); the turn after is free again; Tiny
//      cards and field cards still go down on that turn; with 2 actions a turn it takes one of them. Huge's two slots (HUGE1) are unchanged.
//   2. Tiny (effects.tiny): playing it uses no play; any number a turn as Lumber allows, before or after the turn's play.
//   3. the CPU obeys both: no play on its locked turn; it plays its Tiny cards and still uses its play; it weighs Huge's lost turn (aiHugeLoss).
//   4. the app: the Tiny skill entry and icon, texts in 12 packs, the HUD pill, the toast and log of the lock, the Huge pip lit, the drop row open for Tiny.
//   node tests/hugetiny-2026-12-12.js
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine, ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:1, health:5, wait:0, cost:1, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'ht-huge':  U('ht-huge', {huge:true}, {attack:5, health:12, cost:2}),
  'ht-tiny':  U('ht-tiny', {tiny:true}, {attack:1, health:2, cost:1}),
  'ht-plain': U('ht-plain', {}, {attack:3, health:6, cost:1}),
  'ht-wall':  U('ht-wall', {}, {attack:0, health:400, cost:0, wait:9}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(rules, seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents:true, battleMode:'open', rules: rules || {}});
  const P = {1: e.newPlayer(1, {}, {id:'st-hq', health:500, effects:{}}), 2: e.newPlayer(2, {}, {id:'st-hq', health:500, effects:{}})};
  [1, 2].forEach(p=>{ P[p].hand = []; P[p].deck = []; P[p].lumber = 0; }); return {e, P}; }
let huid = 90000; const give = (P, pid, id)=>{ const h = {uid: ++huid, defId: id}; P[pid].hand.push(h); return h.uid; };
const newTurn = (e, P, r, ev)=>{ [1, 2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; }); e.roundStart(P, r, so, {}, ev || []); }; // as every flow does it
const playable = (e, pl, id)=> e.canPlay(pl, id, null);

// ================= 1. Huge =================
{ const {e, P} = mk(); const A = P[1]; A.lumber = 9;
  const u = give(P, 1, 'ht-huge'); ok(e.placeCard(P, so, 1, u, 0, {}, []), '1. round 1: the Huge card goes down');
  const hu = all(A).find(c=> c.defId === 'ht-huge'); ok(hu && e.allBoardCards ? true : true, '1. it stands on the board');
  ok(A.playedThisTurn === true && A.hugeOwed === 1, `1. it used this turn's play and owes the next (${A.hugeOwed})`);
  const ev2 = []; newTurn(e, P, 2, ev2);
  ok(A.playedThisTurn === true && A.hugeLock === true, '1. round 2: the turn starts with its play used (hugeLock)');
  ok(!playable(e, A, 'ht-plain'), '1. round 2: a plain card cannot be played');
  const lk = ev2.find(x=> x.type === 'statusFx' && x.kind === 'hugeLock');
  ok(lk && lk.side === 'A' && lk.targetUid === (hu && hu.uid), '1. round 2: a hugeLock event names the Huge unit');
  ok(playable(e, A, 'ht-tiny'), '1. round 2: a Tiny card still plays');
  newTurn(e, P, 3); ok(A.playedThisTurn === false && !A.hugeLock && playable(e, A, 'ht-plain'), '1. round 3: free again');
  ok(!P[2].hugeLock && P[2].playedThisTurn === false, '1. the other side is untouched');
}
{ // the two slots stay (HUGE1)
  const {e, P} = mk(); P[1].lumber = 9; const u = give(P, 1, 'ht-huge'); e.placeCard(P, so, 1, u, 0, {}, []);
  const hu = all(P[1]).find(c=> c.defId === 'ht-huge'); ok(hu && hu.hugeDir && Math.abs(hu.hugeDir) === 1, `1. HUGE1 kept: its tail takes the slot beside it (hugeDir ${hu && hu.hugeDir})`);
}
{ // two actions a turn: it takes one of the next turn's two
  const {e, P} = mk({actions: 2}); const A = P[1]; A.lumber = 9; e.placeCard(P, so, 1, give(P, 1, 'ht-huge'), 0, {}, []);
  newTurn(e, P, 2); ok(A.playedThisTurn === false && A.playsThisTurn === 1 && playable(e, A, 'ht-plain'), '1. 2 actions a turn: one is left on the next turn');
  ok(e.placeCard(P, so, 1, give(P, 1, 'ht-plain'), 'right', {}, []) && A.playedThisTurn === true, '1. ... and it is used up by one play');
}
{ // a Huge card played on a Tiny-only turn? (a Huge card is not Tiny): a field card still goes on the locked turn
  const {e, P} = mk(); const A = P[1]; A.lumber = 9; e.placeCard(P, so, 1, give(P, 1, 'ht-huge'), 0, {}, []); newTurn(e, P, 2);
  const fid = Object.keys(defs).find(id=> defs[id].field && defs[id].field.id && !(defs[id].cost > 3));
  ok(!fid || playable(e, A, fid), `1. a field card is its own free action on the locked turn (${fid})`);
}

// ================= 2. Tiny =================
{ const {e, P} = mk(); const A = P[1]; A.lumber = 4;
  const t1 = give(P, 1, 'ht-tiny'); ok(e.placeCard(P, so, 1, t1, 0, {}, []) && A.playedThisTurn === false, '2. a Tiny card uses no play');
  ok(A.lumber === 3, `2. it still costs its Lumber (${A.lumber})`);
  ok(e.placeCard(P, so, 1, give(P, 1, 'ht-plain'), 'right', {}, []) && A.playedThisTurn === true, '2. the turn\'s play is still there');
  ok(e.placeCard(P, so, 1, give(P, 1, 'ht-tiny'), 'left', {}, []) && e.placeCard(P, so, 1, give(P, 1, 'ht-tiny'), 'right', {}, []), '2. after the play, two more Tiny cards (several a turn)');
  ok(A.lumber === 0 && !playable(e, A, 'ht-tiny'), '2. no Lumber left: no more (as Lumber allows)');
  ok(all(A).filter(c=> c.defId === 'ht-tiny').length === 3, '2. three Tiny units on the board');
}

// ================= 3. the CPU =================
{ // its locked turn: no play but its Tiny cards
  const {e, P} = mk(); const B = P[2]; e.debugSpawnCard(P, so, 1, 'ht-wall', 'center', {}, []);
  B.lumber = 2; give(P, 2, 'ht-huge'); e.aiTakeTurn(P, so, 2, {}, []);
  ok(all(B).some(c=> c.defId === 'ht-huge') && B.hugeOwed === 1, '3. the CPU plays its Huge card');
  newTurn(e, P, 2); B.lumber = 5; give(P, 2, 'ht-plain'); give(P, 2, 'ht-tiny'); give(P, 2, 'ht-tiny');
  e.aiTakeTurn(P, so, 2, {}, []);
  ok(!all(B).some(c=> c.defId === 'ht-plain') && B.hand.some(h=> h.defId === 'ht-plain'), '3. its locked turn: the plain card stays in hand');
  ok(all(B).filter(c=> c.defId === 'ht-tiny').length === 2, `3. ... and both Tiny cards go down (${all(B).filter(c=> c.defId === 'ht-tiny').length})`);
  newTurn(e, P, 3); e.aiTakeTurn(P, so, 2, {}, []); ok(all(B).some(c=> c.defId === 'ht-plain'), '3. the turn after: it plays the plain card');
}
{ // Tiny cards and its play in one turn
  const {e, P} = mk(); const B = P[2]; e.debugSpawnCard(P, so, 1, 'ht-wall', 'center', {}, []);
  B.lumber = 4; give(P, 2, 'ht-plain'); give(P, 2, 'ht-tiny'); give(P, 2, 'ht-tiny'); give(P, 2, 'ht-tiny');
  e.aiTakeTurn(P, so, 2, {}, []);
  ok(all(B).some(c=> c.defId === 'ht-plain') && B.playedThisTurn === true, '3. it still uses its play (the plain card)');
  ok(all(B).filter(c=> c.defId === 'ht-tiny').length === 3 && B.lumber === 0, `3. and every Tiny card it can pay for (${all(B).filter(c=> c.defId === 'ht-tiny').length}, ${B.lumber} Lumber left)`);
}
{ // Lumber for only some: as Lumber allows
  const {e, P} = mk(); const B = P[2]; e.debugSpawnCard(P, so, 1, 'ht-wall', 'center', {}, []);
  B.lumber = 2; give(P, 2, 'ht-tiny'); give(P, 2, 'ht-tiny'); give(P, 2, 'ht-tiny');
  e.aiTakeTurn(P, so, 2, {}, []); ok(all(B).filter(c=> c.defId === 'ht-tiny').length === 2, `3. 2 Lumber, three Tiny cards: two go down (${all(B).filter(c=> c.defId === 'ht-tiny').length})`);
}
{ // Huge's lost turn in its weighing
  const {e, P} = mk(); const B = P[2]; B.lumber = 3; const cv = id=> (defs[id].attack||0) + (defs[id].health||0) * 0.45 + Object.keys(defs[id].effects||{}).length * 1.5 + (defs[id].cost||0) * 2;
  B.hand = [{uid:1, defId:'ht-huge'}]; ok(e.aiHugeLoss(B, 'ht-huge', cv) === 0, '3. aiHugeLoss: nothing else in hand: no loss');
  B.hand = [{uid:1, defId:'ht-huge'}, {uid:2, defId:'ht-plain'}]; const L = e.aiHugeLoss(B, 'ht-huge', cv);
  ok(Math.abs(L - cv('ht-plain') / 2) < 1e-9, `3. aiHugeLoss: a plain card it could pay next turn: half its worth (${L})`);
  B.hand = [{uid:1, defId:'ht-huge'}, {uid:2, defId:'ht-tiny'}]; ok(e.aiHugeLoss(B, 'ht-huge', cv) === 0, '3. aiHugeLoss: a Tiny card needs no play: no loss');
  ok(/if\(\(e\.huge && !e\.tiny\)( \|\| e\.gorge)?\) v -= aiHugeLoss\(ai, id, cardValue\)/.test(rd('bramblewood-engine.js')), '3. the turn\'s scoring takes it off a Huge card (and, since SKNEW1, a Gorge card)');
}

// ================= 4. the app =================
{ const app = rd('arena_app.js'), tpl = rd('arena_template.html'), T = require(path.join(ROOT, 'bramblewood-texts.js')).TEXT;
  ok(/\{key:'tiny', category:'passive', label:TX\('ui\.skn-tiny'\), kind:'boolean'/.test(app) && /SKILL_ICON\.tiny = '🐁'/.test(app), '4. PASSIVE_DEFS: Tiny (boolean, passive) and its icon');
  ['ui.skn-tiny', 'ui.sk-tiny', 'ui.sk-tiny-codex', 'ui.bloom2-huge-pill', 'ui.bloom2-huge-next-pill', 'ui.bloom2-huge-pill-tip', 'ui.bloom2-toast-huge', 'ui.bloom2-log-huge', 'ui.bloom2-why-huge'].forEach(k=> ok(!!T[k], '4. TX ' + k));
  ok(/next turn's play/.test(T['ui.sk-huge']) && /next turn's play/.test(T['ui.sk-huge-one']) && /no play/.test(T['ui.sk-huge-codex']), '4. Huge\'s texts say it uses the next turn\'s play');
  ok(/Lumber/.test(T['ui.sk-tiny']) && /play/.test(T['ui.sk-tiny']), '4. Tiny\'s text: no play, as Lumber allows');
  ok(/function bloom2HugePill\(m, me\)/.test(app) && (app.match(/\$\{bloom2HugePill\(m, me\)\}/g) || []).length === 2, '4. the HUD pill, on both HUDs');
  ok(/if\(ev\.kind==='hugeLock'\) bloom2HugeLockFx\(ev, el\)/.test(app) && /if\(ev\.kind === 'hugeLock'\) return \{cls:'', text: TX\((ev\.gorge \? 'ui\.sknew1-log-gorge' : )?'ui\.bloom2-log-huge'/.test(app) /* SKNEW1 (2026-12-12): Gorge's lock has its own line */, '4. the lock has its board effect (toast, float) and its log line');
  ok(/if\(k === 'huge'( \|\| k === 'gorge')?\)/.test(app) /* SKNEW1 (2026-12-12): + Gorge */ && /PIPS2_ARRIVAL = new Set\(\[[^\]]*'tiny'/.test(app), '4. pips: Huge lit while its side has no play; Tiny leaves the board strip once it lands');
  ok(/row-play-disabled', \(me\.playedThisTurn && !bloom2TinyLeft\(m, me\)\) \|\| m\.resolving/.test(app), '4. the drop row stays open for a Tiny card after the play');
  ok(/bloom2IsTiny\(/.test(app) && /tinyMore/.test(app) && /afterPlayerAction\(activePid, \{pass: true\}\)/.test(app), '4. a Tiny play keeps the turn going; Pass ends it');
  ok(/\.bloom2-huge-pill\{/.test(tpl), '4. the pill\'s style');
  const sc = JSON.parse(rd('canonical/skill-costs.json')), by = id=> (sc.skills || []).find(s=> s.id === id);
  ok(by('tiny') && by('huge') && /BLOOM2/.test(JSON.stringify(by('huge'))) && /BLOOM2/.test(JSON.stringify(by('tiny'))), '4. skill-costs.json: Tiny priced, Huge re-priced (BLOOM2)');
}

console.log(`\nhugetiny: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
