#!/usr/bin/env node
// 2027-01-01 (package LOADFIX1, owner 14:09: "Part of the game did not load." on every visit, his account only): a start that reads a late file before the app's own script has run.
// 1. it works: no late constant needs one of the app's; 2. a late file that fails once: the page starts over with every file as a plain tag and plays; 3. one that is never there: the note, no reload without end.
'use strict';
const L = require('../tools/modesweep/lib');
let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c){ bad++; console.log('  FAIL ' + m); } };
(async()=>{
  const {chromium} = L.pwLib(), br = await chromium.launch({args: ['--no-sandbox']}), s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`;
  const html = await (await fetch(url)).text() /* as it is sent: the runner's own read joins the files */, at = html.search(/<script[^>]*src="assets\/js\/app\.[0-9a-f]+\.js"/); ok(at > 0, 'the app\'s tag is found');
  const urls = JSON.parse(/__bwLate\((\{"[^}]*\}),/.exec(html)[1]);
  // the order a real start can ask in: a late function (its words, styles and constants first), any of the four files
  const early = ['appl03', 'appl00', 'appl01', 'appl02'].map(p=> `try{bwLate('${p}')}catch(e){window.__early=(window.__early||'')+' ${p}: '+e.message}`).join(';');
  // 2027-01-01 (TESTDEBT21): every late file (the engine's, the screens', the Expedition's too), last one first, before the app and at moments of its own first run (the whole list, at 20 points: once by hand, all well)
  const appU = /src="(assets\/js\/app\.[0-9a-f]+\.js)"/.exec(html)[1], app = await (await fetch(url.replace('index.html', appU))).text(), body = require('../tools/audit/lib').req('acorn').parse(app, {ecmaVersion: 'latest'}).body;
  const every = ';' + Object.keys(urls).reverse().map(p=> `try{bwLate('${p}')}catch(e){window.__early=(window.__early||'')+' ${p}: '+e.message}`).join(';') + ';';
  async function visit({inject, moment, broken, gone404, times = 1e9}){ const cx = await br.newContext({viewport: {width: 390, height: 844}}), pg = await cx.newPage(); let gone = 0, loads = 0;
    await pg.route(u=> /\/(index\.html)?(\?.*)?$/.test(u.href.replace(url.replace('index.html', ''), '/')), r=>{ loads++; return r.fulfill({status: 200, contentType: 'text/html', body: inject ? html.slice(0, at) + '<script>' + inject + '</script>' + html.slice(at) : html}); });
    const errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 120)));
    if(moment) await pg.route('**/' + appU + '*', r=>{ const at = body[Math.floor(body.length*moment)].start; return r.fulfill({status: 200, contentType: 'text/javascript', body: app.slice(0, at) + every + app.slice(at)}); });
    if(broken) await pg.route('**/' + urls[broken] + '*', r=> gone++ < times ? r.fulfill({status: gone404 ? 404 : 200, contentType: 'text/javascript', body: gone404 ? '' : 'null.broken;'}) : r.continue());
    await cx.route(/supabase\.co|google/, r=> r.abort()); await pg.goto(url, {waitUntil: 'commit', timeout: 120000}); await pg.waitForFunction(()=> !!document.getElementById('bwPartMissing') || (document.readyState === 'complete' && typeof bwLateIn === 'function' && bwLateIn()), null, {timeout: 150000}).catch(()=>{}); await pg.waitForTimeout(1500);
    const o = await pg.evaluate(()=>({note: !!document.getElementById('bwPartMissing'), all: bwLateIn(), early: window.__early || '', missing: !!window.__bwMissing, app: window.__bwMissing ? 0 : Object.keys(getCardDefs()).length, whole: sessionStorage.getItem('bw_whole'), words: !window.__bwMissing && Object.entries(window.__BW_WORDS).every(([k, l])=> Object.keys(l).every(id=> !CARD_DEFS_BASELINE[id] || CARD_DEFS_BASELINE[id][k] != null))}));
    await cx.close(); return Object.assign(o, {loads, gone, errs}); }
  try{
    let r = await visit({}); ok(!r.note && r.all && r.app > 500 && r.loads === 1, 'an ordinary start ' + JSON.stringify(r));
    r = await visit({inject: early}); ok(!r.note && r.all && r.words && !r.early && r.app > 500 && r.loads === 1, '1. every late function file read before the app: nothing is missing, the cards have their words ' + JSON.stringify(r));
    for(const o of [{inject: every}, {moment: .15}, {moment: .5}, {moment: .9}]){ r = await visit(o); ok(!r.note && r.all && r.words && !r.early && !r.errs.length && r.app > 500 && r.loads === 1, `1b. every late file, last first, ${o.moment ? 'at ' + o.moment + ' of the app\'s first run' : 'before the app'} ` + JSON.stringify(r)); }
    r = await visit({inject: "try{bwLate('appl03')}catch(e){}", broken: 'applc', times: 1}); ok(!r.note && r.all && r.app > 500 && r.loads === 2 && r.whole === '1', '2. one bad read: one new start with plain tags, and it plays ' + JSON.stringify(r));
    r = await visit({inject: "try{bwLate('appl03')}catch(e){}", broken: 'applc', gone404: true}); ok(r.note && r.loads <= 3, '3. a file that is not there at all: the note, at most three loads ' + JSON.stringify(r));
  }finally{ await br.close(); s.close(); }
  console.log(bad ? `loadfix1: ${bad} of ${n} FAILED` : `loadfix1: ${n} checks passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
