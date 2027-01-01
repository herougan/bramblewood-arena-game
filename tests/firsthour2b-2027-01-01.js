#!/usr/bin/env node
// 2027-01-01 (package RELFIX2): a new player who leaves between the two lessons. The village's Fight is Tutorial II, not Map 0's first fight on a road still shut; back on the road the guide points at T-2.
// Then the Sunfeather side's walk at 1366 (the Streamclan's at 390: tests/firsthour2-2026-12-31.js; one walk a test, a slow runner needs minutes for each).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '..'), V = require('../docs/design/village2/shoot.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } }, eq = (a, b, m)=> ok(JSON.stringify(a) === JSON.stringify(b), m + ' ' + JSON.stringify(a));
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.woff2': 'font/woff2'};
(async()=>{
  let b; try{ b = await V.pw().chromium.launch({executablePath: V.EXE}); }catch(e){ console.log('  (browser part skipped: ' + String(e).slice(0, 80) + ')'); process.exit(fail ? 1 : 0); }
  const srv = http.createServer((q, r)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ r.writeHead(e ? 404 : 200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(e ? '' : d); }); });
  await new Promise(r=> srv.listen(0, '127.0.0.1', r));
  try{ for(const [width, height] of [[390, 844], [1366, 768]]){ const touch = width < 700, ctx = await b.newContext({viewport: {width, height}, hasTouch: touch, isMobile: touch}), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 200)));
      await ctx.route(u=> u.hostname !== '127.0.0.1' && !/^(data|blob):/.test(u.protocol), r=> r.abort());
      await ctx.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_arena_faction', 'hummingbirds'); localStorage.setItem('bramblewood_arena_profile', JSON.stringify({name: 'Juniper'})); sessionStorage.setItem('bramblewood_seen_splash', '1');");
      await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction("typeof switchTab === 'function' && (!window.bwLateIn || bwLateIn())", null, {timeout: 120000});
      const tap = async q=>{ const e = pg.locator(q).first(); await e.waitFor({timeout: 20000}); await (touch ? e.tap() : e.click()); }, fight = ()=> pg.waitForFunction(()=> !!matchState, null, {timeout: 20000}).then(()=> pg.evaluate(()=> [matchState.mode, matchState.tutorialStage]), ()=> 'no fight');
      await pg.evaluate(()=> switchTab('home')); await pg.waitForSelector('#homeFightBtn', {timeout: 20000}); await pg.waitForTimeout(1500);
      ok(/Tutorial II/.test(await pg.locator('.vl-dock').innerText()), `${width}: the village names Tutorial II as the next fight`);
      if(process.env.FH_SHOT) await pg.screenshot({path: path.join(process.env.FH_SHOT, `between-${width}-village.png`)});
      await tap('#nav3Tabs [data-n3="road"]'); ok(await pg.waitForFunction(()=> coachOpen && coachOpen.tip.id === 'go-tutorial2', null, {timeout: 25000}).then(()=> true, ()=> false), `${width}: back on the road the guide points at T-2`);
      if(process.env.FH_SHOT) await pg.screenshot({path: path.join(process.env.FH_SHOT, `between-${width}-road.png`)});
      // 2027-01-01 (RELFIX5): Escape leaves the guide, a redraw does not bring it back, the next visit does; it does not follow to the village
      const tip = ()=> pg.evaluate(()=> coachOpen ? coachOpen.tip.id : ''), road = ()=> pg.waitForFunction(()=> coachOpen && coachOpen.tip.id === 'go-tutorial2', null, {timeout: 25000}).then(()=> true, ()=> false);
      await pg.keyboard.press('Escape'); const gone = await tip(); await pg.evaluate(()=> renderPlay()); await pg.waitForTimeout(2500); eq([gone, await tip()], ['', ''], `${width}: Escape leaves the guide, and it stays away on this visit`);
      await tap('#nav3Tabs [data-n3="home"]'); await pg.waitForTimeout(800); await tap('#nav3Tabs [data-n3="road"]'); ok(await road(), `${width}: the next visit has it again`);
      await pg.evaluate(()=> switchTab('home')); await pg.waitForTimeout(700); eq([await tip(), await pg.locator('.coach-tip, .coach-spotlight').count()], ['', 0], `${width}: it does not follow to the village`);
      await tap('#nav3Tabs [data-n3="road"]'); await road();
      await tap('.map-node[data-nodekey="tutorial2"]'); ok(await pg.waitForFunction(()=> coachOpen && coachOpen.tip.id === 'go-tutorial2b', null, {timeout: 8000}).then(()=> true, ()=> false), `${width}: then it points at Fight`); await tap('#cnpFightBtn'); eq(await fight(), ['tutorial', 2], `${width}: two taps there start the second lesson`);
      // 2027-01-01 (TESTDEBT21): the joining leader speaks 1.1 s into the lesson; the words end with it, they stood over the village on a slow runner
      await pg.waitForSelector('#npcPromptOverlay:not([hidden]) #npcPromptOk', {timeout: 20000}); await pg.evaluate(()=>{ hideCoachTip(); endMatch(); switchTab('home'); }); ok(await pg.locator('#npcPromptOverlay:not([hidden])').count() === 0, `${width}: the leader's words end with the lesson`);
      await pg.waitForTimeout(1500); await tap('#homeFightBtn'); eq(await fight(), ['tutorial', 2], `${width}: the village's Fight starts it too`);
      await pg.evaluate(()=>{ hideCoachTip(); endMatch(); saveTutorial2Done(); }); eq(await pg.evaluate(()=>{ const f = homeNextFight(); return [f.map.id, f.node.key]; }), ['m1', '0-1'], `${width}: after both lessons the road's first fight`);
      eq(errs, [], `${width}: no page errors`); await ctx.close(); } }catch(e){ ok(false, 'stopped: ' + String(e && e.stack || e).slice(0, 500)); } finally{ await b.close(); srv.close(); }
  require('./lib/firsthour-walk.js')('hummingbirds', '1366x768', ok, eq);
  console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0);
})();
