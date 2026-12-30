#!/usr/bin/env node
// 2026-12-30 (package OPT1, owner 19:06 "optimising the game"): what only an admin uses stays out of a player's download.
//   1. the built app script holds none of the admin tables or the PRO fights; admin-data / pro-fights / grp-admin hold them
//   2. every top-level constant over 15 kB left in the app script is one a player reads (a new one is added here on purpose, with its reader)
//   3. browser: a player's boot fetches none of the admin files; Admin Mode fetches them and the Map cards window and pack editor open with their tables
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8'), acorn = L.req('acorn');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } else if(process.env.FX_VERBOSE) console.log('  ok ' + m); };
const js = fs.readdirSync(path.join(ROOT, 'assets/js')), one = re=> js.find(f=> re.test(f)) || '';
const appF = one(/^app\./), admF = one(/^admin-data\./), proF = one(/^pro-fights\./), grpF = one(/^grp-admin\./);
ok(appF && admF && proF && grpF, 'app, admin-data, pro-fights and grp-admin are built');
const app = require('./lib/built-page.js').appText({raw: true}), grp = rd('assets/js/' + grpF);
const data = f=>{ const w = {}; new Function('window', rd('assets/js/' + f))(w); return w.__BW_DATA; };
const adm = data(admF)['admin-data'], pro = data(proF)['pro-fights'];
for(const [file, tables] of [['admin-data', adm], ['pro-fights', pro]]) for(const k of Object.keys(tables)){
  ok(app.includes("const " + k + " = bwDataInit('" + file + "', '" + k + "');"), k + ': the app script holds a call, not the table');
}
ok(Object.keys(adm).length === 16 && Object.keys(pro).join() === 'PRO_SKIRMISHES', 'the tables: ' + Object.keys(adm).join(' '));
ok(Object.keys(adm.CARD_POWER.wr || {}).length > 500 && Object.keys(pro.PRO_SKIRMISHES.maps || {}).length > 0, 'the tables are filled');
ok(!/const FXL_(FIELDS|SKILL_SETUPS)\b/.test(app) && /const FXL_FIELDS\b/.test(grp) && /const FXL_SKILL_SETUPS\b/.test(grp), 'the Effects library tables ride with the admin group');
for(const f of ['pk1OpenMapCards', 'ui29OpenPackEditor']) ok(new RegExp('function ' + f + '\\(\\)\\{ return ensureGroup\\("admin"\\)').test(app), f + ' is a stub in the app script');
// 2. the big constants left, and who reads each as a player
const PLAYER = {CARD_DEFS_BASELINE: 'the cards', CONQUEST_MAPS: 'the road', MAP_POOLS_BASE: 'packs', MAP_FIELDS_BASE: 'fights', SoundKit: 'sound', PASSIVE_DEFS: 'skill texts', SKILL_COUNTER_TABLE: 'skill details',
  DIALOGUES: 'story', EMOJI_ATLAS: 'emoji', SPLASH_DEPTH_ART: 'splash', Ambience: 'sound', __EXPROGRESS__: 'Expedition', CHARACTER_DEFS: 'castles', Music2: 'music', MAP_LAYOUTS_BASE: 'map screen'};
