// 2026-12-23 (package CARDSTAT2, owner 15:02): Armor as shields between Attack and Health (none as "Armor N" on a face); green = higher than the
// card's own, red = lower, on the Codex card and the fight's units and bramble. CARDSTAT2_SHOTS=<dir> also saves the pictures.
const fs = require('fs'), http = require('http'), path = require('path'), ROOT = path.join(__dirname, '..');
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  FAIL ' + m); } };
const done = ()=>{ console.log(`cardstat2-2026-12-23: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0); };
const SHOTS = process.env.CARDSTAT2_SHOTS;
(async()=>{
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (skipped: no playwright)'); return done(); } }
  const EXE = [process.env.BW_CHROMIUM, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium'].find(p=> p && fs.existsSync(p));
  const srv = http.createServer((q, r)=>{ const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200, u === '/' || u.endsWith('.html') ? {'content-type':'text/html'} : u.endsWith('.js') ? {'content-type':'text/javascript'} : {}); r.end(d); } }); });
  await new Promise(z=> srv.listen(0, '127.0.0.1', z));
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  for(const [w, dark] of SHOTS ? [[390, false], [1366, false], [390, true], [1366, true]] : [[1366, false]]){
    const tag = w + (dark ? '-dark' : ''), pg = await b.newPage({viewport: {width: w, height: w < 700 ? 844 : 860}, colorScheme: dark ? 'dark' : 'light'}); pg.on('pageerror', e=> errs.push(e.message));
    const shot = async name=>{ if(SHOTS){ await pg.waitForTimeout(500); await pg.screenshot({path: path.join(SHOTS, `${name}-${tag}.png`), animations: 'disabled', timeout: 120000}); } };
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));");
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/', {waitUntil: 'domcontentloaded', timeout: 180000});
    await pg.waitForFunction("typeof openCardDetail === 'function' && typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1500);
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; maskHiddenSkills = d=> d; saveEnergyState({current:60, lastRegenAt:Date.now()})");
    // the printed face: shields, no "Armor N" text; 5+ is one shield with the number
    const face = await pg.evaluate(`(()=>{ const D = getCardDefs(), base = Object.values(D).find(d=> d.attack > 0 && d.health > 0 && !d.field && !d.cardType && !d.test);
      const tile = a=>{ const t = document.createElement('div'); t.innerHTML = cardTileHTML(Object.assign({}, base, {effects: {armor: a}}), {inPlay: true}); return {sh: t.querySelectorAll('.ar-run svg').length, num: (t.querySelector('.ar-n') || {}).textContent || '', coloured: t.querySelectorAll('.armor-row [class*="amend-"]').length, text: /Armou?r\\s*\\d/.test(t.textContent), chip: !!t.querySelector('.ab-shields, [data-sk="armor"]'), tip: (t.querySelector('.ar-run') || {title: ''}).title}; };
      return {three: tile(3), six: tile(6), none: tile(0)}; })()`);
    ok(face.three.sh === 1 && face.three.num === '3' && !face.three.coloured && !face.three.text && !face.three.chip && /Armor 3: /.test(face.three.tip), 'Armor 3: one plain shield with its number, no chip ' + JSON.stringify(face.three));
    ok(face.six.sh === 1 && face.six.num === '6', 'Armor 6: one shield and the number ' + JSON.stringify(face.six));
    ok(face.none.sh === 0, 'no Armor: no shields');
    await pg.evaluate("switchTab('codex')"); await pg.waitForTimeout(900); await shot('codex');
    // a Codex card and its detail
    const aid = await pg.evaluate("Object.keys(getCardDefs()).find(k=>{ const d = getCardDefs()[k]; return (d.effects||{}).armor === 3 && d.attack > 0 && !d.test && !k.includes('~'); }) || Object.keys(getCardDefs()).find(k=> (getCardDefs()[k].effects||{}).armor >= 2)");
    await pg.evaluate(`openCardDetail('${aid}', {codex:true})`); await pg.waitForTimeout(700);
    const det = await pg.evaluate("(()=>{ const o = document.getElementById('cardDetailOverlay'); return {face: o.querySelectorAll('.cd-dc .dc-front .ar-run svg').length, list: /Armor/.test(o.textContent)}; })()");
    ok(det.face >= 1 && det.list, 'detail: shields on the card, Armor named in the skill list ' + JSON.stringify(det)); await shot('detail'); await pg.keyboard.press('Escape');
    // a fight: buffed, debuffed, damaged, healed, shelled, corroded, a fortified bramble
    await pg.evaluate(`Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); switchTab('play'); startConquestMatch('m1','0-2')`); await pg.waitForFunction("!!(matchState && document.querySelector('.battlefield'))", null, {timeout: 60000}); await pg.waitForTimeout(2500);
    const got = await pg.evaluate(`(async()=>{ const m = matchState, me = localPid(m), foe = me === 1 ? 2 : 1, D = getCardDefs();
      const plain = Object.keys(D).find(k=>{ const d = D[k], e = d.effects || {}; return d.attack >= 2 && d.health >= 3 && !d.wait && !d.field && !d.cardType && !d.test && !d.dmgType && !Object.keys(e).length; })
        || Object.keys(D).find(k=> D[k].attack >= 2 && D[k].health >= 3 && !D[k].field && !D[k].cardType && !D[k].test && !Object.keys(D[k].effects || {}).length);
      let uid = 99000; const unit = (id, o)=> Object.assign({uid: ++uid, defId: id, atk: D[id].attack, hp: D[id].health, maxHp: D[id].health, wait: 0}, o);
      const d = D[plain];
      const mine = [unit(plain, {rallyBonus: 2}), unit(plain, {atk: d.attack - 1, hp: d.health - 1}), unit('${aid}', {armorLoss: 1})];
      const theirs = [unit(plain, {shellArmor: 2, shellUntil: 99}), unit('${aid}', {shellArmor: 1, shellUntil: 99}), unit(plain, {})];
      [[me, mine], [foe, theirs]].forEach(([pid, us])=>{ const r = m.players[pid].row; r.left = [us[0]]; r.center = [us[1]]; r.right = [us[2]]; });
      const pl = m.players[me]; pl.hqArmor = 2; pl.eng27Fort = {armor: 2}; pl.hq.hp = pl.hq.maxHp - 2; renderMatchUI();
      const read = u=>{ const el = document.querySelector('.battlefield .board-card[data-uid="' + u.uid + '"]'); if(!el) return {missing: u.uid, have: [...document.querySelectorAll('.board-card')].map(x=> x.dataset.uid)}; const q = s=> el.querySelector(s), cls = s=> (q(s + ' .amend-up') ? 'up' : q(s + ' .amend-down') ? 'down' : '');
        return {atk: cls('.stats .atk'), hp: cls('.stats .hp'), sh: el.querySelectorAll('.ar-run svg').length, green: el.querySelectorAll('.ar-run svg.amend-up').length, red: el.querySelectorAll('.ar-run svg.amend-down').length}; };
      const hq = document.querySelector('[data-hq="' + (me === 1 ? 'A' : 'B') + '"]');
      const out = {mine: mine.map(read), theirs: theirs.map(read), hq: {green: hq.querySelectorAll('.ar-run svg.amend-up').length, hp: !!hq.querySelector('.stats .hp .amend-down')}, own: D['${aid}'].effects.armor,
        colour: (document.querySelector('.battlefield .stats .hp .amend-down') && getComputedStyle(document.querySelector('.battlefield .stats .hp .amend-down'), '::after').backgroundColor)};
      mine[1].hp = mine[1].maxHp; updateCardHpDisplay(mine[1].uid); { const sp = document.querySelector('.battlefield .board-card[data-uid="' + mine[1].uid + '"] .stats .hp'), t = performance.now(); await new Promise(z=> setTimeout(z, 900)); while(PL2_BOUNCE.has(sp) && performance.now() - t < 15000) await new Promise(z=> setTimeout(z, 50)); } /* 2027-01-01 (CARDFACE2): on a busy machine (3 frames a second) the bounce had not swapped the number after 900 ms, before this package too */ out.healed = read(mine[1]).hp;
      window.__cs2 = mine; return out; })()`);
    const [buff, hurt, corr] = got.mine, [shell, both] = got.theirs;
    ok(buff.atk === 'up' && buff.hp === '', 'Attack buff green ' + JSON.stringify(buff));
    ok(hurt.atk === 'down' && hurt.hp === 'down', 'Attack debuff and damaged Health red ' + JSON.stringify(hurt));
    ok(got.healed === '', 'healed to max: neutral Health (' + got.healed + ')');
    ok(shell.sh === 1 && shell.green === 1, '+2 Armor added: a green shield ' + JSON.stringify(shell));
    ok(both.sh === 1 && both.green === 1, 'an added Armor turns the shield green ' + JSON.stringify([both, got.own]));
    ok(corr.sh >= 1 && corr.red === corr.sh, 'Corroded: the shields left are red ' + JSON.stringify(corr));
    ok(got.hq.green === 1 && got.hq.hp, 'bramble: Fortify +2 is a green shield, damaged Health red ' + JSON.stringify(got.hq));
    // 2026-12-30 (CARDFACE1-1): the number keeps its colour; a red arrow at the heart's shoulder says it is lower (was: a red chip)
    ok(got.colour === 'rgb(196, 38, 29)', 'a lowered number has the red arrow ' + got.colour);
    await shot('board');
    await pg.evaluate(`openCardDetail(window.__cs2[2].defId, {unit: {}})`).catch(()=>{}); await pg.waitForTimeout(500); await pg.keyboard.press('Escape');
    if(SHOTS){ await pg.evaluate(`(()=>{ const el = document.querySelector('.battlefield .board-card[data-uid="' + window.__cs2[0].uid + '"]'); el.classList.add('cs2-zoom'); })()`);
      await pg.locator('.battlefield').first().screenshot({path: path.join(SHOTS, `field-${tag}.png`), animations: 'disabled'});
      const hand = pg.locator('#handStrip'); if(await hand.count()) await hand.screenshot({path: path.join(SHOTS, `hand-${tag}.png`), animations: 'disabled'}); }
    await pg.close();
  }
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  await b.close(); srv.close(); done();
})().catch(e=>{ console.log(e); process.exit(1); });
