#!/usr/bin/env node
// 2026-12-25 (UISWARM1, CRIT1-1; playwright): with the Expedition tour ON, no line covers a control on any run screen, at 390 and 1366; no reply bubble;
// a line leaves with its screen and the next screen speaks its own; the dock hides under a window; the tutorial fight is a training yard.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } return !!c; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const INIT = "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying'])); localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1');";
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await pw().chromium.launch({executablePath: EXE});
  for(const w of [390, 1366]){
    const errs = [], ctx = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 768}, reducedMotion: 'reduce'}), pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(INIT); await pg.goto(url); await pg.waitForTimeout(1800);
    const T = k=> pg.evaluate(k=> TX(k), k);
    const says = async k=>{ const t = await T('ui.ex-tut-' + k); return pg.waitForFunction(t=> [...document.querySelectorAll('#dialogueDock .dlg-text')].some(e=> e.textContent === t), t, {timeout: 9000}).then(()=> true, ()=> false); };
    // every control of the screen is its own hit, and the line's box crosses none
    const covered = ()=> pg.evaluate(()=>{ const lines = [...document.querySelectorAll('#dialogueDock .dlg-line')].map(e=> e.getBoundingClientRect()), bad = [];
      for(const el of document.querySelectorAll('#playSubBody [data-ex]')){ if(!el.offsetParent || el.disabled) continue; el.scrollIntoView({block: 'center'}); const r = el.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        const L = [...document.querySelectorAll('#dialogueDock .dlg-line')].map(e=> e.getBoundingClientRect());
        if((h && h.closest('#dialogueDock')) || L.some(q=> q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)) bad.push(el.dataset.ex); }
      window.scrollTo(0, 0); return bad; });
    const step = async (k, name)=>{
      ok(await says(k), `${w}: ${name} speaks its own line`);
      let c = await covered(); ok(!c.length, `${w}: ${name}, line up, nothing covered (${c})`);
      await pg.locator('#dialogueDock .dlg-reply').first().click(); await pg.waitForTimeout(1000);
      c = await covered(); ok(!c.length, `${w}: ${name}, 1 s after Got it, nothing covered (${c})`);
      ok(await pg.locator('#dialogueDock .dlg-line').count() === 0, `${w}: ${name}, no line or reply bubble stays`);
    };
    const put = js=> pg.evaluate(js=>{ expeditionUpdate(s=>{ new Function('s', js)(s); return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); }, js);
    await pg.evaluate(()=> nav3MoreSheet()); await pg.waitForTimeout(400); await pg.locator('.bw-sheet [data-n3p="exp"]').click(); await pg.waitForTimeout(600);
    ok(await says('1'), `${w}: home speaks line 1`);
    let c = await covered(); ok(!c.length, `${w}: home, line up, Start a run is free (${c})`);
    await pg.locator('[data-ex="new"]').click(); // unanswered: the line leaves with its screen
    await step('2', 'leader pick');
    ok(!(await pg.evaluate(t=> document.querySelector('#dialogueDock').textContent.includes(t), await T('ui.ex-tut-1'))), `${w}: line 1 did not follow`);
    await pg.locator('[data-ex="lead"]').click(); await step('3', 'start cards');
    for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click(); await pg.locator('[data-ex="setout"]').click(); await step('5', 'first match');
    await put("s.run.pending = {k: 'steps', steps: [{t: 'card', o: Object.keys(s.run.army).slice(0, 3)}]};"); await step('6', 'Choose 1');
    await put("s.run.pending = {k: 'act', a: 'lab', o: []};"); await step('event', 'an activity');
    await put("s.run.pending = null; s.run.over = 'fell';"); await step('7', 'run end');
    // a window goes over the dock
    await pg.evaluate(()=>{ const o = document.createElement('div'); o.className = 'modal-overlay'; o.id = 'xtWin'; document.body.appendChild(o); playDialogue('ex-tut:replay'); expTutReplay(); o.click(); });
    await pg.waitForTimeout(500); ok(await pg.evaluate(()=>{ const d = document.getElementById('dialogueDock'); return !!d && getComputedStyle(d).visibility === 'hidden'; }), `${w}: the dock hides under a window`);
    await pg.evaluate(()=>{ document.getElementById('xtWin').remove(); startTutorialMatch(1); }); await pg.waitForTimeout(2500);
    const yard = await pg.evaluate(()=>{ const d = document.querySelector('.battlefield.bf-tutorial .battlefield-divider'); return d && {label: d.dataset.yard, fence: getComputedStyle(d.closest('.battlefield'), '::before').borderTopWidth}; });
    ok(yard && yard.label === await T('ui.tut-yard') && yard.fence === '5px', `${w}: the tutorial fight is a training yard (${JSON.stringify(yard)})`);
    ok(await pg.locator('#dialogueDock.is-inline').count() === 0, `${w}: no tour line in a fight`);
    ok(!errs.length, `${w}: no page errors ${errs.slice(0, 2)}`);
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(`extour1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
