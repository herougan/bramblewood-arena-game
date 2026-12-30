#!/usr/bin/env node
// Package OPT2 part B (2026-12-31): what must never be lost, and how often the game asks the server. The app's real sync code on fake devices
// against a fake cloud (tests/sync2-2026-12-15.js's harness; no network). BW_APP_SRC=<file> runs it on another arena_app.js (the fail-before check).
//   1. an account with more cards than the API answers at once (1,000 rows): every card arrives; a page cut short or a failed page changes nothing
//   2. the wallet: this device's counts only when it is certain, else the server's; never paid twice, never a sale or a reset undone, one device keeps what it won
//      through a closed tab or a lost connection. Cases 1 to 8 are the review of bf6ffddab (BW_APP_SRC=<that file> fails them)
//   3. a win's pay (one note, whoever pays takes it away first), a new card, a save under way when the tab closes (real browser: tests/e2e/opt2_leave_2026_12_31.js)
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
// ======================= 2. the wallet =======================
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ if(src[k] === '{') d++; else if(src[k] === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const line = re=> (src.match(re) || [''])[0], tick = async (k = 12)=>{ for(let i = 0; i < k; i++) await new Promise(r=> setImmediate(r)); }, settle = ()=> tick(90), clone = v=> JSON.parse(JSON.stringify(v)), T = t=> String(t).replace(/(Z|\+00:00)$/, '');
// a browser's storage, shared by its tabs (a tab hears of another's save; a frozen one does not). full: it takes nothing any more (or not this key)
const store = ()=>{ const m = new Map(), tabs = [], s = {m, tabs, full: false, getItem: k=> m.has(k) ? m.get(k) : null, removeItem: k=>{ m.delete(k); }, key: i=> Array.from(m.keys())[i], get length(){ return m.size; }};
  s.of = tab=> ({getItem: s.getItem, removeItem: s.removeItem, key: s.key, get length(){ return m.size; }, setItem(k, v){ if(s.full === true || s.full === k) throw new Error('QuotaExceededError'); if(m.get(k) === String(v)) return; m.set(k, String(v)); tabs.forEach(t=>{ if(t !== tab && !t.frozen && !t.closed) setImmediate(()=> (t.on.storage || []).forEach(f=> f({key: k, newValue: String(v)}))); }); }});
  return s; };
// the server's wallet row and its guard (2,000 Leaves, 200 Gold Leaves, 2,000 Dust, 50 Metal a write at most, or the whole row is refused); a write that names no time leaves updated_at as it is; the server's own bookings move it
function makeBank(row){ let clock = 0; const bank = {row: Object.assign({profile_id: 'acct', gems: 10, dust: 0, metal: 0, raid_points: 3, raid_points_updated_at: '2026-12-01T00:00:00+00:00', blossoms: 0, raid_shards: {}, updated_at: '2026-12-01T00:00:00+00:00'}, row), ops: [], net: 'ok', late: [], rules: false, paid: {}, handed: {}, sale: 0};
  bank.book = n=>{ bank.row.gold += n; bank.row.updated_at = '2026-12-31T00:00:00.' + String(++clock).padStart(6, '0') + '+00:00'; };
  bank.write = (o, cond, op)=>{ if(op === 'ignore') return {data: [], error: null}; if(cond && T(cond) !== T(bank.row.updated_at)) return {data: [], error: null};
    if(bank.fail) return {data: null, error: bank.fail}; const CAP = {gold: 2000, gems: 200, dust: 2000, metal: 50, blossoms: 2000}; if(!bank.admin && Object.keys(CAP).some(k=> o[k] - bank.row[k] > CAP[k])) return {data: null, error: {code: '22023', message: 'currency change too large'}}; Object.assign(bank.row, o); bank.row.updated_at = T(bank.row.updated_at) + '+00:00'; return {data: [{updated_at: bank.row.updated_at}], error: null}; };
  const RPC = {submit_fight: a=>{ if(bank.handed[a.p_session]) return 'rejected: already handed in'; bank.handed[a.p_session] = 1; return 'accepted'; },
    claim_fight_reward: a=>{ if(!bank.rules || !bank.handed[a.p_session]) return {paid: false, why: 'no rule'}; const was = bank.paid[a.p_session]; if(!was){ bank.paid[a.p_session] = 30; bank.book(30); } return {decided: true, paid: true, gold: 30, already: !!was}; },
    claim_market_proceeds: ()=>{ const n = bank.sale; bank.sale = 0; if(n) bank.book(n); return n ? [{price: n, currency: 'gold', card_id: 'x'}] : []; }, buy_listing_v2: ()=>{ bank.book(-50); return {id: 1}; }};
  const DOWN = {data: null, error: {message: 'TypeError: Failed to fetch', code: ''}};
  bank.client = tab=>{ const go = async (op, f)=>{ bank.ops.push(op); const write = !/^read|rpc/.test(op); await tick(2); if(bank.net === 'off') return DOWN; if(write && bank.net === 'slow'){ bank.late.push(f); return new Promise(()=>{}); } // slow: it is still on its way when the page is gone
      if(tab.hold && op === tab.hold) await tab.gate; const r = f(); await tick(2); if(tab.heard && op === tab.heard) await tab.gate; if((write && bank.net === 'deaf') || (tab.deafTo && op === tab.deafTo)) return tab.closing ? new Promise(()=>{}) : DOWN; return r; }; // deaf: it lands, nobody hears the answer
    return {rpc: (name, a)=> go('rpc:' + name, ()=> RPC[name] ? {data: RPC[name](a), error: null} : {data: null, error: {code: 'PGRST202', message: 'missing'}}),
      from: t=>{ const q = {eq: {}}, api = {select(c){ q.op = q.op || 'read'; q.cols = c; return api; }, order(){ return api; }, gte(){ return api; }, eq(k, v){ q.eq[k] = v; return api; }, maybeSingle(){ return api; }, update(o){ q.op = 'update'; q.o = clone(o); return api; }, upsert(o, x){ q.op = x && x.ignoreDuplicates ? 'ignore' : 'upsert'; q.o = clone(o); return api; }, delete(){ q.op = 'delete'; return api; },
        then: (a, b)=> (t === 'profiles' && q.op === 'update' ? go('read', ()=> ({data: {id: 'acct', wallet: q.cols && !/player_currencies\(\*\)/.test(q.cols) ? {updated_at: bank.row.updated_at} : clone(bank.row), decks: []}, error: null})) : t !== 'player_currencies' ? Promise.resolve({data: [], error: null}) : go(q.op, ()=> q.op === 'read' ? {data: clone(bank.row), error: null} : bank.write(q.o, q.eq.updated_at, q.op))).then(a, b)}; return api; }}; };
  return bank; }
const APP = ['loadCurrencies', 'saveCurrencies', 'grantCurrency', 'cloudBlossomsColumnMissing', 'cloudShardsColumnMissing', 'cloudShardsRefused', 'cloudPushCurrencies', 'cloudCardRows', 'cloudPullState', 'cloudSignOut', 'signOutAndSwitch', 'rpcV2', 'marketClaimProceeds', 'ui17ResetKeys', 'ui17CloudReset', 'ui17LocalReset', 'ui17FullReset',
  'handInFight', 'fightRewardBegin', 'fightGrant', 'fightRewardPayLocal', 'settleFightReward', 'fightPayRead', 'fightPayPut', 'fightPayNote', 'fightPayTake', 'fightPayResume', 'prefetchFightTicket'].map(fnSrc).join('\n') + '\n' + between('// WALLET_OPT2:BEGIN', '// WALLET_OPT2:END') + '\nvar cloudOwnProfileRead = null;\n' + between('// CLOUD_READS:BEGIN', '// CLOUD_READS:END') + '\n'
  + [/^const FIGHT_PAY_KEY = .*$/m, /^const fightPaid = .*$/m, /^const DEVICE_SETTING_KEYS = .*$/m, /^const UI17_NEW_CURRENCIES = .*$/m, /^const UI17_RESET_KEEP = .*$/m, /^const UI17_RESET_NOTE_KEY = .*$/m, /^const PROGRESS_SHRINK_OK_KEY = .*$/m].map(line).join('\n') + '\nvar myCurrencies = loadCurrencies();\n'
  + (between('try{ walletTab = localStorage.getItem(WALLET_TEXT_KEY)', 'walletRead(); });\n') || between('try{ walletTab = localStorage.getItem(WALLET_TEXT_KEY)', 'walletFresh());\n')) + '\n' + (src.match(/^if\(typeof window !== 'undefined' && window\.addEventListener\) window\.addEventListener\('storage'[^\n]*$/gm) || []).join('\n') + '\n' + (src.match(/^window\.addEventListener\('(?:pagehide|online)', \(\)=>\{ try\{ (?:livePush|cloudPush)[^\n]*$/gm) || []).join('\n');
let clockAt = Date.now();
// one tab: the app's own wallet, market, fight-pay, sign-out and reset code over the browser's storage
function makePage(bank, ls, uid){ const tab = {on: {}, timers: [], closed: false, frozen: false, reloads: 0}; ls.tabs.push(tab);
  class D extends Date { constructor(...a){ super(...(a.length ? a : [clockAt])); } static now(){ return clockAt; } }
  const L = ls.of(tab), on = (k, f)=> (tab.on[k] = tab.on[k] || []).push(f), ctx = {console, Date: D, Math, JSON, Object, Array, Number, String, Set, Map, Promise, isFinite, RegExp, setImmediate, localStorage: L, sessionStorage: {clear(){}}, window: {addEventListener: on}, document: {hidden: false, addEventListener: on}, location: {reload: ()=>{ tab.reloads++; tab.close(); }},
    setTimeout: (f, ms)=>{ tab.timers.push({f, ms}); return 0; }, CURRENCY_META: {gold: {}, gems: {}, dust: {}, metal: {}}, KROONI_RETIRED: true, raidShardsClean: x=> Object.assign({}, x || {}), Registry: {card: ()=> null}, marketNet: n=> n,
    settleRaidPoints(){}, deckSyncPull: async ()=> true, matchState: null, TX: k=> k, showToast(){}, livePushProgress(){}, cloudPushCardLevels(){}, cloudPushDecks(){}, resetCloudIdentity(){ ctx.cloudUserId = null; }, refreshAuthGateUI(){}, currentCardDataHash: ()=> 'h', currentMatchSeed: 1, adminAllowed: ()=> true, adminModeEnabled: false, ADMIN_MODE_KEY: 'a', UI17_INF_ENERGY_KEY: 'bramblewood_inf', cheat2Rebase(){},
    rpcMissing: e=> !!e && e.code === 'PGRST202'};
  ctx.sbClient = Object.assign(bank.client(tab), {auth: {signOut: async ()=> ({})}}); vm.createContext(ctx);
  vm.runInContext(`var cloudUserId = '${uid || 'acct'}', cloudSyncSettledUid = null, cloudCopiesColumn = null, cloudCardAdmin = false, Social = {}, cloudCurPushInFlight = null, cloudCurPushQueued = null, cloudShardsColumn = null, cloudBlossomsColumn = null, cloudShardsHoldUntil = 0, fightRewardServerMissing = false, marketV2Missing = false, myUnlockedCardIds = new Set(), myCardLevels = {};
    const fightTickets = {}; function publicDeck(){ return {}; } var myDeckCounts = {}; function armOnFrames(f){ f(); }
    function isSignedIn(){ return !!cloudUserId; } function cloudSyncSettled(){ return !!cloudUserId && cloudSyncSettledUid === cloudUserId; }\n` + APP, ctx);
  tab.ctx = ctx; tab.gold = ()=> ctx.myCurrencies.gold; tab.win = n=>{ ctx.myCurrencies; ctx.grantCurrency('gold', n); }; tab.fire = (k, e)=> (tab.on[k] || []).forEach(f=> f(e || {})); tab.runTimers = ()=>{ const t = tab.timers.splice(0); t.forEach(x=> x.f()); };
  tab.start = async ()=>{ const okPull = await ctx.cloudPullState(); if(okPull){ ctx.cloudSyncSettledUid = ctx.cloudUserId; ctx.cloudPushCurrencies(); if(ctx.fightPayResume) ctx.fightPayResume(); } await settle(); return tab; };
  tab.close = ()=>{ if(tab.closed) return; tab.closing = true; tab.fire('pagehide'); tab.closed = true; };
  tab.fight = id=>{ const m = {fightSession: id, winner: 1, round: 5, players: {1: {hq: {hp: 1}}, 2: {hq: {hp: 0}}}}; ctx.fightRewardBegin(m, true); ctx.fightGrant(m, 'gold', 25); return m; };
  return tab; }
const open = (bank, ls, uid)=> makePage(bank, ls, uid).start(), is = (what, bank, tab, want, server)=> ok(tab.gold() === want && bank.row.gold === (server == null ? want : server), `2. ${what}: ${tab.gold()} here, ${bank.row.gold} on the server`);
const spare = {catch: async (what, f)=>{ try{ await f(); }catch(e){ ok(false, `2. ${what}: ${e.message}`); } }};
{
  let bank, ls, P, Q; const fresh = async g=>{ bank = makeBank({gold: g == null ? 100 : g}); ls = store(); P = await open(bank, ls); };
  // the promise: one device keeps what it won
  await fresh(); bank.net = 'slow'; P.win(40); P.close(); await settle(); bank.net = 'ok'; bank.late.forEach(f=> f()); Q = await open(bank, ls); is('a win, the tab closed at once, the save landed after it', bank, Q, 140);
  await fresh(); bank.net = 'off'; P.win(40); await settle(); P.close(); Q = await open(bank, ls); ok(Q.gold() === 140, `2. won without a connection, opened again without one: still there (${Q.gold()})`); Q.close(); bank.net = 'ok'; Q = await open(bank, ls); is('and with a connection it goes up', bank, Q, 140);
  await fresh(); bank.net = 'off'; P.win(40); P.ctx.myCurrencies.gold -= 30; P.ctx.saveCurrencies(); await settle(); P.close(); bank.net = 'ok'; Q = await open(bank, ls); is('won 40 and spent 30 without a connection', bank, Q, 110);
  bank.ops.length = 0; Q.close(); Q = await open(bank, ls); Q.ctx.cloudPushCurrencies(); await settle(); ok(bank.ops.join() === 'read', `2. nothing changed: one read, no write (${bank.ops})`);
  // 1. the answer lost, then another device
  await fresh(); bank.net = 'deaf'; P.closing = true; P.win(40); await settle(); P.close(); bank.net = 'ok'; { const B = await open(bank, store()); B.win(5); await settle(); is('1. A\'s win landed unheard, B won 5', bank, B, 145); } Q = await open(bank, ls); is('1. A opened again: its 40 once', bank, Q, 145);
  await fresh(); bank.row.raid_shards = {goliath: 2}; Q = await open(bank, ls); bank.net = 'deaf'; Q.ctx.myCurrencies.raidShards = {goliath: 9}; Q.ctx.saveCurrencies(); await settle(); Q.close(); await settle(); bank.net = 'ok'; { const B = await open(bank, store()); B.ctx.myCurrencies.raidShards = {goliath: 10}; B.ctx.saveCurrencies(); await settle(); } Q = await open(bank, ls); ok(Q.ctx.myCurrencies.raidShards.goliath === 10 && bank.row.raid_shards.goliath === 10, `2. 1. trophy shards the same: ${Q.ctx.myCurrencies.raidShards.goliath}, ${bank.row.raid_shards.goliath}`);
  // 2. a reload overtakes the closing write
  await fresh(); bank.net = 'slow'; P.win(40); P.close(); await settle(); bank.net = 'ok'; Q = makePage(bank, ls); { const pull = Q.ctx.cloudPullState(); await pull; bank.late.splice(0).forEach(f=> f()); Q.ctx.cloudSyncSettledUid = 'acct'; Q.ctx.cloudPushCurrencies(); await settle(); } is('2. F5 right after a win: the new page read before the old page\'s save landed', bank, Q, 140); Q.win(1); await settle(); is('2. and the next Leaf', bank, Q, 141);
  // 3. the server books a sale while a save is under way
  await fresh(); bank.sale = 28; P.win(10); { const c = P.ctx.marketClaimProceeds(); await c; await settle(); } is('3. won 10, a sale of 28 booked by the server meanwhile', bank, P, 138); P.win(1); await settle(); is('3. and the next Leaf', bank, P, 139);
  await fresh(); await spare.catch('3. a purchase', async ()=>{ if(P.ctx.walletBooked) await P.ctx.walletBooked(()=> P.ctx.rpcV2('buy_listing', {p_id: 1}), r=> !r.error); else { P.win(10); await P.ctx.rpcV2('buy_listing', {p_id: 1}); P.ctx.walletServerMoved('gold', -50); P.ctx.myCurrencies.gold -= 50; P.ctx.saveCurrencies(); P.ctx.myCurrencies.gold -= 10; P.ctx.saveCurrencies(); } await settle(); is('3. a purchase of 50 is charged once', bank, P, 50); });
  ok(/const buy = \(\)=> walletBooked\(\(\)=> rpcV2\('buy_listing'/.test(src) && !/\(myCurrencies\[l\.currency\]\|\|0\) - l\.price/.test(src), '2. 3. the market takes nothing off by itself: the server\'s wallet is read after a purchase');
  // 4. two tabs of one browser come back online
  await fresh(); { const P2 = await open(bank, ls); bank.net = 'off'; P.win(40); await settle(); bank.net = 'ok'; let go; P2.hold = 'update'; P2.gate = new Promise(x=> go = x); P2.fire('online'); await tick(4); P.fire('online'); await settle(); go(); await settle(); is('4. two tabs, both send when the connection is back', bank, P, 140); is('4. (the other tab)', bank, P2, 140); }
  await fresh(); { const P2 = await open(bank, ls); P2.frozen = true; P.win(40); await settle(); P2.frozen = false; P2.win(5); await settle(); is('4. a tab that slept through a win grants onto the wallet as it is', bank, P2, 145); }
  // 5. a win is paid once: see section 3
  // 6. a full reset
  await fresh(5000); bank.admin = true; await spare.catch('6. the full reset', async ()=>{ await P.ctx.ui17FullReset(); await settle(); ok(P.reloads === 1 && bank.row.gold === (JSON.parse(JSON.stringify(vm.runInContext('UI17_NEW_CURRENCIES', P.ctx))).gold), `2. 6. a full reset stays: the closing page does not write the old wallet back (${bank.row.gold})`); });
  await fresh(5000); bank.admin = true; { const B = await open(bank, store()); await spare.catch('6. reset, other device', async ()=>{ B.ctx.myCurrencies.raidShards = {goliath: 9}; B.ctx.saveCurrencies(); await settle(); await P.ctx.ui17FullReset(); await settle(); const after = bank.row.gold; B.win(5); await settle(); is('6. nor does another device\'s next win', bank, B, after); B.win(1); await settle(); ok(JSON.stringify([bank.row.raid_shards, B.ctx.myCurrencies.raidShards]) === '[{},{}]', `2. 6. trophy shards included (${JSON.stringify(bank.row.raid_shards)})`); }); }
  // 7. an old or missing wallet on the device never lowers the server's
  for(const what of ['bramblewood_arena_currencies', true]){ await fresh(); ls.full = what; P.win(1040); await settle(); P.win(2); await settle(); P.close(); ls.full = false; Q = await open(bank, ls); is(`7. the storage took ${what === true ? 'nothing' : 'the record but not the wallet'}: the server\'s wallet`, bank, Q, 1142); }
  await fresh(5005); P.win(1); await settle(); P.close(); ls.removeItem('bramblewood_arena_currencies'); Q = await open(bank, ls); is('7. the wallet\'s key is gone, the record is not', bank, Q, 5006);
  // 8. an edited wallet, another account, a sign-out
  await fresh(); P.close(); { const w = JSON.parse(ls.getItem('bramblewood_arena_currencies')); w.gold = 9000; ls.of({}).setItem('bramblewood_arena_currencies', JSON.stringify(w)); } Q = await open(bank, ls); is('8. an edited wallet: refused whole', bank, Q, 100);
  await fresh(); P.ctx.myCurrencies.gold = 9000; P.ctx.saveCurrencies(); await settle(); ok(bank.row.gold === 100, `2. 8. edited in the running page: the server takes none of it (${bank.row.gold})`); P.close(); Q = await open(bank, ls); is('8. and it is gone at the next start', bank, Q, 100);
  await fresh(); bank.net = 'slow'; P.win(40); await settle(); bank.net = 'ok'; bank.late.splice(0).forEach(f=> f()); P.ctx.cloudCurPushInFlight = null; P.win(3); { const out = P.ctx.signOutAndSwitch(); await settle(); P.runTimers(); await out; await settle(); } Q = await open(bank, ls); is('8. switching accounts sends the unsent wallet first', bank, Q, 143);
  await fresh(); bank.row.profile_id = 'other'; bank.row.gold = 7; Q = await open(bank, ls, 'other'); is('another account signs in here: its own wallet', bank, Q, 7);
  // chosen losses, never a double: two devices at once
  await fresh(); { const B = await open(bank, store()); P.win(50); await settle(); B.win(10); await settle(); is('two devices at once: B\'s first win after A\'s gives way to the server\'s number (a loss, chosen)', bank, B, 150); B.win(10); await settle(); is('and from then on it is in step', bank, B, 160);
    if(P.ctx.walletRead){ await P.ctx.walletRead(); await settle(); P.win(1); await settle(); is('A comes back to its tab: the look (tests/opt2c) has it read first, and it wins on from there', bank, P, 161); } }
}

// the re-check of 3b66752dd (BW_APP_SRC=<that file> fails each)
{
  let bank, ls, P, Q; const fresh = async g=>{ clockAt = Date.now(); bank = makeBank({gold: g == null ? 100 : g}); ls = store(); P = await open(bank, ls); };
  await fresh(); bank.net = 'deaf'; P.win(40); await settle(); bank.net = 'off'; for(let i = 0; i < 8; i++){ P.win(25); await settle(); } bank.net = 'ok'; P.fire('online'); await settle(); is('r1. a save landed unheard, then eight wins without a connection, the page open all the time', bank, P, 340); P.close(); Q = await open(bank, ls); is('r1. and after a new start', bank, Q, 340);
  for(const [code, msg] of [['57014', 'canceling statement due to statement timeout'], ['42501', 'permission denied for table player_currencies']]){ await fresh(); bank.fail = {code, message: msg}; P.win(40); await settle(); bank.fail = null; P.close(); Q = await open(bank, ls); is(`r3. the database gave up on a save (${code}): no refusal, the win stays`, bank, Q, 140); }
  await fresh(1500); bank.admin = true; bank.net = 'slow'; P.win(40); await settle(); bank.net = 'ok'; { let done = false; const f = P.ctx.ui17FullReset().then(()=>{ done = true; }); await settle(); P.runTimers(); await settle(); ok(done && P.reloads === 1 && bank.row.gold === 200, `2. r4. a full reset does not wait for a save that never answers (${done}, ${bank.row.gold})`); }
  // fourth review: an older version of the game writes the wallet without its time
  await fresh(); bank.row.gold += 100; clockAt += 61000; P.fire('focus'); await settle(); P.win(5); await settle(); is('r6. an older version won 100 meanwhile, the time as it was: focus, then a win of 5', bank, P, 205); clockAt = Date.now();
  await fresh(); P.ctx.grantCurrency('dust', 2690); P.win(15); await settle(); ok(bank.row.dust === 2690 && bank.row.gold === 115 && P.ctx.myCurrencies.dust === 2690, `2. r5. a Legendary melted for 2,690 Dust: it all goes up, and the Leaves with it (${bank.row.dust}, ${bank.row.gold})`);
  await fresh(); P.ctx.grantCurrency('metal', 120); P.ctx.grantCurrency('gems', 450); await settle(); ok(bank.row.metal === 120 && bank.row.gems === 460, `2. r5. 120 Metal and 450 Gold Leaves the same (${bank.row.metal}, ${bank.row.gems})`);
  await fresh(); bank.net = 'off'; for(let i = 0; i < 3; i++) P.win(1500); await settle(); P.close(); bank.net = 'ok'; Q = await open(bank, ls); is('r5. 4,500 Leaves won without a connection go up at the next start', bank, Q, 4600);
  await fresh(); bank.net = 'off'; for(let i = 0; i < 4; i++) P.win(1500); await settle(); bank.net = 'ok'; P.fire('online'); for(let k = 0; k < 90 && bank.row.gold < 2000; k++) await tick(1); P.close(); P.frozen = true; const mid = bank.row.gold; Q = await open(bank, ls); is(`r5. the tab closed between two steps (at ${mid})`, bank, Q, 6100);
  // third review: what was granted while a save was out is still granted
  { const melt = ()=> P.ctx.grantCurrency('dust', 2690), all = async (what, dust, gold)=>{ await settle(); const d = P.ctx.myCurrencies.dust; P.close(); Q = await open(bank, ls); ok(d === dust && Q.ctx.myCurrencies.dust === dust && bank.row.dust === dust && Q.gold() === gold && bank.row.gold === gold, `2. r5. ${what}: ${bank.row.dust} Dust (true ${dust}) and ${bank.row.gold} Leaves (true ${gold}) at the next start`); };
    const during = async f=>{ let go; P.gate = new Promise(r=> go = r); P.hold = 'update'; await f(); await settle(); P.hold = null; go(); await settle(); };
    await fresh(); await during(async ()=>{ P.win(5); await settle(); melt(); }); await all('won 5, a Legendary melted while that save was out', 2690, 105);
    await fresh(); await during(async ()=>{ melt(); await settle(); melt(); }); await all('two melted close together', 5380, 100);
    await fresh(); await during(async ()=>{ melt(); await settle(); melt(); P.win(2500); }); P.win(7); melt(); await all('three, and 2,507 Leaves', 8070, 2607);
    await fresh(); bank.net = 'deaf'; P.closing = true; P.win(5); await settle(); P.closing = false; bank.net = 'ok'; melt(); await all('the answer of the first never came', 2690, 105); }
  await fresh(); P.ctx.myCurrencies.dust = 1900; P.ctx.myCurrencies.gold = 9000; P.ctx.saveCurrencies(); await settle(); ok(bank.row.gold === 100 && bank.row.dust === 0, `2. r5. a sum nobody granted is refused whole, step or no step (${bank.row.gold})`);
  for(const how of ['focus', 'a fight picked']){ await fresh(); const B = await open(bank, store()); P.win(1); await settle(); clockAt += 61000; if(how === 'focus') B.fire('focus'); else B.ctx.prefetchFightTicket('conquest', 'm1:1-1'); await settle(); bank.net = 'off'; for(let i = 0; i < 10; i++) B.win(30); await settle(); bank.net = 'ok'; B.fire('online'); await settle(); is(`r6. another device won 1; ${how} a minute later, then ten wins offline`, bank, B, 401); }
  ok(/function switchTab\(tab, covered\)\{\n\s*walletFresh\(\);/.test(src), '2. r6. and on opening any page (Shop, Forge, Play)');
  await fresh(); { let go; const P2 = makePage(bank, ls); P2.gate = new Promise(x=> go = x); P2.heard = 'read'; const st = P2.start(); await tick(8); P.win(40); await settle(); P2.heard = null; go(); await st; await settle(); is('r8. a tab opened during a win, its answer older than the win', bank, P2, 140); is('r8. (the tab that won)', bank, P, 140); }
}

// any order of wins, closed tabs, lost answers, late landings, sales and devices (seeded): never more than was won; one device alone: exactly what was won
{
  let seed = 7; const rnd = ()=>{ seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a=> a[Math.floor(rnd() * a.length)];
  let over = [], lost = [], runs = +process.env.OPT2B_RUNS || 60;
  for(let run = 0; run < runs; run++){
    const alone = run % 2 === 0, bank = makeBank({gold: 100}), devs = (alone ? [1] : [1, 2]).map(()=> ({ls: store(), tabs: []})), log = []; let total = 100;
    for(const d of devs) d.tabs.push(await open(bank, d.ls));
    for(let i = 0; i < 14; i++){ const d = pick(devs), act = pick(alone ? ['win', 'win', 'win', 'reopen', 'net', 'land', 'wait', 'online'] : ['win', 'win', 'win', 'reopen', 'net', 'land', 'wait', 'online', 'tab', 'sale', 'look']); log.push(act);
      const t = pick(d.tabs); if(act === 'win'){ const k = 1 + Math.floor(rnd() * 9); total += k; t.win(k); if(rnd() < .5) await tick(Math.floor(rnd() * 8)); }
      else if(act === 'reopen'){ d.tabs.forEach(x=> x.close()); if(rnd() < .5) await tick(Math.floor(rnd() * 8)); d.tabs = [makePage(bank, d.ls)]; if(rnd() < .3) bank.late.splice(0).forEach(f=> f()); await d.tabs[0].start(); }
      else if(act === 'net') bank.net = log[log.length - 1] = pick(['ok', 'ok', 'off', 'slow', 'deaf']); else if(act === 'land') bank.late.splice(0).forEach(f=> f()); else if(act === 'wait') await settle(); else if(act === 'online') d.tabs.forEach(x=> x.fire('online'));
      else if(act === 'tab') d.tabs.push(await open(bank, d.ls)); else if(act === 'sale' && bank.net === 'ok'){ const k = 1 + Math.floor(rnd() * 9); total += k; bank.sale += k; t.ctx.marketClaimProceeds(); if(rnd() < .5) await settle(); t.runTimers(); } else if(act === 'look' && t.ctx.walletRead){ t.ctx.walletRead(); if(rnd() < .5) await settle(); t.runTimers(); }
      if(bank.row.gold > total) over.push(run + ': ' + log.join(' ')); }
    await settle(); bank.net = 'ok'; bank.late.splice(0).forEach(f=> f()); for(const d of devs){ d.tabs.forEach(x=> x.close()); await settle(); d.tabs = [await open(bank, d.ls)]; } if(bank.sale){ total -= bank.sale; }
    for(const d of devs) if(d.tabs[0].gold() > total) over.push(run + ' end: ' + log.join(' ')); if(bank.row.gold > total) over.push(run + ' end');
    if(alone && (bank.row.gold !== total || devs[0].tabs[0].gold() !== total)) lost.push(`${run}: ${bank.row.gold} / ${total}: ${log.join(' ')}`);
  }
  ok(!over.length, `2. ${runs} random stories: never more than was won ${over.slice(0, 2).join(' | ')}`); ok(!lost.length, `2. one device alone: nothing lost ${lost.slice(0, 3).join(' | ')}`);
}

// ======================= 3. a win's pay, a new card, a closing tab =======================
{
  const is3 = (what, bank, tab, want)=> ok(tab.gold() === want && bank.row.gold === want, `3. ${what}: ${tab.gold()} here, ${bank.row.gold} on the server`);
  let bank, ls, P, Q; const fresh = async rules=>{ clockAt = Date.now(); bank = makeBank({gold: 100}); bank.rules = !!rules; ls = store(); P = await open(bank, ls); };
  const again = async ()=>{ Q = makePage(bank, ls); await Q.start(); Q.runTimers(); await settle(); return Q; };
  await fresh(); { const m = P.fight('s1'); await P.ctx.handInFight(m); await settle(); is3('the usual win: the server has no rule for it, the browser pays', bank, P, 125); }
  await fresh(); P.fight('s1'); P.close(); await again(); is3('the tab closed at the win: paid at the next start', bank, Q, 125); Q.close(); await again(); is3('and not again', bank, Q, 125);
  await fresh(true); P.fight('s1'); P.close(); await again(); is3('the same where the server pays such fights: its 30, once', bank, Q, 130);
  // 5. a frozen tab thaws after another tab settled the win
  await fresh(); { const m = P.fight('s1'); P.frozen = true; clockAt += 20000; await again(); P.frozen = false; P.fire('storage', {key: 'bramblewood_arena_currencies', newValue: ls.getItem('bramblewood_arena_currencies')}); P.fire('visibilitychange'); P.runTimers(); await settle(); is3('5. a frozen tab thaws after another tab paid its win', bank, P, 125); if(m.fightReward) await P.ctx.handInFight(m); await settle(); is3('5. and hands it in late', bank, P, 125); }
  await fresh(true); { const m = P.fight('s1'); let go; P.gate = new Promise(r=> go = r); P.hold = 'rpc:claim_fight_reward'; const h = P.ctx.handInFight(m); await settle(); P.runTimers(); await settle(); go(); await h; await settle(); is3('5. the server paid and answers after the 10 s: once', bank, P, 130); }
  await fresh(true); { const m = P.fight('s1'); P.deafTo = 'rpc:claim_fight_reward'; await P.ctx.handInFight(m); P.deafTo = null; P.runTimers(); await settle(); P.runTimers(); await settle(); is3('5. the server paid, its answer was lost: asked again, once', bank, P, 130); }
  await fresh(); { const m = P.fight('s1'); bank.net = 'off'; await P.ctx.handInFight(m); await settle(); ok(P.gold() === 125, `3. no connection at the win: paid here at once (${P.gold()})`); bank.net = 'ok'; P.fire('online'); await settle(); is3('and it goes up with the connection', bank, P, 125); }
  await fresh(); { ls.full = 'bw_fight_pay_v1'; const m = P.fight('s1'); P.deafTo = 'rpc:claim_fight_reward'; await P.ctx.handInFight(m); P.deafTo = null; P.runTimers(); await settle(); P.runTimers(); await settle(); is3('r2. the storage takes no note and the answer is lost: paid all the same', bank, P, 125); }
  await fresh(true); { const m = P.fight('s1'); let go; P.gate = new Promise(r=> go = r); P.hold = 'update'; P.win(10); const h = P.ctx.handInFight(m); await settle(); go(); await h; await settle(); is3('r7. where the server pays fights: a win of 10 on its way is in before the 30 are booked', bank, P, 140); }
  // 8. a clock set back; a sign-out
  await fresh(); P.fight('s1'); P.close(); clockAt -= 30 * 864e5; await again(); ok(Q.timers.length < 3 && Q.gold() === 125, `3. 8. a clock set back 30 days: paid, no timer chases itself (${Q.gold()}, ${Q.timers.length} timers)`); clockAt = Date.now();
  await fresh(); P.fight('s1'); { const out = P.ctx.signOutAndSwitch(); await settle(); P.runTimers(); await out; } await again(); is3('8. switching accounts keeps the unpaid win for its account', bank, Q, 125);

  // a new card won without a connection
  const cloud = makeCloud(), C = makeDevice(cloud, {copies: {x: [cp('a1', 5)]}}); await C.pull(); await C.push(); cloud.offline = true; C.add('y', {uid: 'n1'}); await C.push(); cloud.offline = false;
  const D = makeDevice(cloud, {storage: C.ctx.localStorage, fromStorage: true}); await D.pull(); ok(D.ctx.myUnlockedCardIds.has('y') && D.uids('y') === 'n1', '3. a new card won without a connection is still owned after the next start'); await D.push(); ok(cloud.rows.some(r=> r.card_id === 'y'), '3. and goes up');
  cloud.rows = cloud.rows.filter(r=> r.card_id !== 'y'); const E = makeDevice(cloud, {storage: C.ctx.localStorage, fromStorage: true}); await E.pull(); ok(!E.ctx.myUnlockedCardIds.has('y'), '3. a card the server had and has no more (a full reset elsewhere) goes here too');

  // a write under way when the tab closes
  const sent = [], fx = {URL, Blob, Promise, Date, Object, window: {}, fetch: (u, i)=>{ sent.push(i || {}); return new Promise(()=>{}); }}; vm.createContext(fx); vm.runInContext(fnSrc('ui17Net') + fnSrc('ui17CountingFetch') + '\nthis.f = ui17CountingFetch;', fx);
  const U = 'https://x.supabase.co', post = (p, n0)=> fx.f(U + p, {method: 'POST', body: 'x'.repeat(n0)});
  post('/rest/v1/player_currencies', 300); post('/rest/v1/rpc/progress_patch_v2', 40000); post('/rest/v1/a', 30000); fx.f(U + '/rest/v1/b', {method: 'GET'}); post('/auth/v1/token', 90);
  ok(sent.map(i=> !!i.keepalive).join() === 'true,true,false,false,false', '3. small saves outlive the tab, 60 KB at a time (the browser\'s limit); reads and the sign-in\'s own calls do not (' + sent.map(i=> !!i.keepalive) + ')');
}
console.log(`opt2b: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
