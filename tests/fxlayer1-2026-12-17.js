#!/usr/bin/env node
// 2026-12-17 (package FXLAYER1, owner: "their effects shouldn't overlay atop of their adjacent allies' cards"): the general form of guardz1. A resting per-card effect paints
// under the neighbouring cards of its row and shows only in the gaps. For each effect, a carrier between two plain neighbours (main row and a raid reserve row, both sides),
// at 390 and 1366, light and dark: every point over a neighbour (carrier parts made clickable for the test) must hit that neighbour. FX_OLD=1 drops the fix CSS (must fail).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
ok(/\.has-light, \.is-lit-by-foe\) > \.unit-light\{z-index:0;\}/.test(tpl) && /has-light/.test(fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8')), 'light pools sit under the neighbours (CSS and the has-light hook)');

// each effect: how to put it on the carrier (a .board-card); returns nothing, the page reloads the board between effects
const FX = {
  leader: "el.classList.add('is-leader'); el.insertAdjacentHTML('afterbegin', '<span class=\"leader-mark\">👑</span>');",
  guard: "el.classList.add('has-guard'); el.insertAdjacentHTML('afterbegin', '<span class=\"guard-plates\"><i class=\"gp-l\"></i><i class=\"gp-r\"></i></span>');",
  'light-aura': "el.classList.add('has-light'); el.insertAdjacentHTML('afterbegin', '<span class=\"unit-light ul-aura\"></span>');",
  'light-fire': "el.classList.add('has-light'); el.insertAdjacentHTML('afterbegin', '<span class=\"unit-light ul-fire\"></span>');",
  'light-leader': "el.classList.add('has-light'); el.insertAdjacentHTML('afterbegin', '<span class=\"unit-light ul-leader\"></span>');",
  'light-foe': "el.classList.add('is-lit-by-foe'); el.insertAdjacentHTML('afterbegin', '<span class=\"unit-light ul-foelit\"></span>');",
  shell: "el.insertAdjacentHTML('beforeend', '<span class=\"shell-up\"><i></i><i></i></span>');",
  tide: "el.insertAdjacentHTML('beforeend', '<span class=\"tide-chip tide-flow\">+1</span>');",
  wings: "el.insertAdjacentHTML('beforeend', '<span class=\"angel-wings\"><i class=\"aw-l\"></i><i class=\"aw-r\"></i></span>');",
  flying: "el.classList.add('is-flying'); el.insertAdjacentHTML('beforeend', '<span class=\"fly-shadow\"></span>');",
  frozen: "el.classList.add('is-frozen');", petrified: "el.classList.add('is-petrified');", gladiator: "el.classList.add('is-gladiator-leader');",
  floatup: "el.classList.add('eng36-floatup');", desperado: "el.classList.add('is-desperado');", raging: "el.classList.add('raging');", token: "el.classList.add('is-token');"
};

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const http = require('http'); const mime = {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png'};
  const OLD = !!process.env.FX_OLD;
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { if(OLD && u === '/') d = Buffer.from(String(d).replace(/\.board-card:is\(\.has-light, \.is-lit-by-foe\) > \.unit-light\{z-index:0;\}/, '').split('.has-light, .is-lit-by-foe').join('.x-none').replace('.board-card .leader-mark{left:-2px;', '.x-none{')); r.writeHead(200, {'content-type': mime[path.extname(f)] || 'application/octet-stream'}); r.end(d); } }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/'; const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  const OWN = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
  const BOARD = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m11', '20-7'); await new Promise(r=> setTimeout(r, 2600));
    const m = matchState, e = m.engine; m.resolving = true;
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; [-1, 0, 1].forEach(slot=>{ const c = e.makeBoardCard('dolphin-knight'); c.wait = 0; c.slot = slot; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); }); });
    m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1200)); for(let i = 0; i < 40 && document.querySelector('.board-card.is-entering, .board-card.is-attacking'); i++) await new Promise(r=> setTimeout(r, 250));
    document.querySelectorAll('.guard-plates, .leader-mark, .unit-light').forEach(x=> x.remove()); document.querySelectorAll('.board-card').forEach(c=> c.classList.remove('has-guard', 'is-leader', 'is-token', 'is-flying'));
    const st = document.createElement('style'); st.id = 'fxClick'; st.textContent = '.board-card.fx-carrier *, .board-card.fx-carrier::before, .board-card.fx-carrier::after, .board-card.fx-carrier *::before, .board-card.fx-carrier *::after{pointer-events:auto !important;}'; document.head.appendChild(st); })()`;
  // the carrier is the middle card of a row; sample points over each neighbour's tile: the hit must be in that neighbour
  const CHECK = `(sel, code)=>{ const row = document.querySelector(sel); const cards = [...row.querySelectorAll(':scope > .board-card')].filter(c=> c.querySelector('.card-tile')); if(cards.length < 3) return {err: 'row has ' + cards.length};
    const el = cards[1], keep = el.cloneNode(true); el.classList.add('fx-carrier'); new Function('el', code)(el);
    let pts = 0, bad = 0, why = []; for(const nb of [cards[0], cards[2]]){ const t = nb.querySelector(':scope > :is(.card-tile, .fly-body)') || nb, r = t.getBoundingClientRect(); if(r.width < 20) continue;
      for(let fx = .02; fx < 1; fx += .12) for(let fy = .02; fy < 1; fy += .12){ const x = r.left + r.width * fx, y = r.top + r.height * fy; if(x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue; pts++; const h = document.elementFromPoint(x, y);
        if(h && el.contains(h)){ bad++; if(why.length < 2) why.push((h && (h.tagName + '.' + String(h.className).slice(0, 40))) || 'none'); } } }
    el.replaceWith(keep); return {pts, bad, why}; }`;
  for(const [w, dark] of [[390, false], [1366, false], [390, true], [1366, true]]){
    const pg = await b.newPage({viewport: {width: w, height: w < 700 ? 844 : 860}, colorScheme: dark ? 'dark' : 'light'}); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto(url); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1300);
    await pg.evaluate(OWN); await pg.evaluate(BOARD);
    const SUM = "[...document.querySelectorAll('.board-card')].map(c=> Math.round(c.getBoundingClientRect().left * 10)).join()";
    for(let i = 0, prev = ''; i < 20; i++){ const cur = await pg.evaluate(SUM); if(cur === prev) break; prev = cur; await pg.waitForTimeout(400); }
    await pg.waitForFunction("![...document.querySelectorAll('.board-card')].some(c=> /translate3d|matrix/.test(c.style.transform || ''))", null, {timeout: 15000}).catch(()=>{});
    // a raid reserve row each side: the same three cards cloned into a reserve row (scaled, filtered)
    await pg.evaluate(`['rowMine', 'rowEnemy'].forEach(id=>{ const src = document.getElementById(id), row = document.createElement('div'); row.className = 'board-row reserve-row raid-rows ' + (id === 'rowMine' ? 'mine' : 'enemy') + ' fx-res-' + id; src.parentNode.insertBefore(row, src.nextSibling); [...src.querySelectorAll(':scope > .board-card')].filter(c=> c.querySelector('.card-tile')).forEach(c=>{ const k = c.cloneNode(true); k.classList.add('is-reserve'); row.appendChild(k); }); })`);
    await pg.waitForTimeout(500);
    if(process.env.FX_DBG){ console.log(await pg.evaluate(`(()=>{ const c = [...document.querySelectorAll('#rowMine > .board-card')]; return c.length + ' ' + c.map(k=>{ const r = k.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.width) + ' ' + (h && h.className) + ' pe=' + getComputedStyle(k).pointerEvents; }).join(' | '); })()`)); await pg.screenshot({path: '/tmp/dbg.png'}); }
    for(const [sel, label] of [['#rowMine', 'my row'], ['#rowEnemy', 'their row'], ['.fx-res-rowMine', 'my reserve row'], ['.fx-res-rowEnemy', 'their reserve row']]){
      for(const [name, code] of Object.entries(FX)){
        const res = await pg.evaluate(`(${CHECK})(${JSON.stringify(sel)}, ${JSON.stringify(code)})`).catch(e=> ({err: String(e).slice(0, 100)}));
        ok(!res.err && res.pts > 20 && res.bad === 0, `${w}${dark ? ' dark' : ''} ${label}: ${name} paints under its neighbours (${res.err || res.pts + ' points, ' + res.bad + ' wrong ' + JSON.stringify(res.why)})`);
      } }
    ok(!errs.length, `${w}${dark ? ' dark' : ''}: no page errors ${errs.join('|').slice(0, 120)}`);
    if(process.env.FX_SHOTS){ await pg.evaluate(`(()=>{ const f = (id, i, code)=>{ const c = [...document.querySelectorAll('#' + id + ' > .board-card')].filter(k=> k.querySelector('.card-tile'))[i]; new Function('el', code)(c); }; f('rowMine', 0, ${JSON.stringify(FX.leader)}); f('rowMine', 1, ${JSON.stringify(FX.guard)}); f('rowMine', 2, ${JSON.stringify(FX.leader)}); f('rowEnemy', 1, ${JSON.stringify(FX['light-aura'])}); f('rowEnemy', 0, ${JSON.stringify(FX.guard)}); document.querySelector('#battlefieldEl').classList.add('is-dark-scene'); })()`); await pg.waitForTimeout(1500); fs.mkdirSync(process.env.FX_SHOTS, {recursive: true}); await pg.screenshot({path: path.join(process.env.FX_SHOTS, `fxlayer1-${w}${dark ? '-dark' : ''}.png`)}); }
    await pg.close(); }
  await b.close(); srv.close();
}
browser().then(()=>{ console.log(fail ? `fxlayer1: ${fail} FAILED of ${n}` : `fxlayer1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part threw', e); process.exit(1); });
