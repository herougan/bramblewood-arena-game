#!/usr/bin/env node
// 2026-12-15 (package MOBFIX1, owner 12-15 08:49 / 08:53 / 09:37, iPhone Safari): the phone bugs. Counted checks; the battle freeze's long browser
// test is tests/e2e/mobfix1_2026_12_15.js (--e2e).
//   1. files: the resume keeps the derived cards; the safety net; the admin re-check and redraw; Settings' close; the audio wake; the last place;
//      the debug journal (no schema change: category other + context.kind debug-game, gzipped under the 8 KB check) and its docs; the leader's
//      layer; overscroll / touch-action; CHANGELOG, run-all.sh
//   2. Settings at 390 and 375 (touch): the ✕, a tap outside that sends no click (iOS), Escape, the back gesture: each closes it
//   3. admin (a fake supabase-js, the server's answer late): a resumed fight's admin controls come back when the answer lands; one failed check
//      is asked again
//   4. music (an iOS model: a context starts suspended and resumes only inside pointerup / touchend / click / keydown; hiding interrupts it):
//      the first tap anywhere after a reload starts the music; back from another app, the next tap resumes the same song; Master 0 stays quiet
//   5. the conquest map: a fight opened on Map 5, a reload, the map opens on Map 5 at that fight; a skirmish picked goes up with the progress
//   9. the leader's ring under its neighbours on both sides (paint order, pixels) at 390 / 375 / 1366; hidden while the leader drops in
//  10. html / body overscroll none; a drag on the map and on the board leaves the page where it is; the Codex list still scrolls
// WebKit is not installed here (playwright's webkit build is missing and `playwright install` is not allowed): Chromium with touch.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };
const A = rd('arena_app.js'), T = rd('arena_template.html');
const fnSrc = name=>{ const i = A.search(new RegExp('\\n(async )?function ' + name + '\\(')); if(i < 0) return ''; let d = 0; const j = A.indexOf('{', A.indexOf(')', i));
  for(let k = j; k < A.length; k++){ if(A[k] === '{') d++; else if(A[k] === '}'){ d--; if(!d) return A.slice(i, k + 1); } } return ''; };

