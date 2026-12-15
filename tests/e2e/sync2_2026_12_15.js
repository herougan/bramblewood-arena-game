#!/usr/bin/env node
// 2026-12-15 (package SYNC2, owner 12-15 08:49: "You put some cards that i didnt have enough of. Eg ember jackal."): one test account on two
// browser contexts (separate localStorage: a desktop at 1366 and a phone at 390), the built index.html, against a fake cloud held by this script
// (player_card_unlocks with the copies check, player_decks; every other table empty). Requests to Supabase are blocked: nothing reaches the
// live project. The sign-in steps are the app's own: cloudPullState(), then the account settles and cloudPushCardLevels() runs.
//   A. the owner's case: the desktop holds 2 Ember Jackals (the uids of his live row), the phone 1 of its own; the phone's deck builder refuses a
//      second one before its sign-in read and takes it after (it owns the account's 2)
//   B. a Jackal fused on the desktop: the phone's next load drops it and cuts its deck 2 -> 1, the toast on screen, the cut deck sent
//   C. both devices get a new Jackal at once and each pushes: both copies on the server, both devices hold the same 3 after a reload
// Build first. Run under bash tools/pipeline/locked.sh (the two cores are shared).   node tests/e2e/sync2_2026_12_15.js
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; console.log((c ? '  ok ' : '  x ') + m); if(!c) fail++; return !!c; };
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
function serve(){ return new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  fs.readFile(f, (e, b)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); }); }
function pwLib(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ try{ return require('/opt/npm-tools/node_modules/playwright'); }catch(e3){ return null; } } } }

// ---------------- the fake cloud ----------------
const UID = 'acct-sync2-e2e', JACKAL = 'ember-jackal', LIVE = ['cmvxkde7f47j6', 'cmvxkdf9kmrf8'];
const db = {player_card_unlocks: [], player_decks: []}, log = [];
const copiesOk = c=> c == null || (Array.isArray(c) && c.length <= 200 && c.every(e=> e && typeof e === 'object' && String(e.u == null ? '' : e.u).length <= 40 && /^[0-9]{1,2}$/.test(String(e.l)) && e.l <= 25));
const keyOf = (t, r)=> t === 'player_card_unlocks' ? r.profile_id + '|' + r.card_id : r.id;
function handle(st){
  const rows = db[st.t]; log.push({t: st.t, op: st.op, n: st.payload ? [].concat(st.payload).length : 0, in: st.inF ? st.inF[1].length : 0});
  if(!rows) return {data: st.single ? null : [], error: null};
  const match = r=> st.f.every(([k, v])=> r[k] === v) && (!st.inF || st.inF[1].includes(r[st.inF[0]]));
  if(st.op === 'select'){ const want = st.cols === '*' ? null : st.cols.split(',').map(s=> s.trim()); const out = rows.filter(match).map(r=>{ const o = {}; (want || Object.keys(r)).forEach(k=>{ o[k] = k in r ? JSON.parse(JSON.stringify(r[k])) : null; }); return o; });
    return {data: st.single ? (out[0] || null) : out, error: null}; }
  if(st.op === 'upsert'){ const list = [].concat(st.payload);
    for(const r of list){ if(r.profile_id !== UID) return {data: null, error: {code: '42501', message: 'new row violates row-level security policy'}};
      if(st.t === 'player_card_unlocks' && !copiesOk(r.copies)) return {data: null, error: {code: '23514', message: 'new row violates check constraint "player_card_unlocks_copies_ok"'}}; }
    list.forEach(r=>{ const old = rows.find(x=> keyOf(st.t, x) === keyOf(st.t, r)); if(old) Object.assign(old, JSON.parse(JSON.stringify(r))); else rows.push(JSON.parse(JSON.stringify(r))); });
    return {data: null, error: null}; }
  if(st.op === 'update'){ rows.filter(match).forEach(r=> Object.assign(r, st.payload)); return {data: null, error: null}; }
  if(st.op === 'delete'){ db[st.t] = rows.filter(r=> !match(r)); return {data: null, error: null}; }
  return {data: null, error: {message: 'not in the fake cloud'}};
}
const jackals = ()=>{ const r = db.player_card_unlocks.find(x=> x.card_id === JACKAL); return r && Array.isArray(r.copies) ? r.copies.map(e=> e.u).sort() : []; };
// the page side: an sbClient that sends each query here, the account signed in (not anonymous)
const INSTALL = `window.__sync2Install = ()=>{
  const mk = t=>{ const st = {t, op: 'select', cols: '*', f: [], inF: null, payload: null, single: false}; const api = {
    select(c){ if(st.op === 'select') st.cols = c || '*'; return api; }, upsert(r){ st.op = 'upsert'; st.payload = r; return api; }, insert(r){ st.op = 'upsert'; st.payload = r; return api; },
    update(o){ st.op = 'update'; st.payload = o; return api; }, delete(){ st.op = 'delete'; return api; }, eq(k, v){ st.f.push([k, v]); return api; }, in(k, v){ st.inF = [k, v]; return api; },
    maybeSingle(){ st.single = true; return api; }, single(){ st.single = true; return api; }, order(){ return api; }, limit(){ return api; }, range(){ return api; }, gt(){ return api; }, gte(){ return api; },
    lt(){ return api; }, neq(){ return api; }, is(){ return api; }, or(){ return api; },
    then(res, rej){ return window.__sync2Cloud(JSON.stringify(st)).then(s=> JSON.parse(s)).then(res, rej); } }; return api; };
  const ch = ()=>{ const c = {on: ()=> c, subscribe: ()=> c, send: async ()=> ({}), track: async ()=> ({}), unsubscribe: async ()=> ({})}; return c; };
  sbClient = {from: mk, rpc: async ()=> ({data: null, error: {code: 'PGRST202', message: 'not in the fake cloud'}}), channel: ch, removeChannel: async ()=>{},
    auth: {getSession: async ()=> ({data: {session: null}}), onAuthStateChange: ()=> ({data: {subscription: {unsubscribe(){}}}}), signOut: async ()=> ({error: null})}};
  cloudUserId = ${JSON.stringify(UID)}; cloudIsAnonymous = false; cloudSyncSettledUid = null; };`;

