#!/usr/bin/env node
/* 2026-12-31 (package OPT2, step 3): what a sign-in reads: one joined request and the save, side by side, instead of one request after another; and the look every 4 minutes.
   The app's own CLOUD_READS block and the real supabase-js against tests/lib/fake-supabase.js (http on 127.0.0.1; nothing leaves this machine). The join itself was also run
   against PostgREST 14.5, the live project's version (docs/design/opt2-2026-12-30.md). BW_APP_SRC=<another arena_app.js> runs it on that file. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), {fakeSupabase} = require('./lib/fake-supabase.js'), ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8'), LIB = new Function(fs.readFileSync(path.join(ROOT, 'supabase.umd.js'), 'utf8') + ';return supabase')();
let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c) bad++; console.log((c ? '  ok ' : '  ✗ ') + m); }, sleep = ms=> new Promise(r=> setTimeout(r, ms));
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return ''; const l = src.slice(i + 1, src.indexOf('\n', i + 1)); return /\}\s*(\/\/.*)?$/.test(l) ? '\n' + l : src.slice(i, src.indexOf('\n}\n', i) + 2); };
const ME = '11111111-2222-4333-8444-555555555555', PAL = '22222222-2222-4333-8444-555555555555', NEWPAL = '33333333-2222-4333-8444-555555555555', AT = '2026-12-30T08:00:00.123456+00:00', LAT = 150;
const BLOCK = between('// CLOUD_READS:BEGIN', '// CLOUD_READS:END');
async function world(cards, o){ const S = await fakeSupabase(Object.assign({latency: LAT, uid: ME}, o || {})), db = S.db, now = new Date().toISOString();
  db.profiles.push({id: ME, display_name: 'Me', rating: 1500, friend_code: 'ME', last_seen_at: AT}, {id: PAL, display_name: 'Pal', rating: 1400, friend_code: 'PAL', last_seen_at: AT}, {id: NEWPAL, display_name: 'New', rating: 1300, friend_code: 'NEW', last_seen_at: AT});
  db.player_currencies.push({profile_id: ME, gold: 500, updated_at: AT}, {profile_id: PAL, gold: 9, updated_at: AT}); for(let i = 0; i < cards; i++) db.player_card_unlocks.push({profile_id: ME, card_id: 'c' + String(i).padStart(4, '0'), level: 1, copies: [{u: 'u' + i, l: 1}]});
  db.player_decks.push({id: 'd1', profile_id: ME, name: 'One', updated_at: AT, deleted_at: null}); db.player_progress.push({profile_id: ME, data: {q: '1'}, updated_at: AT}); db.friendships.push({id: 'f1', requester_id: PAL, addressee_id: ME, status: 'accepted'});
  db.match_invites.push({id: 'i1', from_id: PAL, to_id: ME, status: 'pending', created_at: now}, {id: 'i0', from_id: PAL, to_id: ME, status: 'pending', created_at: new Date(Date.now() - 40 * 60000).toISOString()}, {id: 'i9', from_id: PAL, to_id: ME, status: 'accepted', created_at: now});
  return S; }
function page(S, uid){ const store = new Map(), ls = {getItem: k=> store.has(k) ? store.get(k) : null, setItem: (k, v)=> store.set(k, String(v)), removeItem: k=> store.delete(k)}, did = [], people = [];
  const b64 = x=> Buffer.from(JSON.stringify(x)).toString('base64url'), tok = b64({alg: 'HS256'}) + '.' + b64({sub: uid || ME, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600}) + '.t';
  const ctx = {console, Math, JSON, Object, Array, Number, String, Promise, isFinite, RegExp, Set, Map, localStorage: ls, document: {hidden: false}, sbClient: LIB.createClient(S.url, 'anon', {auth: {persistSession: false, autoRefreshToken: false}, accessToken: async ()=> tok}),
    Registry: {users: {remember: p=> p && people.push(p.id)}}, Social: {ready: true, rows: [{id: 'f1', status: 'accepted'}], incomingInvites: [{id: 'i1'}]}, isSignedIn: ()=> true, cloudSyncSettled: ()=> true, TX: k=> k, showToast: k=> did.push('toast ' + k),
    progressShrinkOk: ()=> false, sf1ProgressMarkOf: ()=> ctx.mark || null, sf1Open: m=> Array.isArray(m && m.p) ? m.p : [], progressScore: ()=> 5, progressSnapshot: ()=> ({}), walletRec: ()=> ({at: ctx.walletIs || AT, b: {gold: 500}}), walletAt: t=> String(t).replace(/(Z|\+00:00)$/, ''), walletSame: (w, b)=> Object.keys(w).every(k=> String(w[k]) === String(b[k])), walletRead: ()=> did.push('wallet'),
    deckSyncRead: k=> k === 'seen' ? ctx.seen : {}, deckSyncKey: k=> k, deckSyncPending: ()=> [], deckSyncFlush: ()=> did.push('flush'), deckSyncPull: ()=> did.push('decks'), socialRefresh: async ()=> did.push('friends'), socialLoadInvites: ()=> did.push('invites'), seen: {d1: Date.parse(AT)}, clock: 0};
  class D extends Date { constructor(...a){ super(...(a.length ? a : [Date.now() + ctx.clock])); } static now(){ return Date.now() + ctx.clock; } } ctx.Date = D; vm.createContext(ctx);
  vm.runInContext(`var cloudUserId = '${uid || ME}', cloudCopiesColumn = null, cloudCurPushInFlight = null, deckSyncDirty = false, myDecks = [{id: 'd1'}], walletSeenAt = 0, DECK_SYNC_SEEN_KEY = 'seen', DECK_SYNC_TOMBS_KEY = 'tombs', cloudOwnProfileRead = null;\n` + BLOCK + '\n' + fnSrc('cloudCardRows') + '\nthis.ask = cloudAskAll; this.ans = cloudAnswer; this.look = cloudLook; this.joined = ()=> cloudJoined;', ctx);
  ctx.did = did; ctx.people = people; ctx.ls = ls; return ctx; }
const ALL = ['wallet', 'unlocks', 'decks', 'progress', 'admin', 'friends', 'invites'], calls = S=> S.log.filter(e=> e.m !== 'OPTIONS');
const read = async P=>{ const out = {}; for(const k of ALL) out[k] = await P.ans(k, P.cloudUserId); out.me = await vm.runInContext('cloudOwnProfileRead ? cloudOwnProfileRead.p : null', P); return out; };
const plain = v=> JSON.stringify(v, (k, x)=> x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b])=> a < b ? -1 : 1)) : x);

(async ()=>{
  ok(BLOCK.length > 1000, 'the block is there'); if(!BLOCK){ console.log(`opt2d: ${n - bad}/${n} passed`); process.exit(1); }
  // ======================= 1. one request for all of it =======================
  const S = await world(40), P = page(S); P.ask(ME); const a = await read(P);
  ok(calls(S).map(e=> e.m + ' ' + e.what).sort().join() === 'GET player_progress,PATCH profiles,POST rpc/is_app_admin', `1. three requests (${calls(S).map(e=> e.m + ' ' + e.what)})`); { const at = calls(S).map(e=> e.at); ok(Math.max(...at) - Math.min(...at) < LAT, `1. all of them leave before the first answer can be back (${Math.max(...at) - Math.min(...at)} ms apart, an answer takes ${LAT})`); }
  ok(a.me.data.display_name === 'Me' && !('wallet' in a.me.data) && a.wallet.data.gold === 500 && a.unlocks.data.length === 40 && a.decks.data.length === 1 && a.progress.data.data.q === '1' && a.admin.data === false, '1. profile, wallet, cards, decks, save, admin: all there');
  ok(a.friends.data.length === 1 && a.friends.data[0].id === 'f1' && !('who' in a.friends.data[0]) && P.people.join() === PAL, '1. the friend, and who that is (no second request)'); ok(a.invites.data.some(i=> i.id === 'i1') && !a.invites.data.some(i=> i.id === 'i9'), '1. the open invite');
  ok(S.db.profiles[0].last_seen_at !== AT && S.db.profiles[1].last_seen_at === AT, '1. and it said "I am here", for this player only');
  // the same answers, asked part by part, where the server has no such join
  { const N = await world(40, {noJoin: true}), Q = page(N); Q.ask(ME); const b = await read(Q); ok(['wallet', 'unlocks', 'decks', 'friends', 'progress', 'admin'].every(k=> plain(b[k].data) === plain(a[k].data)) && b.me.data.display_name === 'Me', '1. a server without the join: the same answers, part by part');
    ok(Q.joined() === false, '1. and it is not asked again on this page'); const c0 = calls(N).length; Q.ask(ME); await read(Q); ok(!calls(N).slice(c0).some(e=> e.m === 'PATCH'), '1. (the next sign-in goes part by part at once)'); N.close(); }
  // over 1,000 cards; no profile yet; no connection
  { const M = await world(1090), Q = page(M); Q.ask(ME); const b = await read(Q); ok(b.unlocks.data.length === 1090, `1. ${b.unlocks.data.length} cards of 1,090`); M.close(); }
  { const M = await world(0), Q = page(M, '99999999-2222-4333-8444-555555555555'); Q.ask(Q.cloudUserId); const b = await read(Q); ok(b.me.data === null && !b.me.error && !b.wallet.data && !b.wallet.error, '1. a new account: no profile, no error (it is then made)'); M.close(); }
  { const M = await world(3), Q = page(M); M.close(); Q.ask(ME); await sleep(20); const b = await read(Q); ok(ALL.filter(k=> k !== 'admin').every(k=> b[k].error && !b[k].data) && (!b.me || b.me.error), '1. no connection: every part is an error, none looks like an empty account'); }
  // ======================= 2. an answer is used once, by its own account, while it is fresh =======================
  { const c0 = calls(S).length; await P.ans('wallet', ME); ok(calls(S).length === c0 + 1, '2. the second time it is asked for anew'); P.ask(ME); await read(P); const c1 = calls(S).length; P.ask(ME); await sleep(LAT * 2); P.clock = 21000; await P.ans('decks', ME); ok(calls(S).length > c1 + 2, '2. an answer of 21 s ago is not used'); P.clock = 0; P.ask(ME); const w = await P.ans('wallet', PAL); ok(w.data.gold === 9, '2. another account never gets it'); }
  // the save comes down only when it is another one than this device last saw
  { P.ask(ME); await read(P); P.mark = {at: AT, score: 1}; const p = await P.ans('progress', ME); const e = S.log.filter(x=> x.m === 'GET' && x.what === 'player_progress').pop(); ok(!p.data && p.mark === P.mark && e.bytesOut < 5, `2. the save this device knows does not come down (${e.bytesOut} bytes)`); P.mark = {at: '2026-12-29T00:00:00+00:00', score: 1}; ok((await P.ans('progress', ME)).data.data.q === '1', '2. another one does');
    P.mark = {at: '2026-12-29T00:00:00+00:00', score: 1, p: [{at: AT, score: 1}]}; const q = await P.ans('progress', ME); ok(!q.data && q.mark === P.mark.p[0], '2. nor the one whose answer never came'); P.mark = {at: AT, score: 9}; ok(!!(await P.ans('progress', ME)).data, '2. less here than the mark: it comes down'); P.mark = null; }
  // no admin: asked once a week
  { P.ls.setItem('bw_not_admin_v1', ME + ':' + Math.floor(Date.now() / 6048e5)); const c0 = calls(S).length; const r = await P.ans('admin', ME); ok(r.data === false && calls(S).length === c0, '2. a player is not asked about again this week'); P.clock = 7 * 864e5; await P.ans('admin', ME); ok(calls(S).length === c0 + 1, '2. next week once'); P.clock = 0; ok((await P.ans('admin', PAL), calls(S).length === c0 + 2), '2. another account is asked about'); }
  // ======================= 3. the look =======================
  const look = async gap=>{ P.did.length = 0; const c0 = calls(S).length; await P.look(gap); return {n: calls(S).length - c0, did: P.did.join(), out: S.log[S.log.length - 1].bytesOut, e: S.log[S.log.length - 1]}; };
  let l = await look(); ok(l.n === 1 && !l.did && l.out < 500, `3. nothing changed: one request, ${l.out} bytes, nothing else read (${l.did})`); ok(vm.runInContext('walletSeenAt', P) > 0, '3. it counts as the wallet\'s last contact');
  l = await look(60000); ok(l.n === 0, '3. not twice within the minute'); P.document.hidden = true; l = await look(); ok(l.n === 0, '3. never in a hidden tab'); P.document.hidden = false;
  const u1 = (await look()).e.q, u2 = (await look()).e.q; ok(u1 === u2, '3. always the same address, so the browser keeps its CORS check');
  S.db.player_currencies[0].updated_at = '2026-12-31T08:00:00.5+00:00'; ok((await look()).did === 'wallet', '3. the wallet changed: it is read'); P.walletIs = '2026-12-31T08:00:00.5+00:00';
  S.db.player_currencies[0].gold = 600; ok((await look()).did === 'wallet', '3. an older version of the game wrote 100 more Leaves without moving the time: it is read'); S.db.player_currencies[0].gold = 500;
  S.db.player_decks[0].updated_at = '2026-12-31T08:00:00+00:00'; ok((await look()).did === 'decks', '3. a deck changed: they are read'); P.seen = {d1: Date.parse('2026-12-31T08:00:00Z')}; S.db.player_decks.push({id: 'd2', profile_id: ME, updated_at: AT, deleted_at: null}); ok((await look()).did === 'decks', '3. a new deck'); P.seen.d2 = Date.parse(AT);
  S.db.player_decks[0].deleted_at = AT; ok((await look()).did === 'decks', '3. a deck deleted elsewhere'); S.db.player_decks[0].deleted_at = null;
  S.db.friendships.push({id: 'f2', requester_id: NEWPAL, addressee_id: ME, status: 'pending'}); ok((await look()).did === 'friends,toast toast.new-friend-request-open-friends-to', '3. a friend request: the list is read, and it is said'); P.Social.rows.push({id: 'f2', status: 'pending'});
  S.db.match_invites.push({id: 'i2', from_id: PAL, to_id: ME, status: 'pending', created_at: new Date().toISOString()}); ok((await look()).did === 'invites', '3. an invite'); P.Social.incomingInvites.push({id: 'i2'}); ok(!(await look()).did, '3. an invite of 40 minutes ago is none');
  { const N = await world(3, {noJoin: true}), Q = page(N); await Q.look(); ok(Q.did.join() === 'decks,wallet' && N.db.profiles[0].last_seen_at !== AT, `3. a server without the join: "I am here", the decks and the wallet, as before (${Q.did})`); N.close(); }
  S.close();
  // ======================= 4. wiring =======================
  const inner = fnSrc('applySessionIdentityInner'); ok(/if\(isSignedIn\(\) && typeof cloudAskAll === 'function'\) cloudAskAll\(uid\);/.test(inner) && !/liveRefreshGhosts/.test(inner), '4. a sign-in asks for all of it first; strangers\' decks are not read then');
  ok(['wallet', 'unlocks'].every(k=> fnSrc('cloudPullState').includes(`cloudAnswer('${k}'`)) && /cloudAnswer\('progress'/.test(fnSrc('livePullProgress')) && /cloudAnswer\('friends'/.test(fnSrc('socialRefresh')) && /cloudAnswer\('invites'/.test(fnSrc('socialLoadInvites')) && /cloudGood\(data\)/.test(fnSrc('socialLoadInvites')), '4. each part goes to the function that needs it');
  ok(/Social\.rows\.length \|\| currentTab === 'friends'/.test(fnSrc('socialLive')) && /socialLive\(\); cloudLook\(10000\)/.test(fnSrc('renderFriends')), '4. the live line only with a friend, a request or the Friends page');
  ok(/if\(!ONLINE_RAID_VISIBLE\) return;/.test(fnSrc('loadRaidBosses')), '4. the raid list only where it is shown');
  console.log(`opt2d: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.log('  ✗ crashed: ' + (e && e.stack || e)); process.exit(1); });
