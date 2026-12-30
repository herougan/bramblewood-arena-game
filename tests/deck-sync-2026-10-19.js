#!/usr/bin/env node
// 2026-10-19 (package SY, owner 10:55: "im using the same account in mobile AND web. They don't see each other's decks!").
// Two devices (separate localStorage, the app's real deck and sync code) against a fake cloud that behaves like player_decks:
//   0. the root cause: 'deck-xxxxxxx' ids are refused by a uuid column; new and old decks get uuids (old ones moved once, with the
//      active / main deck keys)
//   1. a deck made on A shows on B after a pull (and B's own decks reach A): pushes are debounced, pulls run on load / wake
//   2. edits merge by each deck's updatedAt: the newer wins both ways; an older offline edit never overwrites a newer one
//   3. deletes: a delete on A reaches B with a toast (kept in the removed list), a deck edited on B after it last synced is kept and
//      sent back, never dropped silently; with the proposed deleted_at column a delete is a mark
//   4. the proposed columns: missing → the client falls back once; present → looks travel
//   5. per-copy uids: decks hold counts, never copy uids; a first sync pairs the cloud's copies with this device's (SYNC2 2026-12-15: plain copies take the
//      account's uids, see tests/sync2-2026-12-15.js)
//   6. the seen map is per account; a guest pushes nothing; the indicator's states; texts + 12 packs; the proposed SQL
//   7. (package SY2, owner 15:48: "the leader: It's not synced across decks across devices") the leader and castle travel with their
//      deck: set on A, B has them after a pull, and opening the deck on B keeps them (the old switchActiveDeck wrote B's previous
//      deck's leader into it and pushed that back); edits merge by timestamp; the device's leader is attached once; looks ride in
//      the counts JSON when the server has no looks column
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
const {TEXT, TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const fakeStorage = ()=>{ const m = new Map(); return {getItem: k=> m.has(k) ? m.get(k) : null, setItem: (k, v)=> m.set(k, String(v)), removeItem: k=> m.delete(k), _m: m}; };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clone = v=> v == null ? v : JSON.parse(JSON.stringify(v));

// ---------------- the fake cloud (player_decks: uuid id, RLS own rows, PostgREST errors for a missing column) ----------------
function makeCloud(extraCols){
  const cloud = {rows: [], offline: false, ops: [], cols: new Set(extraCols || [])};
  const BASE = new Set(['id', 'profile_id', 'name', 'character_id', 'leader_id', 'counts', 'created_at', 'updated_at']);
  const has = c=> BASE.has(c) || cloud.cols.has(c);
  const colErr = k=> ({code: 'PGRST204', message: `Could not find the '${k}' column of 'player_decks' in the schema cache`});
  // the proposed stale-write trigger, when 'guard' is one of the extra columns
  const guardOk = (old, nw)=> !cloud.cols.has('guard') || !(Date.parse(nw.updated_at) < Date.parse(old.updated_at));
  cloud.client = uidOf=> ({from(table){
    const st = {op: null, cols: '*', f: [], payload: null};
    const run = ()=>{
      if(cloud.offline) return {data: null, error: {message: 'TypeError: Failed to fetch'}};
      const uid = uidOf(); cloud.ops.push(st.op);
      const match = r=> r.profile_id === uid && st.f.every(([k, v])=> r[k] === v);
      if(st.op === 'select'){ const want = st.cols === '*' ? null : st.cols.split(',').map(s=> s.trim());
        return {data: cloud.rows.filter(match).map(r=>{ const o = {}; Object.keys(r).forEach(k=>{ if(has(k) && (!want || want.includes(k))) o[k] = clone(r[k]); }); return o; }), error: null}; }
      if(st.op === 'upsert'){
        for(const r of st.payload){ for(const k of Object.keys(r)) if(!has(k)) return {data: null, error: colErr(k)};
          if(!UUID.test(String(r.id))) return {data: null, error: {code: '22P02', message: `invalid input syntax for type uuid: "${r.id}"`}};
          if(r.profile_id !== uid) return {data: null, error: {code: '42501', message: 'new row violates row-level security policy'}}; }
        st.payload.forEach(r=>{ const old = cloud.rows.find(x=> x.id === r.id);
          if(old){ if(guardOk(old, r)) Object.assign(old, clone(r)); } else cloud.rows.push(Object.assign({created_at: new Date().toISOString(), counts: {}}, clone(r))); });
        return {data: null, error: null}; }
      if(st.op === 'update'){ for(const k of Object.keys(st.payload)) if(!has(k)) return {data: null, error: colErr(k)};
        cloud.rows.filter(match).forEach(r=>{ if(guardOk(r, st.payload)) Object.assign(r, clone(st.payload)); }); return {data: null, error: null}; }
      if(st.op === 'delete'){ cloud.rows = cloud.rows.filter(r=> !match(r)); return {data: null, error: null}; }
      return {data: null, error: {message: 'bad op'}};
    };
    const api = {select(c){ st.op = st.op || 'select'; if(st.op === 'select') st.cols = c || '*'; return api; }, upsert(r){ st.op = 'upsert'; st.payload = Array.isArray(r) ? r : [r]; return api; },
      update(o){ st.op = 'update'; st.payload = o; return api; }, delete(){ st.op = 'delete'; return api; }, eq(k, v){ st.f.push([k, v]); return api; },
      then(res, rej){ return Promise.resolve().then(run).then(res, rej); }};
    return api; }});
  return cloud;
}

// ---------------- a device: the app's own deck list, deck functions and sync code ----------------
const syncBlock = between('// DECK_SYNC_SY:BEGIN', '// DECK_SYNC_SY:END');
ok(syncBlock.length > 3000, '0. the DECK_SYNC_SY block is there');
const boot = between('let myDecks = loadMyDecks();', 'if(!mainDeckId || !myDecks.find(d=> d.id===mainDeckId)) mainDeckId = activeDeckId;');
ok(/deckSyncPrepareLocal\(myDecks\)/.test(boot), '0. the load path moves old deck ids (deckSyncPrepareLocal)');
const leaderBlock = between('// DECK_LEADER_SY2:BEGIN', '// DECK_LEADER_SY2:END');
ok(leaderBlock.length > 1000, '0. the DECK_LEADER_SY2 block is there');
// TESTFIX1216B (2026-12-16): at page load (deckGlobalsFromActive, before matchDefsOverlay / testKitDefsOverlay / myHero are declared) getCardDefs
// throws; BUGSWEEP1's equipment-leader reset then dropped the deck's leader on every load (the built page kept the device leader). A throwing
// getCardDefs, as at load, keeps the saved leader.
{ const lead = new Function('getCardDefs', 'DECK_DEFAULT_LEADER_ID', fnSrc('deckLeaderIdOf') + '\nreturn deckLeaderIdOf;')(()=>{ throw new ReferenceError("Cannot access 'matchDefsOverlay' before initialization"); }, 'wandering-traveller');
  ok(lead({leaderId: 'thistle-baron'}) === 'thistle-baron' && lead({}) === 'wandering-traveller', '7. the deck\'s leader loads while the card defs cannot be read yet (page load)'); }
// 2026-10-19 (package SY2): the real deck switch and the three legacy saves (the SY harness stubbed switchActiveDeck, which hid the bug)
const appFns = ['genDeckId', 'loadMyDecks', 'saveMyDecks', 'loadActiveDeckId', 'saveActiveDeckId', 'setMainDeck', 'createNewDeck', 'renameDeck', 'deleteDeck',
  'cloudPushDecks', 'deckSyncFlush', 'deckSyncRetrySoon', 'deckSyncPull', 'deckSyncOnWake', 'setDeckSyncState',
  'deckTotal', 'saveMyDeck', 'saveMyCharacter', 'saveMyLeader', 'syncActiveDeckFromGlobals', 'switchActiveDeck'];
appFns.forEach(f=> ok(fnSrc(f), `arena_app.js has ${f}`));
let clock = Date.parse('2026-10-19T11:00:00Z');
function makeDevice(cloud, o){
  o = o || {};
  const ls = o.storage || fakeStorage();
  const timers = new Map(); let tid = 0;
  const ctx = {localStorage: ls, Math, JSON, Number, String, Object, Array, Set, Map, Promise, console, TX,
    Date: class extends Date { constructor(...a){ if(a.length) super(...a); else super(clock); } static now(){ return clock; } static parse(s){ return Date.parse(s); } },
    setTimeout: (f, ms)=>{ timers.set(++tid, {f, ms}); return tid; }, clearTimeout: id=> timers.delete(id),
    genUUID: ()=> crypto.randomUUID(), uid: o.uid === undefined ? 'u-1111' : o.uid, signedIn: o.signedIn !== false,
    toasts: [], switched: 0, matchState: null, currentTab: 'home', renderDeckSection: ()=>{},
    myCharacterId: o.character || 'castle', myLeaderId: o.leader === undefined ? null : o.leader, myDeckCounts: o.counts || {'bee-knight': 4}};
  ctx.showToast = m=> ctx.toasts.push(m);
  ctx.sbClient = cloud.client(()=> ctx.uid);
  vm.createContext(ctx);
  vm.runInContext(`
    var cloudUserId = this.uid; function isSignedIn(){ return !!this_ctx().signedIn && !!cloudUserId; } function this_ctx(){ return globalThis; }
    function cloudSyncSettled(){ return !!cloudUserId; } // 2026-10-31 (package UI12, GG2): the app pushes only once the account's cloud save is read; these devices have
    var sbClient = this.sbClient, deckDirty = false, deckDraftOn = false, deckEditingId = null;
    var DECK_LOOKS_KEY = 'bramblewood_arena_deck_looks', myDeckLooks = null;
    function legacyDeckLooks(){ return {}; } function deckLooksAll(){ return myDeckLooks || (myDeckLooks = {}); } function saveDeckLooks(){}
    function deckDraftActive(){ return deckDraftOn; } function markDeckDirty(){ deckDirty = true; }
    ${syncBlock}
    ${leaderBlock}
    ${appFns.map(fnSrc).join('\n')}
    var CLOUD_ASK = {decks: u=> sbClient.from('player_decks').select('*').eq('profile_id', u)}; function cloudAnswer(k, u){ return CLOUD_ASK[k](u); } // OPT2 (2026-12-31): the sign-in's reads (tests/opt2c-2026-12-31.js)
    ${boot}
    if(!mainDeckId || !myDecks.find(d=> d.id===mainDeckId)) mainDeckId = activeDeckId;
    this.D = {get decks(){ return myDecks; }, set decks(v){ myDecks = v; }, get active(){ return activeDeckId; }, get main(){ return mainDeckId; },
      get state(){ return deckSyncState; }, get cols(){ return cloudDeckCols; }, setUid(u){ cloudUserId = u; globalThis.uid = u; },
      get leader(){ return myLeaderId; }, get character(){ return myCharacterId; }, get activeDeck(){ return getActiveDeck(); },
      pickLeader(id){ myLeaderId = id || null; saveMyLeader(); }, pickCastle(id){ myCharacterId = id; saveMyCharacter(); }, switchTo: switchActiveDeck,
      setDraft(on){ deckDraftOn = !!on; }, commitDraft(){ deckDraftOn = false; try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckDraftOn = true; } deckDirty = false; },
      get dirty(){ return deckDirty; }, deckTotal, deckToRow, deckFromRow,
      createNewDeck, renameDeck, deleteDeck, saveMyDecks, deckSyncPull, deckSyncFlush, deckSyncMerge, deckSyncPrepareLocal, deckContentHash,
      seen(){ return deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY)); }, removed(){ try{ return JSON.parse(localStorage.getItem(DECK_SYNC_REMOVED_KEY) || '[]'); }catch(e){ return []; } }};`, ctx);
  ctx.timers = timers;
  // run the debounce timers (not the 30 s retry), then let the promises settle
  ctx.tick = async ()=>{ for(let round = 0; round < 5; round++){ const due = Array.from(timers.entries()).filter(([, t])=> t.ms < 30000); if(!due.length) break;
    due.forEach(([id])=> timers.delete(id)); due.forEach(([, t])=> t.f()); await settle(); } await settle(); };
  return ctx;
}
const settle = async ()=>{ for(let i = 0; i < 30; i++) await new Promise(r=> setImmediate(r)); };
const ids = ctx=> ctx.D.decks.map(d=> d.id).sort().join(',');
const byName = (ctx, name)=> ctx.D.decks.find(d=> d.name === name);
const later = (ms)=>{ clock += ms || 1000; };

(async ()=>{
// ======================= 0. the root cause and the id move =======================
ok(!/'deck-' \+ Math\.random/.test(src), '0. genDeckId no longer makes deck-xxxxxxx ids');
{ const cloud = makeCloud();
  const r = await cloud.client(()=> 'u-1111').from('player_decks').upsert([{id: 'deck-k3j9x2a', profile_id: 'u-1111', name: 'Old', counts: {}}]);
  ok(r.error && r.error.code === '22P02', '0. (the bug) a deck-xxxxxxx id is refused by the uuid column, which the old push ignored');
  const ls = fakeStorage();
  ls.setItem('bramblewood_arena_decks', JSON.stringify([{id: 'deck-aaa1111', name: 'Deck 1', characterId: 'castle', leaderId: null, counts: {'bee-knight': 4}},
    {id: 'deck-bbb2222', name: 'Deck 2', characterId: 'castle', leaderId: null, counts: {'ent': 1}}]));
  ls.setItem('bramblewood_arena_active_deck', 'deck-bbb2222'); ls.setItem('bramblewood_arena_main_deck', 'deck-aaa1111');
  const A = makeDevice(cloud, {storage: ls});
  ok(A.D.decks.length === 2 && A.D.decks.every(d=> UUID.test(d.id) && Number.isFinite(d.updatedAt)), '0. old ids become uuids at load, each deck gets an updatedAt');
  ok(A.D.active === byName(A, 'Deck 2').id && ls.getItem('bramblewood_arena_active_deck') === A.D.active, '0. the active deck key follows its deck');
  ok(A.D.main === byName(A, 'Deck 1').id && ls.getItem('bramblewood_arena_main_deck') === A.D.main, '0. the main deck key follows its deck');
  ok(JSON.parse(ls.getItem('bramblewood_arena_decks')).every(d=> UUID.test(d.id)), '0. the moved ids are saved');
  const d = A.D.createNewDeck(); ok(UUID.test(d.id), '0. a new deck gets a uuid');
  await A.D.deckSyncFlush(); await settle();
  ok(cloud.rows.length === 3 && cloud.rows.every(r=> r.profile_id === 'u-1111'), '0. and now they reach the cloud (3 rows)');
  const again = makeDevice(cloud, {storage: ls});
  ok(ids(again) === ids(A), '0. a reload keeps the same ids (the move runs once)'); }

// ======================= 1. a deck made on A shows on B =======================
const cloud = makeCloud();
const A = makeDevice(cloud), B = makeDevice(cloud); // each starts with its own first-run deck
ok(A.D.decks.length === 1 && B.D.decks.length === 1 && A.D.decks[0].id !== B.D.decks[0].id, '1. two devices, each with its own deck');
await A.D.deckSyncPull('load'); await settle(); await B.D.deckSyncPull('load'); await settle();
ok(cloud.rows.length === 2, '1. on load each device sends its own deck (cloud: 2 rows)');
ok(B.D.decks.length === 2, "1. B already sees A's first deck after its load pull");
later(); const made = A.D.createNewDeck(); A.D.renameDeck(made.id, 'Mobile Bees'); A.D.decks.find(d=> d.id === made.id).counts = {'bee-drone': 3}; A.D.saveMyDecks();
ok(A.timers.size > 0 && !cloud.rows.some(r=> r.id === made.id), '1. the push waits (debounced) and edits in a burst go as one');
ok(A.D.state === 'syncing', '1. the indicator says Syncing… while it waits');
const upserts0 = cloud.ops.filter(x=> x === 'upsert').length;
await A.tick();
ok(cloud.rows.some(r=> r.id === made.id && r.name === 'Mobile Bees' && r.counts['bee-drone'] === 3), '1. then it reaches the cloud with its name and cards');
ok(cloud.ops.filter(x=> x === 'upsert').length - upserts0 === 1, '1. one upsert for the burst');
ok(A.D.state === 'synced', '1. the indicator says Synced ✓');
ok(!B.D.decks.some(d=> d.id === made.id), '1. B does not have it before a pull');
later(20000); await B.D.deckSyncPull('wake'); await settle();
const onB = B.D.decks.find(d=> d.id === made.id);
ok(onB && onB.name === 'Mobile Bees' && onB.counts['bee-drone'] === 3, '1. after a pull, B has the deck made on A (same id, name, cards)');
later(); await A.D.deckSyncPull('wake'); await settle();
ok(ids(A) === ids(B) && A.D.decks.length === 3, '1. both devices list the same 3 decks');
ok(/document\.addEventListener\('visibilitychange'[^\n]*deckSyncOnWake/.test(src) && /window\.addEventListener\('focus', deckSyncOnWake\)/.test(src) && /window\.addEventListener\('online'/.test(src),
  '1. pulls run when the tab comes back (visibility / focus) and when the browser is back online');
ok(/try\{ await deckSyncPull\('load'\); \}catch\(e\)\{\}/.test(fnSrc('cloudPullState')), '1. and on load / sign-in (cloudPullState)');

// ======================= 2. edits merge by timestamp =======================
{ const id = made.id;
  later(); A.D.renameDeck(id, 'Bees v2'); await A.tick();                                  // A edits at t1
  later(); const b = B.D.decks.find(d=> d.id === id); b.counts = {'bee-drone': 2, 'ent': 1}; B.D.saveMyDecks(); await B.tick(); // B edits at t2 > t1 (stale copy)
  ok(cloud.rows.find(r=> r.id === id).counts.ent === 1, "2. B's newer edit is in the cloud");
  later(); await A.D.deckSyncPull('wake'); await settle();
  const a = A.D.decks.find(d=> d.id === id);
  ok(a.counts.ent === 1 && a.updatedAt === B.D.decks.find(d=> d.id === id).updatedAt, "2. A takes B's newer version on its next pull");
  // an older edit made offline must not overwrite a newer one
  cloud.offline = true; later(); const b2 = B.D.decks.find(d=> d.id === id); b2.name = 'Offline edit'; B.D.saveMyDecks(); await B.tick();
  ok(B.D.state === 'offline', '2. offline: the indicator says Offline');
  cloud.offline = false; later(); A.D.renameDeck(id, 'Newest on A'); await A.tick();
  ok(cloud.rows.find(r=> r.id === id).name === 'Newest on A', "2. A's later edit is in the cloud");
  later(); await B.D.deckSyncFlush(); await settle(); await settle();
  ok(cloud.rows.find(r=> r.id === id).name === 'Newest on A', "2. B's older offline edit does not overwrite it (the push checks the cloud's updated_at first)");
  ok(B.D.decks.find(d=> d.id === id).name === 'Newest on A', '2. B pulls the newer version instead');
  ok(B.D.state === 'synced', '2. and is Synced ✓ again'); }

// ======================= 3. deletes =======================
{ const keep = A.D.createNewDeck(); A.D.renameDeck(keep.id, 'Keep me'); later(); await A.tick();
  const gone = A.D.createNewDeck(); A.D.renameDeck(gone.id, 'Throwaway'); later(); await A.tick();
  later(); await B.D.deckSyncPull('wake'); await settle();
  ok(B.D.decks.some(d=> d.id === gone.id) && B.D.decks.some(d=> d.id === keep.id), '3. B has both new decks');
  later(); ok(A.D.deleteDeck(gone.id) === true, '3. A deletes one'); await A.tick();
  ok(!cloud.rows.some(r=> r.id === gone.id), '3. it is gone from the cloud (no deleted_at column: the row is deleted)');
  later(); B.toasts.length = 0; await B.D.deckSyncPull('wake'); await settle();
  ok(!B.D.decks.some(d=> d.id === gone.id), "3. B drops it on its next pull (it hadn't been edited on B since it synced)");
  ok(B.toasts.some(t=> /Throwaway/.test(t) && /another device/.test(t)), '3. with a toast saying so (never silently)');
  ok(B.D.removed().some(d=> d.id === gone.id && d.name === 'Throwaway'), '3. and kept in the removed list on B');
  // B edited it after it last synced: kept and sent back
  later(); ok(A.D.deleteDeck(keep.id) === true, '3. A deletes another'); await A.tick();
  later(); const k = B.D.decks.find(d=> d.id === keep.id); k.counts = {'yeti': 1}; cloud.offline = true; B.D.saveMyDecks(); await B.tick(); cloud.offline = false;
  later(); B.toasts.length = 0; await B.D.deckSyncPull('wake'); await settle();
  ok(B.D.decks.some(d=> d.id === keep.id && d.counts.yeti === 1), '3. a deck B edited after it last synced is kept on B');
  ok(cloud.rows.some(r=> r.id === keep.id && r.counts.yeti === 1), '3. and sent back to the cloud');
  later(); await A.D.deckSyncPull('wake'); await settle();
  ok(A.D.decks.some(d=> d.id === keep.id && d.counts.yeti === 1), '3. so A gets it back: no edit is lost');
  // never left with no deck
  const m = A.D.deckSyncMerge([{id: 'x', name: 'Only', updatedAt: 5}], [], {seen: {x: 5}});
  ok(m.decks.length === 1 && m.decks[0].id === 'x', '3. a merge never leaves the player with no deck'); }

// ======================= 4. the proposed columns =======================
{ const c0 = makeCloud(); const P = makeDevice(c0);
  P.D.decks[0].looks = {'bee-knight': {shiny: 1}}; later(); P.D.saveMyDecks(); await P.tick();
  ok(c0.rows.length === 1 && !('looks' in c0.rows[0]) && P.D.cols.looks === false && P.D.cols.deleted_at === false,
    '4. without the proposed columns: the server says so once, the row goes without them');
  ok(c0.ops.filter(x=> x === 'upsert').length === 3, '4. (one try per missing column, then the row)');
  later(); P.D.renameDeck(P.D.decks[0].id, 'Again'); await P.tick();
  ok(c0.ops.filter(x=> x === 'upsert').length === 4, '4. and from then on it sends the row without them straight away');
  const c1 = makeCloud(['looks', 'deleted_at', 'guard']); const X = makeDevice(c1), Y = makeDevice(c1);
  X.D.decks[0].looks = {'bee-knight': {shiny: 1}}; later(); X.D.saveMyDecks(); await X.tick();
  ok(c1.rows[0].looks && c1.rows[0].looks['bee-knight'].shiny === 1 && c1.rows[0].deleted_at === null, '4. with them: the looks go up');
  later(); await Y.D.deckSyncPull('load'); await settle();
  const yx = Y.D.decks.find(d=> d.id === X.D.decks[0].id);
  ok(yx && yx.looks && yx.looks['bee-knight'].shiny === 1, '4. and come down on the other device');
  const xd = X.D.createNewDeck(); X.D.renameDeck(xd.id, 'Marked'); later(); await X.tick(); later(); await Y.D.deckSyncPull('wake'); await settle();
  later(); X.D.deleteDeck(xd.id); await X.tick();
  ok(c1.rows.some(r=> r.id === xd.id && r.deleted_at), '4. with deleted_at a delete is a mark on the row');
  later(); Y.toasts.length = 0; await Y.D.deckSyncPull('wake'); await settle();
  ok(!Y.D.decks.some(d=> d.id === xd.id) && Y.toasts.some(t=> /Marked/.test(t)), '4. the other device drops it, with the toast');
  later(); await X.D.deckSyncPull('wake'); await settle();
  ok(!X.D.decks.some(d=> d.id === xd.id), '4. a delete-marked row never comes back as a deck');
  // the stale-write trigger: an older write leaves the newer row
  const row = c1.rows.find(r=> r.id === X.D.decks[0].id), before = row.name;
  await c1.client(()=> 'u-1111').from('player_decks').upsert([Object.assign({}, row, {name: 'stale', updated_at: '2020-01-01T00:00:00Z'})]);
  ok(row.name === before, '4. (the proposed trigger, as faked) an older updated_at leaves the newer row as it is'); }

// ======================= 5. per-copy uids =======================
{ ok(cloud.rows.every(r=> Object.keys(r.counts).every(k=> !/^c[0-9a-z]{6,}$/.test(k))) && !/uid/.test(JSON.stringify(cloud.rows.map(r=> r.counts))),
    '5. deck rows hold card counts, never copy uids (the copies travel in the card rows)');
  const copyBlock = between('// CARD_COPIES_NF:BEGIN', '// CARD_COPIES_NF:END');
  const refine = between('const REFINE_LADDER = [', '];') + '\n' + fnSrc('copyRefineRank');
  ok(copyBlock.length > 2000, '5. the CARD_COPIES_NF block is there');
  const makeCopies = copies=>{
    const BASE = {x: {id: 'x', name: 'X', attack: 10, health: 10, rarity: 'common'}};
    const ctx = {localStorage: fakeStorage(), Date, Math, JSON, Number, String, Object, Array, Set, TX, console, CARD_DEFS_BASELINE: BASE, liveCards: {}, LIMIT_BREAK_LEVEL: 11,
      HERO_ID: 'hero', standardMatchActive: false, myCardCopies: copies, myCardLevels: {}, myForgeCredit: {}, myDecks: [], myDeckCounts: {}, matchDefsOverlay: {},
      setTimeout: ()=> 0, showToast: ()=>{}, saveCardCopies: ()=>{}, saveCardLevels: ()=>{}, saveForgeCredit: ()=>{}, invalidateCardDefs: ()=>{},
      cardBaseLevel: d=> d ? 1 : 1, cardSourceOf: ()=> ({kind: 'pack'}), statsAtLevel: (d, L)=> ({attack: d.attack + L, health: d.health + L}), hatchlingIds: ()=> new Set(),
      getCardLevel: id=> Math.max(1, ctx.myCardLevels[id] || 0), getCardDefs: ()=> BASE};
    vm.createContext(ctx);
    vm.runInContext(refine + '\n' + copyBlock + '\nthis.C = {ensureCopyModel, cloudCopiesOf, cloudApplyCopyLevels, deckCopyLevels, copyOrder, copyLevel};', ctx);
    ctx.localStorage.setItem('bramblewood_card_copy_model_v', '1'); ctx.C.ensureCopyModel(); return ctx; };
  const devA = makeCopies({x: [{foil: false, uid: 'cA1', level: 5}, {foil: false, uid: 'cA2', level: 1}]});
  const devB = makeCopies({x: [{foil: false, uid: 'cB1', level: 1}, {foil: false, uid: 'cB2', level: 1}, {foil: true, uid: 'cB3', level: 1}]});
  const row = {card_id: 'x', level: 5, copies: devA.C.cloudCopiesOf('x')};
  ok(row.copies.length === 2 && row.copies[0].u === 'cA1' && row.copies[0].l === 5, "5. A's row carries its copies best first ({u, l})");
  // 2026-12-15 (package SYNC2): a first sync (no base) pairs the copies: B's plain copies take A's two (uid and level), its foil stays its own
  ok(devB.C.cloudApplyCopyLevels([row]) === 2, "5. B applies it: its two plain copies become A's two");
  const bx = devB.myCardCopies.x;
  ok(bx.map(c=> c.uid).join(',') === 'cA1,cA2,cB3', "5. B holds A's copies (same uids) and its own foil: one collection, nothing lost");
  ok(devB.C.deckCopyLevels('x', 2).join(',') === '5,1', "5. a synced deck with 2 x fights at 5 and 1, as on A");
  ok(bx.filter(c=> c.level === 5).length === 1 && bx.find(c=> c.level === 5).uid === 'cA1' && !bx.find(c=> c.level === 5).free, "5. A's Lv 5 copy keeps its paid levels (a melt syncs three-way, so they refund once)");
  ok(devA.C.cloudApplyCopyLevels([row]) === 0, '5. A pulling its own row back changes nothing (same uids match)');
  const lower = {card_id: 'x', level: 2, copies: [{u: 'zz', l: 2}]}, lv0 = bx.map(c=> devB.C.copyLevel('x', c)).sort((p, q)=> p - q);
  devB.C.cloudApplyCopyLevels([lower]); const lv1 = bx.map(c=> devB.C.copyLevel('x', c)).sort((p, q)=> p - q);
  ok(devB.C.deckCopyLevels('x', 1)[0] === 5 && lv1.length === lv0.length && lv1.every((L, i)=> L >= lv0[i]), `5. a lower cloud level never lowers a copy (${lv0} -> ${lv1})`); }

// ======================= 6. accounts, guests, indicator, texts, SQL =======================
{ const c2 = makeCloud(); const S = makeDevice(c2); later(); await S.D.deckSyncPull('load'); await settle();
  ok(c2.rows.length === 1 && Object.keys(S.D.seen()).length === 1, '6. account 1: its deck is seen in the cloud');
  S.D.setUid('u-2222'); later(); await S.D.deckSyncPull('load'); await settle();
  ok(S.D.decks.length === 1 && S.toasts.length === 0, "6. signing into another account: account 1's seen list doesn't make the decks look deleted");
  ok(c2.rows.filter(r=> r.profile_id === 'u-2222').length === 1, '6. (they go up to the new account instead)');
  const c3 = makeCloud(); const G = makeDevice(c3, {signedIn: false}); G.D.createNewDeck(); await G.tick(); await G.D.deckSyncPull('load'); await settle();
  ok(c3.rows.length === 0 && c3.ops.length === 0 && G.D.state === 'idle', '6. a guest sends nothing and the indicator stays hidden'); }
// 2026-12-14 (UIFIX1214): the top-right indicator is gone (owner); the sync itself stays
ok(!/renderDeckSyncInd|deckSyncInd/.test(src) && !/\.sync-ind/.test(tpl), '6. no sync indicator in the code or the CSS');
const KEYS = ['toast.sy-deck-deleted-elsewhere'];
KEYS.forEach(k=> ok(typeof TEXT[k] === 'string' && src.includes(`TX('${k}'`), `${k} is a TX key the code uses`));
const LEAD = /^[\s \p{Extended_Pictographic}\p{So}\p{Sk}️‍↻→←▸▾•·★☆✓✕✗⚡]*/u;
const core = v=> v.trim().replace(LEAD, '').replace(/[\s:]+$/, '');
['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(c=>{ const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', c + '.json'), 'utf8'));
  const miss = KEYS.filter(k=> !pack[core(TEXT[k])]); ok(!miss.length, `lang/${c}.json has every new text (missing: ${miss.join(', ')})`); });
ok(fs.existsSync(path.join(ROOT, 'tools', 'i18n_2026_10_19_sy.py')), 'tools/i18n_2026_10_19_sy.py');
const sql = fs.readFileSync(path.join(ROOT, 'supabase', 'proposed', '20261019_deck_sync.sql'), 'utf8');
ok(/PROPOSED, NOT APPLIED/.test(sql) && /add column if not exists looks jsonb/.test(sql) && /add column if not exists deleted_at timestamptz/.test(sql)
  && /guard_deck_stale_write/.test(sql) && /new\.updated_at < old\.updated_at then return old/.test(sql) && !/drop table|truncate|delete from/i.test(sql.replace(/^--.*$/gm, '')),
  '6. supabase/proposed/20261019_deck_sync.sql: looks + deleted_at + the stale-write guard, nothing destructive');

// ======================= 7. (package SY2) the leader and castle travel with their deck =======================
const ups = c=> c.ops.filter(x=> x === 'upsert').length;
{ const c7 = makeCloud();
  const A7 = makeDevice(c7, {leader: 'wandering-traveller'}), B7 = makeDevice(c7, {leader: 'wandering-traveller'});
  later(); await A7.D.deckSyncPull('load'); await settle(); later(); await B7.D.deckSyncPull('load'); await settle();
  const deckA = A7.D.activeDeck;
  // set the leader on A
  later(); const t0 = deckA.updatedAt, up0 = ups(c7);
  A7.D.pickLeader('oak-king'); A7.D.pickCastle('fortress');
  ok(deckA.leaderId === 'oak-king' && deckA.characterId === 'fortress' && deckA.updatedAt > t0, '7. a leader (and castle) pick on A is on the deck, with a new updatedAt');
  await A7.tick();
  ok(ups(c7) - up0 === 1, '7. and is pushed (one upsert for the burst)');
  const rowA = ()=> c7.rows.find(r=> r.id === deckA.id);
  ok(rowA() && rowA().leader_id === 'oak-king' && rowA().character_id === 'fortress', '7. the cloud row carries leader_id and character_id (columns player_decks already has)');
  // B sees it after a pull
  later(); await B7.D.deckSyncPull('wake'); await settle();
  const onB = B7.D.decks.find(d=> d.id === deckA.id);
  ok(onB && onB.leaderId === 'oak-king' && onB.characterId === 'fortress', "7. B has A's deck with A's leader and castle after a pull");
  ok(B7.D.leader === 'wandering-traveller', "7. (B's own active deck still leads with its own leader)");
  // opening it on B keeps them: the bug the owner saw
  const tB = onB.updatedAt, upB = ups(c7);
  later(); B7.D.switchTo(onB.id); await B7.tick();
  ok(B7.D.leader === 'oak-king' && B7.D.character === 'fortress', "7. opening it on B: B plays with A's leader and castle");
  ok(onB.leaderId === 'oak-king' && onB.characterId === 'fortress' && onB.updatedAt === tB,
    "7. and the deck keeps them, unedited (the old switch wrote B's previous deck's leader and castle into it, as a new edit)");
  ok(ups(c7) === upB && rowA().leader_id === 'oak-king', '7. nothing is pushed back: the cloud still says oak-king');
  ok(B7.localStorage.getItem('bramblewood_arena_leader') === 'oak-king' && B7.localStorage.getItem('bramblewood_arena_character') === 'fortress', "7. B's leader / castle keys mirror the deck it opened");
  // edits merge by timestamp
  later(); c7.offline = true; A7.D.pickLeader('elder-ent'); await A7.tick();                    // A, offline, earlier
  c7.offline = false; later(); B7.D.pickLeader('storm-queen'); await B7.tick();                  // B, later
  ok(rowA().leader_id === 'storm-queen', "7. B's later leader pick is in the cloud");
  later(); await A7.D.deckSyncFlush(); await settle(); await settle();
  ok(rowA().leader_id === 'storm-queen', "7. A's older offline pick doesn't overwrite it");
  ok(A7.D.activeDeck.leaderId === 'storm-queen' && A7.D.leader === 'storm-queen', "7. A takes B's newer leader, on the deck and as the leader it plays with");
  later(); A7.D.pickLeader('elder-ent'); await A7.tick(); later(); await B7.D.deckSyncPull('wake'); await settle();
  ok(B7.D.activeDeck.leaderId === 'elder-ent' && B7.D.leader === 'elder-ent', '7. a newer pick on A reaches B the same way');
  // the builder: a pick in the open builder waits for Save, then goes as an edit
  A7.D.setDraft(true); later(); const upD = ups(c7); A7.D.pickLeader('moss-witch'); await A7.tick();
  ok(A7.D.dirty && A7.D.activeDeck.leaderId === 'elder-ent' && ups(c7) === upD, '7. in the open builder a leader pick waits for Save');
  later(); A7.D.commitDraft(); A7.D.setDraft(false); await A7.tick();
  ok(A7.D.activeDeck.leaderId === 'moss-witch' && rowA().leader_id === 'moss-witch', '7. Save puts it on the deck and pushes it');
  // a deck with no leader yet leads with the Wandering Traveller, as after a reload, and isn't edited by opening it
  later(); const nd = A7.D.createNewDeck(); await A7.tick();
  ok(A7.D.leader === 'wandering-traveller' && nd.leaderId === null, '7. a new deck leads with the Wandering Traveller until a leader is picked');
  ok(A7.D.deckContentHash({name: 'x', looks: {}}) === A7.D.deckContentHash({name: 'x'}), '7. empty looks are no looks (opening a deck is not an edit)'); }
// the device's current leader is attached once
{ const c8 = makeCloud(), ls = fakeStorage(), d1 = crypto.randomUUID(), d2 = crypto.randomUUID(), old = clock - 5000;
  ls.setItem('bramblewood_arena_decks', JSON.stringify([{id: d1, name: 'Phone deck', characterId: 'castle', leaderId: 'wandering-traveller', counts: {ent: 2}, updatedAt: old},
    {id: d2, name: 'Other', characterId: 'castle', leaderId: 'oak-king', counts: {}, updatedAt: old}]));
  ls.setItem('bramblewood_arena_active_deck', d1);
  later(); const M = makeDevice(c8, {storage: ls, leader: 'storm-queen', character: 'fortress'}); // this device's leader / castle keys
  const m1 = M.D.decks.find(d=> d.id === d1), m2 = M.D.decks.find(d=> d.id === d2);
  ok(m1.leaderId === 'storm-queen' && m1.characterId === 'fortress' && m1.updatedAt > old, "7. (migration) this device's current leader and castle are attached to its active deck, as an edit");
  ok(m2.leaderId === 'oak-king' && m2.updatedAt === old, '7. (migration) the other decks keep their own leaders, untouched');
  ok(ls.getItem('bramblewood_deck_leader_attached_v1') === '1', '7. (migration) and it is marked done');
  await M.D.deckSyncPull('load'); await settle();
  ok(c8.rows.find(r=> r.id === d1).leader_id === 'storm-queen' && c8.rows.find(r=> r.id === d2).leader_id === 'oak-king', '7. (migration) both are uploaded with the first sync');
  later(); const M2 = makeDevice(c8, {storage: ls, leader: 'moss-witch', character: 'castle'}); // a stale leader key
  ok(M2.D.decks.find(d=> d.id === d1).leaderId === 'storm-queen' && M2.D.leader === 'storm-queen' && M2.D.character === 'fortress',
    '7. (migration) it runs once: from then on the active deck sets the leader at load, not the key');
  ok(ls.getItem('bramblewood_arena_leader') === 'storm-queen', '7. (migration) and the key follows the deck'); }
// card looks without the proposed looks column: inside the counts JSON
{ const c9 = makeCloud(); const X = makeDevice(c9), Y = makeDevice(c9);
  X.D.decks[0].looks = {'bee-knight': {shiny: 2}}; later(); X.D.saveMyDecks(); await X.tick();
  const r = c9.rows.find(x=> x.id === X.D.decks[0].id);
  ok(r && !('looks' in r) && r.counts.__deck && r.counts.__deck.looks['bee-knight'].shiny === 2 && r.counts['bee-knight'] === 4,
    '7. no looks column: the looks ride inside counts (__deck), no migration needed; the card counts are as they were');
  later(); await Y.D.deckSyncPull('load'); await settle();
  const y = Y.D.decks.find(d=> d.id === X.D.decks[0].id);
  ok(y && y.looks && y.looks['bee-knight'].shiny === 2, '7. and come down on the other device');
  ok(y && !('__deck' in y.counts) && Y.D.deckTotal(y.counts) === 4, "7. the pulled deck's counts hold card counts only");
  ok(Y.D.deckTotal({a: 3, __deck: {looks: {}}}) === 3, '7. deckTotal counts numbers only');
  const withCol = Y.D.deckToRow({id: 'x', name: 'n', counts: {a: 1}, looks: {a: {shiny: 1}}, updatedAt: 1}, 'u', {looks: true, deleted_at: true});
  ok(withCol.looks.a.shiny === 1 && !('__deck' in withCol.counts), '7. with the looks column: the looks go in it, counts stay plain');
  const both = Y.D.deckFromRow({id: 'x', counts: {a: 1, __deck: {looks: {a: {shiny: 1}}}}, looks: {b: {shiny: 1}}, updated_at: '2026-10-19T12:00:00Z'});
  ok(both.looks.b && !both.looks.a, '7. the looks column wins over the counts fallback');
  ok(/name: String\(d\.name/.test(fnSrc('deckToRow')) && /character_id: d\.characterId/.test(fnSrc('deckToRow')) && /leader_id: d\.leaderId/.test(fnSrc('deckToRow')),
    '7. the deck row carries its name, castle and leader'); }

console.log(fail ? `deck-sync-2026-10-19: ${fail} of ${n} checks failed` : `deck-sync-2026-10-19: all ${n} checks passed`);
process.exit(fail ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
