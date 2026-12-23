#!/usr/bin/env node
// 2026-12-23 (package OWNER1223-ROGUE2): an Expedition run end to end on the built page (index.html) by taps, as a phone (390) and a desktop (1366):
// every stop the path meets is answered through its screen (activities first where the map offers one), fights are won by force (as tests/rogue5),
// then each new screen is shot here (the four activities, the Campfire, the Peddler, an artefact pick, the army panel with artefacts and fields).
// Findings: a page error, a run that does not reach the end, a screen with overlapping controls or sideways scroll.
// Usage: bash tools/pipeline/locked.sh --class ui node tools/rogue/shoot_rogue2.js [390,1366] (DARK=1 for the dark look); PNGs land in tests/out/rogue2-shots,
// keep the ones worth keeping with python3 tools/agent/webp.py tests/out/rogue2-shots/X.png --to docs/screens/rogue2 (docs/screens holds WebP only).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'tests', 'out', 'rogue2-shots'); fs.mkdirSync(OUT, {recursive: true});
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || (()=>{ try{ const d = '/opt/pw-browsers', hs = fs.readdirSync(d).filter(x=> /^chromium_headless_shell-\d+$/.test(x)).sort().pop(); return path.join(d, hs, 'chrome-headless-shell-linux64', 'chrome-headless-shell'); }catch(e){ return ''; } })(); // as tests/run.js finds it
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const INIT = "localStorage.setItem('bramblewood_ex_tut_v1','{\"seen\":{},\"off\":1}'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying'])); localStorage.setItem('bramblewood_arena_tutorial_done','1');";
const OVERLAPS = `(()=>{ const els = [...document.querySelectorAll('#playSubBody button, #playSubBody .ex-pill, #playSubBody .ex-chip')].filter(e=>{ const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const bad = []; for(let i = 0; i < els.length; i++) for(let j = i + 1; j < els.length; j++){ const a = els[i], b = els[j]; if(a.contains(b) || b.contains(a)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if(w > 2 && h > 2) bad.push((a.className || a.tagName) + ' x ' + (b.className || b.tagName)); }
  return {bad, wide: document.documentElement.scrollWidth > innerWidth + 1}; })()`;
