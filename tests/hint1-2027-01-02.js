#!/usr/bin/env node
// 2027-01-02 (package HINT1): the cheap card you already own. The rule on three decks, every listed card free; in the page (playwright): only after a second loss in a row on Map 21+ with a deck that costs Lumber,
// once a fight, quiet for a day after "Not now"; "Put 3 in" and Undo give the exact decks; on a phone the card, its buttons, Try again and Back to the map are all in view.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..'), {execFileSync} = require('child_process'), V = require('../docs/design/village2/shoot.js'), B = require('../tools/lib_bramble.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const dry = execFileSync('node', [path.join(ROOT, 'tools/road6/hint.js'), '21:2,31:3,36:8', '--dry', '--out', '/tmp/hint1-dry'], {encoding: 'utf8', timeout: 200000});
const got = dry.split('\n').filter(l=> /^  hint /.test(l)).map(l=> JSON.parse(l.slice(7)));
ok(JSON.stringify(got) === JSON.stringify([{in: 'cave-pseudoscorpion', out: {'cataphract-destrier': 1, 'acacia-giraffe': 1, 'moray-ambusher': 1}}, {in: 'pike-lancer', out: {'roosevelt-elk': 3}}, {in: 'cave-pseudoscorpion', out: {'badger-sapper': 2, 'birdlime-dauber': 1}}]), 'the rule on the three measured decks: ' + JSON.stringify(got));
const list = new Function(B.grab('HINT1_CARDS') + ';return HINT1_CARDS;')();
list.forEach(id=>{ const d = B.CARD_DEFS_BASELINE[id]; ok(d && !(d.cost > 0) && !d.stoneCost, 'listed card exists and costs no Lumber: ' + id); });
const DECK = {'moray-ambusher': 5, 'fishing-cat': 3, 'mangrove-kingfisher': 3, 'mallard-marauder': 2, 'acacia-giraffe': 2, 'cataphract-destrier': 2, 'siege-rhino': 2, 'sandstorm-roc': 1};
const SETUP = `(()=>{ window.showCoachTip=window.maybeShowCoachTip=()=>{}; const deck=${JSON.stringify(DECK)}; Object.entries(deck).forEach(([id,k])=>{ for(let i=0;i<k;i++) unlockCardForPlayer(id,'test'); }); for(let i=0;i<4;i++) unlockCardForPlayer('cave-pseudoscorpion','test');
  window.__set = d=>{ Object.keys(myDeckCounts).forEach(id=> delete myDeckCounts[id]); Object.assign(myDeckCounts, d); saveMyDeck(); }; __set(deck); switchTab('play'); })()`;
const deckNow = pg=> pg.evaluate(()=> JSON.stringify(Object.entries(myDeckCounts).sort()) + JSON.stringify(Object.keys(myDeckCounts).map(id=> deckCopyPicks(id))));
async function lose(pg){ // the map's first fight, started and lost through the game's own end of round
  await pg.evaluate(`(()=>{ if(matchState) endMatch(); const m=mainConquestMaps()[21]; startConquestMatch(m.id, m.nodes[0].key, {skipEnergyCost:true, noOpener:true, noAmbush:true}); })()`);
  await pg.waitForFunction(()=> matchState && !matchState.over && matchState.players[1].hand.length, null, {timeout: 60000}); await pg.waitForTimeout(1200);
  await pg.evaluate(async()=>{ const m = matchState; for(let i=0;i<50&&(m.resolving||m._committing);i++) await new Promise(r=> setTimeout(r, 300)); document.querySelectorAll('#npcPromptOverlay, .vs-overlay').forEach(e=> e.remove()); const q = m.players[1].hq; q.shield = 0; q.hp = 0; m.forcedWinner = 2; m.endReason = null; resolveRound({manual: true, run: ()=> true}); });
  await pg.waitForSelector('.winloss-card', {timeout: 60000}); await pg.waitForTimeout(2500);
  await pg.evaluate(()=>{ document.querySelectorAll('#toastHost').forEach(e=> e.style.display = 'none'); });
}
const seen = pg=> pg.evaluate(()=>{ const c = document.querySelector('.winloss-card'), at = s=>{ const e = c.querySelector(s); if(!e) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.bottom - 4); return r.bottom <= innerHeight && !!t && e.contains(t); };
  return {hint: !!c.querySelector('.hint1'), tips: c.querySelectorAll('.loss-tip').length, put: at('[data-h1="put"]'), again: at('#wlPrimaryBtn'), map: at('#uxgMapBtn'), text: (c.querySelector('.hint1-body') || {}).textContent || '', small: [...c.querySelectorAll('.hint1 button')].filter(e=> e.offsetHeight < 44).length}; });
