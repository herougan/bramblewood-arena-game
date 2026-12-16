#!/usr/bin/env node
// Package ECON4 (2026-12-16; ECON2B-5, SMART F2 + F5): LAUREL1 (a Laurel shelf of 6 cosmetics, 40-150 Laurels, earned only) and GUESTHOOK (a guest's Shop line
// "Sign in to spend your N Leaves"; a signed-in player never sees it).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const C = require(path.join(ROOT, 'bramblewood-cosmetics.js'));
const {TEXT} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---------- 1. the catalogue and buy ----------
const shelf = C.shelf(), prices = shelf.map(i=> i.source.price).sort((a, b)=> a - b);
ok(shelf.length === 6, '1. six items on the shelf: ' + shelf.length);
ok(prices[0] >= 40 && prices[5] <= 150 && prices.join() === '40,60,70,100,110,150', '1. prices 40-150: ' + prices);
ok(shelf.every(i=> ['title', 'name-effect', 'card-back', 'board-frame'].includes(i.category) && i.source.kind === 'laurels'), '1. only slots the game already draws');
ok(shelf.every(i=> i.category !== 'name-effect' || (i.fx && i.fx.kind && i.fx.colors.length)) && shelf.every(i=> i.legacy), '1. every item draws (legacy id; name effects carry their fx)');
ok(shelf.every(i=> i.map === 11 && ['uncommon','rare','veryrare'].includes(i.rarity)), '1. the shelf opens with the Arena (Map 11), rarities uncommon to veryrare');
ok(shelf.filter(i=> i.fx).every(i=> i.fx.colors.every(h=> h !== '#ffd56e')) && shelf.find(i=> i.id==='name-effect:laurel-dance').fx.colors.length === 1, '1. dance takes one green; no invisible pale flicker');
ok(C.catalogue.sourceKinds.laurels, '1. sourceKinds names laurels');
ok(!C.items().some(i=> i.source.kind === 'laurels' && !(i.source.price > 0)), '1. every laurels item has a price');
{ const mem = {}; C.useStorage({get: k=> (k in mem ? mem[k] : null), set: (k, v)=>{ mem[k] = v; }});
  let L = 100; const w = {have: ()=> L, spend: x=>{ if(L < x) return false; L -= x; return true; }};
  const a = shelf.find(i=> i.source.price === 40), z = shelf.find(i=> i.source.price === 150);
  let r = C.buy(a.id, w); ok(r.ok && r.price === 40 && L === 60 && C.isOwned(a.id), '1. buy spends the price and grants the item');
  r = C.buy(a.id, w); ok(!r.ok && r.reason === 'owned' && L === 60, '1. a second buy is refused and takes nothing');
  r = C.buy(z.id, w); ok(!r.ok && r.reason === 'short' && r.need === 90 && L === 60 && !C.isOwned(z.id), '1. short of Laurels: refused, nothing spent, need 90');
  ok(!C.buy('title:skirmisher', w).ok && !C.buy('nope', w).ok && L === 60, '1. an item not on the shelf cannot be bought');
  ok(C.wear('title', a.id) && C.worn('title') === a.id, '1. a bought item equips');
  const t = C.merge.cos(JSON.stringify(C.load()), JSON.stringify(C.norm.cos(null))); ok(JSON.parse(t).owned[a.id].kind === 'laurels', '1. ownership survives a cloud merge'); }
// the fx kinds are ones the game draws
ok(shelf.filter(i=> i.fx).every(i=> ['dance', 'jiggle', 'flicker', 'gradient'].includes(i.fx.kind)), '1. name-effect kinds exist in TEXT_FX');

