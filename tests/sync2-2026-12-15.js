#!/usr/bin/env node
// 2026-12-15 (package SYNC2, owner 08:49: "You put some cards that i didnt have enough of. Eg ember jackal."): card copies follow the account.
// Devices run the app's real cloudPullState, cloudPushCardLevels, NET1_CARDS, SYNC2 and CARD_COPIES_NF code (separate localStorage each) against
// a fake player_card_unlocks (own rows, upsert by card, the copies check):
//   1. a first sync adopts the account's copies (uid, level, finish, Shiny, inherited levels): the phone's 1 Ember Jackal becomes the account's 3
//   2. a copy spent on another device is removed here; a deck holding more than are left is cut, with one toast
//   3. a copy made here and not sent yet is kept and sent; the other device adopts it
//   4. a copy spent on A while B still holds it: B's next push reads first, so it never goes back up
//   5. two devices adding at once: both copies end up on the server and on both devices
//   6. a copy spent here while offline is not brought back by the next read
//   7. levels merge three-way: a melt elsewhere lowers the copy here; both raised: the higher
//   8. the 200-copy cap: never more than 200 sent; a full list never removes a copy here
//   9. a list sharing no copy with the base (an older build's push): nothing removed; a socketed copy is never removed
//  10. the base is per account; a base that can't be written makes the next merge a union; a failed read sends nothing
//  11. the wiring (base read before NET1's seed, the push after the account settles) and the toast in 12 packs
// BW_APP_SRC=<file> runs it on another arena_app.js (the fail-before check on the pre-SYNC2 code).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
const {TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else console.log('  ok', m); };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const clone = v=> v == null ? v : JSON.parse(JSON.stringify(v));
const fakeStorage = ()=>{ const m = new Map(), s = {failOn: null, getItem: k=> m.has(k) ? m.get(k) : null, removeItem: k=> m.delete(k), _m: m,
  setItem: (k, v)=>{ if(s.failOn && s.failOn.test(k)) throw new Error('QuotaExceededError'); m.set(k, String(v)); }}; return s; };

const nf = between('// CARD_COPIES_NF:BEGIN', '// CARD_COPIES_NF:END'), net1 = between('// NET1_CARDS:BEGIN', '// NET1_CARDS:END'), sync2 = between('// SYNC2:BEGIN', '// SYNC2:END');
const refine = between('const REFINE_LADDER = [', '];') + '\n' + fnSrc('copyRefineRank');
ok(nf.length > 2000 && net1.length > 500, '0. the CARD_COPIES_NF and NET1_CARDS blocks are there');
ok(sync2.length > 1000, '0. the SYNC2 block is there');
const FNS = ['cloudPullState', 'cloudPushCardLevels', 'cloudCopiesColumnMissing', 'ownedCopiesOf', 'getActiveDeck'];
FNS.forEach(f=> ok(fnSrc(f), `0. arena_app.js has ${f}`));

const BASE = {x: {id: 'x', name: 'Ember Jackal', attack: 3, health: 3, rarity: 'common'}, c: {id: 'c', name: 'Common Gnat', attack: 1, health: 1, rarity: 'common'},
  y: {id: 'y', name: 'Yew Stag', attack: 4, health: 5, rarity: 'rare'}};