(async()=>{
  let b; try{ b = await V.pw().chromium.launch({executablePath: V.EXE}); }catch(e){ console.log('  (browser part skipped: ' + String(e).slice(0, 80) + ')'); console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0); }
  try{
    for(const [w, h] of [[360, 740], [390, 664], [1366, 768]]){
      const r = await V.open(b, {map: 21, root: ROOT, dpr: 1}, w, h, w < 700 ? {isMobile: true, hasTouch: true} : {}), pg = r.pg, at = w + ': '; await pg.waitForTimeout(700); await pg.evaluate(SETUP);
      const before = await deckNow(pg);
      await lose(pg); let s = await seen(pg); ok(!s.hint && s.tips === 1, at + 'one loss shows the usual tip');
      await lose(pg); s = await seen(pg); ok(s.hint && s.tips === 1, at + 'the second loss in a row names the card, in the tip\'s place');
      ok(/4×/.test(s.text), at + 'it says how many you own: ' + s.text.slice(0, 120)); ok(s.put && s.again && s.map, at + 'Put 3 in, Try again and Back to the map in view: ' + JSON.stringify(s)); ok(!s.small, at + 'its buttons are 44 px');
      if(w === 390 || w === 1366) await pg.screenshot({path: `${process.env.OUT || '/tmp'}/hint1-${w}.png`});
      ok(await deckNow(pg) === before, at + 'nothing changes before he agrees');
      await pg.click('[data-h1="put"]'); const after = await pg.evaluate(()=> ({n: deckTotal(myDeckCounts), in: myDeckCounts['cave-pseudoscorpion'], saved: localStorage.getItem('bramblewood_arena_deck')}));
      ok(after.n === 20 && after.in === 3 && /cave-pseudoscorpion/.test(after.saved), at + '3 in, 3 out, saved: ' + JSON.stringify(after));
      await pg.click('[data-h1="undo"]'); ok(await deckNow(pg) === before, at + 'Undo gives back the same deck');
      await pg.click('[data-h1="put"]'); await pg.click('#wlPrimaryBtn'); await pg.waitForFunction(()=> matchState && !matchState.over, null, {timeout: 60000});
      ok(await pg.evaluate(()=> myDeckCounts['cave-pseudoscorpion'] === 3), at + 'Try again plays the new deck');
      await pg.evaluate(`__set(${JSON.stringify(DECK)})`); await lose(pg); s = await seen(pg); ok(!s.hint, at + 'once a fight');
      if(w === 390){
        const c = await pg.evaluate(cheap=>{ const deck = Object.assign({}, myDeckCounts), maps = mainConquestMaps(), m = (no, i, win)=> ({mode: 'conquest', winner: win || 2, conquestNode: {mapId: maps[no].id, nodeId: maps[no].nodes[i].key}}), two = (no, i)=>{ hint1Note(m(no, i)); return hint1Note(m(no, i)); };
          const clear = ()=> localStorage.removeItem('bramblewood_hint1_v1'), out = {};
          clear(); hint1Note(m(21, 1)); hint1Note(m(21, 1, 1)); out.won = hint1Note(m(21, 1));
          clear(); out.map20 = two(20, 1);
          clear(); __set(cheap); out.cheap = two(21, 1); __set(deck);
          clear(); out.first = !!two(21, 1);
          const st = JSON.parse(localStorage.getItem('bramblewood_hint1_v1')); st.no = Date.now(); localStorage.setItem('bramblewood_hint1_v1', JSON.stringify(st)); out.quiet = two(21, 2);
          const later = JSON.parse(localStorage.getItem('bramblewood_hint1_v1')); later.no = Date.now() - 25 * 36e5; localStorage.setItem('bramblewood_hint1_v1', JSON.stringify(later)); out.nextDay = !!hint1Note(m(21, 2)); clear(); return out; }, {'cave-pseudoscorpion': 3, 'fishing-cat': 3});
        ok(c.won === null, 'a win in between starts the count again'); ok(c.map20 === null, 'none on Map 20'); ok(c.cheap === null, 'none for a cheap deck'); ok(c.first && c.quiet === null && c.nextDay, 'Not now keeps every hint away for a day: ' + JSON.stringify(c));
        await pg.evaluate(()=> localStorage.removeItem('bramblewood_hint1_v1')); await pg.evaluate(`__set(${JSON.stringify(DECK)})`); await lose(pg); await lose(pg);
        await pg.click('[data-h1="later"]'); ok(await pg.evaluate(()=> !document.querySelector('.hint1') && JSON.parse(localStorage.getItem('bramblewood_hint1_v1')).no > 0 && !!document.getElementById('wlPrimaryBtn')), 'Not now takes the box away');
      }
      ok(!(pg.errs || r.errs || []).length, at + 'no page errors: ' + (pg.errs || r.errs || []).slice(0, 2)); await r.ctx.close();
    }
  }catch(e){ ok(false, 'stopped: ' + String(e && e.stack || e).slice(0, 500)); } finally{ await b.close(); }
  console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0);
})();
