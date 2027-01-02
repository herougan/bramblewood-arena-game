#!/usr/bin/env node
// 2026-11-11 (package FRIENDUI1, owner 01-02 18:24: "Play w a friend UI needs to be improved to our level ... stickers in Nintendo games ... right click effect ... on shift").
// The built page, two players (tests/lib/two-players.js): Play a friend fills the screen with one big button and nothing off it; the emote is a sticker over no card or button;
// the castle's buttons are unseen until Shift, a long press or an emote; right-click, E, 1-6 and a long press open and send; one hint. It waits for states.
'use strict';
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
(async()=>{
  const errs = [], P = await require('./lib/two-players').start(errs), {b, base, open, until} = P;
  const give = pg=> pg.evaluate(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const D = {}; ['farm-dog', 'house-cat', 'cottontail', 'duck-paddler', 'pigeon-peon'].forEach(id=>{ D[id] = 4; for(let i = 0; i < 4; i++) unlockCardForPlayer(id, 'test'); }); myDeckCounts = D; });
  // the window: everything on the screen, every button 44 px high, one primary button
  const page = pg=> pg.evaluate(async()=>{ await Promise.all(document.querySelector('.m1-duel').getAnimations({subtree: true}).filter(a=> a.effect.getTiming().iterations !== Infinity).map(a=> a.finished.catch(()=>{})));
    const w = document.querySelector('.m1-duel'), q = s=> [...w.querySelectorAll(s)].map(x=> x.getBoundingClientRect()), all = q('button, input, h3'), f = w.getBoundingClientRect();
    return {full: f.width >= innerWidth - 1 && f.height >= innerHeight - 1, off: all.filter(r=> r.left < -.5 || r.right > innerWidth + .5 || r.top < -.5 || r.bottom > innerHeight + .5).length, small: q('button, input').filter(r=> r.height < 44).length,
      big: w.querySelectorAll('.btn.primary').length, sides: w.querySelectorAll('.m1-duel-castle').length, away: w.querySelectorAll('.is-away i').length, ring: /marena/.test(w.style.backgroundImage), same: [...new Set(q('.m1-duel-twists .btn').map(r=> Math.round(r.width) + 'x' + Math.round(r.height)))].length}; });
  const sizes = async(pg, what)=>{ for(const [w, h] of [[360, 640], [1366, 768], [390, 844]]){ await pg.setViewportSize({width: w, height: h}); const s = await page(pg); ok(s.full && !s.off && !s.small && s.big === 1 && s.sides === 2 && s.ring && s.same <= 1, `${what} at ${w}x${h}: ${JSON.stringify(s)}`); } };
  const seen = (pg, side)=> pg.evaluate(side=>{ const x = document.querySelector(`[data-hq="${side}"] .m1-btn`); return x ? getComputedStyle(x).opacity + ' ' + getComputedStyle(x).pointerEvents : 'none'; }, side);
  const wheel = pg=> pg.evaluate(()=> document.querySelectorAll('.m1-wheel .m1-slot').length);
  const rest = pg=> pg.evaluate(()=>{ castleEmoteBtnHTML.at = 0; if(matchState) matchState._m1In = {}; document.querySelectorAll('.m1-em').forEach(x=> x.remove()); });
  // what the sticker lies over, once it stands still
  const over = (pg, side)=> pg.evaluate(async side=>{ const el = document.querySelector(`.m1-em[data-side="${side}"]`); await new Promise(r=> setTimeout(r, 400)); const s = el.getBoundingClientRect(); const hit = [...document.querySelectorAll('#view-play :is(.board-card, .card-tile, .graveyard-pile, [id^="deckWidget"], button:not(.m1-btn))')].filter(x=>{ const r = x.getBoundingClientRect(); return r.width && Math.min(s.right, r.right) - Math.max(s.left, r.left) > 8 && Math.min(s.bottom, r.bottom) - Math.max(s.top, r.top) > 8; }).map(x=> x.id || x.className.slice(0, 30));
    return {hit, on: s.left >= 0 && s.right <= innerWidth && s.top >= 0 && s.bottom <= innerHeight, rim: /drop-shadow/.test(getComputedStyle(el.querySelector('img')).filter), fade: getComputedStyle(el).animationName}; }, side);
  try{
    const c1 = await b.newContext({viewport: {width: 390, height: 844}}), c2 = await b.newContext({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
    const H = await open(c1, base, 'Hazel'), F = await open(c2, base, 'Fern'); await give(H); await give(F);
    await H.evaluate(()=> duelOpen()); await until(H, ()=> DUEL && DUEL.net); await sizes(H, 'waiting'); ok((await page(H)).away === 1, 'the friend\'s side is an empty, waiting place');
    const code = await H.evaluate(()=> DUEL.code); await F.evaluate(c=> duelOpen({code: c, from: 'Hazel'}), code); await sizes(F, 'the invite'); ok((await page(F)).away === 0, 'the one who invites already stands there');
    await F.click('.m1-duel [data-duel="fight"]'); const live = ()=> matchState && matchState.mode === 'liveRanked' && matchState.players[1].hand.length >= 3; ok(await until(H, live) && await until(F, live), 'one tap from the link to the fight');
    // 1. nothing on the castles until asked
    await H.bringToFront(); ok(await until(H, ()=> document.querySelector('[data-hq="A"] .m1-btn')) && await seen(H, 'A') === '0 none', 'no button shows on your bramble: ' + await seen(H, 'A'));
    await H.keyboard.down('Shift'); ok(await until(H, ()=> getComputedStyle(document.querySelector('[data-hq="A"] .m1-btn')).opacity === '1'), 'Shift shows it'); await H.click('[data-hq="A"] .m1-btn'); ok(await wheel(H) === 6, 'and a click on it opens the wheel'); await H.keyboard.up('Shift'); await H.keyboard.press('Escape'); await H.evaluate(()=> document.activeElement.blur()); ok(await seen(H, 'A') === '0 none', 'gone with Shift');
    // 2. right-click, E, numbers
    await H.click('[data-hq="A"]', {button: 'right'}); ok(await wheel(H) === 6, 'right-click on your bramble opens the wheel'); ok(await H.evaluate(()=> [...document.querySelectorAll('.m1-key')].map(x=> x.textContent).join('')) === '123456', 'its slots say their numbers'); await H.keyboard.press('Escape');
    ok(await H.evaluate(()=> !document.querySelector('[data-hq="B"]').dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true})) && !document.querySelector('.m1-wheel')), 'the rival\'s bramble opens none');
    await H.keyboard.press('e'); ok(await wheel(H) === 6, 'E opens it'); await H.keyboard.press('2'); ok(await H.evaluate(()=> !!document.querySelector('.m1-em.is-gg[data-side="A"]') && !document.querySelector('.m1-wheel')), '2 sends the second'); 
    let s = await over(H, 'A'); ok(!s.hit.length && s.on && s.rim && s.fade === 'm1Stick', 'yours: a sticker with a rim, over no card or button: ' + JSON.stringify(s));
    ok(await until(F, ()=> document.querySelector('.m1-em.is-gg[data-side="B"]')), 'the friend gets it'); s = await over(F, 'B'); ok(!s.hit.length && s.on, 'theirs lies over nothing: ' + JSON.stringify(s));
    ok(await until(F, ()=> getComputedStyle(document.querySelector('[data-hq="B"] .m1-btn')).opacity === '1'), 'the rival\'s bell shows when an emote has just come'); ok(await until(F, ()=> /Hold your bramble/.test(document.body.textContent), null, 6000) && await F.evaluate(()=> localStorage.getItem('bw_emote_hint_seen_v1')) === '1', 'a phone is told once how to answer');
    ok(await until(F, ()=> !document.querySelector('.m1-em') && getComputedStyle(document.querySelector('[data-hq="B"] .m1-btn')).opacity === '0', null, 9000), 'sticker and bell go again');
    // 3. the phone: a long press
    await F.bringToFront(); const cdp = await c2.newCDPSession(F), mid = side=> F.evaluate(side=>{ const r = document.querySelector(`[data-hq="${side}"]`).getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; }, side), touch = (type, p)=> cdp.send('Input.dispatchTouchEvent', {type, touchPoints: p ? [p] : []});
    await touch('touchStart', await mid('A')); ok(await until(F, ()=> document.querySelector('.m1-wheel'), null, 4000), 'a long press on your bramble opens the wheel'); await touch('touchEnd'); await F.waitForTimeout(200); ok(await wheel(F) === 6, 'and stays open when the finger lifts');
    await rest(F); await F.tap('[data-m1-say="wow"]'); ok(await F.evaluate(()=> !!document.querySelector('.m1-em.is-wow[data-side="A"]')), 'a tap sends');
    await rest(F); await touch('touchStart', await mid('A')); await F.waitForTimeout(80); await touch('touchEnd'); await F.waitForTimeout(500); ok(await wheel(F) === 0, 'a tap on the bramble opens no wheel');
    await F.evaluate(()=> document.documentElement.classList.remove('m1-peek-B')); await touch('touchStart', await mid('B')); ok(await until(F, ()=> document.documentElement.classList.contains('m1-peek-B'), null, 4000), 'a long press on the rival\'s shows the bell'); await touch('touchEnd');
    // 4. Off: no button, no key
    await H.evaluate(()=>{ localStorage.setItem('bw_castle_emotes_v1', 'off'); castleEmoteClear(); ['A', 'B'].forEach(castleEmotePaint); }); await H.keyboard.press('e'); ok(await wheel(H) === 0 && await seen(H, 'A') === 'none', 'Castle emotes Off: nothing opens');
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3));
  }catch(e){ ok(false, 'stopped: ' + (e.stack || e).toString().slice(0, 600)); }
  await P.close(); console.log(`friendui1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
