#!/usr/bin/env node
// 2026-12-31 (package CARDFACE1): pins of the card face: the change arrows, three-digit numbers, a building's grey 0, the poison pool under the
// number, a fogged enemy's heart, the number bounce and the drag ghost's markup. 2027-01-01 (package CARDFACE2): the symbols are pictures behind white digits; the
// digits' height, their place on the symbol and one picture a damage type are pinned here too.
'use strict';
const fs = require('fs'), http = require('http'), path = require('path'), ROOT = path.join(__dirname, '..');
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } };
const done = ()=>{ console.log(`cardface1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
ok(app.includes('<i class="sg">${atkGlyphOf(d)}</i>${cfNum(d.attack)}</span><span class="hp"><i class="sg">\u2764</i>${cfNum(d.health)}'), 'the drag ghost hides its glyphs in the shapes');
ok(!/\.atk\[class\*=/.test(tpl), 'no substring class selector on the blade');
(async()=>{
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (skipped: no playwright)'); return done(); } }
  const EXE = [process.env.BW_CHROMIUM, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium'].find(p=> p && fs.existsSync(p));
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? 'index.html' : u; fs.readFile(path.join(ROOT, f), (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200, f.endsWith('.html') ? {'content-type': 'text/html'} : f.endsWith('.js') ? {'content-type': 'text/javascript'} : {}); r.end(d); } }); });
  await new Promise(z=> srv.listen(0, '127.0.0.1', z));
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(e.message));
  await pg.route('**supabase**', r=> r.abort());
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));");
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/', {waitUntil: 'domcontentloaded', timeout: 180000});
  await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1500);
  await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; saveEnergyState({current:60, lastRegenAt:Date.now()}); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); switchTab('play'); startConquestMatch(mainConquestMaps()[0].id, mainConquestMaps()[0].nodes[0].key)");
  await pg.waitForFunction("matchState && matchState.engine && document.querySelectorAll('#handStrip > .card-tile').length", null, {timeout: 120000}); await pg.waitForTimeout(3000);
  const got = await pg.evaluate(`(async()=>{ const m = matchState, e = m.engine, D = getCardDefs();
    const mk = (f, id)=>{ const c = e.makeBoardCard(id || 'bee-forager'); c.wait = 0; if(f) f(c); return c; };
    const box = document.createElement('div'); box.id = 'cf1'; document.querySelector('#rowMine').appendChild(box);
    const put = html=>{ const t = document.createElement('div'); t.innerHTML = html; const el = t.firstElementChild; box.appendChild(el); return el; };
    const changed = put(boardCardHTML(mk(c=>{ c.atk += 2; c.hp -= 1; }), D, {pid: 1}));
    const after = (el, s)=>{ const x = el.querySelector(s); return x ? getComputedStyle(x, '::after').content : ''; };
    const cs = (el, s, p)=> getComputedStyle(el.querySelector(s), p || null);
    const arrows = [after(changed, '.stats .atk .amend-up'), after(changed, '.stats .hp .amend-down')];
    // the bounce scales an inner span, never the one that carries the arrow
    const inner = pl2WrapNum(changed.querySelector('.stats .atk')); const bounce = !!inner && inner.parentElement.classList.contains('amend-up');
    const wall = Object.assign({}, D['riverworks-bastion'], {attack: 0});
    const zt = put(cardTileHTML(wall, {inPlay: true})), zero = [cs(zt, '.stats .atk').display, cs(zt, '.stats .atk').color, zt.querySelector('.stats .atk').textContent.replace(/[^0-9]/g, '')];
    const poisoned = put(boardCardHTML(mk(c=>{ c.poison = 9; c.hp = 2; }), D, {pid: 1}));
    poisoned.querySelector('.card-tile').insertAdjacentHTML('beforeend', '<i class="fxd-st fxd-st-poison"></i>');
    const goo = [cs(poisoned, '.fxd-st-poison').zIndex, getComputedStyle(poisoned.querySelector('.stats .hp'), '::after').zIndex, poisoned.classList.contains('pl1-lethal')];
    const bg = el=> getComputedStyle(el.querySelector('.stats .hp')).backgroundImage;
    const plain = put(boardCardHTML(mk(), D, {pid: 2})), base = bg(plain), fog = {};
    for(const k of ['has-shield', 'is-low-hp', 'pl1-lethal']){ const el = put(boardCardHTML(mk(), D, {pid: 2})); el.classList.add(k); const shown = bg(el) !== base; el.classList.add('is-fogged'); fog[k] = [shown, bg(el) === base, after(el, '.stats .hp'), getComputedStyle(el.querySelector('.stats .hp'), '::after').backgroundImage]; }
    // CARDFACE2: digits at least 13 px high on a phone's board, 1 to 3 of them, each number on its own symbol; the outline is dark
    const ctx = document.createElement('canvas').getContext('2d'), size = {};
    for(const [a, h] of [[7, 8], [12, 34], [104, 127]]){ const el = put(boardCardHTML(mk(c=>{ c.atk = a; c.hp = c.maxHp = h; }), D, {pid: 1})); el.style.width = '75px'; const t = el.querySelector('.card-tile');
      const one = k=>{ const sp = el.querySelector('.stats .' + k), n = sp.querySelector('.amend-up, .amend-down, .d3') || sp, f = getComputedStyle(n); ctx.font = '800 ' + f.fontSize + ' "Baloo 2"'; const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(), b = sp.getBoundingClientRect(), z = t.getBoundingClientRect().width / t.offsetWidth; return {digit: Math.round(ctx.measureText('8').actualBoundingBoxAscent * 10) / 10, off: Math.round(Math.abs((q.left + q.right - b.left - b.right) / 2 / z)), color: f.color, edge: /rgb\(21, 16, 10\)/.test(f.textShadow), w: t.offsetWidth}; };
      size[String(a).length] = [one('atk'), one('hp')]; }
    const pics = {}; for(const k of ['', 'magic', 'fire', 'cold', 'acid', 'poison', 'decay', 'water', 'stone', 'metal', 'shock']){ const el = put(boardCardHTML(mk(), D, {pid: 1})), sp = el.querySelector('.stats .atk'); if(k) sp.classList.add('atk-el', 'atk-' + k); pics[getComputedStyle(sp).backgroundImage] = k; }
    const s = put(boardCardHTML(mk(), D, {pid: 2})); s.classList.add('pl1-lethal'); fogScrubCard(s);
    return {size, pics: Object.keys(pics).length, arrows, bounce, nums: [cfNum(7), cfNum(100), cfNum(100, 'amend-up')], zero, goo, fog, scrubbed: !s.classList.contains('pl1-lethal')}; })()`);
  ok(JSON.stringify(got.arrows) === JSON.stringify(['"\u25B2"', '"\u25BC"']), 'a raised number has the up arrow, a lowered one the down arrow ' + JSON.stringify(got.arrows));
  ok(got.bounce, 'the bounce takes the inner span');
  ok(got.nums[0] === '7' && got.nums[1] === '<span class="d3">100</span>' && got.nums[2] === '<span class="amend-up d3">100</span>', 'three digits are marked to set smaller ' + JSON.stringify(got.nums));
  ok(got.zero[0] === 'flex' && got.zero[1] === 'rgb(201, 189, 177)' && got.zero[2] === '0', 'a building with no Attack shows a grey 0 ' + JSON.stringify(got.zero));
  ok(got.goo[0] === '2' && got.goo[1] === '-1' && got.goo[2], 'the poison pool and its bubbles sit under the Health number ' + JSON.stringify(got.goo));
  ok(Object.values(got.fog).every(v=> v[0] && v[1] && v[2] === '"?"' && v[3] === 'none'), 'a fogged enemy heart tells no state ' + JSON.stringify(got.fog));
  ok(Object.values(got.size).flat().every(x=> x.digit >= 13 && x.off <= 1 && x.edge && x.color === 'rgb(255, 255, 255)'), 'one, two and three digits stand 13 px high on a phone board, centred on their symbol, white with a dark edge ' + JSON.stringify(got.size));
  ok(got.pics === 11, 'the sword and ten damage types are eleven pictures, got ' + got.pics);
  ok(got.scrubbed, 'fogScrubCard takes the lethal-poison mark off');
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  await b.close(); srv.close(); done();
})().catch(e=>{ console.log(e); process.exit(1); });