const widths = (process.argv[2] || '390,1366').split(',').map(Number), findings = [], DARK = process.env.DARK ? "document.documentElement.dataset.theme='dark';" : '', SUF = DARK ? '-dark' : '';
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html', b = await pw().chromium.launch({executablePath: EXE});
  for(const w of widths){
    const pg = await b.newPage({viewport: {width: w, height: w < 700 ? 844 : 860}, reducedMotion: 'reduce'}), errs = [], shot = new Set();
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(INIT); await pg.goto(url); if(DARK) await pg.evaluate(DARK); await pg.waitForTimeout(1500);
    const screen = ()=> pg.evaluate(()=>{ const r = expeditionLoad().run, p = r && r.pending; return !r ? 'none' : r.over ? 'end' : !p ? 'map' : p.k === 'act' ? 'act-' + p.a : p.k === 'steps' ? 'steps-' + p.steps[0].t : p.k; });
    const look = async name=>{ if(shot.has(name)) return; shot.add(name); const o = await pg.evaluate(OVERLAPS); if(o.bad.length || o.wide) findings.push({w, name, bad: o.bad.slice(0, 4), wide: o.wide});
      await pg.screenshot({path: path.join(OUT, name + '-' + w + SUF + '.png'), fullPage: true}); };
    // a fresh run from the Front's buttons
    await pg.evaluate(()=>{ expView = 'front'; playSubTab = 'expedition'; switchTab('play'); }); await pg.waitForTimeout(500);
    await pg.locator('[data-ex="new"]').first().click(); await pg.waitForTimeout(300); await pg.locator('[data-ex="pickst"][data-v="riverbank"]').click(); await pg.locator('[data-ex="go"]').click(); await pg.waitForTimeout(300);
    let stops = 0;
    for(let k = 0; k < 160; k++){
      const s = await screen(); if(s === 'end' || s === 'none') break;
      await pg.evaluate(()=>{ if(!matchState && !document.querySelector('#playSubBody .ex-run')){ expView = 'play'; playSubTab = 'expedition'; if(currentTab !== 'play') switchTab('play'); else renderPlay(); } }); await pg.waitForTimeout(200);
      if(!(await pg.locator('#playSubBody .ex-run').count())){ await pg.screenshot({path: path.join(OUT, 'debug-' + w + '.png')}); findings.push({w, name: 'no run screen at ' + s}); break; }
      if(s === 'map'){ // an activity stop where the map offers one, else the first reachable
        const lane = await pg.evaluate(()=>{ const R = BramblewoodRogue, r = R.reachable(expeditionLoad().run); const a = r.find(x=> ['lab', 'forge', 'altar', 'temple', 'camp', 'peddler'].includes(x.kind)) || r[0]; return a.row === 4 ? 1 : a.lane; });
        await look('map'); await pg.locator('.ex-n.next[data-v="' + lane + '"]').click(); await pg.waitForTimeout(250); stops++; continue; }
      if(s === 'fight'){ await look('handoff'); await pg.locator('[data-ex="fight"]').click(); await pg.waitForTimeout(900);
        for(let i = 0; i < 20; i++){ const v = await pg.evaluate(()=>{ const e = document.querySelector('.vs-screen, .vs-opener'); if(e){ e.click(); return 1; } return 0; }); if(!v) break; await pg.waitForTimeout(300); }
        await pg.evaluate(async()=>{ const m = matchState; if(!m) return; m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; await resolveRound({manual: true, run: ()=> true}); });
        await pg.waitForSelector('#wlPrimaryBtn', {timeout: 60000}); await pg.waitForTimeout(300); await pg.locator('#wlPrimaryBtn').click(); await pg.waitForTimeout(700);
        await pg.evaluate(()=>{ if(currentTab !== 'play' || playSubTab !== 'expedition'){ expView = 'play'; playSubTab = 'expedition'; switchTab('play'); } }); await pg.waitForTimeout(300); continue; }
      if(/^steps/.test(s)){ await look(s); if(s === 'steps-relic' && !shot.has('army')){ /* the pick, then the army panel below */ }
        const first = pg.locator('#playSubBody [data-ex="choose"]:not([disabled]), #playSubBody [data-ex="shape"]:not([disabled])').first(); await first.click(); await pg.waitForTimeout(250);
        if(await pg.locator('#playSubBody [data-ex="selcard"]').count()){ await pg.locator('#playSubBody [data-ex="selcard"]').first().click(); await pg.locator('#playSubBody [data-ex="selok"]').click(); await pg.waitForTimeout(250); }
        continue; }
      if(s === 'shop'){ await look('shop'); const buy = pg.locator('#playSubBody .ex-offer[data-ex="choose"]:not([disabled])').first(); if(await buy.count()){ await buy.click(); await pg.waitForTimeout(250); }
        await pg.locator('#playSubBody .btn[data-ex="choose"]').click(); await pg.waitForTimeout(250); continue; }
      if(s === 'event'){ await look('event'); await pg.locator('#playSubBody [data-ex="choose"]:not([disabled])').first().click(); await pg.waitForTimeout(250); continue; }
      if(s === 'camp' || /^act-/.test(s)){ await look(s);
        const opt = pg.locator('#playSubBody .ex-line[data-ex="opt"]:not([disabled]), #playSubBody .ex-line[data-ex="train"]').first();
        if(await opt.count()){ await opt.click(); await pg.waitForTimeout(250);
          for(let i = 0; i < 3 && await pg.locator('#playSubBody [data-ex="selok"]').count(); i++){ await look('select'); const need = await pg.evaluate(()=> expSelect ? expSelect.need - expSelect.ids.length : 0);
            for(let j = 0; j < need; j++) await pg.locator('#playSubBody [data-ex="selcard"]:not(.sel)').nth(0).click();
            await pg.locator('#playSubBody [data-ex="selok"]').click(); await pg.waitForTimeout(250); } }
        else await pg.locator('#playSubBody [data-ex="choose"]').first().click();
        await pg.waitForTimeout(250); if(await screen() === s) await pg.locator('#playSubBody [data-ex="choose"]').first().click().catch(()=>{}); continue; }
      findings.push({w, name: 'stuck on ' + s}); break;
    }
    const end = await pg.evaluate(()=>{ const r = expeditionLoad().run; return r && {over: r.over, act: r.act, arts: r.relics.length, field: (r.field || []).length, fx: (r.fx || []).length, stops: r.done}; });
    console.log(w + ' px: run ' + JSON.stringify(end) + ', taps through ' + stops + ' stops');
    if(!end || end.over !== 'cleared') findings.push({w, name: 'the run did not clear', end});
    await look('end');
    // each activity and the army panel, drawn from a set run (the path above meets only some)
    for(const a of ['lab', 'forge', 'altar', 'temple', 'camp']){
      await pg.evaluate(a=>{ const R = BramblewoodRogue, ctx = expeditionCtx(); expeditionUpdate(s=>{ const run = R.newRun('shots-' + a, 'skyward', 1); run.act = 2; run.row = 2; run.lane = 1; run.shells = 120; run.hp = 34;
        const first = Object.keys(run.army).sort()[0]; run.army[first]++; run.patches[first] = {atk: 0, hp: 0, add: {}, tech: 'spyglass'}; R.gainArt(ctx, run, 'oakHeart'); R.gainArt(ctx, run, 'thornMail'); R.gainArt(ctx, run, 'r1');
        run.field = ['hardyGround']; run.pending = {k: a === 'camp' ? 'camp' : 'act', a, o: R.actOffers(ctx, run, a)}; s.run = run; return true; }); expView = 'play'; expArmyOpen = a === 'temple'; renderExpeditionSubTab(document.getElementById('playSubBody')); }, a);
      await pg.waitForTimeout(300); shot.delete('act-' + a); shot.delete(a); await look(a === 'camp' ? 'camp' : 'act-' + a); }
    await pg.evaluate(()=>{ const R = BramblewoodRogue; expeditionUpdate(s=>{ s.run.pending = {k: 'steps', steps: [{t: 'relic', o: ['crownOfAges', 'stormGlass', 'pinecone']}]}; return true; }); expArmyOpen = true; renderExpeditionSubTab(document.getElementById('playSubBody')); });
    await pg.waitForTimeout(300); shot.delete('steps-relic'); await look('steps-relic');
    if(errs.length) findings.push({w, name: 'page errors', errs: errs.slice(0, 5)});
    await pg.close();
  }
  await b.close(); srv.close();
  console.log(findings.length ? 'FINDINGS ' + JSON.stringify(findings, null, 1) : 'no findings');
  process.exit(findings.length ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
