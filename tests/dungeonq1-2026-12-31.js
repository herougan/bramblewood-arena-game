#!/usr/bin/env node
// 2026-12-31 (package DUNGEONQ1, owner C-7: "Clicking on a multiplayer dungeon - play: auto search, if cant find ask if CPU ok").
// The built page, two tabs of one browser standing in for two players (the meeting and room channels swapped for BroadcastChannel): Play searches at once
// with a clock and the seats; the question after the wait; Yes starts at once with a companion named as such; Keep looking, then a partner arriving; two
// searchers meet and the run starts; a partner who leaves; signed out and offline go straight to the question; a lost connection says so; Leave is one tap.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
const SKIP = lang=> "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bw_sfxVolume','0');"
  + (lang ? `localStorage.setItem('bramblewood_lang_v1','${lang}');` : '');
const SHOTS = process.env.DQ_SHOTS; // a folder: keep the pictures of the search and the question
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(ctx, vp, lang)=>{ const pg = await ctx.newPage(); await pg.setViewportSize(vp || {width: 390, height: 844});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP(lang)); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof gdSearch === 'function' && typeof BramblewoodCoop !== 'undefined' && window.FX, null, {timeout: 90000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.playDialogue = async()=>({}); FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key));
      Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); }); saveEnergyState({current: 60, lastRegenAt: Date.now()}); switchTab('play'); });
    await pg.waitForTimeout(500); return pg; };
  const online = pg=> pg.evaluate(()=>{ window.gdFindTransport = t=> BramblewoodCoop.broadcastChannelTransport('find-' + t); window.gdRoomTransport = c=> BramblewoodCoop.broadcastChannelTransport('auto-' + c); });
  // Play, as the card's button does it
  const play = pg=> pg.evaluate(()=>{ const x = document.createElement('button'); x.setAttribute('data-gd-open', 'solo'); x.setAttribute('data-gd-type', 'hollow'); document.body.appendChild(x); x.click(); x.remove(); });
  const state = pg=> pg.evaluate(()=>{ const o = document.getElementById('gdOverlay'), shown = !!o && !o.hidden, t = e=> (e || {}).textContent || '';
    return {shown, find: !!GD.find, ask: shown && !!o.querySelector('.gd-find-ask'), keep: shown && !!o.querySelector('[data-gd-find="keep"]'), cpu: shown && !!o.querySelector('[data-gd-find="cpu"]'),
      seats: shown ? [...o.querySelectorAll('.gd-find-seats .gd-seat b')].map(t) : [], msg: t(shown && o.querySelector('.gd-find-state')), clock: t(shown && o.querySelector('#gdFindClock')),
      wide: document.documentElement.scrollWidth, fight: !!(matchState && matchState.coop), cpuSeats: GD.s && GD.s.room ? GD.s.room.seats.filter(x=> x && x.cpu).length : -1, kind: GD.kind, energy: currentEnergy()}; });
  const tap = (pg, a)=> pg.click(`#gdOverlay [data-gd-find="${a}"]`, {timeout: 5000});
  const inFight = pg=> pg.waitForFunction(()=> matchState && matchState.coop, null, {timeout: 25000}).then(()=> true, ()=> false);
  const shot = async(pg, name)=>{ if(SHOTS) for(const [w, h] of [[390, 844], [1366, 768]]){ await pg.setViewportSize({width: w, height: h}); await pg.waitForTimeout(400); await pg.screenshot({path: path.join(SHOTS, `${name}-${w}.png`)}); } };
  const fresh = async(o)=>{ const ctx = await b.newContext(); const pg = await open(ctx, o && o.vp, o && o.lang); return {ctx, pg}; };
  try{
    // 1. signed out: the question at once; Yes starts at once with a companion
    { const {ctx, pg} = await fresh(); await play(pg); let s = await state(pg);
      ok(s.shown && s.ask && !s.keep && s.cpu && /Sign in/.test(s.msg) && s.clock === '', 'signed out: straight to the question, no clock, no "Keep looking": ' + JSON.stringify(s));
      await shot(pg, 'question-signedout');
      const e0 = s.energy; await tap(pg, 'cpu'); const f = await inFight(pg); s = await state(pg);
      ok(f && !s.find && s.cpuSeats === 1 && s.kind === 'solo' && s.energy < e0, 'Yes: the run starts at once, one companion seat, the Energy paid: ' + JSON.stringify(s));
      const end = await pg.evaluate(()=>{ const h = document.createElement('div'); h.innerHTML = gdEndHTML(); return (h.querySelector('.gd-party') || {}).textContent || ''; });
      ok(/CPU ally/.test(end), 'the result names the companion: ' + end); await ctx.close(); }
    // 2. searching alone: clock and seats, the question after the wait, Keep looking, then a partner arrives
    { const ctx = await b.newContext(), a = await open(ctx); await online(a); await play(a); await a.waitForTimeout(2300); let s = await state(a);
      ok(s.find && !s.ask && /Looking/.test(s.msg) && /^0:0[1-4]$/.test(s.clock) && s.seats.length === 2 && s.wide <= 390, 'Play searches at once: clock and two seats: ' + JSON.stringify(s));
      await shot(a, 'search'); await a.setViewportSize({width: 390, height: 844});
      const wait = await a.evaluate(()=> GD.find.askMs); ok(wait >= 15000 && wait <= 20000, 'the wait before asking: ' + wait);
      await a.evaluate(()=>{ GD.find.askMs = 3000; }); await a.waitForTimeout(1800); s = await state(a);
      ok(s.ask && s.keep && s.cpu && s.seats[1] === 'CPU ally', 'nobody: one question, the empty seat says CPU ally: ' + JSON.stringify(s));
      await shot(a, 'question'); await a.setViewportSize({width: 390, height: 844});
      await tap(a, 'keep'); await a.waitForTimeout(2200); s = await state(a);
      ok(!s.ask && s.cpu && s.find, 'Keep looking: asked once, a "Start with CPU" button stays: ' + JSON.stringify(s));
      const p = await open(ctx); await online(p); await play(p);
      await a.waitForFunction(()=> GD.s && GD.s.room && GD.s.room.seats.filter(x=> x && !x.cpu).length === 2, null, {timeout: 12000}).catch(()=>{});
      s = await state(a); ok(s.find && /Partner found/.test(s.msg) && s.seats.length === 2 && !s.seats.includes('CPU ally'), 'a partner arriving takes the seat: ' + JSON.stringify(s));
      const both = [await inFight(a), await inFight(p)], sa = await state(a), sp = await state(p);
      ok(both.every(Boolean) && sa.cpuSeats === 0 && sp.cpuSeats === 0 && !sa.find && !sp.find, 'and the run starts for both, no CPU: ' + JSON.stringify([both, sa, sp])); await ctx.close(); }
    // 3. a partner who leaves before the start: back to looking; Leave is one tap
    { const ctx = await b.newContext(), a = await open(ctx); await online(a); await play(a); await a.waitForTimeout(400);
      const p = await open(ctx); await online(p); await play(p);
      await a.waitForFunction(()=> GD.s && GD.s.room && GD.s.room.seats.filter(x=> x && !x.cpu).length === 2, null, {timeout: 12000}).catch(()=>{});
      await tap(p, 'leave'); let sp = await state(p); ok(!sp.shown && !sp.find && !sp.fight, 'Leave: one tap and out: ' + JSON.stringify(sp));
      await a.waitForTimeout(2500); let s = await state(a); ok(s.find && !s.fight && /Looking/.test(s.msg), 'the partner left: looking again: ' + JSON.stringify(s));
      // 4. the connection drops
      await a.evaluate(()=> window.dispatchEvent(new Event('offline'))); s = await state(a);
      ok(s.ask && /connection was lost/.test(s.msg) && s.cpu && s.keep, 'a lost connection says so and offers both ways: ' + JSON.stringify(s));
      await tap(a, 'leave'); s = await state(a); ok(!s.shown && !s.find, 'and Leave works from there'); await ctx.close(); }
    // 4b. the channel fails while the browser stays online; our own close says nothing
    { const {ctx, pg} = await fresh(); await online(pg);
      await pg.evaluate(()=>{ window.__st = null; const sb = {channel: ()=> ({on(){ return this; }, subscribe(f){ window.__st = f; return this; }, send(){}}), removeChannel(){ window.__st('CLOSED'); }};
        window.gdFindTransport = t=> BramblewoodCoop.supabaseTransport(sb, 'find-' + t, {}); });
      await play(pg); await pg.evaluate(()=> window.__st('SUBSCRIBED')); let s = await state(pg); ok(s.find && !s.ask, 'subscribed: still looking');
      await pg.evaluate(()=> window.__st('CHANNEL_ERROR')); s = await state(pg);
      ok(s.ask && /connection was lost/.test(s.msg) && s.keep, 'a channel error says lost, once, with both ways on: ' + JSON.stringify(s));
      await tap(pg, 'keep'); await tap(pg, 'leave'); s = await state(pg); ok(!s.shown && !s.find, 'closing our own channel is not a loss'); await ctx.close(); }
    // 5. offline at Play: straight to the question; Leave spends nothing
    { const {ctx, pg} = await fresh({lang: 'de', vp: {width: 360, height: 740}}); await pg.waitForFunction(()=> _t('You are offline.') !== 'You are offline.' && _t('CPU ally') !== 'CPU ally', null, {timeout: 30000}).catch(()=>{}); /* 2027-01-01 (RELFIX5): the German pack's second half comes after the first screen (OPT19, OPT21); cut off before it, the page cannot fetch it */ await ctx.setOffline(true); const e0 = await pg.evaluate(()=> currentEnergy()); await play(pg); await pg.waitForTimeout(700);
      const s = await state(pg); ok(s.ask && s.msg.length > 5 && !/You are offline/.test(s.msg) && s.wide <= 360, 'offline: straight to the question, in German, at 360: ' + JSON.stringify(s));
      await tap(pg, 'leave'); ok((await state(pg)).energy === e0, 'leaving spends no Energy'); await ctx.close(); }
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  }finally{ await b.close(); srv.close(); }
  console.log(`dungeonq1: ${n - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('dungeonq1: crashed', e); process.exit(1); });
