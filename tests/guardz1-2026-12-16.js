#!/usr/bin/env node
// 2026-12-16 (package GUARDZ1, owner: "Guardian's shield effect should go [behind] cards"): a Guardian's plates paint under every card of its row (its own and
// its neighbours', Guardians too) and still show in the gaps. Source checks, then a browser check on a real fight: three Guardians a side, at 390 and 1366 px,
// light and dark; hit-tests (plates made clickable for the test) on a grid over each plate. GZ_SHOTS=<dir> also saves the pictures.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
ok(/\.board-row > \.board-card:is\(\.has-guard, \.is-leader, \.has-light, \.is-lit-by-foe, \.has-evo-stack, \.is-crowned, \.phase-aura, \.tf-gilded, \.tf-veteran, \.tf-enraged, \.tf-matured, \.tf-championed, \.evo-evolved, \.is-blooming, \.is-invincible, \.is-gladiator-leader, \.raid-tele, \.tk-subject, \.has-revive, \.is-cursed, \.has-cd1\):not\(\.is-attacking\):not\(\.is-entering\)\{z-index:auto; isolation:auto;\}/.test(tpl), 'a resting Guardian or leader card is no stacking context');
ok(/\.board-row > \.board-card\.is-leader::before\{z-index:2;\} \.board-row > \.board-card \.leader-mark\{z-index:2;\}/.test(tpl), 'ring and crown above the plates (1-2), below a lunging card (8)');
ok(/\.board-card:is\(\.has-guard, \.is-leader, \.has-light, \.is-lit-by-foe, \.has-evo-stack, \.is-crowned, \.phase-aura, \.tf-gilded, \.tf-veteran, \.tf-enraged, \.tf-matured, \.tf-championed, \.evo-evolved, \.is-blooming, \.is-invincible, \.is-gladiator-leader, \.raid-tele, \.tk-subject, \.has-revive, \.is-cursed, \.has-cd1\) > :is\(\.card-tile, \.fly-body\)\{position:relative; z-index:1;\}/.test(tpl) && /\.board-card:is\(\.has-guard, \.is-leader, \.has-light, \.is-lit-by-foe, \.has-evo-stack, \.is-crowned, \.phase-aura, \.tf-gilded, \.tf-veteran, \.tf-enraged, \.tf-matured, \.tf-championed, \.evo-evolved, \.is-blooming, \.is-invincible, \.is-gladiator-leader, \.raid-tele, \.tk-subject, \.has-revive, \.is-cursed, \.has-cd1\) > \.guard-plates(, [^{]*)?\{z-index:0;\}/.test(tpl), 'tile level 1, plates level 0');

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const http = require('http'); const mime = {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png'};
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200, {'content-type': mime[path.extname(f)] || 'application/octet-stream'}); r.end(d); } }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/'; const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  const OWN = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
  const BOARD = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m11', '20-7'); await new Promise(r=> setTimeout(r, 2600));
    const m = matchState, e = m.engine; m.resolving = true; const uids = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
    const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.slot = slot; const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); uids[pid + ':' + slot] = c.uid; });
    const three = [-1, 0, 1].map(k=> ['dolphin-knight', k]); /* 2026-12-17: slots -1 and 1 are marked leaders below, so the middle Guardian has a leader on each side (more than three would go to the scaled reserve row) */ put(1, three); put(2, three);
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left.sort((a, b)=> b.slot - a.slot); pl.row.right.sort((a, b)=> a.slot - b.slot); });
    m.replayCards = null; renderMatchUI(); [-1, 1].forEach(k=>{ const el = boardCardEl(uids['1:' + k]); el.classList.add('is-leader'); }); await new Promise(r=> setTimeout(r, 1200)); for(let i = 0; i < 40 && document.querySelector('.board-card.is-entering, .board-card.is-attacking'); i++) await new Promise(r=> setTimeout(r, 250)); window.__u = uids; return uids; })()`;
  // plates made clickable; sample a grid over every plate: a point inside another card must hit that card, a point in no card must hit a plate
  const CHECK = `(()=>{ const cards = [...document.querySelectorAll('.board-card')].map(c=> ({c, r: (c.closest('.reserve-row') && c.querySelector(':scope > :is(.card-tile, .fly-body)') || c).getBoundingClientRect()})).filter(x=> x.r.width > 0 && getComputedStyle(x.c).opacity > .5 && document.elementFromPoint(x.r.left + x.r.width / 2, x.r.top + x.r.height / 2) && x.c.contains(document.elementFromPoint(x.r.left + x.r.width / 2, x.r.top + x.r.height / 2))); /* a card that is really on show */
    const st = document.createElement('style'); st.textContent = '.guard-plates, .guard-plates i{pointer-events:auto !important;}'; document.head.appendChild(st);
    let over = 0, overBad = 0, gap = 0, gapBad = 0, plates = 0, why = [];
    for(const {c, r} of cards){ const gp = c.querySelector('.guard-plates'); if(!gp) continue; plates++;
      for(const i of gp.querySelectorAll('i')){ const pr = i.getBoundingClientRect(); if(pr.width < 2) continue;
        for(let fx = .1; fx < 1; fx += .2) for(let fy = .1; fy < 1; fy += .2){ const x = pr.left + pr.width * fx, y = pr.top + pr.height * fy;
          if(x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
          const inOwn = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; if(inOwn) continue;
          const other = cards.find(o=> o.c !== c && x >= o.r.left + 1 && x <= o.r.right - 1 && y >= o.r.top + 1 && y <= o.r.bottom - 1);
          const hit = document.elementFromPoint(x, y);
          if(other && hit && !hit.closest('.board-card')) continue; /* 2026-12-31: the Health bar lies over the added row on a phone */ if(other){ over++; if(!hit || !other.c.contains(hit)){ overBad++; if(why.length < 3) why.push([hit && (hit.tagName + '.' + hit.className + ' in ' + (hit.closest('.board-card') || {}).className), c.className.slice(0,30), Math.round(x), Math.round(y), JSON.stringify(other.r)]); } }
          else { gap++; if(!hit || !hit.closest('.guard-plates')) gapBad++; } } } }
    st.remove(); return {plates, over, overBad, gap, gapBad, why}; })()`;
  for(const [w, dark] of [[390, false], [1366, false], [390, true], [1366, true]]){
    const pg = await b.newPage({viewport: {width: w, height: w < 700 ? 844 : 860}, colorScheme: dark ? 'dark' : 'light'}); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto(url); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1300);
    await pg.evaluate(OWN); await pg.evaluate(BOARD);
    const SUM = "[...document.querySelectorAll('.board-card')].map(c=> Math.round(c.getBoundingClientRect().left * 10)).join()"; // the row has stopped moving
    for(let i = 0, prev = ''; i < 20; i++){ const cur = await pg.evaluate(SUM); if(cur === prev) break; prev = cur; await pg.waitForTimeout(400); }
    await pg.waitForFunction("![...document.querySelectorAll('.board-card')].some(c=> /translate3d|matrix/.test(c.style.transform || ''))", null, {timeout: 15000}).catch(()=>{}); // a row slide (FLIP) has ended: a card with an inline transform is a stacking context
    const tag = `${w}${dark ? ' dark' : ''}`, res = await pg.evaluate(CHECK);
    ok(res.plates >= 2, `${tag}: Guardians drawn (${res.plates})`); ok(res.over > 0 && res.overBad === 0, `${tag}: plates paint under the neighbour cards (${res.over} points, ${res.overBad} wrong ${JSON.stringify(res.why).slice(0, 400)})`);
    ok(res.gap > 0 && res.gapBad === 0, `${tag}: plates still show in the gaps (${res.gap} points, ${res.gapBad} wrong)`); ok(!errs.length, `${tag}: no page errors ${errs.join('|').slice(0, 120)}`);
    { // 2026-12-17 (package GUARDZ2): the same three Guardians in a scaled reserve row (a raid's reserve row: raid-rows, is-reserve cards, a filtered row): no card of it is a stacking context, and the plates still go under the neighbours
      const mv = await pg.evaluate(`(()=>{ const src = document.getElementById('rowMine'), row = document.createElement('div'); row.className = 'board-row reserve-row mine raid-rows'; src.parentNode.insertBefore(row, src.nextSibling); [...src.querySelectorAll(':scope > .board-card')].forEach(c=> { c.classList.add('is-reserve'); row.appendChild(c); }); return row.children.length; })()`);
      await pg.waitForTimeout(600); await pg.waitForFunction("![...document.querySelectorAll('.board-card')].some(c=> /translate3d|matrix/.test(c.style.transform || ''))", null, {timeout: 15000}).catch(()=>{});
      const rr = await pg.evaluate(CHECK), st = await pg.evaluate(`(()=>{ const c = document.querySelector('.reserve-row > .board-card.has-guard'); const cs = getComputedStyle(c), t = getComputedStyle(c.querySelector(":scope > :is(.card-tile, .fly-body)")); return {card: cs.transform, zi: cs.zIndex, tile: t.scale, rowf: getComputedStyle(c.parentNode).filter, cf: cs.filter, iso: cs.isolation, wc: cs.willChange, f: cs.filter, o: cs.opacity, pos: cs.position}; })()`);
      ok(mv >= 3 && st.card === 'none' && st.zi === 'auto' && st.tile === '0.966' && st.cf === 'none', `${tag}: a reserve-row Guardian is no stacking context, its tile is scaled (${JSON.stringify(st)})`);
      ok(rr.over > 0 && rr.overBad === 0, `${tag}: reserve row: plates paint under the neighbour cards (${rr.over} points, ${rr.overBad} wrong ${JSON.stringify(rr.why).slice(0, 300)})`);
      if(process.env.GZ_SHOTS) await pg.screenshot({path: path.join(process.env.GZ_SHOTS, `guardz2-reserve-${w}${dark ? '-dark' : ''}.png`)}); }
    if(process.env.GZ_SHOTS){ fs.mkdirSync(process.env.GZ_SHOTS, {recursive: true}); await pg.screenshot({path: path.join(process.env.GZ_SHOTS, `guardz1-${w}${dark ? '-dark' : ''}.png`)}); }
    if(w === 1366 && !dark){ // during an attack: the middle Guardian of my row lunges (its own layer, tile lifted); its plates follow and stay under its tile
      const hit = await pg.evaluate(`(async()=>{ const el = boardCardEl(window.__u['1:0']); el.classList.add('is-attacking'); const t = el.querySelector('.card-tile'); t.style.transform = 'translate(0px, -40px) scale(1.08)'; await new Promise(r=> setTimeout(r, 300));
        const st = document.createElement('style'); st.textContent = '.guard-plates, .guard-plates i{pointer-events:auto !important;}'; document.head.appendChild(st); const r = t.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {tile: !!h && t.contains(h), follows: el.querySelector('.guard-plates').style.transform === t.style.transform}; })()`);
      ok(hit.tile, `${tag}: a lunging Guardian's tile is above its own plates`); ok(hit.follows, `${tag}: the plates follow the lunge`);
      if(process.env.GZ_SHOTS) await pg.screenshot({path: path.join(process.env.GZ_SHOTS, 'guardz1-1366-attack.png')}); }
    await pg.close(); }
  await b.close(); srv.close();
}
browser().then(()=>{ console.log(fail ? `guardz1: ${fail} FAILED of ${n}` : `guardz1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part threw', e); process.exit(1); });
