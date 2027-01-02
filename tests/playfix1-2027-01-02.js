#!/usr/bin/env node
// 2027-01-02 (package PLAYFIX1): what a player trips over. The speed plate waits for the versus card; talks wait for the results and stay with their fight and map;
// the Camp hint only while true; the album keeps names whole; a skill tip says its card's number; the title tip, a puzzle's name, one Keep and the results box.
'use strict';
const path = require('path'), V = require('../docs/design/village2/shoot.js'), OUT = process.env.BW_SHOTS;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c) fail++; console.log((c ? '  ok ' : '  ✗ ') + m); };
(async()=>{
  let b; try{ b = await V.pw().chromium.launch({executablePath: V.EXE}); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  try{
    for(const [w, h] of [[390, 844], [360, 740], [1366, 768]]){
      const {pg, ctx} = await V.open(b, {map: 31}, w, h), ev = (f, a)=> pg.evaluate(f, a), wait = f=> pg.waitForFunction(f, null, {timeout: 30000, polling: 100}).then(()=> true, ()=> false);
      const shot = async name=>{ if(OUT) await pg.screenshot({path: path.join(OUT, name + '-' + w + '.png')}); };
      console.log(w + 'x' + h);
      // ---- 3: the Camp hint dies with its reason
      ok(await ev(()=>{ toastQ.length = 0; document.querySelectorAll('.toast').forEach(t=> t.remove()); showToast('stale', 'ok', {still: ()=> false}); return !toastQ.length && !document.querySelector('.toast'); }), '3. a message whose reason is gone never shows');
      // ---- 6: a skill tip says its card's number
      const tip = await ev(()=>{ const defs = getCardDefs(), id = Object.keys(defs).find(k=> defs[k].effects && defs[k].effects.thorns > 1), keep = window.coachBoardEl; window.coachBoardEl = p=> p(defs[id], {}) ? document.body : null;
        const m0 = matchState; matchState = {players: {1: {hand: [], row: {left: [], center: [], right: []}}, 2: {row: {left: [], center: [], right: []}}}}; const t = passiveTipCandidates().find(x=> x.id === 'skill-thorns'), before = t.text; t.anchor(); const r = {n: defs[id].effects.thorns, before, after: t.text}; matchState = m0; window.coachBoardEl = keep; return r; });
      ok(!/\bN\b/.test(tip.after) && tip.after.includes(String(tip.n)), '6. the tip carries the card\'s ' + tip.n + ': ' + tip.after);
      // ---- 5: the album
      await ev(()=>{ const d = getCardDefs(); Object.keys(d).filter(i=> !d[i].token && !d[i].pool && !i.includes('~')).slice(0, 120).concat(['hedgehog', 'giant-centipede']).forEach(i=>{ try{ grantCardCopy(i, {silent: true}); }catch(e){} }); codexFilter.shelf = ''; /* 2027-01-02 (CODEX5): the long All pages, sets are the default now */ switchTab('codex'); });
      ok(await wait("document.querySelectorAll('#codexGrid .al-sleeve').length > 8"), '5. the album is drawn'); await pg.waitForTimeout(1500);
      const al = await ev(()=>{ const split = [], under = []; document.querySelectorAll('#codexGrid .card-tile > .nm .nmt').forEach(e=>{ if(!e.getClientRects().length) return; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t; while((t = tw.nextNode())) for(const m of t.data.matchAll(/[^\s\u00ad-]+/g)){ const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); if(new Set([...r.getClientRects()].filter(x=> x.width > 1).map(x=> Math.round(x.top / 3))).size > 1) split.push(m[0]); } });
        document.querySelectorAll('#codexGrid .cx-lvlsk').forEach(p=>{ const a = p.getBoundingClientRect(); if(a.height) p.closest('.al-sleeve').querySelectorAll('.badge-slots').forEach(s=>{ if(s.getBoundingClientRect().bottom > a.top + .5) under.push(p.textContent); }); }); return {split, under}; });
      ok(!al.split.length, '5. no name breaks inside a word: ' + al.split.slice(0, 5)); ok(!al.under.length, '5. no level plate under the skill chips: ' + al.under.slice(0, 3));
      // ---- 1: the speed plate waits for the versus card
      await ev(()=>{ switchTab('play'); toastQ.length = 0; ['bramblewood_speed_announced_v1'].forEach(k=> localStorage.removeItem(k)); const v = document.createElement('div'); v.className = 'vs-opener'; v.id = 'pfVs'; document.body.appendChild(v); const map = mainConquestMaps()[3], node = map.nodes.find(x=> x.kind === 'skirmish'); startConquestMatch(map.id, node.key, {skipEnergyCost: true}); });
      ok(await wait("matchState && matchState._speedInit"), '1. a fight is up'); await pg.waitForTimeout(900);
      ok(await ev(()=> !document.querySelector('.rw5-speed-banner')), '1. no plate over the versus card');
      await ev(()=> document.querySelectorAll('.vs-opener, .vs-screen').forEach(e=> e.remove()));
      ok(await wait("!!document.querySelector('.rw5-speed-banner')"), '1. the plate comes once the card has gone'); await shot('plate');
      // ---- 2: talks and the results
      await ev(()=>{ DIALOGUES.pf_fight = {lines: [{who: 'swiftpaw', text: 'Big cards need Lumber.'}]}; DIALOGUES.pf_after = {lines: [{who: 'swiftpaw', text: 'Well fought.'}]}; document.querySelectorAll('.coach-tip, .toast, .rw5-speed-banner, .sty-stage').forEach(e=> e.remove()); dialogueQueue = Promise.resolve(); dialoguesPending.clear(); playDialogue('pf_fight', {force: true}); });
      ok(await wait("!!document.querySelector('#dialogueDock .dlg-line')"), '2. a fight\'s line is up');
      await ev(()=>{ document.querySelectorAll('.coach-tip').forEach(e=> e.remove()); const m = matchState; m.over = true; m.winner = 1; renderMatchUI(); playDialogue('pf_after', {force: true}); });
      ok(await wait("!!document.querySelector('.winloss-overlay')"), '2. the results are up'); await pg.waitForTimeout(1500);
      ok(await ev(()=> ![...document.querySelectorAll('#dialogueDock .dlg-line')].some(e=> e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(document.getElementById('dialogueDock')).opacity !== '0')), '2. nobody talks over the results'); await shot('won');
      await ev(()=>{ endMatch(); });
      ok(await wait("[...document.querySelectorAll('#dialogueDock .dlg-line')].some(e=> e.textContent.includes('Well fought'))"), '2. a line said after the fight waits for the results to close');
      ok(await ev(()=> !document.getElementById('dialogueDock').textContent.includes('Lumber')), '2. the fight\'s own line is gone with it');
      // ---- 4: a line stays with its map
      await ev(()=>{ dialogueEpoch++; if(dialogueAdvance) dialogueAdvance(false); document.querySelector('#dialogueDock .dlg-lines').replaceChildren(); });
      await ev(()=>{ switchTab('play'); playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = mainConquestMaps()[20].id; renderPlay(); }); await pg.waitForTimeout(600);
      await ev(()=>{ dialogueQueue = Promise.resolve(); dialoguesPending.clear(); DIALOGUES.pf_map = {lines: [{who: 'swiftpaw', text: 'Apes the size of hills!'}]}; playDialogue('pf_map', {force: true}); });
      ok(await wait("(document.getElementById('dialogueDock') || {textContent: ''}).textContent.includes('Apes')"), '4. a map\'s line is up');
      await ev(()=>{ conquestSelectedMap = mainConquestMaps()[10].id; renderPlay(); });
      ok(await wait("!document.getElementById('dialogueDock').textContent.includes('Apes')"), '4. it does not follow to another map');
      // ---- 7: one Keep; a puzzle's name has a ground
      ok(await ev(()=>{ const s = document.createElement('div'); s.id = 'conquestCanvas'; s.innerHTML = '<button class="pz-stop"><span class="map-spot-name">Let it bite</span></button>'; const old = document.getElementById('conquestCanvas'); if(old) old.id = 'pfOld'; document.body.appendChild(s); const bg = getComputedStyle(s.querySelector('.map-spot-name')).backgroundColor; s.remove(); if(old) old.id = 'conquestCanvas'; return bg !== 'rgba(0, 0, 0, 0)'; }), '7. a puzzle\'s name stands on its own ground');
      const keep = await ev(async()=>{ const d = getCardDefs(), ids = Object.keys(d).filter(k=> d[k].rarity === 'common' && !d[k].token && !(d[k].cost > 0)).slice(0, 40); ids.forEach(i=>{ try{ grantCardCopy(i, {silent: true}); }catch(e){} }); window.packRevealBusy = ()=> false; window.swapTutorialDone = ()=> true; window.dominatedDeckCard = ()=> Object.keys(myDeckCounts)[0]; window.mapTitleHold = ()=> false; window.swapOffersShown = ()=> 0; document.querySelectorAll('#deckSwapOverlay, .cos2-reveal, .way-scene').forEach(e=> e.remove()); tutorialRewardPopPending = false;
        pendingDeckSwap = ids.filter(i=> !myDeckCounts[i]).slice(0, 3); maybeOfferDeckSwap(); const first = !!document.getElementById('dsKeep'); if(first) document.getElementById('dsKeep').click(); await new Promise(r=> setTimeout(r, 1500)); return {first, again: !!document.getElementById('deckSwapOverlay'), left: pendingDeckSwap.length}; });
      ok(keep.first && !keep.again && !keep.left, '7. one Keep answers every card waiting ' + JSON.stringify(keep));
      ok(!pg.errs.length, 'no page error ' + pg.errs.slice(0, 2)); await ctx.close();
    }
  }finally{ await b.close(); }
})().then(()=>{ console.log(fail ? `FAIL ${fail}/${n}` : `PASS ${n}/${n}`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  ✗ ' + e.stack); process.exit(1); });
