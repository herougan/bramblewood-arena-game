#!/usr/bin/env node
// DECKFIT1 (2026-12-31): a saved deck over a copy limit (a card became Rare) fits itself when a fight is asked for, and says what changed; with nothing to put in, today's warning and the deck as it was.
'use strict';
const L = require('../tools/audit/lib.js'); let bad = 0; const ok = (c, m)=>{ console.log((c ? '  ok ' : '  x ') + m); if(!c) bad++; };
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_name_chosen_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_world_open_v1','1');";
(async()=>{
  const S = await L.serve(), b = await L.launch(), pg = await (await b.newContext({viewport: {width: 390, height: 844}})).newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 200)));
  try{
    await pg.addInitScript(SKIP); await pg.goto('http://127.0.0.1:' + S.port + '/index.html'); await pg.waitForFunction(()=> typeof deckSizeOkOrWarn === 'function' && !document.getElementById('bwLoader') && bwLateIn(), null, {timeout: 120000}); await pg.waitForTimeout(1500);
    const r = await pg.evaluate(()=>{
      const defs = getCardDefs(), says = [], t0 = window.showToast; window.showToast = m=> says.push(String(m)); const unit = r=> Object.keys(defs).filter(id=> swapEligibleDef(defs[id]) && !defs[id].hallOfFame && !defs[id].derivedFrom && !/[~@]/.test(id) && (defs[id].rarity || 'common') === r && !(defs[id].cost > 0) && !defs[id].hidden);
      const rare = Object.keys(defs).find(id=> swapEligibleDef(defs[id]) && defs[id].rarity === 'rare' && !(defs[id].cost > 0) && !/[~@]/.test(id)), com = unit('common').slice(0, 6), own = (id, n)=>{ while(ownedCopiesOf(id) < n){ unlockCardForPlayer(id, 'test'); if(ownedCopiesOf(id) < n) (myCardCopies[id] = myCardCopies[id] || []).push({foil: false, uid: 'u' + id + ownedCopiesOf(id), level: 0}); } };
      const clear = o=>{ Object.keys(myDeckCounts).forEach(k=> delete myDeckCounts[k]); Object.assign(myDeckCounts, o); saveMyDeck(); };
      own(rare, 5); com.forEach(id=> own(id, 5)); myUnlockedCardIds.add(rare); invalidateCardDefs(); const deck = {[rare]: 5, [com[0]]: 5, [com[1]]: 5, [com[2]]: 5}; clear(deck);
      const o = {rare, problem: !!deckCopyProblem(myDeckCounts), okay: deckSizeOkOrWarn(), total: deckTotal(myDeckCounts), left: myDeckCounts[rare], after: deckCopyProblem(myDeckCounts), said: says.slice(), saved: JSON.parse(localStorage.getItem('bramblewood_arena_deck'))[rare]};
      says.length = 0; const again = JSON.stringify(myDeckCounts); o.again = [deckSizeOkOrWarn(), JSON.stringify(myDeckCounts) === again, says.length];
      clear(deck); const g0 = window.getDraftableIds; window.getDraftableIds = ()=> []; says.length = 0; o.none = [deckSizeOkOrWarn(), JSON.stringify(myDeckCounts) === JSON.stringify(deck), says.slice()]; window.getDraftableIds = g0; window.showToast = t0; return o; });
    ok(r.problem && r.okay === true, 'a deck with five copies of a Rare card (' + r.rare + ') may fight'); ok(r.left === 3 && r.total === 20 && !r.after, 'three stay, twenty cards, inside every limit (' + r.left + ', ' + r.total + ')');
    ok(r.saved === 3, 'and it is saved'); ok(r.said.length === 1 && /Out: 2 .+\. In: 2 .+\./.test(r.said[0]), 'one line says what changed: ' + r.said.join(' | ')); ok(r.again[0] && r.again[1] && !r.again[2], 'the next fight changes nothing and says nothing ' + JSON.stringify(r.again));
    ok(r.none[0] === false && r.none[1] && r.none[2].length === 1, 'nothing to put in: the warning, the deck as it was ' + JSON.stringify(r.none)); ok(!errs.length, 'no page error ' + errs.join('|'));
  } finally { await b.close(); S.srv.close(); }
  console.log(bad ? 'deckfit1: ' + bad + ' failed' : 'deckfit1: all ok'); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error('deckfit1:', e); process.exit(1); });
