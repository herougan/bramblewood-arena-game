#!/usr/bin/env node
// Package OPT18 (2026-12-31): the database library (218 KB, 52 sent) is no part of a guest's start. In the built page: it comes by itself after the first screen; a device that holds a sign-in has it with the page;
// blocked, the game goes on as a guest; the sign-in button waits for it instead of giving up.
'use strict';
const L = require('../tools/audit/lib.js'); let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c) bad++; console.log((c ? '  ok ' : '  x ') + m); };
(async()=>{ const S = await L.serve(), b = await L.launch();
  const open = async (init, shut)=>{ const cx = await b.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block'}), pg = await cx.newPage(), errs = [], gate = {shut, sheets: []}; pg.on('request', r=>{ const m = /emoji\/\w+-atlas-(\d)/.exec(r.url()); if(m) gate.sheets.push(m[1]); }); pg.on('pageerror', e=> errs.push(String(e.message).slice(0, 160)));
    if(init) await cx.addInitScript(init); await pg.route(/assets\/js\/lib-cloud\./, async r=>{ if(gate.shut === 'gone') return r.abort(); while(gate.shut) await new Promise(x=> setTimeout(x, 50)); r.continue().catch(()=>{}); });
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'domcontentloaded'}); await pg.waitForFunction("typeof cloudInitPromise !== 'undefined' && cloudInitPromise && !document.getElementById('bwLoader')", null, {timeout: 60000}); return {cx, pg, errs, gate}; };
  try{
    { const o = await open('', true); ok(await o.pg.evaluate("typeof supabase === 'undefined' && !sbClient"), 'a guest: the game stands without it'); await o.pg.waitForTimeout(3000); ok(o.gate.sheets.join() === '0', 'the first screen reads one sheet of symbols (OPT19): ' + o.gate.sheets);
      await o.pg.evaluate("window.__t = 0; cloudLib().then(()=>{ __t = sbClient ? 2 : 1; }); 0"); o.gate.shut = false; await o.pg.waitForFunction('window.__t', null, {timeout: 30000}); ok(await o.pg.evaluate('__t') === 2, 'whoever waited for it (the sign-in button) finds the connection made');
      await o.pg.waitForFunction('ui12CloudInitDone', null, {timeout: 30000}); ok(!o.errs.length, 'no page error ' + o.errs.join(' | ')); await o.cx.close(); }
    { const o = await open("localStorage.setItem('sb-xjctfwobcsyiztecutrb-auth-token', '{}')", false); ok(await o.pg.evaluate("[...document.scripts].findIndex(s=> /lib-cloud/.test(s.src)) < [...document.scripts].findIndex(s=> s.id === 'bwAppBlock') && [...document.scripts].some(s=> /lib-cloud/.test(s.src)) && !!sbClient"), 'a device with a sign-in: with the page, ahead of the app'); ok(!o.errs.length, 'no page error ' + o.errs.join(' | ')); await o.cx.close(); }
    { const o = await open('', 'gone'); await o.pg.waitForFunction('ui12CloudInitDone', null, {timeout: 30000}); ok(await o.pg.evaluate("!sbClient && !isSignedIn()") && !o.errs.length, 'it never comes: the game goes on as a guest ' + o.errs.join(' | ')); await o.cx.close(); }
  } finally { await b.close(); S.srv.close(); }
  console.log(`opt18: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0); })().catch(e=>{ console.error('opt18:', e); process.exit(1); });
