#!/usr/bin/env node
// 2026-12-16 (package SYNC3, after ENERGYSYNC1 / owner 19:01 "My max energy is 20 instead of 35"): everything a player paid for, built,
// unlocked, claimed or counted follows the account. Runs the app's real progress code (the PROGRESS_KEYS region with SYNC3's merges,
// SAVE_GUARD_UI12, SAVEFAST1_PROGRESS, livePullProgress / livePushProgress) against a stand-in player_progress row (no network):
//   1. each merge: phone x PC in both argument orders gives the account's best, never lowers either side, keeps an unchanged value exactly
//      (no needless write or push), survives junk, and the per-key rules (eggs stay on the device, later month / week / day wins, ...)
//   2. two devices, the real pull and push, both orders (PC first, phone first) and a fresh phone: both end at the best value, the cloud too,
//      the PC is never lowered at any step, no save is refused; ENERGYSYNC1's three Energy keys included
//   3. progressScore reads none of these keys (guard_progress_shrink can never refuse a save over them)
//   4. the in-memory copies (Prestige, brambles' levels, achievements claimed, lifetime duplicates) are read again after a merge
//   5. the admin reset's push takes the cloud's larger merged values back (noted in the log; the owner's call)
// The world declares what the code needs: STAMINA_PLACES / STAMINA_ORDER (from the source), the cosmetics module, the reload hooks' loaders.
// BW_APP_SRC=<file> runs it on another arena_app.js (fail-before: the pre-SYNC3 code fails sections 1-2).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j) : ''; };
const lineOf = start=>{ const i = src.indexOf(start); return i < 0 ? '' : src.slice(i, src.indexOf('\n', i)); };
const fakeStorage = ()=>{ const m = new Map(); return {getItem: k=> m.has(k) ? m.get(k) : null, setItem: (k, v)=> m.set(k, String(v)), removeItem: k=> m.delete(k), _m: m}; };
const sleep = ms=> new Promise(r=> setTimeout(r, ms));
const clone = v=> v == null ? v : JSON.parse(JSON.stringify(v));
const J = s=>{ try{ return JSON.parse(s); }catch(e){ return undefined; } };
// the same value whatever the order of a set or of an object's fields
const norm = v=> Array.isArray(v) ? v.map(norm).sort((a, b)=> JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)
  : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k)=>{ o[k] = norm(v[k]); return o; }, {}) : v;
const same = (a, b)=> JSON.stringify(norm(a)) === JSON.stringify(norm(b));

