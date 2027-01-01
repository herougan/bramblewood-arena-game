#!/usr/bin/env node
// 2026-12-16 (package ROGUE6, Expedition stage 5): the tutorial and tips on the built page. The seven lines read in <= 60 s (SMART C4, summed from dialogueReadMs, also at the slowest speed),
// each is one tap, "Skip tips" works from any step, a returning player never sees them again, a guest and an account (progress blob + merge) alike, "How it works" replays them.
// 2026-12-24 (EXPASYNC5L): on the v 4 run's screens (home, leader, start cards, the match, the first pick, an activity, the boss, the end); the v 2 tips are gone with its screens.
// 2026-12-25 (EXRULES1, SELF1-7 TREETIP): after the Merge line each activity speaks its own tip on its first visit; after a finished run the home speaks the Trail Tree tip once.
'use strict';
const homeExp = async p=>{ await p.evaluate(()=> nav3MoreSheet()); await p.waitForTimeout(400); await p.locator('.bw-sheet [data-n3p="exp"]').click(); }; // 2026-12-18 (UIUX1-C): the Expedition note moved into the More sheet
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } return !!c; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const SPLASH = "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
const DONE = "if(!localStorage.getItem('bramblewood_arena_tutorial_done')) localStorage.setItem('bramblewood_arena_tutorial_done','1');";
const TK = 'bramblewood_ex_tut_v1';
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await pw().chromium.launch({executablePath: EXE});
  const shot = process.env.R6_SHOTS, theme = process.env.R6_DARK ? "document.documentElement.dataset.theme='dark';" : '';
  for(const w of [390, 1366]){
    const errs = [], ctx = await b.newContext({viewport: {width: w, height: 860}, reducedMotion: 'reduce'});
    const open = async ()=>{ const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SPLASH + DONE); await pg.goto(url); await pg.waitForTimeout(1800); if(theme) await pg.evaluate(theme); return pg; };
    const flag = pg=> pg.evaluate(k=> JSON.parse(localStorage.getItem(k) || 'null'), TK);
    const said = pg=> pg.evaluate(()=> [...document.querySelectorAll('#dialogueDock .dlg-line:not(.dlg-mine) .dlg-text')].map(e=> e.textContent).pop() || '');
    const ask = async (pg, text)=>{ try{ await pg.waitForSelector('#dialogueDock .dlg-reply', {timeout: 9000}); }catch(e){ return false; } return text ? (await said(pg)) === text : true; };
    const tap = async (pg, i)=>{ await pg.locator('#dialogueDock .dlg-reply').nth(i).click(); await pg.waitForTimeout(4200); }; // the choice is written when the line ends (reply, gap, 1.8 s)
    const T = (pg, k)=> pg.evaluate(k=> TX(k), k);
    // C4: the sum of the seven lines at every speed
    let pg = await open();
    const sums = await pg.evaluate(()=>{ const out = {}; const keep = localStorage.getItem(DIALOGUE_SPEED_KEY); Object.keys(DIALOGUE_SPEEDS).forEach(sp=>{ localStorage.setItem(DIALOGUE_SPEED_KEY, sp); out[sp] = EXP_TUT_LINES.reduce((a, k)=> a + dialogueReadMs(TX('ui.ex-tut-' + k)), 0); }); if(keep == null) localStorage.removeItem(DIALOGUE_SPEED_KEY); else localStorage.setItem(DIALOGUE_SPEED_KEY, keep); return out; });
    console.log('  seven lines, read time by speed (ms):', JSON.stringify(sums));
    ok(Object.values(sums).length >= 1 && Object.values(sums).every(v=> v > 0 && v <= 60000), w + ' px: the seven lines read in <= 60 s at every dialogue speed');
    ok(await pg.evaluate(()=> EXP_TUT_LINES.length === 7 && EXP_TUT_LINES.every(k=> !/^ui\./.test(TX('ui.ex-tut-' + k)))), w + ' px: seven lines, all with texts');
    // moment 1: Front, first open; one tap
    await homeExp(pg); await pg.waitForTimeout(600);
    ok(await ask(pg, await T(pg, 'ui.ex-tut-1')), w + ' px: line 1 on the Front, spoken by the Traveller with Got it / Skip tips');
    ok(/Traveller/.test(await pg.evaluate(()=> (document.querySelector('#dialogueDock .dlg-name') || {}).textContent || '')), w + ' px: the speaker is the Wandering Traveller');
    ok(await pg.locator('#dialogueDock .dlg-reply').count() === 2, w + ' px: one tap goes on, "Skip tips" sits beside it');
    if(shot) await pg.screenshot({path: path.join(shot, 'tut1-' + w + (theme ? '-dark' : '') + '.png')});
    await tap(pg, 0); let f = await flag(pg); ok(f && f.seen['1'] === 1 && !f.off, w + ' px: Got it marks line 1 seen');
    // moment 2: the leader pick (2026-12-24, EXPASYNC5L: the v 4 run; the lines were retold)
    await pg.locator('[data-ex="new"]').click(); ok(await ask(pg, await T(pg, 'ui.ex-tut-2')), w + ' px: line 2 on the leader pick');
    if(shot) await pg.screenshot({path: path.join(shot, 'tut2-' + w + (theme ? '-dark' : '') + '.png')}); await tap(pg, 0);
    await pg.locator('[data-ex="lead"]').click(); await pg.waitForTimeout(500);
    // moment 3: the start cards
    ok(await ask(pg, await T(pg, 'ui.ex-tut-3')), w + ' px: line 3 on the start cards'); if(shot) await pg.screenshot({path: path.join(shot, 'tut3-' + w + (theme ? '-dark' : '') + '.png')}); await tap(pg, 0);
    // moment 5: before match 1 (3 cards picked, Set out), 6: first reward (use the real model through the save)
    for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click(); await pg.locator('[data-ex="setout"]').click(); await pg.waitForTimeout(500);
    ok(await ask(pg, await T(pg, 'ui.ex-tut-way')), w + ' px: the map\'s line before its first choice (EXLOOK2)'); await tap(pg, 0); await pg.locator('.ex8-n.go').first().click(); await pg.waitForTimeout(400);
    ok(await ask(pg, await T(pg, 'ui.ex-tut-5')), w + ' px: line 5 before match 1'); ok(await pg.locator('#playSubBody .ex-pill.ex-hl').count() === 1, w + ' px: the hearts are lit while it speaks');
    if(shot) await pg.screenshot({path: path.join(shot, 'tut5-' + w + (theme ? '-dark' : '') + '.png')});
    await tap(pg, 0); ok(await pg.locator('#playSubBody .ex-pill.ex-hl').count() === 0, w + ' px: the hearts\' light goes out');
    // moment 6 and 7: put the run at a Reward, then at its End
    await pg.evaluate(()=>{ expeditionUpdate(s=>{ const r = s.run; r.pending = {k: 'steps', steps: [{t: 'card', o: Object.keys(r.army).slice(0, 3)}]}; return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); });
    ok(await ask(pg, await T(pg, 'ui.ex-tut-6')), w + ' px: line 6 on the first reward'); if(shot) await pg.screenshot({path: path.join(shot, 'tut6-' + w + (theme ? '-dark' : '') + '.png')}); await tap(pg, 0);
    for(const [k, pend] of [['camp', "{k: 'camp'}"], ['shop', "{k: 'shop', stock: [], sold: [], path: [], sys: 'forge', used: true, held: null, rolls: 0}"], ['event', "{k: 'act', a: 'lab', o: []}"] /* a v 4 activity speaks the 'event' line */]){
      await pg.evaluate(p=>{ expeditionUpdate(s=>{ s.run.pending = JSON.parse(p); s.run.over = null; return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); }, pend.replace(/'/g, '"').replace(/([{,]\s*)(\w+):/g, '$1"$2":'));
      ok(await ask(pg, await T(pg, 'ui.ex-tut-' + k)), w + ' px: the first ' + k + ' speaks its own line'); if(shot) await pg.screenshot({path: path.join(shot, 'tut-' + k + '-' + w + (theme ? '-dark' : '') + '.png')}); await tap(pg, 0); }
    for(const a of ['forge', 'temple']){ // EXRULES1: an activity after the Merge line speaks its own tip
      await pg.evaluate(a=>{ expeditionUpdate(s=>{ s.run.pending = {k: 'act', a, o: []}; s.run.over = null; return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); }, a);
      ok(await ask(pg, await T(pg, 'ui.ex-tut-' + a)), w + ' px: the first ' + a + ' speaks its own tip'); await tap(pg, 0); }
    await pg.evaluate(()=>{ expeditionUpdate(s=>{ s.run.pending = null; return true; }); });

    await pg.evaluate(()=>{ expeditionUpdate(s=>{ s.run.pending = null; s.run.over = 'fell'; return true; }); renderExpeditionSubTab(document.getElementById('playSubBody')); });
    ok(await ask(pg, await T(pg, 'ui.ex-tut-7')), w + ' px: line 7 on the End screen');
    if(shot) await pg.screenshot({path: path.join(shot, 'tut7-' + w + (theme ? '-dark' : '') + '.png')}); await tap(pg, 0);
    ok(Object.keys((await flag(pg)).seen).length >= 5, w + ' px: the lines met are all marked seen');
    await pg.waitForSelector('.cos2-reveal', {timeout: 9000}); for(let i = 0; i < 9 && await pg.$('.cos2-reveal [data-act="ok"]'); i++){ await pg.click('.cos2-reveal [data-act="ok"]'); await pg.waitForTimeout(300); } // 2027-01-02 (OPEN1): what the run won is a window of its own, and lines wait behind it: closed as a player does
    // line 4: the boss's hand-off
    const seed = await pg.evaluate(()=>{ expeditionUpdate(s=>{ s.run.over = null; s.run.counted = false; s.run.pending = {k: 'fight', r: 5, kind: 'boss', hp: 19, map: 8, foe: null, goals: BramblewoodRogue.dayOf(s.run.day).goals}; return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); return (document.querySelector('#playSubBody .ex') || {dataset: {}}).dataset.screen; });
    ok(seed === 'fight' && await ask(pg, await T(pg, 'ui.ex-tut-4')), w + ' px: line 4 on the boss\'s hand-off'); if(shot) await pg.screenshot({path: path.join(shot, 'tut4-' + w + (theme ? '-dark' : '') + '.png')}); await tap(pg, 0);
    // a returning player: reload keeps the flag, nothing speaks again on the Front
    await pg.close(); pg = await open(); await homeExp(pg); await pg.waitForTimeout(600);
    ok(await ask(pg, await T(pg, 'ui.ex-tut-tree')), w + ' px: after a finished run the home speaks the Trail Tree tip (TREETIP)'); await tap(pg, 0);
    ok(await pg.locator('#playSubBody [data-ex="tree"]').count() >= 1, w + ' px: the Level it names opens the Trail Tree');
    await pg.close(); pg = await open(); await homeExp(pg); await pg.waitForTimeout(600);
    ok(!(await ask(pg)) , w + ' px: a returning player hears no line again (Front)');
    await pg.locator('[data-ex="front"]').count(); f = await flag(pg); ok(f && f.seen['1'] === 1, w + ' px: the flag survived the reload');
    // the flag follows the account: it is in the progress blob and merges to the union
    const acct = await pg.evaluate(()=>({inKeys: PROGRESS_KEYS.includes(EXP_TUT_KEY), snap: !!progressSnapshot()[EXP_TUT_KEY], merged: JSON.parse(PROGRESS_MERGE_KEYS[EXP_TUT_KEY](JSON.stringify({seen: {'1': 1}, off: 0}), JSON.stringify({seen: {'2': 1}, off: 1})))}));
    ok(acct.inKeys && acct.snap && acct.merged.seen['1'] === 1 && acct.merged.seen['2'] === 1 && acct.merged.off === 1, w + ' px: the flag rides the progress blob and merges as seen-anywhere / off-anywhere');
    ok(await pg.evaluate(()=> PROGRESS_MERGE_KEYS[EXP_TUT_KEY]('not json', '{"seen":{"3":1}}') && JSON.parse(PROGRESS_MERGE_KEYS[EXP_TUT_KEY]('not json', '{"seen":{"3":1}}')).seen['3'] === 1), w + ' px: a broken copy does not break the merge');
    await pg.close();
    // Skip tips from a step: no more lines, no tips
    const c2 = await b.newContext({viewport: {width: w, height: 860}, reducedMotion: 'reduce'});
    pg = await c2.newPage(); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SPLASH + DONE); await pg.goto(url); await pg.waitForTimeout(1800);
    await homeExp(pg); await pg.waitForTimeout(600); await ask(pg); await tap(pg, 0);
    await pg.locator('[data-ex="new"]').click(); ok(await ask(pg, await T(pg, 'ui.ex-tut-2')), w + ' px: (skip test) line 2 shows'); await pg.locator('#dialogueDock .dlg-reply').nth(1).click(); f = await flag(pg); ok(f && f.off === 1, w + ' px: the Skip tap itself switches the tips off (nothing waits for the line to end)');
    await pg.locator('[data-ex="lead"]').click(); await pg.waitForTimeout(500); ok(!(await ask(pg)), w + ' px: no line 3 after Skip tips');
    for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click(); await pg.locator('[data-ex="setout"]').click(); await pg.waitForTimeout(500);
    ok(!(await ask(pg)), w + ' px: no line 5 after Skip tips');
    // How it works replays the seven even when off, flags untouched
    await pg.evaluate(()=>{ expView = 'front'; renderExpeditionSubTab(document.getElementById('playSubBody')); }); await pg.locator('[data-ex="settings"]').click(); await pg.locator('[data-s="how"]').click();
    ok(await ask(pg, await T(pg, 'ui.ex-tut-1')), w + ' px: How it works replays line 1 (even with tips off)'); if(shot) await pg.screenshot({path: path.join(shot, 'tut-replay-' + w + (theme ? '-dark' : '') + '.png')}); await pg.locator('#dialogueDock .dlg-reply').nth(0).click(); await pg.waitForTimeout(1500);
    ok(await ask(pg, await T(pg, 'ui.ex-tut-2')), w + ' px: the replay goes on to line 2 with one tap'); await pg.locator('#dialogueDock .dlg-reply').nth(1).click(); await pg.waitForTimeout(1500);
    ok((await said(pg)) === await T(pg, 'ui.ex-tut-bye'), w + ' px: Skip tips in the replay jumps to the closing line');
    f = await flag(pg); ok(f.off === 1 && !f.seen['2'], w + ' px: a replay leaves the flags alone');
    if(w === 390){
      // no answer: it does not repeat this session, it comes back after a reload; and no line starts inside a fight
      const c3 = await b.newContext({viewport: {width: w, height: 860}, reducedMotion: 'reduce'}); let p3 = await c3.newPage(); p3.on('pageerror', e=> errs.push(String(e)));
      await p3.addInitScript(SPLASH + DONE + "if(!localStorage.getItem('bramblewood_dialogue_speed_v1')) localStorage.setItem('bramblewood_dialogue_speed_v1','fast');"); await p3.goto(url); await p3.waitForTimeout(1800);
      await homeExp(p3); ok(await ask(p3), w + ' px: (no answer) line 1 shows');
      await p3.waitForFunction(()=> !document.querySelector('#dialogueDock .dlg-reply') && !(document.querySelector('#dialogueDock .dlg-lines') || {children: []}).children.length, null, {timeout: 40000}).catch(()=>{});
      f = await flag(p3); ok(!f || !f.seen['1'], w + ' px: an unanswered line is not marked seen');
      await p3.evaluate(()=>{ expView = 'front'; renderExpeditionSubTab(document.getElementById('playSubBody')); }); ok(!(await ask(p3)), w + ' px: it does not repeat this session');
      await p3.reload(); await p3.waitForTimeout(1800); await homeExp(p3); ok(await ask(p3), w + ' px: it comes back after a reload');
      await p3.locator('#dialogueDock .dlg-reply').nth(0).click(); await p3.waitForTimeout(4200);
      await p3.locator('[data-ex="new"]').click(); await ask(p3); await p3.locator('#dialogueDock .dlg-reply').nth(0).click(); await p3.waitForTimeout(4200);
      await p3.locator('[data-ex="lead"]').click(); await p3.waitForTimeout(500); await ask(p3); await p3.locator('#dialogueDock .dlg-reply').nth(0).click(); await p3.waitForTimeout(4200);
      for(let i = 0; i < 3; i++) await p3.locator('[data-ex="spick"]').nth(i).click(); await p3.locator('[data-ex="setout"]').click(); await p3.waitForTimeout(300); await p3.locator('.ex8-n.go').first().click(); await p3.waitForTimeout(400);
      await p3.locator('#dialogueDock .dlg-reply').nth(0).click().catch(()=>{}); await p3.waitForTimeout(4200);
      await p3.locator('[data-ex="fight"]').click(); await p3.waitForTimeout(2400);
      ok(await p3.evaluate(()=> !!matchState), w + ' px: (fight) the Expedition fight started');
      await p3.evaluate(()=>{ expTutPlay('4'); expTutPlay('camp'); }); await p3.waitForTimeout(1500); ok(!(await ask(p3)) && await p3.evaluate(()=> !expTutOpen), w + ' px: no line starts during a fight');
      await c3.close();
    }
    ok(errs.length === 0, w + ' px: no page errors ' + errs.slice(0, 2).join(' | ')); await c2.close(); await ctx.close();
  }
  await b.close(); srv.close();
  console.log(fail ? 'rogue6: ' + fail + ' of ' + n + ' failed' : 'rogue6: ' + n + ' checks passed'); process.exit(fail ? 1 : 0);
})();
