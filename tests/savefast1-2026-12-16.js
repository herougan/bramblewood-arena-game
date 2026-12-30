#!/usr/bin/env node
// 2026-12-16 (package SAVEFAST1, objective B6: server calls p95 <= 500 ms, the UI never waits on a save). The app's real network code against
// fakes (no network):
//   1. card_overrides: reads never carry deleted_snapshot (198 of 240 KB live); a deleted CARD row's snapshot is read on its own; the copy
//      survives a deploy (no full read per build); three timers firing at once send one poll
//   2. profiles: the sign-in, the supporter flag and Social share one read of the own row (3 requests -> 1); a failed read is not kept
//   3. progress (SAVEFAST1_PROGRESS + livePullProgress / livePushProgress): a marked cloud row means a load reads only updated_at and sends
//      nothing unchanged; a push is one conditional write (changed keys through progress_patch_v2, the whole blob without it); a row moved by
//      another device takes the full read-merge-write path and loses nothing; the save guard still holds (a lower score never goes up, a
//      load with less than the mark reads the blob and pulls, an admin reset goes the full way)
//   4. SYNC2: a push of more than 100 cards reads the account once (was a chain of 100-card reads)
//   5. no tap waits on a save: the results' buttons open on the local record while the server's share is out; a melt / fuse read gives up
//      the tap after 800 ms; no click handler awaits a push (the market's server retries excepted)
//   6. the proposed SQL (security invoker, conditional, grants, rollback), the log, the CHANGELOG entry
// BW_APP_SRC=<file> runs it on another arena_app.js (fail-before: the pre-SAVEFAST1 code fails sections 1-3; the run stops at 3b).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else console.log('  ok', m); };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const lineOf = start=>{ const i = src.indexOf(start); return i < 0 ? '' : src.slice(i, src.indexOf('\n', i)); };
const fakeStorage = ()=>{ const m = new Map(); return {getItem: k=> m.has(k) ? m.get(k) : null, setItem: (k, v)=> m.set(k, String(v)), removeItem: k=> m.delete(k), _m: m}; };
const sleep = ms=> new Promise(r=> setTimeout(r, ms));
const clone = v=> v == null ? v : JSON.parse(JSON.stringify(v));
const run = (code, ctx)=>{ try{ vm.runInNewContext(code, ctx); return true; }catch(e){ ok(false, 'VM load: ' + e.message); return false; } };

// a PostgREST stand-in for card_overrides / profiles / player_card_unlocks: select(cols).in/eq/gt(...).maybeSingle(); every request logged
function fakeDb(tables, opts){
  opts = opts || {}; const log = [];
  const from = table=>{ const st = {table, f: []};
    const api = { select(c){ st.op = 'select'; st.cols = c; return api; }, in(k, v){ st.f.push(['in', k, v]); return api; }, eq(k, v){ st.f.push(['eq', k, v]); return api; },
      gt(k, v){ st.f.push(['gt', k, v]); return api; }, maybeSingle(){ st.single = true; return api; }, order(k){ st.order = k; return api; }, then(res, rej){ return go().then(res, rej); } };
    async function go(){
      await sleep(opts.delay != null ? opts.delay : 2);
      const e = {table, op: st.op, cols: st.cols, f: st.f}; log.push(e);
      const err = opts.fail && opts.fail(e); if(err) return {data: null, error: err};
      let rows = (tables[table] || []).slice();
      st.f.forEach(([op, k, v])=>{ rows = rows.filter(r=> op === 'in' ? v.includes(r[k]) : op === 'eq' ? r[k] === v : r[k] > v); });
      if(st.order) rows.sort((a, b)=> a[st.order] < b[st.order] ? -1 : 1);
      if(opts.cap) rows = rows.slice(0, opts.cap); // PostgREST's page (max rows 1000)
      const cols = String(st.cols || '*').split(',').map(s=> s.trim());
      if(cols[0] !== '*') rows = rows.map(r=>{ const o = {}; cols.forEach(c=> o[c] = r[c] === undefined ? null : r[c]); return o; });
      return {data: st.single ? clone(rows[0] || null) : clone(rows), error: null};
    }
    return api; };
  return {from, log};
}