const big = [];
for(const s of acorn.parse(app, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true}).body) if(s.type === 'VariableDeclaration' && s.end - s.start > 15 * 1024) big.push(s.declarations[0].id.name);
ok(big.every(k=> PLAYER[k]), 'a constant over 15 kB with no player reader listed: ' + big.filter(k=> !PLAYER[k]).join(' '));
// 3. the browser
(async()=>{
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  try{
    for(const url of ['http://127.0.0.1:' + S.port + '/index.html', 'file://' + path.join(ROOT, 'index.html')]){
      const ctx = await b.newContext({viewport: {width: 1200, height: 800}}), pg = await ctx.newPage(), reqs = [], errs = [];
      await pg.addInitScript(L.INIT); pg.on('request', r=> reqs.push(r.url())); pg.on('pageerror', e=> errs.push(String(e).slice(0, 160)));
      await pg.goto(url, {waitUntil: 'load'}); await pg.waitForTimeout(2500);
      const got = ()=> reqs.filter(u=> /\/(admin-data|pro-fights|grp-admin)\.[0-9a-f]+\.js/.test(u)).length;
      await pg.evaluate("playSubTab = 'conquest'; switchTab('play')"); await pg.waitForTimeout(1500);
      ok(got() === 0 && errs.length === 0, url.slice(0, 4) + ': a player on the road fetches no admin file ' + got() + ' ' + errs.join('|'));
      await pg.evaluate("setAdminMode(true)"); await pg.waitForFunction("bwDataReady('admin-data') && bwDataReady('pro-fights')", null, {timeout: 15000}); await pg.waitForTimeout(1000);
      const r = await pg.evaluate(async()=>{ await ensureGroup('admin'); await pk1OpenMapCards('m1'); await new Promise(r=> setTimeout(r, 600));
        const cards = document.querySelectorAll('#pk1MapCardsOverlay .vis4-mc-card').length; await ui29OpenPackEditor('starter'); await new Promise(r=> setTimeout(r, 600));
        return {cards, tiles: document.querySelectorAll('.ui29-tile').length, concepts: Object.keys(UI38_CONCEPTS).length, power: !!ui28PowerOf(Object.keys(CARD_POWER.wr)[0]), pro: proFightsOf('m1').length, fx: FXL_FIELDS.length}; });
      ok(r.cards > 0 && r.tiles > 0 && r.concepts > 0 && r.power && r.pro > 0 && r.fx > 0 && errs.length === 0, url.slice(0, 4) + ': Admin Mode brings the screens and tables ' + JSON.stringify(r) + ' ' + errs.join('|'));
      await ctx.close();
    }
    // 2026-12-31 (review): the live host marks its 404 immutable. A server that does the same once (then 200): the cache keeps the 404, so
    // only another address can get the piece. Both loads of the same browser must start the game, with no note and no reload.
    { const seen = {}, LOST = [/appf03\./, /assets\/js\/cards\./, /assets\/js\/engine\./, /^\/page0\./, /grp-admin\./, /admin-data\./];
      const TYPE = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'};
      const srv = require('http').createServer((q, res)=>{ const [u, query] = q.url.split('?'), p = u === '/' ? '/index.html' : decodeURIComponent(u), keep = {'cache-control': 'public, max-age=31536000, immutable'};
        const lost = !query && LOST.some(re=> re.test(p)) && !seen[p]; if(lost){ seen[p] = 1; res.writeHead(404, keep); return res.end(); }
        fs.readFile.call(fs, path.join(ROOT, p), (e, d)=>{ if(e){ res.writeHead(404); return res.end(); } res.writeHead(200, Object.assign({'content-type': TYPE[path.extname(p)] || 'application/octet-stream'}, p === '/index.html' ? {} : keep)); res.end(d); }); });
      await new Promise(r=> srv.listen(0, '127.0.0.1', r));
      const ctx = await b.newContext({viewport: {width: 1200, height: 800}}), pg = await ctx.newPage(), errs = []; let asked = []; await pg.addInitScript(L.INIT); pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); pg.on('request', r=> asked.push(r.url()));
      for(const load of ['first', 'second']){ asked = []; await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html', {waitUntil: 'load'}); await pg.waitForTimeout(3000);
        const r = await pg.evaluate(async()=>{ adminModeEnabled = true; await pk1OpenMapCards('m1'); return {app: typeof sbClient !== 'undefined' && !!cloudInitPromise, note: !!document.getElementById('bwPartMissing'), cards: document.querySelectorAll('#pk1MapCardsOverlay .vis4-mc-card').length,
          styled: getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)' || getComputedStyle(document.body).backgroundImage !== 'none'}; });
        const again = asked.filter(u=> /\?r=\d+$/.test(u)).length;
        ok(r.app && !r.note && r.cards > 0 && r.styled && again >= (load === 'first' ? LOST.length : 4) && !errs.length, load + ' load with cached 404s: the game starts, ' + again + ' pieces asked under a new address ' + JSON.stringify(r) + ' ' + errs.join('|')); }
      ok(Object.keys(seen).length === LOST.length, 'each of the six was answered 404 once ' + Object.keys(seen).join(' ')); await ctx.close(); srv.close(); }
    // lost under both addresses: one reload under "?v=", then the note; no app and no sync; its button keeps the other parameters and the hash
    for(const piece of [/appf03\./, /assets\/js\/cards\./]){
      const ctx = await b.newContext(), pg = await ctx.newPage(); let navs = 0; await pg.addInitScript(L.INIT); await pg.route(piece, r=> r.abort());
      pg.on('framenavigated', f=> { if(f === pg.mainFrame()) navs++; }); await pg.goto('http://127.0.0.1:' + S.port + '/index.html?x=1#h', {waitUntil: 'load'}).catch(()=>{}); await pg.waitForTimeout(3000);
      const first = pg.url(), note = await pg.locator('#bwPartMissing button').isVisible(), app = await pg.evaluate("(()=>{ try{ return typeof sbClient !== 'undefined' && !!cloudInitPromise; }catch(e){ return false; } })()"), n = navs;
      await pg.waitForTimeout(20); await pg.locator('#bwPartMissing button').click(); await pg.waitForTimeout(2000);
      ok(n === 2 && note && !app && /\?x=1&v=\d+#h$/.test(first) && /\?x=1&v=\d+#h$/.test(pg.url()) && pg.url() !== first, piece.source + ': one reload, then "try again", no app ' + JSON.stringify({n, note, app, first, then: pg.url()})); await ctx.close(); }
    // a lost admin table stops the opener (no window on empty tables) and the next call gets it
    for(const file of [/admin-data\./, /pro-fights\./]){ const ctx = await b.newContext({viewport: {width: 1200, height: 800}}), pg = await ctx.newPage(); let lost = 0; await pg.addInitScript(L.INIT); await pg.route(file, r=> lost++ < 2 ? r.abort() : r.continue());
      await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'load'}); await pg.waitForTimeout(2500);
      const r = await pg.evaluate(async()=>{ const o = {}; adminModeEnabled = true; try{ await pk1OpenMapCards('m10'); o.first = 'opened'; }catch(e){ o.first = 'refused'; } o.window = !!document.getElementById('pk1MapCardsOverlay');
        await pk1OpenMapCards('m10'); o.again = !!document.getElementById('pk1MapCardsOverlay'); return o; });
      ok(r.first === 'refused' && !r.window && r.again, file.source + ' lost twice: the opener refuses, the next call opens ' + JSON.stringify(r)); await ctx.close(); }
    // resuming a PRO fight fetches the PRO fights first
    { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(L.INIT); await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'load'}); await pg.waitForTimeout(2000);
      const r = await pg.evaluate(async()=>{ const before = bwDataReady('pro-fights'); loadResumeSnapshot = ()=> ({mode: 'conquest', players: {}, conquestNode: {mapId: 'm6', nodeId: '6-PRO-1'}}); const handled = resumeAbandonedMatchNow(); await bwData('pro-fights'); return {before, handled}; });
      ok(!r.before && r.handled === true, 'a saved PRO fight waits for its data ' + JSON.stringify(r)); await ctx.close(); }
  }catch(e){ ok(false, 'browser run failed: ' + e.message); }
  finally{ await b.close(); S.srv.close(); }
})().then(()=>{ console.log(fail ? `opt1: ${fail} of ${n} checks failed` : `opt1: ${n} checks passed`); process.exit(fail ? 1 : 0); });