// ---- 1. files
// 2026-12-16 (TESTFIX1216D): ROGUE4's review (01849bdbd) put the run's round-rng line between the two, so "the next line" no longer held; the rule
// stays: the derived cards come back before the engine is built, and nothing between them builds it or reads or resets the card list
{ const f = fnSrc('resumeAbandonedMatchNow'), i = f.indexOf('resumeDerivedDefs(snap);'), j = f.indexOf('const engine = makeSimEngine(getCardDefs()');
  ok(/snap\.defsOverlay = \{\};/.test(fnSrc('saveResumeSnapshot')) && i >= 0 && j > i && !/getCardDefs|invalidateCardDefs|makeSimEngine|matchDefsOverlay/.test(f.slice(i + 24, j)), '1. the resume save keeps the derived cards; Continue puts them back before the engine'); }
{ const f = fnSrc('resumeDerivedDefs'); ok(/@lv\(\\d\+\)/.test(f) && /copyDefAt\(/.test(f) && /prepareLeaderGrants\(node\)/.test(f) && /levelledEnemyDeck\(/.test(f), '1. an old save rebuilds @lv, ~cp and ~grant cards from their ids'); }
ok(/fightRecoverRound\(m, r0\);/.test(fnSrc('resolveRound')) && /m\._rrGen = \(m\._rrGen \|\| 0\) \+ 1;/.test(fnSrc('fightRecoverRound')), '1. resolveRound\'s recovery is fightRecoverRound, which ends the stuck replay (its ticket)');
ok((fnSrc('resolveRoundCore').match(/if\(m\._rrGen !== gen\) return;/g) || []).length === 4, '1. the replay checks its ticket at each step, each wait tick, before the turn is set up and after the upkeep');
{ const f = fnSrc('fightLockNet'); ok(/m\._upkeep \? 20000 : 8000/.test(f) && /ui27BackAt < 3000/.test(f) && /fightAnimating\(\)/.test(f) && /m\._upkeep \? 30000 : 20000/.test(f) && /BLOCKING_UI_SEL/.test(f) && /dbgUpload\('net'\)/.test(f), '1. the safety net: 8 s quiet (20 s in the upkeep) with nothing animating, 20 s (30 s) whatever animates; back 3 s, no prompt; journaled and sent'); }
{ const f = fnSrc('fightLockNet'); ok(/m\.mode==='liveRanked' \|\| m\.mode==='pc' \|\| m\.fxLib \|\| m\.testKit/.test(f) && /m\._committing = null; fightRecoverRound\(/.test(f), '1. the net: not in Live Ranked, hot-seat, the Lab or the Test Kit; it frees the waiting commit too (play and pitch work after it)'); }
ok(/!ui27Away\(\) && performance\.now\(\) - ui27BackAt > 3000 && performance\.now\(\) - \(m\._committingAt/.test(fnSrc('skipTurn')), '1. Pass frees a stuck commit only with the page back on screen 3 s');
ok(/if\(error\)\{ if\(switched\) syncAdminModeToAccount\(\);/.test(fnSrc('refreshCloudCardAdmin')), '1. a failed check after an account switch turns Admin Mode off');
ok(/if\(dbgUpBusy\)\{ if\(why !== 'hidden'\) dbgUpNext = \{why, j\}; return false; \}/.test(fnSrc('dbgUpload')) && /if\(dbgUpNext\)\{ const nx = dbgUpNext;/.test(fnSrc('dbgUpload')), '1. an end / net upload asked during another goes up after it');
ok(/if\(fightLockNet\(m\)\) return;/.test(fnSrc('fightWatchdog')) && /performance\.now\(\) - \(m\._committingAt \|\| 0\) > 8000\)/.test(fnSrc('skipTurn')), '1. the watchdog runs the net; Pass goes through a commit stuck 8 s');
{ const f = fnSrc('refreshCloudCardAdmin'); ok(/\[3000, 10000, 30000\]\[cloudAdminTries\+\+\]/.test(f) && /cloudAdminRecheck = true/.test(f) && /const switched = cloudAdminUid !== cloudUserId; if\(switched\) cloudCardAdmin = false;/.test(f), '1. a failed admin check is asked again; the same account keeps its answer meanwhile'); }
ok(/if\(matchState\)\{ if\(!matchState\.resolving && !matchState\.over\) renderMatchUI\(\); \} else if\(currentTab\) switchTab\(currentTab\);/.test(fnSrc('syncAdminModeToAccount')), '1. the account\'s answer redraws the screen or the fight');
ok(/e\.target\.closest\('\.settings-close'\)\) closeAnyOpenSettingsPanel\(\); e\.stopPropagation\(\);/.test(A) && /addEventListener\('pointerup', e=>\{ if\(e\.pointerType === 'touch'\) settingsOutsideTap\(e\); \}\)/.test(A) && /if\(SETTINGS_OPEN\.size\)\{ ui51Back\.push\(\); closeAnyOpenSettingsPanel\(\); return; \}/.test(A), '1. Settings: the ✕ in the panel\'s listener, a touch tap outside, back closes it');
ok(/\['pointerup', 'touchend', 'click', 'keydown'\]\.forEach\(t=> window\.addEventListener\(t, bwAudioWake/.test(A) && /\['pageshow', 'focus'\]\.forEach\(t=> window\.addEventListener\(t, bwAudioWake\)\)/.test(A) && /SoundKit\.getMasterVolume\(\) <= 0\) return;/.test(fnSrc('bwAudioWake')), '1. the audio wakes on every activation and every return (not at Master 0)');
ok(/rememberLastMap\(mapId, nodeKey\)/.test(fnSrc('startConquestMatch')) && /rememberLastMap\(map\.id, node\.key\)/.test(A) && !/livePushProgress/.test(fnSrc('rememberLastMap')) && /'bramblewood_last_map_v1'/.test(A) && /conquestSelectedNodeKey = nodeKey; mapResumed = /.test(fnSrc('resumeLastMap')) && /mapResumeTried = false; \/\/ MOBFIX1/.test(fnSrc('livePullProgress')), '1. the last place: a fight or a pick goes up with the progress; the map opens at the fight; a pull may redo it');
{ const u = fnSrc('dbgUpload'), j = fnSrc('dbgJ');
  ok(/category: 'other'/.test(u) && /context->>kind', 'debug-game'/.test(u) && /DBGJ_ROWS/.test(u) && /if\(!dbgOn\(\)\) return;/.test(j) && /cloudCardAdmin === true/.test(fnSrc('dbgOn')), '1. the journal: admins only; a row of category other, kind debug-game; the newest 20');
  ok(/DBGJ_KEEP = 3/.test(A) && /DBGJ_DEVICE_MAX = 200000/.test(A) && /DBGJ_ROW_MAX = 7600/.test(A) && /CompressionStream\('gzip'\)/.test(fnSrc('dbgGzip')), '1. the last 3 games on the device (200 KB each), the row gzipped under 7.6 KB');
  ok(/dbgJ\('act', a\)/.test(fnSrc('recordFightAction')) && /dbgJ\('error'/.test(fnSrc('fightSafe')) && /dbgJ\('cpu'/.test(fnSrc('aiActNow')) && /dbgJ\('end'[^\n]*dbgUpload\('end'\)/.test(A), '1. moves, the CPU, errors and the end go into it');
  ok(/from\('feedback'\)\.select\('\*'\)\.or\('context->>kind\.is\.null,context->>kind\.neq\.debug-game'\)\.order\('created_at', \{ascending:false\}\)\.limit\(200\)/.test(A), '1. the Admin feedback list leaves the journals out in its query (before its 200)'); }
{ const rel = rd('docs/workflows/release.md'); ok(/## Debug journal/.test(rel) && /context->>'kind' = 'debug-game'/.test(rel) && /tools\/debug\/replay\.js/.test(rel) && fs.existsSync(path.join(ROOT, 'tools/debug/replay.js')), '1. release.md: how to read the newest row and replay it (tools/debug/replay.js)'); }
// 2026-12-18 (TESTDEBT4): GUARDZ1 / FXLAYER1 (12-17) made a leader (with Guardian and the other effect carriers) no stacking context of its own: z-index auto, under the
// neighbours' z-index 1, its resting layers at level 0 in the row; the leader rule reads either form
ok((/\.board-row > \.board-card\.is-leader:not\(\.is-attacking\):not\(\.is-entering\)\{z-index:0;\}/.test(T) || /\.board-row > \.board-card:is\([^)]*\.is-leader[^{]*\):not\(\.is-attacking\):not\(\.is-entering\)\{z-index:auto; isolation:auto;\}/.test(T)) && /\.board-card\.is-leader\.is-entering::before\{opacity:0;\}/.test(T), '1. a leader sits a layer below its row-mates; its ring waits while it drops in');
ok(/html, body\{overscroll-behavior:none;\}/.test(T) && /\.conquest-map-canvas:not\(\.layout-editing\):not\(\.endless-x\)\{touch-action:pan-y;\}/.test(T) && /#appWrap\.in-match \.battlefield\{touch-action:none;\}/.test(T), '1. overscroll none on the page; the map and the board take their moves');
// 2026-12-15 (coordinator): later entries push MOBFIX1's below the first 6000 characters; it must be in the CHANGELOG, anywhere
ok(/Package MOBFIX1/.test(rd('docs/CHANGELOG.md')) && /tests\/mobfix1-2026-12-15\.js/.test(rd('tests/run-all.sh')) && /tests\/e2e\/mobfix1_2026_12_15\.js/.test(rd('tests/run-all.sh')), '1. CHANGELOG and run-all.sh name the package');

// ---- the browser
function pwLib(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ try{ return require('/opt/npm-tools/node_modules/playwright'); }catch(e3){ return null; } } } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const serve = ()=> new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  fs.readFile(f, (e, b)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const DECK = {'ash-moth':1, 'pit-glutton':1, 'tide-spirit':1, 'cinder-gecko':2, 'ember-jackal':2, 'magma-wraith':1, 'firefly-swarm':1, 'pumice-beetle':1, 'puppeteer-imp':1, 'ember-centipede':1,
  'ash-cloud-condor':1, 'magma-salamander':1, 'sulfur-vent-crab':1, 'ashwing-ptarmigan':1, 'blackmass-acolyte':1, 'the-contradiction':1, 'ossuary-lammergeier':1, 'rimefire-salamander':1};
// a fake supabase-js: a signed-in test account; is_app_admin answers after sessionStorage fakeMs (true), or fails while fakeFail counts down
const FAKE_SB = `(()=>{ const user = {id:'00000000-0000-0000-0000-0000000000aa', email:'tester@example.invalid', is_anonymous:false, user_metadata:{}, app_metadata:{provider:'email'}};
  const session = {user, access_token:'x', refresh_token:'y', expires_at: Math.floor(Date.now()/1000) + 3600}; const res = d=> Promise.resolve({data:d, error:null, count:0});
  const chain = d=> new Proxy(function(){}, {get(t, k){ if(k === 'then') return (a, b)=> res(d).then(a, b); if(k === 'catch') return b=> res(d).catch(b); return ()=> chain(d); }, apply(){ return chain(d); }});
  const auth = new Proxy({}, {get(t, k){ if(k === 'getSession') return ()=> res({session}); if(k === 'getUser') return ()=> res({user}); if(k === 'onAuthStateChange') return ()=> ({data:{subscription:{unsubscribe(){}}}}); return ()=> res({user, session}); }});
  window.__adminCalls = 0;
  const client = {auth, rpc(name){ if(name !== 'is_app_admin') return chain(null); window.__adminCalls++; const f = +(sessionStorage.getItem('fakeFail') || 0); if(f) sessionStorage.setItem('fakeFail', String(f - 1));
      return new Promise(r=> setTimeout(()=> r(f ? {data:null, error:{message:'JWT expired'}} : {data:true, error:null}), +(sessionStorage.getItem('fakeMs') || 300))); },
    from(){ return chain([]); }, channel(){ const c = {on(){ return c; }, subscribe(){ return c; }, send(){ return Promise.resolve(); }, track(){ return Promise.resolve(); }, unsubscribe(){ return Promise.resolve(); }, presenceState(){ return {}; }}; return c; },
    removeChannel(){ return Promise.resolve(); }, removeAllChannels(){}, storage: new Proxy({}, {get(){ return ()=> chain(null); }}), functions: {invoke: ()=> res(null)}};
  Object.defineProperty(window, 'supabase', {get(){ return {createClient: ()=> client}; }, set(v){}, configurable:false}); })();`;
// iOS's sound rules: a context starts suspended; resume() works only inside pointerup / touchend / click / keydown (not pointerdown / touchstart);
// hiding the page interrupts it
const IOS_AUDIO = `(()=>{ const AC = window.AudioContext; if(!AC) return; let act = false; window.__resumeTries = 0;
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(t=> window.addEventListener(t, ()=>{ act = true; setTimeout(()=> act = false, 0); }, {capture:true}));
  const all = []; window.AudioContext = window.webkitAudioContext = function(...a){ const c = new AC(...a); c.suspend(); all.push(c); const r = c.resume.bind(c);
    c.resume = ()=>{ window.__resumeTries++; return act ? r() : Promise.reject(new Error('NotAllowedError: no user activation')); }; return c; };
  window.AudioContext.prototype = AC.prototype; window.__ctxs = all;
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) all.forEach(c=>{ try{ c.suspend(); }catch(e){} }); }, true); })();`;

(async()=>{
  const PW = pwLib(); if(!PW || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped)'); return done(); }
  const s = await serve(), port = s.address().port, url = `http://127.0.0.1:${port}/index.html`, urlLive = `http://bw.test:${port}/index.html`;
  const b = await PW.chromium.launch({args: ['--no-sandbox', '--host-resolver-rules=MAP bw.test 127.0.0.1']});
  const open = async(w, h, o)=>{ o = o || {}; const ctx = await b.newContext({viewport: {width: w, height: h}, isMobile: w < 700, hasTouch: w < 700, deviceScaleFactor: 1});
    const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e=> pg.errs.push(String(e).slice(0, 160))); (o.init || []).forEach(x=> pg.addInitScript(x)); await pg.addInitScript(SKIP);
    await pg.goto(o.live ? urlLive : url); await pg.waitForTimeout(2500); await pg.evaluate(async()=>{ try{ await cloudInitPromise; }catch(e){} }); pg.ctx = ctx; return pg; };
  const fight = (pg, mapId, key)=> pg.evaluate(async({deck, mapId, key})=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); myDeckCounts = Object.assign({}, deck); Object.entries(deck).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
    myLeaderId = 'thistle-baron'; saveEnergyState({current: 60, lastRegenAt: Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; playSubTab = 'conquest'; switchTab('play');
    const r = startConquestMatch(mapId || 'mpd', key || '18-A-4', {skipEnergyCost: true}); await new Promise(z=> setTimeout(z, 3000)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(z=> setTimeout(z, 800)); return r && !!matchState; }, {deck: DECK, mapId, key});
  try{
    // ---- 2. Settings
    for(const [w, h] of [[390, 844], [375, 667]]){
      const pg = await open(w, h), isOpen = ()=> pg.evaluate(()=> !document.getElementById('settingsPanel').hidden), openIt = ()=> pg.evaluate(()=>{ if(document.getElementById('settingsPanel').hidden) document.getElementById('settingsBtn').click(); });
      await openIt(); await pg.waitForTimeout(300); const r = await pg.evaluate(()=>{ const c = document.querySelector('#settingsPanel .settings-close').getBoundingClientRect(); return {x: c.x + c.width / 2, y: c.y + c.height / 2, top: c.top}; });
      ok(r.top >= 0, `2 ${w}: the ✕ is on screen (top ${Math.round(r.top)})`);
      await pg.touchscreen.tap(r.x, r.y); await pg.waitForTimeout(300); ok(!(await isOpen()), `2 ${w}: the ✕ closes Settings`);
      await openIt(); await pg.waitForTimeout(900);
      await pg.evaluate(()=>{ const t = document.querySelector('#appWrap') || document.body; t.dispatchEvent(new PointerEvent('pointerup', {bubbles: true, pointerType: 'touch', isPrimary: true})); }); await pg.waitForTimeout(200);
      ok(!(await isOpen()), `2 ${w}: a tap outside closes it, also with no click after it (iOS on a plain spot)`);
      await openIt(); await pg.waitForTimeout(200); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); ok(!(await isOpen()), `2 ${w}: Escape closes it`);
      await pg.evaluate(()=> document.body.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}))); // the back handler's own history entry (UI51)
      await openIt(); await pg.waitForTimeout(200); const href = pg.url(); await pg.evaluate(()=> history.back()); await pg.waitForTimeout(500);
      ok(!(await isOpen()) && pg.url() === href && await pg.evaluate(()=> !!document.getElementById('settingsBtn')), `2 ${w}: the back gesture closes it and stays on the page`);
      ok(!pg.errs.length, `2 ${w}: no page error (${pg.errs[0] || ''})`); await pg.ctx.close();
    }
    // ---- 3. admin after a reload (the answer 6 s late); a failed check asked again
    { const pg = await open(390, 844, {init: [FAKE_SB, "localStorage.setItem('bramblewood_arena_adminmode', '1');"], live: true});
      ok(await pg.evaluate(()=> cloudCardAdmin === true && adminModeEnabled === true && !isDevHost()), '3: an admin account on a live host: admin');
      ok(await fight(pg), '3: a fight starts'); ok(await pg.evaluate(()=> !!document.getElementById('adminWinBtn')), '3: its Auto-win is there');
      await pg.evaluate(()=> sessionStorage.setItem('fakeMs', '6000')); await pg.reload(); await pg.waitForTimeout(900); // the account's answer 6 s late (a loaded machine is slow to reload)
      await pg.evaluate(()=> resumeAbandonedMatchNow()); await pg.waitForTimeout(300);
      const early = await pg.evaluate(()=> [cloudCardAdmin, !!document.getElementById('adminWinBtn')]); await pg.waitForTimeout(8000);
      const late = await pg.evaluate(()=> [cloudCardAdmin, !!document.getElementById('adminWinBtn'), !!matchState]);
      ok(!early[1] && late[0] && late[1] && late[2], `3: the reload's resumed fight gets its Auto-win when the account's answer lands (${early} -> ${late})`);
      await pg.evaluate(()=>{ sessionStorage.setItem('fakeMs', '200'); sessionStorage.setItem('fakeFail', '1'); clearResumeSnapshot(); matchState = null; }); await pg.reload(); await pg.waitForTimeout(1500);
      const f1 = await pg.evaluate(()=> [cloudCardAdmin, window.__adminCalls]); await pg.waitForTimeout(4500); const f2 = await pg.evaluate(()=> [cloudCardAdmin, window.__adminCalls, adminEntryVisible()]);
      ok(!f1[0] && f2[0] && f2[1] >= 2 && f2[2], `3: one failed admin check is asked again and the admin is back (${f1} -> ${f2})`);
      await pg.ctx.close(); }
    // ---- 4. music on an iPhone's rules
    { const pg = await open(390, 844, {init: [IOS_AUDIO]});
      const st = ()=> pg.evaluate(()=>{ const c = SoundKit.audioContext(); return {state: c && c.state, song: Songbook.playing(), info: Songbook.info()}; });
      await pg.evaluate(()=> switchTab('home')); await pg.waitForTimeout(1500);
      const s0 = await st(); ok(s0.state !== 'running' && !s0.song, `4: after a reload, no sound before a tap (${s0.state})`);
      // the song renders offline first: slow on a busy machine (up to 40 s)
      await pg.touchscreen.tap(195, 420); let s1; for(let i = 0; i < 80; i++){ await pg.waitForTimeout(500); s1 = await st(); if(s1.song) break; }
      ok(s1.state === 'running' && !!s1.song, `4: the first tap anywhere starts the music (${s1.state}, ${s1.song}, ${s1.info.playing})`);
      await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> true}); document.dispatchEvent(new Event('visibilitychange')); });
      await pg.waitForTimeout(400); await pg.evaluate(()=>{ delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); });
      await pg.waitForTimeout(800); const s2 = await st(); ok(s2.state !== 'running', `4: back from another app the context stays interrupted until a tap (iOS: ${s2.state})`);
      await pg.touchscreen.tap(195, 420); await pg.waitForTimeout(1200); const s3 = await st();
      ok(s3.state === 'running' && s3.song === s1.song && s3.info.playing === s1.info.playing && s3.info.voices === 1, `4: the next tap resumes the same song where it was (${s3.state}, ${s3.info.playing}, ${s3.info.voices} voice)`);
      await pg.evaluate(()=>{ SoundKit.setMasterVolume(0); }); await pg.reload(); await pg.waitForTimeout(2500); await pg.touchscreen.tap(195, 420); await pg.waitForTimeout(3000);
      const s4 = await st(); ok(s4.state !== 'running' && !s4.song, `4: a player's mute (Master 0) is kept: a tap starts nothing (${s4.state}, ${s4.song})`);
      await pg.ctx.close(); }
    // ---- 5. the last place: a fight on Map 5, a reload, the map opens there
    { const pg = await open(390, 844), m5 = await pg.evaluate(()=>{ const m = CONQUEST_MAPS.find(x=> x.id === mapIdAt(5)), p = loadConquestProgress();
        mainConquestMaps().slice(0, 6).forEach(mm=> mm.nodes.forEach(nn=>{ const id = conquestNodeId(mm.id, nn.key); if(mm !== m && !p.completed.includes(id)) p.completed.push(id); })); saveConquestProgress(p); return {id: m.id, key: m.nodes[0].key}; });
      ok(await fight(pg, m5.id, m5.key), `5: a fight on Map 5 (${m5.id} ${m5.key})`);
      await pg.evaluate(()=>{ leaveMatchResumable(); clearResumeSnapshot(); }); await pg.reload(); await pg.waitForTimeout(2500);
      await pg.evaluate(()=>{ playSubTab = 'conquest'; switchTab('play'); }); await pg.waitForTimeout(1500);
      const w = await pg.evaluate(()=> ({map: conquestSelectedMap, node: conquestSelectedNodeKey, last: loadLastMap()}));
      ok(w.map === m5.id && w.node === m5.key, `5: after a reload the Conquest map opens on Map 5 at that fight (${JSON.stringify(w)})`);
      await pg.evaluate(()=>{ window.__pushes = 0; const o = window.livePushProgress; window.livePushProgress = f=>{ window.__pushes++; return o(f); }; conquestSelectedNodeKey = null; renderPlay(); rememberLastMap('m1', null); }); // the record elsewhere first
      await pg.waitForTimeout(800); const picked = await pg.evaluate(()=>{ const el = document.querySelector('#conquestCanvas [data-nodekey]'); if(!el) return null; el.click(); return el.getAttribute('data-nodekey'); });
      const p2 = await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> true}); document.dispatchEvent(new Event('visibilitychange')); const r = [window.__pushes, loadLastMap()]; delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); return r; }); // OPT2 (2026-12-31): with the progress as the tab is left, no save of its own
      ok(picked && p2[0] >= 1 && p2[1].node === picked, `5: a skirmish picked becomes the last place and goes up with the progress (${picked}, ${p2[0]} push)`);
      await pg.ctx.close(); }
    // ---- 9. the leader's ring under both neighbours
    for(const [w, h] of [[390, 844], [375, 667], [1366, 860]]){
      const pg = await open(w, h); ok(await fight(pg), `9 ${w}: a fight starts`);
      const geo = await pg.evaluate(async()=>{ const m = matchState, e = m.engine, me = m.players[1]; m.resolving = true;
        const mk = id=>{ const c = e.makeBoardCard(id); c.wait = 1; return c; };
        const L = mk('cinder-gecko'), C = mk('thistle-baron'), R = mk('ember-jackal'); C.isLeader = true; me.row.left = [L]; me.row.center = [C]; me.row.right = [R]; m.leaderUid = C.uid;
        const pl2 = m.players[2], L2 = mk('cinder-gecko'), C2 = mk('thistle-baron'), R2 = mk('ember-jackal'); C2.isLeader = true; pl2.row.left = [L2]; pl2.row.center = [C2]; pl2.row.right = [R2];
        renderBoard(); await new Promise(z=> setTimeout(z, 2500));
        const st = document.createElement('style'); st.id = 'mf1freeze'; st.textContent = '*, *::before, *::after{animation-play-state:paused !important; transition:none !important;}'; document.head.appendChild(st); try{ gsap.globalTimeline.pause(); }catch(e){}
        const el = uid=> document.querySelector(`.board-card[data-uid="${uid}"]`), r = x=> x.getBoundingClientRect();
        const out = {}; [['mine', L, C, R], ['enemy', L2, C2, R2]].forEach(([k, a, c, d])=>{ const A = el(a.uid), Cc = el(c.uid), D = el(d.uid); if(!A || !Cc || !D) return;
          out[k] = {lead: Cc.className.includes('is-leader'), z: [getComputedStyle(A).zIndex, getComputedStyle(Cc).zIndex, getComputedStyle(D).zIndex], a: r(A).toJSON(), c: r(Cc).toJSON(), d: r(D).toJSON()}; });
        return out; });
      for(const k of ['mine', 'enemy']){ const g = geo[k]; if(!ok(g && g.lead, `9 ${w} ${k}: the board shows a leader between two cards`)) continue;
        const zv = v=> v === 'auto' ? 0 : +v; // 2026-12-18 (TESTDEBT4): GUARDZ1's auto is level 0 in the row, below the neighbours' 1
        ok(zv(g.z[1]) < zv(g.z[0]) && zv(g.z[1]) < zv(g.z[2]), `9 ${w} ${k}: the leader sits a layer below both neighbours (${g.z.join(' / ')})`);
        // pixels: the band where the ring (7 px outside the leader) meets each neighbour looks the same with the ring hidden: the neighbour covers it
        for(const [side, nb] of [['left', g.a], ['right', g.d]]){
          const x0 = side === 'left' ? Math.max(nb.right - 6, g.c.left - 7) : nb.left, x1 = side === 'left' ? nb.right : Math.min(nb.left + 6, g.c.right + 7);
          // 2026-12-15 (TESTFIX1215B): whole pixels inside the neighbour only: the cards' edges sit on half pixels (390: 236.5), and a band floored to 236
          // took in half a pixel of the gap between the cards, where the ring rightly shows (CI's Chromium 141 snaps that edge the other way: right side only)
          const cx0 = Math.ceil(x0), cx1 = Math.floor(x1);
          if(cx1 - cx0 < 1){ ok(true, `9 ${w} ${k} ${side}: no overlap at this width`); continue; }
          const clip = {x: cx0, y: Math.floor(Math.max(nb.top, g.c.top) + 20), width: cx1 - cx0, height: Math.floor(Math.min(nb.bottom, g.c.bottom) - Math.max(nb.top, g.c.top) - 40)};
          // a still frame, then the same band with the ring hidden; a ring over the neighbour differs every time, background noise not: up to 3 tries
          let same = false; for(let tr = 0; tr < 3 && !same; tr++){
            let p1 = await pg.screenshot({clip}); for(let t = 0; t < 6; t++){ await pg.waitForTimeout(150); const again = await pg.screenshot({clip}); if(Buffer.compare(p1, again) === 0) break; p1 = again; }
            await pg.evaluate(()=>{ const s2 = document.createElement('style'); s2.id = 'mf1noring'; s2.textContent = '.board-card.is-leader::before{display:none !important;}'; document.head.appendChild(s2); });
            await pg.waitForTimeout(100); const p2 = await pg.screenshot({clip}); await pg.evaluate(()=> document.getElementById('mf1noring').remove()); same = Buffer.compare(p1, p2) === 0; }
          ok(same, `9 ${w} ${k} ${side}: the ring is under the ${side} neighbour (the overlap looks the same without it)`); } }
      const entering = await pg.evaluate(()=>{ const c = document.querySelector('#rowMine .board-card.is-leader'); c.classList.add('is-entering'); const o = getComputedStyle(c, '::before').opacity; c.classList.remove('is-entering'); return o; });
      ok(entering === '0', `9 ${w}: while the leader drops in its ring waits (opacity ${entering})`);
      await pg.ctx.close();
    }
    // ---- 10. swipes on the map and the board
    { const pg = await open(390, 844), cdp = await pg.ctx.newCDPSession(pg);
      const css = await pg.evaluate(()=> [getComputedStyle(document.documentElement).overscrollBehaviorX, getComputedStyle(document.documentElement).overscrollBehaviorY, getComputedStyle(document.body).overscrollBehaviorY]);
      ok(css.every(v=> v === 'none'), `10: html and body: overscroll none on both axes (${css})`);
      const page = ()=> pg.evaluate(()=> [scrollX, scrollY, document.scrollingElement.scrollTop, document.scrollingElement.scrollLeft]);
      // a finger drag (raw touch events: Chromium's synthetic scroll gesture moves nothing headless), dx / dy the way the finger goes
      const swipe = async(x, y, dx, dy)=>{ const T = (type, p)=> cdp.send('Input.dispatchTouchEvent', {type, touchPoints: p ? [p] : []}); await T('touchStart', {x, y});
        for(let i = 1; i <= 12; i++){ await T('touchMove', {x: x + dx * i / 12, y: y + dy * i / 12}); await new Promise(r=> setTimeout(r, 16)); } await T('touchEnd'); await pg.waitForTimeout(400); };
      await pg.evaluate(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); playSubTab = 'conquest'; switchTab('play'); }); await pg.waitForTimeout(1500);
      const mapTa = await pg.evaluate(()=> getComputedStyle(document.getElementById('conquestCanvas')).touchAction);
      ok(mapTa === 'pan-y', `10: the map's pan surface keeps its vertical scroll, sideways moves are the game's (${mapTa})`);
      await swipe(195, 400, 250, 0); await swipe(195, 400, 0, 300); await swipe(195, 400, -250, 0);
      ok((await page()).every(v=> v === 0), `10: drags on the map leave the page where it is (${await page()})`);
      ok(await fight(pg), '10: a fight starts');
      const bfTa = await pg.evaluate(()=> getComputedStyle(document.getElementById('battlefieldEl')).touchAction);
      ok(bfTa === 'none', `10: the board takes every move (${bfTa})`);
      await swipe(195, 300, 250, 0); await swipe(195, 300, 0, 300);
      ok((await page()).every(v=> v === 0), `10: drags on the board leave the page where it is (${await page()})`);
      await pg.evaluate(()=>{ leaveMatchResumable(); clearResumeSnapshot(); switchTab('codex'); }); await pg.waitForTimeout(2500);
      const sc = await pg.evaluate(()=>{ let best = null; document.querySelectorAll('#view-codex *').forEach(e=>{ const cs = getComputedStyle(e); if(/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 40 && (!best || e.clientHeight > best.clientHeight)) best = e; });
        const se = document.scrollingElement; if(!best && se.scrollHeight > innerHeight + 40) best = se; if(!best) return null; best.id = best.id || 'mf1Scroll'; const r = best === se ? {x: 195, y: 500} : best.getBoundingClientRect(); return {id: best.id, top: best.scrollTop, x: r.x + (r.width || 0) / 2, y: r.y + (r.height || 0) / 2}; });
      if(sc){ await swipe(195, 650, 0, -350); const t2 = await pg.evaluate(id=>{ const e = document.getElementById(id) || document.scrollingElement; return e.scrollTop; }, sc.id); await pg.evaluate(()=> scrollTo(0, 0)); ok(t2 > sc.top, `10: the Codex list still scrolls with a drag (${sc.id}: ${sc.top} -> ${t2})`); }
      else ok(false, '10: found no scrolling Codex list');
      await pg.ctx.close(); }
  }catch(e){ ok(false, 'threw: ' + (e && e.stack || e)); }
  await b.close(); s.close(); done();
})();
function done(){ console.log(fail ? `mobfix1: ${fail} of ${n} FAILED` : `mobfix1: all ${n} checks passed`); process.exit(fail ? 1 : 0); }
