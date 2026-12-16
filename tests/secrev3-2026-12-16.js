#!/usr/bin/env node
// 2026-12-16 (package SECREV3, security review M3): the economy and ranked mediums. Without a browser:
//   1. the SQL proposal is filed (NOT applied), its functions are SECURITY DEFINER with search_path '', players can't call the server-only
//      helper, anon can call nothing new; the rollback and the local proof sit beside it. SECREV3_PG=1 also runs the local Postgres proof
//      (supabase/proposed/secrev3-2026-12-16-check/check_local.sh, ~1.5 min; needs root and Postgres 16) and checks its lines.
//   2. the market client before / after the SQL: create_listing_v3 with the copy's uid, else (rpcMissing) v2 as before, once
//   3. the escrow round trip on the app's own SYNC2 code (two seller devices, a buyer, a fake cloud that does what the SQL does): a listed copy
//      leaves both devices, a cancel brings back one copy, an expiry's copy comes back once (not again on the next page), a sale gives the
//      buyer exactly one copy; no device ever holds more copies than the account
//   4. the raid shards client: a refused shard write saves the rest of the row and holds the shards 10 minutes (before: the per-write cap;
//      after: the hourly budget); a missing column still turns them off
//   5. the dispute path: the other side's report while this board runs -> a sync ask, 15 s, a dispute (dispute_live_match, else a draw report
//      before the SQL); the honest last state in time -> no dispute; a hidden tab reads nothing; a settled match stops the watch; leaving disputes
//   6. a bad live deck: refused (RANKDECK1) and, ranked, back in the queue once in 2 minutes; friendly not
//   7. the two texts in the TEXT table and all 12 packs
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
const {TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else console.log('  ok', m); };
const fnSrc = (name, pre)=>{ let i = src.indexOf(`\n${pre || ''}function ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const clone = v=> v == null ? v : JSON.parse(JSON.stringify(v));
const flush = async (k)=>{ for(let i = 0; i < (k || 6); i++) await new Promise(r=> setImmediate(r)); };
const read = f=> { try{ return fs.readFileSync(path.join(ROOT, f), 'utf8'); }catch(e){ return ''; } };

(async ()=>{
// ======================================================================= 1. the SQL proposal
{
  const sql = read('supabase/proposed/secrev3-2026-12-16.sql'), rb = read('supabase/proposed/secrev3-2026-12-16-rollback.sql');
  ok(/^-- PROPOSED, NOT APPLIED/.test(sql) && /decision SECREV3-1/.test(sql), '1. the proposal is filed, NOT applied, decision SECREV3-1');
  const fns = ['market_copy_put', 'create_listing_v3', 'create_listing_v2', 'cancel_listing', 'buy_listing_v2', 'claim_market_proceeds', 'guard_raid_shards', 'guard_blossoms', 'dispute_live_match'];
  fns.forEach(f=>{ const m = sql.match(new RegExp(`create or replace function public\\.${f}\\([^]*?\\$function\\$`, 'i'));
    ok(m && /security definer/i.test(m[0]) && /set search_path = ''/.test(m[0]), `1. ${f}: SECURITY DEFINER, search_path ''`); });
  ok(/revoke all on function public\.market_copy_put\(uuid, text, jsonb\) from public, anon, authenticated;/.test(sql), '1. market_copy_put is server-only');
  ok(/revoke all on function public\.create_listing_v3\([^)]*\) from public, anon;/.test(sql) && /grant execute on function public\.create_listing_v3\([^)]*\) to authenticated;/.test(sql)
    && /revoke all on function public\.dispute_live_match\(uuid\) from public, anon;/.test(sql) && /grant execute on function public\.dispute_live_match\(uuid\) to authenticated;/.test(sql),
    '1. the two new RPCs: signed-in players only');
  ok(/'gain_raid_shards', 2000, interval '1 hour'/.test(sql) && /> 1000 then raise exception 'raid_shards\.% grew by more than 1000/.test(sql), '1. raid shards: 1,000 a write, 2,000 an hour (from the live maximum, 182 fights = 914)');
  ok((sql.match(/if tg_op = 'INSERT' and exists \(select 1 from public\.player_currencies c where c\.profile_id = new\.profile_id\) then return new; end if;/g) || []).length === 2,
    '1. both currency guards skip an upsert\'s INSERT pass of an existing row (its UPDATE pass checks)');
  ok(/return public\.live_match_settle\(m\.id, 'draw', 'disputed'\)/.test(sql) && /\(m\.reports \? me::text\) or not \(m\.reports \? other::text\)/.test(sql), '1. a dispute settles \'disputed\' (no winner), only after the other\'s report and before one\'s own');
  ok(/rest := jsonb_set\(rest, '\{0,v\}'/.test(sql) && /'m' \|\| substr\(md5\(gen_random_uuid\(\)::text\), 1, 15\)/.test(sql), '1. SYNC2: the list keeps its v:1 mark; a copy put back gets a new uid');
  ok(/escrow is null or created_at > now\(\) - interval '14 days'/.test(sql) && /status in \('active', 'sold', 'cancelled', 'expired'\)/.test(sql), '1. a 14-day expiry, hidden from others once stale');
  ok(/^-- ROLLBACK/.test(rb) && /perform public\.market_copy_put\(x\.seller_id, x\.card_id, x\.escrow\)/.test(rb) && /drop column if exists escrow/.test(rb) && /drop function if exists public\.dispute_live_match/.test(rb),
    '1. the rollback hands escrowed copies back first, then restores the live definitions');
  ok(fs.existsSync(path.join(ROOT, 'supabase/proposed/secrev3-2026-12-16-check/check_local.sh')) && /LOCAL TEST ONLY/.test(read('supabase/proposed/secrev3-2026-12-16-check/mock.sql')), '1. the local proof (mock, checks, honest play) is beside it');
  ok(/SECREV3/.test(read('supabase/proposed/secrev3-2026-12-16.md')) && /NOT applied/i.test(read('supabase/proposed/secrev3-2026-12-16.md')), '1. the record is beside it');
  if(process.env.SECREV3_PG === '1'){
    const out = cp.execFileSync('bash', [path.join(ROOT, 'supabase/proposed/secrev3-2026-12-16-check/check_local.sh')], {encoding: 'utf8', timeout: 600000});
    const part = (a, b)=> out.slice(out.indexOf(a), b ? out.indexOf(b) : undefined);
    const before = part('== before', '== apply'), after = part('== after\n', '== normal play'), back = part('== after rollback');
    ok(/E1a listings backed by 3 copies: 20/.test(before) && /E1a listings backed by 3 copies: 1 /.test(after) && /E1a listings backed by 3 copies: 20/.test(back), 'PG E1a: 20 listings from 3 copies before (and after the rollback), 1 after');
    ok(/E1e stale listing: stranger sees 0, buy: this listing is no longer available, after the seller's visit: expired with 3 copies/.test(after), 'PG E1e: the 14-day expiry');
    ok(/E2a save with 250 shards held: refused/.test(before) && /E2a save with 250 shards held: accepted/.test(after) && /E2b [^\n]*: 30 /.test(before) && /E2b [^\n]*: 10 \(= 2000/.test(after), 'PG E2: the upsert fix and the hourly budget');
    ok(/E3a [^\n]*note disputed, winner none/.test(after) && /E3a host claims a win, peer answers by draw report: note disputed/.test(before), 'PG E3: disputed after, and the draw-report fallback before');
    ok(/normal play: ok/.test(out) && /applied twice: ok/.test(out) && /rollback ok/.test(out) && /escrow column 0, new functions 0, active listings 0/.test(out), 'PG: honest play, idempotent, the rollback leaves nothing');
  } else console.log('  (local Postgres proof skipped: SECREV3_PG=1 runs it, about 1.5 min)');
}

// ======================================================================= 2. the market client before / after the SQL
const marketBlock = between('// SECREV3_MARKET:BEGIN', '// SECREV3_MARKET:END');
ok(marketBlock.length > 500, '2. the SECREV3_MARKET block is there');
{
  const mk = (mode)=>{ const calls = []; const ctx = {calls, Promise, Object, Set, Array,
    sbClient: {rpc(name, args){ calls.push([name, clone(args)]);
      if(name === 'create_listing_v3' && mode === 'before') return Promise.resolve({data: null, error: {code: 'PGRST202', message: 'Could not find the function public.create_listing_v3'}});
      return Promise.resolve({data: {id: 'L1', card_id: args.p_card, escrow: mode === 'after' ? {u: args.p_copy, l: 1} : undefined}, error: null}); }}};
    vm.createContext(ctx); vm.runInContext(fnSrc('rpcMissing') + '\nconst marketV2Missing = {};\n' + fnSrc('rpcV2', 'async ') + '\n' + marketBlock + '\nthis.create = marketCreateListing; this.off = ()=> marketEscrowOff;', ctx); return ctx; };
  const args = {p_card: 'otter-kit', p_foil: false, p_price: 30, p_currency: 'gold'};
  let c = mk('before'); let r = await c.create(Object.assign({}, args), 'cB'); await c.create(Object.assign({}, args), 'cB');
  ok(c.calls.map(x=> x[0]).join() === 'create_listing_v3,create_listing_v2,create_listing_v2' && !('p_copy' in c.calls[1][1]) && c.off() && !r.error,
    `2. before the SQL: v3 is missing once, then v2 with the old arguments, as before (${c.calls.map(x=> x[0])})`);
  c = mk('after'); r = await c.create(Object.assign({}, args), 'cB');
  ok(c.calls.length === 1 && c.calls[0][0] === 'create_listing_v3' && c.calls[0][1].p_copy === 'cB' && c.calls[0][1].p_card === 'otter-kit' && !c.off(), '2. after: create_listing_v3 with this copy\'s uid');
  const sell = src.slice(src.indexOf("if(form) form.onsubmit = async e=>{"), src.indexOf('// 2026-10-03 (explicit: "the player MUST complete tutorial'));
  ok(/let \{ error \} = await marketCreateListing\(args, uid\);/.test(sell) && /await cloudPushCardLevels\(\); \(\{ error \} = await marketCreateListing\(args, uid\)\);/.test(sell) && /c\.uid !== uid/.test(sell),
    '2. the sell form lists through it (and retries once after saving), the copy leaves this browser by uid');
  const buy = src.slice(src.indexOf('if(t.dataset.mkBuy){'), src.indexOf('if(t.dataset.mkCancel){'));
  ok(/const esc = marketEscrowOf\(data\), n0 = \(myCardCopies\[l\.card_id\] \|\| \[\]\)\.length;/.test(buy) && /if\(esc\)\{ if\(c && c\.length > n0\)\{ marketCopyFrom\(l\.card_id, esc, c\[c\.length - 1\]\)/.test(buy) && /else if\(l\.foil && c && c\.length\)/.test(buy),
    '2. a buy: the copy granted takes the server\'s copy (uid, level, looks) when the answer has one; else the foil flag as before');
  const cancel = src.slice(src.indexOf('if(t.dataset.mkCancel){'), src.indexOf("const q = document.getElementById('mkQ')"));
  ok(/myCardCopies\[data\.card_id\]\.push\(esc \? marketCopyFrom\(data\.card_id, esc\) : \{foil: !!data\.foil\}\)/.test(cancel), '2. a cancel: the copy the server put back (its uid), else a plain one as before');
  const load = fnSrc('marketLoad', 'async ');
  ok(/if\(isSignedIn\(\)\) await marketClaimProceeds\(\);/.test(load) && load.indexOf('marketClaimProceeds') < load.indexOf("from('market_listings')") && /marketCopiesBack\(Market\.mine\)/.test(load),
    '2. the market load claims first (it ends expired listings), then reads; expired copies are merged back');
  ok(/expired: TX\('ui\.secrev3-expired'\)/.test(fnSrc('marketMineHTML')), '2. My listings label an expired one');
}

// ======================================================================= 3. the escrow round trip on the app's SYNC2 code
{
  const nf = between('// CARD_COPIES_NF:BEGIN', '// CARD_COPIES_NF:END'), net1 = between('// NET1_CARDS:BEGIN', '// NET1_CARDS:END'), sync2 = between('// SYNC2:BEGIN', '// SYNC2:END');
  const refine = between('const REFINE_LADDER = [', '];') + '\n' + fnSrc('copyRefineRank');
  const FNS = ['cloudPullState', 'cloudPushCardLevels', 'cloudCopiesColumnMissing', 'saveCardCopies'];
  const LINES = [/^var copiesSavedText = .*$/m, /^function copiesOtherTab\(\).*$/m].map(re=> (src.match(re) || [''])[0]).join('\n');
  ok(nf && net1 && sync2 && FNS.every(f=> fnSrc(f)), '3. the app\'s copy, NET1 and SYNC2 code is there');
  const BASE = {x: {id: 'x', name: 'Otter Kit', attack: 3, health: 3, rarity: 'common'}};
  const fakeStorage = ()=>{ const m = new Map(); return {getItem: k=> m.has(k) ? m.get(k) : null, removeItem: k=> m.delete(k), setItem: (k, v)=> m.set(k, String(v))}; };
  // the fake cloud: player_card_unlocks rows, plus what the SQL's escrow functions do to them
  const cloud = {rows: []};
  cloud.row = (uid, id)=> cloud.rows.find(r=> r.profile_id === uid && r.card_id === id);
  cloud.list = (uid, id)=> ((cloud.row(uid, id) || {}).copies || []);
  cloud.client = uidOf=> ({from(table){ const st = {op: null, cols: '*', f: [], inF: null, payload: null, single: false};
    const run = ()=>{ if(table !== 'player_card_unlocks') return {data: st.single ? null : [], error: null};
      const uid = uidOf(), match = r=> r.profile_id === uid && st.f.every(([k, v])=> r[k] === v) && (!st.inF || st.inF[1].includes(r[st.inF[0]]));
      if(st.op === 'select'){ const want = st.cols === '*' ? null : st.cols.split(',').map(s=> s.trim());
        return {data: cloud.rows.filter(match).map(r=>{ const o = {}; (want || Object.keys(r)).forEach(k=>{ o[k] = k in r ? clone(r[k]) : null; }); return o; }), error: null}; }
      st.payload.forEach(r=>{ const old = cloud.rows.find(x=> x.profile_id === r.profile_id && x.card_id === r.card_id); if(old) Object.assign(old, clone(r)); else cloud.rows.push(clone(r)); });
      return {data: null, error: null}; };
    const api = {select(c){ st.op = 'select'; st.cols = c || '*'; return api; }, upsert(r){ st.op = 'upsert'; st.payload = Array.isArray(r) ? r : [r]; return api; },
      eq(k, v){ st.f.push([k, v]); return api; }, in(k, v){ st.inF = [k, v]; return api; }, maybeSingle(){ st.single = true; return api; }, then(res, rej){ return Promise.resolve().then(run).then(res, rej); }};
    return api; }});
  let seq = 0;
  const sqlTake = (uid, id, u)=>{ const r = cloud.row(uid, id), k = r.copies.findIndex(e=> e.u === u); const e = r.copies[k]; const rest = r.copies.filter((x, i)=> i !== k);
    if(r.copies[0].v === 1 && rest.length && !rest[0].v) rest[0] = Object.assign({}, rest[0], {v: 1}); r.copies = rest; const o = clone(e); delete o.v; return o; };
  const sqlPut = (uid, id, e)=>{ const c = Object.assign({}, e, {u: 'm' + (++seq).toString(16).padStart(15, '0')}); delete c.v; const r = cloud.row(uid, id);
    if(!r) cloud.rows.push({profile_id: uid, card_id: id, level: c.l, copies: [Object.assign({}, c, {v: 1})]}); else if(Array.isArray(r.copies)) r.copies = r.copies.length ? r.copies.concat([c]) : [Object.assign({}, c, {v: 1})];
    return c; };
  const device = (uid, copies)=>{
    const ctx = {localStorage: fakeStorage(), console, Date, Math, JSON, Number, String, Object, Array, Set, Map, Promise, TX,
      CARD_DEFS_BASELINE: BASE, liveCards: {}, LIMIT_BREAK_LEVEL: 11, HERO_ID: 'hero', standardMatchActive: false, myForgeCredit: {}, matchDefsOverlay: {},
      setTimeout: (f, ms)=> setTimeout(f, Math.min(ms || 0, 5)), showToast(){}, saveCardLevels(){}, saveForgeCredit(){}, invalidateCardDefs(){}, saveUnlockedCardIds(){},
      myCardDupsLifetime: {}, CARD_DUPS_LIFETIME_KEY: 'k', soonCheckMilestones(){}, cardBaseLevel: ()=> 1, cardSourceOf: ()=> ({kind: 'pack'}),
      statsAtLevel: (d, L)=> ({attack: d.attack + L, health: d.health + L}), hatchlingIds: ()=> new Set(), getCardLevel: id=> 1, getCardDefs: ()=> BASE,
      isSignedIn: ()=> true, cloudSyncSettled: ()=> true, saveMyDecks(){}, renderDeckSection(){}, myCurrencies: {}, saveCurrencies(){}, settleRaidPoints(){},
      raidShardsClean: x=> x || {}, deckSyncPull: async ()=> true, rpcMissing: ()=> false, rpcV2(){}};
    ctx.localStorage.setItem('bramblewood_card_copy_model_v', '3');
    ctx.sbClient = cloud.client(()=> ctx.cloudUserId);
    vm.createContext(ctx);
    vm.runInContext(`var cloudUserId = ${JSON.stringify(uid)}, cloudCopiesColumn = null, myCardCopies = ${JSON.stringify(copies)}, myCardLevels = {},
      myUnlockedCardIds = new Set(${JSON.stringify(Object.keys(copies))}), myDecks = [], activeDeckId = null, myDeckCounts = {}, deckDirty = false, matchState = null, currentTab = 'home';\n`
      + LINES + '\n' + refine + '\n' + nf + '\n' + net1 + '\n' + sync2 + '\n' + FNS.map(f=> fnSrc(f)).join('\n') + '\n' + marketBlock, ctx);
    ctx.ensureCopyModel(); ctx.copyModelSyncAll();
    return {ctx, pull: ()=> ctx.cloudPullState(), push: ()=> ctx.cloudPushCardLevels(), uids: ()=> (ctx.myCardCopies.x || []).map(c=> c.uid).sort().join(','), n: ()=> (ctx.myCardCopies.x || []).length,
      drop: u=>{ ctx.myCardCopies.x = ctx.myCardCopies.x.filter(c=> c.uid !== u); ctx.saveCardCopies(); }}; // the sell form's removal by uid
  };
  const c3 = (u, l, x)=> Object.assign({uid: u, level: l, foil: false}, x || {});
  const A = device('seller', {x: [c3('a1', 3), c3('a2', 1), c3('a3', 1, {foil: true, finish: 'pearl'})]});
  await A.pull(); await A.push();
  const B = device('seller', {}); await B.pull();
  ok(B.uids() === 'a1,a2,a3' && cloud.list('seller', 'x').length === 3 && cloud.list('seller', 'x')[0].v === 1, `3. two seller devices and the cloud agree on 3 copies (${B.uids()})`);
  // list a2: the server takes it (escrow), the sell form drops it here
  let esc = sqlTake('seller', 'x', 'a2'); A.drop('a2'); await A.push(); await B.pull();
  ok(A.uids() === 'a1,a3' && B.uids() === 'a1,a3' && cloud.list('seller', 'x').map(e=> e.u).join() === 'a1,a3', `3. listed: the copy leaves the cloud and both devices (${A.uids()} / ${B.uids()})`);
  // cancel: the server puts it back under a new uid; the cancel answer's copy joins here
  let back = sqlPut('seller', 'x', esc); A.ctx.myCardCopies.x.push(A.ctx.marketCopyFrom('x', back)); A.ctx.saveCardCopies(); await A.push(); await B.pull(); await A.pull();
  ok(A.n() === 3 && B.n() === 3 && cloud.list('seller', 'x').length === 3 && A.uids() === B.uids() && A.uids().includes(back.u), `3. cancelled: one copy back everywhere, 3 again, no fourth (${A.uids()} / ${B.uids()} / cloud ${cloud.list('seller', 'x').length})`);
  // cancel before the device's own push landed (its base still holds a2): the new uid still comes back, nothing is lost
  esc = sqlTake('seller', 'x', back.u); A.drop(back.u); back = sqlPut('seller', 'x', esc); A.ctx.myCardCopies.x.push(A.ctx.marketCopyFrom('x', back)); A.ctx.saveCardCopies();
  await A.push(); await A.pull(); await B.pull(); ok(A.n() === 3 && B.n() === 3 && cloud.list('seller', 'x').length === 3, '3. list + cancel with no sync between: 3 copies everywhere');
  // expiry: the server puts the copy back while the seller is away; the next market load merges it in once
  esc = sqlTake('seller', 'x', 'a3'); A.drop('a3'); await B.pull(); // no push from A between: its base still holds a3
  back = sqlPut('seller', 'x', esc);
  A.ctx.marketCopiesBack([{id: 'L9', status: 'expired', card_id: 'x', escrow: back}]); await flush(10); await new Promise(r=> setTimeout(r, 30)); await flush(10);
  ok(A.n() === 3 && A.uids().includes(back.u) && (A.ctx.myCardCopies.x.find(c=> c.uid === back.u) || {}).finish === 'pearl', `3. expired: the copy comes back on the next market load, with its finish (${A.uids()})`);
  A.ctx.marketCopiesBack([{id: 'L9', status: 'expired', card_id: 'x', escrow: back}]); await flush(10);
  await A.push(); await B.pull(); ok(A.n() === 3 && B.n() === 3 && cloud.list('seller', 'x').length === 3, '3. and not again (one read per listing and page; on a later page the base already holds it)');
  const A2 = device('seller', clone(A.ctx.myCardCopies)); await A2.pull(); A2.ctx.marketCopiesBack([{id: 'L9', status: 'expired', card_id: 'x', escrow: back}]); await flush(10); await new Promise(r=> setTimeout(r, 30)); await flush(10);
  ok(A2.n() === 3, '3. a new page on the same device: the expired listing is read again, nothing is added');
  // a sale: the buyer's client grants a copy and gives it the server's copy
  esc = sqlTake('seller', 'x', 'a1' === A.uids().split(',')[0] ? A.uids().split(',').find(u=> u !== 'a1') : 'a1'); A.drop(esc.u || ''); await A.push();
  const C = device('buyer', {x: [c3('b1', 1)]}); await C.pull(); await C.push();
  const sold = sqlPut('buyer', 'x', esc); const n0 = C.n(); C.ctx.myCardCopies.x.push({foil: false, uid: 'tmp1', level: 1}); // unlockCardForPlayer's new copy
  if(C.n() > n0) C.ctx.marketCopyFrom('x', sold, C.ctx.myCardCopies.x[C.n() - 1]); C.ctx.saveCardCopies(); await C.push(); await C.pull();
  ok(C.n() === 2 && cloud.list('buyer', 'x').length === 2 && C.uids().includes(sold.u) && !C.uids().includes('tmp1'), `3. sold: the buyer holds exactly one more copy, the server's (${C.uids()})`);
  await B.pull(); ok(B.n() === 2 && A.n() === 2 && cloud.list('seller', 'x').length === 2, '3. and the seller one fewer, on both devices');
  const cf = A.ctx.marketCopyFrom('x', {u: 'mz', l: 0, f: 'pearl', s: 1, i: 3});
  ok(cf.uid === 'mz' && cf.level === 0 && cf.hatch === 1 && cf.foil && cf.finish === 'pearl' && cf.shiny && !cf.free, '3. marketCopyFrom: uid, level (a Level 0 copy is a hatchling), finish, Shiny; inherited levels never above the level');
  ok(A.ctx.marketEscrowOf({escrow: {u: '1" onmouseover="x', l: 1}}) === null && A.ctx.marketEscrowOf({escrow: null}) === null && A.ctx.marketEscrowOf({}) === null, '3. an answer without escrow (before the SQL) or with an odd uid is not an escrow copy');
}

// ======================================================================= 4. raid shards: a refused write
{
  const push = fnSrc('cloudPushCurrencies');
  const mk = (errs)=>{ const sent = []; const ctx = {sent, Promise, Date, Math, Object, cloudCurPushInFlight: null, cloudCurPushQueued: null, cloudUserId: 'p1', isSignedIn: ()=> true, cloudSyncSettled: ()=> true,
    myCurrencies: {gold: 900, gems: 5, dust: 3, metal: 1, raidPoints: 2, raidShards: {goliath: 250}, blossoms: 7}, raidShardsClean: x=> Object.assign({}, x),
    sbClient: {from: ()=> ({upsert(row){ sent.push(clone(row)); const e = errs.length ? errs.shift() : null; return Promise.resolve({error: e}); }})}};
    vm.createContext(ctx); vm.runInContext('var cloudShardsColumn = null, cloudBlossomsColumn = null;\n' + fnSrc('cloudBlossomsColumnMissing') + '\n' + fnSrc('cloudShardsColumnMissing') + '\n'
      + (src.match(/^var cloudShardsHoldUntil = .*$/m) || [''])[0] + '\n' + fnSrc('cloudShardsRefused') + '\n' + push + '\nthis.push = cloudPushCurrencies; this.st = ()=> ({col: cloudShardsColumn, hold: cloudShardsHoldUntil});', ctx); return ctx; };
  for(const [label, err] of [['before (the per-write cap)', {code: 'P0001', message: 'raid_shards.goliath grew by more than 200 in one write'}], ['after (the hourly budget)', {code: 'P0001', message: 'hourly gain_raid_shards limit reached'}]]){
    const c = mk([err]); const t0 = Date.now(); await c.push(); await flush();
    ok(c.sent.length === 2 && 'raid_shards' in c.sent[0] && !('raid_shards' in c.sent[1]) && c.sent[1].gold === 900 && c.sent[1].blossoms === 7, `4. ${label}: refused, the row goes again without the shards (gold and blossoms saved)`);
    ok(c.st().col !== false && c.st().hold >= t0 + 590000, `4. ${label}: the column stays on; the shards wait 10 minutes`);
    await c.push(); await flush(); ok(c.sent.length === 3 && !('raid_shards' in c.sent[2]), `4. ${label}: the next save inside the 10 minutes leaves them out`); }
  const c = mk([{code: 'PGRST204', message: "Could not find the 'raid_shards' column of 'player_currencies' in the schema cache"}]); await c.push(); await flush();
  ok(c.sent.length === 2 && c.st().col === false && c.st().hold === 0, '4. a missing column still turns the shards off for the session (as before)');
  ok(/if\(cloudShardsColumn !== false\) row\.raid_shards = [^\n]*\n\s*if\(Date\.now\(\) < cloudShardsHoldUntil\) delete row\.raid_shards;/.test(push), '4. the push sends the shards unless held back');
}

// ======================================================================= 5. the dispute path
const disputeBlock = between('// SECREV3_DISPUTE:BEGIN', '// SECREV3_DISPUTE:END');
ok(disputeBlock.length > 500 && /LIVE_DISPUTE_POLL_MS = 25000, LIVE_DISPUTE_GRACE_MS = 15000/.test(disputeBlock), '5. the SECREV3_DISPUTE block: a read every 25 s, 15 s of grace');
{
  const mk = (o)=>{ o = o || {}; const calls = [], timers = [], toasts = [], intents = [];
    const ctx = {calls, timers, toasts, intents, Promise, Date, Object, document: {hidden: !!o.hidden}, cloudUserId: 'me', matchState: null,
      setTimeout(f, ms){ timers.push({f, ms}); return timers.length; }, showToast(m, k){ toasts.push([m, k]); }, TX: k=> 'TX:' + k,
      liveReportCancel(){ calls.push(['cancelRetry']); }, sendLiveIntent(i){ intents.push(i); }, cleanupLiveMatch(){ calls.push(['cleanup']); }, renderPlay(){ calls.push(['render']); },
      sbClient: {from: t=> ({select: c=> ({eq: (k, v)=> ({maybeSingle(){ calls.push(['read', t, v]); return Promise.resolve(o.row ? {data: clone(o.row()), error: null} : {data: null, error: {message: 'x'}}); }})})}),
        rpc(name, args){ calls.push(['rpc', name, clone(args)]);
          if(name === 'dispute_live_match' && o.before) return Promise.resolve({data: null, error: {code: 'PGRST202', message: 'Could not find the function public.dispute_live_match'}});
          return Promise.resolve({data: o.answer || {status: 'done', note: 'disputed', winner_id: null}, error: null}); }}};
    vm.createContext(ctx);
    vm.runInContext('var matchState = null;\n' + fnSrc('rpcMissing') + '\n' + disputeBlock + '\nthis.watch = liveDisputeWatch; this.ms = ()=> matchState; this.setM = m=>{ matchState = m; };', ctx);
    return ctx; };
  const match = (role)=> ({mode: 'liveRanked', liveRole: role, liveMatchId: 'm-1', liveMySeat: role === 'peer' ? 2 : 1, liveOpponentId: 'them', over: false});
  const fire = async (c, ms)=>{ const i = c.timers.findIndex(t=> t.ms === ms); if(i < 0) return false; const t = c.timers.splice(i, 1)[0]; await t.f(); await flush(); return true; };
  { // a host's lone report while the peer's board runs
    let reports = {}; const c = mk({row: ()=> ({status: 'active', reports})}), m = match('peer'); c.setM(m); c.watch(m);
    ok(c.timers.length === 1 && c.timers[0].ms === 25000, '5. the watch starts: a read in 25 s');
    await fire(c, 25000); ok(c.calls.filter(x=> x[0] === 'read').length === 1 && c.timers.some(t=> t.ms === 25000) && !c.intents.length, '5. nothing reported yet: it reads again in 25 s');
    reports = {them: {w: 'them', at: 'now'}}; await fire(c, 25000);
    ok(c.intents.length === 1 && c.intents[0].type === 'sync' && c.intents[0].fromSeat === 2 && c.timers.some(t=> t.ms === 15000) && !c.calls.some(x=> x[0] === 'rpc'), '5. the host\'s report while this board runs: ask the host for its state, wait 15 s');
    await fire(c, 15000);
    ok(c.calls.some(x=> x[0] === 'rpc' && x[1] === 'dispute_live_match' && x[2].p_match_id === 'm-1') && m.liveReported, '5. still running after 15 s: dispute_live_match');
    ok(c.toasts.length === 1 && c.toasts[0][0] === 'TX:toast.secrev3-disputed' && c.calls.some(x=> x[0] === 'cleanup') && c.ms() === null, '5. the toast says so, the match is left (no result, no rating change)');
    ok(!c.timers.some(t=> t.ms === 25000), '5. the watch has ended'); }
  { // before the SQL: a draw report
    const c = mk({before: true, row: ()=> ({status: 'active', reports: {them: {w: 'them'}}})}), m = match('peer'); c.setM(m); c.watch(m); await fire(c, 25000); await fire(c, 15000);
    const r = c.calls.filter(x=> x[0] === 'rpc'); ok(r.length === 2 && r[1][1] === 'report_live_match_result_v2' && r[1][2].p_winner_id === null && c.toasts[0][0] === 'TX:toast.secrev3-disputed',
      '5. before the SQL: no dispute_live_match, so a draw report (the live server settles it \'disputed\')'); }
  { // honest: the last state arrives inside the grace
    const c = mk({row: ()=> ({status: 'active', reports: {them: {w: 'them'}}})}), m = match('peer'); c.setM(m); c.watch(m); await fire(c, 25000);
    m.over = true; m.liveReported = true; await fire(c, 15000);
    ok(!c.calls.some(x=> x[0] === 'rpc') && !c.toasts.length && c.ms() === m, '5. honest: the host\'s last state came in the 15 s, the normal report went, no dispute'); }
  { // the host's side: no sync ask (its board is the real one)
    const c = mk({row: ()=> ({status: 'active', reports: {them: {w: 'them'}}})}), m = match('host'); c.setM(m); c.watch(m); await fire(c, 25000); await fire(c, 15000);
    ok(!c.intents.length && c.calls.some(x=> x[0] === 'rpc' && x[1] === 'dispute_live_match'), '5. the host disputes a peer\'s early report too, without a sync ask'); }
  { // a hidden tab reads nothing; a settled match ends the watch; an answer that is not "no result"
    const c = mk({hidden: true, row: ()=> ({status: 'active', reports: {}})}), m = match('peer'); c.setM(m); c.watch(m); await fire(c, 25000);
    ok(!c.calls.some(x=> x[0] === 'read') && c.timers.some(t=> t.ms === 25000), '5. a hidden tab reads nothing and tries again later');
    const c2 = mk({row: ()=> ({status: 'done', reports: {}})}); const m2 = match('peer'); c2.setM(m2); c2.watch(m2); await fire(c2, 25000);
    ok(!c2.timers.length, '5. a settled or abandoned match ends the watch');
    const c3 = mk({row: ()=> ({status: 'active', reports: {them: {w: 'them'}}}), answer: {status: 'done', note: 'single', winner_id: 'them', already: true}}); const m3 = match('peer'); c3.setM(m3); c3.watch(m3);
    await fire(c3, 25000); await fire(c3, 15000); ok(c3.toasts[0][0] === 'TX:dialog.your-opponent-left-the-match', '5. too late (already settled for them): the usual "opponent left" line'); }
  const leave = fnSrc('leaveLiveMatch');
  ok(/\(m\.liveDisputeAt && !m\.liveReported \? liveDisputeSend\(m\) : sbClient\.rpc\('abandon_live_match'/.test(leave), '5. leaving after the other\'s early report disputes it (abandoning gave them the win)');
  ok(/if\(!cfg\.friendly\) liveDisputeWatch\(matchState\);/.test(fnSrc('startLiveRankedMatch')), '5. ranked matches only (a friendly settles on one report)');
  ok(/if\(activePlayerId\(m\) !== intent\.fromSeat\)\{ broadcastLiveState\(\); return; \}/.test(fnSrc('replayLiveIntent', 'async ')) && /broadcastLiveState\(\);\s*\}$/.test(fnSrc('replayLiveIntent', 'async ').trim()),
    '5. the host answers any intent (the sync ask too) with its state');
}

// ======================================================================= 6. a bad live deck: refused, back in the queue
{
  const G = require(path.join(ROOT, 'bramblewood-ghosts.js')), H = require('./lib/harness.js'); const defs = H.loadCardDefs();
  const commons = Object.keys(defs).sort().filter(id=> !defs[id].token && !defs[id].test && (defs[id].rarity || 'common') === 'common' && defs[id].attack != null);
  const token = Object.keys(defs).find(id=> defs[id].token);
  const honest = {}; commons.slice(0, 4).forEach(id=> honest[id] = 5);
  const bad = Object.assign({}, honest, {[commons[0]]: 4, [token]: 1});
  const calls = [];
  const page = ()=>{ const ctx = {console: {warn(){}, log(){}}, Promise, Object, Number, Math, String, Array, JSON, Date, timers: [], setTimeout(f, ms){ ctx.timers.push([f, ms]); return 1; }, clearTimeout(){},
    DECK_SIZE: 20, Ghosts: G, getCardDefs: ()=> defs, cloudUserId: 'me', myDeckCounts: Object.assign({}, honest), myCharacterId: 'castle', standardMatchActive: false, _stdDefsCache: {}, liveQueueing: false, liveQueuePollTimer: null,
    Registry: {battleMode: ()=> null, defaultBattleMode: ()=> 'open'}, loadStandardDeck: ()=> Object.assign({}, honest), nextMatchRng: ()=> Math.random, publicDeck: c=> Object.assign({}, c || {}),
    makeSimEngine(){ throw new Error('STARTED'); }, showToast(m, k){ calls.push(['toast', m]); }, TX: k=> 'TX:' + k, renderArenaSubTabIfOpen(){},
    HERO_ID: 'hero', deckCopyProblemText: ()=> 'COPY', deckTotal: c=> Object.values(c || {}).reduce((a, b)=> a + b, 0), deckRankOkOrWarn: ()=> true, deckLeaderIds: ()=> [], matchLeaderId: ()=> null,
    isSignedIn: ()=> true, requireSignIn(){}, myRating: 1500,
    sbClient: {rpc(name, args){ calls.push(['rpc', name]); return Promise.resolve({data: null, error: null}); }, from(){ const q = {select(){ return q; }, eq(){ return q; }, maybeSingle(){ return Promise.resolve({data: null}); }}; return q; },
      channel(){ const c = {on(){ return c; }, subscribe(){ return c; }, send(){ return Promise.resolve(); }}; return c; }, removeChannel(){}}};
    vm.createContext(ctx); vm.runInContext([fnSrc('liveKnownDeck'), between('// RANKDECK1:BEGIN', '// RANKDECK1:END'), fnSrc('startLiveRankedMatch'), fnSrc('enterLiveMatch', 'async '),
      fnSrc('findLiveRankedMatch', 'async '), fnSrc('pollLiveQueue', 'async '), fnSrc('cancelLiveRankedQueue')].join('\n') + '\nthis.queued = ()=> liveQueueing;', ctx); return ctx; };
  const row = (extra)=> Object.assign({id: 'm-1', status: 'active', player1_id: 'me', player2_id: 'them', host_id: 'me', ranked: true, settings: {}, player1_deck: honest, player2_deck: bad,
    player1_leader: null, player2_leader: null, player1_rating: 1500, player2_rating: 1500}, extra || {});
  const enter = async (ctx, r)=>{ calls.length = 0; let started = false; try{ await ctx.enterLiveMatch(r); }catch(e){ if(e.message === 'STARTED') started = true; else throw e; } await flush(); return started; };
  const p = page();
  let started = await enter(p, row());
  ok(!started && calls.some(c=> c[0] === 'rpc' && c[1] === 'abandon_live_match') && calls.filter(c=> c[0] === 'toast').map(c=> c[1]).join() === 'TX:toast.rankdeck1-refused', '6. an illegal deck: the match never starts, one short line');
  ok(p.queued() && calls.some(c=> c[0] === 'rpc' && c[1] === 'find_ranked_match'), '6. ranked: back in the queue at once');
  p.liveQueueing = false; started = await enter(p, row({id: 'm-2'}));
  ok(!started && !calls.some(c=> c[0] === 'rpc' && c[1] === 'find_ranked_match'), '6. refused again within 2 minutes: not re-queued (a refused rival matched again cannot loop it)');
  const f = page(); await enter(f, row({ranked: false}));
  ok(!calls.some(c=> c[0] === 'rpc' && c[1] === 'find_ranked_match'), '6. a friendly invite: refused, no queue');
  const h = page(); started = await enter(h, row({player2_deck: honest}));
  ok(started && !calls.some(c=> c[0] === 'toast'), '6. an honest deck starts as before');
}

// ======================================================================= 7. texts
{
  const texts = read('bramblewood-texts.js');
  const en = {'toast.secrev3-disputed': 'Your opponent claimed a result before the match ended: no rating change.', 'ui.secrev3-expired': 'Expired'};
  for(const k of Object.keys(en)){
    ok(texts.includes(`"${k}": ${JSON.stringify(en[k])}`), `7. ${k} in the TEXT table`);
    const miss = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=>{ const p = JSON.parse(read(`lang/${c}.json`)); return !p[en[k]] || p[en[k]] === en[k]; });
    ok(!miss.length, `7. ${k} translated in all 12 packs` + (miss.length ? ' (missing ' + miss.join(', ') + ')' : ''));
  }
}

console.log(`secrev3-2026-12-16: ${n - fail} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ threw', e && e.stack || e); process.exit(1); });
