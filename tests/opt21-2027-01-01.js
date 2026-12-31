#!/usr/bin/env node
// 2027-01-01 (package OPT21): the Expedition's model and progress, the deck check and the story stage come after the first screen (late file "mods").
//   1. the start's own files hold none of the four; the two save keys the start names are the modules'
//   2. browser: a guest's start reads the file ahead of need, never in one stop; then all four are the real thing, a merge of an Expedition save goes through them,
//      and before the file is there the story stage's put-away calls do nothing
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib'), rd = f=> L.rawRead.call(fs, path.join(L.ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c) fail++; console.log((c ? '  ok ' : '  x ') + m); };
const html = rd('index.html'), start = [...html.matchAll(/(?<!write\(')<script[^>]*? src="(assets\/[^"]+)"/g)].map(m=> rd(m[1])).join('\n'), src = rd('arena_app.js');
const OBJ = ['BramblewoodRogue', 'BramblewoodExProgress', 'BramblewoodDeckCheck', 'StoryUI', '__EXPROGRESS__'];
OBJ.forEach(o=> ok(!new RegExp('\\b(root|window)\\.' + o + '\\s*=[^=]').test(start), o + ' is not made by a start file'));
ok(src.includes(`EXP_SAVE_KEY = '${require('../bramblewood-rogue.js').KEY}'`) && new RegExp("EXP_PROGRESS_KEY = '" + /const KEY = '([^']+)'/.exec(rd('bramblewood-exprogress.js'))[1] + "'").test(src), 'the two save keys the start names are the modules\'');
(async()=>{
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  try{
    const pg = await b.newPage({viewport: {width: 390, height: 844}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); await pg.addInitScript(L.INIT);
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'commit'}); await pg.waitForFunction("typeof switchTab === 'function' && typeof bwLateAll === 'function'", null, {timeout: 120000});
    const early = await pg.evaluate(()=> bwLateIn(['mods']) ? 'in' : [String(StoryUI.dismiss('tab')), String(StoryUI.staging()), String(StoryUI.end('x')), bwLateIn(['mods'])].join()); ok(early === 'in' || early === 'undefined,undefined,undefined,false', 'nothing to put away yet, and nothing is read for it (' + early + ')');
    await pg.evaluate(()=> bwLateAll().then(()=> 1));
    const r = await pg.evaluate(()=> ({sync: (window.__bwLateSync || []).filter(x=> /^mods/.test(x)), real: [typeof BramblewoodRogue.mergeSave, typeof BramblewoodExProgress.mergeProgress, typeof BramblewoodDeckCheck.suggest, typeof StoryUI.stage].join(), keys: PROGRESS_KEYS.includes(BramblewoodRogue.KEY) && PROGRESS_KEYS.includes(BramblewoodExProgress.KEY), merge: typeof PROGRESS_MERGE_KEYS[BramblewoodRogue.KEY](null, JSON.stringify({v: 1})), run: !!expeditionLoad()}));
    ok(!r.sync.length, 'no start stopped for it ' + r.sync.join(' ; ')); ok(r.real === 'function,function,function,function' && r.keys && r.run, 'the four are the real thing ' + JSON.stringify(r)); ok(!errs.length, 'no page error ' + errs.join(' | '));
  }finally{ await b.close(); S.srv.close(); }
})().catch(e=>{ fail++; console.log('  x ' + (e.stack || e)); }).finally(()=>{ console.log(`opt21: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); });
