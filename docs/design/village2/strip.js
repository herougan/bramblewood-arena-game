#!/usr/bin/env node
// 2026-12-31 (VILLAGE2): frames of a moment, at true times: the page's timers, frames and CSS animations all run SLOW times slower, so a busy machine changes nothing.
//   bash tools/pipeline/locked.sh --class test node docs/design/village2/strip.js [--only market,age,grow,first,welcome] [--size 390x844] [--out /tmp/v2strip]
'use strict';
const fs = require('fs'), V = require('./shoot.js'), a = process.argv.slice(2), opt = (k, d)=>{ const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; }, SLOW = 8;
const RUN = {market: [{map: 4, news: ['market', 'market2'], shut: ['quests']}, "villageGo('market', document.querySelector('.vl-sg[data-vl=market]'))", [60, 420, 760, 1360, 1950, 3400]],
  age: [{map: 12, news: ['age1', 'age2', 'age3', 'age4']}, '', [300, 1000, 1700, 2500, 3300, 5000]], grow: [{map: 5, news: ['camp2']}, '', [80, 200, 320, 500, 900]],
  first: [{map: 0, fresh: 1}, '', [80, 350, 700, 900, 1300]], welcome: [{map: 31, fresh: 1}, '', [300, 900, 1600, 2700]]};
(async()=>{ const out = opt('--out', '/tmp/v2strip'), [w, h] = opt('--size', '390x844').split('x').map(Number); fs.mkdirSync(out, {recursive: true}); const b = await V.pw().chromium.launch({executablePath: V.EXE});
  for(const n of opt('--only', Object.keys(RUN).join()).split(',')){ const [o, js, at] = RUN[n], {pg, ctx} = await V.open(b, {...o, hour: 12, slow: SLOW}, w, h);
    const cdp = await ctx.newCDPSession(pg); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', {playbackRate: 1 / SLOW});
    // the arrival is played again from here, slowly
    await pg.waitForFunction("!!document.querySelector('.vl-world.is-in')", null, {timeout: 60000}); await pg.waitForTimeout(2500);
    await pg.evaluate(([S, js, news, fresh])=>{ vlSkip(); const T = window.setTimeout, R = window.requestAnimationFrame; window.setTimeout = (f, ms, ...x)=> T(f, (ms || 0) * S, ...x); window.requestAnimationFrame = f=> R(t=> f(t / S)); const f = loadDialogueFlags(); Object.keys(f).filter(k=> k.startsWith('vl:') && (fresh || news.includes(k.slice(3)))).forEach(k=> delete f[k]); localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f));
      villageLost = 0; Object.assign(vlRun(), {seq: -9, big: -9, last: 0, ps: []}); const el = document.querySelector('.vl'); el.vl = null; window.__t0 = 0; const P = vlPlay; vlPlay = function(s, e){ window.__t0 = performance.now(); vlRun().last = 0; return P(s, e); }; const go = ()=> js && (0, eval)(js); renderVillage(el).then(go); }, [SLOW, js, o.news || [], !!o.fresh]);
    await pg.waitForFunction('window.__t0 > 0', null, {timeout: 30000}).catch(()=> console.log(n, 'did not play'));
    for(const ms of at){ await pg.waitForFunction(t=> performance.now() - __t0 >= t, ms * SLOW, {timeout: 90000, polling: 20}); const real = await pg.evaluate(S=> Math.round((performance.now() - __t0) / S) + ' ms, squares ' + (vlRun().ps || []).length + (vlRun().raf ? '' : ' (still)'), SLOW); await pg.screenshot({path: `${out}/${n}-${w}-${at.indexOf(ms)}.png`}); console.log(n, w, 'frame', at.indexOf(ms), 'at', real, pg.errs.join('|').slice(0, 200)); }
    await ctx.close(); }
  await b.close(); })();
