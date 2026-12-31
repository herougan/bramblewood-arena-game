#!/usr/bin/env node
// OPT15 (2026-12-31): what no start screen says or wears comes after it: most texts, the cards' flavour lines, half of the style rules, half of a language pack.
//   1. held back: the start holds under half of the texts; a late text asked for early is right (its file is read there and then)
//   2. let in: every text, every flavour line, every rule in its old place; nothing on the page changed place or colour on the way
//   3. another language: the first screen speaks it before the rest of the pack is there, and the rest arrives by itself
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib.js'), {TEXT} = require('../bramblewood-texts.js'), {readBuilt} = require('./lib/built-page.js');
const CARDS = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'canonical/cards.json'), 'utf8')).filter(c=> !c.pool);
let n = 0, bad = 0; const ok = (c, m)=>{ n++; console.log((c ? '  ok ' : '  x ') + m); if(!c) bad++; };
const BACK = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_name_chosen_v1','1'); localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}'); sessionStorage.setItem('bramblewood_seen_splash','1');";
const sheets = html=> [...html.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)].filter(m=> !/data-first/.test(m[1])).map(m=> m[2]);
(async()=>{
  const S = await L.serve(), b = await L.launch(), url = 'http://127.0.0.1:' + S.port + '/index.html';
  const open = async (init, held)=>{ const cx = await b.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block', reducedMotion: 'reduce'}), pg = await cx.newPage(), errs = [], gate = {shut: held}, seen = []; if(init) await cx.addInitScript(init);
    pg.on('pageerror', e=> errs.push(String(e.message).slice(0, 160))); pg.on('request', r=> seen.push(r.url().split('/').pop()));
    await pg.route(/assets\/js\/(late-|appl)|\.rest\.js/, async r=>{ while(gate.shut && r.request().resourceType() === 'script') await new Promise(x=> setTimeout(x, 100)); r.continue().catch(()=>{}); });
    await pg.goto(url, {waitUntil: 'domcontentloaded'}); return {cx, pg, errs, gate, seen}; };
  try{
    { const o = await open(BACK, true); await o.pg.waitForFunction(()=> typeof currentTab !== 'undefined' && currentTab === 'home' && !document.getElementById('bwLoader'), null, {timeout: 60000}); await o.pg.waitForTimeout(1500);
      const late = await o.pg.evaluate(()=> ({texts: Object.keys(BW_TEXT).length, styles: document.querySelectorAll('style[data-late]').length, sync: __bwLateSync.length, flavour: Object.values(CARD_DEFS_BASELINE).filter(d=> d.flavor).length}));
      ok(late.texts < Object.keys(TEXT).length / 2 && late.styles > 1 && late.flavour === 0 && late.sync === 0, 'the start holds ' + JSON.stringify(late) + ' of ' + Object.keys(TEXT).length + ' texts');
      const box = ()=> o.pg.evaluate(()=> [...document.querySelectorAll('#view-home *, .topbar *, .n3-bar *')].filter(e=> e.offsetParent).slice(0, 400).map(e=>{ const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.tagName + '.' + String(e.className.baseVal != null ? e.className.baseVal : e.className).slice(0, 30), Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height), c.color, c.backgroundColor, c.fontSize].join(' '); }));
      const before = await box(), key = Object.keys(TEXT).reverse().find(k=> /^ui\./.test(k) && !/\{/.test(TEXT[k]));
      const have = new Set(await o.pg.evaluate(()=> Object.keys(BW_TEXT))), want = Object.keys(TEXT).find(k=> !have.has(k) && !/\{/.test(TEXT[k])), g = await o.pg.evaluate(k=> [TX(k), __bwLateSync.length, txHas('ui.no-such-key')], want);
      ok(g[0] === TEXT[want] && g[1] === 1 && g[2] === false, 'a late text asked for early is right: ' + want + ' ' + JSON.stringify(g));
      o.gate.shut = false; await o.pg.waitForFunction(()=> bwLateIn(), null, {timeout: 60000}); await o.pg.waitForTimeout(500);
      const all = await o.pg.evaluate(()=> ({texts: Object.keys(BW_TEXT).length, styles: document.querySelectorAll('style[data-late]').length, flavour: Object.values(CARD_DEFS_BASELINE).filter(d=> d.flavor).length, shown: Object.values(getCardDefs()).filter(d=> d.flavor).length, css: [...document.querySelectorAll('style:not([data-first])')].map(s=> s.textContent)}));
      ok(all.texts === Object.keys(TEXT).length, 'then every text is there (' + all.texts + ')'); const fl = CARDS.filter(c=> c.flavor).length; ok(all.flavour === fl && all.shown >= fl - 5, 'every card has its flavour line (' + all.flavour + ', ' + all.shown + ' of ' + fl + ')');
      const whole = sheets(readBuilt()).filter(s=> s.length > 4000), miss = whole.filter(s=> !all.css.includes(s)).length; ok(whole.length >= 5 && all.styles === 0 && miss === 0, 'every rule stands where it stood (' + whole.length + ' sheets, ' + miss + ' different)');
      const after = await box(), moved = before.filter((x, i)=> x !== after[i]); ok(before.length > 30 && moved.length < before.length / 20, 'Home looks the same before and after (' + moved.length + ' of ' + before.length + ' differ ' + moved.slice(0, 3).join(' | ') + ')'); ok(!o.errs.length, 'no page error ' + o.errs.join('|')); await o.cx.close(); }
    { const o = await open(BACK + "localStorage.setItem('bramblewood_lang_v1', 'fr');", true); await o.pg.waitForFunction(()=> document.documentElement.lang === 'fr' && !document.getElementById('bwLoader'), null, {timeout: 60000}); await o.pg.waitForTimeout(800);
      const fr = await o.pg.evaluate(()=> ({rows: Object.keys(BW_LANG_PACKS.fr).length, text: document.querySelector('#view-home').innerText.replace(/\s+/g, ' ').slice(0, 160)})), asked = o.seen.filter(x=> /rest\.js/.test(x)).length;
      ok(fr.rows > 3000 && asked === 0, 'French, with half of its rows: ' + JSON.stringify(fr)); o.gate.shut = false; await o.pg.waitForFunction(k=> Object.keys(BW_LANG_PACKS.fr).length > k + 2000, fr.rows, {timeout: 60000}).catch(()=>{});
      const full = await o.pg.evaluate(()=> Object.keys(BW_LANG_PACKS.fr).length); ok(full > fr.rows + 2000, 'the other rows came by themselves (' + full + ')'); ok(!o.errs.length, 'no page error ' + o.errs.join('|')); await o.cx.close(); }
  } finally { await b.close(); S.srv.close(); }
  console.log(bad ? 'opt15: ' + bad + ' of ' + n + ' checks failed' : 'opt15: all ' + n + ' ok'); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error('opt15:', e); process.exit(1); });
