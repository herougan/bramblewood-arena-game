#!/usr/bin/env node
// 2026-12-31 (package OPT5 B2): parts of the engine block are read after the loading screen (tools/build/late.js), or on first touch by a
// synchronous read. The site's own headers (vercel.json CSP), real clicks.
//   1. a normal start (new player, returning player) reads nothing synchronously, and the late files arrive by themselves
//   2. the late files held back: a click, a timer and a save each get the right answer at once; asked once again when lost
//   3. held back for 3 s, a fight asked for with a click waits with the page alive and then starts
//   4. never to be had: the note, and nothing more is written over the save
//   5. closing the page reads nothing; with the service worker in charge and no network the read still works; the page from a file has all of it
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } else if(process.env.FX_VERBOSE) console.log('  ok ' + m); };
const csp = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'vercel.json'), 'utf8')).headers.flatMap(h=> h.headers).find(h=> h.key === 'Content-Security-Policy').value;
const sleep = ms=> new Promise(r=> setTimeout(r, ms));
const BACK = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_name_chosen_v1','1'); localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}');";
// the page's own handlers for the net: a click, a timer and a save that each need a late part
// 2027-01-01 (EXFX2): the timer starts at DOMContentLoaded: where the page's load is slower than its loading screen, a late file's held <script> is already in the page and the load event never comes, so nobody asked
const PROBE = `window.__got = {}; window.__ask = {
  engine: ()=> Object.keys(makeSimEngine(getCardDefs(), seededRng(5), {recordEvents:false})).length > 3 ? 'function' : 'empty',
  fx: ()=> typeof SkillFX.burst, hash: ()=> String(BramblewoodAutobattle.hashStr('otter')),
  // the app's own late functions: a value handed back, an exception as thrown, and a write to the hero's save
  app: ()=> abHeartsHTML({hp: 2}), err: ()=> { try{ abHeartsHTML(null); return 'no throw'; }catch(x){ return x.constructor.name + ' ' + x.message; } },
  hero: ()=>{ const before = localStorage.getItem(HERO_KEY); heroGainXp(100, 'test', 'materia'); return JSON.stringify([before, localStorage.getItem(HERO_KEY)]); } };
addEventListener('click', e=>{ if(e.isTrusted && window.__clickAsk){ const k = window.__clickAsk; window.__clickAsk = null; try{ __got.click = __ask[k](); }catch(x){ __got.click = 'threw ' + x.message; } } });
addEventListener('DOMContentLoaded', ()=> setTimeout(()=>{ if(!window.__timerAsk) return; try{ __got.timer = __ask.fx(); }catch(x){ __got.timer = 'threw ' + x.message; }
  try{ localStorage.setItem('opt5c_save', __ask.hash()); __got.save = localStorage.getItem('opt5c_save'); }catch(x){ __got.save = 'threw ' + x.message; } }, 1500));`;