// ---------------- the fake cloud: player_card_unlocks (pk profile_id + card_id, own rows, the copies check) ----------------
function makeCloud(){
  const cloud = {rows: [], ops: [], offline: false};
  const copiesOk = c=> c == null || (Array.isArray(c) && c.length <= 200 && c.every(e=> e && typeof e === 'object' && String(e.u == null ? '' : e.u).length <= 40 && /^[0-9]{1,2}$/.test(String(e.l)) && e.l <= 25));
  cloud.client = uidOf=> ({from(table){
    const st = {op: null, cols: '*', f: [], inF: null, payload: null, single: false};
    const run = ()=>{
      if(cloud.offline) return {data: null, error: {message: 'TypeError: Failed to fetch'}};
      const uid = uidOf(); cloud.ops.push({table, op: st.op, rows: st.payload ? clone(st.payload) : null, in: st.inF ? st.inF[1].slice() : null});
      if(table !== 'player_card_unlocks') return {data: st.single ? null : [], error: null};
      const match = r=> r.profile_id === uid && st.f.every(([k, v])=> r[k] === v) && (!st.inF || st.inF[1].includes(r[st.inF[0]]));
      if(st.op === 'select'){ const want = st.cols === '*' ? null : st.cols.split(',').map(s=> s.trim());
        return {data: cloud.rows.filter(match).map(r=>{ const o = {}; (want || Object.keys(r)).forEach(k=>{ o[k] = k in r ? clone(r[k]) : null; }); return o; }), error: null}; }
      if(st.op === 'upsert'){
        for(const r of st.payload){ if(r.profile_id !== uid) return {data: null, error: {code: '42501', message: 'new row violates row-level security policy'}};
          if(!copiesOk(r.copies)) return {data: null, error: {code: '23514', message: 'new row violates check constraint "player_card_unlocks_copies_ok"'}}; }
        st.payload.forEach(r=>{ const old = cloud.rows.find(x=> x.profile_id === r.profile_id && x.card_id === r.card_id); if(old) Object.assign(old, clone(r)); else cloud.rows.push(clone(r)); });
        return {data: null, error: null}; }
      return {data: null, error: {message: 'bad op'}};
    };
    const api = {select(c){ st.op = 'select'; st.cols = c || '*'; return api; }, upsert(r){ st.op = 'upsert'; st.payload = Array.isArray(r) ? r : [r]; return api; },
      eq(k, v){ st.f.push([k, v]); return api; }, in(k, v){ st.inF = [k, v]; return api; }, maybeSingle(){ st.single = true; return api; },
      then(res, rej){ return Promise.resolve().then(run).then(res, rej); }};
    return api; }});
  cloud.list = (id, uid)=>{ const r = cloud.rows.find(x=> x.card_id === id && x.profile_id === (uid || 'acct')); return r && Array.isArray(r.copies) ? r.copies : []; };
  cloud.upserts = ()=> cloud.ops.filter(o=> o.op === 'upsert');
  return cloud;
}

