#!/usr/bin/env node
// 2026-12-16 (package ROGUE5, Expedition stage 4): the screens on the built page. A guest (tutorial done, signed out) goes Home note -> Front -> Leader -> Start cards -> a fight -> Reward -> the round's activity (EXPASYNC5L: the v 4 run; a v 2 run keeps its map),
// the save is written after each stop, a sign-up merge keeps the run, the tab and note stay hidden before Tutorial Part 1, a paused Expedition fight is not replaced unasked,
// and no screen has overlapping controls at 390 and 1366 px (tools/ui/overlaps.js does not exist, so the check is here).
'use strict';
const homeExp = async p=>{ await p.evaluate(()=> nav3MoreSheet()); await p.waitForTimeout(400); await p.locator('.bw-sheet [data-n3p="exp"]').click(); }; // 2026-12-18 (UIUX1-C): the Expedition note moved into the More sheet
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } return !!c; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const SPLASH = "localStorage.setItem('bramblewood_ex_tut_v1','{\"seen\":{},\"off\":1}'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
const DONE = "localStorage.setItem('bramblewood_arena_tutorial_done','1');";
const KEY = 'bramblewood_expedition_v1';
const OVERLAPS = `(()=>{ const els = [...document.querySelectorAll('#playSubBody button, #playSubBody .ex-pill, #playSubBody .ex-n small, #playSubBody .ex-chip')].filter(e=>{ const r = e.getBoundingClientRect(); if(e.classList.contains('ex8-foot') && document.getElementById('playSubBody').scrollHeight > innerHeight + 1) return false; /* EXLOOK2: the main button stays at the bottom, the page scrolls under it */ return r.width > 0 && r.height > 0; });
  const bad = []; for(let i = 0; i < els.length; i++) for(let j = i + 1; j < els.length; j++){ const a = els[i], b = els[j]; if(a.contains(b) || b.contains(a)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if(w > 2 && h > 2) bad.push((a.className || a.tagName) + ' x ' + (b.className || b.tagName) + ' ' + Math.round(w) + 'x' + Math.round(h)); }
  const wide = document.documentElement.scrollWidth > innerWidth + 1; return {bad, wide}; })()`;
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await pw().chromium.launch({executablePath: EXE});
  const shot = process.env.R5_SHOTS;
  for(const w of [390, 1366]){
    const errs = [];
    // before Tutorial Part 1: no tab, no note, the sub-tab falls back to Conquest
    let pg = await b.newPage({viewport: {width: w, height: 860}, reducedMotion: 'reduce'}); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SPLASH); await pg.goto(url); await pg.waitForTimeout(1200);
    const pre = await pg.evaluate(()=>{ playSubTab = 'expedition'; return {open: expeditionOpen(), tab: nav1PlayTabs().includes('expedition'), note: homePlaces().some(p=> p.k === 'exp')}; });
    ok(!pre.open && !pre.tab && !pre.note, w + ' px: the Expedition is closed before Tutorial Part 1 (tab and note hidden)');
    await pg.close();
    // a guest after Tutorial Part 1
    pg = await b.newPage({viewport: {width: w, height: 860}, reducedMotion: 'reduce'}); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SPLASH + DONE); await pg.goto(url); await pg.waitForTimeout(1300);
    const screen = ()=> pg.evaluate(()=> (document.querySelector('#playSubBody .ex') || {dataset: {}}).dataset.screen || null);
    const save = ()=> pg.evaluate(k=> JSON.parse(localStorage.getItem(k) || 'null'), KEY);
    const look = async name=>{ const o = await pg.evaluate(OVERLAPS); ok(o.bad.length === 0 && !o.wide, w + ' px ' + name + ': no overlapping controls, no sideways scroll ' + JSON.stringify(o.bad.slice(0, 3)) + (o.wide ? ' wide' : ''));
      if(shot) await pg.screenshot({path: path.join(shot, name + '-' + w + '.png')}); };
    await pg.evaluate(()=> nav3MoreSheet()); await pg.waitForTimeout(400); ok(await pg.locator('.bw-sheet [data-n3p="exp"]').count() === 1, w + ' px: the More sheet lists the 📌 Expedition'); await pg.evaluate(()=> bwSheetClose());
    if(shot) await pg.screenshot({path: path.join(shot, 'homenote-' + w + '.png')});
    await homeExp(pg); await pg.waitForTimeout(500);
    ok(await screen() === 'front', w + ' px: the note opens the Front'); ok(await pg.locator('[data-playtab="expedition"]').count() === 1, w + ' px: the third Play tab is there');
    await look('front');
    // 2026-12-24 (EXPASYNC5L): a new run is the v 4 round track: the leader, 3 starting cards, round 1's match, the pick, the round's activity
    await pg.locator('[data-ex="new"]').click(); ok(await screen() === 'leader', w + ' px: Start a run opens the leader pick'); await look('leader');
    await pg.locator('[data-ex="lead"]').click(); ok(await screen() === 'start', w + ' px: the leader taken, the start cards'); await look('start');
    for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click(); await pg.locator('[data-ex="setout"]').click(); await pg.waitForTimeout(200); ok(await screen() === 'way', w + ' px: Set out opens the path map (EXLOOK2)'); await pg.locator('.ex8-n.go').first().click(); await pg.waitForTimeout(300);
    ok(await screen() === 'fight', w + ' px: Set out opens round 1\'s match'); let s = await save();
    ok(s && s.run && s.run.v === 4 && s.run.round === 1 && Object.values(s.run.army).reduce((a, c)=> a + c, 0) === 12, w + ' px: the run is saved the moment it starts (12 cards, round 1)'); await look('handoff');
    const before = await pg.evaluate(()=> JSON.stringify(myCurrencies));
    await require('./lib/boast.js')(pg); await pg.locator('[data-ex="fight"]').click(); await pg.waitForTimeout(2200); // the coin flip first
    ok(await pg.evaluate(()=> !!matchState && matchState.mode === 'rogue'), w + ' px: the hand-off starts the Expedition fight');
    await pg.evaluate(async()=>{ const m = matchState; m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; await resolveRound({manual: true, run: ()=> true}); });
    await pg.waitForSelector('#wlPrimaryBtn', {timeout: 40000}); await pg.waitForTimeout(400);
    s = await save(); ok(s.run.pending && s.run.pending.k === 'steps' && s.run.shells > 0 && s.run.wins === 1, w + ' px: the win is in the save before Continue (a win, Shells, the pick waiting)');
    await pg.locator('#wlPrimaryBtn').click(); await pg.waitForTimeout(800);
    ok(await screen() === 'steps', w + ' px: Continue opens the Expedition on the pick'); await look('reward');
    await pg.locator('.ex-offer').first().click(); await pg.waitForTimeout(300);
    await pg.locator('[data-ex="swap"][data-v=""]').click(); await pg.waitForTimeout(600); // 2026-12-25 (EXLOOP1-UI): Keep all, then the Shop
    s = await save(); ok(['camp', 'shop', 'act'].includes(await screen()) && Object.values(s.run.army).reduce((a, c)=> a + c, 0) === 13, w + ' px: taking a card joins the army (13) and opens the round\'s activity (' + await screen() + ')');
    ok(await pg.evaluate(()=> JSON.stringify(myCurrencies)) === before, w + ' px: no main-game currency moved'); await look('activity');
    // sign-up: the key rides the progress blob and a merge with an account blob without a run keeps it
    const su = await pg.evaluate(k=>{ const snap = progressSnapshot(), mine = snap[k], acct = JSON.stringify({meta: BramblewoodRogue.newMeta(), run: null}), merged = JSON.parse(PROGRESS_MERGE_KEYS[k](mine, acct));
      return {inKeys: PROGRESS_KEYS.includes(k), has: !!mine, kept: !!merged.run && merged.run.id === JSON.parse(mine).run.id && merged.run.wins === 1}; }, KEY);
    ok(su.inKeys && su.has && su.kept, w + ' px: a guest who signs up keeps the run (key in PROGRESS_KEYS, merge keeps it)');
    await pg.evaluate(k=>{ const o = JSON.parse(localStorage.getItem(k)); o.run.shells = 31; localStorage.setItem(k, JSON.stringify(o)); expeditionSaveChanged(k); }, KEY); await pg.waitForTimeout(200);
    ok(/31/.test(await pg.locator('.ex-hud').innerText()), w + ' px: a pulled save redraws the open screen');
    const v4 = await save();
    // a v 2 run saved before (its map) finishes on its own screens: Continue from the home opens its map
    await pg.evaluate(k=>{ const R = BramblewoodRogue, o = JSON.parse(localStorage.getItem(k)); o.run = R.newRun('v2keep', 'skyward', Date.now()); localStorage.setItem(k, JSON.stringify(o)); expView = 'front'; expeditionSaveChanged(k); }, KEY); await pg.waitForTimeout(250);
    await pg.locator('[data-ex="continue"]').click(); await pg.waitForTimeout(250);
    ok(await screen() === 'map' && await pg.locator('.ex-n.next').count() === 3, w + ' px: a v 2 run in progress continues on its map'); await look('map');
    // 2026-12-23 (OWNER1223-ROGUE2 review): the hand-off with the Old Map (an artefact now, fx scout) shows the foe's deck and throws nothing (a save holding it got stuck)
    const errs0 = errs.length;
    await pg.evaluate(k=>{ const o = JSON.parse(localStorage.getItem(k)), R = BramblewoodRogue, ctx = expeditionCtx(), run = o.run; run.relics = ['oldMap'];
      run.pending = null; run.row = 0; run.lane = -1; const st = R.reachable(run).find(x=> x.kind === 'fight'); R.enter(ctx, run, st.lane, 1);
      localStorage.setItem(k, JSON.stringify(o)); expeditionSaveChanged(k); }, KEY); await pg.waitForTimeout(250);
    ok(await screen() === 'fight' && await pg.locator('#playSubBody .ex-thumbs .ex-th').count() > 0 && errs.length === errs0, w + ' px: the hand-off with the Old Map shows the foe\'s deck (' + errs.slice(errs0).join(' | ') + ')');
    // camp, Peddler, event, end screens drawn from the run (a look at each)
    for(const [name, mk] of [['camp', "{k:'camp'}"], ['shop', 'SHOP'], ['event', "{k:'event', id:'toll'}"], ['steps-relic', 'RELIC'], ['steps-shape', 'SHAPE']]){
      await pg.evaluate(([k, mk])=>{ const o = JSON.parse(localStorage.getItem(k)), R = BramblewoodRogue, ctx = expeditionCtx(), run = o.run; run.shells = 200;
        run.pending = mk === 'SHOP' ? (()=>{ const r = JSON.parse(JSON.stringify(run)); r.pending = null; r.row = 2; r.lane = 1; R.enter(ctx, r, 1, 1); const p = {k: 'shop', stock: [{t: 'card', id: R.cardPool(ctx, 1)[0], price: 40}, {t: 'boon', o: {b: 'hearty', card: Object.keys(run.army)[0]}, price: 70}, {t: 'relic', id: 'oldMap', price: 120}, {t: 'trim', price: 50}], sold: []}; return p; })()
          : mk === 'RELIC' ? {k: 'steps', steps: [{t: 'relic', o: ['r1', 'oldMap', 'purse']}]} : mk === 'SHAPE' ? {k: 'steps', steps: [{t: 'shape', o: ['lean', 'trim', 'twin']}]} : eval('(' + mk + ')');
        localStorage.setItem(k, JSON.stringify(o)); expeditionSaveChanged(k); }, [KEY, mk]); await pg.waitForTimeout(250);
      ok(await screen() === (name === 'steps-relic' || name === 'steps-shape' ? 'steps' : name), w + ' px: the ' + name + ' screen draws'); await look(name); }
    // the shape picker: Trim asks for a card, Confirm only when chosen
    await pg.locator('[data-ex="shape"][data-k="trim"]').click(); ok(await pg.locator('[data-ex="selok"]').isDisabled(), w + ' px: Trim waits for a card'); await look('select');
    await pg.locator('[data-ex="selcard"]').first().click(); ok(!(await pg.locator('[data-ex="selok"]').isDisabled()), w + ' px: a chosen card enables Confirm');
    // the end screen (the v 4 run, fallen)
    await pg.evaluate(([k, v4])=>{ const o = v4; o.run.pending = null; o.run.over = 'fell'; o.run.hearts = 0; localStorage.setItem(k, JSON.stringify(o)); expSelect = null; expView = 'play'; expeditionSaveChanged(k); }, [KEY, v4]); await pg.waitForTimeout(250);
    ok(await screen() === 'end', w + ' px: a fallen run shows the end screen'); await look('end');
    s = await pg.evaluate(k=> JSON.parse(localStorage.getItem(k)), KEY);
    // a paused Expedition fight is not replaced unasked
    await pg.evaluate(()=>{ expGuardSkip = false; });
    const g = await pg.evaluate(async()=>{ localStorage.setItem(RESUME_KEY, JSON.stringify({savedAt: Date.now(), mode: 'rogue', players: {}, matchUid: 'mPaused', round: 2})); matchState = null;
      const asked = startConquestMatch('m1', '0-2'); await new Promise(r=> setTimeout(r, 200)); const dlg = !!document.querySelector('.bw-text-dialog'); document.querySelector('.bw-text-dialog [data-x]').click(); await new Promise(r=> setTimeout(r, 100));
      return {asked, dlg, kept: !!localStorage.getItem(RESUME_KEY), idle: matchState === null}; });
    ok(g.asked === false && g.dlg && g.kept && g.idle, w + ' px: another fight asks before it replaces a paused Expedition fight (Cancel keeps it)');
    if(w === 390){
      // a saved offer whose card is gone still draws (no blank screen)
      await pg.evaluate(k=>{ const o = JSON.parse(localStorage.getItem(k)); o.run.over = null; o.run.counted = false; o.run.pending = {k: 'steps', steps: [{t: 'card', o: ['gone-card-x']}, {t: 'boon', o: [{b: 'hearty', card: 'gone-card-y'}]}]}; localStorage.setItem(k, JSON.stringify(o)); expView = 'play'; expeditionSaveChanged(k); }, KEY); await pg.waitForTimeout(250);
      ok(await screen() === 'steps', w + ' px: an offer whose card was removed still draws');
      // another fight ending leaves a paused Expedition fight alone
      const keep = await pg.evaluate(async()=>{ const mine = {savedAt: Date.now(), mode: 'rogue', players: {}, matchUid: 'mPausedX', round: 2}; localStorage.setItem(RESUME_KEY, JSON.stringify(mine)); matchState = null;
        expGuardSkip = true; startSandboxMatch(); expGuardSkip = false; const started = !!matchState && matchState.mode === 'sandbox'; if(!started) return {started};
        endMatch(); return {started, kept: !!localStorage.getItem(RESUME_KEY)}; });
      ok(keep.started && keep.kept, w + ' px: finishing another fight keeps the paused Expedition fight (' + JSON.stringify(keep) + ')');
      const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), body = n=> app.slice(app.indexOf('function ' + n + '('), app.indexOf('function ' + n + '(') + 900), pg2 = ['startProFight', 'startTutorialMatch', 'startMatch', 'startConquestMatch'].every(n=> /expeditionGuardStart/.test(body(n))) && /seTest'\)\.onclick = \(\)=>\{\n\s+if\(expeditionGuardStart/.test(app);
      ok(pg2, w + ' px: #pro and tutorial starts ask before replacing a paused Expedition fight');
    }
    ok(errs.length === 0, w + ' px: no page errors ' + errs.slice(0, 2).join(' | '));
    await pg.close();
  }
  await b.close(); srv.close();
  console.log(fail ? 'rogue5: ' + fail + ' of ' + n + ' failed' : 'rogue5: ' + n + ' checks passed'); process.exit(fail ? 1 : 0);
})();
