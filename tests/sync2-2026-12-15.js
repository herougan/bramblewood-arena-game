#!/usr/bin/env node
// 2026-12-15 (package SYNC2, owner 08:49: "You put some cards that i didnt have enough of. Eg ember jackal."): card copies follow the account.
// Devices run the app's real cloudPullState, cloudPushCardLevels, NET1_CARDS, SYNC2 and CARD_COPIES_NF code (separate localStorage each) against
// a fake player_card_unlocks (own rows, upsert by card, the copies check):
//   1. a first sync adopts the account's copies (uid, level, finish, Shiny, inherited levels): the phone's 1 Ember Jackal becomes the account's 3
//   2. a copy spent on another device is removed here (decks are left alone: the PG pill and fight gate)
//   3. a copy made here and not sent yet is kept and sent; the other device adopts it
//   4. a copy spent on A while B still holds it: B's next push reads first, so it never goes back up
//   5. two devices adding at once: both copies end up on the server and on both devices
//   6. a copy spent here while offline is not brought back by the next read
//   7. levels merge three-way: a melt elsewhere lowers the copy here; both raised: the higher
//   8. the 200-copy cap: never more than 200 sent; a full list never removes a copy here
//   9. an older build's list (no v:1 mark): it only adds; a socketed copy is never removed
//  10. the base is per account; a base that can't be written makes the next merge a union; a failed read sends nothing
//  11. the wiring (base read before NET1's seed, written after the merge, the push after the account settles)
//  12. the review round (2026-12-15): an older build's row and another tab's save never remove; no free copy at reload (0 stays 0, the market
//      keeps the last copy); only rows that were read are pushed; the base moves only after a merge; a melt reads first; the base keyed by
//      the row's account; odd uids refused. BW_APP_SRC=<1550432d0's arena_app.js> is the fail-before run for section 12.
//  13. the second review (2026-12-15): a stale tab's save never lets the shared base count another tab's copies as spent (same card, other
//      card); a spend read answered before a write landed is not merged; an account switch during the sign-in read merges nothing.
//      BW_APP_SRC=<74b0b2085's arena_app.js> is the fail-before run for section 13.
// BW_APP_SRC=<file> runs it on another arena_app.js (the fail-before check on the pre-SYNC2 code).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
const {TX, TEXT} = require(path.join(ROOT, 'bramblewood-texts.js'));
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
const FNS = ['cloudPullState', 'cloudPushCardLevels', 'cloudCopiesColumnMissing', 'ownedCopiesOf', 'getActiveDeck', 'saveCardCopies', 'migrateCardCopiesFromUnlocks'];
const LINES = [/^var copiesSavedText = .*$/m, /^function copiesOtherTab\(\).*$/m, /^const COPIES_SEEDED_KEY = .*$/m].map(re=> (src.match(re) || [''])[0]).join('\n'); // SYNC2 review lines (absent before)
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
      if(st.op === 'select' && st.inF && cloud.onRead){ const f = cloud.onRead; cloud.onRead = null; f(); } // something changes on the device during a read
      if(st.op === 'select' && table === 'player_card_unlocks' && cloud.onSelect){ const f = cloud.onSelect; cloud.onSelect = null; f(); } // during any card read
      if(table !== 'player_card_unlocks') return {data: st.single ? null : [], error: null};
      const match = r=> r.profile_id === uid && st.f.every(([k, v])=> r[k] === v) && (!st.inF || st.inF[1].includes(r[st.inF[0]])) && (!st.gt || r[st.gt[0]] > st.gt[1]);
      if(st.op === 'select'){ const want = st.cols === '*' ? null : st.cols.split(',').map(s=> s.trim());
        let hit = cloud.rows.filter(match); const all = hit.length; if(st.order) hit.sort((a, b)=> a[st.order] < b[st.order] ? -1 : 1); if(cloud.cap) hit = hit.slice(0, cloud.cap); // OPT2: the API's page, and its count
        return {data: hit.map(r=>{ const o = {}; (want || Object.keys(r)).forEach(k=>{ o[k] = k in r ? clone(r[k]) : null; }); return o; }), error: null, count: st.count ? all : null}; }
      if(st.op === 'upsert'){
        for(const r of st.payload){ if(r.profile_id !== uid) return {data: null, error: {code: '42501', message: 'new row violates row-level security policy'}};
          if(!copiesOk(r.copies)) return {data: null, error: {code: '23514', message: 'new row violates check constraint "player_card_unlocks_copies_ok"'}}; }
        st.payload.forEach(r=>{ const old = cloud.rows.find(x=> x.profile_id === r.profile_id && x.card_id === r.card_id); if(old) Object.assign(old, clone(r)); else cloud.rows.push(clone(r)); });
        if(cloud.afterUpsert){ const f = cloud.afterUpsert; cloud.afterUpsert = null; f(); }
        return {data: null, error: null}; }
      return {data: null, error: {message: 'bad op'}};
    };
    const api = {select(c, o){ st.op = 'select'; st.cols = c || '*'; st.count = !!(o && o.count); return api; }, upsert(r){ st.op = 'upsert'; st.payload = Array.isArray(r) ? r : [r]; return api; },
      eq(k, v){ st.f.push([k, v]); return api; }, in(k, v){ st.inF = [k, v]; return api; }, gt(k, v){ st.gt = [k, v]; return api; }, order(k){ st.order = k; return api; }, maybeSingle(){ st.single = true; return api; },
      then(res, rej){ return Promise.resolve().then(run).then(res, rej); }};
    return api; }});
  cloud.list = (id, uid)=>{ const r = cloud.rows.find(x=> x.card_id === id && x.profile_id === (uid || 'acct')); return r && Array.isArray(r.copies) ? r.copies : []; };
  cloud.upserts = ()=> cloud.ops.filter(o=> o.op === 'upsert');
  return cloud;
}

