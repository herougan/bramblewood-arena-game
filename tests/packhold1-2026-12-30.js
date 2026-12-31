// 2026-12-30 (package PACKHOLD1, owner 23:14): "Done" must be held, its border fills, then every card of every pack is on one page, the waiting packs too; "Next" goes on.
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/modesweep/lib');
let bad = 0; const ok = (c, m)=>{ console.log((c ? '  ok ' : '  FAIL ') + m); if(!c) bad++; };
const OUT = path.join(__dirname, 'out', 'screens', 'packhold1'); fs.mkdirSync(OUT, {recursive: true});
(async()=>{
  const {chromium} = L.pwLib(); const b = await chromium.launch({args: ['--no-sandbox']}), s = await L.serve();
  // three sets of two kinds and more in the queue: 2 + 1 + 1 packs; the first set's first pack is on screen (2026-12-31: any 20 cards, not only the ones a new player has seen: those are 19 since FOLD11)
  const open = async (w, h)=>{ const pg = await L.open(b, `http://127.0.0.1:${s.address().port}/index.html`, w, h); pg.on('pageerror', e=> ok(false, 'page error ' + String(e).slice(0, 160)));
    const n = await pg.evaluate(()=>{ const mk = (id, k)=> ({results: getDraftableIds(true).slice(k, k + 5).map(x=> ({id: x, isNew: false})), leveledId: null}), P = SHOP_PACKS_DEFAULT.slice(0, 3);
      queuePackReveal(P[0], mk(0, 0)); queuePackReveal(P[0], mk(0, 5)); queuePackReveal(P[1], mk(0, 10)); queuePackReveal(P[2], mk(0, 15)); return P.length; });
    ok(n === 3, `${w}: three kinds of packs wait`); await pg.waitForSelector('#poStrip', {timeout: 60000}); await L.sleep(900); return pg; };
  const summary = async pg=>{ await pg.keyboard.press('Escape'); await pg.waitForSelector('#poFoot #poDone', {timeout: 20000}); await L.sleep(400); };
  const st = pg=> pg.evaluate(()=>{ const o = document.getElementById('packOpenOverlay'), t = i=> (document.getElementById(i) || {}).innerText || ''; return {hidden: o.hidden, session: !!o.querySelector('.pl1-session'), cards: o.querySelectorAll('.po2-sum-card').length, title: (o.querySelector('.po2-count') || {}).innerText || '', done: t('poDone'), next: t('poNext') || t('poNextSet'), queue: packRevealQueue.length, hold: getComputedStyle(document.getElementById('poDone') || document.body).getPropertyValue('--hold').trim()}; });
  const box = (pg, q)=> pg.evaluate(q=>{ const r = document.querySelector(q).getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, l: r.left, r: r.right, b: r.bottom}; }, q);
  for(const [w, h] of [[390, 844], [1366, 768]]){
    const pg = await open(w, h); await summary(pg);
    let x = await st(pg); ok(/^Done\s+hold$/i.test(x.done.trim()) && /^Next\s+3 to go$/i.test(x.next.trim()), `${w}: the two buttons say Done / hold and Next / 3 to go (${JSON.stringify([x.done, x.next])})`);
    const d = await box(pg, '#poDone'), n = await box(pg, '#poNext'); ok(d.h >= 44 && n.h >= 44 && d.l >= 6 && n.r <= w - 6 && n.l - d.r >= 12 && d.b <= h, `${w}: both are 44 px tall, apart and on screen (${Math.round(d.h)}, ${Math.round(n.l - d.r)})`);
    await pg.screenshot({path: path.join(OUT, `${w}-rest.png`)});
    await pg.mouse.move(d.x, d.y); await pg.mouse.down(); await L.sleep(120); await pg.mouse.up(); await L.sleep(500);
    x = await st(pg); ok(!x.session && !x.hidden && x.queue === 2 && +x.hold === 0, `${w}: a short tap skips nothing and empties the border`);
    await pg.click('#poNext'); await pg.waitForSelector('#poStrip', {timeout: 20000}); ok((await st(pg)).queue === 2, `${w}: Next opens the next pack`); await L.sleep(700); await summary(pg);
    const e = await box(pg, '#poDone'); await pg.mouse.move(e.x, e.y); await pg.mouse.down(); await L.sleep(330); x = await st(pg); ok(!x.session && +x.hold > .2 && +x.hold < .95, `${w}: the border fills while it is held (${x.hold})`); await pg.screenshot({path: path.join(OUT, `${w}-holding.png`)});
    await L.sleep(700); await pg.mouse.up(); await L.sleep(600); x = await st(pg);
    ok(x.session && !x.hidden && x.cards === 20 && /^4 /.test(x.title) && x.queue === 0, `${w}: held, every card of all four packs is there and none waits (${x.cards}, ${x.title}, ${x.queue})`);
    if(w === 390) ok(await pg.waitForFunction(()=>{ const t = [...document.querySelectorAll('.po2-sum-card')].map(e=> Math.round(e.getBoundingClientRect().top)); return t.slice(0, 3).every(y=> Math.abs(y - t[0]) < 12) && t[3] - t[0] > 60; }, null, {timeout: 4000}).then(()=> true, ()=> false) /* the cards spring in */, '390: three cards in a row'); await pg.screenshot({path: path.join(OUT, `${w}-all.png`)});
    ok(await pg.evaluate(()=>{ showToast('Level 2! — Collected 10 cards', 'ok'); const t = [...document.querySelectorAll('.toast')].map(e=> e.getBoundingClientRect()), b = [...document.querySelectorAll('#poFoot button')].map(e=> e.getBoundingClientRect()); return t.length > 0 && t.every(x=> b.every(y=> x.bottom <= y.top || x.top >= y.bottom || x.right <= y.left || x.left >= y.right)); }), `${w}: a message does not cover the closing buttons`);
    await pg.click('#poDone'); await L.sleep(900); ok((await st(pg)).hidden && await pg.waitForFunction(()=> [...document.querySelectorAll('.toast')].some(t=> /20 cards/.test(t.textContent)), null, {timeout: 9000}).then(()=> true, ()=> false) /* 2026-12-31 (FIRSTHOUR2): after the message above, one at a time */, `${w}: Done there closes at a tap; the message counts all 20 cards`);
    await pg.close(); }
  { // keyboard: Enter held; its repeats do not press the next page's button. A click without a press (a screen reader) goes at once
    const pg = await open(1366, 768); await summary(pg); await pg.focus('#poDone'); await pg.keyboard.down('Enter'); for(let i = 0; i < 14; i++){ await L.sleep(80); await pg.keyboard.down('Enter'); }
    let x = await st(pg); ok(x.session && !x.hidden, 'Enter held: the page of every card, still open while the key is down'); await pg.keyboard.up('Enter'); await L.sleep(200); await pg.keyboard.press('Enter'); await L.sleep(500); ok((await st(pg)).hidden, 'the next Enter closes it'); await pg.close();
    const p2 = await open(390, 844); await summary(p2); await p2.evaluate(()=> document.getElementById('poDone').click()); await L.sleep(400); x = await st(p2); ok(x.session && x.cards === 20, 'a click without a press skips at once'); await p2.close(); }
  await b.close(); s.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
