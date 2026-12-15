#!/usr/bin/env node
// 2026-12-15 (package MOBFIX1, owner 12-15 08:49, iPhone Safari): the battle freeze, on a phone (390x844 and 375x667, touch). Built index.html first.
//   A. a fight hidden and frozen mid-round (visibilitychange hidden + CDP Page.setWebLifecycleState frozen, then active) finishes its round on return
//      and plays two more turns (Map 20's 18-A-4 with the owner's seed, and a made-up seed);
//   B. a reload mid-turn, Continue, Pass: the round moves and two more turns play (the save keeps the fight's derived cards); a save from before
//      the fix (no derived cards) is rebuilt and plays on too;
//   C. the safety net: a round whose replay hangs (nothing moving) is finished by the watchdog (the hung replay, let go later, does not move the
//      round again); a commit stuck before its round lets Pass through;
//   D. the admin's debug journal: start, moves, the CPU, phases, the tab hiding, the net, the end; nothing for a player who is not admin; the
//      feedback row (category other, context.kind debug-game, gzipped, under 7.6 KB) and the account's newest 20;
//   E. tools/debug/replay.js plays a saved journal back to its last move (and a row's gzipped context).
// WebKit is not installed on this machine (playwright's webkit build is missing and `playwright install` is not allowed): Chromium with touch.
//   node tests/e2e/mobfix1_2026_12_15.js [--part A,B,C,D,E]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), zlib = require('zlib'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; console.log((c ? '  ok ' : '  x ') + m); if(!c) fail++; return !!c; };
const PARTS = ((process.argv.find(a=> a.startsWith('--part=')) || '--part=A,B,C,D,E').split('=')[1]).split(',');
// the Ember and Ash deck (DECKS1) and its leader; Map 20's 18-A-4 (mpd), seed 2270241466 as the owner's fight, 7310007 made up
const DECK = {'ash-moth':1, 'pit-glutton':1, 'tide-spirit':1, 'cinder-gecko':2, 'ember-jackal':2, 'magma-wraith':1, 'firefly-swarm':1, 'pumice-beetle':1, 'puppeteer-imp':1, 'ember-centipede':1,
  'ash-cloud-condor':1, 'magma-salamander':1, 'sulfur-vent-crab':1, 'ashwing-ptarmigan':1, 'blackmass-acolyte':1, 'the-contradiction':1, 'ossuary-lammergeier':1, 'rimefire-salamander':1};
const LEADER = 'thistle-baron', NODE = ['mpd', '18-A-4'], SEEDS = [2270241466, 7310007];
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
function serve(){ return new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  fs.readFile(f, (e, b)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); }); }
function pwLib(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ try{ return require('/opt/npm-tools/node_modules/playwright'); }catch(e3){ return null; } } } }

async function page(b, url, w, h, admin){
  const ctx = await b.newContext({viewport: {width: w, height: h}, isMobile: true, hasTouch: true, deviceScaleFactor: 2});
  const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e=> pg.errs.push(String(e).slice(0, 200))); pg.on('console', m=>{ if(m.type() === 'error' && /\[fight\]/.test(m.text())) pg.errs.push(m.text().slice(0, 200)); });
  await pg.addInitScript(SKIP); await pg.goto(url); await pg.waitForTimeout(2500);
  await pg.evaluate(async()=>{ try{ await cloudInitPromise; }catch(e){} }); // the cloud start (offline here) settles first: its admin check would reset the flag below
  await pg.evaluate(({deck, leader, admin})=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); myDeckCounts = Object.assign({}, deck); Object.entries(deck).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
    myLeaderId = leader; saveEnergyState({current: 60, lastRegenAt: Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; if(admin) cloudCardAdmin = true; }, {deck: DECK, leader: LEADER, admin: !!admin});
  pg.ctx = ctx; return pg;
}
const start = (pg, seed)=> pg.evaluate(async({seed, node})=>{ forcedNextSeed = seed; playSubTab = 'conquest'; switchTab('play'); const okk = startConquestMatch(node[0], node[1], {skipEnergyCost: true});
  await new Promise(r=> setTimeout(r, 3000)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600)); return okk && !!matchState && currentMatchSeed === seed; }, {seed, node: NODE});
