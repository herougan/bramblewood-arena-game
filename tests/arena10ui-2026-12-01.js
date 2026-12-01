#!/usr/bin/env node
// 2026-12-01 (package UI2, ARENA10 screens): Arena 10 / 20 in the page. Static: the rules module is in the build after the Autobattler, the
// Dungeons & Raids page has the tab. Browser: the lobby opens (10 or 20), a round's shop (3 cards, 3 buffs, the timer), a pick is one a round,
// the timer running out closes the round with the first offers (ARENA10-2 a), a fight result with its replay, and a full bot lobby played
// to its end screen (placement; the top half paid, ARENA10-3 a).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const app = rd('arena_app.js'), asm = rd('assemble_arena.py'), mod = rd('bramblewood-arena10.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- static
ok(/bramblewood-autobattle\.js", encoding="utf-8"\)\.read\(\) \+ "\\n" \+ open\(SCRATCH \+ "bramblewood-arena10\.js"/.test(asm), 'assemble_arena.py: bramblewood-arena10.js follows bramblewood-autobattle.js in ghosts_src');
ok(/function endRound\(Engine, defs, characters, lobby, onFight\)/.test(mod) && /if\(onFight\) onFight\(/.test(mod), 'the module hands each fight to the UI (onFight)');
ok(/\['raid','dungeons','a10'\]\.includes\(playSubTab\) \? 'dr'/.test(app) && /tabOpen\('arena'\) && 'a10'/.test(app), 'Arena 10 / 20 is a tab of the Dungeons & Raids page, open with the Arena');
ok(/A10UI:BEGIN/.test(app) && /A10UI:END/.test(app), 'the A10UI block is marked');

// ---- browser
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const URL = 'file://' + path.join(ROOT, 'index.html');
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  try{
    const ctx = await b.newContext({viewport: {width: 390, height: 844}}), pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2200);
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); playSubTab = 'a10'; switchTab('play'); 1"); await pg.waitForTimeout(600);
    const intro = await pg.evaluate(`({tab: !!document.querySelector('.play-subtabs [data-playtab="a10"]'), sizes: [...document.querySelectorAll('[data-a10size]')].map(b=> +b.dataset.a10size)})`);
    ok(intro.tab, 'the page shows the Arena 10 / 20 tab');
    ok(intro.sizes.join() === '10,20', `the lobby opens as 10 or 20 players (${intro.sizes})`);
    await pg.click('[data-a10size="10"]'); await pg.waitForTimeout(500);
    const shop = await pg.evaluate(`(()=>{ const p = a10.lobby.players[0]; return {players: a10.lobby.players.length, bots: a10.lobby.players.filter(x=> x.kind === 'seed').length,
      cards: document.querySelectorAll('.a10-cards [data-a10="card"]').length, buffs: document.querySelectorAll('.a10-buffs [data-a10="buff"]').length,
      timer: (document.getElementById('a10Timer') || {}).textContent || '', deck: Object.values(p.deck).reduce((a, b)=> a + b, 0), round: a10.lobby.round}; })()`);
    ok(shop.players === 10 && shop.bots === 9, `a 10 lobby: you and 9 bots (${shop.players}, ${shop.bots})`);
    ok(shop.cards === 3 && shop.buffs === 3, `the round's shop: 3 cards, 3 buffs (${shop.cards}, ${shop.buffs})`);
    ok(/0:(1\d|20)$/.test(shop.timer.trim()), `the timer shows round 1's 20 s (${shop.timer})`);
    await pg.click('.a10-cards [data-a10="card"][data-i="1"]'); await pg.waitForTimeout(300);
    const took = await pg.evaluate(`({deck: Object.values(a10.lobby.players[0].deck).reduce((a, b)=> a + b, 0), off: [...document.querySelectorAll('.a10-cards [data-a10="card"]')].every(b=> b.disabled), taken: !!document.querySelector('.a10-cards .is-taken[data-i="1"]')})`);
    ok(took.deck === shop.deck + 1 && took.off && took.taken, `a card pick joins the deck, once a round (${JSON.stringify(took)})`);
    // the timer runs out: the round closes, the buff takes its first offer
    const t0 = Date.now();
    await pg.evaluate("a10.deadline = Date.now() - 1; renderArena10SubTab(document.getElementById('playSubBody')); 1");
    await pg.waitForSelector('.a10-result', {timeout: 60000});
    const res = await pg.evaluate(`(()=>{ const L = a10.lobby, log = L.players[0].log[1] || []; return {round: L.round, buff: (log.find(a=> a.t === 'buff') || {}).i, fights: L.fights.filter(f=> f.round === 1).length,
      watch: !!document.getElementById('a10Watch'), head: (document.querySelector('.a10-result .ab-outcome') || {}).textContent || ''}; })()`);
    ok(res.round === 2 && res.buff === 0, `timeout: the round closed with the first buff (${JSON.stringify(res)})`);
    ok(res.fights === 5, `10 players: 5 fights in round 1 (${res.fights})`);
    ok(res.watch && /vs|to|with/.test(res.head), `the result names the opponent and offers the replay (${res.head})`);
    console.log(`  (round 1 closed in ${Date.now() - t0} ms)`);
    await pg.click('#a10Watch'); await pg.waitForTimeout(500);
    ok(await pg.evaluate("!!document.querySelector('#fightReplayOverlay .fight-replay')"), 'Watch opens the fight replay');
    await pg.evaluate("document.getElementById('rpClose').click(); 1");
    // a full bot lobby to the end, in the UI: Continue, Fight, until the end screen
    let rounds = 1;
    for(; rounds < 70; rounds++){
      const st = await pg.evaluate("document.querySelector('.a10-end') ? 'end' : document.querySelector('.a10-result') ? 'result' : document.getElementById('a10Ready') ? 'shop' : '?'");
      if(st === 'end') break;
      if(st === 'result') await pg.click('#a10Next');
      else if(st === 'shop'){ await pg.click('#a10Ready'); await pg.waitForSelector('.a10-result, .a10-end', {timeout: 60000}); }
      else { ok(false, 'unknown arena screen'); break; }
      await pg.waitForTimeout(80);
    }
    const end = await pg.evaluate(`(()=>{ const L = a10.lobby, p = L.players[0]; return {end: !!document.querySelector('.a10-end'), place: p.place, size: L.size, paid: a10.paid, rows: document.querySelectorAll('.a10-standings li').length,
      want: BramblewoodArena10.rewardsFor(p.place, L.size), head: (document.querySelector('.a10-end h2') || {}).textContent}; })()`);
    ok(end.end && end.place >= 1 && end.place <= 10, `the lobby ends in the UI with your place (${JSON.stringify(end)})`);
    ok(JSON.stringify(end.paid) === JSON.stringify(end.want) && (end.place <= 5 ? end.want.leaves > 0 : end.want.leaves === 0), `rewards from the module, top half paid (${JSON.stringify(end.paid)})`);
    ok(end.rows === 10, 'the end screen lists all 10 places');
    await pg.click('#a10New'); await pg.waitForTimeout(300);
    ok(await pg.evaluate("!a10 && !localStorage.getItem('bramblewood_arena10_run_v1') && document.querySelectorAll('[data-a10size]').length === 2"), 'New lobby starts over');
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(`arena10ui: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); }, e=>{ console.error(e); process.exit(1); });
