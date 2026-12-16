#!/usr/bin/env node
// 2026-11-28 (package TIPFIX1, owner 21:09: "in the card tooltip on hover, it doesn't say Tide - what. Just Tide, although the card itself is Tide 4"):
// every chip of a card face that shows a number titles its name with that number ("Tide 4", "Thorns 2", "Dynamite 3"). One pass in abilityBadges.
// Build first; the browser part runs when index.html and Chromium are there.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
ok(/package TIPFIX1/.test(app), 'the pass is in abilityBadges');
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  try{
    const pg = await b.newPage({viewport:{width:1366, height:900}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1');");
    await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil:'domcontentloaded', timeout:90000});
    await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout:90000});
    const r = await pg.evaluate(()=>{
      // 2026-12-16 (TESTDEBT2): CODEXDISC1 (12-12) shows an undiscovered skill as (?) on every card face; the player has met Thorns and Snipe here (coachSeen, as the game notes a met skill)
      coachSeen.add('skill-thorns'); coachSeen.add('skill-snipe');
      const mk = (id, effects)=> ({id, name:id, attack:2, health:3, cost:1, rarity:'common', cardType:'creature', effects});
      const out = {};
      [['tide', {tide:4}], ['thorns', {thorns:2}], ['snipe', {snipe:3}], ['rabid', {rabid:3}], ['rally', {rally:2}], ['dynamite', {dynamite:3}], ['tide1', {tide:true}], ['poison1', {poison:1}], ['evasive', {evasive:true}]].forEach(([k, e])=>{
        const box = document.createElement('div'); box.innerHTML = abilityBadges(mk('tf-' + k, e), {});
        out[k] = [...box.querySelectorAll('[title]')].map(x=> ({t: x.getAttribute('title'), txt: x.textContent.trim()})); });
      return out;
    });
    const t = k=> (r[k][0] || {}).t || '';
    ok(/^Tide 4/.test(t('tide')), 'Tide 4 titled with its number: ' + t('tide'));
    ok(/^Thorns 2/.test(t('thorns')), 'Thorns 2: ' + t('thorns'));
    ok(/^Snipe 3/.test(t('snipe')), 'Snipe 3: ' + t('snipe'));
    ok(/^Rabid 3: /.test(t('rabid')), 'Rabid 3 has one number: ' + t('rabid'));
    ok(/^Rally 2/.test(t('rally')), 'Rally 2: ' + t('rally'));
    ok(/^Dynamite 3/.test(t('dynamite')), 'Dynamite 3: ' + t('dynamite'));
    ok(t('tide1') === 'Tide', 'Tide without a number stays "Tide": ' + t('tide1'));
    ok(!/\d/.test(t('evasive').split(':')[0]), 'a skill with no number stays as it was: ' + t('evasive'));

    // the game's own hover window (#cardPop): a hand card and a board card with Tide 4, Thorns 2, Snipe 3 read "Tide 4 — ", "Thorns 2 — ", "Snipe 3 — " (390 and 1366 wide)
    for(const w of [390, 1366]){
      const p2 = await b.newPage({viewport:{width:w, height:w === 390 ? 844 : 900}}); p2.on('pageerror', e=> errs.push(String(e)));
      // 2026-12-16 (TESTFIX1216D): this scene meets Tide, Thorns and Snipe too (coachSeen), as the first page does (TESTDEBT2, CODEXDISC1's (?) rule). It counted on
      // the dealt card: the Thorns / Snipe written onto hand[0] count as met only when that card is in the Codex, and Mosswing is dealt as a derived copy
      // (mosswing-laborer@p1: base Level 0, the ladder deck's Level 1) that is not, so its popup read "? Not unlocked yet" (GitHub run 49779950460, 2 of 20 cards)
      await p2.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','skill-tide','skill-thorns','skill-snipe']));");
      await p2.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil:'domcontentloaded', timeout:90000});
      await p2.waitForFunction("typeof switchTab === 'function'", null, {timeout:90000}); await p2.waitForTimeout(1200);
      await p2.evaluate("switchTab('play'); startConquestMatch('m1','0-2',{skipEnergyCost:true,noAmbush:true,refSet:'ladder-1'})"); await p2.waitForTimeout(3500);
      const id = await p2.evaluate(()=>{ const pl = matchState.players[1], c = pl.hand[0], id = c.defId || c.id, d = getCardDefs(); Object.assign((d[id] || d[String(id).split('@')[0]]).effects, {tide:4, thorns:2, snipe:3}); renderHand(); return id; });
      await p2.waitForTimeout(500);
      const pop = async sel=>{ const t = await p2.$(sel); if(!t) return ''; await t.scrollIntoViewIfNeeded(); await t.hover(); await p2.waitForTimeout(1600); return p2.evaluate("document.getElementById('cardPop') && !document.getElementById('cardPop').hidden ? document.getElementById('cardPop').innerText : ''"); };
      const hand = await pop(`.card-tile.fr-unit[data-defid="${id}"]`);
      ok(/Tide 4 —/.test(hand) && /Thorns 2 —/.test(hand) && /Snipe 3 —/.test(hand), `@${w} hand hover popup names the numbers: ` + hand.replace(/\s+/g, ' ').slice(0, 160));
      if(process.env.TIPFIX1_SHOTS) await p2.screenshot({path: path.join(process.env.TIPFIX1_SHOTS, `tipfix1-hand-${w}.png`)});
      await p2.evaluate(()=>{ const m = matchState, c = m.players[1].hand[0]; m.engine.placeCard(m.players, m.sideOf, 1, c.uid, 'center', m.stats, []); renderBoard(); }); await p2.waitForTimeout(800);
      const board = await pop('.board-card[data-uid]');
      ok(/Tide 4 —/.test(board) && /Thorns 2 —/.test(board) && /Snipe 3 —/.test(board), `@${w} board hover popup names the numbers: ` + board.replace(/\s+/g, ' ').slice(0, 160));
      if(process.env.TIPFIX1_SHOTS) await p2.screenshot({path: path.join(process.env.TIPFIX1_SHOTS, `tipfix1-board-${w}.png`)});
      await p2.close(); }
    ok(!errs.length, 'no page errors: ' + errs.join(' | '));
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `tipfix1: ${fail} FAILED of ${n}` : `tipfix1: all ${n} passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  ✗ browser part crashed:', e && e.message); process.exit(1); });
