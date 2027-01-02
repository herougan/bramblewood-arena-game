#!/usr/bin/env node
// 2027-01-02 (package TESTDEBT22): a new player LOSES a fight of Map 0 (the walk of tests/firsthour2-*.js only loses by chance). (1) The way on is in view on the defeat screen and the card can be scrolled.
// (2) The swap offers after it: "Keep my deck" and Swap close one, every small card, arrow and Swap answers on the first tap. BW_ROOT=<tree> looks at another build, BW_SHOTS=<dir> keeps the pictures.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..'), V = require('../docs/design/village2/shoot.js'), TREE = process.env.BW_ROOT || ROOT, SHOTS = process.env.BW_SHOTS;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.BW_VERBOSE) console.log('  ok', m); };
(async()=>{
  let b; try{ b = await V.pw().chromium.launch({executablePath: V.EXE}); }catch(e){ console.log('  (browser part skipped: ' + String(e).slice(0, 80) + ')'); process.exit(0); }
  try{ for(const [w, h] of [[390, 844], [360, 740], [1366, 768]]) for(const wins of [0, 3]){ const W = m=> `${w}x${h}, ${wins} won: ${m}`, touch = w < 700, {pg, ctx} = await V.open(b, {map: 0, wins, root: TREE, dpr: 1}, w, h, touch ? {isMobile: true, hasTouch: true} : {});
      await pg.waitForTimeout(1000);
      await pg.evaluate(wins=>{ window.showCoachTip = window.maybeShowCoachTip = ()=>{}; Object.entries(myDeckCounts).forEach(([id, n])=>{ for(let i = 0; i < n; i++) unlockCardForPlayer(id, 'test'); }); pendingDeckSwap = null; const m = mainConquestMaps()[0]; switchTab('play'); startConquestMatch(m.id, m.nodes.filter(x=> x.kind !== 'tutorial')[wins].key, {skipEnergyCost: true, noOpener: true}); }, wins);
      await pg.waitForFunction(()=> matchState && matchState.players[1].hand.length, null, {timeout: 30000});
      // the loss itself is the game's: his castle stands at 1, and he passes
      for(let i = 0; i < 60 && !await pg.evaluate(()=>{ const m = matchState; if(m.over) return true; if(m.resolving || m._committing) return false; /* only between turns: a castle written during one would rise again */ m.players[1].hq.hp = 1; m.players[1].hq.shield = 0; m.players[2].hq.hp = m.players[2].hq.maxHp; skipTurn(); return false; }); i++) await pg.waitForTimeout(700);
      await pg.waitForSelector('.winloss-card.is-fallen', {timeout: 30000}); await pg.waitForTimeout(4000);
      const r = await pg.evaluate(()=>{ const c = document.querySelector('.winloss-card'), R = e=>{ const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }, seen = e=>{ const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, Math.min(r.bottom - 3, innerHeight - 1)); return e === t || e.contains(t); };
        const btns = [...c.querySelectorAll('.winloss-actions .btn')].filter(e=> e.offsetHeight).map(e=>({id: e.id, y: R(e), seen: seen(e)})), card = R(c); c.scrollTop = 9999; const o = {winner: matchState.winner, card, H: innerHeight, over: c.scrollHeight - c.clientHeight, scrolls: /auto|scroll/.test(getComputedStyle(c).overflowY), btns, after: btns.map(x=> R(document.getElementById(x.id))[1])}; c.scrollTop = 0; return o; });
      if(SHOTS) await pg.screenshot({path: `${SHOTS}/loss-${w}-${wins}.png`});
      console.log('  ' + W(JSON.stringify(r)));
      ok(r.winner === 2, W('the fight is lost'));
      ok(r.btns.length >= 2 && r.btns.every(x=> x.seen && x.y[1] <= Math.min(r.card[1], r.H) + 1), W('the way on is in view: ' + JSON.stringify(r.btns))); ok(r.over <= 1 || r.scrolls, W(`a card longer than the screen scrolls (${r.over} px more)`));
      if(wins && touch) await swaps(pg, W, w);
      ok(!pg.errs.length, W('no page errors: ' + pg.errs.slice(0, 2).join(' | '))); await ctx.close(); } }catch(e){ ok(false, 'stopped: ' + String(e && e.stack || e).slice(0, 500)); } finally{ await b.close(); }
  console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0);
})();
// what a won pack left waiting, met on the way back to the map: a pack's window, then two one-card windows. Each control is tapped once, by touch, where it stands
async function swaps(pg, W, w){
  const set = await pg.evaluate(()=>{ const d = getCardDefs(), st = [...starterDeckCardIds()].filter(k=> d[k] && swapEligibleDef(d[k])).slice(0, 8); Object.keys(myDeckCounts).forEach(k=> delete myDeckCounts[k]); st.forEach(k=>{ myDeckCounts[k] = 3; }); setDialogueFlag(SWAP_TUTORIAL_FLAG, true); pendingDeckSwap = null;
    const pool = Object.keys(d).filter(k=> swapEligibleDef(d[k]) && !d[k].locked && !(d[k].cost > 0) && !myDeckCounts[k] && !pl1SwapNeverOffer(k, d) && dominatedDeckCard(k)).sort((a, b)=> multiSwapCandidates(b, myDeckCounts, d).length - multiSwapCandidates(a, myDeckCounts, d).length).slice(0, 2); pool.forEach(id=> unlockCardForPlayer(id, 'test')); queueMultiDeckSwap(pool, 'factionPack'); pool.forEach(id=> pendingDeckSwap.push({id, natural: true})); setTimeout(maybeOfferDeckSwap, 1500); return [st.length, pool.length]; });
  ok(set[0] > 2 && set[1] === 2, W('a starter deck and two better cards: ' + set));
  const tap = async sel=>{ const p = await pg.evaluate(sel=>{ const e = document.querySelector(sel), r = e && e.getBoundingClientRect(); return r && {x: r.left + r.width / 2, y: r.top + r.height / 2, in: r.top >= 0 && r.bottom <= innerHeight + 1}; }, sel); if(!p) return false; await pg.touchscreen.tap(p.x, p.y); return p.in; }, O = '#deckSwapOverlay:not(.is-out) ', up = ()=> pg.waitForSelector(O + '.ds2-actions', {timeout: 15000}).then(()=> pg.waitForTimeout(400)).then(()=> true, ()=> false);
  const state = ()=> pg.evaluate(()=> [...document.querySelectorAll('#deckSwapOverlay .ds2-thumb.is-on')].map(e=> e.dataset.id).join());
  await tap('#uxgMapBtn');
  for(const kind of ['a pack', 'one card', 'one more card']){ if(!await up()){ ok(false, W(kind + ': the offer comes after the loss')); return; } if(SHOTS) await pg.screenshot({path: `${SHOTS}/swap-${w}-${kind.replace(/ /g, '-')}.png`});
    const ctl = await pg.evaluate(()=> [...document.querySelectorAll('#deckSwapOverlay [data-pick], #deckSwapOverlay [data-nav]')].map(e=> e.dataset.pick ? `[data-pick="${e.dataset.pick}"][data-id="${e.dataset.id}"]` : `[data-nav="${e.dataset.nav}"][data-dir="${e.dataset.dir}"]`)); let did = 0;
    for(const c of ctl){ const on = await pg.evaluate(c=>{ const e = document.querySelector('#deckSwapOverlay ' + c); return !e || (e.classList.contains('is-on') && (e.getAttribute('aria-disabled') || 'says nothing')); }, c); if(on){ ok(on !== 'says nothing', W(`${kind}: ${c}, the one already chosen, is no live button`)); continue; } const a = await state(), v = await tap(O + c); await pg.waitForTimeout(300); const z = await state(); did++; ok(v && a !== z, W(`${kind}: ${c} answers the first tap: ${a} > ${z}`)); }
    if(kind === 'a pack') ok(did >= 4, W('a pack\'s window has its arrows and small cards: ' + did));
    await pg.evaluate(()=>{ document.getElementById('deckSwapOverlay')._td22 = 1; }); const swap = kind === 'one card', v = await tap(O + (swap ? '#dsSwap' : '#dsKeep')); /* 2027-01-02 (PLAYFIX1): one Keep answers every single card waiting, so the next window is reached by Swap */
    ok(v && await pg.waitForFunction(()=>{ const e = document.getElementById('deckSwapOverlay'); return !(e && e._td22); }, null, {timeout: swap ? 8000 : 500}).then(()=> true, ()=> false), W(kind + (swap ? ': Swap answers the first tap' : ': "Keep my deck" closes it on the first tap'))); }
  await pg.waitForTimeout(900); ok(!await pg.evaluate(()=> !!document.getElementById('deckSwapOverlay')), W('and no offer comes back')); }