// ======================================================================= fixtures: what the phone and the PC hold, and the account's best
const T = {month: '2026-12', day: '2026-12-16', week: 'W2026-12-14'};
const trailP = {v: 1, month: T.month, pts: 40, claimed: [1], chests: 0, day: T.day, dayTiers: [0], winDay: T.day, week: T.week, weekTiers: [], ch: ['c1', 'c2'], chPaid: ['c1'], decks: ['d1'], log: [{n: 10}], seen: 30, titles: []};
const trailC = {v: 1, month: T.month, pts: 95, claimed: [1, 2, 3], chests: 1, day: T.day, dayTiers: [0, 1], winDay: '2026-12-15', week: T.week, weekTiers: [0], ch: ['c1', 'c2'], chPaid: ['c2'], decks: ['d2'], log: [{n: 20}], seen: 90, titles: ['November']};
const F = {
  // ENERGYSYNC1 (its own test reads the source only): Nest / Forge / Tavern Energy steps
  bramblewood_energy_nest_v2: ['0', '2', '2'], bramblewood_energy_forge_v2: ['1', '3', '3'], bramblewood_energy_tavern_v2: [null, '1', '1'],
  bramblewood_forge_tier_v1: ['1', '3', '3'], bramblewood_deck_slots_v1: ['2', '4', '4'], bramblewood_shop_kit_v1: ['20438', '20439', '20439'],
  bramblewood_shop_bread_v1: [null, '1', '1'], bramblewood_raid_ticket_cycle_v1: ['121', '120', '121'],
  bramblewood_arena_prestige: [{a: 1, b: 2}, {a: 2, c: 1}, {a: 2, b: 2, c: 1}],
  bramblewood_castle_levels: [{village: 3}, {village: 5, farm: 2}, {village: 5, farm: 2}],
  bramblewood_wildpaths_v1: [{t1: 1, b2: 1}, {t1: 2}, {t1: 2, b2: 1}],
  bramblewood_nest_species_v1: [{otter: 2}, {otter: 1, fox: 3}, {otter: 2, fox: 3}],
  bramblewood_arena_card_dups_lifetime: [{x: 4}, {x: 2, y: 1}, {x: 4, y: 1}],
  bramblewood_dups_fed_v1: [{}, {x: 1}, {x: 1}],
  bramblewood_castles_owned_v1: [['farm'], ['village', 'mill'], ['farm', 'village', 'mill']],
  bramblewood_arena_achievements: [['a1', 'a3'], ['a1', 'a2'], ['a1', 'a2', 'a3']],
  bramblewood_card_rewards_claimed_v1: [['m1:1-1'], ['m1:1-1', 'm1:1-2'], ['m1:1-1', 'm1:1-2']],
  bramblewood_auto_s_v1: [['m1:1-3'], [], ['m1:1-3']],
  bramblewood_subfactions_v1: [[], ['s1'], ['s1']],
  bramblewood_card_rewards_got_v1: [{'m2:2-1': ['c1']}, {'m2:2-1': ['c2'], 'm2:2-2': ['c3']}, {'m2:2-1': ['c1', 'c2'], 'm2:2-2': ['c3']}],
  bramblewood_arena_achv_cards_v1: [{a1: ['x']}, {a1: ['x'], a2: ['y', 'z']}, {a1: ['x'], a2: ['y', 'z']}],
  bramblewood_res3_level_track_v1: [{granted: 4}, {granted: 7}, {granted: 7}],
  bramblewood_arena_stats: [{played: 5, wins: 3, losses: 2, draws: 0, curStreak: 1, curStreakType: 'win', bestWinStreak: 2},
    {played: 9, wins: 6, losses: 3, draws: 0, curStreak: 0, curStreakType: 'loss', bestWinStreak: 4}, {played: 9, wins: 6, losses: 3, draws: 0, bestWinStreak: 4}],
  bramblewood_hidden_skirmishes_v1: [{found: {'17-H': 1}, popped: {}}, {found: {'5-H': 1}, popped: {'5-H': 1}}, {found: {'17-H': 1, '5-H': 1}, popped: {'5-H': 1}}],
  bramblewood_nest_v1: [{nurse: null, eggs: [{id: 'egg-phone', kind: 'water', placed: false}], built: 1}, {nurse: 'wanderer', eggs: [{id: 'egg-pc', kind: 'woodland', placed: true, slot: 0}], built: 3}, {nurse: 'wanderer', built: 3}],
  bramblewood_faction_pool_v2: [
    {v: 3, left: {a: 2, b: 1, c: 2}, collected: 2, growth: ['g1', 'g2'], seen: {a: 1, b: 1, c: 1, g1: 1, g2: 1}, given: {a: 1}, received: 3},
    {v: 3, left: {a: 1, b: 1, c: 2, d: 2}, collected: 5, growth: ['g2', 'g3'], seen: {a: 1, b: 1, c: 1, d: 1, g1: 1, g2: 1, g3: 1}, given: {a: 2, d: 1}, received: 7},
    {v: 3, left: {a: 1, b: 1, c: 2, d: 2}, collected: 5, growth: ['g2', 'g3'], seen: {a: 1, b: 1, c: 1, d: 1, g1: 1, g2: 1, g3: 1}, given: {a: 2, d: 1}, received: 7}],
  bramblewood_res4_trail_v1: [trailP, trailC, Object.assign({}, trailC, {claimed: [1, 2, 3], dayTiers: [0, 1], winDay: T.day, weekTiers: [0], chPaid: ['c1', 'c2'], decks: ['d1', 'd2'], log: null})],
  bramblewood_tavern_week_v1: [{wk: T.week, ids: ['a', 'b', 'c'], taken: ['a']}, {wk: T.week, ids: ['a', 'b', 'c'], taken: ['b']}, {wk: T.week, ids: ['a', 'b', 'c'], taken: ['a', 'b']}],
  bramblewood_wanderer_v1: [{day: T.day, found: true, where: 'Map 3'}, {day: T.day, bought: true, mystery: 2}, {day: T.day, found: true, where: 'Map 3', bought: true, mystery: 2}],
  bramblewood_gd_pay_day_v1: [{day: T.day, n: 0}, {day: T.day, n: 1}, {day: T.day, n: 1}],
};
// fields that stay with the device that holds them (not compared with the best; each device keeps its own)
const DEVICE = {bramblewood_nest_v1: ['eggs'], bramblewood_arena_stats: ['curStreak', 'curStreakType'], bramblewood_res4_trail_v1: ['log']};
// fields whose right direction is down: the faction pool's copies left only fall, and its Growth list loses what the other device gave
const DOWN = {bramblewood_faction_pool_v2: {left: 'down', growth: 'skip'}};
const str = v=> v == null ? null : typeof v === 'string' ? v : JSON.stringify(v);
const drop = (k, v)=>{ v = clone(v); if(v && typeof v === 'object') (DEVICE[k] || []).forEach(f=> delete v[f]); return v; };
const atBest = (k, s, i)=> same(drop(k, J(s)), drop(k, J(str(F[k][i == null ? 2 : i]))));
// x is at least y: numbers not smaller, sets not missing anything, objects field by field (DOWN fields the other way), stamps not earlier
function atLeast(x, y, rules){
  if(y == null) return true;
  if(typeof y === 'number') return typeof x === 'number' && x >= y;
  if(Array.isArray(y)) return Array.isArray(x) && y.every(v=> x.some(w=> JSON.stringify(w) === JSON.stringify(v)));
  if(typeof y === 'object') return !!x && typeof x === 'object' && Object.keys(y).every(f=>{ const r = rules && rules[f];
    return r === 'skip' || (r === 'down' ? Object.keys(y[f] || {}).every(id=> typeof (x[f] || {})[id] === 'number') : atLeast(x[f], y[f])); });
  return x === y || (typeof x === 'string' && x > y);
}
const notLower = (k, s, orig)=> orig == null || atLeast(J(s), J(str(orig)), DOWN[k]);
const KEYS = Object.keys(F), MINE = KEYS.filter(k=> !/^bramblewood_energy_/.test(k));

