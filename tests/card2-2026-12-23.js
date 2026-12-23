// 2026-12-23 (package CARD2, owner 07:37): the card detail. No Spin / Flip buttons, a tap flips it slowly; generic (the card, a Level toggle up to
// your highest) vs specific (your copy) stats; an opponent's unit in a fight opens its card; no dated designer note for a player; centred on a phone.
const fs = require('fs'), http = require('http'), path = require('path'), ROOT = path.join(__dirname, '..');
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  FAIL ' + m); } };
const done = ()=>{ console.log(`card2-2026-12-23: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0); };
(async()=>{
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (skipped: no playwright)'); return done(); } }
  const EXE = [process.env.BW_CHROMIUM, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium'].find(p=> p && fs.existsSync(p));
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200, u === '/' || u.endsWith('.html') ? {'content-type':'text/html'} : u.endsWith('.js') ? {'content-type':'text/javascript'} : {}); r.end(d); } }); });
  await new Promise(z=> srv.listen(0, '127.0.0.1', z));
  const b = await pw.chromium.launch({executablePath: EXE});
  const pg = await b.newPage({viewport: {width: 390, height: 844}}), errs = []; pg.on('pageerror', e=> errs.push(e.message));
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));");
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/', {waitUntil: 'domcontentloaded', timeout: 180000});
  await pg.waitForFunction("typeof openCardDetail === 'function' && typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1500);
  const ID = 'otter-centurion';
  // what the open detail shows
  const see = ()=> pg.evaluate(`(()=>{ const o = document.getElementById('cardDetailOverlay'), q = s=> o.querySelector(s), t = q('.cd-dc .dc-front .card-tile'), dc = q('.cd-dc .dc'), r = t.getBoundingClientRect();
    return {atk: t.querySelector('.atk').textContent.replace(/\\D/g, ''), hp: t.querySelector('.hp').textContent.replace(/\\D/g, ''), levels: [...o.querySelectorAll('[data-cdlv]')].map(x=> +x.dataset.cdlv),
      on: q('[data-cdlv][aria-pressed="true"]') ? +q('[data-cdlv][aria-pressed="true"]').dataset.cdlv : null, btns: o.querySelectorAll('[data-dc-spin], [data-dc-flip]').length, face: dc.dataset.face,
      note: !!q('.creator-note'), lv: q('.c2-lv') ? q('.c2-lv').textContent : '', who: q('.c2-who') ? q('.c2-who').textContent : '', socket: q('.cd-socket') ? q('.cd-socket').textContent : '', shiny: t.classList.contains('is-shiny'),
      skin: t.dataset.skin || (t.className.match(/has-skin/) || [''])[0], off: Math.abs((r.left + r.right) / 2 - innerWidth / 2), record: !!q('.cd-record, .cd-stats-block')}; })()`);
  const want = L=> pg.evaluate(`(()=>{ const d = defAtShownLevel('${ID}', ${L}); return {atk: String(d.attack), hp: String(d.health)}; })()`);

  // 1. generic, a card never owned above its base: no toggle; no buttons; no note; a tap flips slowly and back; centred
  await pg.evaluate(`switchTab('codex'); delete myCardLevels['${ID}']; myCardCopies['${ID}'] = []; openCardDetail('${ID}', {codex:true})`); await pg.waitForTimeout(700);
  let s = await see(), base = await pg.evaluate(`cardBaseLevel(copyBaseDef('${ID}'))`), w = await want(base);
  ok(s.btns === 0, '1. no Spin / Flip buttons');
  ok(!s.note, '1. no dated designer note for a player');
  ok(s.levels.length === 0 && s.atk === w.atk && s.hp === w.hp, '1. never unlocked higher: the base stats, no Level toggle ' + JSON.stringify([s, w]));
  ok(s.off < 4, '1. the card is centred at 390 (off by ' + s.off + ' px)');
  await pg.click('.cd-dc .dc-stage'); await pg.waitForTimeout(200);
  const mid = await pg.evaluate(`(()=>{ const sp = document.querySelector('.cd-dc .dc-spin'); return {slow: sp.classList.contains('is-slow'), dur: parseFloat(getComputedStyle(sp).transitionDuration)}; })()`);
  ok((await see()).face === 'back' && mid.slow && mid.dur >= 1, '1. a tap flips it, slowly (' + JSON.stringify(mid) + ')');
  await pg.waitForTimeout(1400); await pg.click('.cd-dc .dc-stage'); await pg.waitForTimeout(200); ok((await see()).face === 'front', '1. another tap turns it back');

  // 2. generic, highest ever unlocked 4: the toggle goes base..4 and no further
  await pg.evaluate(`myCardLevels['${ID}'] = 4; openCardDetail('${ID}', {codex:true})`); await pg.waitForTimeout(500);
  s = await see(); ok(s.levels[0] === base && s.levels[s.levels.length - 1] === 4 && s.levels.length === 4 - base + 1 && s.on === base, '2. Level toggle base..highest unlocked: ' + s.levels);
  await pg.click('[data-cdlv="4"]'); await pg.waitForTimeout(500);
  const g4 = await see(); w = await want(4); ok(g4.on === 4 && g4.atk === w.atk && g4.hp === w.hp, '2. Level 4 shows Level 4 stats ' + JSON.stringify([g4.atk, g4.hp, w]));

  // 3. specific: your copy, its own level, socket and look; then back to the base card
  await pg.evaluate(`myCardCopies['${ID}'] = [{uid:'c2a', level:3, shiny:true, foil:false, m:1}, {uid:'c2b', level:4, foil:false, m:1}]; myCardLevels['${ID}'] = 4; openCardDetail('${ID}', {copy:'c2a'})`); await pg.waitForTimeout(500);
  s = await see(); const c3 = await pg.evaluate(`(()=>{ const d = copyDefAt('${ID}', 3, null) || getCardDefs()['${ID}']; return {atk: String(d.attack), hp: String(d.health), sock: cardHasSocket(d)}; })()`);
  ok(s.atk === c3.atk && s.hp === c3.hp && /3/.test(s.lv) && /Your copy/.test(s.who) && s.shiny && !s.levels.length && (!c3.sock || s.socket), '3. specific: that copy at Level 3, Shiny ' + JSON.stringify([s, c3]));
  await pg.evaluate(`myCardCopies['${ID}'].push({uid:'c2f', level:3, foil:true, m:1}); openCardDetail('${ID}', {copy:'c2a'})`); await pg.waitForTimeout(400);
  ok(!(await pg.evaluate("!!document.querySelector('#cardDetailOverlay .cd-foil-chip')")), '3. a plain-foil-less copy shows no Foil chip though you own a foil one');
  ok(await pg.evaluate("(()=>{ const x = document.querySelector('#cardDetailOverlay .cd-x-solo').getBoundingClientRect(), c = document.querySelector('.cd-dc .dc-front').getBoundingClientRect(); return x.bottom <= c.top; })()"), '3. the close X is clear of the card at 390');
  await pg.evaluate(`myCardCopies['${ID}'] = myCardCopies['${ID}'].filter(c=> c.uid !== 'c2f')`);
  await pg.click('#c2GenericBtn'); await pg.waitForTimeout(500); s = await see(); ok(!s.who && s.levels.length > 1, '3. "See the base card" goes to the generic detail');
  await pg.click('[data-ne-cx-copy="c2a"]'); await pg.waitForTimeout(500); ok(/Your copy/.test((await see()).who), '3. a tap on a copy opens that copy');
  await pg.keyboard.press('Escape');

  // 4. a fight: a tap on the opponent's unit opens its card (level, socket, look), no copies or records of yours
  await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; switchTab('play'); startConquestMatch('m1','0-2')"); await pg.waitForFunction("!!(matchState && document.querySelector('.battlefield'))", null, {timeout: 60000}); await pg.waitForTimeout(2500);
  const found = await pg.evaluate(`(()=>{ const m = matchState, me = localPid(m), foe = me === 1 ? 2 : 1;
    if(!['left','center','right'].some(k=> (m.players[foe].row[k] || []).length)){ const c = m.players[foe].hand.concat(m.players[foe].deck || [])[0]; const id = (c && (c.defId || c)) || 'otter-centurion', d = getCardDefs()[id];
      m.players[foe].row.center.push({uid: 99001, defId: id, atk: d.attack, hp: d.health, maxHp: d.health, wait: 0}); renderMatchUI(); }
    const u = ['left','center','right'].flatMap(k=> m.players[foe].row[k] || [])[0]; const el = document.querySelector('.battlefield .board-card[data-uid="' + u.uid + '"]'); if(!el) return null;
    el.querySelector('.card-tile').classList.add('is-shiny'); // the look is read off the unit's tile
    m.selectedUid = null; (el.querySelector('.card-tile') || el).dispatchEvent(new MouseEvent('click', {bubbles:true}));
    const d = getCardDefs()[u.defId]; return {atk: String(d.attack), hp: String(d.health), level: d.level != null ? d.level : cardBaseLevel(d)}; })()`);
  await pg.waitForTimeout(800);
  if(!found) ok(false, '4. an enemy unit on the board');
  else { const open = await pg.evaluate("!document.getElementById('cardDetailOverlay').hidden"); ok(open, '4. a tap on the opponent\'s unit opens the detail');
    if(open){ s = await see(); ok(s.atk === found.atk && s.hp === found.hp && s.lv.includes(String(found.level)) && /Opponent/.test(s.who) && !s.record && !s.levels.length, '4. its printed card at its level ' + JSON.stringify([s, found]));
      ok(s.shiny && !(await pg.evaluate("!!document.querySelector('#cardDetailOverlay .cd-foil-chip')")), '4. Shiny as its tile is; no Foil chip');
      ok(await pg.evaluate(`(()=>{ const r = document.querySelector('.card-detail-card').getBoundingClientRect(); return !!document.elementFromPoint(r.left + 20, r.top + 60).closest('#cardDetailOverlay'); })()`), '4. it sits above the board'); } }
  // socket and look of an enemy unit: a levelled def with a gem
  const sk = await pg.evaluate(`(()=>{ const id = Object.keys(getCardDefs()).find(k=> cardHasSocket(getCardDefs()[k]) && !k.includes('~')); if(!id) return null;
    openCardDetail(id, {unit: {shiny: true, skin: null}}); const o = document.getElementById('cardDetailOverlay'); return {socket: !!o.querySelector('.cd-socket'), shiny: !!o.querySelector('.cd-dc .card-tile.is-shiny')}; })()`);
  ok(!sk || (sk.socket && sk.shiny), '4. an enemy unit\'s socket and Shiny look ' + JSON.stringify(sk));
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  await b.close(); srv.close(); done();
})().catch(e=>{ console.log(e); process.exit(1); });