// 2026-12-31: seen hanging for half an hour on a loaded machine (evaluate and click have no time limit of their own): the whole file gets one
setTimeout(()=>{ console.log('  x opt5c did not finish in 4 minutes, after check ' + n + '\nopt5c: timed out'); process.exit(1); }, 240000).unref();
(async()=>{
  const late = fs.readdirSync(path.join(L.ROOT, 'assets/js')).filter(f=> /^late-/.test(f));
  const appl = fs.readdirSync(path.join(L.ROOT, 'assets/js')).filter(f=> /^appl/.test(f));
  ok(late.length === 9 && appl.length === 5 /* OPT15, OPT17, OPT21 */, 'nine late files of the page, five of the app ' + late.concat(appl).join(' '));
  // the stand-in by itself (late_boot.js in a bare page): the same this and arguments reach the function, its return and its exception come back
  { const vm = require('vm'), w = {addEventListener(){}, location: {protocol: 'http:'}, performance: {now: ()=> 0}}; let read = 0; const c = vm.createContext(w); w.window = w;
    w.XMLHttpRequest = function(){ this.open = ()=>{}; this.send = ()=>{ read++; this.status = 200; this.responseText = "function f(a, b){ if(a === 0) throw new TypeError('zero'); return [this && this.tag, a, b, arguments.length]; }\n__bwLateIn.x = 1;"; }; };
    w.document = {createElement: ()=> ({}), head: {appendChild: el=> vm.runInContext(el.textContent, c)}};
    vm.runInContext(fs.readFileSync(path.join(L.ROOT, 'tools/build/late_boot.js'), 'utf8') + "; __bwLate({x: 'u'}, {x: 'f'}, {});", c);
    const held = w.f, r = JSON.stringify(held.call({tag: 'me'}, 1, 'two', 3)), again = JSON.stringify(held.apply({tag: 'you'}, [4]));
    let e; try{ held(0); }catch(x){ e = x.constructor.name + ' ' + x.message; }
    ok(r === '["me",1,"two",3]' && again === '["you",4,null,1]' && e === 'TypeError zero' && read === 1, 'the stand-in: this, arguments, return and exception as the function itself, one read ' + r + ' ' + again + ' ' + e + ' ' + read); }
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  const url = 'http://127.0.0.1:' + S.port + '/index.html';
  // how: 'go' served as they are; 'held' a <script> for a late file never comes (a synchronous read is served); 'dead' nothing comes; {wait}, {once}
  async function open(how, init, o){
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, serviceWorkers: (o && o.sw) ? 'allow' : 'block'}), pg = await ctx.newPage(), errs = [], seen = [], gate = {shut: true};
    await ctx.addInitScript(PROBE); if(init) await ctx.addInitScript(init); pg.on('pageerror', e=> errs.push(String(e.message).slice(0, 160)));
    if(!(o && o.sw)){
      await pg.route(/index\.html/, async r=>{ const res = await r.fetch(); r.fulfill({response: res, headers: Object.assign({}, res.headers(), {'content-security-policy': csp})}); });
      await pg.route(/assets\/js\/(late-|appl)/, async r=>{ const tag = r.request().resourceType() === 'script'; seen.push((tag ? 'tag ' : 'read ') + r.request().url().split('/').pop());
        if(how === 'dead') return r.abort();
        if(how === 'once' && !/\?r=/.test(r.request().url())) return r.fulfill({status: 404, body: 'NOT_FOUND'});
        if(how === 'held' && tag) return; if(how === 'slow' && tag){ while(gate.shut) await sleep(100); } r.continue().catch(()=>{}); });
    }
    await pg.goto(url, {waitUntil: 'domcontentloaded'}); return {ctx, pg, errs, seen, gate};
  }
  const state = pg=> pg.evaluate(()=> ({sync: window.__bwLateSync.length, who: window.__bwLateSync.slice(0, 5), in: window.bwLateIn(), got: window.__got, missing: !!window.__bwMissing, note: !!document.getElementById('bwPartMissing')}));
  try{
    for(const [name, init] of [['new player', null], ['returning player', BACK]]){
      const o = await open('go', init); await o.pg.waitForFunction(()=> window.bwLateIn && window.bwLateIn() && window.FX && window.FX.H, null, {timeout: 60000}).catch(()=>{});
      const s = await state(o.pg); ok(s.in && s.sync === 0 && !s.missing && !o.errs.length, name + ': no synchronous read, the late files are in ' + JSON.stringify(s) + o.errs.join('|')); await o.ctx.close(); }
    for(const how of ['held', 'once']){
      const o = await open(how, BACK + 'window.__timerAsk = 1;'); await o.pg.waitForFunction(()=> window.__got.save !== undefined, null, {timeout: 60000}).catch(()=>{});
      await o.pg.evaluate(()=> window.__clickAsk = 'engine'); await o.pg.mouse.click(5, 5); await o.pg.waitForTimeout(300);
      const s = await state(o.pg); ok(s.got.click === 'function' && s.got.timer === 'function' && /^\d+$/.test(s.got.save) && !s.missing && !o.errs.length, how + ': a click, a timer and a save get their answer ' + JSON.stringify(s) + o.errs.join('|'));
      ok(how === 'once' ? o.seen.some(x=> /\?r=/.test(x)) : s.sync >= 2, how + ': ' + (how === 'once' ? 'a lost file is asked once more' : 'the reads are listed') + ' ' + o.seen.join(' ')); await o.ctx.close(); }
    { // the app's own late functions, met by a click: with them in, and with them never arriving
      const HERO = BACK + "if(!sessionStorage.h){ sessionStorage.h = 1; localStorage.setItem('bramblewood_hero_v1', JSON.stringify({people: 'legion', xp: 5000, alloc: {atk: 0, hp: 0, speed: 0}, picks: {}})); }";
      const out = {};
      for(const how of ['go', 'held']){
        const o = await open(how, HERO); await o.pg.waitForFunction(()=> typeof currentTab !== 'undefined' && currentTab === 'home' && !document.getElementById('bwLoader'), null, {timeout: 60000});
        if(how === 'go') await o.pg.waitForFunction(()=> window.bwLateIn(), null, {timeout: 60000});
        out[how] = {}; for(const k of ['app', 'err', 'hero']){ await o.pg.evaluate(k=> window.__clickAsk = k, k); await o.pg.mouse.click(5, 5); await o.pg.waitForTimeout(200); out[how][k] = await o.pg.evaluate(()=> __got.click); }
        const s = await state(o.pg); out[how].sync = s.sync; out[how].names = await o.pg.evaluate(()=> __bwLateSync.map(x=> x.split(' ').slice(0, 2).join(':')).join(' ')); ok(!o.errs.length && !s.missing, how + ': no error ' + o.errs.join('|')); await o.ctx.close(); }
      const g = out.go, h = out.held, hero = x=> JSON.parse(x).map(v=> JSON.parse(v));
      ok(g.sync === 0 && h.sync >= 1, 'read synchronously only when they are not in ' + g.sync + ' ' + h.sync + ' ' + g.names);
      ok(g.app === h.app && /ab-hearts/.test(h.app), 'the same value handed back');
      ok(g.err === h.err && /TypeError/.test(h.err), 'the same exception: ' + h.err);
      const [gb, ga] = hero(g.hero), [hb, ha] = hero(h.hero); ok(hb.xp === 5000 && ha.xp === 5100 && JSON.stringify(ha) === JSON.stringify(ga), 'a real hero save through the net: the same before and after as with the files in ' + h.hero.slice(0, 200));
      const o = await open('dead', HERO); await o.pg.waitForTimeout(5000); const was = await o.pg.evaluate(()=> localStorage.getItem('bramblewood_hero_v1'));
      await o.pg.evaluate(()=> window.__clickAsk = 'hero'); await o.pg.mouse.click(5, 5); await o.pg.waitForTimeout(500);
      const now = await o.pg.evaluate(()=> [localStorage.getItem('bramblewood_hero_v1'), __got.click, !!window.__bwMissing]);
      ok(was && now[0] === was && /^threw/.test(now[1]) && now[2], 'never to be had: the hero is as it was ' + JSON.stringify([was === now[0], now[1], now[2]])); await o.ctx.close(); }
    { const o = await open('slow', BACK); await o.pg.waitForFunction(()=> typeof currentTab !== 'undefined' && currentTab === 'home' && !document.getElementById('bwLoader'), null, {timeout: 60000});
      await o.pg.evaluate(()=> addEventListener('click', ()=> startTutorialMatch(1, null, {adminTest: true}), {once: true})); await o.pg.mouse.click(5, 5); await o.pg.waitForTimeout(3000);
      const mid = await o.pg.evaluate(()=> ({match: !!matchState, sync: __bwLateSync.length})); ok(!mid.match && mid.sync === 0, 'a fight asked for early waits, nothing read synchronously ' + JSON.stringify(mid));
      o.gate.shut = false; await o.pg.waitForFunction(()=> !!matchState, null, {timeout: 60000}).catch(()=>{});
      const end = await o.pg.evaluate(()=> ({match: !!matchState, sync: __bwLateSync.length, in: bwLateIn(), tab: currentTab, toast: (document.querySelector('.toast, #toast') || {}).textContent})); ok(end.match && !o.errs.length, 'and starts when the engine and the first app part are in ' + JSON.stringify(end) + await o.pg.evaluate(()=> __bwLateSync.map(x=> x.split(' ').slice(0, 2).join(':')).join(' ')) + o.errs.join('|') + o.seen.join(' ')); await o.ctx.close(); }
    { const o = await open('dead', BACK + "if(!sessionStorage.s){ sessionStorage.s = 1; localStorage.setItem('opt5c_keep','before'); }"); await o.pg.waitForTimeout(4000);
      const before = await o.pg.evaluate(()=> ({note: !!document.getElementById('bwPartMissing'), keys: JSON.stringify(Object.entries(localStorage).sort())}));
      ok(!before.note, 'lost files nobody needs: no note');
      await o.pg.evaluate(()=> window.__clickAsk = 'engine'); await o.pg.mouse.click(5, 5); await o.pg.waitForTimeout(500);
      await o.pg.evaluate(()=> addEventListener('pointerup', ()=>{ localStorage.setItem('opt5c_keep', 'after'); localStorage.removeItem('bramblewood_arena_profile'); fetch('/x', {method: 'POST'}).then(()=> __got.post = 'sent', ()=> __got.post = 'refused'); }, {once: true}));
      await o.pg.mouse.down(); await o.pg.mouse.up(); await o.pg.waitForTimeout(500);
      const s = await state(o.pg), kept = await o.pg.evaluate(()=> [localStorage.getItem('opt5c_keep'), !!localStorage.getItem('bramblewood_arena_profile')]);
      ok(/^threw/.test(s.got.click) && s.note && s.missing, 'a lost file somebody needs: the note ' + JSON.stringify(s));
      ok(kept[0] === 'before' && kept[1] && s.got.post === 'refused', 'and nothing is written or sent from then on ' + JSON.stringify([kept, s.got.post])); await o.ctx.close(); }
    { const o = await open('held', BACK); await o.pg.waitForFunction(()=> typeof currentTab !== 'undefined' && !document.getElementById('bwLoader'), null, {timeout: 60000});
      await o.pg.evaluate(()=> addEventListener('pagehide', ()=> sessionStorage.setItem('opt5c_hide', String(__bwLateSync.length))));
      await o.pg.goto('http://127.0.0.1:' + S.port + '/version.json'); const h = await o.pg.evaluate(()=> sessionStorage.getItem('opt5c_hide')); ok(h === '0', 'closing the page reads nothing (' + h + ')'); await o.ctx.close(); }
    { const o = await open('go', BACK, {sw: true}); await o.pg.evaluate(async()=>{ await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await o.pg.waitForTimeout(6000);
      await o.pg.reload({waitUntil: 'domcontentloaded'}); await o.pg.waitForFunction(()=> !!navigator.serviceWorker.controller && window.bwLateAll); await o.ctx.setOffline(true);
      const r = await o.pg.evaluate(()=>{ try{ const x = new XMLHttpRequest(); const u = [...document.querySelectorAll('#bwLateBoot')][0].textContent.match(/assets\/js\/late-engine\.[0-9a-f]+\.js/)[0]; x.open('GET', u, false); x.send(); return x.status + ' ' + x.responseText.length; }catch(e){ return 'threw ' + e.message; } });
      ok(/^200 \d{5,}/.test(r), 'the synchronous read with the service worker in charge and no network: ' + r); await o.ctx.close(); }
    { const ctx = await b.newContext(), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e.message).slice(0, 160)));
      await pg.goto('file://' + path.join(L.ROOT, 'index.html'), {waitUntil: 'load', timeout: 90000}); await pg.waitForTimeout(1500);
      const r = await pg.evaluate(()=> ({in: window.bwLateIn(), sync: __bwLateSync.length, engine: String(makeSimEngine).length > 100000}));
      ok(r.in && r.sync === 0 && r.engine && !errs.length, 'opened from a file: all of it with the page ' + JSON.stringify(r) + errs.join('|')); await ctx.close(); }
  }catch(e){ ok(false, 'browser run failed: ' + e.message.slice(0, 500)); }
  finally{ await b.close(); S.srv.close(); }
})().then(()=>{ console.log(fail ? `opt5c: ${fail} of ${n} checks failed` : `opt5c: ${n} checks passed`); process.exit(fail ? 1 : 0); });
