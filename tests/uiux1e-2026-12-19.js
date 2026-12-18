#!/usr/bin/env node
// 2026-12-19 (package UIUX1-E, owner 12-16 22:59: "Existing battle board is good but, hand can be shown like 2."): the fight's hand fans low with bigger cards and a cost pip each,
// a left rail of both castles' Health / Lumber, a right rail (bar on a phone) of 44 px icon tools with aria-labels, Pass at the bottom right; dragging a card still plays it.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8'), app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/UIUX1E:BEGIN/.test(tpl) && /--match-card-w:96px/.test(tpl), 'the phone hand is 96 px wide cards');
ok(/function fightRailSync/.test(app) && /function fightPassEl/.test(app) && /anchor:\(\)=> fightPassEl\(\)/.test(app), 'the left rail and the Pass coach anchor are in the app');
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const http = require('http'); const mime = {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png'};
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200, {'content-type': mime[path.extname(u === '/' ? 'a.html' : u)] || 'application/octet-stream'}); r.end(d); } }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/'; const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  const OWN = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
  for(const [w, h] of [[390, 844], [820, 1000], [1366, 860]]){
    const pg = await b.newPage({viewport: {width: w, height: h}}); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto(url); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1300);
    await pg.evaluate(OWN); await pg.evaluate("switchTab('play'); startConquestMatch('m11', '20-7');");
    await pg.waitForFunction("document.querySelectorAll('#handStrip > .card-tile').length >= 3 && !document.querySelector('.vs-intro, .match-intro')", null, {timeout: 30000}).catch(()=>{});
    await pg.waitForTimeout(2500);
    const info = await pg.evaluate(`(()=>{ const cs = [...document.querySelectorAll('#handStrip > .card-tile[data-handuid]')], R = e=> e.getBoundingClientRect();
      const bar = document.getElementById('nav3FightBar'), rail = document.getElementById('fightRailL'), btns = bar ? [...bar.querySelectorAll('button')].filter(x=> !x.hidden && x.offsetParent) : [];
      const pass = document.getElementById('n3fPass'), pr = pass && R(pass), rr = rail && R(rail);
      return {n: cs.length, w: cs.length ? Math.round(R(cs[0]).width) : 0, pips: cs.filter(c=> c.querySelector(':scope > .costbadge')).length, fan: cs.length > 2 ? getComputedStyle(cs[0]).rotate + '|' + getComputedStyle(cs[cs.length-1]).rotate : '',
        tools: btns.filter(x=> x !== pass).map(x=> ({id: x.id || x.dataset.real, w: Math.round(R(x).width), h: Math.round(R(x).height), a: !!x.getAttribute('aria-label')})),
        pass: pr ? {r: Math.round(pr.right), b: Math.round(pr.bottom), bg: getComputedStyle(pass).backgroundColor} : null, vw: innerWidth, vh: innerHeight,
        rail: rr ? {l: Math.round(rr.left), t: Math.round(rr.top), w: Math.round(rr.width), chips: rail.querySelectorAll('.fr-chip').length, pe: getComputedStyle(rail).pointerEvents, lbl: [...rail.querySelectorAll('.fr-chip')].every(c=> c.getAttribute('aria-label'))} : null,
        inView: cs.every(c=> { const r = R(c); return r.left >= -2 && r.right <= innerWidth + 3; }), ox: document.documentElement.scrollWidth - innerWidth }; })()`);
    const L = w + ': ';
    ok(info.n >= 3, L + 'a full hand (' + info.n + ')');
    ok(info.w >= (w < 561 ? 88 : 88), L + 'hand cards >= 88 px wide (' + info.w + ')');
    ok(info.pips === info.n, L + 'every hand card has a cost pip (' + info.pips + '/' + info.n + ')');
    ok(/-?\d/.test(info.fan) && info.fan.split('|')[0] !== info.fan.split('|')[1], L + 'the hand fans (' + info.fan + ')');
    ok(info.inView, L + 'every hand card is on screen'); ok(info.ox <= 1, L + 'no sideways scroll (' + info.ox + ')');
    ok(info.rail && info.rail.chips >= 4 && info.rail.l >= 0 && info.rail.w <= 60 && info.rail.pe === 'none' && info.rail.lbl, L + 'the left rail: both castles Health + Lumber, labelled, click-through ' + JSON.stringify(info.rail));
    ok(info.tools.length >= 4 && info.tools.every(t=> t.w >= 44 && t.h >= 44 && t.a), L + 'the tools are 44 px icons with aria-labels ' + JSON.stringify(info.tools));
    ok(info.pass && info.pass.r > info.vw * .8 && (w >= 900 || info.pass.b > info.vh - 30) && info.pass.bg !== 'rgba(0, 0, 0, 0)', L + 'Pass at the bottom right ' + JSON.stringify(info.pass));
    // drag a card to my row: it leaves the hand
    const before = info.n;
    await pg.evaluate("(()=>{ if(!document.querySelector('#handStrip > .card-tile.playable')){ const m = matchState, me = m.players[viewerHandPid(m)]; me.lumber = 9; me.stone = 9; renderHand(); } })()"); await pg.waitForTimeout(300);
    const cid = await pg.evaluate("(()=>{ const c = [...document.querySelectorAll('#handStrip > .card-tile.playable')][0]; return c ? c.getAttribute('data-handuid') : null; })()");
    if(cid){ const card = pg.locator('#handStrip > .card-tile[data-handuid="' + cid + '"]'); await card.scrollIntoViewIfNeeded().catch(()=>{});
      await card.dragTo(pg.locator('#rowMine'), {timeout: 8000}).catch(e=> console.log('   (drag threw ' + String(e).slice(0, 80) + ')')); await pg.waitForTimeout(1500);
      const after = await pg.evaluate("document.querySelectorAll('#handStrip > .card-tile[data-handuid]').length");
      ok(after < before || !(await pg.evaluate('!!document.querySelector(\'#handStrip [data-handuid="' + cid + '"]\')')), L + 'dragging a card onto the row plays it (' + before + ' -> ' + after + ')'); }
    else ok(false, L + 'a playable card to drag');
    ok(!errs.length, L + 'no page errors ' + errs.join('|').slice(0, 120));
    await pg.close(); }
  await b.close(); srv.close();
}
browser().then(()=>{ console.log(fail ? `uiux1e: ${fail} FAILED of ${n}` : `uiux1e: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part threw', e); process.exit(1); });
