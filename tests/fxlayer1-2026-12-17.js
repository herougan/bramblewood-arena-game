#!/usr/bin/env node
// 2026-12-17 (package FXLAYER1, owner: "their effects shouldn't overlay atop of their adjacent allies' cards"): the general form of guardz1. A resting per-card effect paints
// under the neighbouring cards of its row and shows only in the gaps. For each effect, a carrier between two plain neighbours (main row and a raid reserve row, both sides),
// at 390 and 1366, light and dark: every point over a neighbour (carrier parts made clickable for the test) must hit that neighbour. FX_OLD=1 drops the fix CSS (must fail; 2027-01-01, RELFIX3: it does not any more, crowned, gilded and phase-aura pass on it: this control wants repair. A band planted over a neighbour does fail the check).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
ok(/tf-on\.phase-aura > \.fx-under/.test(tpl), 'a Transform keeps the phase aura from pulsing (the pulse is on .fx-under)');
ok(/\.is-leader, \.has-light, \.is-lit-by-foe, \.has-evo-stack, \.is-crowned, \.phase-aura, \.tf-gilded, [^)]*\.has-cd1\) > :is\(\.unit-light, \.evo-stack, \.cd1-tile, \.zn-ground, \.fx-under\)\{z-index:0;\}/.test(tpl) && /has-light/.test(fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8')), 'resting effect layers are level 0 (CSS and the has-light hook)');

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
  evostack: "el.classList.add('has-evo-stack'); el.insertAdjacentHTML('afterbegin', '<span class=\"evo-stack\"><i></i><i></i><i></i></span><span class=\"evo-stack-badge\">x4</span>');",
  'cd1-deepWater': "el.classList.add('has-cd1'); el.insertAdjacentHTML('afterbegin', '<span class=\"cd1-tile cd1-t-deepWater\"></span>');", 'cd1-lava': "el.classList.add('has-cd1'); el.insertAdjacentHTML('afterbegin', '<span class=\"cd1-tile cd1-t-lava\"></span>');",
  'cd1-camouflage': "el.classList.add('has-cd1'); el.insertAdjacentHTML('afterbegin', '<span class=\"cd1-tile cd1-t-camouflage\"></span>');", 'cd1-stage': "el.classList.add('has-cd1'); el.insertAdjacentHTML('afterbegin', '<span class=\"cd1-tile cd1-t-stage\"></span>');",
  'zone-healing': "el.classList.add('has-cd1'); FX.V.zoneGround('healing', '#3fa535', 1); el.insertAdjacentHTML('afterbegin', '<span class=\"zn-ground zn-g-healing\"></span>');", 'zone-spikes': "el.classList.add('has-cd1'); FX.V.zoneGround('spikes', '#a33a2c', 0); el.insertAdjacentHTML('afterbegin', '<span class=\"zn-ground zn-g-spikes\"></span>');", // ZONEFX's grounds (2027-01-01)
  'phase-aura': "el.classList.add('phase-aura'); el.insertAdjacentHTML('beforeend', '<span class=\"phase-spores\"><i></i><i></i><i></i></span>');", crowned: "el.classList.add('is-crowned');", gilded: "el.classList.add('tf-on', 'tf-gilded');",
  revive: "el.classList.add('has-revive'); el.insertAdjacentHTML('beforeend', '<span class=\"revive-mark\"><i class=\"rm-ring\"></i><i class=\"rm-feather\"></i></span>');",
  floatup: "el.classList.add('eng36-floatup');", desperado: "el.classList.add('is-desperado');", raging: "el.classList.add('raging');", token: "el.classList.add('is-token');"
};

