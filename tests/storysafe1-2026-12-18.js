#!/usr/bin/env node
// 2026-12-18 (package STORYSAFE1, owner 01:08: "make sure we take care of eventualities like a refresh, connection cut-out, or disable UI so they can't go into a match while
// the dialogue UI is still there. I don't want the dialogue UI to be 'stuck'"): the stage and the dock never stick and never sit over a fight.
//   static    StoryUI.dismiss + watchdog, the 'seen' flag written at the end, storyBeforeFight at every fight start, the title card holds the lines (STORYHOLD1)
//   browser   a fight start closes the stage (the DOM is clean at once); a fight by any other route (matchState set) closes it within a second; a tab change closes it; a script
//             that throws or never shows a first line closes itself; Esc and Skip work, offline and with a full storage; 'seen' is not written by a refresh mid-beat and is by a skip / end;
//             the dock's lines leave when a fight starts; the map title card holds the lines until it is gone
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const story = read('bramblewood-ui-story.js'), app = read('arena_app.js');
ok(/S\.dismiss = reason=>/.test(story) && /end\(true, 'fight'\)/.test(story) && /end\(true, 'stuck'\)/.test(story) && /catch\(e\)\{ end\(true, 'error'\)/.test(story), 'StoryUI.dismiss and the watchdog (fight, gone, stuck, error)');
ok(/StoryUI\.dismiss\('tab'\)/.test(app), 'a tab change dismisses the stage');
ok(!/if\(opts\.once\) setDialogueFlag\('seen:'\+id, true\);\n    const staged/.test(app), "'seen' is not written when a beat starts");
ok((app.match(/storyBeforeFight\(\); \/\/ 2026-12-18 \(STORYSAFE1\): (every way into a fight|a resumed fight)/g) || []).length >= 15, 'every starter and the resume path call storyBeforeFight');
ok(/PROGRESS_MERGE_KEYS\['bramblewood_dialogue_flags_v1'\]/.test(app) && /mapTitleDue = fxAtLeast\('med'\) && !reducedMotion\(\)/.test(app) && /'tw:pending'/.test(app) && /seenMs > 5000/.test(story), 'flag merge, title due only when FX.G shows it, training wheels resume, visible-time watchdog');
ok(/ui\.s1l-/.test(app) && /res && !res\.interrupted/.test(app), 'a text that did not load shows nothing; the arrival flags follow the finished beat');
ok(/let mapTitleDue = false;/.test(app) && /mapTitleDue = fxAtLeast/.test(app), 'the title card holds the lines (STORYHOLD1)');
ok(/STAGEFLAKE1/.test(read('tests/story1stage-2026-12-17.js')), 'story1stage: the first open is best-of-3');
ok(/^## 2026-12-18 Package STORYSAFE1/m.test(read('docs/CHANGELOG.md')), 'CHANGELOG entry');
ok(/tests\/storysafe1-2026-12-18\.js/.test(read('tests/run-all.sh')), 'in run-all.sh');

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const URL = 'file://' + path.join(ROOT, 'index.html');
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  const open = async (w, init)=>{ const ctx = await b.newContext({viewport:{width:w, height: w < 500 ? 844 : 860}});
    await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e) + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' '))); await pg.addInitScript(INIT + (init || ''));
    await pg.goto(URL, {waitUntil:'domcontentloaded', timeout:180000}); await pg.waitForTimeout(2500);
    await pg.evaluate("switchTab('home')"); return {ctx, pg}; };
  const LINES = "[{who:'shieldback', name:'Shieldback', text:'First line.'}, {who:'traveller', name:'Traveller', text:'Second line.'}]";
  const OPTS = "{readMs:()=>60000, mul:2, label:'Story'}";
  const up = pg=> pg.evaluate("({el:document.querySelectorAll('.sty-stage').length, staging:StoryUI.staging(), dock:document.querySelectorAll('#dialogueDock .dlg-line').length})");
  const stage = (pg, o)=> pg.waitForFunction("document.querySelectorAll('.sty-stage').length === 0", null, {timeout:3000}).catch(()=>{}).then(()=> pg.evaluate(`window.__r = null; void StoryUI.stage(${o || LINES}, ${OPTS}).then(r=> window.__r = r)`)).then(()=> pg.waitForFunction("(document.querySelector('.sty-stg-name')||{}).textContent", null, {timeout:8000}));
  const res = pg=> pg.evaluate('window.__r');
  const FIGHT = "startMatch('ai',{})";
  try{
    for(const w of [390, 1366]){
      const {ctx, pg} = await open(w);
      // a fight started by a route that goes through the start code: the stage is gone at once, the DOM clean
      await stage(pg); await pg.evaluate(FIGHT); let s = await up(pg), r = await res(pg);
      ok(s.el === 0 && !s.staging, `@${w} a fight start removes the stage at once ` + JSON.stringify(s));
      await pg.waitForFunction('window.__r', null, {timeout:3000}).catch(()=>{}); r = await res(pg); ok(r && r.dismissed === 'fight', `@${w} it resolves as dismissed by the fight ` + JSON.stringify(r));
      ok(!(await pg.evaluate("!!document.querySelector('.sty-staging')")), `@${w} no staging class is left on the body`);
      await pg.evaluate("switchTab('home')"); await pg.waitForTimeout(500);
      await pg.evaluate("try{ if(typeof endMatchNow === 'function') endMatchNow(); }catch(e){} matchState = null;");
      // a fight that begins by any other route (matchState set): the watchdog closes the stage within a second
      await stage(pg); await pg.evaluate("window.__rp = window.__rp || renderPlay; renderPlay = ()=>{}; matchState = {over:false}"); await pg.waitForFunction('!StoryUI.staging()', null, {timeout:3000}).catch(()=>{}); s = await up(pg);
      ok(s.el === 0 && !s.staging, `@${w} a fight by another route closes it ` + JSON.stringify(s)); await pg.evaluate("matchState = null; if(window.__rp) renderPlay = window.__rp;");
      // while a fight runs the stage refuses
      await pg.evaluate("window.__rp = window.__rp || renderPlay; renderPlay = ()=>{}; matchState = {over:false}"); r = await pg.evaluate(`StoryUI.stage(${LINES}, ${OPTS})`); ok(r && r.refused === 'fight', `@${w} no stage under a fight`); await pg.evaluate("matchState = null; if(window.__rp) renderPlay = window.__rp;");
      // the tab changes
      await stage(pg); await pg.evaluate("switchTab('codex')"); s = await up(pg); ok(s.el === 0 && !s.staging, `@${w} a tab change closes it`);
      await pg.evaluate("switchTab('home')");
      // a script that throws closes itself; one that never shows a line (no frames) closes at 5 s
      await pg.evaluate(`window.__r = null; void StoryUI.stage([{who:'x', text:{toString(){ throw new Error('boom'); }}}], ${OPTS}).then(r=> window.__r = r)`); await pg.waitForFunction('window.__r', null, {timeout:4000}).catch(()=>{});
      r = await res(pg); s = await up(pg); ok(r && r.dismissed === 'error' && s.el === 0, `@${w} a failing script closes the stage ` + JSON.stringify([r, s]));
      await pg.evaluate("window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = ()=> 0;");
      await pg.evaluate(`window.__r = null; void StoryUI.stage(${LINES}, ${OPTS}).then(r=> window.__r = r)`); await pg.waitForFunction('window.__r', null, {timeout:9000}).catch(()=>{});
      r = await res(pg); s = await up(pg); ok(r && r.dismissed === 'stuck' && s.el === 0, `@${w} a stage that never shows a line closes at 5 s ` + JSON.stringify([r, s]));
      await pg.evaluate("window.requestAnimationFrame = window.__raf;");
      // Esc and Skip, online and offline and with storage that refuses writes
      await ctx.setOffline(true); await pg.evaluate("Storage.prototype.setItem = function(){ throw new Error('quota'); }");
      await stage(pg); await pg.keyboard.press('Escape'); await pg.waitForFunction('!StoryUI.staging()', null, {timeout:3000}).catch(()=>{}); r = await res(pg);
      ok(r && r.skipped && !(await up(pg)).staging, `@${w} Esc closes it offline with a full storage`);
      await stage(pg); await pg.evaluate("document.querySelector('.sty-stg-skip').click()"); await pg.waitForFunction('window.__r', null, {timeout:5000}).catch(()=>{}); r = await res(pg); ok(r && r.skipped, `@${w} Skip closes it offline`);
      await ctx.close();
    }
    // every way into a fight, driven for real: PvP (stubbed opponent), Expedition, Online Raid (stubbed boss): the stage and the dock's lines are gone, a fight runs
    { const {ctx, pg} = await open(390, "localStorage.setItem('bramblewood_story_scenes_v1','off');");
      const routes = {pvp:"(()=>{ const d = window.__bwMainDeck(); return startLiveRankedMatch({myDeck:d, oppDeck:d, mySeat:1, myCharacter:'castle', oppCharacter:'castle', oppName:'Stub'}); })()",
        expedition:"(()=>{ expeditionStartRun((R, now)=> R.newDailyRun(dungeonDayIndex(), now)); expeditionUpdate(s=>{ s.run.pending = {k:'fight', foe:{ghost:1}, seed:5}; return true; }); return startExpeditionFight(); })()",
        raid:"(()=>{ isSignedIn = ()=> true; myCurrencies.raidPoints = 10; deckSizeOkOrWarn = ()=> true; cloudRaidBosses = [{id:'bx', name:'Bx', stats:{hqHp:60, deck:window.__bwMainDeck()}}]; return startRaidMatch('bx'); })()"};
      await pg.evaluate("window.dialogueReadMs = ()=> 600000; DIALOGUES.ss_d = {lines:[{who:'shieldback', text:'Dock one.'}, {who:'swiftpaw', text:'Dock two.'}]};");
      for(const [k, code] of Object.entries(routes)){
        await pg.evaluate("matchState = null; switchTab('home'); dialoguesPending.clear(); dialogueLastPlayed.ss_d = 0; void playDialogue('ss_d', {force:true})"); await pg.waitForSelector('#dialogueDock .dlg-line', {timeout:8000}).catch(async e=>{ console.log('  x DIAG held by', await pg.evaluate("JSON.stringify({m: !!matchState, toast: ($id=> $id && $id.textContent)(document.getElementById('toastHost')), tip: [...document.querySelectorAll('.coach-tip')].map(e=> e.textContent), win: [...document.querySelectorAll('.modal-overlay:not([hidden])')].filter(o=> o.getClientRects().length).map(o=> o.id + '.' + o.className), tab: currentTab, pend: [...dialoguesPending]})")); throw e; });
        await stage(pg); await pg.evaluate(code); const s = await up(pg), m = await pg.evaluate('!!matchState');
        ok(m && s.el === 0 && !s.staging && s.dock === 0, `${k}: the fight runs, the stage and the dock's lines are gone ` + JSON.stringify([m, s])); }
      // the resume path (the map's rejoin, Home's Continue, the Expedition resume): a saved fight comes back with no stage or dock line over it
      await pg.evaluate("switchTab('home'); matchState = null; startMatch('ai', {}); saveResumeSnapshot(); matchState = null; switchTab('home'); dialoguesPending.clear(); dialogueLastPlayed.ss_d = 0; void playDialogue('ss_d', {force:true})"); await pg.waitForSelector('#dialogueDock .dlg-line', {timeout:8000}).catch(async e=>{ console.log('  x DIAG held by', await pg.evaluate("JSON.stringify({m: !!matchState, toast: ($id=> $id && $id.textContent)(document.getElementById('toastHost')), tip: [...document.querySelectorAll('.coach-tip')].map(e=> e.textContent), win: [...document.querySelectorAll('.modal-overlay:not([hidden])')].filter(o=> o.getClientRects().length).map(o=> o.id + '.' + o.className), tab: currentTab, pend: [...dialoguesPending]})")); throw e; });
      await stage(pg); const rr = await pg.evaluate("resumeAbandonedMatchNow()"), s2 = await up(pg), m2 = await pg.evaluate('!!matchState');
      ok(m2 && s2.el === 0 && !s2.staging && s2.dock === 0, 'resume: the fight is back, the stage and the dock\'s lines are gone ' + JSON.stringify([rr, m2, s2]));
      await ctx.close(); }
    // a hidden tab runs no frames: a stage opened there is not closed as stuck
    { const {ctx, pg} = await open(390);
      await pg.evaluate("Object.defineProperty(document, 'hidden', {get: ()=> true, configurable: true}); window.requestAnimationFrame = ()=> 0;");
      await stage(pg).catch(()=>{}); await pg.waitForTimeout(6500);
      ok((await up(pg)).staging, 'a stage opened while the tab is hidden is still there after 6.5 s'); await pg.evaluate("StoryUI.dismiss('x')"); await ctx.close(); }
    // the story flags merge on a pull: true wins per key, a broken side never wipes the other
    { const {ctx, pg} = await open(390);
      const m = (a, b)=> pg.evaluate(`JSON.parse(PROGRESS_MERGE_KEYS['bramblewood_dialogue_flags_v1'](${JSON.stringify(a)}, ${JSON.stringify(b)}))`);
      const x = await m('{"seen:a":true,"s1l:z":false}', '{"seen:b":true,"s1l:z":true}'); ok(x['seen:a'] && x['seen:b'] && x['s1l:z'] === true, 'both devices\' seen flags survive a pull ' + JSON.stringify(x));
      const y = await m('not json', '{"seen:b":true}'), z = await m('{"seen:a":true}', '[1,2'); ok(y['seen:b'] === true && z['seen:a'] === true, 'a broken side never wipes the other');
      const w = await m('{"raidgate_note":false,"lesson:a":false}', '{"raidgate_note":true,"lesson:a":true,"boss:x":true}'); ok(w.raidgate_note === false && w['lesson:a'] === false && w['boss:x'] === true, 'a flag the game turned off stays off; boss: / seen: still win ' + JSON.stringify(w));
      ok(await pg.evaluate("PROGRESS_KEYS.includes('bramblewood_dialogue_flags_v1')"), 'the flags are synced');
      await ctx.close(); }
    // 'seen': a refresh mid-beat does not mark it; finishing or skipping does; a fight cutting it does not
    { const {ctx, pg} = await open(390, "localStorage.setItem('bramblewood_story_scenes_v1','full');");
      const seen = ()=> pg.evaluate("!!loadDialogueFlags()['seen:ss_t']");
      const LONG = 'word '.repeat(40); // a long line reads for its full 8 s, so the beat is still going when the test acts
      const HOLD = 'window.dialogueReadMs = ()=> 600000; '; // a beat that waits for the test, however loaded the box is
      const DEF = HOLD + "DIALOGUES.ss_t = {lines:[{who:'shieldback', text:" + JSON.stringify(LONG + 'One.') + "}, {who:'swiftpaw', text:" + JSON.stringify(LONG + 'Two.') + "}]};";
      await pg.evaluate(DEF + "window.__p = null; void playDialogue('ss_t', {once:true, stage:true, force:true}).then(r=> window.__p = r)"); await pg.waitForFunction("(document.querySelector('.sty-stg-name')||{}).textContent", null, {timeout:8000});
      ok(!(await seen()), 'mid-beat the beat is not yet seen ' + (await pg.evaluate("JSON.stringify([loadDialogueFlags(), document.querySelectorAll('.sty-stage').length, StoryUI.staging(), window.__p])")));
      await pg.reload({waitUntil:'domcontentloaded'}); await pg.waitForTimeout(2500);
      ok(!(await seen()) && (await up(pg)).el === 0, 'after a refresh mid-beat: not seen, no stage left ' + JSON.stringify([await seen(), await up(pg)]));
      await pg.evaluate(DEF + "window.__p = null; void playDialogue('ss_t', {once:true, stage:true, force:true}).then(r=> window.__p = r)"); await pg.waitForFunction("(document.querySelector('.sty-stg-name')||{}).textContent", null, {timeout:8000});
      await pg.evaluate("document.querySelector('.sty-stg-skip').click()"); await pg.waitForFunction('window.__p', null, {timeout:15000}).catch(()=>{});
      ok(await seen(), 'a skipped beat is seen'); ok((await pg.evaluate("playDialogue('ss_t', {once:true, stage:true, force:true})")) === null, 'and it does not replay');
      await pg.evaluate("setDialogueFlag('seen:ss_t', false); dialoguesPending.clear();");
      await pg.evaluate(DEF + "window.__p = null; void playDialogue('ss_t', {once:true, stage:true, force:true}).then(r=> window.__p = r)"); await pg.waitForFunction("(document.querySelector('.sty-stg-name')||{}).textContent", null, {timeout:8000});
      await pg.evaluate(FIGHT); await pg.waitForFunction('window.__p', null, {timeout:8000}).catch(()=>{}); await pg.waitForFunction("document.querySelectorAll('.sty-stage').length === 0", null, {timeout:3000}).catch(()=>{}); // the skipped one before it may still be in its 240 ms leave
      const p = await pg.evaluate('window.__p');
      ok(p && p.interrupted && !(await seen()) && (await up(pg)).el === 0, 'a fight cutting the beat: not seen (it plays once more), no stage ' + JSON.stringify([p, await seen(), await up(pg)]));
      await ctx.close(); }
    // the dock: its lines leave when a fight starts
    { const {ctx, pg} = await open(390, "localStorage.setItem('bramblewood_story_scenes_v1','off');");
      await pg.evaluate("DIALOGUES.ss_d = {lines:[{who:'shieldback', text:'Dock one. ' + 'word '.repeat(40)}, {who:'swiftpaw', text:'Dock two.'}]}; void playDialogue('ss_d', {force:true})"); await pg.waitForSelector('#dialogueDock .dlg-line', {timeout:8000}).catch(async e=>{ console.log('  x DIAG held by', await pg.evaluate("JSON.stringify({m: !!matchState, toast: ($id=> $id && $id.textContent)(document.getElementById('toastHost')), tip: [...document.querySelectorAll('.coach-tip')].map(e=> e.textContent), win: [...document.querySelectorAll('.modal-overlay:not([hidden])')].filter(o=> o.getClientRects().length).map(o=> o.id + '.' + o.className), tab: currentTab, pend: [...dialoguesPending]})")); throw e; });
      await pg.evaluate(FIGHT); await pg.waitForTimeout(300); const s = await up(pg); ok(s.dock === 0 && s.el === 0, 'the dock\'s lines leave when a fight starts ' + JSON.stringify(s));
      await ctx.close(); }
    // STORYHOLD1: the title card itself holds the lines
    { const {ctx, pg} = await open(390);
      const h = ()=> pg.evaluate('mapTitleHold()');
      await pg.evaluate("mapTitleHoldUntil = Date.now() - 100; mapTitleDue = true;"); ok(await h(), 'the timer has run out but a due card still holds');
      await pg.evaluate("const d = document.createElement('div'); d.className = 'fxg-title-stage'; d.id = '__tc'; document.body.appendChild(d);"); ok(await h(), 'a card on screen holds');
      await pg.evaluate("document.getElementById('__tc').remove()"); ok(!(await h()), 'it is released when the card is gone');
      await pg.evaluate("mapTitleHoldUntil = Date.now() - 3000; mapTitleDue = true;"); ok(!(await h()), 'a card that never comes releases 2.5 s after the timer');
      await ctx.close(); }
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `storysafe1: ${fail} of ${n} FAILED` : `storysafe1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('ERR', e); process.exit(1); });