// ---------- 2. the code and texts ----------
const app = rd('arena_app.js');
ok(/function econ4ShelfHTML\(\)/.test(app) && /\$\{coop \? '' : econ4ShelfHTML\(\)/.test(app) && /econ4WireShelf\(body/.test(app), '2. the Arena tab draws and wires the shelf');
ok(/'ui\.econ4-guest-leaves'/.test(app) && /signedInShop \? '' : `<div class="shop-guest-cta">/.test(app), '2. the guest line sits in the signed-out Shop block');
ok(/case 'laurels': return TX\('ui\.econ4-hint'/.test(app), '2. a locked Wardrobe tile says where to buy it');
ok(TEXT['ui.econ4-guest-leaves'] === 'Sign in to spend your {n} Leaves', '2. the line reads as decided');
for(const c of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']){ const L = JSON.parse(rd('lang/' + c + '.json'));
  for(const k of ['ui.econ4-guest-leaves', 'ui.econ4-shelf', 'ui.econ4-need', 'ui.econ4-again', 'ui.econ4-bought', 'ui.econ4-hint']) ok(L[TEXT[k]] || L[TEXT[k].replace(/^🌿 /, '')], `2. ${c} has ${k}`); }
ok(/econ4-2026-12-16\.js/.test(rd('tests/run-all.sh')), '2. registered in tests/run-all.sh');

// ---------- 3. browser: the shelf, can't afford, a guest's Shop ----------
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const INIT = "if(!sessionStorage.getItem('e4init')){ sessionStorage.setItem('e4init','1'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); } sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  try{
    const c = await b.newContext({viewport: {width: 390, height: 844}}), pg = await c.newPage();
    pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2500);
    // a guest with 12,455 Leaves
    const shop = await pg.evaluate(`(()=>{ myCurrencies.gold = 12455; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); switchTab('shop'); const e = document.querySelector('#view-shop .shop-guest-cta'); return {signed: isSignedIn(), txt: e ? e.textContent : null, btn: !!document.getElementById('shopSignInBtn')}; })()`);
    ok(!shop.signed && shop.txt && /Sign in to spend your 12,455 Leaves/.test(shop.txt) && shop.btn, '3. a guest sees "Sign in to spend your 12,455 Leaves" and the Sign in button ' + JSON.stringify(shop));
    const gate = await pg.evaluate(`(()=>{ document.getElementById('shopSignInBtn').click(); const o = document.getElementById('authGateOverlay'); return !!o && !o.hidden; })()`);
    ok(gate, '3. the button opens the existing sign-in');
    const signed = await pg.evaluate(`(()=>{ closeAuthGateModal(); const f = window.isSignedIn; isSignedIn = ()=> true; renderShop(); const has = !!document.querySelector('#view-shop .shop-guest-cta'); isSignedIn = f; return has; })()`);
    ok(signed === false, '3. a signed-in Shop does not show it');
    // the shelf
    await pg.evaluate("localStorage.removeItem('bramblewood_cosmetics'); myCurrencies.laurels = 100; saveCurrencies(); playSubTab = 'arena'; switchTab('play'); 1"); await pg.waitForTimeout(1500);
    const s1 = await pg.evaluate(`(()=>{ const t = [...document.querySelectorAll('[data-econ4-id]')]; return {n: t.length, locked: t.filter(x=> x.getAttribute('aria-disabled') === 'true').length, chip: (document.querySelector('.ar3-shelf .ar3-chip b') || {}).textContent}; })()`);
    ok(s1.n === 6 && s1.chip === '100' && s1.locked === 2, '3. the shelf shows 6 items, 100 Laurels, 2 out of reach (110, 150) ' + JSON.stringify(s1));
    await pg.evaluate(`document.querySelector('[data-econ4-id="name-effect:laurel-dance"]').click(); 1`); await pg.waitForTimeout(200);
    ok(await pg.evaluate("econ4Laurels() === 100 && !COS.isOwned('name-effect:laurel-dance')"), '3. tapping what you cannot afford spends nothing');
    await pg.evaluate(`document.querySelector('[data-econ4-id="title:laurel-bearer"]').click(); 1`); await pg.waitForTimeout(200);
    ok(await pg.evaluate("econ4Laurels() === 100 && !COS.isOwned('title:laurel-bearer') && /Tap again/.test(document.querySelector('[data-econ4-id=\"title:laurel-bearer\"]').textContent)"), '3. the first tap asks, the second buys');
    ok(await pg.evaluate("document.activeElement && document.activeElement.dataset.econ4Id === 'title:laurel-bearer'"), '3. the tile keeps focus after the first tap (Enter twice buys)');
    const guestBuy = await pg.evaluate(`(()=>{ document.querySelector('[data-econ4-id="title:laurel-bearer"]').click(); const o = document.getElementById('authGateOverlay'); return {gate: !!o && !o.hidden, own: COS.isOwned('title:laurel-bearer')}; })()`);
    ok(guestBuy.gate && !guestBuy.own && await pg.evaluate("econ4Laurels() === 100"), '3. a guest is sent to sign in; nothing is bought');
    await pg.evaluate("closeAuthGateModal(); isSignedIn = ()=> true; 1"); for(let k = 0; k < 2; k++){ await pg.evaluate(`document.querySelector('[data-econ4-id="title:laurel-bearer"]').click(); 1`); await pg.waitForTimeout(300); }
    ok(await pg.evaluate("econ4Laurels() === 60 && COS.isOwned('title:laurel-bearer')"), '3. the second tap spends 40 and grants it');
    await pg.evaluate(`document.querySelector('[data-econ4-id="title:laurel-bearer"]').click(); 1`); await pg.waitForTimeout(300);
    ok(await pg.evaluate("COS.worn('title') === 'title:laurel-bearer' && loadAvatar().title !== undefined && avatarTitleLabel({title: 'laurel-bearer'}) === 'Laurel Bearer'"), '3. tapping an owned item wears it, and the title reads in the profile');
  } finally { await b.close(); }
  ok(errs.length === 0, '3. no page errors: ' + errs.join(' | ').slice(0, 300));
}
browser().then(()=>{ console.log(fail ? `ECON4: ${fail} of ${n} checks failed` : `ECON4: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  ✗ browser', e && e.message); process.exit(1); });
