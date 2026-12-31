#!/usr/bin/env node
// 2026-12-31 (package FIRSTHOUR2): a new player's way through the built page. (1) One message at a time on every screen size, the next when the first is gone, an error at once; none over a map's name, a story
// scene or a lesson. (2) The walk (docs/design/firsthour2/walk.js, real taps from a fresh save): name, side, both lessons, the first own fight, the first pack, the village, no dead end, both sides, 390 and 1366.
'use strict';
const fs = require('fs'), path = require('path'), {spawnSync} = require('child_process'), ROOT = path.join(__dirname, '..'), V = require('../docs/design/village2/shoot.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } }, eq = (a, b, m)=> ok(JSON.stringify(a) === JSON.stringify(b), m + ' ' + JSON.stringify(a));
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
ok(/if\(loadTutorialDone\(\)\) startTipTicker\(document\.getElementById\('homeTipTicker'\)\)/.test(app), 'no tips about closed places before the lessons');
ok(/\.vl-night \.vl-sg\.is-won > span\{background:#e8c15c; color:#2a1c08;/.test(tpl), 'a won plot\'s sign can be read at night');
{ const i = app.indexOf('function queueMultiDeckSwap('), q = new Function("let pendingDeckSwap = null; const adminModeEnabled = false, SWAP_SKIP_SOURCES = new Set();" + app.slice(i, app.indexOf('\nfunction multiSwapCandidates', i)) + ';return {q: queueMultiDeckSwap, get: ()=> pendingDeckSwap};')();
  q.q(['a', 'b'], 'pack'); q.q(['c', 'd', 'e'], 'pack'); eq(q.get().map(x=> x.multi), [['a', 'b', 'c', 'd', 'e']], 'packs of one sitting make one swap window'); }
(async()=>{
  let b; try{ b = await V.pw().chromium.launch({executablePath: V.EXE}); }catch(e){ console.log('  (browser part skipped: ' + String(e).slice(0, 80) + ')'); console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0); }
  const errs = [];
  try{ for(const [w, h] of [[390, 844], [1366, 768]]){ const {pg, ctx} = await V.open(b, {map: 0, wins: 1}, w, h); await pg.waitForTimeout(1500);
      const up = ()=> pg.evaluate(()=> [...document.querySelectorAll('#toastHost .toast')].map(t=> t._q.message)), gone = async ()=>{ await pg.evaluate(()=>{ toastQ.length = 0; document.querySelectorAll('.toast').forEach(t=> t.remove()); }); }, next = (m, ms)=> pg.waitForFunction(m=> { const t = [...document.querySelectorAll('#toastHost .toast')]; return t.length === 1 && t[0]._q.message === m; }, m, {timeout: ms || 6000}).then(()=> true, ()=> false);
      await gone(); await pg.evaluate(()=>{ showToast('one', 'ok'); showToast('two', 'ok'); showToast('two', 'ok'); showToast('three'); }); eq(await up(), ['one'], w + ': the first alone'); ok(await next('two'), w + ': then the second'); ok(await next('three'), w + ': then the third (the second once)');
      await gone(); await pg.evaluate(()=>{ showToast('news', 'ok'); showToast('no Energy', 'warn'); showToast('later', 'ok'); }); eq(await up(), ['no Energy'], w + ': an error or a warning at once'); ok(await next('news'), w + ': the one it cut off comes back'); ok(await next('later'), w + ': and the rest after it');
      await gone(); await pg.evaluate(()=>{ for(let i = 0; i < 12; i++) showToast('b' + i, 'ok'); }); eq(await pg.evaluate(()=> [document.querySelectorAll('.toast').length, toastQ.map(q=> q.message)]), [1, ['b9', 'b10', 'b11']], w + ': a burst keeps the newest three');
      // none over a map's name or a story scene: it waits, and comes
      for(const c of ['fxg-title-stage', 'sty-stage', 'way-scene']){ await gone(); await pg.evaluate(c=>{ const e = document.createElement('div'); e.className = c; e.id = 'fh2'; document.body.append(e); showToast('after it', 'ok'); }, c); await pg.waitForTimeout(700); eq(await up(), [], `${w}: a message waits for .${c}`); await pg.evaluate(()=> document.getElementById('fh2').remove()); ok(await next('after it', 5000), `${w}: and comes after .${c}`); }
      // the road's news waits for the end of a fight, a hint for the page it points at
      await gone(); await pg.evaluate(()=>{ switchTab('home'); showToast('on the road', 'ok', {tab: 'play'}); }); await pg.waitForTimeout(900); eq(await up(), [], w + ': a hint about the road waits on Home');
      await pg.evaluate(()=>{ matchState = {over: false}; toastQ[0].tab = undefined; }); await pg.waitForTimeout(900); eq(await up(), [], w + ': the road\'s news waits for the end of a fight'); await pg.evaluate(()=>{ matchState = null; }); ok(await next('on the road'), w + ': and comes then');
      // the sign-in strip: on Home only
      await gone(); eq(await pg.evaluate(async ()=>{ hideSignInBanner(); const at = async tab=>{ switchTab(tab); signInReminderShownThisLoad = false; sessionStorage.removeItem('bw_signin_later'); await maybeRemindSignIn(); return !!document.getElementById('signInBanner'); }; const road = await at('play'); hideSignInBanner(); return road; }), false, w + ': no sign-in strip on the road');
      // the farewell of the lessons: not in a fight, and no news after a fight won
      eq(await pg.evaluate(()=>{ setDialogueFlag('tw:pending', true); setDialogueFlag('seen:training_wheels_off', false); setDialogueFlag('seen:outskirts_reveal', true); storyGuideArrive(CONQUEST_MAPS.find(x=> x.id === 'm1')); return [!!loadDialogueFlags()['seen:training_wheels_off'], dialoguesPending.has('training_wheels_off')]; }), [true, false], w + ': "training is over" is no news after a fight won');
      eq(await pg.evaluate(()=>{ const e = document.createElement('div'); e.className = 'fxg-title-stage'; document.body.append(e); switchTab('home'); const left = document.querySelectorAll('.fxg-title-stage').length; return left; }), 0, w + ': a map\'s name stays on the road');
      errs.push(...pg.errs); await ctx.close(); } }catch(e){ ok(false, 'stopped: ' + String(e && e.stack || e).slice(0, 500)); } finally{ await b.close(); }
  eq(errs, [], 'no page errors');
  // ---- the walk, both sides, both sizes: to the first own fight, the first pack and the village
  const out = path.join(__dirname, 'out', 'firsthour2');
  for(const [side, size] of [['otters', '390x844'], ['hummingbirds', '1366x768']]){ const name = side + '-' + size.split('x')[0], r = spawnSync('node', [path.join(ROOT, 'docs/design/firsthour2/walk.js'), '--name', name, '--side', side, '--size', size, '--out', out, '--wins', '2', '--until', 'village', '--fast', '8', '--max', '4'], {encoding: 'utf8', timeout: 280000, maxBuffer: 1e8});
    let L = null; try{ L = JSON.parse(fs.readFileSync(path.join(out, name, 'log.json'), 'utf8')); }catch(e){} if(!L){ ok(false, `${name}: the walk ended without a result: ${(r.stdout + r.stderr).slice(-400)}`); continue; }
    for(const k of ['side', 'lesson 1', 'lesson 2', 'first own fight', 'first pack', 'village free']) ok(!!L.marks[k], `${name}: reaches ${k} (${Object.keys(L.marks).join(', ')})`);
    eq(L.walls.filter(x=> !/no answer to a tap/.test(x.what)), [], name + ': no dead end'); eq(L.errors, [], name + ': no page errors'); eq(Object.entries(L.together).filter(([k])=> !/bubble|xp|veil/.test(k)) /* a card's bark, the XP bar and the map's loading screen are no messages */, [], name + ': never two messages together');
    ok(!L.msgs.some(m=> m.k === 'line' && m.s0 > L.marks['first own fight'].s && m.s0 < L.marks['fight Thicket Swarm'].s && /quiet road|Training is over/.test(m.text)), name + ': no farewell in the first own fight'); }
  console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0);
})();
