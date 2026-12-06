#!/usr/bin/env node
// 2026-11-29 (HUBFIX8): in the built hub, a nested fold (### inside the Effects doc's "## 1. By section") opens and its parent stays open. Needs .hub/ (python3 tools/hub/build.py) and playwright; skips otherwise.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const HUB = path.join(__dirname, '..', '.hub');
let pw; try{ pw = require('playwright'); }catch(e){ console.log('hubfold1: skipped (no playwright)'); process.exit(0); }
if(!fs.existsSync(path.join(HUB, 'index.html'))){ console.log('hubfold1: skipped (no .hub)'); process.exit(0); }
const srv = http.createServer((q, r)=>{ const f = path.join(HUB, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else{ r.writeHead(200, {'content-type': f.endsWith('.html') ? 'text/html' : 'text/plain'}); r.end(d); } }); });
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
srv.listen(0, async ()=>{
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  let b; try{ b = await pw.chromium.launch(fs.existsSync(EXE) ? {executablePath: EXE} : {}); }catch(e){ console.log('hubfold1: skipped (no Chromium)'); srv.close(); return; }
  try{
    for(const w of [1366, 390]){
      const pg = await b.newPage({viewport: {width: w, height: 800}});
      await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction("window.hub && hub.show", null, {timeout: 30000});
      await pg.evaluate("hub.show('docs'); hub.showSub('doc-project-state'); hubCollapse(document.getElementById('p-docs'))");  // 2026-12-06 (HUB6): the Effects doc left the hub; project-state has the nested ### sections
       await pg.waitForSelector('#doc-project-state details.hx details.hx > summary', {state: 'attached', timeout: 30000}); await pg.waitForTimeout(500);
      await pg.locator('#doc-project-state details.hx > summary').first().click();
      await pg.locator('#doc-project-state details.hx details.hx > summary').nth(1).click(); await pg.waitForTimeout(300);
      const s = await pg.evaluate("[...document.querySelectorAll('#doc-project-state details.hx')].slice(0, 3).map(d=> d.open ? 1 : 0).join('')");
      ok(s === '101', `${w}: parent stays open and the nested section opens (state ${s})`);
      await pg.locator('#doc-project-state details.hx details.hx > summary').nth(1).click(); await pg.waitForTimeout(200);
      ok(await pg.evaluate("[...document.querySelectorAll('#doc-project-state details.hx')].slice(0, 3).map(d=> d.open ? 1 : 0).join('')") === '100', `${w}: the nested section closes on its own`);
      await pg.close();
    }
  }catch(e){ ok(false, 'browser: ' + e.message.slice(0, 200)); }
  await b.close(); srv.close(); console.log(`hubfold1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
});
