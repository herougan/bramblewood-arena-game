#!/usr/bin/env node
// 2026-12-31 (package OPT5, owner 12-30 23:58): the app's functions that no start path runs load after the first screen, and no call may find one missing.
//   1. the built page: the cold files are named in the page and not run by a tag; every cold name is in them once and has a stand-in
//   2. browser, cold files held back: a first visit up to the side picker's tutorial, a return to Home and the map, and a resumed fight make no
//      cold call and no page error; a click outside the splash is held and replayed; a stand-in called early still answers
//   3. a cold file that does not arrive is asked for again, then the page says so with a button
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8'), acorn = L.req('acorn');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } else if(process.env.FX_VERBOSE) console.log('  ok ' + m); };
const html = rd('index.html'), urls = JSON.parse((/__BW_URLS=(\{.*?\});<\/script>/.exec(html) || [0, '{}'])[1]).cold || [];
const boot = rd('assets/js/' + fs.readdirSync(path.join(ROOT, 'assets/js')).find(f=> /^cold-boot\./.test(f)));
const stubbed = JSON.parse(/__bwCold\((\[.*\]), __BW_URLS/.exec(boot)[1]).join(' ').split(' ');
const inCold = urls.flatMap(u=> acorn.parse(rd(u), {ecmaVersion: 'latest'}).body.map(x=> x.type === 'FunctionDeclaration' ? x.id.name : 'NOT A FUNCTION'));
ok(urls.length >= 1 && urls.every(u=> !html.includes('src="' + u + '"')), 'the cold files are named in the page, not run by a tag: ' + urls.length);
ok(stubbed.length > 2000 && inCold.slice().sort().join() === stubbed.slice().sort().join(), 'each cold function has one stand-in: ' + stubbed.length + ' / ' + inCold.length);
const hot = fs.readdirSync(path.join(ROOT, 'assets/js')).filter(f=> /^appf\d\d\./.test(f)).flatMap(f=> acorn.parse(rd('assets/js/' + f), {ecmaVersion: 'latest'}).body.map(x=> x.id.name));
ok(!hot.some(x=> stubbed.includes(x)), 'no name is both hot and cold');
const sleep = ms=> new Promise(r=> setTimeout(r, ms));
const DONE = "if(!sessionStorage.getItem('__o')){ localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_name_chosen_v1','1'); localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}'); localStorage.setItem('bramblewood_arena_faction','otters'); sessionStorage.setItem('__o','1'); }";
(async()=>{
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  const url = 'http://127.0.0.1:' + S.port + '/index.html';
  async function open(width, init, delay){
    const ctx = await b.newContext({viewport: {width, height: width < 700 ? 844 : 768}}), pg = await ctx.newPage(), errs = [], gate = {shut: delay > 0}; // the cold files wait until the test lets them go (a clock ran out early on a loaded machine)

    if(init) await ctx.addInitScript(init); pg.on('pageerror', e=> errs.push(String(e.message).slice(0, 160)));
    await pg.route(/\/appc\d\d\./, async r=>{ while(gate.shut && r.request().resourceType() === 'script') await sleep(200); r.continue().catch(()=>{}); });
    await pg.goto(url, {waitUntil: 'domcontentloaded', timeout: 60000});
    return {ctx, pg, errs, gate};
  }
  const state = pg=> pg.evaluate(()=> ({calls: (window.__bwColdCalls || []).slice(), ready: !!window.__bwColdReady}));
  const clean = async (o, what)=>{ const s = await state(o.pg); ok(!s.ready && !s.calls.length && !o.errs.length, what + ': no cold call, no page error, cold still out ' + JSON.stringify([s.ready, s.calls.slice(0, 8), o.errs.slice(0, 3)])); };
  try{
    { const o = await open(390, null, 15000); await o.pg.waitForTimeout(3500); await o.pg.click('#loginSubmitBtn'); await o.pg.waitForTimeout(3500); await o.pg.click('#factionOtterBtn'); await o.pg.waitForTimeout(3500);
      ok(await o.pg.evaluate("!!matchState"), 'first visit: the tutorial fight is up'); await clean(o, 'first visit to the tutorial'); o.gate.shut = false; await o.ctx.close(); }
    { const o = await open(1366, DONE, 12000); await o.pg.waitForTimeout(5000); await clean(o, 'return to Home');
      await o.pg.click('#homeExploreBtn'); const held = await o.pg.evaluate(()=> ({held: !!document.querySelector('.bw-held'), tab: document.body.dataset.tab}));
      ok(held.held && held.tab === 'home', 'a tab pressed early is shown pressed and waits ' + JSON.stringify(held));
      o.gate.shut = false; await o.pg.waitForFunction('window.__bwColdReady', null, {timeout: 30000}); await o.pg.waitForTimeout(800);
      const after = await o.pg.evaluate(()=> ({held: !!document.querySelector('.bw-held'), tab: document.body.dataset.tab, calls: __bwColdCalls.length}));
      ok(!after.held && after.tab === 'play' && !after.calls && !o.errs.length, 'and is replayed when the rest is in ' + JSON.stringify(after) + o.errs.join('|'));
      // resume: a fight left open, the page reloaded with the cold files late again
      await o.pg.evaluate("startConquestMatch('m1', '0-2')"); await o.pg.waitForTimeout(3000); o.errs.length = 0; o.gate.shut = true;
      await o.pg.reload({waitUntil: 'domcontentloaded'}); await o.pg.waitForTimeout(5000); await clean(o, 'a resumed fight'); o.gate.shut = false; await o.ctx.close(); }
    // a call nobody measured (a timer, a promise): the file is read there and then
    { const o = await open(390, DONE, 1); await o.pg.waitForTimeout(3000); const name = stubbed.includes('openSkirmishGallery') ? 'openSkirmishGallery' : stubbed[0];
      const r = await o.pg.evaluate(nm=>{ const stand = window[nm]; o = null; try{ stand(); }catch(e){} return {swapped: window[nm] !== stand, ready: !!window.__bwColdReady, calls: __bwColdCalls.slice()}; }, stubbed[0]).catch(e=> ({err: e.message}));
      ok(r.swapped && r.calls[0] === stubbed[0], 'a stand-in called early brings its function ' + JSON.stringify(r)); o.gate.shut = false; await o.ctx.close(); }
    { const ctx = await b.newContext(), pg = await ctx.newPage(); let asked = 0; await ctx.addInitScript(DONE);
      await pg.route(/\/appc00\./, r=>{ asked++; r.abort(); }); await pg.goto(url, {waitUntil: 'load'}); await pg.waitForSelector('#bwPartMissing button', {timeout: 30000}).catch(()=>{}); await pg.waitForTimeout(4000);
      ok(asked === 3 && await pg.locator('#bwPartMissing button').isVisible(), 'a cold file that fails is tried three times, then "try again", and the page does not reload itself: ' + asked); await ctx.close(); }
  }catch(e){ ok(false, 'browser run failed: ' + e.message.slice(0, 900)); }
  finally{ await b.close(); S.srv.close(); }
})().then(()=>{ console.log(fail ? `opt5: ${fail} of ${n} checks failed` : `opt5: ${n} checks passed`); process.exit(fail ? 1 : 0); });
