#!/usr/bin/env node
// 2027-01-02 (package VFXHUB1): the VFX hub (tools/hub/build_vfx.py) and the Master Hub without its VFX tab. Checks: both builds, no tab left and one link,
// every effect of the former tab is in the new hub, tiles and films move only in view (never with motion off or reduced motion), search, big view, no script error.
'use strict';
const path = require('path'), cp = require('child_process'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, fs = L.fs, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8'), has = f=> fs.existsSync(path.join(ROOT, f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const py = args=> cp.spawnSync('python3', args, {cwd: ROOT, encoding: 'utf8', timeout: 600000});

const v = py(['tools/hub/build_vfx.py', '--no-capture'].concat(has('.fxcat/effects.html') && has('.fxcat/playground.html') ? ['--no-lab'] : []));
ok(v.status === 0, 'the VFX hub builds and passes its check: ' + (v.stdout + v.stderr).slice(-400));
const h = py(['tools/hub/build.py', '--no-shots']);
ok(h.status === 0, 'the Master Hub builds and passes its check: ' + (h.stdout + h.stderr).slice(-400));

const master = rd('.hub/index.html');
ok(!/p-vfx|g-vfx|p-lab|p-playground|data-view="(vfx|lab|playground)"/.test(master) && !['effects.html', 'playground.html', 'lazy/vfx.json'].some(f=> has('.hub/' + f)), 'no VFX tab or file is left in the Master Hub');
ok((master.match(/href="VFXHUB_URL"/g) || []).length === 1, 'one link to the VFX hub where the tab was');

const page = rd('.vfxhub/index.html'), data = JSON.parse(page.match(/const DATA = (\{.*\});<\/script>/)[1]);
const old = JSON.parse(py(['-c', "import sys, json; sys.path.insert(0, 'tools/hub'); import vfx_data as d; print(json.dumps([r[0] for r in d.build('.')[0]]))"]).stdout);
const ids = new Set(data.rows.map(r=> r[1]));
ok(data.old === old.length && old.every(i=> ids.has(i)) && data.rows.filter(r=> r[7] !== 'reg').length === old.length, `all ${old.length} effects of the former tab are in the new hub (${data.rows.length} in all)`);
const nums = data.rows.map(r=> r[0]).concat(data.films.map(f=> f[0]));
ok(new Set(nums).size === nums.length, 'every effect and film has its own number');

(async()=>{
  const S = await L.serve(), b = await L.launch(), errs = [];
  const open = async(file, o)=>{ const ctx = await b.newContext(o), pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(file + ': ' + e.message)); await pg.goto(`http://127.0.0.1:${S.port}/${file}`); await pg.waitForTimeout(800); return {ctx, pg}; };
  // what moves, and whether any of it is outside the window
  const moving = pg=> pg.evaluate(()=>{ const on = [...document.querySelectorAll('.tile.on')], out = on.filter(e=>{ const r = e.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; });
    return {on: on.length, out: out.length, all: document.querySelectorAll('.tile').length, films: [...document.querySelectorAll('#films img')].filter(i=> i.getAttribute('src').startsWith('f/')).length}; });
  for(const [width, height, scheme] of [[390, 844, 'dark'], [1366, 900, 'light']]){
    const {ctx, pg} = await open('.vfxhub/index.html', {viewport: {width, height}, colorScheme: scheme});
    const a = await moving(pg); ok(a.on > 0 && a.out === 0 && a.on < a.all && a.films === 0, `@${width} only the tiles in view move, no film is fetched (${JSON.stringify(a)})`);
    const first = await pg.evaluate(()=> document.querySelector('.tile.on').dataset.n);
    await pg.mouse.wheel(0, 4000); await pg.waitForTimeout(700); const c = await moving(pg);
    ok(c.out === 0 && await pg.evaluate(k=> !document.querySelector(`.tile[data-n="${k}"]`).classList.contains('on'), first), `@${width} scrolled away, a tile stops (${JSON.stringify(c)})`);
    await pg.click('#motion'); ok((await moving(pg)).on === 0, `@${width} motion off stops them all`); await pg.click('#motion');
    await pg.evaluate(()=> scrollTo(0, 0));
    const one = data.rows.find(r=> r[1] === 'fun-vfxrun3-arrow') || data.rows.find(r=> r[8].length);
    await pg.fill('#q', String(one[0])); ok(await pg.evaluate(()=> document.querySelectorAll('.tile').length) === 1, `@${width} a number finds its effect`);
    await pg.click('.tile'); await pg.waitForFunction(()=>{ const d = document.getElementById('solo').contentDocument; return d && d.documentElement.classList.contains('vx-solo') && d.querySelector('#fxlFrame .fxl-stage'); }, null, {timeout: 60000}).catch(()=>{});
    const stage = await (await pg.$('#solo')).contentFrame();
    ok(await stage.evaluate(()=> document.documentElement.classList.contains('vx-solo') && !!document.querySelector('#fxlFrame .fxl-stage')), `@${width} one tap opens it big and it plays on the Lab's stage`);
    await pg.click('#half'); await pg.waitForTimeout(400); ok(await stage.evaluate(()=> FXLAB.speed) === .5, `@${width} half speed reaches the Lab`);
    await pg.fill('#sayText', 'too slow'); await pg.click('#say button');
    ok((await pg.textContent('#sayOut')).includes(`Say: ${one[0]} (${one[2]})`), `@${width} his note comes back as text with the number`);
    await pg.click('#close'); await pg.fill('#q', ''); await pg.click('[data-view="films"]'); await pg.waitForTimeout(700);
    const f = await moving(pg); ok(f.films > 0 && f.films < data.films.length && f.on === 0, `@${width} before and after: only the films in view are fetched (${f.films} of ${data.films.length})`);
    ok(await pg.evaluate(()=> document.documentElement.scrollWidth <= innerWidth + 1), `@${width} no sideways scroll`);
    await ctx.close();
  }
  { const {ctx, pg} = await open('.vfxhub/index.html', {viewport: {width: 390, height: 844}, reducedMotion: 'reduce'}); ok((await moving(pg)).on === 0, 'reduced motion: nothing moves by itself'); await ctx.close(); }
  for(const width of [390, 1366]){
    const {ctx, pg} = await open('.hub/index.html', {viewport: {width, height: 844}});
    const t = await pg.evaluate(()=>{ const x = [...document.querySelectorAll('nav.tabs6 > *')]; return {tabs: x.filter(e=> e.getAttribute('role') === 'tab').length, links: x.filter(e=> e.tagName === 'A').length, rows: new Set(x.map(e=> Math.round(e.getBoundingClientRect().top))).size}; });
    ok(t.tabs === 5 && t.links === 1 && t.rows === 1, `@${width} the Master Hub: five tabs and the VFX link on one row (${JSON.stringify(t)})`);
    await ctx.close();
  }
  ok(!errs.length, 'no script error ' + errs.slice(0, 3).join(' | '));
  await b.close(); S.srv && S.srv.close();
  console.log(fail ? `vfxhub1: ${fail} of ${n} FAILED` : `vfxhub1: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
