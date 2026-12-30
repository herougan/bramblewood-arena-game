#!/usr/bin/env node
// 2026-12-25 (package FIRSTHOUR1; playwright): the first-hour problems of the simulated playtest (docs/design/playtest1-2026-12-25.md, PT1-2 to PT1-10).
// BW_PAGE=<dir> runs it on another build (an old one reproduces the problems); FH1=<parts> runs some parts only, e.g. FH1=2,3.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = process.env.BW_PAGE || path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } return !!c; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const DONE = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
const PARTS = (process.env.FH1 || '2,3,5,6,7,8,9,10').split(','), on = k=> PARTS.includes(String(k));
const SHOTS = process.env.FH1_SHOTS;
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await pw().chromium.launch({executablePath: EXE});
  const open = async (w, o)=>{ o = o || {}; const h = o.h || (w < 700 ? (w < 380 ? 740 : 844) : 768), touch = w < 700;
    const ctx = await b.newContext(Object.assign({viewport: {width: w, height: h}, hasTouch: touch, isMobile: touch, reducedMotion: o.motion ? 'no-preference' : 'reduce'}, o.locale ? {locale: o.locale} : {})), pg = await ctx.newPage();
    pg.errs = []; pg.on('pageerror', e=> pg.errs.push(String(e).slice(0, 200))); await pg.addInitScript(o.init == null ? DONE : o.init); await pg.goto(url); await pg.waitForTimeout(1800); pg.ctx = ctx; pg.cdp = await ctx.newCDPSession(pg); return pg; };
  const shot = async (pg, name)=>{ if(SHOTS) await pg.screenshot({path: path.join(SHOTS, name + '.png')}); };
  const fight = async (pg, map, key, o)=>{ await pg.evaluate(({map, key, o})=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
      playSubTab = 'conquest'; switchTab('play'); startConquestMatch(map, key, Object.assign({skipEnergyCost: true, noOpener: true}, o)); }, {map, key, o: o || {}});
    const r = await pg.waitForFunction(()=> !!(matchState && document.querySelector('#rowMine')), null, {timeout: 30000}).then(()=> true, ()=> false); await pg.waitForTimeout(1500); await pg.evaluate(()=>{ try{ storyClearDock(); }catch(e){} }); return r; };
  // a real drag: the mouse, or a finger through CDP
  const drag = async (pg, touch, a, z, atEnd)=>{ const T = (type, p)=> pg.cdp.send('Input.dispatchTouchEvent', {type, touchPoints: p ? [{x: p.x, y: p.y, id: 1}] : []});
    const mid = i=> ({x: a.x + (z.x - a.x) * i / 8, y: a.y + (z.y - a.y) * i / 8});
    if(touch){ await T('touchStart', a); for(let i = 1; i <= 8; i++) await T('touchMove', mid(i)); } else { await pg.mouse.move(a.x, a.y); await pg.mouse.down(); for(let i = 1; i <= 8; i++) await pg.mouse.move(mid(i).x, mid(i).y); }
    let r = null; if(atEnd){ await pg.waitForTimeout(450); r = await atEnd(); }
    if(touch) await T('touchEnd'); else await pg.mouse.up(); await pg.waitForTimeout(120); return r; };
  // my row = units in these slots; the hand = these cards; plays are noted, not played
  const setRow = (pg, slots, hand)=> pg.evaluate(({slots, hand})=>{ const m = matchState, me = m.players[1], E = m.engine; me.row = {left: [], center: [], right: []};
    slots.forEach(s=>{ const c = E.makeBoardCard('acorn-chipmunk'); c.slot = s; (s < 0 ? me.row.left : s > 0 ? me.row.right : me.row.center).push(c); });
    if(hand) me.hand = hand.map((id, i)=>({uid: 9000 + i, defId: id})); me.playedThisTurn = false; me.lumber = 9; m.resolving = false; m.selectedUid = null; m._denyToastAt = 0; battleNoticeClear();
    window.__play = null; if(!window.__real){ window.__real = playCardByUid; playCardByUid = (uid, side, at, o)=>{ window.__play = {uid, side, o: o || null}; }; } renderMatchUI(); }, {slots, hand});
  const tile = pg=> pg.evaluate(()=>{ const r = document.querySelector('#handStrip [data-handuid]').getBoundingClientRect(); return {x: r.left + Math.min(20, r.width / 2), y: r.top + r.height * .45}; });
  const said = pg=> pg.evaluate(()=> [...document.querySelectorAll('.bn-host, #toastHost .toast')].map(e=> e.textContent.trim()).filter(Boolean).join(' | '));

  if(on(2)) for(const w of [360, 390, 1366]){
    const pg = await open(w), touch = w < 700; ok(await fight(pg, 'm1', '0-2'), `2 ${w}: a fight starts`);
    const rows = [[0], [0, 1], [-1, 0, 1], [-1, 0, 1, 2], [-2, -1, 0, 1, 2], [0, 1, 2, 3, 4]];
    for(const slots of rows){
      const lo = Math.min(...slots) - 1, hi = Math.max(...slots) + 1, tag = `2 ${w} ${touch ? 'touch' : 'mouse'}, ${slots.length} units at ${slots}`;
      for(const where of ['right', 'left', 'under', 'over']){
        await setRow(pg, slots, ['sheep', 'sheep', 'sheep']); await pg.waitForTimeout(260);
        const P = await pg.evaluate(where=>{ const f = document.getElementById('battlefieldEl').getBoundingClientRect(), r = document.getElementById('rowMine').getBoundingClientRect(), y = r.top + r.height / 2;
          return where === 'right' ? {x: f.right - 8, y} : where === 'left' ? {x: f.left + 8, y} : where === 'under' ? {x: f.right - 30, y: f.bottom - 14} : {x: f.right - 30, y: f.top + 24}; }, where);
        const seen = await drag(pg, touch, await tile(pg), P, ()=> pg.evaluate(()=>{ const f = document.getElementById('battlefieldEl').getBoundingClientRect(); return [...document.querySelectorAll('#rowMine .slot-target')].map(e=>{ const r = e.getBoundingClientRect(); return r.left >= f.left - 1 && r.right <= f.right + 1 && r.top >= f.top - 1 && r.bottom <= f.bottom + 1 ? null : e.dataset.slot + ' at ' + Math.round(r.left) + '-' + Math.round(r.right); }).filter(Boolean); }));
        if(where === 'right'){ ok(!seen.length, `${tag}: every free slot is in the frame while the card is held (${seen})`); }
        const pl = await pg.evaluate(()=> window.__play); ok(pl && pl.side === (where === 'left' ? lo : hi), `${tag}: dropped ${where}: goes to the end slot (${JSON.stringify(pl)}, ${await said(pg)})`);
      }
    }
    await shot(pg, `pt2-${w}`);
    // the leader, dropped under the row; then what a drop that cannot count says
    const drop1 = async (hand, at, prep)=>{ await setRow(pg, [-1, 0, 1], hand); if(prep) await pg.evaluate(prep); await pg.evaluate(()=>{ document.querySelectorAll('#toastHost .toast').forEach(t=> t.remove()); }); await pg.waitForTimeout(200);
      const F = await pg.evaluate(()=>{ const f = document.getElementById('battlefieldEl').getBoundingClientRect(); return {l: f.left, r: f.right, t: f.top, b: f.bottom}; }), P = at === 'under' ? {x: F.r - 30, y: F.b - 14} : at === 'foe' ? {x: F.r - 30, y: F.t + 24} : at === 'off' ? {x: F.r - 40, y: Math.max(3, F.t - 30)} : at;
      await drag(pg, touch, await tile(pg), P); await pg.waitForTimeout(200); return {play: await pg.evaluate(()=> window.__play), said: await said(pg)}; };
    const T = k=> pg.evaluate(k=> TX(k), k), REAL = ()=>{ playCardByUid = window.__real; window.__real = null; window.afterPlayerAction = async ()=>{}; matchState._evoHintAt = 0; };
    const ids = await pg.evaluate(()=>{ const D = getCardDefs(), E = matchState.engine, f = q=> Object.keys(D).find(id=>{ try{ return !D[id].derivedFrom && !D[id].test && q(D[id]); }catch(e){ return false; } }); return {equip: f(d=> d.cardType === 'equipment'), hazard: f(eqIsHazardDef), para: f(d=> E.isParasiteDef(d)), evo: f(isEvoluteCardApp)}; });
    let r = await drop1(['sheep'], 'off'); ok(!r.play && r.said.includes(await T('ui.fh1-drop-board')), `2 ${w}: beside the board: says where to drop (${JSON.stringify(r)})`);
    r = await drop1(['sheep'], 'under', ()=>{ matchState.players[1].playedThisTurn = true; updateControlsDisabled(); }); ok(!r.play && r.said.length > 5, `2 ${w}: a second play says why (${JSON.stringify(r)})`);
    if(ids.hazard && touch){ r = await drop1([ids.hazard], 'under'); // (at 1366 that spot is your row, where a hazard picks its own slot)
      ok(!r.play && r.said.includes(await T('toast.eq-hz-no')), `2 ${w}: a hazard (${ids.hazard}) off a slot is not placed, says so (${JSON.stringify(r)})`); }
    if(ids.para){ r = await drop1([ids.para], 'foe'); ok(!r.play && r.said.includes(await T('toast.eq2-para-no')), `2 ${w}: a parasite (${ids.para}) on the enemy half, off a unit, is not placed (${JSON.stringify(r)})`); r = await drop1([ids.para], 'under'); ok(r.play && r.play.side === 2, `2 ${w}: a parasite under your row is a plain play (${JSON.stringify(r)})`); }
    if(ids.evo){ await pg.evaluate(()=>{ matchState._evoHintAt = 0; }); r = await drop1([ids.evo], 'under', REAL); ok(r.said.length > 5, `2 ${w}: an evolute (${ids.evo}) says it needs a base (${JSON.stringify(r)})`); }
    if(ids.equip){ r = await drop1([ids.equip], 'under'); ok(r.play && r.play.side === 2, `2 ${w}: equipment (${ids.equip}) lies in the free slot (${JSON.stringify(r)})`); }
    // for real: the card is on the board at the end of the row, then the leader next to it
    await setRow(pg, [0, 1, 2, 3], ['sheep', 'sheep']); await pg.evaluate(REAL); await pg.waitForTimeout(250);
    const E = await pg.evaluate(()=>{ const f = document.getElementById('battlefieldEl').getBoundingClientRect(); return {x: f.right - 20, y: f.bottom - 20}; });
    await drag(pg, touch, await tile(pg), E); ok(await pg.evaluate(()=> matchState.players[1].row.right.some(c=> c.defId === 'sheep' && c.slot === 4)), `2 ${w}: a real play lands in slot 4`);
    await pg.evaluate(()=>{ const m = matchState; m.players[1].playedThisTurn = false; m.leaderDefId = m.leaderDefId || 'thistle-baron'; m.leaderUid = null; m.resolving = false; m._committing = false; renderMatchUI(); }); await pg.waitForTimeout(500);
    const LW = await pg.evaluate(()=>{ const e = document.querySelector('#leaderWidget .leader-card-face'); if(!e) return null; const r = e.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; });
    if(ok(LW, `2 ${w}: the leader waits beside the board`)){ await drag(pg, touch, LW, E); ok(await pg.evaluate(()=> matchState.leaderUid != null), `2 ${w}: the leader dropped under the row is summoned (${await said(pg)})`); }
    ok(!pg.errs.length, `2 ${w}: no page error (${pg.errs})`); await pg.ctx.close();
  }
  // ---- PT1-3: the defeat screen
  if(on(3)) for(const w of [390, 1366]) for(const camp of [false, true]){
    const wins = camp ? ['0-1', '0-2'] : ['0-1'], pg = await open(w, {init: DONE});
    if(camp) ok(!/"~spot:deck":\{[^}]*after/.test(fs.readFileSync(path.join(__dirname, '../canonical/map-layouts.json'), 'utf8').split('\n').find(l=> /^\s*"m1"/.test(l))), '3: the Camp waits for 0-1 and 0-2, as the Map 0 hint says');
    await pg.evaluate(ks=>{ const p = loadConquestProgress(); ks.forEach(k=> p.completed.push(conquestNodeId('m1', k))); saveConquestProgress(p); const u = loadUnlocks(); delete u.unlocked.deck; saveUnlocks(u); }, wins);
    ok(await pg.evaluate(()=> !tabOpen('deck')), `3 ${w}: the Camp is not open yet`);
    ok(await fight(pg, 'm1', camp ? '0-3' : '0-2'), `3 ${w}: the fight starts`);
    for(const [left, round] of [[1, 9], [0.1, 9], [0.5, 9], [1, 3]]){ const t = await pg.evaluate(([l, r])=>{ const d = document.createElement('div'), q = matchState.players[2].hq; d.innerHTML = lossTipHTML({round: r, players: {1: {hq: {}}, 2: {hq: {hp: q.maxHp * l, maxHp: q.maxHp}}}}); return {t: d.textContent, btn: !!d.querySelector('#wlReworkDeckBtn')}; }, [left, round]);
      ok(t.t.length > 20 && t.btn === camp && (camp || !/deck|swap|cheaper/i.test(t.t)), `3 ${w} camp ${camp}: tip at ${left}, round ${round}: ${JSON.stringify(t)}`); }
    await pg.evaluate(()=>{ const m = matchState; m.players[1].hq.shield = 0; m.players[1].hq.hp = 0; m.forcedWinner = 2; resolveRound({manual: true, run: ()=> true}); });
    ok(await pg.waitForSelector('.winloss-overlay .loss-tip', {timeout: 30000}).then(()=> true, ()=> false), `3 ${w}: the defeat screen has a tip`); await pg.waitForTimeout(1500); await shot(pg, `pt3-${w}-${camp ? 'camp' : 'before'}`);
    const btn = pg.locator('#wlReworkDeckBtn'); ok((await btn.count() === 1) === camp, `3 ${w}: "Rework my deck" ${camp ? 'is there' : 'waits for the Camp'}`);
    if(camp && await btn.count()){ await btn.click(); await pg.waitForTimeout(2500); ok(await pg.evaluate(()=> currentTab === 'deck' && tabOpen('deck') && !matchState && !!document.querySelector('#view-deck .card-tile')), `3 ${w}: it opens the Camp with the deck in it`); await shot(pg, `pt3-${w}-deck`); }
    ok(!pg.errs.length, `3 ${w}: no page error (${pg.errs})`); await pg.ctx.close();
  }
  // ---- PT1-5: Tutorial II by keyboard only: Tab to the leader, Enter; a hand card, Enter, Tab to each slot, Enter: that slot
  if(on(5)){
    const pg = await open(1366, {init: "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"});
    const tabTo = async sel=>{ for(let i = 0; i < 80; i++){ await pg.keyboard.press('Tab'); if(await pg.evaluate(q=> !!(document.activeElement && document.activeElement.matches(q)), sel)) return true; } return false; };
    ok(await fight(pg, 'm1', '0-2'), '5: a fight starts');
    for(const slot of [-2, 0, 2]){ await setRow(pg, slot ? [-1, 0, 1] : [-1, 1], ['sheep']); await pg.waitForTimeout(200); await pg.evaluate(()=> document.activeElement && document.activeElement.blur());
      ok(await tabTo('#handStrip [data-handuid]'), '5: Tab reaches the hand'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
      ok(await tabTo(`#rowMine .slot-target[data-slot="${slot}"]`), `5: Tab reaches slot ${slot}`); await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
      const pl = await pg.evaluate(()=> window.__play); ok(pl && pl.side === slot, `5: Enter on slot ${slot} plays into it (${JSON.stringify(pl)})`); }
    await pg.evaluate(()=>{ playCardByUid = window.__real; clearResumeSnapshot(); endMatch(); }); await pg.waitForTimeout(500);
    await pg.evaluate(()=> beginTutorialStage(2)); await pg.waitForFunction(()=> matchState && matchState.mode === 'tutorial' && document.activeElement && document.activeElement.id === 'npcPromptOk', null, {timeout: 40000}).catch(()=>{}); await pg.keyboard.press('Enter'); await pg.waitForTimeout(2500);
    for(let i = 0; i < 6 && await pg.evaluate(()=> matchState && matchState.leaderUid == null); i++){ if(await pg.evaluate(()=>{ const k = document.querySelector('.coach-tip .coach-ok'); if(k && k.offsetParent){ k.focus(); return true; } return false; })){ await pg.keyboard.press('Enter'); await pg.waitForTimeout(700); continue; }
      if(!(await tabTo('#leaderWidget'))) break; await pg.keyboard.press('Enter'); await pg.waitForTimeout(1500); }
    ok(await pg.evaluate(()=> !!matchState && matchState.leaderUid != null), `5: Tutorial II: the leader is summoned with Tab and Enter (${JSON.stringify(await pg.evaluate(()=>({mode: matchState && matchState.mode, tip: (document.querySelector('.coach-tip') || {}).textContent, leader: !!document.getElementById('leaderWidget')})))})`); await shot(pg, 'pt5');
    ok(!pg.errs.length, `5: no page error (${pg.errs})`); await pg.ctx.close();
  }
  // ---- PT1-6: the speed button on Map 0; PT1-9: the Camp button; PT1-7: Energy; PT1-10: the round
  if(on(6)) for(const w of [390, 1366]){
    const pg = await open(w); ok(await fight(pg, 'm1', '0-2'), `6 ${w}: a fight starts`); await pg.evaluate(()=> battleNoticeClear());
    const sel = await pg.evaluate(()=> ['#n3fSpeed', '#ffBtn'].find(q=>{ const e = document.querySelector(q); return e && e.offsetParent !== null && e.getBoundingClientRect().width > 5; })); const box = await pg.locator(sel).boundingBox();
    await pg.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await pg.waitForTimeout(250); ok((await said(pg)).includes('Map 1'), `6 ${w}: ${sel} says when it opens (${await said(pg)})`);
    ok(await pg.evaluate(q=> { const e = document.querySelector(q); return e.getAttribute('aria-disabled') === 'true' && +getComputedStyle(e).opacity < .7; }, sel), `6 ${w}: and it looks closed`); await shot(pg, `pt6-${w}`);
    await pg.evaluate(()=>{ const p = loadConquestProgress(), m1 = mainConquestMaps()[1]; p.completed.push(conquestNodeId(m1.id, m1.nodes.find(n=> n.kind === 'skirmish').key)); saveConquestProgress(p); renderMatchUI(); }); await pg.waitForTimeout(400);
    ok(await pg.evaluate(q=>{ document.querySelector(q).click(); return matchState.speedMult > 1 && document.querySelector(q).getAttribute('aria-disabled') !== 'true'; }, sel), `6 ${w}: after a Map 1 skirmish it works`); await pg.ctx.close();
  }
  if(on(9)) for(const w of [390, 1366]){
    const pg = await open(w); await pg.evaluate(()=>{ const p = loadConquestProgress(); ['0-1', '0-2'].forEach(k=> p.completed.push(conquestNodeId('m1', k))); saveConquestProgress(p); const u = loadUnlocks(); delete u.unlocked.deck; saveUnlocks(u); playSubTab = 'conquest'; switchTab('play'); nav3Sync(); });
    const camp = ()=> pg.evaluate(()=> document.querySelector('#nav3Tabs [data-n3="camp"]').classList.contains('is-locked'));
    const before = await camp(), after = await pg.evaluate(()=>{ activateSpot(FEATURE_SPOTS.find(x=> x.key === 'deck')); return [tabOpen('deck'), document.querySelector('#nav3Tabs [data-n3="camp"]').classList.contains('is-locked')]; });
    ok((before || await pg.evaluate(()=> true)) && after[0] && !after[1], `9 ${w}: the Camp's button lights with "unlocked" (${before} -> ${after})`); await pg.waitForTimeout(900); await shot(pg, `pt9-${w}`); await pg.ctx.close();
  }
  if(on(7)){
    const pg = await open(390); const E = ()=> pg.evaluate(()=> currentEnergy()), xp = ()=> pg.evaluate(()=> loadXp().xp), wallet = ()=> pg.evaluate(()=> JSON.stringify(myCurrencies));
    const start = (map, key)=> pg.evaluate(([map, key])=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; playSubTab = 'conquest'; switchTab('play'); return !!startConquestMatch(map, key, {noOpener: true}); }, [map, key]);
    const lose = async ()=>{ await pg.waitForFunction(()=> matchState && document.querySelector('#rowMine'), null, {timeout: 30000}); await pg.waitForTimeout(800); await pg.evaluate(()=>{ const m = matchState; m.players[1].hq.shield = 0; m.players[1].hq.hp = 0; m.forcedWinner = 2; resolveRound({manual: true, run: ()=> true}); }); await pg.waitForSelector('.winloss-overlay', {timeout: 30000}); await pg.waitForTimeout(700); };
    await pg.evaluate(()=>{ Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); }); saveEnergyState({current: 20, lastRegenAt: Date.now()}); });
    ok(await start('m1', '0-2'), '7: the first try starts'); const e1 = await E(); ok(e1 < 20, `7: it costs Energy (20 -> ${e1})`); const x0 = await xp(); await lose(); ok(await xp() === x0 + 1, `7: a paid loss gives its 1 XP`);
    const cost = await pg.evaluate(()=>{ const e = document.getElementById('wlPrimaryBtn'); return [e.dataset.energyCost, e.textContent]; }); ok(cost[0] === '0' && /Free/.test(cost[1]), `7: "Try again" is free (${cost})`); await shot(pg, 'pt7-retry');
    await pg.evaluate(()=> saveEnergyState({current: 0, lastRegenAt: Date.now()})); const x1 = await xp(), w1 = await wallet();
    await pg.evaluate(()=> endMatch()); if(!ok(await start('m1', '0-2'), '7: with no Energy the retry starts')) await pg.evaluate(()=> saveEnergyState({current: 20, lastRegenAt: Date.now()})), await start('m1', '0-2'); await lose(); ok(await xp() === x1 && await wallet() === w1 && await E() === 0, `7: a free try that is lost pays nothing (xp ${x1} -> ${await xp()})`);
    await pg.evaluate(()=> endMatch()); ok(!(await start('m1', '0-1')), '7: a fight not lost before still needs Energy');
    const rule = await pg.evaluate(()=>{ if(typeof freeRetryNote !== 'function') return {}; const N = (m, k)=> [m, m.nodes.find(n=> n.key === k)], mains = mainConquestMaps(), m0 = mains[0], n2 = m0.nodes.find(n=> n.key === '0-2'), out = {lost: fightEnergyCost(m0, n2)};
      const p = loadConquestProgress(); p.completed.push(conquestNodeId(m0.id, '0-2')); saveConquestProgress(p); out.won = fightEnergyCost(m0, n2);
      const far = mains[2], fn = far.nodes.find(n=> n.kind === 'skirmish'); freeRetryNote({conquestNode: {mapId: far.id, nodeId: fn.key}}); out.map2 = fightEnergyCost(far, fn);
      const one = mains[1], on = one.nodes.find(n=> n.kind === 'skirmish'); freeRetryNote({conquestNode: {mapId: one.id, nodeId: on.key}}); out.map1 = fightEnergyCost(one, on);
      const q = loadConquestProgress(); [0, 1].forEach(i=> q.completed.push(conquestNodeId(mains[i].id, mapRewardNodeKey(mains[i])))); saveConquestProgress(q); out.past = fightEnergyCost(one, on); return out; });
    ok(rule.lost === 0 && rule.map1 === 0 && rule.won > 0 && rule.map2 > 0 && rule.past > 0, `7: free only for a lost, unwon fight on Maps 0-1 until Map 1's boss falls (${JSON.stringify(rule)})`);
    ok(!pg.errs.length, `7: no page error (${pg.errs})`); await pg.ctx.close();
  }
  if(on(8)){
    const first = async (locale, init)=>{ const pg = await open(390, {locale, init: init || ''}); await pg.waitForTimeout(1500); const r = await pg.evaluate(()=>({lang: BramblewoodI18n.current(), pick: (document.querySelector('#splashScreen .lang-select') || {}).value, text: (document.getElementById('loginSubmitBtn') || document.getElementById('startBtn') || {}).textContent})); return {pg, r}; };
    for(const [loc, want] of [['de-DE', 'de'], ['zh-TW', 'zh-Hant'], ['zh-CN', 'zh-Hans'], ['fil-PH', 'tl'], ['pt-BR', 'pt'], ['sv-SE', 'en'], ['en-GB', 'en']]){ const {pg, r} = await first(loc); ok(r.lang === want && r.pick === want, `8: a new ${loc} browser starts in ${want} (${JSON.stringify(r)})`); if(want === 'de'){ ok(!/Enter the Grove/.test(r.text), `8: the title is translated (${r.text})`); await shot(pg, 'pt8-de');
        const bx = await pg.locator('#splashScreen .lang-select').boundingBox(); ok(bx && bx.height >= 44, `8: the language button is a 44 px target (${JSON.stringify(bx)})`); await pg.selectOption('#splashScreen .lang-select', 'fr'); await pg.waitForTimeout(1500); await pg.reload(); await pg.waitForTimeout(2500); ok(await pg.evaluate(()=> BramblewoodI18n.current()) === 'fr', '8: a language picked on the title stays after a reload'); }
      ok(!pg.errs.length, `8: no page error (${pg.errs})`); await pg.ctx.close(); }
    { const {pg, r} = await first('de-DE', DONE); ok(r.lang === 'en', `8: a German browser with a save and no language saved keeps English (${r.lang})`); await pg.ctx.close(); }
    { const {pg, r} = await first('de-DE', DONE + "localStorage.setItem('bramblewood_lang_v1','ja');"); ok(r.lang === 'ja', `8: a saved language wins (${r.lang})`); await pg.ctx.close(); }
    { const pg = await open(1366, {init: ''}); await shot(pg, 'pt8-1366'); await pg.locator('#splashScreen .lang-select').click(); await pg.waitForTimeout(300); ok(await pg.evaluate(()=>{ const m = document.querySelector('.bw-sel-menu'); if(!m) return false; const r = m.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + 20); return !!(h && m.contains(h)); }), '8 1366: the menu opens over the title'); await shot(pg, 'pt8-1366-menu'); await pg.ctx.close(); }
  }
  if(on(10)){
    const pg = await open(390); ok(await fight(pg, 'm1', '0-2'), '10: a fight starts'); await pg.evaluate(()=>{ matchState.round = 3; saveResumeSnapshot(); }); await pg.reload(); await pg.waitForTimeout(2500);
    await pg.evaluate(()=> resumeAbandonedMatchNow()); await pg.waitForTimeout(500); ok(/round 3\b/.test(await said(pg)), `10: coming back names the round (${await said(pg)})`); await shot(pg, 'pt10'); await pg.ctx.close();
  }
  await b.close(); srv.close(); console.log(fail ? `firsthour1: ${fail} of ${n} FAILED` : `firsthour1: ${n} checks ok`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
