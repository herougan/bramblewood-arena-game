#!/usr/bin/env node
// Package RAIDPOLISH1 (2026-12-25, release gate G2): the raid and dungeon flows' fixes, headless (the browser half: tests/e2e/raidpolish1_2026_12_25.js).
//   1 a fight picked up on a new engine (resumeAt): new cards take new ids, the Tide and the day / night stand where the round is
//   2 a raid's claims: your sent attempts count once, last week waits for the server's list, attempts from before signing in are yours, one claim once
//   3 a solo Group Dungeon run picked up from its log: the same board, the parts won kept, and it plays on to its end
//   4 the saves: a raid fight, a dungeon run and a wave fight's brambles are in the resume save; an invite takes a 4 to 6 character code
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), C = require(path.join(ROOT, 'bramblewood-coop.js')), RaidM = require(path.join(ROOT, 'bramblewood-raid.js'));
const {makeSimEngine} = require(path.join(ROOT, 'bramblewood-engine.js'));
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const DEFS = B.CARD_DEFS_BASELINE, sideOf = id=> id === 1 ? 'A' : 'B';
const units = Object.values(DEFS).filter(d=> d.attack != null && !d.token && !d.test && (d.cost || 0) === 0 && !C.unsupportedCard(d) && !C.noSlotCard(d)).map(d=> d.id).sort();
const deckOf = k=>{ const o = {}; for(let i = 0; i < 5; i++) o[units[(k * 7 + i * 3) % units.length]] = 4; return o; };

// ---- 1. resumeAt
{ const rules = {tide: true}, mk = s=> makeSimEngine(DEFS, C.mulberry32(s), {recordEvents: true, rules});
  const E = mk(5), P = {1: E.newPlayer(1, deckOf(1)), 2: E.newPlayer(2, deckOf(2))}, st = {};
  E.draw(P[1], 3, 'A', st, []); E.draw(P[2], 3, 'B', st, []);
  for(let r = 2; r <= 6; r++){ E.roundStart(P, r, sideOf, st, []); E.draw(P[1], 1, 'A', st, []); E.draw(P[2], 1, 'B', st, []); }
  const saved = JSON.parse(JSON.stringify(P)), top = Math.max(...JSON.stringify(saved).match(/"uid":\d+/g).map(x=> +x.slice(6)));
  const E2 = mk(9); E2.resumeAt(saved, 6);
  ok(E2.makeBoardCard(units[0]).uid > top, '1 a card made after the pick-up has an id no saved card has');
  ok(E2.getTide() === E.getTide() && E.getTide() != null, `1 the Tide goes on (${E2.getTide()} / ${E.getTide()})`);
  ok(E2.getPhase() === E.getPhase(), `1 day or night goes on (${E2.getPhase()} / ${E.getPhase()})`);
  const next = (e, p)=>{ e.roundStart(p, 7, sideOf, st, []); return e.getTide() + ' ' + e.getPhase(); };
  ok(next(E2, saved) === next(E, P), '1 and the next round agrees'); }

