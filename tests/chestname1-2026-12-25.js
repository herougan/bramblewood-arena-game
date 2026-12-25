#!/usr/bin/env node
// 2026-12-25 (package CHESTNAME1, critic CRIT2-3): a chest names every card it gives (a caption on the rarity colour, >= 10 px), marks a first copy NEW,
// and a tapped card opens its detail; chest1Play's two chests (the slot show and the plain row), at 390 and 1366, Effects High and reduced motion.
// --shots: docs/screens/chestname1/ (390 and 1366, light and dark).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv.includes('--shots'), OUT = path.join(ROOT, 'docs/screens/chestname1');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');";
// a haul with cards of several rarities and the longest names among them; the second card is a repeat copy (no NEW)
const PLAY = `window.__play = slots=>{ const all = Object.values(getCardDefs()).filter(d=> d.art && !d.test && !d.token && d.cardType !== 'materia');
  const long = r=> all.filter(d=> d.rarity === r).sort((a, b)=> b.name.length - a.name.length)[0];
  const picks = [long('common'), long('rare'), long('epic'), long('legendary')].filter(Boolean);
  picks.forEach(d=>{ myCardCopies[d.id] = [{}]; delete myCardDupsLifetime[d.id]; }); myCardCopies[picks[1].id] = [{}, {}];
  const items = chest1Items({gold: 46, dust: 9, cards: picks.map(d=> d.id)}); items.slots = slots; chest1Play(items);
  return picks.map((d, i)=> ({id: d.id, name: d.name, isNew: i !== 1})); };`;
const READ = `(()=> [...document.querySelectorAll('.fxv-chest [data-card]')].map(t=>{ const b = t.querySelector('.fxv-chest-cap > b'), r = b.getBoundingClientRect(), cs = getComputedStyle(b);
  let op = 1; for(let e = b; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
  const hit = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2), box = t.querySelector('.fxv-chest-cap').getBoundingClientRect();
  const lum = c=>{ const v = c.match(/[\\d.]+/g).slice(0, 3).map(x=> (x /= 255) <= .04045 ? x/12.92 : Math.pow((+x + .055)/1.055, 2.4)); return .2126*v[0] + .7152*v[1] + .0722*v[2]; };
  const L = [lum(cs.color), lum(getComputedStyle(b.parentElement).backgroundColor)].sort((a, c)=> c - a);
  b.style.webkitLineClamp = 'unset'; const full = b.getBoundingClientRect().height; b.style.webkitLineClamp = ''; // the height the whole name needs
  return {id: t.dataset.card, text: b.textContent, px: parseFloat(cs.fontSize), op, seen: !!hit && t.contains(hit), whole: full <= 25, lines: Math.round(r.height/12),
    contrast: (L[0] + .05)/(L[1] + .05), isNew: !!t.querySelector('.fxv-chest-new'), aria: t.getAttribute('aria-label'), in: box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight && box.top >= 0,
    box: [box.left, box.top, box.right, box.bottom]}; }))()`;