// ---------------- a device: the app's own copy, sync and deck-limit code ----------------
function makeDevice(cloud, o){
  o = o || {};
  const ctx = {localStorage: o.storage || fakeStorage(), console, Date, Math, JSON, Number, String, Object, Array, Set, Map, Promise, TX,
    CARD_DEFS_BASELINE: BASE, liveCards: {}, LIMIT_BREAK_LEVEL: 11, HERO_ID: 'hero', standardMatchActive: false,
    myForgeCredit: {}, matchDefsOverlay: {}, toasts: [], deckSaves: 0,
    setTimeout: ()=> 0, showToast: m=> ctx.toasts.push(m), saveCardLevels: ()=>{}, saveForgeCredit: ()=>{}, invalidateCardDefs: ()=>{},
    saveUnlockedCardIds: ()=> ctx.localStorage.setItem('bramblewood_arena_unlocked', JSON.stringify(Array.from(ctx.myUnlockedCardIds))),
    myCardDupsLifetime: {}, CARD_DUPS_LIFETIME_KEY: 'bramblewood_arena_card_dups_lifetime', soonCheckMilestones: ()=>{},
    cardBaseLevel: ()=> 1, cardSourceOf: ()=> ({kind: 'pack'}), statsAtLevel: (d, L)=> ({attack: d.attack + L, health: d.health + L}), hatchlingIds: ()=> new Set(),
    getCardLevel: id=> Math.max(1, ctx.myCardLevels[id] || 0), getCardDefs: ()=> BASE,
    isSignedIn: ()=> true, cloudSyncSettled: ()=> true, saveMyDecks: ()=>{ ctx.deckSaves++; }, renderDeckSection: ()=>{},
    myCurrencies: {}, saveCurrencies(){}, settleRaidPoints(){}, raidShardsClean: x=> x || {}, deckSyncPull: async ()=> true};
  if(o.gems) ctx.socketGemByUid = u=> o.gems[u] || null;
  ctx.localStorage.setItem('bramblewood_card_copy_model_v', '3');
  ctx.sbClient = cloud.client(()=> ctx.cloudUserId);
  vm.createContext(ctx);
  // o.fromStorage: a reload (copies and unlocks as this storage holds them); o.storage: a second tab or the same device again
  const stored = k=> JSON.parse(ctx.localStorage.getItem(k) || 'null');
  const copies0 = o.fromStorage ? (stored('bramblewood_arena_card_copies') || {}) : (o.copies || {}), unlocked0 = o.fromStorage ? (stored('bramblewood_arena_unlocked') || []) : Object.keys(o.copies || {});
  const pre = `var cloudUserId = ${JSON.stringify(o.uid || 'acct')}, cloudCopiesColumn = null, cloudOwnProfileRead = null, myCardCopies = ${JSON.stringify(copies0)}, myCardLevels = {},
    myUnlockedCardIds = new Set(${JSON.stringify(unlocked0)}), myDecks = ${JSON.stringify(o.decks || [])}, activeDeckId = ${JSON.stringify(((o.decks || [])[0] || {}).id || null)},
    myDeckCounts = ${JSON.stringify(((o.decks || [])[0] || {}).counts || {})}, deckDirty = false, matchState = null, currentTab = 'home';`;
  vm.runInContext(pre + '\n' + LINES + '\n' + refine + '\n' + nf + '\n' + net1 + '\n' + sync2 + '\n' + between('// CLOUD_READS:BEGIN', '// CLOUD_READS:END') + '\n' + FNS.map(fnSrc).join('\n'), ctx);
  ctx.ensureCopyModel(); ctx.copyModelSyncAll(); ctx.migrateCardCopiesFromUnlocks(); // as the page does at load
  const d = {ctx, cloud,
    pull: ()=> ctx.cloudPullState(), push: ()=> ctx.cloudPushCardLevels(),
    copies: id=> ctx.myCardCopies[id] || [], uids: id=> (ctx.myCardCopies[id] || []).map(c=> c.uid).sort().join(','),
    copy: (id, u)=> (ctx.myCardCopies[id] || []).find(c=> c.uid === u) || null, lv: (id, u)=>{ const c = (ctx.myCardCopies[id] || []).find(x=> x.uid === u); return c ? ctx.copyLevel(id, c) : -1; }, levels: id=> (ctx.myCardCopies[id] || []).map(c=> ctx.copyLevel(id, c)).sort((a, b)=> b - a).join(','),
    add: (id, c)=>{ (ctx.myCardCopies[id] = ctx.myCardCopies[id] || []).push(Object.assign({foil: false, level: 1}, c)); ctx.myUnlockedCardIds.add(id); ctx.copyModelSync(id); ctx.saveCardCopies(); ctx.saveUnlockedCardIds(); },
    spend: (id, u)=>{ ctx.myCardCopies[id] = ctx.myCardCopies[id].filter(c=> c.uid !== u); ctx.syncBestLevel(id); ctx.saveCardCopies(); },
    base: ()=> typeof ctx.sync2BaseRead === 'function' ? ctx.sync2BaseRead() : undefined};
  return d;
}
const cp = (uid, level, extra)=> Object.assign({uid, level, foil: false}, extra || {});

