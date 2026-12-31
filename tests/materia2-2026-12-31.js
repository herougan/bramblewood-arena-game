#!/usr/bin/env node
// 2026-12-31 (package MATERIA2, owner 12-27 #2: "don't show materia as cards. Show glowing borders around materia icons"): one drawing of a material.
//   1. source: every material card and crystal has a family; five families, each its own shape and colour token; the drop rate is as it was
//   2. the built page: Inventory, Forge, socket, results, chest and fight drop draw the icon and no card tile; tap for name and use; the fight drop's
//      moment ends by itself, a tap skips it, reduced motion holds it still, Effects None shows nothing; 360 px, German and Tamil
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = rd('arena_app.js'), tpl = rd('arena_template.html');

// ---- 1. source
const block = app.slice(app.indexOf('// MATERIA2:BEGIN'), app.indexOf('// MATERIA2:END'));
const look = new Function('TX', block.slice(block.indexOf('const MAT_LOOK'), block.indexOf('let matWired')) + '\nreturn MAT_LOOK;')(k=> k);
const mats = [...app.matchAll(/\['iron-shard','river-pearl'[^\]]*'strange-materia'\]/g)][0][0].match(/[a-z-]+[a-z]/g);
ok(mats.length === 7 && mats.every(id=> look[id] && typeof look[id][1] === 'function'), 'the seven material cards each have a family and a use line');
ok(['ember', 'tide', 'grove', 'stone'].every(k=> look[k]), 'the four crystals have a family');
const fams = [...new Set(Object.values(look).map(v=> v[0]))];
ok(fams.length === 5, 'five families (' + fams + ')');
for(const f of fams){ ok((tpl.match(new RegExp('--mat-' + f + ':#', 'g')) || []).length === 3, f + ': its colour token, defined three times'); ok(new RegExp('\\.mat-fam-' + f + '\\{--mc:var\\(--mat-' + f + '\\)').test(tpl), f + ': its rule'); }
const shapes = fams.map(f=> (tpl.match(new RegExp('\\.mat-fam-' + f + '\\{[^}]*?--mshape:([^;}]+)')) || [0, 'default'])[1]);
ok(new Set(shapes).size === fams.length, 'each family its own shape, so it reads without colour');
ok(!/\.mat-[^{]*\{[^}]*(animation|filter\s*:)/.test(tpl), 'the glow is a still gradient: no animation, no filter');
ok(/const LOOT1 = \{chance: 0\.3, max: 6, shard: 0\.005, shardId: 'iron-shard'\};/.test(app), 'the drop rates are unchanged');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
const SKIP = lang=> "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + (lang ? `localStorage.setItem('bramblewood_lang_v1','${lang}');` : '');
const SEED = ()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.res3ForgeTabOpen = ()=> true; window.socketsRevealed = ()=> true;
  ['iron-shard','river-pearl','tempering-stone','ember-core','dragon-scale','abyssal-ink','strange-materia'].forEach(id=>{ for(let i = ownedCount(id); i < 3; i++) unlockCardForPlayer(id, 'materia'); });
  Object.assign(materiaStore(), {ember:3, tide:1, grove:2, stone:0}); saveMateria(); myCurrencies.dust = 9000; myCurrencies.gold = 9000; saveCurrencies(); };
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile.call(fs, path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(vp, o)=>{ o = o || {}; const pg = await b.newPage({viewport: vp, reducedMotion: o.reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP(o.lang)); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof matIconHTML === 'function' && typeof renderForge === 'function' && typeof loot1Spawn === 'function' && window.FX, null, {timeout: 90000});
    await pg.evaluate(SEED); await pg.waitForTimeout(900); return pg; };
  try{
    const pg = await open({width: 390, height: 844});
    const tiles = await pg.evaluate(()=>{ const d = getCardDefs()['ember-core'], h = s=>{ const e = document.createElement('div'); e.innerHTML = s; return e; };
      const a = h(cardTileHTML(d)), c = h(cardTileHTML(d, {asCard: true})), chest = chest4Face('materia', 'river-pearl'), cost = btnCostHTML({mats: {'iron-shard': 2}}), g = matIconHTML('tide2');
      return {plain: !!a.querySelector('.mat-tile .mat-ico') && !a.querySelector('.card-tile'), card: !!c.querySelector('.card-tile') && !c.querySelector('.mat-ico'), chest: /mat-ico[^"]*mat-fam-water/.test(chest), cost: /mat-sm mat-fam-earth/.test(cost), greater: /mat-greater/.test(g), other: matIconHTML('bramble-sprout')}; });
    ok(tiles.plain && tiles.card, 'a material as a tile is its icon; card form only when asked (opts.asCard)');
    ok(tiles.chest && tiles.cost && tiles.greater && tiles.other === '', 'chest slot, cost line and Greater crystal use it; a card is not a material: ' + JSON.stringify(tiles));
    // Inventory
    await pg.evaluate(()=> switchTab('inventory')); await pg.waitForSelector('.inv-slot.is-mat .mat-ico', {timeout: 20000});
    const inv = await pg.evaluate(()=>{ const s = [...document.querySelectorAll('.inv-slot.is-mat')]; s.find(x=> x.dataset.inv === 'mat:ember-core').click();
      return {n: s.length, counts: s.every(x=> x.querySelector('.mat-n') && !x.querySelector('.inv-slot-n')), flap: (document.querySelector('.inv-flap') || {}).textContent || ''}; });
    ok(inv.n === 10 && inv.counts, `Inventory (a crystal you never had is left out): ten materials as icons with the count on them (${inv.n})`);
    ok(/Ember Core/.test(inv.flap) && /castle/.test(inv.flap), 'a tap names it and says its use: ' + inv.flap.slice(0, 80));
    // Forge: Blacksmith
    await pg.evaluate(()=>{ forgeMode = 'smith'; codexSubTab = 'forge'; switchTab('codex'); }); await pg.waitForSelector('.sm-mats .mat-ico', {timeout: 20000});
    const sm = await pg.evaluate(()=>({mats: document.querySelectorAll('.sm-mats .mat-ico').length, cards: document.querySelectorAll('.smithy .card-tile[data-defid="tempering-stone"]').length}));
    ok(sm.mats === 5 && sm.cards === 0, 'Blacksmith: five materials as icons, no material card: ' + JSON.stringify(sm));
    await pg.click('.sm-mats .mat-ico[data-mat="river-pearl"]', {timeout: 5000});
    let pop = await pg.evaluate(()=> (document.getElementById('matPop') || {}).textContent || '');
    ok(/River Pearl/.test(pop) && /Tempering Stone/.test(pop), 'tap on an icon: name and use (' + pop + ')');
    await pg.keyboard.press('Escape'); ok(!(await pg.$('#matPop')), 'Escape closes it');
    // Forge: socket
    const sock = await pg.evaluate(()=>{ const d = getCardDefs(); Object.keys(d).filter(i=> !d[i].test && !d[i].hero && !d[i].token && socketSlotsOf(d[i]) > 0).slice(0, 12).forEach(i=>{ try{ unlockCardForPlayer(i, 'event'); materializeCopies(i, 1); }catch(e){} });
      invalidateCardDefs(); const id = getDraftableIds().find(i=> !getCardDefs()[i].locked && cardHasSocket(getCardDefs()[i]) && (myCardCopies[i] || []).length); if(!id) return {id: null};
      forgeMode = 'enchant'; forgeSelectedId = id; codexSubTab = 'forge'; switchTab('codex'); forgeSelectedId = id; renderForge(); const c = copyByUid(id, forgeUid(id)), done = c && enchantCard(id, 'ember', c.uid); renderForge();
      const slot = document.createElement('div'); slot.innerHTML = cardTileHTML(forgeCopyDef(id, getCardDefs()[id]), {inPlay: true});
      return {id, done, big: !!document.querySelector('.h1-socket-big.is-mat .mat-fam-fire'), gems: document.querySelectorAll('.ench-grid .eo-ico .mat-ico').length, slot: !!slot.querySelector('.h1-slot.is-full .mat-fam-fire')}; });
    ok(sock.id && sock.done && sock.big && sock.gems >= 4 && sock.slot, 'socket: the gem on the anvil, in the choices and on the card: ' + JSON.stringify(sock));
    // results
    const res = await pg.evaluate(()=>{ switchTab('home'); const o = document.createElement('div'); o.id = 'm2res'; o.className = 'pass-overlay winloss-overlay'; o.innerHTML = '<div class="modal" style="max-width:96vw">' + rewardsPanelHTML({winner: 1, mode: 'conquest', conquestRewardEarned: {gold: 4}, rewardCardIds: [], discoveredThisMatch: [], conquestMateriaEarned: {'iron-shard': 2, 'ember-core': 1}}) + '</div>'; document.body.appendChild(o);
      const t = [...o.querySelectorAll('.rw-materia-card')]; const r = {n: t.length, ico: t.every(x=> x.querySelector('.mat-tile .mat-ico') && !x.querySelector('.card-tile')), counts: t.map(x=> x.querySelector('.mat-n').textContent).join()};
      r.inside = t.every(x=>{ const a = x.getBoundingClientRect(), c = x.querySelector('.mat-n').getBoundingClientRect(), f = x.closest('.res3-fan').getBoundingClientRect(); return c.right <= f.right + 1 && c.left >= f.left - 1; }); o.remove(); return r; });
    ok(res.n === 2 && res.ico && res.counts === '2,1' && res.inside, 'results: one icon per material, its count on it: ' + JSON.stringify(res));
    // the fight's drop
    // a field with a card on it, and the game's own loot1Spawn on a shard drop
    const FIELD = ()=>{ let f = document.getElementById('battlefieldInner'); if(!f){ f = document.createElement('div'); f.id = 'battlefieldInner'; f.style.cssText = 'position:fixed; left:10px; top:80px; width:340px; height:500px;'; f.innerHTML = '<div id="m2card" style="position:absolute; left:120px; top:200px; width:70px; height:90px"></div>'; document.body.appendChild(f); } return f; };
    const moment = async(pg2, tapAt)=>{ await pg2.evaluate(FIELD);
      await pg2.evaluate(()=>{ window.__m = {loot1: {drops: [{uid: '1', gold: 1, shard: true}], paid: false}}; loot1Spawn(window.__m, '1', document.getElementById('m2card')); });
      const a = await pg2.evaluate(()=>({chip: (document.querySelector('.mat-loot .mat-n') || {}).textContent || '', fly: !!document.querySelector('.mat-fly'), left: document.querySelectorAll('.loot1-shard').length}));
      if(tapAt) await pg2.mouse.click(5, 5); else await pg2.waitForTimeout(2600);
      const left = await pg2.evaluate(()=> document.querySelectorAll('.mat-loot, .mat-fly').length); return {a, left}; };
    const m1 = await moment(pg); ok(m1.a.chip === '1' && m1.a.fly && m1.a.left === 0 && m1.left === 0, 'a drop rises and flies to the count, then both are gone: ' + JSON.stringify(m1));
    await pg.evaluate(()=> matLootMoment(document.getElementById('battlefieldInner'), 'iron-shard', 1)); await pg.mouse.click(5, 5);
    ok((await pg.evaluate(()=> document.querySelectorAll('.mat-loot, .mat-fly').length)) === 0, 'a tap skips it');
    const none = await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); const real = window.fxLevel; window.fxLevel = ()=> 'none'; matLootMoment(document.getElementById('battlefieldInner'), 'iron-shard', 1); window.fxLevel = real; return document.querySelectorAll('.mat-loot, .mat-fly').length; });
    ok(none === 0, 'Effects None: no moment');
    await pg.close();
    const rm = await open({width: 390, height: 844}, {reduce: true}); const m2 = await moment(rm);
    ok(m2.a.chip === '1' && !m2.a.fly && m2.left === 0, 'reduced motion: the count alone, still: ' + JSON.stringify(m2)); await rm.close();
    // narrow and long words
    for(const lang of ['de', 'ta']){ const p3 = await open({width: 360, height: 740}, {lang});
      await p3.evaluate(()=> switchTab('inventory')); await p3.waitForSelector('.inv-slot.is-mat .mat-ico', {timeout: 20000}); await p3.waitForTimeout(1500);
      await p3.evaluate(()=>{ forgeMode = 'smith'; codexSubTab = 'forge'; switchTab('codex'); }); await p3.waitForSelector('.sm-mats .mat-ico', {timeout: 20000}); await p3.waitForTimeout(800);
      await p3.click('.sm-mats .mat-ico[data-mat="ember-core"]', {timeout: 5000}); await p3.waitForTimeout(500);
      const r = await p3.evaluate(()=>{ const p = document.getElementById('matPop').getBoundingClientRect(); return {l: p.left, r: p.right, use: document.querySelector('#matPop span').textContent, wide: document.documentElement.scrollWidth}; });
      ok(r.l >= 0 && r.r <= 360 && r.wide <= 360 && !/castle/.test(r.use), `${lang} at 360: the use line is translated and fits (${JSON.stringify(r)})`); await p3.close(); }
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  }finally{ await b.close(); srv.close(); }
  console.log(`materia2: ${n - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('materia2: crashed', e); process.exit(1); });