const state = pg=> pg.evaluate(()=>{ const m = matchState; if(!m) return null; return {round: m.round, over: !!m.over, resolving: !!m.resolving, committing: !!m._committing, upkeep: !!m._upkeep, played: !!m.players[1].playedThisTurn, hand: m.players[1].hand.length}; });
async function idle(pg, ms){ const t0 = Date.now(); let s; while(Date.now() - t0 < (ms || 30000)){ s = await state(pg); if(!s || s.over || (!s.resolving && !s.committing && !s.upkeep)) return s; await pg.waitForTimeout(250); } return state(pg); }
// one turn: pitch the last card, play the first playable one (as a player does), then the round; Pass (a tap on it) if nothing could be played
async function turn(pg, opts){ opts = opts || {};
  const s0 = await idle(pg); if(!s0 || s0.over) return s0;
  await pg.evaluate(async()=>{ const m = matchState, p = m.players[1], e = m.engine;
    if(!p.discardUsedThisTurn && p.hand.length > 1){ try{ await discardCardByUid(p.hand[p.hand.length - 1].uid); }catch(x){} } await new Promise(r=> setTimeout(r, 500));
    const c = p.hand.find(h=> e.canPlay(p, h.defId, h.uid)); if(c) playCardByUid(c.uid, 'center'); });
  if(opts.during) await opts.during();
  let s = await idle(pg, 40000);
  if(s && !s.over && s.round === s0.round){ await pg.tap('#skipZone').catch(()=>{}); s = await idle(pg, 40000); }
  return Object.assign({from: s0.round}, s || {});
}
async function hideFreeze(pg, ms){ const cdp = await pg.ctx.newCDPSession(pg);
  await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> true}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: ()=> 'hidden'}); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); });
  await cdp.send('Page.setWebLifecycleState', {state: 'frozen'}); await new Promise(r=> setTimeout(r, ms)); await cdp.send('Page.setWebLifecycleState', {state: 'active'});
  await pg.evaluate(()=>{ delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); }); }

