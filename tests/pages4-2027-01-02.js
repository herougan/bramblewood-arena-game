#!/usr/bin/env node
// 2027-01-02 (package PAGES4): on a 360 x 740 phone a lost raid keeps Try again in view and the fight-end controls are 44 px; an old save (no raidUnlocked) draws its Profile; the Arena says what a win pays, and no control there is under 44 px.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..'), {execFileSync} = require('child_process'), V = require('../docs/design/village2/shoot.js'), O = require('./lib/old-account.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
(async()=>{
  let b; try{ b = await V.pw().chromium.launch({executablePath: V.EXE}); }catch(e){ console.log('  (browser part skipped: ' + String(e).slice(0, 80) + ')'); process.exit(0); }
  try{
    const ctx = await b.newContext({viewport: {width: 360, height: 740}}); await ctx.route('**/*', r=> /^(file|data|blob)/.test(r.request().url()) ? r.continue() : r.abort());
    const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(`if(!localStorage.getItem('p4s')){ for(const [k, v] of Object.entries(${JSON.stringify(O.save())})) localStorage.setItem(k, v); localStorage.setItem('p4s', '1'); } sessionStorage.setItem('bramblewood_seen_splash', '1'); sessionStorage.setItem('bw_signin_later', '1');`);
    await pg.goto('file://' + ROOT + '/index.html'); await pg.waitForFunction("typeof switchTab === 'function' && !!document.getElementById('nav3Tabs')", null, {timeout: 90000}); await pg.waitForTimeout(1500);
    await pg.evaluate("switchTab('profile')"); await pg.waitForTimeout(2000);
    ok(await pg.evaluate(()=> !!document.querySelector('#view-profile .pf-hero .pf-score') && !!document.getElementById('pfScoreBtn')), 'an old save draws its Profile, the score by the name');
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=>{ try{ unlockFeature(sp.key); }catch(e){} }); playSubTab = 'arena'; switchTab('play')"); await pg.waitForTimeout(2500);
    const a = await pg.evaluate(()=>({pay: (document.querySelector('.ar3-pay') || {}).textContent, small: [...document.querySelectorAll('.ar3-scene button')].filter(e=> e.offsetHeight && (e.offsetHeight < 44 || e.offsetWidth < 44)).map(e=> e.id || e.className)}));
    ok(/\+3/.test(a.pay || ''), 'the Arena says what a win pays: ' + a.pay); ok(!a.small.length, 'Arena controls are 44 px: ' + a.small); ok(!errs.length, 'no page errors: ' + errs.slice(0, 2)); await ctx.close();
  }catch(e){ ok(false, 'stopped: ' + String(e && e.stack || e).slice(0, 400)); } finally{ await b.close(); }
  const out = execFileSync('node', [path.join(ROOT, 'tools/ui/fight_ends.js'), '^(raid|tutloss|dungeonwin|loss)$', '360x740'], {encoding: 'utf8', timeout: 400000});
  const lines = out.split('\n').filter(l=> / 360x740 /.test(l));
  ok(lines.length === 4, 'four fight ends measured: ' + out.slice(0, 400));
  lines.forEach(l=>{ ok(/<44 \[\]/.test(l), 'controls 44 px: ' + l.slice(0, 200)); const off = (l.match(/OFF (\[.*?\]) <44/) || [])[1] || ''; ok(off !== '' && !/wlPrimaryBtn|wlNextBattleBtn|uxgMapBtn/.test(off), 'the way on is in view: ' + l.slice(0, 200)); });
  console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0);
})();
