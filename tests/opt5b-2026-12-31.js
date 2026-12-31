#!/usr/bin/env node
// 2026-12-31 (package OPT5): the front screen's buttons answer before the game is there. Real clicks, the site's own headers (vercel.json CSP).
//   1. a new player, scripts held back: the form is up, the loading screen is not over it, a press shows as pressed; when the scripts come in,
//      the game is entered under the typed name; Sign in pressed early opens the sign-in window
//   2. the static form says what the app's own form says; a returning player gets no early form and keeps the loading screen
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } else if(process.env.FX_VERBOSE) console.log('  ok ' + m); };
const csp = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'vercel.json'), 'utf8')).headers.flatMap(h=> h.headers).find(h=> h.key === 'Content-Security-Policy').value;
const sleep = ms=> new Promise(r=> setTimeout(r, ms));
const BACK = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_name_chosen_v1','1'); localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}');";
(async()=>{
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  const url = 'http://127.0.0.1:' + S.port + '/index.html';
  async function open(init){
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block'}), pg = await ctx.newPage(), errs = [], gate = {shut: true};
    if(init) await ctx.addInitScript(init); pg.on('pageerror', e=> errs.push(String(e.message).slice(0, 160)));
    await pg.route(/index\.html/, async r=>{ const res = await r.fetch(); r.fulfill({response: res, headers: Object.assign({}, res.headers(), {'content-security-policy': csp})}); });
    await pg.route(/assets\/js\/.*\.js/, async r=>{ while(gate.shut) await sleep(100); r.continue().catch(()=>{}); });
    await pg.goto(url, {waitUntil: 'commit'}); return {ctx, pg, errs, gate};
  }
  const pressed = pg=> pg.evaluate(()=>{ const b = document.querySelector('.bw-pressed'), l = document.getElementById('bwLoader'); return {pressed: b && b.id, loader: !!l && getComputedStyle(l).display !== 'none'}; });
  try{
    { const o = await open(); await o.pg.waitForSelector('#loginSubmitBtn', {timeout: 30000}); await o.pg.fill('#loginNameInput', 'Quill Early');
      const early = await o.pg.textContent('#entranceAuthArea'); await o.pg.click('#loginSubmitBtn', {timeout: 5000});
      const s = await pressed(o.pg); ok(s.pressed === 'loginSubmitBtn' && !s.loader, 'a press before the game is there shows as pressed, nothing over it ' + JSON.stringify(s));
      await o.pg.waitForTimeout(1500); o.gate.shut = false; await o.pg.waitForSelector('#factionScreen:not([hidden])', {timeout: 60000}).catch(()=>{});
      const r = await o.pg.evaluate(()=> ({faction: !document.getElementById('factionScreen').hidden, name: (JSON.parse(localStorage.getItem('bramblewood_arena_profile') || '{}')).name, pressed: !!document.querySelector('.bw-pressed')}));
      ok(r.faction && r.name === 'Quill Early' && !r.pressed && !o.errs.length, 'and is made when the game is in, with the typed name ' + JSON.stringify(r) + o.errs.join('|'));
      // the app's own drawing of the form, for the words
      const own = await o.pg.evaluate(()=>{ const d = document.getElementById('entranceAuthArea'); const keep = myProfile; myProfile = null; renderEntranceAuth(); const t = d.textContent; myProfile = keep; return t; });
      const words = t=> t.replace(/Waking the woods…|🌐[\s\S]*$/g, '').replace(/\s+/g, ' ').trim(); ok(words(early) === words(own), 'the page\'s form says what the game\'s says: ' + words(early).slice(0, 80) + ' | ' + words(own).slice(0, 80)); await o.ctx.close(); }
    { const o = await open(); await o.pg.waitForSelector('#entranceSignInBtn', {timeout: 30000}); await o.pg.click('#entranceSignInBtn'); ok((await pressed(o.pg)).pressed === 'entranceSignInBtn', 'Sign in shows as pressed');
      const before = await o.pg.evaluate(()=> document.querySelectorAll('[role=dialog]:not([hidden])').length); o.gate.shut = false;
      await o.pg.waitForFunction(n=> document.querySelectorAll('[role=dialog]:not([hidden])').length > n, before, {timeout: 60000}).catch(()=>{});
      ok(await o.pg.evaluate(n=> document.querySelectorAll('[role=dialog]:not([hidden])').length > n, before) && !o.errs.length, 'and the sign-in window opens when its code is there ' + o.errs.join('|')); await o.ctx.close(); }
    { const o = await open(BACK); await o.pg.waitForSelector('#bwLoader', {timeout: 30000}); await o.pg.waitForTimeout(1500);
      const r = await o.pg.evaluate(()=> ({form: !!document.getElementById('loginForm'), loader: getComputedStyle(document.getElementById('bwLoader')).display !== 'none'}));
      ok(!r.form && r.loader, 'a returning player: no early form, the loading screen as before ' + JSON.stringify(r)); o.gate.shut = false; await o.pg.waitForFunction(()=> typeof currentTab !== 'undefined' && currentTab === 'home', null, {timeout: 60000}).catch(()=>{}); ok(!o.errs.length, 'no page error ' + o.errs.join('|')); await o.ctx.close(); }
  }catch(e){ ok(false, 'browser run failed: ' + e.message.slice(0, 500)); }
  finally{ await b.close(); S.srv.close(); }
})().then(()=>{ console.log(fail ? `opt5b: ${fail} of ${n} checks failed` : `opt5b: ${n} checks passed`); process.exit(fail ? 1 : 0); });
