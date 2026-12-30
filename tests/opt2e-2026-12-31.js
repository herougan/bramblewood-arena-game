#!/usr/bin/env node
/* 2026-12-31 (package OPT2, step 4): the live card edits: this device's copy is on the page before the first screen draws, the server's list checks every row of it, and only
   what changed is applied after. An admin's own edit is in the copy at once. BW_APP_SRC=<another arena_app.js> runs it on that file. No network, no browser. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c) bad++; console.log((c ? '  ok ' : '  ✗ ') + m); };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return ''; const l = src.slice(i + 1, src.indexOf('\n', i + 1)); return /\}\s*(\/\/.*)?$/.test(l) ? '\n' + l : src.slice(i, src.indexOf('\n}\n', i) + 2); };
const clone = v=> JSON.parse(JSON.stringify(v)), T = k=> `2026-12-${String(k).padStart(2, '0')}T08:00:00+00:00`;
function server(){ const S = {rows: [], log: []}; S.client = {from: ()=>{ const q = {f: []}, api = {select(c){ q.c = c; return api; }, in(k, v){ q.in = v; return api; }, gt(k, v){ q.gt = v; return api; }, upsert(o){ q.up = clone(o); return api; },
  then: (a, b)=> Promise.resolve().then(()=>{ if(q.up){ S.log.push('write'); S.rows = S.rows.filter(r=> r.id !== q.up.id).concat(Object.assign({}, q.up, {updated_at: q.up.updated_at.replace('Z', '+00:00')})); return {error: null}; }
    const l = S.rows.filter(r=> (!q.in || q.in.includes(r.id)) && (!q.gt || r.updated_at > q.gt)), out = l.map(r=> q.c === 'id, updated_at' ? {id: r.id, updated_at: r.updated_at} : clone(r)); S.log.push((q.c === 'id, updated_at' ? 'list' : 'rows') + ':' + out.length); return {data: out, error: null}; }).then(a, b)}; return api; }}; return S; }
// one start of the page over a device's storage
function start(S, store, admin){ const ctx = {console, Date, JSON, Object, Array, Set, String, Number, Error, sbClient: S.client, localStorage: {getItem: k=> store.has(k) ? store.get(k) : null, setItem: (k, v)=> store.set(k, String(v)), removeItem: k=> store.delete(k)}, document: {hidden: false},
    CARD_ID_RENAMED: {old: 'new'}, cloudCardData: r=> r.data, applyCloudCfgRow: r=>{ ctx.cfg[r.id] = r.deleted || !r.data ? null : r.data; ctx.cfgN++; }, cfg: {}, cfgN: 0, liveCards: {}, liveDeletes: {}, liveTombstones: {}, onCardsChanged: ()=>{ ctx.redraws++; }, redraws: 0, cloudUserId: 'u', nowIso: ()=> '2026-12-30T09:00:00.000Z', showToast(){}, TX: k=> k, currentTab: 'home', matchState: null};
  vm.createContext(ctx); vm.runInContext(`var cloudOverridesSince = '', cloudCardAdmin = ${!!admin}, net1OvrPolledAt = 0; const cloudOverrideIds = new Set(), SAVEFAST1_OVR_GAP_MS = 0;\n` + between('// NET1_OVR:BEGIN', '// NET1_OVR:END') + '\n' + between('const NET1_OVR_COLS', ';') + '\n' + (src.match(/^let ovrOnPage = .*$/m) || [''])[0] + '\n'
    + ['net1OvrSnaps', 'net1OvrCacheWrite', 'net1OvrLoadRows', 'applyOverrideRow', 'dropOverrideRow', 'ovrSince', 'applyOverridesCopy', 'loadCloudCardOverrides', 'pollCloudOverrides', 'cloudWriteCardOverride'].map(fnSrc).join('\n') + '\nthis.boot = typeof applyOverridesCopy === "function" ? applyOverridesCopy : ()=>{}; this.load = loadCloudCardOverrides; this.poll = pollCloudOverrides; this.write = cloudWriteCardOverride; this.since = ()=> cloudOverridesSince;', ctx);
  return ctx; }
(async ()=>{
  const S = server(), dev = new Map(); S.rows = [{id: 'owl', data: {atk: 3}, deleted: false, updated_at: T(1)}, {id: 'fox', data: {atk: 2}, deleted: false, updated_at: T(2)}, {id: 'bat', data: null, deleted: true, deleted_snapshot: {n: 'Bat'}, updated_at: T(3)}, {id: '__cfg:map-pools:m1', data: {p: 1}, deleted: false, updated_at: T(4)}, {id: 'old', data: {atk: 9}, deleted: false, updated_at: T(1)}];
  let P = start(S, dev); P.boot(); ok(!Object.keys(P.liveCards).length, '1. a new device has no copy'); await P.load(); ok(P.liveCards.owl.atk === 3 && P.liveDeletes.bat && P.cfg['__cfg:map-pools:m1'].p === 1 && !P.liveCards.old && P.redraws === 1, '1. the first start reads all of it');
  S.log.length = 0; P = start(S, dev); P.boot(); ok(P.liveCards.owl && P.liveCards.owl.atk === 3 && P.liveCards.fox && P.liveDeletes.bat && P.liveTombstones.bat.deletedSnapshot.n === 'Bat' && P.cfg['__cfg:map-pools:m1'] && !P.liveCards.old && !S.log.length, '1. the next start has every edit before anything is asked');
  P.cfgN = 0; await P.load(); ok(S.log.join() === 'list:5' && P.redraws === 0 && P.cfgN === 0, `1. nothing changed: one list, nothing applied twice, no redraw (${S.log}, ${P.redraws} redraws)`);
  { const c = JSON.parse(dev.get('bw_net1_ovr_cache_v1')); c.at -= 40 * 864e5; dev.set('bw_net1_ovr_cache_v1', JSON.stringify(c)); S.log.length = 0; P = start(S, dev); P.boot(); await P.load(); ok(S.log.join() === 'list:5' && P.liveCards.owl.atk === 3, `1. forty days later the same (${S.log})`); }
  S.rows[1] = {id: 'fox', data: {atk: 5}, deleted: false, updated_at: T(9)}; S.rows = S.rows.filter(r=> r.id !== 'owl' && r.id !== '__cfg:map-pools:m1'); S.log.length = 0; P = start(S, dev); P.boot(); await P.load();
  ok(P.liveCards.fox.atk === 5 && !P.liveCards.owl && P.cfg['__cfg:map-pools:m1'] === null && P.redraws === 1 && S.log.join() === 'list:3,rows:1', `1. one edit changed, a folded card and a setting gone: the card as it ships, the setting at its default, one redraw (${S.log}, ${P.redraws})`);
  P = start(S, dev); P.boot(); ok(P.liveCards.fox.atk === 5 && !P.liveCards.owl, '1. and so from the first screen of the next start');
  // no connection at the start: the copy stands, and the later looks still ask what is new
  { P = start(S, dev); P.sbClient = {from: ()=> ({select(){ return this; }, in(){ return this; }, then: (a, b)=> Promise.resolve({data: null, error: {message: 'net'}}).then(a, b)})}; P.boot(); await P.load(); ok(P.liveCards.fox && P.liveCards.fox.atk === 5 && P.since() === T(9), '1. no connection: the edits are there, and the next look knows from when');
    P.sbClient = S.client; S.rows.push({id: 'elk', data: {atk: 7}, deleted: false, updated_at: T(10)}); await P.poll(); ok(P.liveCards.elk && P.liveCards.elk.atk === 7 && P.redraws === 1, '1. and brings it'); }
  // an admin's own edit
  { P = start(S, dev, true); P.boot(); await P.load(); await P.write('fox', {data: {atk: 8}, deleted: false, deleted_snapshot: null}); const Q = start(S, dev, true); Q.boot(); ok(Q.liveCards.fox.atk === 8, `1. an admin's edit is on his next first screen, before the server answers (${Q.liveCards.fox.atk})`); await Q.load(); ok(Q.liveCards.fox.atk === 8, '1. and after');
    const other = start(S, new Map()); await other.load(); ok(other.liveCards.fox.atk === 8, '1. and on another device'); }
  { const full = new Map(); full.set = ()=>{ throw new Error('QuotaExceededError'); }; P = start(S, full); P.boot(); await P.load(); ok(P.liveCards.fox.atk === 8, '1. a full storage: every start reads all of it, as before'); }
  ok(/applyOverridesCopy\(\);\nswitchTab\('home'\);/.test(src), '1. it runs just before the first screen');
  // the place you stood goes up with the progress
  ok(!/lastMapPushT/.test(src) && /'bramblewood_last_map_v1'/.test(src), '2. a pick on the map sends no save of its own');
  console.log(`opt2e: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.log('  ✗ crashed: ' + (e && e.stack || e)); process.exit(1); });