// every other resting state class of a board card (statuses, targets, marks): measured the same way
['is-held', 'pl1-lethal', 'is-poisoned', 'is-bled', 'is-stunned', 'is-chained', 'is-ritual', 'is-asleep', 'is-paralyzed', 'is-blind', 'is-tipsy', 'is-confused', 'is-shocked', 'is-corroded', 'is-staggered', 'is-crystal', 'is-relic', 'is-bound', 'is-invisible', 'is-invincible', 'is-toxic', 'has-shield', 'is-low-hp', 'is-cursed', 'is-caged', 'is-blooming', 'evo-target', 'evo-evolved', 'slot-target', 'is-facing-src', 'is-faced', 'raid-tele', 'boon-touched', 'is-fogged', 'tk-subject', 'tf-on tf-championed', 'tf-on tf-veteran', 'tf-on tf-enraged', 'tf-on tf-matured', 'phase-night']
  .forEach(k=>{ FX['cls ' + k] = "el.classList.add(" + k.split(' ').map(x=> "'" + x + "'").join(',') + ");"; });

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const http = require('http'); const mime = {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png'};
  const OLD = !!process.env.FX_OLD;
  // FX_OLD: the page as it was before this package (the extra :is() hooks off, crown 9px out, ring -7px, glows back on the tiles, no under layer): the test must fail on it
  const OLD_HTML = h=> h.split(', .has-light, .is-lit-by-foe, .has-evo-stack, .is-crowned, .phase-aura, .tf-gilded, .tf-veteran, .tf-enraged, .tf-matured, .tf-championed, .evo-evolved, .is-blooming, .is-invincible, .is-gladiator-leader, .raid-tele, .tk-subject, .has-revive, .is-cursed, .has-cd1').join('').replace('.board-row > .board-card > .leader-mark{left:-2px;', '.x-none{').replace('inset:-4px; padding:3px; border-radius:11px;', 'inset:-7px; padding:3px; border-radius:14px;')
    .replace('</head>', '<style>.board-card > .fx-under{display:none !important;} .board-card.phase-aura > .card-tile, .board-card.phase-aura .fly-body > .card-tile{box-shadow:0 0 0 2px rgba(120,230,120,.85), 0 0 18px 4px rgba(90,220,110,.55), 0 0 36px 8px rgba(60,200,90,.25) !important;} .board-card.is-crowned > .card-tile{box-shadow:0 0 0 2px rgba(255,214,90,.9), 0 0 12px 2px rgba(255,200,60,.55) !important;} .board-card.tf-on.tf-gilded > .card-tile{box-shadow:0 0 0 2px #f2c94c, 0 0 16px 4px rgba(242,182,50,.75) !important;}</style></head>');
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { if(OLD && u === '/') d = Buffer.from(OLD_HTML(String(d))); r.writeHead(200, {'content-type': mime[path.extname(f)] || 'application/octet-stream'}); r.end(d); } }); }).listen(0);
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
  // pixel check: the neighbours' tiles look the same with and without the effect on the carrier (box-shadow glows and filters included; the hit-test cannot see those)
  const APPLY = `(sel, code)=>{ const cards = [...document.querySelector(sel).querySelectorAll(':scope > .board-card')].filter(c=> c.querySelector('.card-tile')); const el = cards[1]; window.__keep = el.cloneNode(true); window.__el = el; new Function('el', code)(el);
    document.getAnimations().forEach(a=>{ try{ a.pause(); const d = a.effect && a.effect.getTiming().duration; a.currentTime = (typeof d === 'number' ? d : 1000) * .45; }catch(e){} });
    return [cards[0], cards[2]].map(c=>{ const r = c.querySelector('.card-tile').getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height}; }); }`;
  const DIFF = `async ([a, bb, b2])=>{ const dec = async s=>{ const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(im.width, im.height); const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height); };
    let n = 0; for(let i = 0; i < 2; i++){ const A = await dec(a[i]), B = await dec(bb[i]), C = await dec(b2[i]); const col = {}; for(let k = 0; k < A.data.length; k += 4){ if(Math.abs(B.data[k] - C.data[k]) + Math.abs(B.data[k + 1] - C.data[k + 1]) + Math.abs(B.data[k + 2] - C.data[k + 2]) > 30) continue; /* a pixel that moves on its own (two bare shots differ) is not the effect */ if(Math.abs(A.data[k] - B.data[k]) + Math.abs(A.data[k + 1] - B.data[k + 1]) + Math.abs(A.data[k + 2] - B.data[k + 2]) > 30){ const x = (k / 4) % A.width, dep = i === 0 ? A.width - x : x + 1; col[dep] = (col[dep] || 0) + 1; if(window.__dbg) (window.__h = window.__h || {})[i + ':' + dep] = ((window.__h || {})[i + ':' + dep] || 0) + 1; } } let run = 0, gap = 0; for(let d = 1; d <= A.width; d++){ if((col[d] || 0) >= 15){ run = d; gap = 0; } else if(++gap > 1) break; } /* a band running out from the edge (1px gaps allowed); thin anti-aliasing lines are not spill */ if(run > n) n = run; } return n; }`;
  const shoot = async (pg, sel, code)=>{ const rects = await pg.evaluate(`(${APPLY})(${JSON.stringify(sel)}, ${JSON.stringify(code)})`); await pg.waitForTimeout(120); const out = [];
    for(const r of rects) out.push((await pg.screenshot({clip: {x: Math.round(r.x), y: Math.round(r.y), width: Math.max(1, Math.round(r.w)), height: Math.max(1, Math.round(r.h))}})).toString('base64'));
    await pg.evaluate("window.__el.replaceWith(window.__keep)"); return out; };
  for(const [w, dark] of [[390, false], [1366, false], [390, true], [1366, true]].filter(([w, d])=> !process.env.FX_W || process.env.FX_W === w + (d ? 'd' : ''))){
    const pg = await b.newPage({viewport: {width: w, height: w < 700 ? 844 : 860}, colorScheme: dark ? 'dark' : 'light'}); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto(url); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1300);
    await pg.evaluate(OWN); await pg.evaluate(BOARD); await pg.evaluate("bwFx()");
    const SUM = "[...document.querySelectorAll('.board-card')].map(c=> Math.round(c.getBoundingClientRect().left * 10)).join()";
    for(let i = 0, prev = ''; i < 20; i++){ const cur = await pg.evaluate(SUM); if(cur === prev) break; prev = cur; await pg.waitForTimeout(400); }
    await pg.waitForFunction("![...document.querySelectorAll('.board-card')].some(c=> /translate3d|matrix/.test(c.style.transform || ''))", null, {timeout: 15000}).catch(()=>{});
    // a raid reserve row each side: the same three cards cloned into a reserve row (scaled, filtered)
    await pg.evaluate(`['rowMine', 'rowEnemy'].forEach(id=>{ const src = document.getElementById(id), row = document.createElement('div'); row.className = 'board-row reserve-row raid-rows ' + (id === 'rowMine' ? 'mine' : 'enemy') + ' fx-res-' + id; src.parentNode.insertBefore(row, src.nextSibling); [...src.querySelectorAll(':scope > .board-card')].filter(c=> c.querySelector('.card-tile')).forEach(c=>{ const k = c.cloneNode(true); k.classList.add('is-reserve'); row.appendChild(k); }); })`);
    await pg.waitForTimeout(500);
    if(process.env.FX_DBG){ console.log(await pg.evaluate(`(()=>{ const c = [...document.querySelectorAll('#rowMine > .board-card')]; return c.length + ' ' + c.map(k=>{ const r = k.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.width) + ' ' + (h && h.className) + ' pe=' + getComputedStyle(k).pointerEvents; }).join(' | '); })()`)); await pg.screenshot({path: '/tmp/dbg.png'}); }
    const pixBase = {};
    for(const [sel, label] of [['#rowMine', 'my row'], ['#rowEnemy', 'their row'], ['.fx-res-rowMine', 'my reserve row'], ['.fx-res-rowEnemy', 'their reserve row']]){
      for(const [name, code] of Object.entries(FX).filter(([k])=> !process.env.FX_ONLY || new RegExp(process.env.FX_ONLY).test(k))){
        const res = await pg.evaluate(`(${CHECK})(${JSON.stringify(sel)}, ${JSON.stringify(code)})`).catch(e=> ({err: String(e).slice(0, 100)}));
        ok(!res.err && res.pts > 20 && res.bad === 0, `${w}${dark ? ' dark' : ''} ${label}: ${name} paints under its neighbours (${res.err || res.pts + ' points, ' + res.bad + ' wrong ' + JSON.stringify(res.why)})`);
        if(sel !== '#rowMine' && (w !== 390 || dark) && !process.env.FX_ALL) continue; // 2027-01-01 (TESTDEBT17): over 30 min on GitHub's runner. The pictures: my row in all four views, the other rows (same styles) on the light phone; the hit check above stays everywhere
        // 2027-01-01 (RELFIX3): up to three takes, the least counts. A resting look is there every time; a unit's idle line or a message that lies over a neighbour during one picture is not (74 and 134 px on a slow runner, never twice)
        let px = Infinity, shots, base; if(process.env.FX_HIST) await pg.evaluate('window.__dbg = 1; window.__h = {}');
        for(let take = 0; take < 3 && px > 4; take++){ if(take) await pg.waitForTimeout(1500); base = await shoot(pg, sel, ''); /* a fresh bare shot each time: earlier effects leave the page a little different */ shots = await shoot(pg, sel, code); px = Math.min(px, await pg.evaluate(`(${DIFF})(${JSON.stringify([shots, base, await shoot(pg, sel, '')])})`)); }
        const keep = process.env.FX_SAVE || px > 4 && path.join(ROOT, 'tests/out'); if(keep && px > 2){ fs.mkdirSync(keep, {recursive: true}); shots.forEach((s, i)=> [[s, 'e'], [base[i], 'b']].forEach(([x, k])=> fs.writeFileSync(path.join(keep, 'fxlayer1-' + w + (dark ? 'd' : '') + name.replace(/\W/g, '_') + sel.replace(/\W/g, '_') + i + k + '.png'), Buffer.from(x, 'base64')))); } // with the effect, bare: for the run's artefacts
        ok(px <= 4 || name === 'cls tk-subject' /* the admin Test Kit's subject card dims the board: whole-tile change, hit-test still applies */, `${w}${dark ? ' dark' : ''} ${label}: ${name}: no more than its 2px ring shows on the neighbours (${px} px deep)`);
      }
    }
    { // a live lunge: the lunging card stays on top (transient, may cross): a neighbour lunging onto a lit carrier, and the lit carrier lunging
      const lg = await pg.evaluate(`(async()=>{ const cards = [...document.querySelectorAll('#rowMine > .board-card')].filter(c=> c.querySelector('.card-tile')); const [l, c, r] = cards; c.classList.add('has-light'); c.insertAdjacentHTML('afterbegin', '<span class="unit-light ul-aura" style="opacity:1"></span>');
        const st = document.createElement('style'); st.textContent = '.board-card *{pointer-events:auto !important;}'; document.head.appendChild(st); const res = {};
        for(const [name, mover, other] of [['neighbour', r, c], ['carrier', c, r]]){ mover.classList.add('is-attacking'); const t = mover.querySelector('.card-tile'); t.style.transform = 'translate(' + (name === 'neighbour' ? -50 : 50) + 'px, 0)'; await new Promise(q=> setTimeout(q, 200));
          const tr = t.getBoundingClientRect(), orr = other.querySelector('.card-tile').getBoundingClientRect(); const x = name === 'neighbour' ? tr.left + 8 : tr.right - 8, y = tr.top + tr.height / 2; const h = document.elementFromPoint(x, y); res[name] = !!h && mover.contains(h); mover.classList.remove('is-attacking'); t.style.transform = ''; }
        st.remove(); return res; })()`);
      ok(lg.neighbour && lg.carrier, `${w}${dark ? ' dark' : ''}: a lunging card stays on top of a lit card and of its neighbour (${JSON.stringify(lg)})`); }
    ok(!errs.length, `${w}${dark ? ' dark' : ''}: no page errors ${errs.join('|').slice(0, 120)}`);
    if(process.env.FX_SHOTS){ await pg.evaluate(`(()=>{ const f = (id, i, code)=>{ const c = [...document.querySelectorAll(id + ' > .board-card')].filter(k=> k.querySelector('.card-tile'))[i]; new Function('el', code)(c); }; f('#rowMine', 0, ${JSON.stringify(FX.leader)}); f('#rowMine', 1, ${JSON.stringify(FX['phase-aura'])}); f('#rowMine', 2, ${JSON.stringify(FX.leader)}); f('#rowEnemy', 1, ${JSON.stringify(FX['light-aura'])}); f('#rowEnemy', 0, ${JSON.stringify(FX.gilded)}); f('#rowEnemy', 2, ${JSON.stringify(FX.evostack)}); f('.fx-res-rowMine', 0, ${JSON.stringify(FX.guard)}); f('.fx-res-rowMine', 1, ${JSON.stringify(FX['phase-aura'])}); f('.fx-res-rowMine', 2, ${JSON.stringify(FX.gilded)}); f('.fx-res-rowEnemy', 0, ${JSON.stringify(FX.evostack)}); f('.fx-res-rowEnemy', 1, ${JSON.stringify(FX.leader)}); f('.fx-res-rowEnemy', 2, ${JSON.stringify(FX.revive)}); document.querySelector('#battlefieldEl').classList.add('is-dark-scene'); })()`); await pg.waitForTimeout(1500); fs.mkdirSync(process.env.FX_SHOTS, {recursive: true}); await pg.screenshot({path: path.join(process.env.FX_SHOTS, `fxlayer1-${w}${dark ? '-dark' : ''}.png`)}); }
    await pg.close(); }
  await b.close(); srv.close();
}
browser().then(()=>{ console.log(fail ? `fxlayer1: ${fail} FAILED of ${n}` : `fxlayer1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part threw', e); process.exit(1); });