async function device(b, url, w, h){
  const ctx = await b.newContext({viewport: {width: w, height: h}, isMobile: w < 700, hasTouch: w < 700, deviceScaleFactor: w < 700 ? 2 : 1});
  await ctx.route(/supabase\.(co|in)/, r=> r.abort()); // nothing reaches the live project (no anonymous account is made)
  const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e=> pg.errs.push(String(e).slice(0, 200)));
  await pg.exposeFunction('__sync2Cloud', s=> JSON.stringify(handle(JSON.parse(s))));
  await pg.addInitScript(SKIP); await pg.goto(url); await boot(pg); pg.ctx = ctx; return pg;
}
async function boot(pg){ await pg.waitForFunction("typeof cloudPullState === 'function' && typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
  await pg.evaluate(async()=>{ try{ await cloudInitPromise; }catch(e){} }); await pg.evaluate(INSTALL); }
// the app's sign-in for an existing account: the whole save read, then the account settles and the copies made here go up (applySessionIdentityInner)
const signIn = pg=> pg.evaluate(async()=>{ window.__sync2Install(); const okk = await cloudPullState(); cloudSyncSettledUid = cloudUserId; await cloudPushCardLevels(); try{ await deckSyncFlush(); }catch(e){} return okk; });
const mine = pg=> pg.evaluate(id=> (myCardCopies[id] || []).map(c=> c.uid).sort(), JACKAL);
const tryAdd = pg=> pg.evaluate(id=>{ const c = {[id]: 1}; try{ myLeaderId = myLeaderId === id ? 'wandering-traveller' : myLeaderId; }catch(e){} deckCardClick({shiftKey: false}, id, c, '#sync2None', '#sync2None', ()=>{}, true); return c[id]; }, JACKAL);

(async()=>{
  const PW = pwLib(); if(!PW){ console.log('  (skipped: no playwright)'); process.exit(0); }
  if(!fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  x build first (index.html missing)'); process.exit(1); }
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const exe = ['/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(f=> fs.existsSync(f));
  const b = await PW.chromium.launch(Object.assign({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']}, exe ? {executablePath: exe} : {}));
  const shots = path.join(ROOT, 'tests', 'e2e', 'shots', 'sync2'); fs.mkdirSync(shots, {recursive: true});
  try{
    // ======================= A. the owner's case =======================
    console.log('-- A. the desktop holds 2 Ember Jackals, the phone 1');
    const desk = await device(b, url, 1366, 900);
    await desk.evaluate(({id, uids})=>{ myCardCopies[id] = [{uid: uids[0], level: 3, foil: false}, {uid: uids[1], level: 1, foil: false}]; myUnlockedCardIds.add(id); copyModelSync(id); saveCardCopies(); saveUnlockedCardIds(true); saveCardLevels(true); }, {id: JACKAL, uids: LIVE});
    ok(await signIn(desk), 'A. the desktop signs in (its first read: the account is empty)');
    ok(jackals().join() === LIVE.slice().sort().join(), `A. the account lists the desktop's 2 Jackals (${jackals()})`);
    const phone = await device(b, url, 390, 844);
    await phone.evaluate(id=>{ myCardCopies[id] = [{uid: 'cphone1', level: 1, foil: false}]; myUnlockedCardIds.add(id); copyModelSync(id); saveCardCopies(); saveUnlockedCardIds(true); }, JACKAL);
    ok(await tryAdd(phone) === 1, 'A. before its sign-in read the phone\'s deck builder refuses a 2nd Ember Jackal (it owns 1)');
    ok(await signIn(phone), 'A. the phone signs in');
    const p1 = await mine(phone);
    ok(p1.length === 2 && p1.join() === LIVE.slice().sort().join(), `A. the phone now holds the account's 2 Jackals, same uids (${p1})`);
    ok(await phone.evaluate(id=> ownedCopiesOf(id) === 2 && deckCopyLimit(id) >= 2, JACKAL), 'A. the deck limit sees 2 owned');
    ok(await tryAdd(phone) === 2, 'A. and the deck builder takes the 2nd Jackal');
    ok(jackals().length === 2, `A. the account still lists 2 (nothing phantom: the phone's own plain copy took the desktop's uid) (${jackals()})`);
    // the phone's main deck holds both Jackals (the real builder path: the working copy, then saveMyDeck)
    await phone.evaluate(async id=>{ myDeckCounts[id] = 2; saveMyDeck(); await deckSyncFlush(); }, JACKAL);
    ok(await phone.evaluate(id=> (getActiveDeck().counts || {})[id], JACKAL) === 2, 'A. the phone\'s deck holds 2 Jackals');

    // ======================= B. fused on the desktop =======================
    console.log('-- B. a Jackal fused on the desktop');
    await desk.evaluate(async id=>{ spendCopies(id, 1); await cloudPushCardLevels(); }, JACKAL);
    ok(jackals().length === 1, `B. the account lists 1 Jackal after the desktop's push (${jackals()})`);
    await phone.reload(); await boot(phone);
    ok(await signIn(phone), 'B. the phone loads again and reads the account');
    ok((await mine(phone)).join() === jackals().join(), `B. the phone drops the fused Jackal (${await mine(phone)})`);
    ok(await phone.evaluate(id=> (getActiveDeck().counts || {})[id], JACKAL) === 1 && await phone.evaluate(id=> myDeckCounts[id], JACKAL) === 1, 'B. its deck is cut to 1');
    const toast = await phone.evaluate(()=> Array.from(document.querySelectorAll('#toastHost .toast')).map(t=> t.textContent).join(' | '));
    ok(/Spent on another device, so your decks hold fewer: Ember Jackal 2→1/.test(toast), `B. the toast says so on screen (${toast.slice(0, 160)})`);
    await phone.screenshot({path: path.join(shots, 'phone-deck-cut-390.png')});
    const deckRow = db.player_decks.find(r=> r.counts && r.counts[JACKAL] != null);
    ok(deckRow && deckRow.counts[JACKAL] === 1, `B. the cut deck went up (${deckRow && deckRow.counts[JACKAL]})`);

    // ======================= C. both devices add at once =======================
    console.log('-- C. a new Jackal on both devices at once');
    await Promise.all([desk, phone].map(pg=> pg.evaluate(id=>{ grantCardCopy(id); saveUnlockedCardIds(true); }, JACKAL)));
    await desk.evaluate(()=> cloudPushCardLevels()); await phone.evaluate(()=> cloudPushCardLevels());
    ok(jackals().length === 3, `C. both new Jackals are on the server (the phone's push read the desktop's first) (${jackals().length})`);
    await desk.reload(); await boot(desk); ok(await signIn(desk), 'C. the desktop loads again');
    const d3 = await mine(desk), p3 = await mine(phone);
    ok(d3.length === 3 && d3.join() === p3.join() && d3.join() === jackals().join(), `C. both devices hold the same 3 (${d3.length} / ${p3.length})`);
    const reads = log.filter(e=> e.t === 'player_card_unlocks' && e.op === 'select' && e.in);
    ok(reads.length >= 2 && reads.every(e=> e.in <= 100), `C. each push read only the rows it sent (${reads.map(e=> e.in)})`);

    for(const pg of [desk, phone]) ok(!pg.errs.length, `no page errors (${pg.errs.slice(0, 2)})`);
  }catch(e){ ok(false, 'threw ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log(`\nsync2 e2e: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
