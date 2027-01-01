#!/usr/bin/env node
// 2027-01-01 (package SUBDROP1, owner 12-23 10:52): clan tokens and clan boosters. 1. the data: each clan's own cards (one source, a picture, its budget at the clan's first map, no other way to get them);
// 2. the rules, on the game's own functions: the chances, the first win over an elite, 3 replays a day, no Energy no token, the roll against the odds on the back, never past the deck limit, a full set closes;
// 3. the page at 390 and 1366: a real win drops a token on the results, the Shop shows the clan, 5 tokens open the booster, the cards are kept, French reads French.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), L = require('../tools/modesweep/lib'), SHOTS = process.env.SD1_SHOTS || '';
let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c){ bad++; console.log('  FAIL ' + m); } };
const J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), cards = J('canonical/cards.json'), B = require('../tools/lib_bramble.js'), T = require('../tools/skill_costs.js').make(J('canonical/skill-costs.json'));
const SETS = {gnawed: 5, tidefolk: 6, 'dune-chorus': 5}, FIRST = {gnawed: 7, tidefolk: 13, 'dune-chorus': 19};
Object.keys(SETS).forEach(id=>{ const set = cards.filter(c=> c.source && c.source.kind === 'clan' && c.source.id === id); ok(set.length === SETS[id], `1. ${id}: ${set.length} own cards`);
  set.forEach(c=>{ const d = B.CARD_DEFS_BASELINE[c.id]; ok(c.subfaction === id && !c.unattainable && !c.awaitingSource && c.art && fs.existsSync(path.join(ROOT, c.art)), `1. ${c.id}: in the clan, obtainable, with a picture`);
    ok(B.G.cardObtainableFrom(d) === 'clan' && !B.G.basicPackTierOf(d) && B.G.cardObtainMap(d) === FIRST[id], `1. ${c.id}: from the booster only, Map ${B.G.cardObtainMap(d)}`);
    const b = T.budget(Object.assign({}, c, {obtainMap: FIRST[id]})); ok(b.ok, `1. ${c.id}: inside its budget at Map ${FIRST[id]} (${b.x1} / ${b.N})`); }); });
