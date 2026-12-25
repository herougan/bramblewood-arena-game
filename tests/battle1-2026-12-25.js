#!/usr/bin/env node
// 2026-12-25 (package BATTLE1): CRIT3-4 (Finish when neither side has a card left; same result as playing it out; Auto on an Expedition match is 3x)
// CRIT1-8 (both sides named on the centre strip) and the card-sized brambles. Card sizes and the hand's pose: tests/uiux1e.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// a fixed position: no hands, no decks, no leader, two of yours against one of theirs, the castles low
const SET = "(()=>{ const m = matchState, e = m.engine; m.leaderDefId = null; [1, 2].forEach(pid=>{ const p = m.players[pid]; p.hand = []; p.deck = []; p.hq.hp = 12; p.row.left = []; p.row.right = []; p.row.center = []; }); [[1, 0], [1, 1], [2, 0]].forEach(([pid, slot])=>{ const c = e.makeBoardCard('dolphin-knight'); c.wait = 0; c.slot = slot; (slot ? m.players[pid].row.right : m.players[pid].row.center).push(c); }); m.replayCards = null; renderMatchUI(); return 1; })()";
const END = "({w: matchState.winner, r: matchState.round, a: matchState.players[1].hq.hp, b: matchState.players[2].hq.hp})";
(async ()=>{
  const b = await pw().chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  try{
    const run = async finish=>{ const ctx = await b.newContext({viewport: {width: 390, height: 844}}), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 120)));
      await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1300);
      await pg.evaluate("window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); switchTab('play'); startConquestMatch('m11', '20-7'); 1"); await pg.waitForFunction("matchState && matchState.engine && document.querySelectorAll('#handStrip > .card-tile').length", null, {timeout: 90000}); await pg.waitForTimeout(3000);
      await pg.evaluate("Math.random = ()=> 0.5; 1"); await pg.evaluate(SET); await pg.evaluate("const o = playRewardReveal; playRewardReveal = function(m){ window.__rw = true; return o.apply(this, arguments); }; 1"); await pg.waitForTimeout(150); // one fixed roll: the page's effects draw from Math.random too
      const ui = await pg.evaluate("({label: document.getElementById('skipZone').textContent.trim(), sides: [...document.querySelectorAll('#fightRailL .fr-side > em')].map(e=> e.textContent), mid: Math.abs(document.getElementById('fightRailL').getBoundingClientRect().top + 8 - document.querySelector('.battlefield-divider').getBoundingClientRect().top), castle: document.querySelector('[data-hq=A]').offsetWidth, card: document.querySelector('.board-card').offsetWidth})");
      const t0 = Date.now();
      if(finish) await pg.evaluate("fightPassEl().click()");
      else await pg.evaluate("setInterval(()=>{ if(matchState && !matchState.over && !matchState.resolving) skipTurn(); }, 300); 1"); // played out, Pass by Pass
      await pg.waitForFunction("window.__rw || document.getElementById('wlPrimaryBtn')", null, {timeout: 120000}); const ms = Date.now() - t0;
      const after = await pg.evaluate("({fin: !!matchState.finishing, speed: matchState.speedMult, ts: gsap.globalTimeline.timeScale(), reveal: !!window.__rw})");
      await pg.waitForSelector('#wlPrimaryBtn', {timeout: 120000}); const end = await pg.evaluate(END);
      await ctx.close(); return {ui, ms, end, after, errs}; };
    const f = await run(true), p = await run(false);
    ok(/Finish/.test(f.ui.label), // the emoji is drawn as a picture, so the text holds the word only
       'no card left on either side: Pass reads Finish (' + f.ui.label + ')');
    ok(f.ui.sides.length === 2 && f.ui.sides[0] !== f.ui.sides[1] && f.ui.mid < 12, 'the centre strip names both sides on the middle line ' + JSON.stringify(f.ui));
    ok(Math.abs(f.ui.castle - f.ui.card) <= 2, 'the bramble is as big as a card ' + JSON.stringify(f.ui));
    ok(f.ms < 20000 && f.ms < p.ms / 3, 'Finish reaches the result far sooner than playing it out (3-12 s measured on a loaded 2-core box; ' + f.ms + ' ms; played out ' + p.ms + ' ms)');
    ok(JSON.stringify(f.end) === JSON.stringify(p.end), 'the same result as playing it out ' + JSON.stringify([f.end, p.end]));
    ok(!f.after.fin && f.after.speed < 20 && f.after.ts === 1, 'Finish is over before the results ' + JSON.stringify(f.after));
    ok(f.after.reveal, 'a first clear still reveals its card after Finish ' + JSON.stringify(f.after));
    ok(!f.errs.length && !p.errs.length, 'no page error ' + f.errs.concat(p.errs).join('; '));
    const src = require('fs').readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
    ok(/m\.mode === 'rogue' && !m\._auto3\)\{ m\._auto3 = true; m\.speedMult = Math\.max\(3,/.test(src), 'Auto on an Expedition match runs at 3x');
  }finally{ await b.close(); }
  console.log(`battle1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
