#!/usr/bin/env node
// OPT14 (2026-12-31): the card table is built once and stays until something in it changes; a fight's own cards never cost a new one.
// In the built page: walking the tabs and opening a fight builds nothing; a level, a gem, an edit of a card and the hero each show at once.
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..'), L = require('../tools/audit/lib.js');
let bad = 0; const ok = (c, m)=>{ console.log((c ? '  ok ' : '  x ') + m); if(!c) bad++; };
const src = fs.readFileSync(path.join(ROOT, 'tests/perf2-2026-11-11.js'), 'utf8'), lit = n=>{ const j = src.indexOf('const ' + n + ' = ') + n.length + 9, q = src[j]; let k = j + 1; while(src[k] !== q || src[k - 1] === '\\') k++; return eval(src.slice(j, k + 1)); };
(async()=>{
  const S = await L.serve(), b = await L.launch(), pg = await (await b.newContext({viewport: {width: 390, height: 844}})).newPage(), errs = [];
  try{
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 200))); await pg.addInitScript(lit('SKIP')); await pg.goto('http://127.0.0.1:' + S.port + '/index.html');
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && !document.getElementById('bwLoader') && (!window.bwLateIn || bwLateIn()), null, {timeout: 120000}); await pg.waitForTimeout(1500); await pg.evaluate(lit('OWN'));
    const r = await pg.evaluate(async ()=>{
      const W = ms=> new Promise(r=> setTimeout(r, ms)), b0 = buildCardDefs; let n = 0; buildCardDefs = function(){ n++; return b0(); }; const o = {};
      getCardDefs(); await W(1200); getCardDefs(); await W(1200); n = 0; getCardDefs(); o.idle = n;
      const id = Object.keys(myCardLevels).find(k=> getCardDefs()[k] && getCardDefs()[k].levelBonus) || 'otter-spearman', was = getCardDefs()[id], lv = myCardLevels[id]; // a level
      myCardLevels[id] = Math.min(10, (lv || 0) + 5); saveCardLevels(true); o.level = [was.level, getCardDefs()[id].level, was.attack + was.health, getCardDefs()[id].attack + getCardDefs()[id].health];
      const row = Object.assign({}, CARD_DEFS_BASELINE[id], {name: 'Edited Name'}); liveCards[id] = row; const a = getCardDefs()[id].name; liveCards[id] = Object.assign({}, row, {name: 'Edited Again'}); const c = getCardDefs()[id].name; delete liveCards[id]; o.edit = [a, c, getCardDefs()[id].name === CARD_DEFS_BASELINE[id].name]; // an edit from the cloud: a new object under the same id
      myHero = {people: Object.keys(HERO_PEOPLES)[0], name: 'Aaa', xp: 0, xpv: 2, lvBase: 1, xpB: 0, xpM: 0, alloc: {atk: 0, hp: 0, speed: 0}, picks: {}, battles: 0, wins: 0}; const h1 = getCardDefs()[HERO_ID]; myHero.alloc.atk = 1; const h2 = getCardDefs()[HERO_ID]; myHero = null; o.hero = [h1.attack, h2.attack, !!getCardDefs()[HERO_ID]];
      copyModelSyncAll(); getCardDefs(); // the seeded copies' levels, put right as the game does at load
      n = 0; const m = CONQUEST_MAPS.find(m=> mapNumberOf(m.id) === 8 && !m.sub); startConquestMatch(m.id, nthFightKey(m.id, 3), {skipEnergyCost: true, noOpener: true, noAmbush: true}); await W(1500);
      o.fight = n; const own = Object.keys(matchDefsOverlay); o.own = [own.length, own.every(k=> getCardDefs()[k] === matchDefsOverlay[k])]; endMatch(); await W(600);
      n = 0; for(const t of ['forge', 'codex', 'shop', 'play', 'forge']){ switchTab(t); await W(1300); } o.tabs = n;
      matchDefsOverlay = {}; invalidateCardDefs(true); o.left = own.filter(k=> /[~@]/.test(k) && getCardDefs()[k]).length; return o; });
    ok(r.idle === 0, 'two seconds later the table is still there (' + r.idle + ' builds)');
    ok(r.level[1] > r.level[0] && r.level[3] >= r.level[2], 'a new level shows at once ' + JSON.stringify(r.level));
    ok(r.edit[0] === 'Edited Name' && r.edit[1] === 'Edited Again' && r.edit[2], 'an edited card shows at once, and its end too ' + JSON.stringify(r.edit));
    ok(r.hero[1] === r.hero[0] + 1 && !r.hero[2], 'a hero with one point more shows at once ' + JSON.stringify(r.hero));
    ok(r.fight === 0, 'opening a fight builds no new table (' + r.fight + ')'); ok(r.own[1], 'its own cards are there (' + r.own[0] + ')'); ok(r.left === 0, 'and gone after it');
    ok(r.tabs === 0, 'five tabs build none (' + r.tabs + ')'); ok(!errs.length, 'no page error ' + errs.join(' | '));
  } finally { await b.close(); S.srv.close(); }
  console.log(bad ? 'opt14: ' + bad + ' failed' : 'opt14: all ok'); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error('opt14:', e); process.exit(1); });