(async ()=>{
// ======================================================================= 1. card_overrides
{
  const table = Array.from({length: 30}, (_, i)=> ({id: i < 5 ? '__cfg:map-layout:m' + i : 'card-' + i, data: i === 7 || i === 3 ? null : {v: i}, deleted: i === 7 || i === 3,
    deleted_snapshot: {snap: i, big: 'x'.repeat(200)}, updated_at: '2026-11-0' + (1 + i % 9) + 'T00:00:00Z'}));
  const db = fakeDb({card_overrides: table}), ls = fakeStorage();
  const ctx = {localStorage: ls, JSON, Date, Object, Array, Number, String, Error, BUILD_ID: 'B1', sbClient: db, console};
  const loaded = run(between('// NET1_OVR:BEGIN', '// NET1_OVR:END') + '\n' + between('const NET1_OVR_COLS', ';') + '\n' + fnSrc('net1OvrSnaps') + '\n' + fnSrc('net1OvrCacheWrite') + '\n' + fnSrc('net1OvrLoadRows')
    + '\nthis.load = net1OvrLoadRows;', ctx);
  if(loaded){
    let r = await ctx.load();
    const reads = db.log.filter(e=> e.table === 'card_overrides');
    ok(reads.length === 2 && !reads[0].cols.includes('deleted_snapshot') && r.length === 30, '1. a full read leaves deleted_snapshot out (' + reads.map(e=> e.cols).join(' / ') + ')');
    const snapQ = reads[1] && reads[1].f.find(f=> f[0] === 'in');
    ok(snapQ && snapQ[2].join() === 'card-7' && /deleted_snapshot/.test(reads[1].cols), '1. only the deleted card row\'s snapshot is read (not the deleted __cfg row\'s)');
    ok(r.find(x=> x.id === 'card-7').deleted_snapshot.snap === 7 && !r.find(x=> x.id === 'card-8').deleted_snapshot, '1. the deleted card keeps its snapshot (Recently Deleted); live rows carry none');
    ctx.BUILD_ID = 'B2'; db.log.length = 0; r = await ctx.load();
    ok(db.log.length === 1 && db.log[0].cols === 'id, updated_at' && r.length === 30, '1. after a deploy (new BUILD_ID) the copy still serves: only ids + times are read');
    table[12] = Object.assign({}, table[12], {data: {v: 'new'}, updated_at: '2026-11-12T00:00:00Z'}); db.log.length = 0; r = await ctx.load();
    ok(db.log.length === 2 && !db.log[1].cols.includes('deleted_snapshot') && r.find(x=> x.id === 'card-12').data.v === 'new', '1. a changed live row is read again, without a snapshot');
    const fdb = fakeDb({card_overrides: table}, {fail: e=> /deleted_snapshot/.test(e.cols || '') ? {message: 'net'} : null}); ctx.sbClient = fdb; ls._m.clear();
    r = await ctx.load(); ok(Array.isArray(r) && r.length === 30 && !ls.getItem('bw_net1_ovr_cache_v1'), '1. a failed snapshot read: the rows still apply, no copy is kept (the next load reads again)');
  }
  // the poll: three timers at once send one request; its columns leave the snapshot out
  const pdb = fakeDb({card_overrides: table});
  const pctx = {sbClient: pdb, document: {hidden: false}, Date, Array, Object, String, JSON, cloudOverridesSince: '2026-11-01T00:00:00Z', cloudCardAdmin: true, NET1_OVR_POLL_PLAYER_MS: 300000,
    net1OvrCacheWrite(){}, applyCloudCfgRow(){}, CARD_ID_RENAMED: {}, cloudOverrideIds: new Set(), liveDeletes: {}, liveTombstones: {}, liveCards: {}, cloudCardData: r=> r.data, onCardsChanged(){}, currentTab: 'home'};
  if(run('var net1OvrPolledAt = 0;\n' + between('const NET1_OVR_COLS', ';') + '\n' + (lineOf('const SAVEFAST1_OVR_GAP_MS') || '') + '\n' + fnSrc('net1OvrSnaps') + '\n' + fnSrc('pollCloudOverrides') + '\nthis.poll = pollCloudOverrides;', pctx)){
    await Promise.all([pctx.poll(), pctx.poll(), pctx.poll()]);
    const polls = pdb.log.filter(e=> e.f.some(f=> f[0] === 'gt'));
    ok(polls.length === 1, '1. a tab\'s return (3 timers at once, admin) sends one poll (' + polls.length + ')');
    ok(polls[0] && !polls[0].cols.includes('deleted_snapshot'), '1. the poll leaves deleted_snapshot out');
  }
}

// ======================================================================= 2. profiles
{
  const prof = [{id: 'u1', rating: 1200, display_name: 'Bramble', friend_code: 'ABC123', premium: true}];
  const db = fakeDb({profiles: prof});
  const ctx = {sbClient: db, cloudUserId: 'u1', Date, Promise};
  if(run('let cloudOwnProfileRead = null;\n' + fnSrc('cloudOwnProfile') + '\nthis.own = cloudOwnProfile;', ctx)){
    const [a, b, c] = await Promise.all([ctx.own(), ctx.own(), ctx.own()]);
    ok(db.log.length === 1 && a.data.rating === 1200 && b.data.premium === true && c.data.friend_code === 'ABC123', '2. the sign-in, the supporter flag and Social share one read (' + db.log.length + ' requests)');
    ctx.own(true); await ctx.own(); ok(db.log.length === 2, '2. a write to the row (the first-sign-in upsert) drops the shared read');
    ctx.cloudUserId = 'u2'; await ctx.own(); ok(db.log.length === 3, '2. another account reads its own row');
    const fdb = fakeDb({profiles: prof}, {fail: ()=> ({message: 'net'})}); ctx.sbClient = fdb; ctx.cloudUserId = 'u3';
    const e1 = await ctx.own(); await ctx.own(); ok(e1.error && fdb.log.length === 2, '2. a failed read is not kept (the retry reads again)');
  }
  ok(/cloudOwnProfile\(\)/.test(fnSrc('applySessionIdentityInner')) && /cloudOwnProfile\(\)/.test(fnSrc('refreshPremiumFlag')) && /cloudOwnProfile\(\)/.test(fnSrc('socialInit')), '2. the three readers use it');
  ok(/upsert\(\{ id: uid, display_name[^\n]*cloudOwnProfile\(true\)/.test(fnSrc('applySessionIdentityInner')), '2. the new account\'s upsert drops it');
}

// ======================================================================= 3. progress
const cq = n=> JSON.stringify({completed: Array.from({length: n}, (_, i)=> 'm1:0-' + i)});
const pgTs = iso=> iso.replace(/Z$/, '+00:00'); // PostgREST's own spelling of a timestamptz
function world(opts){
  opts = opts || {};
  const ls = opts.ls || fakeStorage(); Object.entries(opts.local || {}).forEach(([k, v])=> ls.setItem(k, v));
  const srv = opts.srv || {row: opts.cloud ? {data: clone(opts.cloud), updated_at: opts.cloudAt || '2026-12-10T01:02:03.456789+00:00'} : null};
  const log = [];
  const ctx = {console: {log(){}, warn(){}, error(){}}, localStorage: ls, Date, JSON, Math, Promise, Object, Array, Set, Number, String, Map,
    LiveData: {available: true, progressPushedHash: null}, cloudUserId: 'u1', SEEN_KEY: 'bramblewood_arena_seen', DISCOVERED_KEY: 'bramblewood_arena_discovered',
    UI_FILTERS_KEY: 'bramblewood_ui_filters_v1', CODEX_LEVEL_KEY: 'bramblewood_codex_level_v1', myDiscoveredCardIds: new Set(), mySeenCardIds: null,
    cardStatsTrim: r=> r, hashStr: s=>{ let h = 0; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; },
    liveCanWrite: ()=> true, cloudSyncSettled: ()=> opts.settled !== false, liveTableMissing: e=> !!(e && e.code === '42P01'), migrateStoredNodeValue: (k, v)=> v,
    reloadCardSockets(){}, invalidateCardDefs(){}, codexReloadSticky(){}, cos2Boot(){}, renderHome(){}, renderPlay(){}, matchState: null, currentTab: 'home', ui12ProgressRepullAt: 0, mapResumeTried: false,
    BramblewoodCosmetics: require(path.join(ROOT, 'bramblewood-cosmetics.js'))};
  // the server: one row; the shrink guard as guard_progress_shrink (a lower score keeps the old row unless the admin marker rides along)
  const score = d=> ctx.$.progressScore(d || {});
  const guard = (oldD, newD)=> !(score(newD) < score(oldD)) || newD.bw_progress_shrink_ok === '1';
  const sameTs = (a, b)=> Date.parse(a) === Date.parse(b);
  const q = ()=>{ const st = {f: {}};
    const api = {
      select(c){ if(st.op === 'update') st.ret = c; else { st.op = 'select'; st.cols = c; } return api; }, eq(k, v){ st.f[k] = v; return api; }, neq(k, v){ st.not = v; return api; },
      maybeSingle(){ return api; }, upsert(r){ st.op = 'upsert'; st.row = r; return api; }, update(r){ st.op = 'update'; st.row = r; return api; },
      then(res, rej){ return go().then(res, rej); } };
    async function go(){
      await sleep(opts.delay || 3);
      const e = {op: st.op, cols: st.cols, not: st.not}; log.push(e);
      if(st.op === 'select'){
        if(opts.failRead) return {data: null, error: {message: 'network down', code: ''}};
        const r = srv.row; if(!r || (st.not && sameTs(r.updated_at, st.not))) return {data: null, error: null};
        if(st.cols === 'updated_at') return {data: {updated_at: r.updated_at}, error: null};
        if(st.cols === 'data, updated_at') return {data: clone(r), error: null};
        const out = {}; st.cols.split(',').forEach(c=>{ const m = /^(\w+):data->>(\w+)$/.exec(c.trim()); if(m) out[m[1]] = r.data[m[2]] == null ? null : r.data[m[2]]; }); return {data: out, error: null};
      }
      if(st.op === 'upsert'){
        e.bytes = JSON.stringify(st.row).length;
        if(!srv.row){ srv.row = {data: clone(st.row.data), updated_at: pgTs(st.row.updated_at)}; return {data: null, error: null}; }
        if(guard(srv.row.data, st.row.data)) srv.row = {data: clone(st.row.data), updated_at: pgTs(st.row.updated_at)}; else e.refused = true;
        return {data: null, error: null};
      }
      if(st.op === 'update'){
        e.bytes = JSON.stringify(st.row).length; e.cond = !!st.f.updated_at;
        const r = srv.row; if(!r || (st.f.updated_at && !sameTs(r.updated_at, st.f.updated_at))) return {data: [], error: null};
        if(guard(r.data, st.row.data)) srv.row = {data: clone(st.row.data), updated_at: pgTs(st.row.updated_at)}; else e.refused = true;
        return {data: [{updated_at: srv.row.updated_at}], error: null};
      }
      return {data: null, error: null};
    }
    return api; };
  const rpc = async (name, a)=>{ await sleep(opts.delay || 3); const e = {op: 'rpc:' + name, bytes: JSON.stringify(a).length, set: Object.keys(a.p_set || {}), unset: a.p_unset}; log.push(e);
    if(opts.noPatch || name !== 'progress_patch_v2') return {data: null, error: {code: 'PGRST202', message: 'Could not find the function public.progress_patch_v2'}};
    const r = srv.row; if(!r || !sameTs(r.updated_at, a.p_expect)) return {data: null, error: null};
    const nd = Object.assign({}, r.data, clone(a.p_set)); (a.p_unset || []).forEach(k=> delete nd[k]);
    if(guard(r.data, nd)) srv.row = {data: nd, updated_at: pgTs(a.p_at)}; else e.refused = true;
    return {data: srv.row.updated_at, error: null}; };
  ctx.sbClient = {from: q, rpc};
  const code = between('const PROGRESS_KEYS = [', 'const PROGRESS_LOCAL_AT_KEY').replace(/^const /gm, 'var ') + `\nvar PROGRESS_LOCAL_AT_KEY = 'bramblewood_progress_local_at';\n`
    + ['progressSnapshot', 'snapshotHash'].map(fnSrc).join('\n') + '\n' + between('// SAVE_GUARD_UI12:BEGIN', '// SAVE_GUARD_UI12:END') + '\n' + between('// SAVEFAST1_PROGRESS:BEGIN', '// SAVEFAST1_PROGRESS:END')
    + `\nvar PROGRESS_SHRINK_OK_KEY = 'bw_progress_shrink_ok';\n` + ['progressShrinkOk', 'rpcMissing', 'livePullProgress', 'livePushProgress'].map(fnSrc).join('\n')
    + '\nvar cloudCopiesColumn = null, cloudOwnProfileRead = null;\n' + between('// CLOUD_READS:BEGIN', '// CLOUD_READS:END')
    + '\nthis.$ = {progressScore, livePullProgress, livePushProgress, mark: typeof sf1ProgressMarkOf === "function" ? sf1ProgressMarkOf : ()=> null, patchMissing: ()=> typeof sf1PatchMissing !== "undefined" && sf1PatchMissing};';
  run(code, ctx);
  return {ctx, ls, srv, log, $: ctx.$ || {}};
}
const ops = w=> w.log.map(e=> e.op === 'select' ? (e.not ? 'if moved: ' : '') + 'select(' + (e.cols === 'updated_at' || e.cols === 'data, updated_at' ? e.cols : 'merge-keys') + ')' : e.op + (e.cond ? '(cond)' : '')).join(' ');
const BIG = {bramblewood_conquest_progress_v1: cq(6), bramblewood_arena_seen: JSON.stringify(Array.from({length: 400}, (_, i)=> 'card-' + i)),
  bramblewood_recent_opponents_v1: JSON.stringify(Array.from({length: 200}, (_, i)=> ({n: 'opp' + i}))), bramblewood_player_xp_v1: JSON.stringify({xp: 500}), bramblewood_quests_v1: '{"q":1}'};
{
  // a. the first sign-in on this device: the whole blob, pulled, and marked
  const ls = fakeStorage(), srv = {row: {data: clone(BIG), updated_at: '2026-12-10T01:02:03.456789+00:00'}};
  let w = world({ls, srv, local: {bramblewood_quests_v1: '{"q":0}'}});
  ok(await w.$.livePullProgress() === true && ops(w) === 'select(data, updated_at)', '3a. first load on a device: the whole blob is read (' + ops(w) + ')');
  const m0 = w.$.mark('u1'); ok(m0 && m0.at === srv.row.updated_at && m0.score === w.$.progressScore(BIG), '3a. the pulled row is marked (its updated_at, its score)');
  // b. a push after a fight: one request, only the changed keys
  w.log.length = 0; w.ls.setItem('bramblewood_quests_v1', '{"q":2}'); w.ls.setItem('bramblewood_player_xp_v1', JSON.stringify({xp: 600}));
  w.$.livePushProgress(false); await sleep(40);
  const r1 = w.log[0] || {};
  ok(w.log.length === 1 && r1.op === 'rpc:progress_patch_v2' && r1.set.sort().join() === 'bramblewood_player_xp_v1,bramblewood_quests_v1,bw_saves_v1', '3b. a push is one request with only the changed keys (' + ops(w) + ' ' + (r1.set || []).join() + ')');
  ok(r1.bytes < JSON.stringify(BIG).length / 4, `3b. the request carries ${r1.bytes} bytes of a ${JSON.stringify(BIG).length}-byte blob`);
  ok(srv.row.data.bramblewood_quests_v1 === '{"q":2}' && srv.row.data.bramblewood_arena_seen === BIG.bramblewood_arena_seen && Date.parse(w.$.mark('u1').at) === Date.parse(srv.row.updated_at), '3b. the cloud holds the whole new blob; the mark moved with it');
  // c. a reload, nothing changed: updated_at only, nothing sent
  w = world({ls, srv}); ok(await w.$.livePullProgress() === true && ops(w) === 'if moved: select(data, updated_at)' && w.log[0].not === w.$.mark('u1').at, '3c. a reload asks for the blob only if it moved: no row comes back (' + ops(w) + ')');
  await sleep(30); ok(w.log.length === 1 && w.ctx.LiveData.progressPushedHash, '3c. an unchanged blob is not sent again');
  // d. a reload with a change made offline: one conditional patch of the changed key (2026-12-31, OPT2: the mark knows every key's print; before, the whole blob went up)
  ls.setItem('bramblewood_quests_v1', '{"q":3}'); w = world({ls, srv}); await w.$.livePullProgress(); await sleep(40);
  ok(ops(w) === 'if moved: select(data, updated_at) rpc:progress_patch_v2' && w.log[1].set.join() === 'bramblewood_quests_v1,bw_saves_v1' && w.log[1].bytes < 400 && srv.row.data.bramblewood_quests_v1 === '{"q":3}', '3d. a change made since: one read that brings nothing back, then only the changed key goes up (' + ops(w) + ')');
  // e. another device wrote meanwhile: no write lands on the moved row; the full path keeps the other device's seen cards
  srv.row = {data: Object.assign(clone(srv.row.data), {bramblewood_arena_seen: JSON.stringify(JSON.parse(BIG.bramblewood_arena_seen).concat(['phone-card']))}), updated_at: '2026-12-16T09:00:00.123456+00:00'};
  ls.setItem('bramblewood_arena_seen', JSON.stringify(JSON.parse(BIG.bramblewood_arena_seen).concat(['desk-card'])));
  w.log.length = 0; w.$.livePushProgress(false); await sleep(60);
  const seen = new Set(JSON.parse(srv.row.data.bramblewood_arena_seen));
  ok(ops(w) === 'rpc:progress_patch_v2 select(data, updated_at) rpc:progress_patch_v2' && seen.has('phone-card') && seen.has('desk-card'), '3e. a row moved by another device: the conditional write matches nothing, then read-merge-write keeps both (' + ops(w) + ')');
  ok(new Set(JSON.parse(ls.getItem('bramblewood_arena_seen'))).has('phone-card'), '3e. and this device gains the other\'s entry');
  // f. the other device is richer; this one reloads: the row moved, so the whole blob is read and the richer cloud wins
  srv.row = {data: Object.assign(clone(srv.row.data), {bramblewood_conquest_progress_v1: cq(9)}), updated_at: '2026-12-16T10:00:00.000001+00:00'};
  w = world({ls, srv}); await w.$.livePullProgress();
  ok(ops(w) === 'if moved: select(data, updated_at)' && JSON.parse(ls.getItem('bramblewood_conquest_progress_v1')).completed.length === 9, '3f. a moved row: that one request brings the whole blob and the richer cloud is loaded (' + ops(w) + ')');
}
{
  // g. the save guard: this device holds less than the mark (a wiped or rolled-back save): the blob is read and pulled, never pushed over
  const ls = fakeStorage(), srv = {row: {data: clone(BIG), updated_at: '2026-12-10T01:02:03.456789+00:00'}};
  let w = world({ls, srv}); await w.$.livePullProgress(); await sleep(20);
  ls.setItem('bramblewood_conquest_progress_v1', cq(1)); w = world({ls, srv}); await w.$.livePullProgress(); await sleep(40);
  ok(ops(w).startsWith('select(data, updated_at)') && JSON.parse(ls.getItem('bramblewood_conquest_progress_v1')).completed.length === 6 && !w.log.some(e=> e.op !== 'select'),
    '3g. less here than the mark: the whole blob is read and pulled; nothing goes up (' + ops(w) + ')');
  // h. a lower score than the cloud's never goes up, mark or not
  ls.setItem('bramblewood_conquest_progress_v1', cq(2)); w.log.length = 0; w.$.livePushProgress(true); await sleep(30);
  ok(!w.log.some(e=> e.op === 'update' || e.op === 'upsert' || /^rpc/.test(e.op)) && JSON.parse(srv.row.data.bramblewood_conquest_progress_v1).completed.length === 6, '3h. an emptier blob is never sent (' + ops(w) + ')');
  // i. an admin reset (the shrink marker) goes the full way and clears the mark
  ls.setItem('bramblewood_conquest_progress_v1', cq(2)); ls.setItem('bw_progress_shrink_ok', '1'); w.log.length = 0; w.$.livePushProgress(true); await sleep(40); // (3h's refusal pulled the richer cloud back: the smaller save is set again)
  ok(ops(w) === 'select(data, updated_at) upsert' && JSON.parse(srv.row.data.bramblewood_conquest_progress_v1).completed.length === 2 && !w.$.mark('u1') && !ls.getItem('bw_progress_shrink_ok'), '3i. an admin reset: read-merge-write with the marker, the mark is cleared (' + ops(w) + ')');
  // j. a failed updated_at read: the account stays unsettled, nothing is written
  const ls2 = fakeStorage(); let w2 = world({ls: ls2, srv: {row: {data: clone(BIG), updated_at: '2026-12-10T01:02:03.456789+00:00'}}}); await w2.$.livePullProgress();
  w2 = world({ls: ls2, srv: w2.srv, failRead: true}); ok(await w2.$.livePullProgress() === false && w2.log.every(e=> e.op === 'select'), '3j. a failed read: false (retried), nothing written');
}
{
  // k. before progress_patch_v2 is applied: the first push learns it is missing, reads the row and sends the whole blob conditionally (with the keys only a newer build knows)
  const ls = fakeStorage(), srv = {row: {data: clone(BIG), updated_at: '2026-12-10T01:02:03.456789+00:00'}};
  const w = world({ls, srv, noPatch: true}); await w.$.livePullProgress();
  w.log.length = 0; ls.setItem('bramblewood_quests_v1', '{"q":5}'); w.$.livePushProgress(false); await sleep(40);
  ok(ops(w) === 'rpc:progress_patch_v2 select(data, updated_at) update(cond)' && srv.row.data.bramblewood_quests_v1 === '{"q":5}' && w.$.patchMissing(), '3k. no progress_patch_v2 yet: the whole blob goes as one conditional write (' + ops(w) + ')');
  w.log.length = 0; ls.setItem('bramblewood_quests_v1', '{"q":6}'); w.$.livePushProgress(false); await sleep(40);
  ok(ops(w) === 'select(data, updated_at) update(cond)' && srv.row.data.bramblewood_quests_v1 === '{"q":6}', '3k. the next push does not ask for it again (' + ops(w) + ')');
  // m. an odd answer from the server (a test double's [] for any rpc): the row is read to see
  { const ls2 = fakeStorage(), srv2 = {row: {data: clone(BIG), updated_at: '2026-12-10T01:02:03.456789+00:00'}}; const w4 = world({ls: ls2, srv: srv2}); await w4.$.livePullProgress();
    const rpc0 = w4.ctx.sbClient.rpc; w4.ctx.sbClient.rpc = async (...a)=>{ await rpc0(...a).catch(()=>{}); return {data: [], error: null}; };
    w4.log.length = 0; ls2.setItem('bramblewood_quests_v1', '{"q":7}'); w4.$.livePushProgress(false); await sleep(60);
    ok(ops(w4) === 'rpc:progress_patch_v2 select(data, updated_at)' && w4.ctx.LiveData.progressPushedHash && srv2.row.data.bramblewood_quests_v1 === '{"q":7}', '3m. an odd rpc answer: the row is read, the save is in it, nothing is sent twice (' + ops(w4) + ')'); }
  // l. a brand-new account (no cloud row): no mark, the plain upsert as before, then marked
  const w3 = world({local: {bramblewood_quests_v1: '{"q":1}'}}); await w3.$.livePullProgress(); await sleep(40);
  ok(/select\(data, updated_at\).*upsert/.test(ops(w3)) && w3.srv.row && w3.$.mark('u1'), '3l. a new account: the blob goes up with the plain upsert and is then marked (' + ops(w3) + ')');
}
ok(!/sf1ProgressMark|bw_progress_cloud_v1/.test(between('const PROGRESS_KEYS = [', 'const PROGRESS_LOCAL_AT_KEY')), '3. the mark stays on this device (not in PROGRESS_KEYS)');

// ======================================================================= 4. SYNC2's read before a push
{
  const rows = Array.from({length: 250}, (_, i)=> ({profile_id: 'u1', card_id: 'c' + i, level: 1, copies: []}));
  const mk = (tbl, opts)=>{ const db = fakeDb({player_card_unlocks: tbl || rows}, opts), ls = fakeStorage(); const sent = new Map();
    const ctx = {sbClient: db, cloudUserId: 'u1', localStorage: ls, SYNC2_BASE_KEY: 'bramblewood_sync2_copy_base_v1', Set, Array, Object, JSON,
      copiesOtherTab: ()=> false, copyModelOn: ()=> true, cloudApplyCopyLevels: ()=> false, saveCardLevels(){}, net1CardSent: ()=> sent, net1CardRowKey: r=> String(r.level), sync2BaseRead: ()=> ({}), sync2BaseHold(){}};
    run(fnSrc('cloudCardRows') + '\n' + fnSrc('sync2BeforePush') + '\nthis.read = sync2BeforePush;', ctx); return {db, ctx, sent}; };
  let t = mk(); ok(await t.ctx.read(rows.map(r=> r.card_id)) === true && t.db.log.length === 1 && t.sent.size === 250, '4. 250 cards: one read of the account (' + t.db.log.length + ' requests)');
  t = mk(); await t.ctx.read(['c1', 'c2', 'c300']); ok(t.db.log.length === 1 && t.db.log[0].f.some(f=> f[0] === 'in') && t.sent.size === 2, '4. a few cards: one read of just those');
  t = mk(); await t.ctx.read(rows.slice(0, 150).map(r=> r.card_id)); ok(t.sent.size === 150, '4. the account read keeps only the asked cards');
  // review 12-16: PostgREST answers 1000 rows at most; a full page means rows may be missing: the next page is read (2026-12-31, OPT2; it was 100-card chunks)
  const big = Array.from({length: 1200}, (_, i)=> ({profile_id: 'u1', card_id: 'b' + i, level: 1, copies: []})), want = big.slice(1000, 1150).map(r=> r.card_id);
  t = mk(big, {cap: 1000}); ok(await t.ctx.read(want) === true && t.db.log.length === 2 && t.sent.size === 150, '4. 1000 rows back (a full page): the next page has the 150 asked cards (' + t.db.log.length + ' requests, ' + t.sent.size + ' found)');
}

// ======================================================================= 5. no tap waits on a save
{
  const S = {}; run(fnSrc('matchRewardSettled') + '\n' + fnSrc('matchResultPending') + '\nthis.settled = matchRewardSettled; this.pending = matchResultPending;', Object.assign(S, {Date}));
  const m = {resultDecided: true, resultDecidedAt: Date.now(), rewardRecorded: true, fightReward: {local: {gold: 10}, settled: false}};
  ok(S.settled && S.settled(m) === true && S.pending(m) === false, '5. the results\' buttons and Quit open on the local record while the server\'s share is out');
  ok(S.settled && S.settled({resultDecided: true, rewardRecorded: false}) === false, '5. they still wait for the local record (ED #9: one result per match)');
  ok(/fr\.settled = true; fr\.by = 'browser'/.test(fnSrc('fightRewardPayLocal')) && /if\(!fr \|\| fr\.settled\) return;/.test(fnSrc('settleFightReward')) && /setTimeout\(\(\)=>\{ try\{ fightRewardPayLocal\(m\)/.test(fnSrc('fightRewardBegin')),
    '5. the server\'s share still pays once (fightReward.settled) and the 10 s safety net stays');
  // the melt / fuse read: a read that never answers gives up the tap after SYNC2_SPEND_WAIT_MS
  const ctx = {sbClient: {}, isSignedIn: ()=> true, cloudSyncSettled: ()=> true, cloudCopiesColumn: true, copyModelReady: true, Promise, setTimeout, sync2BeforePush: ()=> new Promise(()=>{})};
  if(run(lineOf('const SYNC2_SPEND_WAIT_MS') + '\n' + fnSrc('sync2ReadBeforeSpend') + '\nthis.spend = sync2ReadBeforeSpend; this.W = SYNC2_SPEND_WAIT_MS;', ctx)){
    const t0 = Date.now(); await ctx.spend(['c1']); const dt = Date.now() - t0;
    ok(ctx.W === 2000 && dt >= ctx.W - 50 && dt < ctx.W + 300, `5. a melt / fuse waits ${dt} ms at most for a read that never answers (cap ${ctx.W} ms: cold reads reach 1.5 s)`);
    ctx.sync2BeforePush = ()=> Promise.reject(new Error('boom')); ok(await ctx.spend(['c1']) === undefined, '5. a failed read never throws into the tap');
  }
  // review 12-16: a read that loses the race moves the base when it lands, which stops the spend's own push; so it sends the cards after it merged
  { const mk2 = (ms, okv)=>{ const c = {sbClient: {}, isSignedIn: ()=> true, cloudSyncSettled: ()=> true, cloudCopiesColumn: true, copyModelReady: true, Promise, setTimeout, pushes: 0,
      sync2BeforePush: ()=> new Promise(r=> setTimeout(()=> r(okv), ms)), cloudPushCardLevels(){ c.pushes++; }};
      run(lineOf('const SYNC2_SPEND_WAIT_MS').replace(/= \d+;/, '= 40;') + '\n' + fnSrc('sync2ReadBeforeSpend') + '\nthis.spend = sync2ReadBeforeSpend;', c); return c; };
    let c = mk2(120, true); await c.spend(['c1']); const at0 = c.pushes; await sleep(150);
    ok(at0 === 0 && c.pushes === 1, `5. a read slower than the cap: the tap goes on, and once the read has merged the cards are pushed (${at0} -> ${c.pushes})`);
    c = mk2(5, true); await c.spend(['c1']); await sleep(60); ok(c.pushes === 0, '5. a read inside the cap: no extra push (the spend\'s own save sends it)');
    c = mk2(120, false); await c.spend(['c1']); await sleep(150); ok(c.pushes === 0, '5. a late read that failed or was stale merges nothing and pushes nothing');
  }
  // no click handler awaits a push (the market's server retries need the server's answer and are excepted)
  const PUSH = /await (cloudPush\w*|livePushProgress|deckSyncFlush|handInFight|settleFightReward|cloudPullState|livePullProgress|sync2BeforePush)\(/;
  const bad = []; const re = /(?:addEventListener\('click',\s*async|\.onclick\s*=\s*async)\s*\([^)]*\)\s*=>\s*\{/g; let mm;
  while((mm = re.exec(src))){ let d = 0, k = mm.index + mm[0].length - 1; for(; k < src.length; k++){ if(src[k] === '{') d++; else if(src[k] === '}'){ d--; if(!d) break; } }
    const body = src.slice(mm.index, k + 1); if(PUSH.test(body) && !/rpcV2\('(buy_listing|create_listing)'/.test(body)) bad.push(src.slice(0, mm.index).split('\n').length); }
  ok(!bad.length, '5. no click handler awaits a push (lines: ' + (bad.join(', ') || 'none') + ')');
}

// ======================================================================= 6. the SQL proposal, the log, the CHANGELOG
{
  const sqlP = path.join(ROOT, 'supabase/proposed/savefast1-2026-12-16.sql'), sql = fs.existsSync(sqlP) ? fs.readFileSync(sqlP, 'utf8') : '';
  ok(/NOT applied|APPLIED 2026-12-16/.test(sql) && /create or replace function public\.progress_patch_v2\(/i.test(sql), '6. the proposal is filed with progress_patch_v2 (applied 12-16 17:00 SGT on the owner\'s "Apply.", SAVEFAST1-1)');
  ok(/security invoker/i.test(sql) && /set search_path = ''/i.test(sql) && /\(select auth\.uid\(\)\)/.test(sql) && /updated_at = p_expect/.test(sql), '6. it runs as the caller (RLS and guard_progress_shrink apply), fixed search_path, own row only, conditional on updated_at');
  ok(/revoke all on function public\.progress_patch_v2[^;]*from public, anon/i.test(sql) && /grant execute on function public\.progress_patch_v2[^;]*to authenticated/i.test(sql), '6. only signed-in players may call it');
  ok(/-- Rollback: drop function if exists public\.progress_patch_v2/i.test(sql), '6. one rollback line');
  const logP = path.join(ROOT, 'docs/design/savefast1-log-2026-12-16.md'); ok(fs.existsSync(logP) && /origin_time/.test(fs.readFileSync(logP, 'utf8')), '6. the log holds the evidence');
  ok(/^## .*Package SAVEFAST1\b/m.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), '6. the CHANGELOG has the SAVEFAST1 entry (later packages sit above it)');
}
console.log(`savefast1: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ threw', e && e.stack || e); process.exit(1); });