// ======================================================================= the app's code in a sandbox
const REGION = between('const PROGRESS_KEYS = [', 'const PROGRESS_LOCAL_AT_KEY');
const STAMINA = between('const STAMINA_PLACES = {', '\nconst STAMINA_ORDER') + '\n' + lineOf('const STAMINA_ORDER');
const cq = k=> JSON.stringify({completed: Array.from({length: k}, (_, i)=> 'm1:0-' + i)});
const pgTs = iso=> iso.replace(/Z$/, '+00:00');
function world(opts){
  opts = opts || {};
  const ls = opts.ls || fakeStorage(); Object.entries(opts.local || {}).forEach(([k, v])=>{ if(v != null) ls.setItem(k, str(v)); });
  const srv = opts.srv, log = opts.log || [];
  const reloads = [];
  const ctx = {console: {log(){}, warn(){}, error(){}}, localStorage: ls, Date, JSON, Math, Promise, Object, Array, Set, Number, String, Map, isFinite, parseInt,
    LiveData: {available: true, progressPushedHash: null}, cloudUserId: 'u1', SEEN_KEY: 'bramblewood_arena_seen', DISCOVERED_KEY: 'bramblewood_arena_discovered',
    UI_FILTERS_KEY: 'bramblewood_ui_filters_v1', CODEX_LEVEL_KEY: 'bramblewood_codex_level_v1', myDiscoveredCardIds: new Set(), mySeenCardIds: null,
    cardStatsTrim: r=> r, hashStr: s=>{ let h = 0; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; },
    liveCanWrite: ()=> true, cloudSyncSettled: ()=> true, liveTableMissing: e=> !!(e && e.code === '42P01'), migrateStoredNodeValue: (k, v)=> v,
    reloadCardSockets(){}, codexReloadSticky(){}, cos2Boot(){}, renderHome(){}, renderPlay(){}, matchState: null, currentTab: 'home', ui12ProgressRepullAt: 0, mapResumeTried: false,
    BramblewoodCosmetics: require(path.join(ROOT, 'bramblewood-cosmetics.js')),
    // the reload hooks' loaders (SYNC3_RELOAD), as the app has them: they read storage
    myCardPrestige: {stale: 1}, myCastleLevels: {stale: 1}, myClaimedAchievements: new Set(['stale']), myCardDupsLifetime: {stale: 1}, myDupsFed: {stale: 1},
    loadCardPrestige: ()=> J(ls.getItem('bramblewood_arena_prestige') || '{}') || {}, invalidateCardDefs(){ reloads.push('defs'); },
    loadClaimedAchievements: ()=> new Set(J(ls.getItem('bramblewood_arena_achievements') || '[]') || []), loadCardDupsLifetime: ()=> J(ls.getItem('bramblewood_arena_card_dups_lifetime') || '{}') || {}};
  const score = d=> ctx.$.progressScore(d || {});
  const guard = (oldD, newD)=> !(score(newD) < score(oldD)) || newD.bw_progress_shrink_ok === '1'; // guard_progress_shrink
  const sameTs = (a, b)=> Date.parse(a) === Date.parse(b);
  const q = ()=>{ const st = {f: {}};
    const api = {
      select(c){ if(st.op === 'update') st.ret = c; else { st.op = 'select'; st.cols = c; } return api; }, eq(k, v){ st.f[k] = v; return api; },
      maybeSingle(){ return api; }, upsert(r){ st.op = 'upsert'; st.row = r; return api; }, update(r){ st.op = 'update'; st.row = r; return api; },
      then(res, rej){ return go().then(res, rej); } };
    async function go(){
      await sleep(2); const e = {who: opts.name, op: st.op}; log.push(e);
      if(st.op === 'select'){ const r = srv.row; if(!r) return {data: null, error: null};
        if(st.cols === 'updated_at') return {data: {updated_at: r.updated_at}, error: null};
        if(st.cols === 'data, updated_at') return {data: clone(r), error: null};
        const out = {}; st.cols.split(',').forEach(c=>{ const m = /^(\w+):data->>(\w+)$/.exec(c.trim()); if(m) out[m[1]] = r.data[m[2]] == null ? null : r.data[m[2]]; }); return {data: out, error: null}; }
      if(st.op === 'upsert'){ if(!srv.row || guard(srv.row.data, st.row.data)) srv.row = {data: clone(st.row.data), updated_at: pgTs(st.row.updated_at)}; else e.refused = true; return {data: null, error: null}; }
      if(st.op === 'update'){ const r = srv.row; if(!r || (st.f.updated_at && !sameTs(r.updated_at, st.f.updated_at))) return {data: [], error: null};
        if(guard(r.data, st.row.data)) srv.row = {data: clone(st.row.data), updated_at: pgTs(st.row.updated_at)}; else e.refused = true; return {data: [{updated_at: srv.row.updated_at}], error: null}; }
      return {data: null, error: null}; }
    return api; };
  const rpc = async (name, a)=>{ await sleep(2); const e = {who: opts.name, op: 'rpc:' + name}; log.push(e);
    if(name !== 'progress_patch_v2') return {data: null, error: {code: 'PGRST202', message: 'no function'}};
    const r = srv.row; if(!r || !sameTs(r.updated_at, a.p_expect)) return {data: null, error: null};
    const nd = Object.assign({}, r.data, clone(a.p_set)); (a.p_unset || []).forEach(k=> delete nd[k]);
    if(guard(r.data, nd)) srv.row = {data: nd, updated_at: pgTs(a.p_at)}; else e.refused = true;
    return {data: srv.row.updated_at, error: null}; };
  ctx.sbClient = {from: q, rpc};
  const code = STAMINA.replace(/^const /gm, 'var ') + '\n' + REGION.replace(/^const /gm, 'var ') + `\nvar PROGRESS_LOCAL_AT_KEY = 'bramblewood_progress_local_at';\n`
    + ['progressSnapshot', 'snapshotHash'].map(fnSrc).join('\n') + '\n' + between('// SAVE_GUARD_UI12:BEGIN', '// SAVE_GUARD_UI12:END') + '\n' + between('// SAVEFAST1_PROGRESS:BEGIN', '// SAVEFAST1_PROGRESS:END')
    + `\nvar PROGRESS_SHRINK_OK_KEY = 'bw_progress_shrink_ok';\n` + ['progressShrinkOk', 'rpcMissing', 'livePullProgress', 'livePushProgress'].map(fnSrc).join('\n')
    + '\nthis.$ = {progressScore, livePullProgress, livePushProgress, PROGRESS_KEYS, PROGRESS_MERGE_KEYS, merge: typeof SYNC3_MERGE !== "undefined" ? SYNC3_MERGE : {}, saveChanged: expeditionSaveChanged};';
  vm.runInNewContext(code, ctx);
  return {ctx, ls, srv, log, reloads, $: ctx.$, name: opts.name};
}

