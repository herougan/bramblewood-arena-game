#!/usr/bin/env node
// 2026-12-12 (package CODEXDISC1): a fresh save lists only met skills in the skill filters (no "?" hint) and a card with an unmet skill reads (?) via maskHiddenSkills; a met skill un-masks; admin shows all.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
ok(/CODEXDISC1/.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'changelog entry');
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
    const met = skillBookSeen(), ch = codexSkillChoices(), unmet = [...plainSkillDefKeys()].find(k=> !met.has(k) && !skillHiddenNow(k)), mk = k=> ({id: 'zz', name: 'zz', effects: {[k]: 1}});
    const before = unmet ? maskHiddenSkills(mk(unmet)) : null; const metK = [...met].find(k=> plainSkillDefKeys().has(k) && !skillHiddenNow(k)); const metCard = metK ? maskHiddenSkills(mk(metK)) : null;
    adminModeEnabled = true; const adm = unmet ? maskHiddenSkills(mk(unmet)) : null; adminModeEnabled = false;
    return {ch: ch.length, notMet: ch.filter(c=> !met.has(c.key) && !met.has(skillFamilyId(c.key)) && !skillBookKeys().includes(c.key)).map(c=> c.key), q: ch.filter(c=> c.name === '?').length, unmet, masked: !!(before && !(unmet in before.effects)), metShown: !!(metCard && metK in metCard.effects), adm: !!(adm && unmet in adm.effects)};
  });
  ok(r.unmet, 'a fresh save has an unmet plain skill'); ok(r.ch > 0 && !r.notMet.length && !r.q, 'filter lists only met skills: ' + r.notMet.join(','));
  ok(r.masked, 'a card with an unmet skill reads (?)'); ok(r.metShown, 'a met skill shows'); ok(r.adm, 'admin shows the unmet skill');
  ok(!errs.length, 'no page errors ' + errs.join(';'));
  await b.close(); srv.close(); console.log(`codexdisc1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