// ---------------- a device: the app's own copy, sync and deck-limit code ----------------
function makeDevice(cloud, o){
  o = o || {};
  const ctx = {localStorage: fakeStorage(), console, Date, Math, JSON, Number, String, Object, Array, Set, Map, Promise, TX,
    CARD_DEFS_BASELINE: BASE, liveCards: {}, LIMIT_BREAK_LEVEL: 11, HERO_ID: 'hero', standardMatchActive: false,
    myForgeCredit: {}, matchDefsOverlay: {}, toasts: [], deckSaves: 0,
    setTimeout: ()=> 0, showToast: m=> ctx.toasts.push(m), saveCardCopies: ()=>{}, saveCardLevels: ()=>{}, saveUnlockedCardIds: ()=>{}, saveForgeCredit: ()=>{}, invalidateCardDefs: ()=>{},
    cardBaseLevel: ()=> 1, cardSourceOf: ()=> ({kind: 'pack'}), statsAtLevel: (d, L)=> ({attack: d.attack + L, health: d.health + L}), hatchlingIds: ()=> new Set(),
    getCardLevel: id=> Math.max(1, ctx.myCardLevels[id] || 0), getCardDefs: ()=> BASE,
    isSignedIn: ()=> true, cloudSyncSettled: ()=> true, saveMyDecks: ()=>{ ctx.deckSaves++; }, renderDeckSection: ()=>{},
    myCurrencies: {}, saveCurrencies(){}, settleRaidPoints(){}, raidShardsClean: x=> x || {}, deckSyncPull: async ()=> true};
  if(o.gems) ctx.socketGemByUid = u=> o.gems[u] || null;
  ctx.localStorage.setItem('bramblewood_card_copy_model_v', '3');
  ctx.sbClient = cloud.client(()=> ctx.cloudUserId);
  vm.createContext(ctx);
  const pre = `var cloudUserId = ${JSON.stringify(o.uid || 'acct')}, cloudCopiesColumn = null, myCardCopies = ${JSON.stringify(o.copies || {})}, myCardLevels = {},
    myUnlockedCardIds = new Set(${JSON.stringify(Object.keys(o.copies || {}))}), myDecks = ${JSON.stringify(o.decks || [])}, activeDeckId = ${JSON.stringify(((o.decks || [])[0] || {}).id || null)},
    myDeckCounts = ${JSON.stringify(((o.decks || [])[0] || {}).counts || {})}, deckDirty = false, matchState = null, currentTab = 'home';`;
  vm.runInContext(pre + '\n' + refine + '\n' + nf + '\n' + net1 + '\n' + sync2 + '\n' + FNS.map(fnSrc).join('\n'), ctx);
  ctx.ensureCopyModel(); ctx.copyModelSyncAll();
  const d = {ctx, cloud,
    pull: ()=> ctx.cloudPullState(), push: ()=> ctx.cloudPushCardLevels(),
    copies: id=> ctx.myCardCopies[id] || [], uids: id=> (ctx.myCardCopies[id] || []).map(c=> c.uid).sort().join(','),
    copy: (id, u)=> (ctx.myCardCopies[id] || []).find(c=> c.uid === u) || null, lv: (id, u)=>{ const c = (ctx.myCardCopies[id] || []).find(x=> x.uid === u); return c ? ctx.copyLevel(id, c) : -1; }, levels: id=> (ctx.myCardCopies[id] || []).map(c=> ctx.copyLevel(id, c)).sort((a, b)=> b - a).join(','),
    add: (id, c)=>{ (ctx.myCardCopies[id] = ctx.myCardCopies[id] || []).push(Object.assign({foil: false, level: 1}, c)); ctx.myUnlockedCardIds.add(id); ctx.copyModelSync(id); },
    spend: (id, u)=>{ ctx.myCardCopies[id] = ctx.myCardCopies[id].filter(c=> c.uid !== u); ctx.syncBestLevel(id); },
    base: ()=> typeof ctx.sync2BaseRead === 'function' ? ctx.sync2BaseRead() : undefined};
  return d;
}
const cp = (uid, level, extra)=> Object.assign({uid, level, foil: false}, extra || {});

