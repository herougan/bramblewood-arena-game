#!/usr/bin/env node
// 2026-12-24 (package SKTEXT1): dumps every Codex skill's texts from the built page (index.html): its short line (at the Codex's value), the TX keys and
// vars behind it, its Codex notes and counters. Usage: node tools/sktext1_dump.js [out.json]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2] || '/tmp/sktext1-dump.json';
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css'};
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
  const pg = await b.newPage({viewport: {width: 1366, height: 800}});
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1');");
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof skillBookEntries === 'function' && typeof PASSIVE_DEFS !== 'undefined', null, {timeout: 120000});
  const r = await pg.evaluate(()=>{
    adminModeEnabled = true; try{ skillBookMemo = null; skillKeysMemo = null; }catch(e){}
    const keys = skillBookKeys(), defs = PASSIVE_DEFS.concat(SKILL_DEFS), en = BW_TEXT, rev = {};
    Object.keys(en).forEach(k=>{ (rev[en[k]] = rev[en[k]] || []).push(k); });
    const T0 = window.TX; let log = null; window.TX = (k, v)=>{ if(log) log.push({k, v: v ? JSON.parse(JSON.stringify(v)) : null}); return T0(k, v); };
    const out = keys.map(key=>{ const p = defs.find(d=> d.key === key); log = [];
      let short = ''; try{ short = skillText(p, p.kind === 'number' && !p.blankOk ? 1 : true, {}); }catch(e){ short = 'ERR ' + e; }
      const used = log; log = [];
      let cx = ''; try{ cx = (typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[key]) ? SKILL_CODEX_NOTE[key]() : ''; }catch(e){}
      const cxUsed = log; log = null;
      return {key, label: p.label, cat: p.category, kind: p.kind, def: p.defaultValue, short, shortKeys: used, note: p.codexNote || '', noteKeys: p.codexNote ? (rev[p.codexNote] || []) : [], cx, cxKeys: cxUsed,
        counters: SKILL_COUNTERS[key] || [], textFn: !!SKILL_TEXT[key],
        long: typeof skillLongText === 'function' ? skillLongText(p, p.kind === 'number' && !p.blankOk ? 1 : true, {}) : '', hasLong: !!BW_TEXT['ui.sklong-' + key],
        weak: typeof skillWeakText === 'function' ? skillWeakText(key) : '', combo: typeof skillComboText === 'function' ? skillComboText(key) : ''}; });
    window.TX = T0; return out;
  });
  fs.writeFileSync(OUT, JSON.stringify(r, null, 1)); console.log('skills:', r.length, '->', OUT);
  await b.close(); srv.close();
})();
