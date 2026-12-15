#!/usr/bin/env node
// 2026-12-09 (package SKILLLIST2): the 12 SKILLGAP1 picks are in PLANNED_SKILLS (no fav, no tbc), each has its TX key with a row in all 12 packs, and the Planned chapter lists them.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), log = fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8'), texts = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
// 2026-12-12 (SKNEW1, decision SKMAP1-1 a): Gorge is built (key gorge, the owner's 12-09 rule), so it left the Planned chapter; its TX row and packs stay
// 2026-12-15 (BALDEC1, decision ARMOURER2-1): Mentor is built as the owner's Guard / Armourer / Weaponsmith (keys guard, armourer, weaponsmith), so it left too
const BUILT = {gorge: 'gorge', mentor: 'guard'};
const IDS = ['fightorflight', 'sniffout', 'shoo', 'burrowback', 'burrs', 'trailblaze', 'magpie', 'hush', 'cleankill', 'muffle'];
const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
ok(/## 2026-12-09 Package SKILLLIST2 - /.test(log), 'changelog entry');
const tbl = app.slice(app.indexOf('const PLANNED_SKILLS = ['), app.indexOf('function plannedSkillEntries'));
const en = {};
IDS.forEach(id=>{
  const m = tbl.match(new RegExp("\\{id:'" + id + "', name:'([^']+)'([^}]*)\\}"));
  ok(!!m, 'PLANNED_SKILLS has ' + id); if(m) ok(!/fav|tbc/.test(m[2]), id + ' has no fav / tbc');
  const t = texts.match(new RegExp('"ui\\.codexsk1-' + id + '": "((?:[^"\\\\]|\\\\.)*)"')); ok(!!t, 'TX key ' + id); if(t) en[id] = JSON.parse('"' + t[1] + '"');
});
ok(/SKILLLIST2, owner 21:30\): the SKILLGAP1 picks/.test(app), 'comment above the table');
Object.keys(BUILT).forEach(id=> ok(!new RegExp("\\{id:'" + id + "', name:").test(tbl) && new RegExp("\\{key:'" + BUILT[id] + "', category:'passive', label:TX\\('ui\\.skn-" + BUILT[id] + "'\\)").test(app), id + ' is built (a skill row), not planned'));
ok(/bounce: the owner checks it doesn't feel like Exile \(SKILLGAP1 picks 12-09\)/.test(app), 'shoo code comment');
LANGS.forEach(l=>{ const pk = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', l + '.json'), 'utf8'));
  IDS.forEach(id=> ok(en[id] && pk[en[id]] && pk[en[id]] !== en[id], l + ' pack row ' + id)); });
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
  const pg = await b.newPage({viewport: {width: 1366, height: 800}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 100)));
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1');");
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof skillBookEntries === 'function', null, {timeout: 120000});
  const r = await pg.evaluate(ids=>{ const pl = skillBookEntries().filter(e=> e.ch === 'pl'); const by = {}; pl.forEach(e=> by[e.key] = e);
    return ids.map(id=>{ const e = by['planned-' + id]; return e ? {id, tag: bookEntryHTML(e).includes('bk-planned'), fav: bookEntryHTML(e).includes('bk-fav'), resolved: !/^ui\.codexsk1/.test(e.html) && e.html.length > 20} : {id, missing: 1}; }); }, IDS);
  r.forEach(x=>{ ok(!x.missing, 'Planned chapter lists ' + x.id); if(!x.missing){ ok(x.tag && !x.fav, x.id + ' tagged Planned, not starred'); ok(x.resolved, x.id + ' text resolves'); } });
  ok(!errs.length, 'no page errors ' + errs.join(';'));
  await b.close(); srv.close(); console.log(`skilllist2: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
