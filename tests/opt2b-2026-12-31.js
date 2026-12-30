#!/usr/bin/env node
// Package OPT2 part B (2026-12-31): what must never be lost, and how often the game asks the server. The app's real sync code on fake devices
// against a fake cloud (tests/sync2-2026-12-15.js's harness; no network). BW_APP_SRC=<file> runs it on another arena_app.js (the fail-before check).
//   1. an account with more cards than the API answers at once (1,000 rows): every card arrives; a page cut short or a failed page changes nothing
//   2. what was won or spent while a save had not landed (closed tab, no connection, two devices) counts once: wallet, a win's pay, a new card;
//      a write is sent although the tab closes (in a real browser: tests/e2e/opt2_leave_2026_12_31.js)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
let n = 0, bad = 0; const ok = (v, what)=>{ n++; if(!v) bad++; console.log((v ? '  ok ' : '  ✗ ') + what); };
// SYNC2's devices and cloud: that test's own lines up to its first scenario (its checks of the source stay quiet here)
const kit = fs.readFileSync(path.join(__dirname, 'sync2-2026-12-15.js'), 'utf8').replace(/^#!.*/, '');
const {makeCloud, makeDevice, cp} = new Function('require', '__dirname', 'process', 'console', kit.slice(0, kit.indexOf('(async ()=>{')) + '\nreturn {makeCloud, makeDevice, cp};')(m=> require(m), __dirname, process, {log(){}});

(async ()=>{
// ======================= 1. more than 1,000 cards =======================
{
  const ids = Array.from({length: 1067}, (_, i)=> 'card-' + String(i).padStart(4, '0')), row = (id, i)=> ({profile_id: 'acct', card_id: id, level: 1 + i % 5, copies: [{u: 'u' + i, l: 1 + i % 5, v: 1}]});
  const fresh = ()=>{ const c = makeCloud(); c.rows = ids.map(row).reverse(); c.cap = 1000; return c; }; // the table's own order is not the cards'
  const cloud = fresh(), have = d=> ({cards: d.ctx.myUnlockedCardIds.size, copies: ids.filter(id=> d.uids(id)).length});
  const B = makeDevice(cloud, {}); let r = await B.pull(), h = have(B);
  ok(r === true && h.cards === 1067 && h.copies === 1067, `1. a new device gets all 1,067 cards, not the first 1,000 (${h.cards} cards, ${h.copies} with copies)`);
  ok(Object.keys(B.base() || {}).length === 1067, '1. and knows them all as the server\'s (nothing is taken for new)');
  await B.push(); ok(cloud.upserts().length === 0, `1. nothing goes back up (${cloud.upserts().reduce((s, o)=> s + o.rows.length, 0)} rows)`);
  B.copy(ids[1050], 'u1050').level = 9; B.ctx.syncBestLevel(ids[1050]); await B.push();
  ok(cloud.list(ids[1050])[0].l === 9 && cloud.rows.length === 1067 && cloud.upserts().reduce((s, o)=> s + o.rows.length, 0) === 1, '1. a level on card 1,051 goes up alone; the other rows stay as they were');

  // the save path reads the account too when many cards changed at once
  const many = ids.slice(900); many.forEach(id=>{ B.copies(id)[0].level = 8; B.ctx.syncBestLevel(id); }); cloud.ops.length = 0; await B.push();
  ok(many.every(id=> cloud.list(id)[0].l === 8) && cloud.rows.length === 1067, '1. 167 cards changed at once: all of them land, none is lost');

  // cut short: the server says 1,067, only 1,000 arrive and the next page is empty; or the next page fails
  for(const how of ['cut', 'fails']){
    const c2 = fresh(), D = makeDevice(c2, {}); await D.pull(); D.add(ids[3], {uid: 'mine', level: 2}); const before = JSON.stringify([have(D), D.uids(ids[3]), D.uids(ids[1060]), D.base() && Object.keys(D.base()).length]);
    const real = c2.client; let page = 0;
    D.ctx.sbClient = {from: t=>{ const q = real(()=> 'acct').from(t), then = q.then; q.then = (res, rej)=> then(a=>{ if(t === 'player_card_unlocks' && a.data && ++page > 1) return how === 'cut' ? {data: [], error: null, count: 67} : {data: null, error: {message: 'Failed to fetch'}}; return a; }).then(res, rej); return q; }};
    c2.ops.length = 0; const r2 = await D.pull();
    ok(r2 === false && JSON.stringify([have(D), D.uids(ids[3]), D.uids(ids[1060]), D.base() && Object.keys(D.base()).length]) === before, `1. a second page that ${how === 'cut' ? 'comes back empty' : 'fails'}: the read counts as failed, the device keeps every card and its base`);
    page = 0; ids.slice(0, 150).forEach(id=>{ D.copies(id)[0].level = 7; D.ctx.syncBestLevel(id); }); await D.push();
    ok(c2.upserts().length === 0 && c2.rows.length === 1067, `1. and a save whose read ${how === 'cut' ? 'is cut short' : 'fails'} sends nothing (it goes with the next one)`);
  }
  // an account under the page: one request, as before
  const small = makeCloud(); small.rows = ids.slice(0, 40).map(row); small.cap = 1000; const S = makeDevice(small, {}); await S.pull();
  ok(small.ops.filter(o=> o.table === 'player_card_unlocks').length === 1 && have(S).cards === 40, '1. an account of 40 cards: one request');
}
// ======================= 2. won or spent, and the save had not landed =======================
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ if(src[k] === '{') d++; else if(src[k] === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const line = re=> (src.match(re) || [''])[0], store = ()=>{ const m = new Map(); return {m, getItem: k=> m.has(k) ? m.get(k) : null, setItem: (k, v)=> m.set(k, String(v)), removeItem: k=> m.delete(k)}; };
const tick = async (k = 12)=>{ for(let i = 0; i < k; i++) await new Promise(r=> setImmediate(r)); };
// the wallet's row on the server, with its guard: at most +2,000 Leaves a write; updated_at only moves when a write names it (or a server function runs)
function makeBank(row){ const bank = {row: Object.assign({profile_id: 'acct', gems: 10, dust: 0, metal: 0, raid_points: 3, raid_points_updated_at: '2026-12-01T00:00:00+00:00', blossoms: 0, raid_shards: {}, updated_at: '2026-12-01T00:00:00+00:00'}, row), ops: [], net: 'ok', claims: {}};
  bank.write = (o, cond)=>{ const T = t=> String(t).replace(/(Z|\+00:00)$/, ''); if(cond && T(cond) !== T(bank.row.updated_at)) return {data: [], error: null};
    if(o.gold - bank.row.gold > 2000) return {data: null, error: {code: '22023', message: 'currency change too large'}}; Object.assign(bank.row, o); bank.row.updated_at = T(bank.row.updated_at) + '+00:00'; return {data: [{updated_at: bank.row.updated_at}], error: null}; };
  bank.client = dev=> { const DOWN = {data: null, error: {message: 'TypeError: Failed to fetch', code: ''}};
    const go = async (op, f)=>{ bank.ops.push(op); await tick(2); if(bank.net === 'off') return DOWN; const r = f(); await tick(1); if(bank.net === 'deaf' && op !== 'read'){ dev.closed = true; return new Promise(()=>{}); } return r; }; // deaf: it lands, the tab is gone before the answer
    return {rpc: (name, a)=> go('rpc:' + name, ()=> bank.claims[a.p_session] || {data: {paid: false, why: 'no rule'}, error: null}),
      from: t=>{ let q = {eq: {}}; const api = {select(){ q.op = q.op || 'read'; return api; }, order(){ return api; }, eq(k, v){ q.eq[k] = v; return api; }, maybeSingle(){ return api; }, update(o){ q.op = 'update'; q.o = o; return api; }, upsert(o){ q.op = 'upsert'; q.o = o; return api; },
        then: (a, b)=> (t !== 'player_currencies' ? Promise.resolve({data: [], error: null}) : go(q.op, ()=> q.op === 'read' ? {data: JSON.parse(JSON.stringify(bank.row)), error: null} : bank.write(JSON.parse(JSON.stringify(q.o)), q.eq.updated_at))).then(a, b)}; return api; }}; };
  return bank; }
// one page load on a device: the app's own wallet code over the device's storage
function makePage(bank, ls, uid){ const dev = {closed: false, ls, timers: []};
  const ctx = {console, Date, Math, JSON, Object, Array, Number, String, Set, Promise, isFinite, localStorage: ls, setTimeout: (f, ms)=>{ dev.timers.push([f, ms]); return 0; }, CURRENCY_META: {gold: {}, gems: {}, dust: {}, metal: {}}, KROONI_RETIRED: true, raidShardsClean: x=> Object.assign({}, x || {}),
    isSignedIn: ()=> true, cloudSyncSettled: ()=> true, settleRaidPoints(){}, deckSyncPull: async ()=> true, rpcMissing: ()=> false, matchState: null, TX: k=> k, showToast(){}};
  ctx.sbClient = bank.client(dev); vm.createContext(ctx);
  vm.runInContext(`var cloudUserId = '${uid || 'acct'}', cloudCopiesColumn = null, cloudCardAdmin = false, cloudCurPushInFlight = null, cloudCurPushQueued = null, cloudShardsColumn = null, cloudBlossomsColumn = null, cloudShardsHoldUntil = 0, fightRewardServerMissing = false, myUnlockedCardIds = new Set(), myCardLevels = {};\n`
    + ['loadCurrencies', 'saveCurrencies', 'grantCurrency', 'cloudBlossomsColumnMissing', 'cloudShardsColumnMissing', 'cloudShardsRefused', 'cloudPushCurrencies', 'cloudCardRows', 'cloudPullState', 'fightRewardBegin', 'fightGrant', 'fightRewardPayLocal', 'fightPayRead', 'fightPayPut', 'fightPayNote', 'fightPayResume'].map(fnSrc).join('\n')
    + '\n' + between('// WALLET_OPT2:BEGIN', '// WALLET_OPT2:END') + '\n' + line(/^const FIGHT_PAY_KEY = .*$/m) + '\nvar myCurrencies = loadCurrencies();', ctx);
  dev.ctx = ctx; dev.gold = ()=> ctx.myCurrencies.gold; dev.win = n=> ctx.grantCurrency('gold', n); dev.spend = n=>{ ctx.myCurrencies.gold -= n; ctx.saveCurrencies(); };
  dev.start = async ()=>{ const okPull = await ctx.cloudPullState(); if(okPull && !dev.closed){ ctx.cloudPushCurrencies(); if(ctx.fightPayResume) ctx.fightPayResume(); } await tick(40); return dev; };
  return dev; }
{
  const settle = ()=> tick(60);
  // no connection
  let bank = makeBank({gold: 100}), ls = store(), P = await makePage(bank, ls).start(); bank.net = 'off'; P.win(40); await settle();
  let Q = makePage(bank, ls); await Q.start(); ok(Q.gold() === 140, `2. won without a connection, the page opened again: still there (${Q.gold()})`);
  bank.net = 'ok'; Q = await makePage(bank, ls).start(); ok(Q.gold() === 140 && bank.row.gold === 140, `2. and with a connection it goes up at the next start (server ${bank.row.gold})`);
  bank.ops.length = 0; Q = await makePage(bank, ls).start(); Q.ctx.cloudPushCurrencies(); await settle(); ok(bank.ops.join() === 'read', `2. nothing changed: one read, no write (${bank.ops})`);
  // the tab closes with the write on its way
  bank = makeBank({gold: 100}); ls = store(); P = await makePage(bank, ls).start(); bank.net = 'deaf'; P.win(40); await settle(); bank.net = 'ok';
  Q = await makePage(bank, ls).start(); ok(bank.row.gold === 140 && Q.gold() === 140, `2. the tab closed before the answer, the write had landed: counted once (${Q.gold()} / server ${bank.row.gold})`);
  bank = makeBank({gold: 100}); ls = store(); P = await makePage(bank, ls).start(); bank.net = 'off'; P.win(40); P.spend(30); await settle(); bank.net = 'ok';
  Q = await makePage(bank, ls).start(); ok(Q.gold() === 110 && bank.row.gold === 110, `2. it had not landed: won 40 and spent 30 both count (${Q.gold()} / ${bank.row.gold})`);
  // two devices open at once
  bank = makeBank({gold: 100}); const A = await makePage(bank, store()).start(), B = await makePage(bank, store()).start(); A.win(50); await settle(); B.win(10); await settle();
  ok(bank.row.gold === 160 && B.gold() === 160, `2. two devices win at once: both gains stay (server ${bank.row.gold}, B ${B.gold()})`); A.spend(20); await settle(); ok(bank.row.gold === 140 && A.gold() === 140, `2. and a price paid on the first is taken once (${bank.row.gold})`);
  bank = makeBank({gold: 100}); ls = store(); P = await makePage(bank, ls).start(); bank.net = 'deaf'; P.spend(30); await settle(); bank.net = 'ok'; const N = await makePage(bank, store()).start(); N.win(5); await settle();
  Q = await makePage(bank, ls).start(); ok(Q.gold() === 75 && bank.row.gold === 75, `2. a price whose answer never came, then another device's save: taken once, not twice (${Q.gold()} / ${bank.row.gold})`);
  bank = makeBank({gold: 100, raid_shards: {goliath: 12}}); ls = store(); P = await makePage(bank, ls).start(); bank.net = 'off'; P.ctx.myCurrencies.raidShards = {goliath: 17}; P.ctx.myCurrencies.raidPoints = 1; P.ctx.saveCurrencies(); await settle(); bank.net = 'ok';
  Q = await makePage(bank, ls).start(); ok(bank.row.raid_shards.goliath === 17 && Q.ctx.myCurrencies.raidShards.goliath === 17 && bank.row.raid_points === 1, `2. trophy shards won and Raid Tickets spent offline count too (${JSON.stringify(bank.row.raid_shards)}, ${bank.row.raid_points})`);
  // more than one write may carry; numbers no play explains
  bank = makeBank({gold: 100}); ls = store(); P = await makePage(bank, ls).start(); bank.net = 'off'; P.win(1500); P.win(1500); P.win(1500); await settle(); bank.net = 'ok';
  Q = await makePage(bank, ls).start(); await settle(); ok(bank.row.gold === 4600 && Q.gold() === 4600, `2. 4,500 Leaves won offline go up in steps the server allows (${bank.row.gold})`);
  { const w = JSON.parse(ls.getItem('bramblewood_arena_currencies')); w.gold = 1e6; ls.setItem('bramblewood_arena_currencies', JSON.stringify(w)); Q = await makePage(bank, ls).start(); ok(Q.gold() === 4600 && bank.row.gold === 4600, `2. an edited wallet (a million): the server's counts, as before (${Q.gold()})`); }
  // another account on this browser; a sale the server booked itself
  bank.row.profile_id = 'other'; bank.row.gold = 7; Q = await makePage(bank, ls, 'other').start(); ok(Q.gold() === 7 && bank.row.gold === 7, '2. another account signs in here: its own wallet, nothing carried over');
  bank = makeBank({gold: 100}); ls = store(); P = await makePage(bank, ls).start(); if(P.ctx.walletServerMoved){ bank.row.gold += 28; bank.row.updated_at = '2026-12-31T01:00:00+00:00'; P.ctx.walletServerMoved('gold', 28); P.win(28); await settle(); }
  Q = await makePage(bank, ls).start(); ok(Q.gold() === 128 && bank.row.gold === 128, `2. a sale booked by the server counts once (${Q.gold()} / ${bank.row.gold})`);

  // a win's pay: the tab closes before the server answered
  const win = p=>{ const m = {fightSession: 's1'}; p.ctx.m = m; p.ctx.fightRewardBegin(m, true); p.ctx.fightGrant(m, 'gold', 25); p.ctx.fightGrant(m, 'dust', 4); return m; };
  const later = l=>{ const k = 'bw_fight_pay_v1', v = JSON.parse(l.getItem(k) || '{}'); Object.values(v).forEach(e=>{ e.at -= 20000; }); if(Object.keys(v).length) l.setItem(k, JSON.stringify(v)); };
  bank = makeBank({gold: 100}); ls = store(); P = await makePage(bank, ls).start(); win(P); later(ls); // the tab closes here
  Q = await makePage(bank, ls).start(); ok(Q.gold() === 125 && Q.ctx.myCurrencies.dust === 4 && bank.row.gold === 125, `2. a win, the tab closed at once: its Leaves and Dust are paid at the next start (${Q.gold()}, ${Q.ctx.myCurrencies.dust})`);
  Q = await makePage(bank, ls).start(); ok(Q.gold() === 125, '2. and not again at the one after');
  ls = store(); bank = makeBank({gold: 100}); P = await makePage(bank, ls).start(); win(P); later(ls); bank.row.gold = 130; bank.row.updated_at = '2026-12-31T02:00:00+00:00'; bank.claims.s1 = {data: {decided: true, paid: true, already: true, gold: 30}, error: null};
  Q = await makePage(bank, ls).start(); ok(Q.gold() === 130, `2. the server had paid that fight itself: not paid twice (${Q.gold()})`);
  ls = store(); bank = makeBank({gold: 100}); P = await makePage(bank, ls).start(); win(P); later(ls); bank.net = 'off'; await makePage(bank, ls).start(); bank.net = 'ok'; Q = await makePage(bank, ls).start(); ok(Q.gold() === 125, `2. no connection at that start: it waits for the next (${Q.gold()})`);
  ls = store(); bank = makeBank({gold: 100}); P = await makePage(bank, ls).start(); const m = win(P); if(P.ctx.fightPayResume) await P.ctx.fightPayResume(); P.ctx.fightRewardPayLocal(m); await settle(); Q = await makePage(bank, ls).start(); ok(P.gold() === 125 && Q.gold() === 125, `2. the page that won settles it itself: once (${P.gold()}, then ${Q.gold()})`);

  // a new card won without a connection
  const cloud = makeCloud(), C = makeDevice(cloud, {copies: {x: [cp('a1', 5)]}}); await C.pull(); await C.push(); cloud.offline = true; C.add('y', {uid: 'n1'}); await C.push(); cloud.offline = false;
  const D = makeDevice(cloud, {storage: C.ctx.localStorage, fromStorage: true}); await D.pull(); ok(D.ctx.myUnlockedCardIds.has('y') && D.uids('y') === 'n1', '2. a new card won without a connection is still owned after the next start'); await D.push(); ok(cloud.rows.some(r=> r.card_id === 'y'), '2. and goes up');
  cloud.rows = cloud.rows.filter(r=> r.card_id !== 'y'); const E = makeDevice(cloud, {storage: C.ctx.localStorage, fromStorage: true}); await E.pull(); ok(!E.ctx.myUnlockedCardIds.has('y'), '2. a card the server had and has no more (a full reset elsewhere) goes here too');

  // a write under way when the tab closes
  const sent = [], win0 = {}, fx = {URL, Blob, Promise, Date, Object, window: win0, fetch: (u, i)=>{ sent.push(i || {}); return new Promise(()=>{}); }}; vm.createContext(fx); vm.runInContext(fnSrc('ui17Net') + fnSrc('ui17CountingFetch') + '\nthis.f = ui17CountingFetch;', fx);
  const U = 'https://x.supabase.co', post = (p, n0)=> fx.f(U + p, {method: 'POST', body: 'x'.repeat(n0)});
  post('/rest/v1/player_currencies', 300); post('/rest/v1/rpc/progress_patch_v2', 40000); post('/rest/v1/a', 30000); fx.f(U + '/rest/v1/b', {method: 'GET'}); post('/auth/v1/token', 90);
  ok(sent.map(i=> !!i.keepalive).join() === 'true,true,false,false,false', '2. small saves outlive the tab, 60 KB at a time (the browser\'s limit); reads and the sign-in\'s own calls do not (' + sent.map(i=> !!i.keepalive) + ')');
  ok(/addEventListener\('storage', e=>\{ if\(e\.key !== 'bramblewood_arena_currencies'[^\n]*myCurrencies = loadCurrencies\(\)/.test(src), '2. the tabs of one browser share the wallet');
  ok(/addEventListener\('pagehide', \(\)=>\{ try\{ livePushProgress\(false\); cloudPushCurrencies\(\);/.test(src) && /if\(document\.hidden\)\{ livePushProgress\(false\); cloudPushCurrencies\(\); \}/.test(src) && /addEventListener\('online', \(\)=>\{ try\{ cloudPushCurrencies\(\); cloudPushCardLevels\(\); livePushProgress\(false\);/.test(src), '2. hiding, closing and coming back online send what waits');
}
console.log(`opt2b: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
