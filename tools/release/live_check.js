#!/usr/bin/env node
'use strict';
// 2026-12-11 (STACKS2): the check after a deploy. Opens the live site in headless Chromium and fails when the page's build id is not the one
// version.json names, a console error appears, the home screen is empty or a fight will not start. Idea adapted from gstack's canary (see CREDITS.md).
//   node tools/release/live_check.js [--url https://bramblewood-arena.vercel.app] [--wait 120]    (--wait: seconds to wait for the deploy to go live)
// Exit 0 = pass, 1 = fail. Prints 5 lines. Launch, INIT and the static server come from tools/audit/lib.js, like the tests.
const L = require('../audit/lib');
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const URL_ = String(arg('url', 'https://bramblewood-arena.vercel.app')).replace(/\/+$/, '');
const WAIT = Number(arg('wait', 0));
// the same noise tests/console1-2026-11-19.js ignores: cloud calls and aborted requests
const NOISE = [/Failed to load resource/i, /net::ERR_(FAILED|INTERNET_DISCONNECTED|NAME_NOT_RESOLVED|BLOCKED)/i, /supabase|realtime|websocket|\bauth\b|auth\/v1|AuthApiError|AuthRetryableFetchError/i, /Failed to fetch|NetworkError|Load failed/i];
const noise = s=> NOISE.some(r=> r.test(s));

(async ()=>{
  const res = {}; const errs = [];
  const br = await L.launch();
  try{
    const ctx = await br.newContext({viewport: {width: 390, height: 844}});
    const pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push('page error: ' + String(e && e.message || e).slice(0, 200)));
    pg.on('console', m=>{ if(m.type() === 'error' && !noise(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
    pg.on('dialog', d=> d.dismiss().catch(()=>{}));
    await pg.addInitScript(L.INIT);
    // 1. the stamp the site serves; optionally wait for the deploy
    let want = null;
    for(let t = 0; ; t += 10){
      try{ const r = await ctx.request.get(URL_ + '/version.json?live=' + Date.now(), {headers: {'Cache-Control': 'no-cache'}, timeout: 20000}); want = r.ok() ? (await r.json()).build : null; }catch(e){ want = null; }
      if(want || t >= WAIT) break; await new Promise(r=> setTimeout(r, 10000));
    }
    if(!want) throw new Error('version.json not reachable at ' + URL_);
    // 2. boot: the page's own build id
    await pg.goto(URL_ + '/', {waitUntil: 'load', timeout: 90000});
    await pg.waitForFunction("typeof startConquestMatch === 'function' && typeof BUILD_ID !== 'undefined'", null, {timeout: 90000});
    const got = await pg.evaluate('BUILD_ID');
    res.build = got === want ? 'ok ' + got : 'MISMATCH page ' + got + ' vs version.json ' + want;
    // 3. home screen: something is drawn
    await pg.waitForTimeout(1500);
    const txt = await pg.evaluate("document.body.innerText.trim().length");
    res.home = txt > 50 ? 'ok (' + txt + ' characters of text)' : 'EMPTY (' + txt + ' characters)';
    // 4. one quick fight: Map 1 node 0-4, as tests/bugs1-2026-12-09.js starts it
    try{
      await pg.evaluate("startConquestMatch('m1', '0-4', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'})");
      await pg.waitForFunction("typeof matchState !== 'undefined' && matchState && matchState.players && document.querySelector('.battlefield')", null, {timeout: 60000});
      res.fight = 'ok (board drawn)';
    }catch(e){ res.fight = 'DID NOT START: ' + String(e.message).split('\n')[0].slice(0, 100); }
    await pg.waitForTimeout(1000);
    res.console = errs.length ? errs.length + ' error(s): ' + errs[0] : 'ok (no errors beyond known cloud noise)';
  }catch(e){ res.error = String(e.message).split('\n')[0].slice(0, 160); }
  finally{ await br.close(); }
  const keys = ['build', 'home', 'fight', 'console'];
  const bad = !!res.error || keys.some(k=> !res[k] || !/^ok/.test(res[k]));
  console.log(`live check ${bad ? 'FAIL' : 'PASS'}: ${URL_}`);
  if(res.error) console.log('  error: ' + res.error);
  keys.forEach(k=> { if(!res.error || res[k]) console.log('  ' + k + ': ' + res[k]); });
  process.exit(bad ? 1 : 0);
})();