(async ()=>{
// ======================= 1. a first sync adopts the account's copies =======================
const cloud = makeCloud();
const A = makeDevice(cloud, {copies: {x: [cp('a1', 5, {foil: true, finish: 'hex'}), cp('a2', 1, {shiny: true}), cp('a3', 3, {free: 2})]}});
await A.pull(); await A.push();
ok(cloud.list('x').length === 3 && cloud.list('x')[0].u === 'a1' && cloud.list('x')[0].v === 1 && !cloud.list('x')[1].v && cloud.list('x')[0].f === 'hex' && cloud.list('x').find(e=> e.u === 'a2').s === 1 && cloud.list('x').find(e=> e.u === 'a3').i === 2,
  `1. A's row carries each copy's uid, level, finish (f), Shiny (s), inherited levels (i), and the SYNC2 mark v:1 on its first entry (${JSON.stringify(cloud.list('x'))})`);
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

// ======================= 2. a copy spent on another device is removed; decks are left alone =======================
B.ctx.myDecks[0].counts.x = 3; B.ctx.myDeckCounts = {x: 3};
A.spend('x', 'a2'); await A.push();
ok(cloud.list('x').map(e=> e.u).sort().join(',') === 'a1,a3', '2. A spent a2 (fused): the account lists a1, a3');
B.ctx.toasts.length = 0; const saves0 = B.ctx.deckSaves;
await B.pull();
ok(B.uids('x') === 'a1,a3', `2. the phone drops a2 at its next read (${B.uids('x')})`);
ok(B.ctx.myDecks[0].counts.x === 3 && B.ctx.myDeckCounts.x === 3 && B.ctx.deckSaves === saves0 && !B.ctx.toasts.length, '2. the deck is left alone, no toast (review 2: the PG pill and the fight gate handle a deck over its copies)');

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

// ======================= 9. an older build's list; a socketed copy =======================
{ const cl9 = makeCloud(); const D = makeDevice(cl9, {copies: {x: [cp('d1', 4, {foil: true}), cp('d2', 1), cp('d3', 1)]}}); await D.pull(); await D.push();
  cl9.rows.find(r=> r.card_id === 'x').copies = [{u: 'old1', l: 2}]; // an older build's push: its own uids, no v:1
  await D.pull();
  ok(D.uids('x') === 'd1,d2,d3,old1' && D.copy('x', 'd1')?.foil && D.lv('x', 'd1') === 4, `9. an older build's list only adds: d1-d3 kept (foil Lv 4 too), old1 added (${D.uids('x')})`);
  const G = makeDevice(cl9, {copies: {y: [cp('s1', 2), cp('s2', 1)]}, gems: {s1: 'ruby'}}); await G.pull(); await G.push();
  cl9.rows.find(r=> r.card_id === 'y').copies = [{u: 's2', l: 1, v: 1}]; await G.pull();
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

// ======================= 11. wiring =======================
{ const pull = fnSrc('cloudPullState'), push = fnSrc('cloudPushCardLevels');
  ok(pull.indexOf('sync2BaseRead(uid)') > 0 && pull.indexOf('sync2BaseRead(uid)') < pull.indexOf('net1CardSeed(unlocks)'), '11. the pull reads the base before anything moves');
  ok(/cloudApplyCopyLevels\(unlocks, base\); merged = !stale;/.test(pull) && pull.indexOf('cloudApplyCopyLevels(unlocks') < pull.indexOf('copyModelSyncAll()') && pull.indexOf('sync2BaseHold(unlocks, true, uid)') > pull.indexOf('merged = !stale'),
    '11. the copies merge before the levels; the base is written after the merge (review 5)');
  ok(!/sync2BaseHold/.test(fnSrc('net1CardSeed')), '11. NET1\'s seed no longer writes the base (review 5)');
  ok(/read\.has\(r\.card_id\)/.test(push) && /sync2BaseHold\(rows\)/.test(push), '11. the push reads first, sends only what it read, keeps the base of each landed write');
  ok(/try\{ cloudPushCurrencies\(\); cloudPushCardLevels\(\); \}catch\(e\)\{\} \/\/ SYNC2/.test(src), '11. once the account settles, the copies made here go up');
  ok(!/sync2TrimDecks|toast\.sync2-decks-cut/.test(src) && !('toast.sync2-decks-cut' in TEXT), '11. no deck trim, no trim toast (review 2)'); }

// ======================= 12. the review round =======================
{ // R1a. an older build's whole-row write [cphone1, cphone2] against a base {cphone1, d2}: d2 stays
  const c1 = makeCloud(), D = makeDevice(c1, {copies: {x: [cp('cphone1', 1), cp('d2', 1)]}}); await D.pull(); await D.push();
  c1.rows.find(r=> r.card_id === 'x').copies = [{u: 'cphone1', l: 1}, {u: 'cphone2', l: 1}];
  await D.pull();
  ok(!!D.copy('x', 'd2') && !!D.copy('x', 'cphone2'), `12. R1 an older build's row [cphone1, cphone2] over a base {cphone1, d2}: d2 stays, cphone2 added (${D.uids('x')})`); }
{ // R1b. two tabs of one device: a removal is skipped while another tab saved the copies last
  const c2 = makeCloud(), T1 = makeDevice(c2, {copies: {x: [cp('ta', 1), cp('tb', 1)]}}); T1.ctx.saveCardCopies(); T1.ctx.saveUnlockedCardIds(); await T1.pull(); await T1.push();
  const T2 = makeDevice(c2, {storage: T1.ctx.localStorage, fromStorage: true});
  const E = makeDevice(c2, {}); await E.pull(); E.spend('x', 'tb'); await E.push();
  ok(c2.list('x').map(e=> e.u).join() === 'ta' && c2.list('x')[0].v === 1, '12. R1 another device spent tb (a SYNC2 row: [ta])');
  T1.add('x', {uid: 'tc'}); // tab 1 saves the copies: tab 2's are now behind
  await T2.pull();
  ok(!!T2.copy('x', 'tb'), `12. R1 tab 2 (another tab saved last) does not remove tb (${T2.uids('x')})`);
  await T1.pull();
  ok(!T1.copy('x', 'tb') && !!T1.copy('x', 'tc'), `12. R1 tab 1 (it saved last) removes tb and keeps its new tc (${T1.uids('x')})`); }
{ // R3. the last copy spent on both devices, both reload: 0 copies, not 2
  const c3 = makeCloud(), A3 = makeDevice(c3, {copies: {y: [cp('z1', 1)]}}); A3.ctx.saveCardCopies(); A3.ctx.saveUnlockedCardIds(); await A3.pull(); await A3.push();
  const B3 = makeDevice(c3, {}); await B3.pull(); B3.ctx.saveUnlockedCardIds();
  ok(B3.uids('y') === 'z1', '12. R3 both devices hold the one copy z1');
  A3.spend('y', 'z1'); B3.spend('y', 'z1'); await A3.push(); await B3.push();
  ok(c3.list('y').length === 0 && Array.isArray((c3.rows.find(r=> r.card_id === 'y') || {}).copies), `12. R3 0 copies go up as [] (not null) (${JSON.stringify((c3.rows.find(r=> r.card_id === 'y') || {}).copies)})`);
  const A3r = makeDevice(c3, {storage: A3.ctx.localStorage, fromStorage: true}), B3r = makeDevice(c3, {storage: B3.ctx.localStorage, fromStorage: true});
  for(const d of [A3r, B3r, A3r, B3r]){ await d.pull(); await d.push(); }
  ok(A3r.copies('y').length === 0 && B3r.copies('y').length === 0 && c3.list('y').length === 0, `12. R3 after both reload: 0 copies, not 2 (${A3r.copies('y').length} / ${B3r.copies('y').length} / cloud ${c3.list('y').length})`);
  ok(/\.length>1 && Registry\.card\(id\)/.test(fnSrc('ownedForSale')) && /copies\.length < 2\) return;/.test(src), '12. R3 the market never lists a card\'s last copy'); }
{ // R4. a card changed during the read is not pushed unread
  const c4 = makeCloud(), A4 = makeDevice(c4, {copies: {x: [cp('q1', 1)], y: [cp('r1', 1)]}}); await A4.pull(); await A4.push();
  A4.copy('x', 'q1').level = 2; A4.ctx.syncBestLevel('x');
  c4.onRead = ()=>{ A4.copy('y', 'r1').level = 3; A4.ctx.syncBestLevel('y'); }; // y moves while x's row is being read
  const u0 = c4.upserts().length; await A4.push();
  const sent = c4.upserts().slice(u0).flatMap(u=> u.rows.map(r=> r.card_id));
  ok(sent.join() === 'x', `12. R4 only the row that was read goes up (${sent})`);
  await A4.push(); ok((c4.list('y')[0] || {}).l === 3, '12. R4 y goes with the next push, after its own read'); }
{ // R5. the base moves only after a merge: a read while the copy model is off leaves it, so the next read still adopts
  const c5 = makeCloud(), A5 = makeDevice(c5, {copies: {x: [cp('m1', 2), cp('m2', 1)]}}); await A5.pull(); await A5.push();
  const F = makeDevice(c5, {}), on = F.ctx.copyModelOn; F.ctx.copyModelOn = ()=> false; await F.pull(); F.ctx.copyModelOn = on;
  ok(F.base() === null, `12. R5 no merge, no base (${JSON.stringify(F.base())})`);
  await F.pull(); ok(F.uids('x') === 'm1,m2', `12. R5 the next read adopts the account's copies (${F.uids('x')})`); }
{ // R6. a melt on a stale device reads first: a copy melted on another device refunds no levels twice
  const c6 = makeCloud(), A6 = makeDevice(c6, {copies: {x: [cp('k1', 6)]}}); await A6.pull(); await A6.push();
  const B6 = makeDevice(c6, {}); await B6.pull();
  A6.copy('x', 'k1').level = 1; A6.ctx.syncBestLevel('x'); await A6.push(); // melted on A
  const paid0 = B6.ctx.copyPaidLevels('x', B6.copy('x', 'k1'));
  if(typeof B6.ctx.sync2ReadBeforeSpend === 'function') await B6.ctx.sync2ReadBeforeSpend(['x']);
  ok(paid0 === 5 && B6.ctx.copyPaidLevels('x', B6.copy('x', 'k1')) === 0, `12. R6 before B's melt the read lowers k1: 5 paid levels -> 0 (no second refund) (${B6.ctx.copyPaidLevels('x', B6.copy('x', 'k1'))})`);
  const melt = (src.match(/meltBtn\.addEventListener\('click', async[\s\S]{0,900}?meltCard\(/) || [''])[0], bulk = (src.match(/data-fbok\]'\)\.onclick = async[\s\S]{0,300}?(fuseAllDuplicates|disenchantAllExtras)\(/) || [''])[0];
  ok(/await sync2ReadBeforeSpend\(\[id\]\)/.test(melt) && /await sync2ReadBeforeSpend\(per\.map/.test(bulk) && /await sync2ReadBeforeSpend\(\[id\]\);[^\n]*\n  const p2 = fusePreview/.test(fnSrc('forgeFuse')),
    '12. R6 melt, Fuse / Disenchant extras and the Forge\'s Fuse read first'); }
{ // R7. the base is keyed by the row's account: an account switch while a write lands
  const c7 = makeCloud(), A7 = makeDevice(c7, {copies: {x: [cp('w1', 1)]}}); await A7.pull();
  c7.afterUpsert = ()=>{ A7.ctx.cloudUserId = 'acct2'; }; await A7.push();
  const b1 = A7.ctx.localStorage.getItem('bramblewood_sync2_copy_base_v1:acct'), b2 = A7.ctx.localStorage.getItem('bramblewood_sync2_copy_base_v1:acct2');
  ok(b1 && /w1/.test(b1) && !b2, `12. R7 the landed rows go to acct's base, none to acct2's (${b1} / ${b2})`); }
{ // R8. odd uids are not adopted
  const c8 = makeCloud(), H = makeDevice(c8, {}); c8.rows.push({profile_id: 'acct', card_id: 'x', level: 3, copies: [{u: 'ok1', l: 3, v: 1}, {u: 'bad uid!', l: 2}, {u: 'z'.repeat(41), l: 1}, {u: '<b>', l: 1}]});
  await H.pull(); ok(H.uids('x') === 'ok1', `12. R8 only a well-formed uid is adopted (${H.uids('x')})`); }

// ======================= 13. the second review =======================
{ // S1. two tabs, one card: tab 2 earns tX and pushes; stale tab 1 earns tY (its save) and pushes: tX stays on the account
  const c = makeCloud(), T1 = makeDevice(c, {copies: {x: [cp('ta', 1)]}}); T1.ctx.saveCardCopies(); T1.ctx.saveUnlockedCardIds(); await T1.pull(); await T1.push();
  const T2 = makeDevice(c, {storage: T1.ctx.localStorage, fromStorage: true}); await T2.pull();
  T2.add('x', {uid: 'tX'}); await T2.push();
  T1.add('x', {uid: 'tY'}); await T1.push();
  ok(['ta', 'tX', 'tY'].every(u=> c.list('x').some(e=> e.u === u)), `13. S1 the stale tab's push keeps tab 2's tX on the account (${c.list('x').map(e=> e.u)})`);
  const R = makeDevice(c, {storage: T1.ctx.localStorage, fromStorage: true}); await R.pull(); await R.push();
  ok(R.uids('x') === 'tX,tY,ta' && c.list('x').length === 3, `13. S1 after a reload the device and the account hold ta, tX, tY (${R.uids('x')} / ${c.list('x').map(e=> e.u)})`); }
{ // S2. two tabs, two cards: tab 2 earns tX (card x), stale tab 1 earns tY (card y); after a reload the next x change keeps tX
  const c = makeCloud(), T1 = makeDevice(c, {copies: {x: [cp('ta', 1)], y: [cp('ya', 1)]}}); T1.ctx.saveCardCopies(); T1.ctx.saveUnlockedCardIds(); await T1.pull(); await T1.push();
  const T2 = makeDevice(c, {storage: T1.ctx.localStorage, fromStorage: true}); await T2.pull();
  T2.add('x', {uid: 'tX'}); await T2.push();
  T1.add('y', {uid: 'tY'}); await T1.push();
  const R = makeDevice(c, {storage: T1.ctx.localStorage, fromStorage: true}); await R.pull();
  ok(!!R.copy('x', 'tX'), `13. S2 after the reload the device adopts tX again (${R.uids('x')})`);
  R.add('x', {uid: 'tZ'}); await R.push();
  ok(['ta', 'tX', 'tZ'].every(u=> c.list('x').some(e=> e.u === u)), `13. S2 the next x push keeps tX on the account (${c.list('x').map(e=> e.u)})`); }
{ // S3. a spend read answered before a write landed (the write's base moves while the read is out): its merge is skipped
  const c = makeCloud(), A = makeDevice(c, {copies: {x: [cp('k1', 1)]}}); await A.pull(); await A.push();
  A.add('x', {uid: 'kY'});
  c.onRead = ()=>{ A.ctx.sync2BaseHold([{profile_id: 'acct', card_id: 'x', level: 1, copies: A.ctx.cloudCopiesOf('x')}], false, 'acct'); };
  await A.ctx.sync2ReadBeforeSpend(['x']);
  ok(A.uids('x') === 'k1,kY', `13. S3 the copy the landed write sent stays (${A.uids('x')})`); }
{ // the account switches during the sign-in read: nothing merges, no base for either account moves
  const c = makeCloud(), A = makeDevice(c, {copies: {x: [cp('j1', 1)]}}); await A.pull(); await A.push();
  const B = makeDevice(c, {}), b0 = B.ctx.localStorage.getItem('bramblewood_sync2_copy_base_v1:acct2');
  c.onSelect = ()=>{ B.ctx.cloudUserId = 'acct2'; };
  const r = await B.pull();
  ok(r === false && !B.copies('x').length && B.ctx.localStorage.getItem('bramblewood_sync2_copy_base_v1:acct2') === b0 && B.ctx.localStorage.getItem('bramblewood_sync2_copy_base_v1:acct') === null,
    `13. an account switch during the read: false, nothing merged, no base written (${r} ${B.uids('x')})`); }

console.log(`\n${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ threw', e && e.stack); process.exit(1); });
