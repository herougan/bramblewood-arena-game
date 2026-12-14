#!/usr/bin/env node
// 2026-12-09 (package CODEXSK1): the Codex's Planned skills. Static: one table, one text per entry, the changelog entry. Browser (1366, admin on): every planned name is an entry of the book's
// 'pl' chapter, tagged Planned, favourites starred; none is in skillBookKeys / the seen set / the editor's skill choices / the engine's skill list.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), log = fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8');
const NAMES = [/* 2026-12-12 (ECHO1): Ink and Echolocation are built (keys ink, sonar), so they left Planned */ 'Symbiosis {Type}', 'Sentinel', 'Autotomy', 'Brood Parasite', 'Migration', 'Mobbing', 'Imprint', 'Last Sting', 'Death Roll', 'Bait Ball', 'Infest', 'Overwhelm', /* 2026-12-12 (SKNEW1): Fester and Gorge are built (Fester: the Parasite's second feed, key fester; Gorge: the owner's 12-09 rule), so they left Planned */
  'Fight or Flight – {A} or {B}', 'Sniff Out N', 'Shoo', 'Burrow Back', 'Burrs N', 'Trailblaze N', 'Magpie', 'Hush', 'Clean Kill', 'Muffle']; // 2026-12-09 (package SKILLLIST2): +12; 2026-12-15 (BALDEC1, ARMOURER2-1): Mentor built as Guard / Armourer / Weaponsmith, so it left
const FAV = ['Symbiosis {Type}', 'Sentinel']; // 2026-12-12 (ECHO1): Ink and Echolocation built
ok(/## [^\n]*Package CODEXSK1/.test(log), 'changelog entry');
const texts = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
['title', 'sub', 'count', 'tag', 'fav', 'tbc', 'n-fester', 'n-infest', 'n-overwhelm', 'ink', 'echolocation', 'symbiosis', 'sentinel', 'autotomy', 'brood', 'migration', 'mobbing', 'imprint', 'laststing', 'deathroll', 'baitball']
  .forEach(k=> ok(texts.includes('"ui.codexsk1-' + k + '"') || texts.includes("'ui.codexsk1-" + k + "'") || texts.includes('ui.codexsk1-' + k), 'text ' + k));
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
  const pg = await b.newPage({viewport: {width: 1366, height: 800}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 100)));
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1');");
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof skillBookEntries === 'function', null, {timeout: 120000});
  const r = await pg.evaluate(()=>{
    const all = skillBookEntries(), pl = all.filter(e=> e.ch === 'pl'), sk = all.filter(e=> e.ch === 'sk');
    const keys = new Set(skillBookKeys()), seen = ui18SeenSkillKeys(), ed = codexSkillChoices().map(c=> c.name + '|' + c.key);
    const html = pl.map(bookEntryHTML), allDefs = SKILL_DEFS.concat(PASSIVE_DEFS).map(p=> p.key + '|' + p.label);
    return {names: pl.map(e=> e.name), tags: html.filter(h=> h.includes('bk-planned')).length, stars: pl.filter((e, i)=> html[i].includes('bk-fav')).map(e=> e.name),
      inKeys: pl.filter(e=> keys.has(e.key) || seen.has(e.key)).length, inSk: sk.filter(e=> e.planned).length, inEd: ed.filter(x=> /planned-/.test(x)).length, inDefs: allDefs.filter(x=> /planned-/.test(x)).length,
      tbc: pl.filter(e=> /^(Infest|Overwhelm)$/.test(e.name)).map(e=> e.html), noMiss: pl.every(e=> !/^ui\.codexsk1/.test(e.html)), dups: new Set(pl.map(e=> e.key)).size === pl.length};
  });
  ok(JSON.stringify(r.names.slice().sort()) === JSON.stringify(NAMES.slice().sort()), 'every planned name is an entry: ' + r.names.join(','));
  ok(r.tags === NAMES.length, 'each is tagged Planned');
  ok(JSON.stringify(r.stars.sort()) === JSON.stringify(FAV.slice().sort()), 'only the favourites are starred: ' + r.stars.join(','));
  ok(r.inKeys === 0 && r.inSk === 0, 'not in seen keys / the skills chapter');
  ok(r.inEd === 0 && r.inDefs === 0, 'not in the editor choices or the skill defs');
  ok(r.tbc.length === 2 && r.tbc.every(h=> /to be confirmed/i.test(h)), 'the two TBC skills read "Effect: to be confirmed" (Fester built, SKNEW1)');
  ok(r.noMiss && r.dups, 'texts resolve, keys unique');
  ok(!errs.length, 'no page errors ' + errs.join(';'));
  await b.close(); srv.close(); console.log(`codexsk1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
