#!/usr/bin/env node
// 2026-12-30 (package BATTLE3): the numbers on the deck piles, no 0 cost pip, one pip-pill height, the number colours, unpremiered enemy skills hidden.
'use strict';
const fs = require('fs'), http = require('http'), path = require('path'), ROOT = path.join(__dirname, '..');
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } };
const done = ()=>{ console.log(`battle3: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); };
(async()=>{
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (skipped: no playwright)'); return done(); } }
  const EXE = [process.env.BW_CHROMIUM, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium'].find(p=> p && fs.existsSync(p));
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? 'index.html' : u; fs.readFile(path.join(ROOT, f), (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200, f.endsWith('.html') ? {'content-type': 'text/html'} : f.endsWith('.js') ? {'content-type': 'text/javascript'} : {}); r.end(d); } }); });
  await new Promise(z=> srv.listen(0, '127.0.0.1', z));
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(e.message));
  await pg.route('**supabase**', r=> r.abort());
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));");
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/', {waitUntil: 'domcontentloaded', timeout: 180000});
  await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1500);
  await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; saveEnergyState({current:60, lastRegenAt:Date.now()}); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); switchTab('play'); startConquestMatch(mainConquestMaps()[0].id, mainConquestMaps()[0].nodes[0].key)");
  await pg.waitForFunction("matchState && matchState.engine && document.querySelectorAll('#handStrip > .card-tile').length", null, {timeout: 120000}); await pg.waitForTimeout(3000);
  const got = await pg.evaluate(`(async()=>{ const m = matchState, e = m.engine, D = getCardDefs(), id = 'bee-forager';
    const d = Object.assign({}, D[id], {effects: {diurnal: 1, armor: 2, triggers: [{on:'onSpawn', do:'drawCard', count:1}]}});
    const face = pid=>{ const t = document.createElement('div'), c = e.makeBoardCard(id); c.wait = 0; t.innerHTML = boardCardHTML(c, {[id]: d}, {pid}); return {pips: (t.querySelector('.badges') || {children: []}).children.length, shields: t.querySelectorAll('.ar-run').length}; };
    const mine = face(1), foe = face(2), foeText = describeEffects(bt3Foe(d), null, {terse:true}).join(' | '), own = describeEffects(d, null, {terse:true}).join(' | ');
    const free = Object.keys(D).find(k=> !D[k].cost && !D[k].stoneCost && !D[k].cardType && !D[k].field && D[k].attack > 0);
    m.players[1].lumber = 3; m.players[2].lumber = 1; m.players[1].hand = [{defId: free, uid: 9001}]; const c = e.makeBoardCard(id); c.wait = 0; c.atk += 2; c.slot = 0; m.players[1].row.center = [c]; renderMatchUI(); await new Promise(r=> setTimeout(r, 900));
    const q = s=> document.querySelector(s), col = s=> getComputedStyle(q(s)).color, up = q('.board-card .stats .atk .amend-up'), mark = up && getComputedStyle(up, '::after');
    return {mine, foe, foeText, own, free: q('#handStrip .costbadge') ? q('#handStrip .costbadge').textContent : '', zero: costBadgeParts(D[free]).length,
      strip: !!q('#fightRailL'), myL: !!q('#deckWidgetBottom #hudLumberPill'), foeL: q('#deckWidgetTop #hudLumberPillEnemy') && getComputedStyle(q('#fieldResEnemy')).visibility, count: !!q('#deckWidgetBottom .deck-n'),
      hp: col('.board-card .stats .hp'), up: up && [getComputedStyle(up).color, mark.backgroundColor], prem: [premiereMapOf('diurnal'), premiereMapOf('flying'), premiereMapOf('triggers')]}; })()`);
  ok(!got.strip && got.myL && got.foeL === 'visible' && got.count, 'numbers on the piles, none in the middle ' + JSON.stringify(got));
  ok(got.zero === 0 && !got.free, 'a free card has no cost pip ' + JSON.stringify([got.zero, got.free]));
  // 2027-01-01 (CARDFACE2-1): the digits are white over the sword and the heart, a changed one too; a green arrow says it was raised (was: coral and green digits)
  ok(got.hp === 'rgb(255, 255, 255)' && String(got.up) === 'rgb(255, 255, 255),rgb(47, 138, 42)', 'white digits, a raised Attack keeps its colour with the green arrow ' + JSON.stringify([got.hp, got.up]));
  ok(JSON.stringify(got.prem) === '[1,5,2]', 'premiere maps come from the table; triggers Map 2 ' + JSON.stringify(got.prem));
  ok(got.foe.pips === 0 && got.foe.shields === 0 && got.mine.pips > 0 && got.mine.shields === 1, 'Map 0: the enemy shows no pip or shield, your own card does ' + JSON.stringify([got.mine, got.foe]));
  ok(!/Diurnal|Armor|Spawn/.test(got.foeText) && /skill-q-line/.test(got.foeText) && /Diurnal/.test(got.own), 'the enemy\'s text reads "?" ' + got.foeText.slice(0, 200));
  // one pill height, whatever is in it
  const h = await pg.evaluate("(()=>{ const hs = new Set(); [...document.querySelectorAll('.board-card .badges, #handStrip .badges')].forEach(p=> hs.add(Math.round(p.offsetHeight))); const box = document.querySelector('.board-card .badges'); if(box){ box.insertAdjacentHTML('beforeend', '<span class=\"abadge\"><span class=\"p2-pip p2-col\">x<b class=\"p2-n\">3</b></span></span>'); hs.add(box.offsetHeight); } return [...hs]; })()");
  ok(h.length <= 1, 'the pip pill keeps one height ' + JSON.stringify(h));
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  await b.close(); srv.close(); done();
})().catch(e=>{ console.log(e); process.exit(1); });