(async()=>{
  const {chromium} = L.pwLib(), br = await chromium.launch({args: ['--no-sandbox']}), s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`;
  const shot = async (pg, name)=>{ if(SHOTS) await pg.screenshot({path: path.join(SHOTS, name + '.png')}); };
  try{ for(const [w, h] of [[390, 844], [1366, 768]]){
    const pg = await L.open(br, url, w, h, {init: [w < 700 ? '1' : '1']});
    await pg.evaluate(()=>{ window.playerMapReach = ()=> 21; Object.keys(CLAN_TOKENS).forEach(id=> clanCardIds(id).forEach(k=>{ delete myCardCopies[k]; myUnlockedCardIds.delete(k); })); myCurrencies.raidShards = {}; saveCurrencies(); });
    await pg.evaluate(()=> ensureGroup('pack')); if(w < 700){ // 2. the rules
      const r = await pg.evaluate(()=>{ const o = {}, N = (m, kind)=> CONQUEST_MAPS.find(x=> x.id === m).nodes.find(x=> x.kind === kind), sk = N('m8', 'skirmish'), el = N('m8', 'elite'), mb = N('m8', 'miniboss');
        o.ch = [clanTokenChance('m8', sk, true), clanTokenChance('m8', sk, false), clanTokenChance('m8', el, false), clanTokenChance('m8', mb, false), clanTokenChance('m8', el, true), clanTokenChance('m8', mb, true), clanTokenChance('mkf', N('mkf', 'skirmish'), false), clanTokenChance('m1', N('m1', 'skirmish'), true)];
        o.first = rollClanToken('m8', el, true, 0, ()=> .99); o.noEnergy = rollClanToken('m8', el, false, 0, ()=> 0); const day = []; for(let i = 0; i < 5; i++) day.push(!!rollClanToken('m8', el, false, 1, ()=> 0)); o.day = day; o.have = clanTokensOf('gnawed'); o.save = loadConquestProgress().clanDay;
        { const p = loadConquestProgress(); p.clanDay.d--; saveConquestProgress(p); } o.nextDay = !!rollClanToken('m8', el, false, 1, ()=> 0); o.miss = rollClanToken('m8', sk, false, 1, ()=> .2);
        o.odds = {}; Object.keys(CLAN_TOKENS).forEach(id=>{ const by = {}, M = 20000; let t = 0, twice = 0; for(let i = 0; i < M; i++){ const c = clanRoll(id); if(new Set(c).size < 3) twice++; c.forEach(k=>{ const k2 = packRarityClass(getCardDefs()[k].rarity); by[k2] = (by[k2] || 0) + 1; t++; }); } const rows = clanOddsRows(id); o.odds[id] = {off: Math.max(...rows.map(([k, p])=> Math.abs(p - (by[k] || 0) / t))), sum: rows.reduce((a, x)=> a + x[1], 0), twice, rows}; });
        // a card at the deck's limit never comes; the last copies; a full set
        const id = 'gnawed', ids = clanCardIds(id), cap = k=> maxCopiesForRarity(getCardDefs()[k].rarity); ids.forEach(k=>{ myCardCopies[k] = Array.from({length: cap(k)}, ()=> ({})); }); o.fullRoll = clanRoll(id); o.fullChance = clanTokenChance('m8', el, true); myCurrencies.raidShards['clan-gnawed'] = 9; o.fullOpen = clanOpen(id); o.kept = clanTokensOf(id);
        myCardCopies[ids[0]].pop(); o.lastOne = clanRoll(id); o.lastOdds = clanOddsRows(id); o.melt = ids.some(k=> canDisenchantCard(getCardDefs()[k])); ids.forEach(k=> delete myCardCopies[k]); myCurrencies.raidShards = {}; const p = loadConquestProgress(); delete p.clanDay; saveConquestProgress(p); return o; });
      ok(JSON.stringify(r.ch) === JSON.stringify([.15, .15, .3, .5, 1, 1, .2, 0]), '2. the chances: ' + r.ch);
      ok(r.first && r.first.id === 'gnawed' && r.noEnergy === null, '2. an elite\'s first win always pays; a replay without Energy never');
      ok(r.day.filter(Boolean).length === 3 && r.have === 4 && r.save.n === 3 && r.nextDay && !r.miss, '2. three replays a day, again the next day ' + JSON.stringify(r.day));
      Object.entries(r.odds).forEach(([id, x])=> ok(x.off < .012 && Math.abs(x.sum - 1) < 1e-9 && !x.twice, `2. ${id}: the back says what the roll does (${(x.off * 100).toFixed(2)} points off)`));
      ok(!r.fullRoll.length && r.fullChance === 0 && r.fullOpen === null && r.kept === 9, '2. a full set: no token drops, no booster, the tokens stay');
      ok(r.lastOne.length === 1 && r.lastOdds.length === 1 && !r.melt, '2. one copy short: that one card; nothing of a clan melts'); }
    // 3. a real win over an elite of Sable Swampmire
    const key = await pg.evaluate(()=>{ const nd = CONQUEST_MAPS.find(x=> x.id === 'm8').nodes.find(x=> x.kind === 'elite'), p = loadConquestProgress(); p.completed = p.completed.concat(CONQUEST_MAPS.filter(m=> !m.sub && mapNumberOf(m.id) < 7).flatMap(m=> m.nodes.map(x=> m.id + ':' + x.key))); saveConquestProgress(p); saveEnergyState({current: 60, lastRegenAt: Date.now()}); return nd.key; });
    const line = await pg.evaluate(k=>{ const nd = findConquestNode('m8', k).node, t = document.createElement('div'); t.innerHTML = cnpDropsLineHTML('m8', nd, false); const a = t.textContent; t.innerHTML = cnpDropsLineHTML('m8', nd, true); return [a, t.textContent]; }, key);
    ok(/🦷 100%/.test(line[0]) && /🦷 30%/.test(line[1]), `3. ${w}: the fight's drop line names the token ${line}`);
    ok(await pg.evaluate(k=>{ playSubTab = 'conquest'; switchTab('play'); return !!startConquestMatch('m8', k, {noOpener: true}); }, key), `3. ${w}: the fight starts`); await pg.waitForFunction(()=> matchState && document.querySelector('#rowMine'), null, {timeout: 40000});
    for(let i = 0; i < 45; i++){ if(await pg.evaluate("(()=>{ if(!matchState || matchState.winner) return true; try{ if(typeof coachOpen !== 'undefined' && coachOpen) hideCoachTip(); }catch(e){} if(document.querySelector('.vs-screen')) return false; matchState.players[2].hq.shield = 0; matchState.players[2].hq.hp = 0; resolveRound(); return false; })()")) break; await pg.waitForTimeout(700); }
    await pg.waitForSelector('.winloss-overlay .rw-clan', {timeout: 40000}); await pg.waitForTimeout(3500);
    const res = await pg.evaluate(()=>{ const e = document.querySelector('.winloss-overlay .rw-clan'), r = e.getBoundingClientRect(); e.scrollIntoView({block: 'center'}); return {t: e.textContent, have: clanTokensOf('gnawed'), w: r.width, r: r.right, saved: JSON.parse(localStorage.getItem('bramblewood_arena_currencies')).raidShards}; });
    ok(/Tainted Shard/.test(res.t) && /1 \/ 5/.test(res.t) && res.have === 1 && res.saved['clan-gnawed'] === 1 && res.w > 0 && res.r <= w, `3. ${w}: the win shows the token and it is saved ${JSON.stringify(res)}`); await L.sleep(600); await shot(pg, `results-${w}`);
    await pg.evaluate(()=>{ try{ endMatch(); }catch(e){} matchState = null; document.querySelectorAll('.winloss-overlay').forEach(e=> e.remove()); packRevealQueue.length = 0; switchTab('shop'); }); await pg.waitForSelector('#clanShelf .sd1-row'); await L.sleep(1500);
    let st = await pg.evaluate(()=>({rows: [...document.querySelectorAll('.sd1-row')].map(e=> e.dataset.clan), off: document.querySelector('[data-sd1open]').disabled, hid: document.querySelectorAll('.sd1-set .is-mystery').length, t: document.querySelector('#clanShelf').textContent}));
    ok(st.rows.join() === 'gnawed' && st.off && st.hid === 5 && /1 \/ 5/.test(st.t), `3. ${w}: the Shop shows the one clan met, not ready, its cards unknown ${JSON.stringify(st)}`);
    await pg.evaluate(()=>{ Object.assign(myCurrencies.raidShards, {'clan-gnawed': 6, 'clan-tidefolk': 3, 'clan-dune-chorus': 5}); saveCurrencies(); clanCardIds('tidefolk').slice(0, 3).forEach(k=> unlockCardForPlayer(k, 'clanBooster')); renderShop(); document.getElementById('clanShelf').scrollIntoView({block: 'start'}); }); await L.sleep(1500); await shot(pg, `shop-${w}`);
    const box = await pg.evaluate(()=>{ const v = innerWidth; return [...document.querySelectorAll('#clanShelf button, #clanShelf .sd1-card')].map(e=> e.getBoundingClientRect()).filter(r=> r.left < 0 || r.right > v || r.width < 20).length + ':' + document.querySelector('[data-sd1open]').getBoundingClientRect().height; }); ok(/^0:(4[4-9]|[5-9]\d)/.test(box), `3. ${w}: nothing leaves the screen, the button is 44 px (${box})`);
    await pg.click('[data-sd1look="tidefolk"]'); await pg.waitForSelector('.pk-hold .dc'); await L.sleep(700); await pg.click('.pk-hold > .btn'); await L.sleep(900); await shot(pg, `odds-${w}`);
    const back = await pg.evaluate(()=> [...document.querySelectorAll('.pk-odds em')].map(e=> parseFloat(e.textContent)));
    ok(back.length === 4 && Math.abs(back.reduce((a, x)=> a + x, 0) - 100) < 1.6, `3. ${w}: the back says the odds ${back}`); await pg.keyboard.press('Escape'); await L.sleep(400);
    await pg.click('[data-sd1open="gnawed"]'); await pg.waitForSelector('#poStrip', {timeout: 15000}); await L.sleep(1200); await shot(pg, `open-${w}`);
    const got = await pg.evaluate(()=>({left: clanTokensOf('gnawed'), n: clanCardIds('gnawed').reduce((t, k)=> t + copiesOwned(k), 0), saved: JSON.parse(localStorage.getItem('bramblewood_arena_currencies')).raidShards['clan-gnawed']}));
    ok(got.left === 1 && got.n === 3 && got.saved === 1, `3. ${w}: 5 tokens, 3 cards, kept before the wrapper is torn ${JSON.stringify(got)}`);
    await pg.keyboard.press('Escape'); await L.sleep(1200); await shot(pg, `cards-${w}`); for(let i = 0; i < 6 && await pg.evaluate(()=>{ const o = document.getElementById('packOpenOverlay'); return !!o && !o.hidden; }); i++){ await pg.keyboard.press('Escape'); await L.sleep(500); }
    st = await pg.evaluate(()=>({own: document.querySelectorAll('[data-clan="gnawed"] .sd1-card.is-own').length, off: document.querySelector('[data-sd1open="gnawed"]').disabled, where: cardWhereToGetText(getCardDefs()['mire-rat'])}));
    ok(st.own >= 1 && st.off && /Gnawed Booster.*Tainted Shard/.test(st.where), `3. ${w}: the shelf shows the new cards ${JSON.stringify(st)}`);
    if(w < 700){ await pg.evaluate(()=> setGameLanguage('fr')); await L.sleep(2500); await pg.evaluate(()=>{ renderShop(); document.getElementById('clanShelf').scrollIntoView({block: 'start'}); }); await L.sleep(1200); const fr = await pg.evaluate(()=> document.getElementById('clanShelf').innerText); ok(/Éclat souillé/.test(fr) && /Ouvrir le booster/.test(fr) && /Boosters de clan/i.test(fr) && !/Booster\b.*Gnawed|Maps|tokens/.test(fr), '3. French: ' + fr.replace(/\n/g, ' / ')); await shot(pg, 'shop-fr'); }
    ok(!pg.errs.length, `3. ${w}: no page error ${pg.errs.slice(0, 3)}`); await pg.ctx.close(); } }
  catch(e){ bad++; console.log('  FAIL stopped: ' + String(e).slice(0, 400)); }
  await br.close(); s.close(); console.log(`subdrop1: ${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
})();
