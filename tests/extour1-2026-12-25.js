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
      await pg.waitForTimeout(500);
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
    for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click(); await pg.locator('[data-ex="setout"]').click(); await step('way', 'the map'); await pg.locator('.ex8-n.go').first().click(); await step('5', 'first match');
    await put("s.run.pending = {k: 'steps', steps: [{t: 'card', o: Object.keys(s.run.army).slice(0, 3)}]};"); await step('6', 'Choose 1');
    await put("s.run.pending = {k: 'act', a: 'lab', o: []};"); await step('event', 'an activity');
    await put("s.run.pending = null; s.run.over = 'fell';"); await step('7', 'run end');
    await pg.waitForSelector('.cos2-reveal', {timeout: 9000}); for(let i = 0; i < 9 && await pg.$('.cos2-reveal [data-act="ok"]'); i++){ await pg.click('.cos2-reveal [data-act="ok"]'); await pg.waitForTimeout(300); } // 2027-01-02 (OPEN1): what the run won is a window of its own, and lines wait behind it: closed as a player does
    // a window goes over the dock
    await pg.evaluate(()=>{ const o = document.createElement('div'); o.className = 'modal-overlay'; o.id = 'xtWin'; document.body.appendChild(o); playDialogue('ex-tut:replay'); expTutReplay(); o.click(); });
    await pg.waitForTimeout(500); ok(await pg.evaluate(()=>{ const d = document.getElementById('dialogueDock'); return !!d && getComputedStyle(d).visibility === 'hidden'; }), `${w}: the dock hides under a window`);
    // a once-script under a window waits for it: not added, not played out, not marked seen
    await pg.evaluate(()=>{ document.getElementById('xtWin').remove(); storyClearDock(); }); await pg.waitForTimeout(600);
    await pg.evaluate(()=>{ const o = document.createElement('div'); o.className = 'modal-overlay'; o.id = 'xtWin'; o.textContent = 'x'; document.body.appendChild(o); localStorage.setItem('bramblewood_dialogue_speed_v1', 'fast');
      DIALOGUES.xtHold = {lines: [{who: 'traveller', text: 'Hold.'}]}; DIALOGUES.xtAsk = {lines: [{who: 'traveller', text: 'Well?', options: [{label: 'Yes'}]}]}; playDialogue('xtHold', {once: true, force: true}); });
    await pg.waitForTimeout(5000);
    const held = await pg.evaluate(()=>({line: document.querySelectorAll('#dialogueDock .dlg-line').length, seen: !!loadDialogueFlags()['seen:xtHold']}));
    ok(held.line === 0 && !held.seen, `${w}: a line under a window waits, unseen (${JSON.stringify(held)})`);
    await pg.evaluate(()=> document.getElementById('xtWin').remove()); await pg.waitForTimeout(5000);
    ok(await pg.evaluate(()=> !!loadDialogueFlags()['seen:xtHold']), `${w}: uncovered, it plays out and is seen`);
    await pg.evaluate(()=>{ playDialogue('xtAsk', {force: true}); }); await pg.waitForSelector('#dialogueDock .dlg-timer b', {timeout: 9000});
    await pg.evaluate(()=>{ const o = document.createElement('div'); o.className = 'modal-overlay'; o.id = 'xtWin'; o.textContent = 'x'; document.body.appendChild(o); });
    await pg.waitForTimeout(500); const left = ()=> pg.evaluate(()=> (document.querySelector('#dialogueDock .dlg-timer b') || {}).textContent); const t0 = await left(); await pg.waitForTimeout(2500);
    ok(!!t0 && await left() === t0, `${w}: the reply countdown holds under a window`);
    await pg.evaluate(()=>{ document.getElementById('xtWin').remove(); storyClearDock(); }); await pg.waitForTimeout(600);
    // a queued tip whose screen left before it showed is asked again
    ok(await pg.evaluate(async ()=>{ expTutSave({seen: {}, off: 0}); expTutAsked.clear(); expTutOpen = null; playDialogue('xtAsk', {force: true}); expTutPlay('1'); await null; playSubTab = 'conquest'; storyClearDock(); await new Promise(r=> setTimeout(r, 1500)); const again = !expTutAsked.has('1') && !expTutOpen; playSubTab = 'expedition'; return again; }), `${w}: a tip dropped before it showed is not counted as asked`);
    // one stack: toast, bubble, sign-in banner one at a time, none over a button (CRIT2-5)
    const look = ()=> pg.evaluate(()=>{ const vis = [['toast', '#toastHost .toast'], ['bubble', '#dialogueDock .dlg-line'], ['banner', '#signInBanner']].map(([k, q])=> [k, document.querySelector(q)]).filter(([, e])=> e && getComputedStyle(e).visibility !== 'hidden' && e.offsetHeight);
      const ctl = [...document.querySelectorAll('button, a[href], input, select, .card-tile')].filter(c=> c.offsetParent && getComputedStyle(c).visibility !== 'hidden' && !c.closest('.dialogue-dock, .toast-host, .signin-banner')).map(c=> [c, c.getBoundingClientRect()]).filter(([, r])=> r.width && r.height);
      const over = []; stackSync(); for(const [k, e] of vis){ const a = e.getBoundingClientRect(); const host = e.closest('.toast-host, .signin-banner') || e.closest('.dialogue-dock'); if(stackFree(host, {left: a.left, right: a.right, top: a.top, height: a.height}) === null) continue; for(const [c, r] of ctl) if(r.left < a.right && r.right > a.left && r.top < a.bottom - 1 && r.bottom > a.top + 1) over.push(k + ':' + (c.id || c.className || c.tagName)); }
      return {shown: vis.map(v=> v[0]), over: over.slice(0, 4)}; });
    const stack = async (where, banner)=>{
      await pg.waitForFunction(()=> !mapTitleHold(), null, {timeout: 15000}).catch(()=>{}); await pg.evaluate(()=>{ toastQ.length = 0; document.querySelectorAll('.toast').forEach(t=> t.remove()); }); // 2027-01-01 (TESTDEBT18): this new player's "deck" is still shut: the road opens with its name and "That opens up later", and messages take turns now (FIRSTHOUR2)
      await pg.evaluate(b=>{ if(b) showSignInBanner(); showToast('One toast'); playDialogue('xtAsk', {force: true}); }, banner); await pg.waitForTimeout(900);
      let s = await look(); ok(s.shown.join() === 'toast' && !s.over.length, `${w} ${where}: the toast alone, over no button (${JSON.stringify(s)})`);
      await pg.waitForTimeout(5500); s = await look(); const why = await pg.evaluate(()=> JSON.stringify({busy: stackBusy(), tip: !!document.querySelector('.coach-tip'), pending: [...dialoguesPending], lines: document.querySelectorAll('#dialogueDock .dlg-line').length, cls: (document.getElementById('dialogueDock') || {}).className}));
      ok(s.shown.join() === 'bubble' && !s.over.length, `${w} ${where}: then the bubble alone, over no button (${JSON.stringify(s)} ${why})`);
      await pg.evaluate(()=> storyClearDock()); await pg.waitForTimeout(900); await pg.evaluate(()=> stackSync()); await pg.waitForTimeout(500);
    };
    for(const tab of ['achievements', 'deck']){
      await pg.evaluate(t=>{ storyClearDock(); switchTab(t); }, tab); await pg.waitForTimeout(900);
      await stack(tab, true);
      const s = await look(); ok(s.shown.length <= 1 && !s.over.length, `${w} ${tab}: then the banner, or nothing where there is no room (${JSON.stringify(s)})`);
      await pg.evaluate(()=> hideSignInBanner());
    }
    // a map fight, on a clean page (as tools/shot.py opens one): the run above leaves its own saves behind
    await pg.evaluate(()=>{ localStorage.clear(); }); await pg.reload(); await pg.waitForTimeout(2500);
    // a tutorial fight with the coach tips muted (a tip would hold the stack): a fresh save has no legal map deck
    ok(await pg.evaluate(()=>{ localStorage.setItem('bramblewood_arena_faction', 'otters'); localStorage.setItem('bramblewood_arena_tutorial_done', '1'); showCoachTip = ()=>{}; startTutorialMatch(1); return !!matchState && !matchState.over; }), `${w}: a fight is on`); await pg.waitForTimeout(3000);
    await pg.evaluate(()=>{ hideCoachTip(); document.querySelectorAll('.coach-tip').forEach(e=> e.remove()); storyClearDock(); dialogueQueue = Promise.resolve(); dialoguesPending.clear(); }); await pg.waitForTimeout(600);
    await pg.evaluate(()=>{ DIALOGUES.xtAsk = {lines: [{who: 'traveller', text: 'Well?', options: [{label: 'Yes'}]}]}; }); // the reload dropped it
    await stack('fight', false);
    await pg.evaluate(()=>{ matchState = null; });
    await pg.evaluate(()=>{ startTutorialMatch(1); }); await pg.waitForTimeout(2500);
    const yard = await pg.evaluate(()=>{ const d = document.querySelector('.battlefield.bf-tutorial .battlefield-divider'); return d && {label: d.dataset.yard, fence: getComputedStyle(d.closest('.battlefield'), '::before').borderTopWidth}; });
    ok(yard && yard.label === await T('ui.tut-yard') && yard.fence === '5px', `${w}: the tutorial fight is a training yard (${JSON.stringify(yard)})`);
    ok(await pg.locator('#dialogueDock.is-tip').count() === 0, `${w}: no tour line in a fight`);
    ok(!errs.length, `${w}: no page errors ${errs.slice(0, 2)}`);
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(`extour1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