(async ()=>{
  // ======================================================================= 1. the merges
  const W0 = world({name: 'unit', srv: {row: null}}), M = W0.$.PROGRESS_MERGE_KEYS;
  const MM = k=> M[k] || (a=> a); // a key that does not follow the account stays as this device has it (the code before SYNC3)
  ok(KEYS.every(k=> W0.$.PROGRESS_KEYS.includes(k) && typeof M[k] === 'function'), '1. every key follows the account with a merge (missing: ' + KEYS.filter(k=> !(W0.$.PROGRESS_KEYS.includes(k) && M[k])).join(', ') + ')');
  ok(Object.keys(W0.$.merge).length === MINE.length && MINE.every(k=> W0.$.merge[k]), '1. SYNC3 registers ' + MINE.length + ' keys (' + Object.keys(W0.$.merge).length + ')');
  ok(new Set(W0.$.PROGRESS_KEYS).size === W0.$.PROGRESS_KEYS.length, '1. no key is registered twice');
  for(const k of KEYS){
    const m = M[k]; if(!m) continue; const [p, c] = F[k].map(str);
    const pc = m(p, c), cp = m(c, p);
    ok(atBest(k, pc) && atBest(k, cp), `1. ${k}: phone + PC in either order is the account's best (${pc} / ${cp})`);
    ok(notLower(k, pc, F[k][0]) && notLower(k, pc, drop(k, F[k][1])) && notLower(k, cp, F[k][1]) && notLower(k, cp, drop(k, F[k][0])), `1. ${k}: neither side is lowered (this device's own fields kept)`);
    if(p != null) ok(m(p, p) === p && m(pc, pc) === pc, `1. ${k}: an unchanged value comes back exactly as stored (no write, no push)`);
    ok(m(c, 'not json{') === c && m(c, null) === c, `1. ${k}: an unreadable cloud value never replaces this device's`);
    const fresh = m(null, c); ok(typeof fresh === 'string' && notLower(k, fresh, drop(k, F[k][1])), `1. ${k}: a device with nothing takes the account's (${fresh})`);
  }
  { const m = MM('bramblewood_nest_v1'), pc = str(F.bramblewood_nest_v1[1]), ph = str(F.bramblewood_nest_v1[0]);
    ok(!/egg-pc/.test(m(null, pc)) && !/egg-pc/.test(m(ph, pc)) && /egg-phone/.test(m(ph, pc)) && /egg-pc/.test(m(pc, ph)) && !/egg-phone/.test(m(pc, ph)),
      '1. Nest: eggs stay on the device that holds them (a fresh device gets the nests and the Nurse, never a copy of an egg)');
    ok(J(m(JSON.stringify({nurse: 'otter', built: 2}), pc)).nurse === 'otter', '1. Nest: a chosen Nurse master is never replaced or removed by the other device');
    ok(J(m(JSON.stringify({eggs: [{id: 'e'}]}), JSON.stringify({built: 2}))).built === 2 && J(m(JSON.stringify({built: 4}), JSON.stringify({}))).built === 4, '1. Nest: a save without a built count takes the other\'s; never lower'); }
  { const m = MM('bramblewood_res4_trail_v1'), nov = Object.assign({}, trailC, {month: '2026-11', titles: ['October']}), jan = Object.assign({}, trailP, {month: '2027-01', titles: [], pts: 5});
    const r1 = J(m(str(nov), str(trailP))), r2 = J(m(str(jan), str(trailC)));
    ok(r1.month === '2026-12' && r1.pts === 40 && same(r1.titles, ['October']) && r2.month === '2027-01' && r2.pts === 5 && same(r2.titles, ['November']), '1. Trail: a later month replaces the earlier one; titles stay from every month');
    const nd = J(m(str(trailP), str(Object.assign({}, trailC, {day: '2026-12-17', dayTiers: [2]}))));
    ok(nd.day === '2026-12-17' && same(nd.dayTiers, [2]) && nd.pts === 95, '1. Trail: a later day replaces the day\'s steps (points still the larger)');
    const nw = J(m(str(trailP), str(Object.assign({}, trailC, {week: 'W2026-12-21', ch: ['c9'], chPaid: [], weekTiers: [], decks: []}))));
    ok(nw.week === 'W2026-12-21' && same(nw.ch, ['c9']) && same(nw.chPaid, []) && same(nw.decks, []), '1. Trail: a later week replaces the week\'s challenges and paid steps');
    ok(m(str(trailP), str({v: 2})) === str(trailP) && m(null, str(trailC)) === str(trailC), '1. Trail: another save version is ignored; a fresh device takes the account\'s'); }
  { const m = MM('bramblewood_tavern_week_v1'), old = {wk: 'W2026-12-07', ids: ['z'], taken: ['z']};
    ok(same(J(m(str(old), str(F.bramblewood_tavern_week_v1[1]))), F.bramblewood_tavern_week_v1[1]) && same(J(m(str(F.bramblewood_tavern_week_v1[1]), str(old))), F.bramblewood_tavern_week_v1[1]), '1. Tavern: a later week\'s board replaces an older one, either side'); }
  { const m = MM('bramblewood_wanderer_v1'), old = {day: '2026-12-15', bought: true};
    ok(!J(m(str(F.bramblewood_wanderer_v1[0]), str(old))).bought && J(m(str(old), str(F.bramblewood_wanderer_v1[0]))).day === T.day, '1. Wandering merchant: yesterday\'s purchase does not sell out today'); }
  { const m = MM('bramblewood_gd_pay_day_v1');
    ok(J(m(str({day: '2026-12-15', n: 1}), str({day: T.day, n: 0}))).n === 0 && J(m(str({day: T.day, n: 0}), str({day: '2026-12-15', n: 1}))).day === T.day, '1. Guild dungeon pays: a new day starts again on both devices'); }
  ok(MM('bramblewood_raid_ticket_cycle_v1')('null', '5') === '5' && MM('bramblewood_raid_ticket_cycle_v1')('5', 'null') === '5', '1. Raid ticket week: a stored "null" (no top-up yet) never wins');

  // ======================================================================= 2. two devices, the real pull and push
  const BASE = {bramblewood_conquest_progress_v1: cq(6), bramblewood_player_xp_v1: JSON.stringify({xp: 500}), bramblewood_quests_v1: '{"q":1}'};
  const deviceLocal = (i, at)=>{ const o = Object.assign({}, BASE, {bramblewood_progress_local_at: String(at)}); if(i != null) KEYS.forEach(k=>{ if(F[k][i] != null) o[k] = F[k][i]; }); return o; };
  const T0 = Date.parse('2026-12-10T01:00:00Z');
  const pcOrig = Object.fromEntries(KEYS.map(k=> [k, F[k][1]]));
  const pcHeld = (w, step)=>{ const low = KEYS.filter(k=> !notLower(k, w.ls.getItem(k), pcOrig[k])); ok(!low.length, `2. ${step}: the PC is never lowered (${low.join(', ') || 'none'})`); };
  const allBest = (w, who, i)=>{ const off = KEYS.filter(k=> !atBest(k, w.ls.getItem(k), i)); ok(!off.length, `2. ${who} ends at the account's best (off: ${off.map(k=> k + '=' + w.ls.getItem(k)).join('; ') || 'none'})`); };
  const cloudBest = (srv, label, i)=>{ const off = KEYS.filter(k=> !atBest(k, srv.row && srv.row.data[k], i)); ok(!off.length, `2. ${label}: the cloud holds the best (off: ${off.join(', ') || 'none'})`); };
  const eggsKept = (w, who, id)=> ok((J(w.ls.getItem('bramblewood_nest_v1')) || {}).eggs.length === 1 && J(w.ls.getItem('bramblewood_nest_v1')).eggs[0].id === id, `2. ${who} keeps its own egg (${id})`);
  const tick = async (w, force)=>{ w.$.livePushProgress(!!force); await sleep(80); };
  for(const order of ['PC first', 'phone first', 'fresh phone', 'both open']){
    const srv = {row: {data: clone(BASE), updated_at: pgTs(new Date(T0).toISOString())}}, log = [];
    const pcLs = fakeStorage(), phLs = fakeStorage();
    const pc = ()=> world({name: 'pc', srv, log, ls: pcLs}), ph = ()=> world({name: 'phone', srv, log, ls: phLs});
    Object.entries(deviceLocal(1, T0 - 86400e3)).forEach(([k, v])=> pcLs.setItem(k, str(v)));
    Object.entries(deviceLocal(order === 'fresh phone' ? null : 0, T0 - 2 * 86400e3)).forEach(([k, v])=> phLs.setItem(k, str(v)));
    let w;
    if(order === 'both open'){ // both tabs open on the same row: each push finds the row moved, so the read-merge-write path runs
      const a = pc(), b = ph(); await a.$.livePullProgress(); await b.$.livePullProgress(); pcHeld(a, order + ', PC signs in');
      await tick(b); await tick(a); pcHeld(a, order + ', PC pushes over the phone\'s save'); a.ls.setItem('bramblewood_quests_v1', '{"q":2}'); b.ls.setItem('bramblewood_quests_v1', '{"q":3}');
      await tick(b); await tick(a); pcHeld(a, order + ', both push again'); await tick(b, true);
    } else if(order === 'phone first'){
      w = ph(); await w.$.livePullProgress(); await tick(w);
      w = pc(); await w.$.livePullProgress(); pcHeld(w, order + ', PC signs in after the phone pushed'); await tick(w); pcHeld(w, order + ', PC pushes');
      w = ph(); await w.$.livePullProgress(); await tick(w);
      w = pc(); await w.$.livePullProgress(); pcHeld(w, order + ', PC reloads'); await tick(w, true);
    } else {
      w = pc(); await w.$.livePullProgress(); pcHeld(w, order + ', PC signs in'); await tick(w); pcHeld(w, order + ', PC pushes');
      w = ph(); await w.$.livePullProgress(); await tick(w);
      w = pc(); await w.$.livePullProgress(); pcHeld(w, order + ', PC reloads after the phone'); await tick(w, true); pcHeld(w, order + ', PC pushes again');
      w = ph(); await w.$.livePullProgress(); await tick(w);
    }
    const P = world({name: 'pc', srv, log, ls: pcLs}), H = world({name: 'phone', srv, log, ls: phLs});
    const bi = order === 'fresh phone' ? 1 : 2; // a fresh phone had nothing: the account's best is the PC's
    allBest(P, order + ': the PC', bi); allBest(H, order + ': the phone', bi); cloudBest(srv, order, bi);
    eggsKept(P, order + ': the PC', 'egg-pc'); if(order !== 'fresh phone') eggsKept(H, order + ': the phone', 'egg-phone');
    else ok(!(J(phLs.getItem('bramblewood_nest_v1')) || {}).eggs, order + ': the fresh phone got the nests and the Nurse, no copy of the PC\'s egg');
    ok(J(pcLs.getItem('bramblewood_arena_stats')).curStreak === 0 && (order === 'fresh phone' || J(phLs.getItem('bramblewood_arena_stats')).curStreak === 1), '2. ' + order + ': each device keeps its own current streak');
    ok(!log.some(e=> e.refused), '2. ' + order + ': no save was refused by the guard (' + log.filter(e=> e.refused).length + ')');
    ok(log.some(e=> e.op === 'rpc:progress_patch_v2') && (order !== 'both open' || log.some(e=> e.op === 'upsert')), '2. ' + order + ': the SAVEFAST1 ' + (order === 'both open' ? 'patch and read-merge-write paths' : 'patch path') + ' ran: ' + [...new Set(log.map(e=> e.op))].join(' '));
  }

  // ======================================================================= 3. the save guard never reads these keys
  { const blob = Object.assign({}, BASE), rich = Object.assign({}, BASE); KEYS.forEach(k=>{ if(F[k][1] != null) rich[k] = str(F[k][1]); });
    ok(W0.$.progressScore(blob) === W0.$.progressScore(rich), '3. progressScore is the same with or without these keys (' + W0.$.progressScore(blob) + ')');
    const ps = between('function progressScore(', 'function progressPullDecision(');
    ok(ps && !KEYS.some(k=> ps.includes(k)), '3. progressScore names none of them (guard_progress_shrink scores the same way)'); }

  // ======================================================================= 4. what the app keeps in memory is read again
  { const srv = {row: {data: Object.assign(clone(BASE), Object.fromEntries(KEYS.filter(k=> F[k][1] != null).map(k=> [k, str(F[k][1])]))), updated_at: pgTs(new Date(T0).toISOString())}};
    const w = world({name: 'pc', srv, local: deviceLocal(0, T0 - 86400e3)}); await w.$.livePullProgress();
    ok(same(w.ctx.myCardPrestige, F.bramblewood_arena_prestige[2]) && w.reloads.includes('defs'), '4. Prestige marks are read again (and the card defs redrawn)');
    ok(same(w.ctx.myCastleLevels, F.bramblewood_castle_levels[2]), '4. the brambles\' levels are read again');
    ok(same([...w.ctx.myClaimedAchievements], F.bramblewood_arena_achievements[2]), '4. the achievements claimed are read again');
    ok(same(w.ctx.myCardDupsLifetime, F.bramblewood_arena_card_dups_lifetime[2]) && same(w.ctx.myDupsFed, F.bramblewood_dups_fed_v1[2]), '4. the lifetime duplicates (and the fed count) are read again');
    const w2 = world({name: 'x', srv: {row: null}}); w2.ctx.loadCardPrestige = ()=>{ throw new Error('boom'); };
    let threw = false; try{ w2.$.saveChanged('bramblewood_arena_prestige'); w2.$.saveChanged('bramblewood_forge_tier_v1'); }catch(e){ threw = true; }
    ok(!threw, '4. a failing reload never breaks a pull or a merge');
    ok(/function expeditionSaveChanged\(k\)\{ try\{ const f = typeof SYNC3_RELOAD !== 'undefined' && SYNC3_RELOAD\[k\]; if\(f\) f\(\); \}catch\(e\)\{\}/.test(src), '4. the reload runs where every pulled or merged key is reported (expeditionSaveChanged)'); }

  // ======================================================================= 5. an admin reset on a signed-in account (the log's note; the owner's call)
  { const srv = {row: {data: Object.assign(clone(BASE), Object.fromEntries(KEYS.filter(k=> F[k][1] != null).map(k=> [k, str(F[k][1])]))), updated_at: pgTs(new Date(T0).toISOString())}};
    const ls = fakeStorage(); Object.entries({bramblewood_conquest_progress_v1: cq(1), bw_progress_shrink_ok: '1'}).forEach(([k, v])=> ls.setItem(k, v));
    const w = world({name: 'admin', srv, ls}); w.ctx.LiveData.cloudProgress = {uid: 'u1', score: w.$.progressScore(srv.row.data)}; w.$.livePushProgress(true); await sleep(80);
    ok(J(srv.row.data.bramblewood_conquest_progress_v1).completed.length === 1 && srv.row.data.bramblewood_forge_tier_v1 === '3' && ls.getItem('bramblewood_forge_tier_v1') === '3',
      '5. Reset all: the conquest goes back, but the merged keys come back from the cloud (Forge tier 3): docs/design/sync3-log-2026-12-16.md, action-items SYNC3-4'); }

  // ======================================================================= 6. the record
  ok(/^## 2026-12-16 Package SYNC3\b/m.test(fs.readFileSync(path.join(ROOT, 'docs', 'CHANGELOG.md'), 'utf8')), '6. CHANGELOG entry');
  ok(fs.existsSync(path.join(ROOT, 'docs', 'design', 'sync3-log-2026-12-16.md')), '6. the log with the audit');
  ok(/run node tests\/sync3-2026-12-16\.js/.test(fs.readFileSync(path.join(ROOT, 'tests', 'run-all.sh'), 'utf8')), '6. listed in run-all.sh');

  console.log(fail ? `sync3: ${fail} of ${n} checks failed` : `sync3: all ${n} checks passed`);
  process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ crashed:', e && e.stack || e); process.exit(1); });