(async ()=>{
// ======================= 1. a first sync adopts the account's copies =======================
const cloud = makeCloud();
const A = makeDevice(cloud, {copies: {x: [cp('a1', 5, {foil: true, finish: 'hex'}), cp('a2', 1, {shiny: true}), cp('a3', 3, {free: 2})]}});
await A.pull(); await A.push();
ok(cloud.list('x').length === 3 && cloud.list('x')[0].u === 'a1' && cloud.list('x')[0].f === 'hex' && cloud.list('x').find(e=> e.u === 'a2').s === 1 && cloud.list('x').find(e=> e.u === 'a3').i === 2,
  `1. A's row carries each copy's uid, level, finish (f), Shiny (s) and inherited levels (i) (${JSON.stringify(cloud.list('x'))})`);
// the phone: one plain copy of its own (what the old per-device copies left it), a deck of 1 Ember Jackal
const B = makeDevice(cloud, {copies: {x: [cp('p1', 1)]}, decks: [{id: 'd1', counts: {x: 1}}]});
ok(B.ctx.ownedCopiesOf('x') === 1, '1. before: the phone owns 1 Ember Jackal');
const upsBefore = cloud.upserts().length;
await B.pull();
ok(B.uids('x') === 'a1,a2,a3', `1. after its first sync the phone holds the account's 3 copies, same uids (${B.uids('x')})`);
ok(B.ctx.ownedCopiesOf('x') === 3, `1. the deck limit sees 3 owned (was 1: "cards that i didnt have enough of") (${B.ctx.ownedCopiesOf('x')})`);
ok(B.levels('x') === '5,3,1' && B.ctx.myCardLevels.x === 5, `1. each copy at its level, the card at its best copy (${B.levels('x')}, ${B.ctx.myCardLevels.x})`);
ok(B.copy('x', 'a1')?.foil && B.copy('x', 'a1')?.finish === 'hex' && B.copy('x', 'a2')?.shiny && B.copy('x', 'a3')?.free === 2 && !B.copy('x', 'a1')?.free,
  '1. looks and inherited levels come along (Hex foil, Shiny, 2 inherited levels)');
await B.push();
ok(cloud.upserts().length === upsBefore, '1. nothing to send back: the phone holds what the account holds (NET1 delta)');
const bb = B.base(); ok(bb && bb.x && Object.keys(bb.x).sort().join(',') === 'a1,a2,a3' && bb.x.a1 === 5, `1. the base: what the server held at this read (${JSON.stringify(bb && bb.x)})`);

// ======================= 2. a copy spent on another device is removed; decks are cut =======================
B.ctx.myDecks[0].counts.x = 3; B.ctx.myDeckCounts = {x: 3};
A.spend('x', 'a2'); await A.push();
ok(cloud.list('x').map(e=> e.u).sort().join(',') === 'a1,a3', '2. A spent a2 (fused): the account lists a1, a3');
B.ctx.toasts.length = 0; const saves0 = B.ctx.deckSaves;
await B.pull();
ok(B.uids('x') === 'a1,a3', `2. the phone drops a2 at its next read (${B.uids('x')})`);
ok(B.ctx.myDecks[0].counts.x === 2 && B.ctx.myDeckCounts.x === 2 && B.ctx.deckSaves > saves0, `2. its deck of 3 is cut to the 2 left and saved (${JSON.stringify(B.ctx.myDecks[0].counts)})`);
ok(B.ctx.toasts.length === 1 && B.ctx.toasts[0] === TX('toast.sync2-decks-cut', {list: 'Ember Jackal 3→2'}), `2. one toast says so (${B.ctx.toasts})`);

// ======================= 3. a copy made here and not sent yet is kept and sent =======================
cloud.offline = true; B.add('x', {uid: 'b4'}); await B.push(); cloud.offline = false;
ok(!cloud.list('x').some(e=> e.u === 'b4'), '3. offline: b4 not sent');
await B.pull();
ok(B.uids('x') === 'a1,a3,b4', `3. the next read keeps b4 (made here, not sent yet) (${B.uids('x')})`);
await B.push();
ok(cloud.list('x').some(e=> e.u === 'b4'), '3. and it goes up');
await A.pull();
ok(A.uids('x') === 'a1,a3,b4', `3. A adopts it (${A.uids('x')})`);

// ======================= 4. spent on A, still on B: B's push never brings it back =======================
A.spend('x', 'a3'); await A.push();
(B.copy('x', 'a1') || {}).level = 6; B.ctx.syncBestLevel('x'); await B.push(); // B levels a1 before it has read the spend
ok(!cloud.list('x').some(e=> e.u === 'a3'), `4. B's push read the row first: a3 stays spent (${cloud.list('x').map(e=> e.u)})`);
ok(B.uids('x') === 'a1,b4' && (cloud.list('x').find(e=> e.u === 'a1') || {}).l === 6, '4. B drops a3 too, and its Lv 6 a1 goes up');
const reads = cloud.ops.filter(o=> o.op === 'select' && o.in);
ok(reads.length && reads[reads.length - 1].in.join() === 'x', '4. the read before a push asks only for the cards being sent');
await A.pull(); ok(A.lv('x', 'a1') === 6, '4. A takes B\'s Lv 6 (A had not moved it since the base)');

// ======================= 5. two devices adding at once =======================
A.add('x', {uid: 'n1'}); B.add('x', {uid: 'n2'});
await A.push(); await B.push();
ok(['n1', 'n2'].every(u=> cloud.list('x').some(e=> e.u === u)), `5. both new copies are on the server (${cloud.list('x').map(e=> e.u)})`);
await A.pull();
ok(A.uids('x') === B.uids('x') && A.uids('x') === 'a1,b4,n1,n2', `5. both devices hold the same 4 copies (${A.uids('x')} / ${B.uids('x')})`);

// ======================= 6. spent here while offline: not brought back =======================
cloud.offline = true; A.spend('x', 'b4'); await A.push(); cloud.offline = false;
await A.pull();
ok(!A.copy('x', 'b4'), '6. the read after an offline spend does not bring b4 back (the base had it)');
await A.push(); ok(!cloud.list('x').some(e=> e.u === 'b4'), '6. the spend goes up with the next push');
await B.pull(); ok(!B.copy('x', 'b4'), '6. and B drops it');

// ======================= 7. levels merge three-way =======================
(A.copy('x', 'a1') || {}).level = 1; A.ctx.syncBestLevel('x'); await A.push(); // a melt on A: a1 back to its starting level
await B.pull();
ok(B.lv('x', 'a1') === 1 && B.ctx.myCardLevels.x === 1, `7. a melt on A lowers a1 on B (B had not moved it): no second melt refund (${B.lv('x', 'a1')})`);
(B.copy('x', 'n2') || {}).level = 4; (A.copy('x', 'n2') || {}).level = 3; await A.push();
await B.pull();
ok(B.lv('x', 'n2') === 4, '7. both raised n2 (A to 3, B to 4): the higher stays');
await B.push(); await A.pull();
ok(A.lv('x', 'n2') === 4, '7. and A takes it');
(B.copy('x', 'n1') || {}).level = 2; await B.pull();
ok(B.lv('x', 'n1') === 2, '7. a raise made here and not sent yet is kept');

// ======================= 8. the 200-copy cap =======================
const C1 = makeDevice(makeCloud(), {copies: {c: Array.from({length: 230}, (_, i)=> cp('g' + i, 1))}});
await C1.pull(); await C1.push();
const cl = C1.cloud;
ok(cl.list('c').length === 200 && cl.upserts().every(u=> u.rows.every(r=> !r.copies || r.copies.length <= 200)), '8. never more than 200 copies sent (the column\'s check)');
const C2 = makeDevice(cl, {});
await C2.pull(); ok(C2.copies('c').length === 200, '8. another device adopts the 200 the account lists');
await C1.pull(); ok(C1.copies('c').length === 230, '8. the device with 230 keeps them all (the 30 past the cap are never dropped)');
const dropped = (cl.list('c')[199] || {}).u; (C1.copy('c', 'g229') || {}).level = 5; await C1.push();
ok(cl.list('c').length === 200 && !cl.list('c').some(e=> e.u === dropped), '8. a copy levelled past the cut pushes another out of the full list');
await C2.pull();
ok(C2.copies('c').length === 201 && !!C2.copy('c', dropped), `8. a full list (200) never removes a copy here (${C2.copies('c').length})`);

// ======================= 9. a list sharing no copy with the base; a socketed copy =======================
{ const cl9 = makeCloud(); const D = makeDevice(cl9, {copies: {x: [cp('d1', 4, {foil: true}), cp('d2', 1), cp('d3', 1)]}}); await D.pull(); await D.push();
  cl9.rows.find(r=> r.card_id === 'x').copies = [{u: 'old1', l: 2}]; // an older build's push: its own uids
  await D.pull();
  ok(D.copies('x').length === 3 && D.levels('x') === '4,2,1' && D.copy('x', 'd1')?.foil, `9. nothing is lost: still 3 copies, the foil Lv 4 kept, one plain copy takes old1's place (${D.uids('x')} ${D.levels('x')})`);
  const G = makeDevice(cl9, {copies: {y: [cp('s1', 2), cp('s2', 1)]}, gems: {s1: 'ruby'}}); G.ctx.cloudUserId = 'acct'; await G.pull(); await G.push();
  cl9.rows.find(r=> r.card_id === 'y').copies = [{u: 's2', l: 1}]; await G.pull();
  ok(!!G.copy('y', 's1') && G.copies('y').length === 2, '9. a copy holding a socketed gem here is never removed by a sync'); }

// ======================= 10. per account; a base that can't be written; a failed read =======================
{ const cl10 = makeCloud(); const E = makeDevice(cl10, {copies: {x: [cp('e1', 1)]}}); await E.pull(); await E.push();
  ok(E.base() && E.base().x && 'e1' in E.base().x, '10. the base after a push holds what landed');
  E.ctx.cloudUserId = 'acct2'; ok(E.base() === null, '10. another account on this device has no base (its first sync)'); E.ctx.cloudUserId = 'acct';
  E.ctx.localStorage.failOn = /^bramblewood_sync2_copy_base_v1:acct$/; await E.pull(); E.ctx.localStorage.failOn = null;
  ok(E.base() && !Object.keys(E.base()).length, '10. a base that could not be written: the next merge is a union (nothing removed), not a first sync');
  E.add('x', {uid: 'e2'}); cl10.rows.find(r=> r.card_id === 'x').copies = [];
  await E.pull(); ok(E.copies('x').length === 2, '10. with no base nothing is removed');
  const before = cl10.upserts().length; E.add('x', {uid: 'e3'});
  const realFrom = E.ctx.sbClient.from; E.ctx.sbClient.from = t=>{ const q = realFrom(t); const s = q.select; q.select = c=> Object.assign(s(c), {in(){ return {then: r=> Promise.resolve({data: null, error: {message: 'timeout'}}).then(r)}; }}); return q; };
  await E.push(); E.ctx.sbClient.from = realFrom;
  ok(cl10.upserts().length === before, '10. a failed read before a push sends nothing (NET1 sends it with the next save)'); }

// ======================= 11. wiring, texts =======================
{ const pull = fnSrc('cloudPullState'), push = fnSrc('cloudPushCardLevels');
  ok(pull.indexOf('sync2BaseRead()') > 0 && pull.indexOf('sync2BaseRead()') < pull.indexOf('net1CardSeed(unlocks)'), '11. the pull reads the base before NET1\'s seed replaces it');
  ok(/cloudApplyCopyLevels\(unlocks, base, lost\)/.test(pull) && pull.indexOf('cloudApplyCopyLevels(unlocks') < pull.indexOf('copyModelSyncAll()') && /sync2TrimDecks\(lost\)/.test(pull) && pull.indexOf('sync2TrimDecks(lost)') < pull.indexOf("deckSyncPull('load')"),
    '11. the copies merge before the levels, and decks are cut before the deck merge sends them');
  ok(/sync2BeforePush\(send\.map/.test(push) && /sync2BaseHold\(rows\)/.test(push), '11. the push reads first and keeps the base of each landed write');
  ok(/try\{ cloudPushCardLevels\(\); \}catch\(e\)\{\} \} \/\/ SYNC2/.test(fnSrc('applySessionIdentityInner') || src), '11. once the account settles, the copies made here go up');
  const en = TX('toast.sync2-decks-cut', {list: '{list}'}), codes = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
  const miss = codes.filter(c=>{ const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', c + '.json'), 'utf8')); const t = p[en]; return !t || !t.includes('{list}'); });
  ok(!miss.length, `11. the toast is in the 12 packs with its {list} (${miss})`); }

console.log(`\n${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ threw', e && e.stack); process.exit(1); });
