#!/usr/bin/env node
// 2026-12-08 (package PERFCODEX): opening the Codex. Static: the four cuts are in place. Browser (1366, every card owned): the album still lists every card the Codex shows,
// the sleeves' art is lazy / async, the Codex keeps the card defs between idle slices, the type filter counts equal taxIsA's, the seen-skill keys equal the book's entries.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), log = fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8');
ok(/<div class="ico">\$\{cardIcoHTML\((?:d|[^\n]*? : d), !!opts\.lazyArt\)/.test(app), 'the card face passes lazyArt to the art');
ok(/function skillBookKeys\(\)/.test(app) && /function ui18SeenSkillKeys\(\)\{ try\{\s*const now = Date\.now\(\)/.test(app), 'seen skill keys come from skillBookKeys, kept 400 ms');
ok(/if\(met\.has\(p\.key\)\) return;/.test(app), 'skillBookSeen skips a skill already met');
ok(/const pre = TAXO \? list\.map\(d=> \(\{chg: TAXO\.isChangeling/.test(app), 'txTypeGroups reads each card type set once');
ok(/currentTab === 'codex'\) ms = 1500/.test(app), 'the Codex keeps the card defs 1.5 s');
ok(/PERFCODEX/.test(log) && fs.existsSync(path.join(ROOT, 'docs/perf-codex-2026-12-08.md')) && fs.existsSync(path.join(ROOT, 'tools/perf/perfcodex.js')), 'changelog, doc and probe exist');
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
  const pg = await b.newPage({viewport: {width: 1366, height: 800}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 100)));
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','[\"*\"]'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek']));");
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof getCardDefs === 'function', null, {timeout: 120000}); await pg.waitForTimeout(2500);
  const r = await pg.evaluate(async()=>{
    FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const ids = Object.keys(getCardDefs()); ids.forEach(id=>{ try{ unlockCardForPlayer(id, 'admin'); }catch(e){} }); noteSighted(ids);
    switchTab('codex'); await new Promise(r=> setTimeout(r, 1500));
    const S = codexAlbumState, listed = new Set(); S.pages.forEach(p=> p.ids.forEach(id=> listed.add(id)));
    const arts = [...document.querySelectorAll('#codexGrid .al-sleeve .card-art-img')], lazy = arts.filter(i=> i.loading === 'lazy' && i.decoding === 'async').length;
    let same = false, defs = null; for(let k = 0; k < 3 && !same; k++){ await new Promise(r=> setTimeout(r, 1700)); defs = getCardDefs(); await new Promise(r=> setTimeout(r, 60)); same = getCardDefs() === defs; } // a rebuild by another timer (a loaded box) gets 3 tries; the old 0 ms expiry fails all 3
    const list = Object.values(defs).filter(d=> d && !d.test && !d.hallOfFame), g = txTypeGroups(defs); let bad = 0, cnt = 0;
    [...g.habitats, ...g.animals, ...g.other].forEach(o=>{ cnt++; if(list.filter(d=> taxIsA(d, o.name)).length !== o.n) bad++; });
    const keysA = [...ui18SeenSkillKeys()].sort().join(','), full = skillBookEntries().filter(e=> e.ch === 'sk' && !e.hint).map(e=> e.key).sort().join(',');
    return {listed: listed.size, pages: S.pages.length, sleeves: arts.length, lazy, same, bad, cnt, keysEq: keysA === full, nkeys: keysA.split(',').length, select: document.querySelectorAll('#cxArch option').length};
  });
  ok(r.listed > 400 && r.pages > 10, `the album lists the cards (${r.listed} on ${r.pages} pages)`);
  ok(r.sleeves > 0 && r.lazy === r.sleeves, `every sleeve's art is lazy and async (${r.lazy} of ${r.sleeves})`);
  ok(r.same, 'the Codex keeps the card defs between calls');
  ok(r.cnt > 20 && r.bad === 0, `type filter counts equal taxIsA (${r.cnt} types, ${r.bad} differ)`);
  ok(r.keysEq && r.nkeys > 20, `seen skill keys equal the book's skill entries (${r.nkeys})`);
  ok(r.select > 20, 'the type select is filled');
  ok(!errs.length, 'no page errors ' + errs.join(';'));
  await b.close(); srv.close(); console.log(`perfcodex: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