// ---- 2. claims
{ const raid = JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/raids.json'), 'utf8')).find(d=> d.id === 'goliath'))); raid.standIns = {perDayPct: 0};
  const cyc = RaidM.cycleOf(Date.now()), last = cyc - 1, S = last * RaidM.CYCLE_MS, H = 3600e3, store = {};
  const LS = {getItem: k=> k in store ? store[k] : null, setItem: (k, v)=>{ store[k] = String(v); }, removeItem: k=>{ delete store[k]; }};
  const mk = (local, live, me)=>{ for(const k in store) delete store[k]; store.bramblewood_raid_part_attempts_v1 = JSON.stringify(local);
    return new Function('RaidM', 'localStorage', 'sbClient', 'liveRaidParts', 'ME', ["const LiveData = {available: true}; const RAID_PART_ATTEMPTS_KEY = 'bramblewood_raid_part_attempts_v1', RAID_CLAIMS_KEY = 'c', RANK_ORDER = ['B', 'A', 'S'];",
      'function myGhostOwnerId(){ return ME; } function myRaidInstance(){ return 1; } function raidRestartsFor(){ return []; }',
      ...['loadRaidPartAttempts', 'raidOwnAttempts', 'RAID_READ_TRIES', 'raidRowsRead', 'currentRaidAttempts', 'raidClaimKey', 'raidBestRankOf', 'raidClaimsFor'].map(B.grab), 'return {raidClaimsFor, raidRowsRead};'].join('\n'))(RaidM, LS, {}, live, me); };
  const att = (o, part, dmg, at, x)=> Object.assign({raidId: 'goliath', part, cycle: last, owner: o, contribution: dmg, at}, x);
  const mine = [1, 2].map(i=> att('me', 'left', 300, S + i * H, {pushed: true})), rows = mine.map(a=> Object.assign({}, a, {at: a.at + 1234, live: true, sid: 'r' + a.at}));
  const kill = raid.parts.map((p, i)=> att('others', p.id, 1e6, S + (10 + i) * H, {live: true, sid: 'k' + i})), key = 'goliath:' + last;
  ok(mk(mine, {[key]: {full: 1, rows: rows.concat(kill)}}, 'me').raidClaimsFor(raid).length === 0, '2 two sent fights stay two (three are needed to take part)');
  const m3 = mine.concat(att('me', 'left', 300, S + 3 * H, {pushed: true})), r3 = m3.map(a=> Object.assign({}, a, {at: a.at + 1234, live: true, sid: 'r' + a.at}));
  const c3 = mk(m3, {[key]: {full: 1, rows: r3.concat(kill)}}, 'me').raidClaimsFor(raid);
  ok(c3.length === 1 && c3[0].mine === 900 && c3[0].reward.kind === 'kill', `2 three sent fights: 900 raid damage once, the raid fell (${JSON.stringify(c3.map(c=> [c.mine, c.reward.kind]))})`);
  ok(mk(m3, {}, 'me').raidClaimsFor(raid).length === 0, '2 last week waits for the server\'s list (it paid the held share for a raid that fell)');
  const off = mk(m3, {[key]: {failed: 3, rows: []}}, 'me').raidClaimsFor(raid);
  ok(off.length === 1 && off[0].reward.kind === 'compensation' && off[0].mine === 900, '2 no answer from the server: this device\'s own fights decide');
  const pre = m3.map(a=> Object.assign({}, a, {owner: 'local-player', pushed: false})), c4 = mk(pre, {[key]: {full: 1, rows: kill}}, 'me').raidClaimsFor(raid);
  ok(c4.length === 1 && c4[0].mine === 900, '2 fights from before you signed in are still yours');
  ok(mk(m3, {[key]: {failed: 1, rows: []}}, 'me').raidClaimsFor(raid).length === 0, '2 one dropped request: the claim still waits');
  { // the retry: a failed read is asked again after 60 s, and its answer opens the full reward
    let calls = 0, up = false, now = Date.now(); const D = {now: ()=> now}, live = {}, q = {}; ['select', 'eq', 'like', 'not', 'gte', 'order'].forEach(k=>{ q[k] = ()=> q; });
    q.range = async ()=>{ calls++; if(!up) throw new Error('offline'); return {data: r3.concat(kill).map((a, i)=> ({id: i + 1, boss_id: 'goliath:' + a.part, owner_id: a.owner, display_name: 'x', damage: a.contribution, fought_at: new Date(a.at).toISOString()}))}; };
    const F = new Function('RaidM', 'localStorage', 'sbClient', 'liveRaidParts', 'ME', 'Date', 'setTimeout', ["const LiveData = {available: true}, RAID_PART_ATTEMPTS_KEY = 'bramblewood_raid_part_attempts_v1', RAID_LIVE_PAGE = 1000, RAID_LIVE_MAX_ROWS = 20000;",
      'function myGhostOwnerId(){ return ME; } function myRaidInstance(){ return 1; } function net1RaidSince(){ return ""; } function liveTableMissing(){ return false; } async function liveRefreshRaidRestarts(){} async function liveRaidInstance(){}',
      ...['loadRaidPartAttempts', 'raidOwnAttempts', 'RAID_READ_TRIES', 'raidRowsRead', 'liveRefreshRaidParts', 'raidLastCycle'].map(B.grab), 'return {raidLastCycle, raidRowsRead};'].join('\n'))(RaidM, LS, {from: ()=> q}, live, 'me', Object.assign(function(x){ return new Date(x); }, {now: D.now, parse: Date.parse}), ()=> 0);
    store.bramblewood_raid_part_attempts_v1 = JSON.stringify(m3);
    globalThis.__retry = async ()=>{ await F.raidLastCycle(raid, cyc); await F.raidLastCycle(raid, cyc); ok(calls === 1 && F.raidRowsRead(raid, last) === 'wait', `2 a failed read is not repeated within 60 s (${calls})`);
      now += 61000; up = true; await F.raidLastCycle(raid, cyc); ok(calls === 2 && F.raidRowsRead(raid, last) === 'yes', `2 after 60 s it is asked again, and answered (${calls})`);
      const c = mk(m3, live, 'me').raidClaimsFor(raid); ok(c.length === 1 && c[0].reward.kind === 'kill' && c[0].mine === 900, '2 and the fallen raid pays as fallen'); }; }
  { // the week turned during the fight: it is recorded in the new week, where it counts
    let got = null; new Function('RaidM', 'recordRaidAttempt', 'Math', 'm', 'const raidFightRank = ()=> null, raidFightCardDrop = ()=> null, rollEggDrop = ()=> null, rankForHqFraction = ()=> null;' + B.grab('settleRaidPartAfterMatch') + ' settleRaidPartAfterMatch(m);')(RaidM, (d, part, c)=>{ got = c; return {gold: 0, dust: 0, contribution: 1}; }, Math, {raidDef: raid, raidPart: 'left', raidCycle: last, raidCastleStart: 100, winner: 0, players: {1: {hq: {hp: 5, maxHp: 10}}, 2: {hq: {hp: 40}}}});
    ok(got === cyc, `2 a fight finished after the week turned counts for this week (${got} / ${cyc})`);
    const at = {raidId: raid.id, part: 'left', owner: 'me', contribution: 500, at: Date.now()};
    ok(!RaidM.generationState(raid, [Object.assign({cycle: last}, at)], RaidM.raidGenerations(raid, [Object.assign({cycle: last}, at)], Date.now(), {cycle: last})[0], last, Date.now()).contributors.me, '2 (in the old week it counted nowhere)'); }
  const cr = B.grab('claimRaidReward'), taken = new Function('localStorage', "const RAID_CLAIMS_KEY = 'c'; " + cr + ' return claimRaidReward;')({getItem: ()=> '{"goliath:1":5}'});
  ok(taken({id: 'goliath'}, {key: 'goliath:1', reward: {kind: 'kill'}}) === null, '2 a claim already taken pays nothing');
  const COS = require(path.join(ROOT, 'bramblewood-cosmetics.js')), titles = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/raids.json'), 'utf8')).flatMap(d=> Object.values((d.rewards || {}).tiers || {}).map(t=> t.title).filter(Boolean));
  ok(titles.length && titles.every(t=> COS.items().some(i=> i.category === 'title' && i.name === t)) && /COS\.grant\(it\.id, 'raid', def\.id\)/.test(cr), `2 every title a raid promises is an item the claim gives (${titles})`); }