const apart = a=> a.every((x, i)=> a.every((y, j)=> j <= i || x.box[2] <= y.box[0] + .5 || y.box[2] <= x.box[0] + .5 || x.box[3] <= y.box[1] + .5 || y.box[3] <= x.box[1] + .5));
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE}), errs = [];
  try{
    for(const [w, h] of [[390, 844], [1366, 768]]) for(const reduce of [false, true]){
      const pg = await b.newPage({viewport: {width: w, height: h}, reducedMotion: reduce ? 'reduce' : 'no-preference'}), tag = `${w}${reduce ? ' reduced' : ' high'}`;
      pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof chest1Play === 'function' && window.FX && FX.V && FX.V.chestSlots, null, {timeout: 120000});
      await pg.evaluate(PLAY); await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(800);
      for(const slots of [true, false]){
        const t = `${tag} ${slots ? 'slots' : 'row'}`, want = await pg.evaluate(s=> window.__play(s), slots);
        await pg.waitForTimeout(200); await pg.keyboard.press('Escape'); // skip to the settled chest
        await pg.waitForSelector('.fxv-chest.is-settled', {timeout: 20000}); await pg.waitForTimeout(450);
        const got = await pg.evaluate(READ);
        ok(got.length === want.length && want.every(c=> got.some(g=> g.id === c.id && g.text === c.name)), `${t}: every card token is captioned with its card's name (${got.map(g=> g.text)})`);
        ok(got.every(g=> g.px >= 10 && g.op > .99 && g.seen && g.in && g.lines <= 2 && g.contrast >= 4.5), `${t}: captions >= 10 px, visible, on screen, 2 lines at most, readable (${JSON.stringify(got.map(g=> [g.px, g.op, g.seen, g.in, g.lines, g.contrast.toFixed(1)]))})`);
        ok(got.every(g=> g.whole) && apart(got), `${t}: no name is cut off and no captions overlap (${got.filter(g=> !g.whole).map(g=> g.text)})`);
        ok(want.every(c=> got.some(g=> g.id === c.id && g.isNew === c.isNew && g.aria.startsWith(c.name))), `${t}: NEW on a first copy only (${got.map(g=> g.isNew)})`);
        if(SHOTS && !reduce){ fs.mkdirSync(OUT, {recursive: true});
          for(const theme of ['light', 'dark']){ await pg.evaluate(x=> document.documentElement.dataset.theme = x, theme); await pg.screenshot({path: path.join(OUT, `chest-${slots ? 'slots' : 'row'}-${w}-${theme}.png`)}); } }
        // tap a card: its detail over the chest; closing it gives the chest back, which then waits for Collect
        await pg.locator(`.fxv-chest [data-card="${want[2].id}"] .fxv-chest-art`).click({force: true}); await pg.waitForTimeout(500);
        const pop = await pg.evaluate(()=>{ const ov = document.getElementById('cardDetailOverlay'), x = document.getElementById('cdCloseXBtn'), r = x && x.getBoundingClientRect();
          return {open: !ov.hidden, name: (ov.querySelector('.cd-name') || {}).textContent, top: !!r && ov.contains(document.elementFromPoint(innerWidth/2, innerHeight/2)), chest: !!document.querySelector('.fxv-chest')}; });
        ok(pop.open && pop.name === want[2].name && pop.top && pop.chest, `${t}: a tapped card opens its detail on top of the chest (${JSON.stringify(pop)})`);
        if(SHOTS && slots && !reduce) await pg.screenshot({path: path.join(OUT, `chest-pop-${w}.png`)});
        await pg.keyboard.press('Escape'); await pg.waitForTimeout(400);
        const back = await pg.evaluate(()=> ({pop: !document.getElementById('cardDetailOverlay').hidden, chest: !!document.querySelector('.fxv-chest'), inert: !!(document.querySelector('.fxv-chest') || {}).inert, timers: FX.V.chestState().timers}));
        ok(!back.pop && back.chest && !back.inert && back.timers === 0, `${t}: the detail closes back to the chest, which waits (${JSON.stringify(back)})`);
        // keyboard: Tab reaches a card, Enter opens it
        await pg.keyboard.press('Tab'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
        ok(await pg.evaluate(()=> !document.getElementById('cardDetailOverlay').hidden), `${t}: Tab and Enter open a card too`);
        await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
        // 2026-12-25 (TESTDEBT7): the close is a 180 ms fade with a 420 ms fallback timer; a busy runner overran the old fixed 600 ms. Wait for the state.
        await pg.locator('.fxv-chest-go').click();
        const gone = await pg.waitForFunction(()=> !document.querySelector('.fxv-chest') && ![...document.body.children].some(e=> e.inert), null, {timeout: 10000}).then(()=> true, ()=> false);
        ok(gone, `${t}: Collect closes the chest, nothing left inert (${gone ? '' : await pg.evaluate(()=> JSON.stringify([!!document.querySelector('.fxv-chest'), [...document.body.children].filter(e=> e.inert).map(e=> e.id || e.className)]))})`);
      }
      await pg.close();
    }
    ok(!errs.length, `no page errors (${errs.slice(0, 3)})`);
  }catch(e){ ok(false, e.stack); }
  await b.close(); srv.close();
  console.log(`chestname1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
