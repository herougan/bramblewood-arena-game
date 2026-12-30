#!/usr/bin/env node
/* 2026-12-31 (package OPT2, step 4): the progress save between two builds of the game. With the service worker (opt6) a device on a slow line may start the build before the
   newest one. A build only ever takes away save keys of its own PROGRESS_KEYS; the ones a newer build saved stay as they are, and are read once this build knows them.
   BW_APP_SRC=<another arena_app.js> runs it on that file. No network, no browser: the game's own code against one row in memory. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c) bad++; console.log((c ? '  ok ' : '  ✗ ') + m); };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return ''; const j = src.indexOf('\n}\n', i), l = src.slice(i + 1, src.indexOf('\n', i + 1)); return /\}\s*(\/\/.*)?$/.test(l) ? '\n' + l : src.slice(i, j + 2); };
const clone = v=> JSON.parse(JSON.stringify(v)), tick = async (k = 40)=>{ for(let i = 0; i < k; i++) await new Promise(r=> setImmediate(r)); };
const store = ()=>{ const m = new Map(), s = {m, no: null, getItem: k=> m.has(k) ? m.get(k) : null, setItem(k, v){ if(s.no === k) throw new Error('QuotaExceededError'); m.set(k, String(v)); }, removeItem: k=>{ m.delete(k); }}; return s; };
const CQ = 'bramblewood_conquest_progress_v1', QUEST = 'bramblewood_quests_v1', RUN = 'bramblewood_dungeon_run_v1', SEEN = 'bramblewood_arena_seen', MARKER = 'bw_progress_shrink_ok', NEW = 'bramblewood_next_build_v1', NEWM = 'bramblewood_next_merge_v1';
const cq = k=> JSON.stringify({completed: Array.from({length: k}, (_, i)=> 'm1:0-' + i)}), NOW = Date.now(); let clock = NOW;
class Clock extends Date { constructor(...a){ super(...(a.length ? a : [++clock])); } static now(){ return ++clock; } }

// the server: one row and its guard (a lower score only with the marker). noPatch: progress_patch_v2 is not there. deaf: it lands, nobody hears
function server(data){ const S = {row: data ? {data: clone(data), updated_at: '2026-12-10T01:02:03.456+00:00'} : null, log: [], noPatch: false, deaf: false}; let score = null;
  const same = (a, b)=> Date.parse(a) === Date.parse(b), put = (d, at)=>{ if(S.row && score(d) < score(S.row.data) && d[MARKER] !== '1') return; S.row = {data: clone(d), updated_at: at.replace('Z', '+00:00')}; };
  const say = async (op, a, f)=>{ await tick(1); S.log.push({op, bytes: JSON.stringify(a || '').length, set: a && a.p_set}); const r = f(); await tick(1); return S.deaf && op !== 'read' && op !== 'time' ? new Promise(()=>{}) : r; };
  S.client = sc=>{ score = sc; return {rpc: (name, a)=> say('patch', a, ()=>{ if(S.noPatch) return {data: null, error: {code: 'PGRST202', message: 'missing'}}; if(!S.row || !same(S.row.updated_at, a.p_expect)) return {data: null, error: null};
      const d = Object.assign({}, S.row.data, clone(a.p_set)); a.p_unset.forEach(k=> delete d[k]); put(d, a.p_at); return {data: S.row.updated_at, error: null}; }),
    from(){ const q = {}; const api = {select(c){ if(!q.op){ q.op = c === 'updated_at' ? 'time' : 'read'; q.c = c; } return api; }, eq(k, v){ q[k] = v; return api; }, maybeSingle: ()=> api, upsert(o){ q.op = 'whole'; q.o = o; return api; }, update(o){ q.op = 'write'; q.o = o; return api; },
      then: (a, b)=> say(q.op, q.o, ()=>{ if(q.op === 'whole'){ put(q.o.data, q.o.updated_at); return {error: null}; } if(!S.row) return {data: q.op === 'write' ? [] : null, error: null};
        if(q.op === 'write'){ if(q.updated_at && !same(q.updated_at, S.row.updated_at)) return {data: [], error: null}; put(q.o.data, q.o.updated_at); return {data: [{updated_at: S.row.updated_at}], error: null}; }
        if(/data->>/.test(q.c)) return {data: Object.fromEntries(q.c.split(',').map(c=>{ const m = /^(\w+):data->>(\w+)$/.exec(c); return [m[1], S.row.data[m[2]] == null ? null : S.row.data[m[2]]]; })), error: null}; return {data: clone(S.row), error: null}; }).then(a, b)}; return api; }}; };
  return S; }
const CODE = between('const PROGRESS_KEYS = [', 'const PROGRESS_LOCAL_AT_KEY').replace(/^const /gm, 'var ') + `\nvar PROGRESS_LOCAL_AT_KEY = 'bramblewood_progress_local_at', PROGRESS_SHRINK_OK_KEY = '${MARKER}';\n` + ['progressSnapshot', 'snapshotHash', 'progressShrinkOk', 'rpcMissing', 'livePullProgress', 'livePushProgress'].map(fnSrc).join('\n') + '\n'
  + between('// SAVE_GUARD_UI12:BEGIN', '// SAVE_GUARD_UI12:END') + '\n' + between('// SAVEFAST1_PROGRESS:BEGIN', '// SAVEFAST1_PROGRESS:END');
// one page of the game over a device's storage. next: a newer build, which knows two more save keys
function page(S, ls, next){
  const ctx = {console: {log(){}, warn(){}, error(){}}, localStorage: ls, Date: Clock, JSON, Math, Promise, Object, Array, Set, Number, String, Map, LiveData: {available: true, progressPushedHash: null}, cloudUserId: 'u1', SEEN_KEY: SEEN, DISCOVERED_KEY: 'bramblewood_arena_discovered',
    UI_FILTERS_KEY: 'bramblewood_ui_filters_v1', CODEX_LEVEL_KEY: 'bramblewood_codex_level_v1', myDiscoveredCardIds: new Set(), mySeenCardIds: null, cardStatsTrim: r=> r, hashStr: s=>{ let h = 0; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; },
    liveCanWrite: ()=> true, cloudSyncSettled: ()=> true, liveTableMissing: ()=> false, migrateStoredNodeValue: (k, v)=> v, reloadCardSockets(){}, invalidateCardDefs(){}, codexReloadSticky(){}, cos2Boot(){}, netRedraw(){}, matchState: null, currentTab: 'home', ui12ProgressRepullAt: 0, mapResumeTried: false, BramblewoodCosmetics: require(path.join(ROOT, 'bramblewood-cosmetics.js'))};
  vm.createContext(ctx); vm.runInContext(CODE + (next ? `\nPROGRESS_KEYS.push('${NEW}', '${NEWM}'); PROGRESS_MERGE_KEYS['${NEWM}'] = PROGRESS_MERGE_KEYS[SEEN_KEY];` : ''), ctx); ctx.sbClient = S.client(ctx.progressScore);
  return {ctx, start: async ()=>{ const r = await ctx.livePullProgress(); await tick(); return r; }, save: async force=>{ ctx.livePushProgress(!!force); await tick(); }, set: (k, v)=> ls.setItem(k, v)}; }
const BASE = {[CQ]: cq(6), [QUEST]: '{"q":1}', [SEEN]: JSON.stringify(Array.from({length: 600}, (_, i)=> 'card-' + i)), bramblewood_player_xp_v1: '{"xp":500}'};
const ops = S=> S.log.map(e=> e.op).join(' ');

(async ()=>{
  // ======================= 1. a newer build's keys stay =======================
  const pair = async o=>{ const S = server(BASE), lap = store(), phone = store(); S.noPatch = !!(o && o.noPatch); let L = page(S, lap); await L.start(); const P = page(S, phone, true); await P.start(); P.set(NEW, 'phone'); P.set(NEWM, '["p"]'); await P.save(); return {S, lap, phone, P, L}; };
  const kept = (what, S)=> ok(S.row.data[NEW] === 'phone' && S.row.data[NEWM] === '["p"]', `1. ${what}: the newer build's keys are still there (${S.row.data[NEW]}, ${S.row.data[NEWM]})`);
  { const {S, lap} = await pair(); const L = page(S, lap); await L.start(); L.set(QUEST, '{"q":2}'); await L.save(); kept('the older build pulls, plays and saves', S); ok(S.row.data[QUEST] === '{"q":2}', '1. and its own save is in');
    L.set(QUEST, '{"q":3}'); await L.save(); kept('and saves again', S); const L2 = page(S, lap); await L2.start(); L2.set(QUEST, '{"q":4}'); await L2.save(); kept('the first save of its next session', S); }
  { const {S, L} = await pair(); L.set(QUEST, '{"q":2}'); L.set(CQ, cq(7)); await L.save(); kept('the older build was open all the time, the row moved under it', S); ok(JSON.parse(S.row.data[CQ]).completed.length === 7, '1. and its win is in'); }
  { const {S, L} = await pair({noPatch: true}); L.set(CQ, cq(7)); await L.save(); kept('without progress_patch_v2', S); L.set(CQ, cq(8)); await L.save(); kept('and again', S); ok(JSON.parse(S.row.data[CQ]).completed.length === 8, '1. the save is in without it'); }
  { const S = server(BASE); S.row.data[NEW] = 'phone'; S.row.data[NEWM] = '["p"]'; const L = page(S, store()); L.set(CQ, cq(9)); await L.start(); kept('a guest further on signs in with the older build', S); ok(JSON.parse(S.row.data[CQ]).completed.length === 9, '1. and the guest\'s wins are in'); }
  // ======================= 2. once this device has the newer build =======================
  { const {S, lap} = await pair(); let L = page(S, lap); await L.start(); L.set(QUEST, '{"q":2}'); await L.save(); L = page(S, lap, true); await L.start();
    ok(lap.getItem(NEW) === 'phone' && lap.getItem(NEWM) === '["p"]', `2. the row did not move since, and the keys are read all the same (${lap.getItem(NEW)}, ${lap.getItem(NEWM)})`);
    L.set(NEWM, '["p","l"]'); await L.save(); ok(S.row.data[NEWM] === '["p","l"]' && S.row.data[NEW] === 'phone', '2. and saved with this device\'s'); }
  { const {S, lap, L} = await pair(); L.ctx.liveCanWrite = ()=> false; L.set(CQ, cq(8)); const N = page(S, lap, true); await N.start();
    ok(S.row.data[NEW] === 'phone' && lap.getItem(NEW) === 'phone' && JSON.parse(S.row.data[CQ]).completed.length === 8, `2. this device is further on and never saw the key: it goes up without dropping it (${S.row.data[NEW]}, ${lap.getItem(NEW)})`); }
  // a key every build knows, written for the first time by the other device
  { const S = server(BASE), a = store(), b = store(), A = page(S, a), B = page(S, b); await A.start(); await B.start(); B.set(RUN, '{"room":1}'); await B.save(); A.set(QUEST, '{"q":2}'); await A.save();
    ok(S.row.data[RUN] === '{"room":1}' && a.getItem(RUN) === '{"room":1}' && S.row.data[QUEST] === '{"q":2}', `2. the other device's first dungeon run is not dropped by a save from here (${S.row.data[RUN]})`); }
  { const SO = 'bramblewood_card_sockets_v1', MA = 'bramblewood_materia_v1', S = server(Object.assign({[MA]: '{"tide":2}'}, BASE)), a = store(), b = store(), A = page(S, a), B = page(S, b); await A.start(); await B.start(); B.set(SO, '{"owl":{"u":"tide"}}'); B.set(MA, '{"tide":1}'); await B.save(); A.set(QUEST, '{"q":2}'); await A.save();
    ok(!(S.row.data[SO] && S.row.data[MA] === '{"tide":2}') && !(a.getItem(SO) && a.getItem(MA) === '{"tide":2}'), `2. a gem is never both in a socket and in the bag (${S.row.data[SO]}, ${S.row.data[MA]})`); }
  // ======================= 3. what a build may take away =======================
  { const S = server(Object.assign({[RUN]: '{"room":3}'}, BASE)), ls = store(); let L = page(S, ls); await L.start(); ls.removeItem(RUN); await L.save(); ok(!(RUN in S.row.data), '3. a run that ended here is gone from the save');
    L.set(RUN, '{"room":1}'); await L.save(); L = page(S, ls); await L.start(); ls.removeItem(RUN); await L.save(); ok(!(RUN in S.row.data), '3. also as the first save of a session'); }
  { const S = server(Object.assign({[RUN]: '{"room":3}'}, BASE)), ls = store(); ls.no = RUN; let L = page(S, ls); await L.start(); ls.no = null; L.set(QUEST, '{"q":2}'); await L.save(); L = page(S, ls); await L.start(); L.set(QUEST, '{"q":3}'); await L.save(); ok(S.row.data[RUN] === '{"room":3}' && S.row.data[QUEST] === '{"q":3}', '3. a key the full storage did not take is not taken for removed'); }
  { const S = server(BASE), ls = store(); S.row.data[NEW] = 'phone'; const L = page(S, ls); await L.start(); [CQ, QUEST, 'bramblewood_player_xp_v1'].forEach(k=> ls.removeItem(k)); L.set(MARKER, '1'); await L.save(true);
    ok(!(NEW in S.row.data) && !(CQ in S.row.data) && ls.getItem(MARKER) === null, `3. an admin's reset clears everything, the unknown keys too (${Object.keys(S.row.data).filter(k=> k !== SEEN)})`);
    L.set(QUEST, '{"q":1}'); await L.save(); ok(!(MARKER in S.row.data) && S.row.data[QUEST] === '{"q":1}', '3. its marker leaves with the next save (left there, it would switch the server\'s guard off)'); }
  { const S = server({[MARKER]: '1'}), ls = store(); const L = page(S, ls); L.set(CQ, cq(1)); await L.start(); await L.save(); ok(!(MARKER in S.row.data) && JSON.parse(S.row.data[CQ]).completed.length === 1, '3. the same after a full reset'); }
  // ======================= 4. small saves =======================
  { const S = server(BASE), ls = store(); let L = page(S, ls); await L.start(); L = page(S, ls); await L.start(); S.log.length = 0; L.set(QUEST, '{"q":2}'); await L.save();
    ok(ops(S) === 'patch' && S.log[0].bytes < 300, `4. the first save of a session sends the changed key alone (${ops(S)}, ${S.log[0].bytes} bytes of ${JSON.stringify(BASE).length})`);
    S.deaf = true; L.set(QUEST, '{"q":3}'); await L.save(); S.deaf = false; S.log.length = 0; L = page(S, ls); await L.start(); ok(ops(S) === 'time', `4. a tab closed over its save: the next start knows it is in (${ops(S)})`);
    L.set(QUEST, '{"q":4}'); await L.save(); ok(ops(S) === 'time patch' && S.row.data[QUEST] === '{"q":4}', `4. and goes on from there (${ops(S)})`);
    S.row = {data: Object.assign({}, S.row.data, {[SEEN]: '["phone"]'}), updated_at: '2026-12-31T23:00:00+00:00'}; S.log.length = 0; L.set(SEEN, JSON.stringify(JSON.parse(BASE[SEEN]).concat('lap'))); await L.save();
    const seen = JSON.parse(S.row.data[SEEN]); ok(ops(S) === 'patch read patch' && seen.includes('phone') && seen.includes('lap') && seen.length === 602, `4. a moved row: read once, both devices' cards kept (${ops(S)}, ${seen.length})`); }
  { const S = server(BASE), ls = store(), L = page(S, ls); await L.start(); S.log.length = 0; L.set(QUEST, '{"q":2}'); L.ctx.livePushProgress(false); await tick(1); L.set(QUEST, '{"q":3}'); L.ctx.livePushProgress(true); await tick(); ok(ops(S) === 'patch patch' && S.row.data[QUEST] === '{"q":3}', `4. two saves at once go one after the other (${ops(S)})`); }
  { const S = server(BASE), ls = store(); ls.no = 'bw_progress_cloud_v1'; const L = page(S, ls); await L.start(); S.log.length = 0; L.set(QUEST, '{"q":2}'); await L.save(); ok(ops(S) === 'patch', `4. a full storage: the page remembers by itself (${ops(S)})`); }
  // ======================= 5. random stories: three devices, two builds =======================
  { let seed = 7; const rnd = k=>{ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; }, wrong = []; const runs = Number(process.env.OPT2C_RUNS || 150);
    for(let run = 0; run < runs; run++){ const S = server(BASE); S.noPatch = rnd(5) === 0; const D = [0, 1, 2].map(i=> ({ls: store(), next: i === 0, p: null, n: 0})), log = []; let last = null; const won = new Set(JSON.parse(BASE[SEEN]));
      for(let step = 0; step < 14; step++){ const d = D[rnd(3)], what = rnd(6); if(!d.p || what === 0){ if(!d.next && rnd(4) === 0) d.next = true; d.p = page(S, d.ls, d.next); await d.p.start(); log.push(D.indexOf(d) + (d.next ? 'N' : 'o') + ' starts'); }
        else if(what === 1 && D.indexOf(d) === 0){ last = 'v' + step; d.p.set(NEW, last); await d.p.save(); log.push('0 saves the new key ' + last); } // one device writes it: it can never go back or away
        else if(what === 2){ S.deaf = true; d.p.set(QUEST, '{"q":' + step + '}'); await d.p.save(); S.deaf = false; d.p = null; log.push(D.indexOf(d) + ' closes over a save'); }
        else { const c = 'c' + run + '-' + step; won.add(c); d.p.set(SEEN, JSON.stringify(JSON.parse(d.ls.getItem(SEEN) || '[]').concat(c))); await d.p.save(); await d.p.save(); log.push(D.indexOf(d) + ' sees ' + c); }
        if(last && !(NEW in S.row.data)) { wrong.push(run + ' gone: ' + log.join(', ')); break; } }
      const have = new Set(JSON.parse(S.row.data[SEEN])); if([...won].some(c=> !have.has(c))) wrong.push(run + ' a card lost: ' + log.join(', ')); }
    ok(!wrong.length, `5. ${runs} random stories of three devices: no newer key and no card lost ${wrong.slice(0, 2).join(' | ')}`); }
  console.log(`opt2c: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.log('  ✗ crashed: ' + (e && e.stack || e)); process.exit(1); });