(async()=>{
  const PW = pwLib(); if(!PW){ console.log('  (skipped: no playwright)'); process.exit(0); }
  const s = await serve(), url = `http://127.0.0.1:${s.address().port}/index.html`;
  const b = await PW.chromium.launch({args: ['--no-sandbox']});
  let savedJournal = null, savedCtx = null;
  try{
    // ---- A. hidden and frozen mid-round, then two more turns
    if(PARTS.includes('A')) for(const [seed, w, h] of [[SEEDS[0], 390, 844], [SEEDS[1], 375, 667]]){
      const pg = await page(b, url, w, h, true);
      ok(await start(pg, seed), `A ${w}: the fight starts (18-A-4, seed ${seed})`);
      await turn(pg);
      let mid = null; const t = await turn(pg, {during: async()=>{ for(let i = 0; i < 40; i++){ const st = await state(pg); if(st && st.resolving){ mid = st; break; } await pg.waitForTimeout(100); } await hideFreeze(pg, 6000); }});
      ok(mid && mid.resolving, `A ${w}: hidden in the middle of the round's replay (round ${mid && mid.round})`);
      ok(t.over || t.round > t.from, `A ${w}: back on screen, that round finishes (round ${t.from} -> ${t.round})`);
      let r = t, k = 0; for(; k < 2 && !r.over; k++){ const t2 = await turn(pg); ok(t2.over || t2.round > t2.from, `A ${w}: turn ${k + 1} after the return plays (round ${t2.from} -> ${t2.round})`); r = t2; }
      ok(!pg.errs.length, `A ${w}: no page error, no "[fight] ... failed" (${pg.errs.slice(0, 2).join(' | ')})`);
      if(seed === SEEDS[0]) savedJournal = await pg.evaluate(()=>{ const a = JSON.parse(localStorage.getItem('bramblewood_debug_games_v1') || '[]'); return a[0] || null; });
      await pg.ctx.close();
    }
    // ---- B. reload mid-turn, Continue, Pass, two more turns (a new save; an old save without the derived cards)
    if(PARTS.includes('B')) for(const [old, seed, w, h] of [[false, SEEDS[0], 390, 844], [true, SEEDS[1], 375, 667]]){
      const pg = await page(b, url, w, h, false);
      ok(await start(pg, seed), `B ${w}${old ? ' old save' : ''}: the fight starts`);
      await turn(pg);
      await pg.evaluate(async()=>{ const m = matchState, p = m.players[1], e = m.engine; if(p.hand.length > 1) await discardCardByUid(p.hand[p.hand.length - 1].uid); await new Promise(r=> setTimeout(r, 400)); const c = p.hand.find(h=> e.canPlay(p, h.defId, h.uid)); if(c) playCardByUid(c.uid, 'center'); });
      await pg.waitForTimeout(500);
      const ov = await pg.evaluate(()=> Object.keys((JSON.parse(localStorage.getItem(RESUME_KEY) || '{}').defsOverlay) || {}));
      ok(ov.some(k=> /@lv\d/.test(k)), `B ${w}: the resume save keeps the fight's derived cards (${ov.slice(0, 3).join(', ')}, ${ov.length})`);
      await pg.reload(); await pg.waitForTimeout(2500);
      await pg.evaluate(({deck, leader})=>{ myDeckCounts = Object.assign({}, deck); myLeaderId = leader; window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; }, {deck: DECK, leader: LEADER});
      const res = await pg.evaluate(old=>{ if(old){ const sn = JSON.parse(localStorage.getItem(RESUME_KEY)); delete sn.defsOverlay; localStorage.setItem(RESUME_KEY, JSON.stringify(sn)); }
        const r = resumeAbandonedMatchNow(); const ids = new Set(JSON.stringify(matchState.players).match(/"[a-z0-9][\w-]*(?:@lv\d+|~[\w-]+)"/g) || []), D = getCardDefs();
        return {r, unknown: [...ids].map(x=> x.slice(1, -1)).filter(x=> !D[x])}; }, old);
      ok(res.r && !res.unknown.length, `B ${w}: Continue brings the fight back with every card known (${old ? 'rebuilt from the ids' : 'from the save'}; unknown: ${res.unknown.join(', ') || 'none'})`);
      await pg.waitForTimeout(1500);
      const s0 = await idle(pg); await pg.tap('#skipZone'); const s1 = await idle(pg, 40000);
      ok(s1 && (s1.over || s1.round > s0.round), `B ${w}: Pass after the reload moves the round (${s0.round} -> ${s1 && s1.round})`);
      for(let k = 0; k < 2; k++){ const t2 = await turn(pg); ok(t2.over || t2.round > t2.from, `B ${w}: turn ${k + 1} after the reload plays (round ${t2.from} -> ${t2.round})`); if(t2.over) break; }
      ok(!pg.errs.length, `B ${w}: no page error, no "[fight] ... failed" (${pg.errs.slice(0, 2).join(' | ')})`);
      await pg.ctx.close();
    }
    // ---- C. the safety net
    if(PARTS.includes('C')){
      const pg = await page(b, url, 390, 844, true);
      ok(await start(pg, SEEDS[1]), 'C: the fight starts');
      await turn(pg);
      // the round's replay hangs on the FIGHT! sign (a promise that never settles) with nothing animating
      await pg.evaluate(()=>{ window.__hang = new Promise(r=> window.__letGo = r); window.__sfs = showFightSign; window.showFightSign = ()=> window.__hang; });
      const s0 = await idle(pg);
      await pg.evaluate(async()=>{ const m = matchState, p = m.players[1], e = m.engine; const c = p.hand.find(h=> e.canPlay(p, h.defId, h.uid)); if(c) playCardByUid(c.uid, 'center'); else skipTurn(); });
      let held = false, t0 = Date.now(), s1 = null;
      for(let i = 0; i < 200; i++){ s1 = await state(pg); if(s1.resolving) held = true; if(held && !s1.resolving) break; await pg.waitForTimeout(150); }
      const took = (Date.now() - t0) / 1000;
      ok(held, 'C: the hung round holds the input (m.resolving)');
      ok(s1 && !s1.resolving && (s1.round > s0.round || s1.over), `C: the safety net finishes it and frees the input (round ${s0.round} -> ${s1 && s1.round}, ${took.toFixed(1)} s)`);
      ok(took >= 8 && took <= 24, `C: after 8 s with nothing moving (20 s at most), not before (${took.toFixed(1)} s)`);
      // after the net, with the hung replay still waiting: your turn takes a pitch and a play (the commit that waited on that round let go too)
      await pg.evaluate(()=>{ window.showFightSign = window.__sfs; });
      const pp = await pg.evaluate(async()=>{ const m = matchState, p = m.players[1], e = m.engine, out = {committing: !!m._committing, hand0: p.hand.length};
        if(p.hand.length > 1){ await discardCardByUid(p.hand[p.hand.length - 1].uid); out.pitched = !!p.discardUsedThisTurn; }
        await new Promise(r=> setTimeout(r, 500)); const c = p.hand.find(h=> e.canPlay(p, h.defId, h.uid)); out.playable = !!c;
        if(c){ playCardByUid(c.uid, 'center'); out.played = !!p.playedThisTurn || !p.hand.some(h=> h.uid === c.uid); } return out; });
      ok(!pp.committing && pp.pitched && (!pp.playable || pp.played), `C: after the net a pitch and a play go through (${JSON.stringify(pp)})`);
      const sA = await idle(pg, 40000);
      await pg.evaluate(()=> window.__letGo()); await pg.waitForTimeout(2500);
      const s2 = await state(pg); ok(s2.round === sA.round, `C: the hung replay, let go later, stops (round stays ${sA.round}: ${s2.round})`);
      const net = await pg.evaluate(()=> dbgCur && dbgCur.log.filter(e=> e[1] === 'net').map(e=> e[4]));
      ok(net && net.length === 1 && net[0].lock === 'resolving' && net[0].quietMs >= 8000 && Array.isArray(net[0].prompt), 'C: the journal has the net: the lock, how long it was quiet, the prompts on screen (' + String(JSON.stringify(net && net[0])).slice(0, 140) + ')');
      // a commit stuck 9 s before its round: Pass goes through
      const s3 = await idle(pg); await pg.evaluate(()=>{ matchState._committing = {}; matchState._committingAt = performance.now() - 9000; });
      await pg.tap('#skipZone'); const s4 = await idle(pg, 40000);
      ok(s4 && (s4.over || s4.round > s3.round), `C: Pass goes through a stuck commit (round ${s3.round} -> ${s4 && s4.round})`);
      ok(!pg.errs.filter(e=> !/resolveRound failed/.test(e)).length, `C: no page error (${pg.errs.slice(0, 2).join(' | ')})`);
      await pg.ctx.close();
    }
    // ---- D. the journal and its row
    if(PARTS.includes('D')){
      const pg = await page(b, url, 390, 844, true);
      ok(await start(pg, SEEDS[0]), 'D: the fight starts');
      await turn(pg); await turn(pg);
      await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> true}); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      await pg.evaluate(async()=>{ adminModeEnabled = true; adminAutoWin(); }); await pg.waitForTimeout(6000);
      const J = await pg.evaluate(()=> dbgCur);
      const kinds = new Set(J.log.map(e=> e[1]));
      console.log('    sides: ' + JSON.stringify(J.sides).slice(0, 300));
      ok(J.build && J.node === 'mpd:18-A-4' && J.seed === 2270241466 && J.leader === 'thistle-baron' && J.mode === 'conquest', `D: the journal opens with build, node, seed, mode, leader (${J.node}, ${J.seed})`);
      ok(Object.values(J.sides[1]).reduce((a, x)=> a + x, 0) === 20 && Object.keys(J.sides[2]).some(k=> /@lv/.test(k)), 'D: both sides\' cards as the engine got them (20 of yours; the CPU\'s levelled copies)');
      ok(['start', 'act', 'cpu', 'phase', 'vis', 'end'].every(k=> kinds.has(k)), 'D: start, your moves, the CPU\'s, phases, the tab hiding, the end (' + [...kinds].join(', ') + ')');
      ok(J.log.filter(e=> e[1] === 'act').every(e=> typeof e[2] === 'number' && typeof e[3] === 'string'), 'D: each move carries its round and phase');
      const dev = await pg.evaluate(()=> JSON.parse(localStorage.getItem('bramblewood_debug_games_v1') || '[]'));
      ok(dev.length >= 1 && dev.length <= 3 && dev[0].game === J.game && JSON.stringify(dev).length < 600000, `D: the device keeps the last games (${dev.length}, at most 3)`);
      // the row: a fake client records the insert, answers the select with 22 rows (one of them this game's older row) and records the delete
      const up = await pg.evaluate(async()=>{ const got = {}; const q = r=> new Proxy({}, {get(t, k){ if(k === 'then') return (a, c)=> Promise.resolve(r()).then(a, c); return (...args)=>{ (got[k] = got[k] || []).push(args); return q(r); }; }});
        const rows = Array.from({length: 22}, (_, i)=> ({id: 'r' + i, created_at: 'x', game: i === 3 ? dbgCur.game : 'g' + i})); rows.unshift({id: 'new', created_at: 'y', game: dbgCur.game});
        sbClient = {from: t=>{ got.table = t; return q(()=> got.insert ? {data: rows, error: null} : {data: [{id: 'new'}], error: null}); }};
        window.isSignedIn = ()=> true; cloudUserId = 'u-test'; const okk = await dbgUpload('end'); return {okk, got}; });
      const ins = up.got.insert && up.got.insert[0][0], ctx = ins && ins.context;
      ok(up.okk && up.got.table === 'feedback' && ins.category === 'other' && /^\[debug-game\]/.test(ins.text) && ctx.kind === 'debug-game' && ctx.game === J.game, 'D: one feedback row: category other (the table\'s check), context.kind debug-game, its game id');
      ok(JSON.stringify(ctx).length <= 7600, `D: the row's context fits the table's 8 KB check (${JSON.stringify(ctx).length} chars, journal ${JSON.stringify(J).length})`);
      const back = ctx.z ? JSON.parse(zlib.gunzipSync(Buffer.from(ctx.z, 'base64')).toString('utf8')) : ctx.j;
      ok(back && back.game === J.game && back.log.length === J.log.length, 'D: its gzipped journal reads back whole');
      const del = up.got.in && up.got.in[0];
      ok(del && del[0] === 'id' && del[1].includes('r3') && del[1].filter(x=> x !== 'r3').length === 2 && !del[1].includes('new'), `D: the older row of this game and the rows past the newest 20 go (${del && del[1].join(', ')})`);
      savedCtx = ctx;
      // a player who is not admin: nothing written
      await pg.evaluate(()=>{ cloudCardAdmin = false; localStorage.removeItem('bramblewood_debug_games_v1'); dbgCur = null; endMatch(); });
      ok(await start(pg, SEEDS[1]), 'D: a player\'s fight starts');
      await turn(pg); await pg.waitForTimeout(2000);
      ok(await pg.evaluate(()=> dbgCur === null && !localStorage.getItem('bramblewood_debug_games_v1')), 'D: a player who is not admin is never recorded');
      await pg.ctx.close();
    }
    // ---- E. the replay tool
    if(PARTS.includes('E')){
      if(!savedJournal){ const pg = await page(b, url, 390, 844, true); await start(pg, SEEDS[0]); await turn(pg); await turn(pg); await turn(pg); await pg.waitForTimeout(2000);
        savedJournal = await pg.evaluate(()=> JSON.parse(localStorage.getItem('bramblewood_debug_games_v1') || '[]')[0]); await pg.ctx.close(); }
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mobfix1-')), f1 = path.join(dir, 'device.json'); fs.writeFileSync(f1, JSON.stringify([savedJournal]));
      const run = f=>{ try{ return {code: 0, out: cp.execFileSync('node', [path.join(ROOT, 'tools/debug/replay.js'), f], {timeout: 240000}).toString()}; }catch(e){ return {code: e.status, out: String(e.stdout || '') + String(e.stderr || '')}; } };
      const r1 = run(f1); console.log('    ' + r1.out.trim().split('\n').slice(0, 4).join('\n    '));
      ok(r1.code === 0 && /replayed all \d+ moves/.test(r1.out) && /your cards as journaled, the CPU's as journaled/.test(r1.out), 'E: replay.js plays the device journal to its last move (same cards on both sides)');
      if(savedCtx){ const f2 = path.join(dir, 'row.json'); fs.writeFileSync(f2, JSON.stringify({context: savedCtx})); const r2 = run(f2);
        ok(/journal m\w+: build /.test(r2.out) && /moves/.test(r2.out), 'E: replay.js reads a feedback row (the gzipped context): ' + r2.out.trim().split('\n').slice(-3)[0].slice(0, 100)); }
    }
  }catch(e){ ok(false, 'threw: ' + (e && e.stack || e)); }
  await b.close(); s.close();
  console.log(fail ? `mobfix1 e2e: ${fail} of ${n} FAILED` : `mobfix1 e2e: all ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