// ---- 3. a solo run picked up
const flushMs = ms=> new Promise(r=> setTimeout(r, ms));
(async()=>{
  await globalThis.__retry();
  const deps = {makeSimEngine, defs: DEFS, defsHash: 'x', brambleHp: x=> x, recordEvents: false};
  for(const seed of [11, 12]){
    const run = (restore)=>{ const hub = C.createHub(), ev = []; const s = C.createSession({transport: hub.connect('me'), me: {peerId: 'me', name: 'Me', deck: deckOf(3), castleHp: 60}, host: true, code: 'SOLO01', typeId: 'hollow', deps, seed, batchMs: 0, autoPlay: 1, onEvent: (k, d)=> ev.push([k, d])}); s.ev = ev;
      if(restore) s.restore(restore.start, restore.log); else s.start(); return s; };
    const a = run(); for(let i = 0; i < 4000 && !(a.T && (a.T.floorIdx >= 1 && a.T.round - a.T.partStart >= 2 || a.T.over)); i++) await flushMs(2);
    const save = JSON.parse(JSON.stringify({start: a.startMsg, log: a.log})), parts = a.results.filter(x=> x === 'won').length; a.close();
    const T = (()=>{ const s = run(save), h = C.tableHash(s.T), out = {s, h}; return out; })();
    // the same log applied act by act on a table built from the start message
    const ref = C.tableFor(save.start, 0, deps, 0); let bad = 0; save.log.forEach(x=>{ if(x.kind === 'floor' || x.kind === 'end') return; if(x.kind === 'round' && x.hash !== C.tableHash(ref)) bad++; C.applyHeadless(ref, x); });
    ok(!bad && T.h === C.tableHash(ref), `3 seed ${seed}: the picked-up board is the saved one (round ${ref.round}, part ${ref.floorIdx + 1}, ${bad} hash misses)`);
    ok(T.s.results.filter(x=> x === 'won').length >= parts && T.s.isHost && T.s.mySeat() === 0, `3 seed ${seed}: the ${parts} parts won are kept, my seat is mine`);
    for(let i = 0; i < 8000 && !T.s.ended; i++) await flushMs(2);
    ok(T.s.ended && !T.s.desyncs, `3 seed ${seed}: it plays on to its end (${T.s.ended}, ${T.s.results.join(' ')})`); T.s.close(); }

  // ---- 3b. RAIDBAL2 (2026-12-25): a run begun on other cards or dungeon numbers is refused and its Energy comes back
  { const ids = Object.keys(DEFS), now = C.defsHash(DEFS, ids), f0 = C.DUNGEONS.hollow.floors[0], was = f0.turns; f0.turns = 20; const old = C.defsHash(DEFS, ids); f0.turns = was;
    ok(now !== old && now === C.defsHash(DEFS, ids), '3b the fingerprint reads the dungeon\'s numbers');
    const seats = [{name: 'Me', deck: deckOf(3), castleHp: 60}, {cpu: true}], start = h=>({seed: 5, typeId: 'hollow', seats, defsHash: h}), log = [{seq: 1, kind: 'floor', idx: 0}];
    const room = {code: 'AAAA22', typeId: 'hollow', hostId: 'h', status: 'playing', seats: [{peerId: 'h', connected: true}, {peerId: 'g', connected: true}]};
    for(const h of [old, now]){ const hub = C.createHub(), ev = [], wire = hub.connect('h'), g = C.createSession({transport: hub.connect('g'), me: {peerId: 'g', name: 'G', deck: deckOf(4), castleHp: 60}, host: false, code: 'AAAA22', typeId: 'hollow', deps: Object.assign({}, deps, {defsHash: now}), onEvent: (k, d)=> ev.push([k, d])});
      wire.send({t: 'state', from: 'h', to: 'g', start: start(h), room, log}); await flushMs(5);
      const c = (ev.find(e=> e[0] === 'caughtUp') || [])[1]; ok(c && (h === old ? c.refused && !g.T : !c.refused && g.T), `3b a returning player ${h === old ? 'with other numbers is refused' : 'with the same numbers catches up'}`); g.close(); }
    const mk = (led)=>{ const L = {back: [], toast: [], closed: 0, cleared: 0, ledger: led}, GD = {s: null, defsHash: now};
      const F = new Function('GD', 'CoopM', 'L', `const TX = k=> k, gdDefs = ()=>{}, showToast = t=> L.toast.push(t), clearResumeSnapshot = ()=>{ L.cleared++; }, gdClose = ()=>{ L.closed++; }, gdLedger = ()=> L.ledger, gdEnergyBack = ()=>{ L.back.push(GD.energyPaid); GD.energyPaid = 0; };
        ${B.grab('gdResumeRun')}; ${B.grab('gdDefsDiffer')}; return {gdResumeRun, gdDefsDiffer};`)(GD, C, L); return {L, GD, F}; };
    { const {L, F} = mk({}); ok(F.gdResumeRun({gd: {typeId: 'hollow', code: 'X', energyPaid: 5, start: start(old), log}}) === false && L.cleared === 1 && L.back[0] === 5 && L.toast[0] === 'ui.rp1-run-stale', '3b a save with another fingerprint is refused and its Energy refunded'); }
    { const {L, GD, F} = mk({5: {energy: 5}}); GD.s = {startMsg: start(old)}; F.gdDefsDiffer(); ok(L.back[0] === 5 && L.closed === 1, '3b a room joined again: refused, the Energy back'); }
    { const {L, GD, F} = mk({5: {energy: 5, paid: 1}}); GD.s = {startMsg: start(old)}; F.gdDefsDiffer(); ok(!L.back.length && L.closed === 1, '3b a run already paid out gives none back'); } }

  // ---- 4. the wiring
  const line = s=>{ const i = src.indexOf(s); return src.slice(i, src.indexOf('\n', i)); };
  ok(/'raidOffline', 'coop'/.test(line('const RESUMABLE_MODES')) && ["'dungeon'", "'raidFull'", "'raidDef'", "'raidAllies'", "'raidCastleStart'", "'raidRoundCap'"].every(k=> line('const RESUME_FIELDS').includes(k)), '4 a raid fight, a run and a wave fight\'s brambles are saved');
  const started = B.grab('startRaidFullBattle'), set = [...started.matchAll(/\b(raid[A-Z]\w*)\s*[:,]/g)].map(m=> m[1]).filter(k=> started.slice(started.indexOf('matchState = {engine'), started.indexOf('// the Tentacle Smack\'s seeded')).includes(k) && k !== 'raidRand' && k !== 'raidBossBR');
  ok(set.length > 15 && [...new Set(set)].filter(k=> !line('const RESUME_FIELDS').includes("'" + k + "'") && !['raidRules', 'raidStageText'].includes(k) && !/^raidCastle$/.test(k)).length === 0, `4 every raid field the fight starts with is saved (${[...new Set(set)].filter(k=> !line('const RESUME_FIELDS').includes("'" + k + "'"))})`);
  ok(/gdCodeValid\(p\.code\)/.test(B.grab('gdListenInvites')) && new Function(B.grab('gdCodeValid') + ' return gdCodeValid;')()('AB12'), '4 an invite with a 4-character private code is heard');
  console.log(`raidpolish1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
