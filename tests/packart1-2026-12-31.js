// 2026-12-31 (package PACKART1, owner 12-27 item 25: "Card pack art, better card pack 2D models"): every pack has its painted pictures and they load with the Shop, never at the start; they stay apart in
// grey; the pack turns over by mouse, key and button and its back's chances are the roll's own; the strip tears from the end the hand starts at; nothing loops while the pack waits; reduced motion fades.
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/modesweep/lib'), ROOT = path.join(__dirname, '..');
let bad = 0; const ok = (c, m)=>{ console.log((c ? '  ok ' : '  FAIL ') + m); if(!c) bad++; };
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), app = rd('arena_app.js');
{ const tint = eval('({' + /const PACK_TINT = \{([\s\S]*?)\};/.exec(app)[1] + '})'), py = /TINT = \{([\s\S]*?)\}/.exec(rd('tools/art/art33_packs.py'))[1].replace(/#(?![0-9a-f]{6}').*/g, '');
  const wrap = Object.fromEntries([...py.matchAll(/'(\w+)': '(#[0-9a-f]{6})'/g)].map(m=> [m[1], m[2]])), ids = Object.keys(tint), web = path.join(ROOT, 'art/packs/web'), size = f=> fs.statSync(path.join(web, f)).size;
  ok(ids.length === 16 && JSON.stringify(Object.entries(tint).sort()) === JSON.stringify(Object.entries(wrap).sort()), 'the page and the art script name the same 15 packs, the plain one and their colours');
  ok(ids.every(id=> ['', '-s', '-b'].every(k=> fs.existsSync(path.join(web, id + k + '.webp')) && fs.existsSync(path.join(ROOT, 'assets/packs', id + k + '.webp')))) && fs.existsSync(path.join(ROOT, 'assets/packs/foil.webp')), 'each has its front, its shelf size and its back, built too');
  const kb = ids.reduce((t, id)=> t + size(id + '-s.webp'), 0) / 1024; ok(kb < 150, 'every shelf picture together under 150 KB (' + kb.toFixed(0) + ')'); }
(async()=>{
  const {chromium} = L.pwLib(), b = await chromium.launch({args: ['--no-sandbox']}), s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`;
  const tornBy = async (pg, from, to)=>{ const r = await pg.evaluate(()=>{ const r = document.getElementById('poStrip').getBoundingClientRect(); return {x: r.x, y: r.y + r.height / 2, w: r.width}; });
    await pg.mouse.move(r.x + r.w * from, r.y); await pg.mouse.down(); await pg.mouse.move(r.x + r.w * (from + (to - from) * .45), r.y, {steps: 4}); const mid = await pg.evaluate(()=>{ const s = document.getElementById('poStrip'), k = document.getElementById('poPack'); return {left: s.classList.contains('is-left'), d: s.style.getPropertyValue('--d').trim(), tear: +k.style.getPropertyValue('--tear'), open: k.classList.contains('is-open')}; });
    await pg.mouse.move(r.x + r.w * to, r.y, {steps: 4}); await pg.mouse.up(); return mid; };
  const openTwo = pg=> pg.evaluate(()=>{ const mk = k=> ({results: getDraftableIds().slice(k, k + 5).map(x=> ({id: x, isNew: false})), leveledId: null}); openPackAnimation(getShopPacks()[0], [mk(0), mk(5)], {oneByOne: true}); });
  for(const [w, h] of [[390, 844], [1366, 768]]){
    const seen = []; const pg = await L.open(b, url, w, h, {init: ['window.__p = 1;']}); pg.on('request', r=>{ if(/assets\/packs\//.test(r.url())) seen.push(r.url()); });
    const early = await pg.evaluate(()=> performance.getEntriesByType('resource').filter(e=> /assets\/packs\//.test(e.name)).length); ok(early === 0, `${w}: the start loads no pack picture`);
    await pg.evaluate(()=>{ window.playerMapReach = ()=> 45; window.trackMapReached = ()=> 45; switchTab('shop'); }); await pg.waitForSelector('.shelf-item .booster img'); await L.sleep(1500);
    const shelf = await pg.evaluate(()=> [...document.querySelectorAll('.shelf-item .booster')].map(e=>{ const i = e.querySelector('img'), r = e.getBoundingClientRect(); i.loading = 'eager'; return {w: r.width, ok: /assets\/packs\/\w+-s\.webp\?v=\w{10}$/.test(i.src), band: !!e.querySelector('.booster-band'), plain: !!e.querySelector('.booster-ico'), an: e.getAnimations({subtree: true}).length}; }));
    ok(shelf.length >= 6 && shelf.every(x=> x.w >= 60 && x.ok && !x.band && !x.plain && !x.an), `${w}: ${shelf.length} painted packs on the shelves, no band, nothing moving`);
    await pg.waitForFunction(()=> [...document.querySelectorAll('.shelf-item .booster img')].every(i=> i.complete && i.naturalWidth === 144), null, {timeout: 20000}); ok(true, `${w}: every picture arrived`);
    // the pack in your hand
    await pg.click('.pk-look'); await pg.waitForSelector('.pk-hold .dc'); await L.sleep(900);
    const st = ()=> pg.evaluate(()=>{ const d = document.querySelector('.pk-hold .dc'), r = d.getBoundingClientRect(), sh = document.querySelector('.bw-sheet').getBoundingClientRect(); return {face: d.dataset.face, l: r.left, r: r.right, t: r.top, b: r.bottom, sl: sh.left, sr: sh.right, say: document.querySelector('.pk-hold .sr-only').textContent, run: d.getAnimations({subtree: true}).filter(a=> a.playState === 'running').length}; });
    let x = await st(); ok(x.face === 'front' && x.l >= x.sl && x.r <= x.sr && x.b <= h && x.run === 0, `${w}: the pack is up, whole and still`);
    await pg.click('.pk-hold > .btn'); await L.sleep(800); x = await st(); ok(x.face === 'back' && /%/.test(x.say), `${w}: the button turns it over and says its chances`);
    await pg.focus('.pk-hold .dc-stage'); await pg.keyboard.press('Enter'); await L.sleep(800); ok((await st()).face === 'front', `${w}: Enter turns it back`);
    const c = await pg.evaluate(()=>{ const r = document.querySelector('.pk-hold .dc-stage').getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width}; });
    if(w > 700){ await pg.mouse.move(c.x + c.w * .4, c.y - 40, {steps: 3}); await L.sleep(200); const t = await pg.evaluate(()=> [document.querySelector('.pk-hold .dc-spin').style.transform, getComputedStyle(document.querySelector('.pk-hold .dc-glare'), '::before').transform]); const deg = +/rotateY\(([-\d.]+)/.exec(t[0])[1]; ok(deg > 3 && deg <= 12 && !/matrix\(1, 0, 0, 1, 0, 0\)|none/.test(t[1]), `${w}: it leans to the pointer (${deg} degrees) and the light follows by transform`); }
    await pg.mouse.click(c.x, c.y); await L.sleep(800); x = await st(); ok(x.face === 'back', `${w}: a tap on it turns it over`);
    const odd = await pg.evaluate(()=>{ const p = getShopPacks()[0], rows = packOddsRows(p); return {sum: rows.reduce((t, r)=> t + r[1], 0), n: document.querySelectorAll('.pk-odds span i').length, rows: rows.length, fit: (()=>{ const a = document.querySelector('.pk-odds').getBoundingClientRect(), q = document.querySelector('.pk-hold .dc').getBoundingClientRect(); return a.top > q.top && a.bottom < q.bottom; })()}; });
    ok(Math.abs(odd.sum - 1) < 1e-9 && odd.n === odd.rows && odd.n >= 3 && odd.fit, `${w}: ${odd.n} rarities on the back, 100% in all`);
    await pg.keyboard.press('Escape'); await L.sleep(300); ok(await pg.evaluate(()=> !document.querySelector('.pk-hold') && document.activeElement.matches('.pk-look')), `${w}: Escape puts it down, the focus is back on the counter`);
    // the opening
    await openTwo(pg); await pg.waitForSelector('#poStrip'); await L.sleep(1500);
    ok(await pg.evaluate(()=> document.getElementById('packOpenOverlay').getAnimations({subtree: true}).every(a=> a.effect.getTiming().iterations !== Infinity)), `${w}: nothing on the waiting pack loops for ever`);
    ok(await pg.evaluate(()=>{ const i = document.querySelector('#poPack .po2-wrap > img'), l = document.querySelector('.po2-pile-pack img'); return i.complete && i.naturalWidth === 256 && /bronze-s/.test(l.src) && getComputedStyle(document.querySelector('.po2-label')).position === 'absolute'; }), `${w}: the painted front, its name on it, the next pack behind it`);
    const a = await tornBy(pg, .04, .9); ok(!a.left && a.d === '1' && a.tear > .2 && !a.open, `${w}: pulled from the left it tears from the left`);
    const t0 = Date.now(); await pg.waitForSelector('.po2-reveal.is-out .po2-card', {timeout: 8000}); ok(Date.now() - t0 < 2500, `${w}: the first card is up`);
    await pg.keyboard.press('Escape'); await pg.waitForSelector('#poNext'); await pg.evaluate(()=> document.getElementById('poNext').click()); await pg.waitForSelector('#poStrip'); await L.sleep(500);
    const z = await tornBy(pg, .96, .1); ok(z.left && z.d === '-1', `${w}: pulled from the right it tears from the right`); await pg.waitForSelector('.po2-card'); ok(!pg.errs.length, `${w}: no page error ${pg.errs.slice(0, 2)}`);
    if(w < 700){ // the 15 pictures stay apart without colour, at the size of a phone's reward (8 x 12 grey cells)
      const near = await pg.evaluate(async()=>{ const ids = Object.keys(PACK_TINT).filter(k=> k !== 'plain'), f = {}; for(const id of ids){ const i = new Image(); i.src = packPic(id, '-s'); await i.decode(); const c = document.createElement('canvas'); c.width = 8; c.height = 12; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 8, 12); const d = g.getImageData(0, 0, 8, 12).data; f[id] = Array.from({length: 96}, (_, k)=> .3 * d[k * 4] + .59 * d[k * 4 + 1] + .11 * d[k * 4 + 2]); }
        let m = [1e9]; ids.forEach((p, i)=> ids.slice(i + 1).forEach(q=>{ const v = Math.sqrt(f[p].reduce((t, x, k)=> t + (x - f[q][k]) ** 2, 0) / 96); if(v < m[0]) m = [v, p, q]; })); return m; }); ok(near[0] > 20, `no two packs look alike in grey (closest: ${near[1]} and ${near[2]}, ${near[0].toFixed(0)} apart)`);
      // the chances on the back against the roll itself
      const sim = await pg.evaluate(()=> getShopPacks().map(p=>{ const defs = getCardDefs(), n = {}, N = 4000; let t = 0; for(let i = 0; i < N; i++) for(const id of rollPackCards(p)){ const k = packRarityClass(defs[id].rarity); n[k] = (n[k] || 0) + 1; t++; } const o = window.rarityRevealedForPlayer; window.rarityRevealedForPlayer = ()=> true; const rows = packOddsRows(p); window.rarityRevealedForPlayer = o; const by = Object.fromEntries(rows);
        return {id: p.id, off: Math.max(...[...new Set(Object.keys(n).concat(Object.keys(by)))].map(k=> Math.abs((n[k] || 0) / t - (by[k] || 0)))) * 100, rows: rows.map(([k, v])=> k + ' ' + (v * 100).toFixed(2) + '/' + ((n[k] || 0) / t * 100).toFixed(2)).join(', ')}; }));
      sim.forEach(r=> ok(r.off < 1.6, `${r.id}: the back's chances are the roll's (at most ${r.off.toFixed(2)} points off; ${r.rows})`)); }
    await pg.close(); }
  { // reduced motion: no flight, no turn; the pack fades and the cards are there
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, reducedMotion: 'reduce'}), pg = await ctx.newPage(); await ctx.route(/supabase\.co/, r=> r.abort()); await pg.addInitScript(L.SKIP); await pg.goto(url); await L.sleep(3000);
    await pg.evaluate(()=>{ const mk = ()=> ({results: getDraftableIds().slice(0, 3).map(x=> ({id: x})), leveledId: null}); return ensureGroup('pack').then(()=>{ openPackAnimation(getShopPacks()[0], [mk()]); }); }); await pg.waitForSelector('#poStrip'); await L.sleep(300);
    const m = await pg.evaluate(()=>{ const moving = ()=> document.getElementById('packOpenOverlay').getAnimations({subtree: true}).filter(a=> a.playState === 'running' && a.effect.getKeyframes().some(k=> k.transform || k.translate || k.scale || k.rotate)).map(a=> a.animationName || a.transitionProperty); const a = moving(); document.getElementById('poStrip').click(); return {a, b: moving(), fade: getComputedStyle(document.getElementById('poPack')).transitionProperty}; });
    ok(!m.a.length && !m.b.length && m.fade === 'opacity', 'reduced motion: the pack fades, nothing flies ' + JSON.stringify(m)); await pg.waitForSelector('.po2-reveal.is-out .po2-card', {timeout: 5000}); await ctx.close(); }
  await b.close(); s.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
