// EXLOOP1 review (2026-12-25): every number the loop's screens show is the model's (bramblewood-rogue.js), so a retune cannot leave a screen behind;
// plus the review's behaviours: an unpayable Health option is closed, the boss Shop draws every way out, the splash enters, hearts are said only when true.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '..');
const R = require('../bramblewood-rogue.js');
let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c){ bad++; console.log('  x ' + m); } };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
(async()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
    fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); return s.end(); } s.writeHead(200, {'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const br = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'}), pg = await br.newPage({viewport: {width: 390, height: 844}, reducedMotion: 'reduce'}), errs = []; pg.on('pageerror', e=> errs.push(String(e)));
  await pg.addInitScript(()=>{ localStorage.setItem('bramblewood_ex_tut_v1', '{"seen":{},"off":1}'); sessionStorage.setItem('bramblewood_seen_splash', '1'); localStorage.setItem('bramblewood_arena_tutorial_done', '1'); });
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/'); await pg.waitForTimeout(1500);
  await pg.evaluate(()=>{ expView = 'front'; homeGo('play', 'expedition'); }); await pg.waitForTimeout(1500);
  await pg.locator('#playSubBody [data-ex="new"]').click(); await pg.waitForTimeout(500);
  await pg.evaluate(()=>{ expeditionUpdate(s=>{ const M = BramblewoodRogue, c = expeditionCtx(), r = s.run; while(r.pending.k !== 'fight') M.botAnswer(c, r); M.fightDone(c, r, true, 0, Date.now(), M.botFacts(r, true)); M.choose(c, r, {skip: true}, Date.now()); while(r.pending.k !== 'shop') M.botAnswer(c, r); return true; }); // EXLOOK2: the map's choice, the power before the Shop
    window.__base = JSON.stringify(expeditionLoad().run);
    window.__set = (js, args)=>{ expSelect = null; expSwap = null; expView = 'play'; expeditionUpdate(s=>{ s.run = JSON.parse(window.__base); new Function('r', 'M', 'c', js)(s.run, BramblewoodRogue, expeditionCtx()); return true; }); renderExpeditionSubTab(document.getElementById('playSubBody')); };
  });
  const set = js=> pg.evaluate(j=> window.__set(j), js), text = sel=> pg.evaluate(s=> [...document.querySelectorAll('#playSubBody ' + s)].map(e=> e.textContent.replace(/\s+/g, ' ').trim()), sel);
  // the Shop: prices, reroll, Trim
  await set('r.shells = 30');
  const view = await pg.evaluate(()=> BramblewoodRogue.shopView(expeditionCtx(), expeditionLoad().run));
  const prices = await text('.ex7-good .ex-price');
  view.items.filter(x=> x.t !== 'trim').forEach((it, i)=> ok(parseInt(prices[i].replace(/^\D+/, ''), 10) === it.price, 'shop price ' + i + ': ' + prices[i] + ' vs ' + it.price));
  ok((await text('[data-ex="reroll"]'))[0].endsWith(' ' + view.reroll.price), 'reroll price');
  ok((await text('[data-ex="trim"]'))[0].endsWith(' ' + view.items.find(x=> x.t === 'trim').price), 'trim price');
  ok((await text('.ex-bramble'))[0] .endsWith(String(await pg.evaluate(()=> expBramble(expeditionLoad().run)))), 'bramble chip');
  // missions: the model's n and pay
  for(const id of Object.keys(R.MISSIONS)){
    await set(`r.missions = [{id: '${id}', got: 0}]; r.pending.k = 'shop'`); await pg.evaluate(()=>{ expArmyOpen = true; renderExpeditionSubTab(document.getElementById('playSubBody')); });
    const m = await pg.evaluate(i=>{ const M = BramblewoodRogue, r = expeditionLoad().run, x = M.missionOf(r, i); return {p: x.p, n: expMissionN(x), sum: x.sum, state: x.state, pay: M.EX.L5.MISSION}; }, id), t = (await text('.ex4-ms'))[0] || '';
    ok(m.p || t.endsWith(String(m.pay)), id + ' pays ' + m.pay + ': ' + t);
    ok(!(m.sum || m.state) || t.includes('/' + m.n), id + ' needs ' + m.n + ': ' + t);
    await pg.evaluate(()=>{ expArmyOpen = false; });
  }
  // activity options: the model's amounts, and a Health price shows what the match really gets
  for(const [kind, id] of [['camp', 'cook'], ['camp', 'drill'], ['lab', 'distil'], ['forge', 'strip'], ['altar', 'drain'], ['lab', 'reagent']]){
    await set(`r.hp = 60; r.maxHp = 60; r.pending = {k: '${kind === 'camp' ? 'camp' : 'act'}', a: '${kind}', o: [{id: '${id}', art: 'purse'}], next: r.pending}`);
    const amt = await pg.evaluate(i=> BramblewoodRogue.actNum(expeditionLoad().run, i), id), t = await pg.evaluate(id=>{ const o = document.querySelector('.ex8-power [data-ex="mark"]:not([data-v="rest"])'); o.click(); const b = document.querySelector('[data-ex="markcard"]'); if(b) b.click(); return [...document.querySelectorAll('.ex8-power [data-ex="mark"]:not([data-v="rest"]), .ex8-say')].map(e=> e.innerText).join(' ').replace(/\s+/g, ' '); }); // EXLOOK2: the marked option and its effect below
    ok(t.includes(String(amt)), id + ' shows ' + amt + ': ' + t);
    if(['cook', 'drain', 'reagent'].includes(id)){
      const want = await pg.evaluate(i=>{ const M = BramblewoodRogue, c = expeditionCtx(), r = JSON.parse(JSON.stringify(expeditionLoad().run)), o = r.pending.o[0], a = expBramble(r);
        M.choose(c, r, M.OPT[i].need ? {pick: r.pending.k === 'camp' ? i : 0, card: M.optTargets(c, r, o, 0)[0]} : {pick: r.pending.k === 'camp' ? i : 0}, Date.now()); return a + ' → ' + expBramble(r); }, id);
      ok(t.includes(want), id + ' preview ' + want + ': ' + t);
    }
  }
  await set(`r.pending = {k: 'camp', o: [], next: r.pending}`);
  const rest = await pg.evaluate(()=>{ const c = JSON.parse(JSON.stringify(expeditionLoad().run)), a = expBramble(c); BramblewoodRogue.choose(expeditionCtx(), c, {pick: 'rest'}, Date.now()); return a + ' → ' + expBramble(c); });
  ok((await text('.ex8-hp'))[0].includes(rest), 'Rest preview ' + rest);
  // a price the floor would swallow is closed, in the model too
  await set(`r.hp = 1; r.maxHp = 60; r.pending = {k: 'act', a: 'altar', o: [{id: 'drain'}], next: r.pending}`);
  ok(await pg.locator('#playSubBody .ex-line[data-ex="mark"]:disabled').count() === 1, 'Drain closed at the floor');
  ok(await pg.evaluate(()=> !BramblewoodRogue.optOk(expeditionCtx(), expeditionLoad().run, {id: 'drain'})), 'the model refuses it (bots too)');
  // cash-out, hearts, the boss Shop, the splash
  await set(`r.pending = {k: 'steps', steps: [{t: 'card', o: Object.keys(r.army).slice(0, 3)}], next: {k: 'open', a: 'shop'}}; r.healed = 0; r.wins = M.EX.HEAL_AT`);
  ok((await text('.ex7-cash'))[0].startsWith('+' + await pg.evaluate(()=> BramblewoodRogue.cashOut(expeditionLoad().run))), 'cash-out');
  ok(!(await text('.ex4-last span')).length, 'no heart line without a heart back');
  await set(`r.wins = M.EX.HEAL_AT - 1; r.hearts = M.EX.HEARTS - 1`);
  await set(`r.round = M.EX.BOSS.AFTER; r.boss = null; r.pending = {k: 'act', a: 'lab', o: [], next: {k: 'open', a: 'shop'}}; M.choose(c, r, {leave: true}, Date.now()); while(r.pending.k !== 'shop') M.botAnswer(c, r)`);
  const boss = await pg.evaluate(()=> ({ways: BramblewoodRogue.shopView(expeditionCtx(), expeditionLoad().run), b: expBramble(expeditionLoad().run), r: expeditionLoad().run.pending.next.r, hp: expeditionLoad().run.pending.next.hp}));
  await pg.evaluate(()=> document.querySelector('[data-ex="tomap"]').click()); const ways = await text('.ex8-n.go > b');
  ok(boss.ways.boss && ways.length === boss.ways.path.length && await pg.locator('.ex8-n.boss').count() === 1, 'before the boss: every way behind it, the boss on the map: ' + ways.join(' | '));
  ok(await pg.evaluate(()=> BramblewoodRogue.fightRound(expeditionLoad().run) === expeditionLoad().run.pending.next.r), 'the boss Shop counts the boss\'s round');
  await set('');
  await pg.evaluate(()=>{ expeditionUpdate(s=>{ s.run.pending.used = false; return true; }); expMapOpen = false; renderExpeditionSubTab(document.getElementById('playSubBody')); document.querySelector('[data-ex="entersys"]').click(); }); await pg.waitForTimeout(300);
  ok(await pg.evaluate(()=> expeditionLoad().run.pending.k !== 'shop'), 'a Shop saved before the map still opens its system');
  // a run saved under the old rules (v 4, no loop) still draws at every stop and finishes
  const old = await pg.evaluate(()=>{ const M = BramblewoodRogue, c = expeditionCtx(), seen = new Set(); let r = M.newRun('oldrun1', null, Date.now(), M.ROUND_V, dungeonDayIndex(), {unlocked: expUnlocked(expeditionLoad().meta), ranked: false});
    for(let i = 0; i < 400 && !r.over; i++){ expeditionUpdate(s=>{ s.run = r; return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); seen.add(r.pending.k);
      if(r.pending.k === 'fight'){ if(r.pending.kind === 'fight' && !r.pending.foe) M.setFoe(r, M.pickFoe(r, M.poolFor(c, r, [], 'me'))); M.fightDone(c, r, i % 3 !== 0, 0, Date.now()); } else if(!M.botAnswer(c, r)) return {stuck: r.pending.k, seen: [...seen]}; }
    return {loop: M.isLoop(r), over: r.over, seen: [...seen]}; });
  ok(!old.loop && !!old.over && old.seen.includes('fight') && old.seen.includes('steps'), 'an old v 4 run draws and finishes: ' + JSON.stringify(old));
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 2).join(' | '));
  await br.close(); srv.close();
  console.log(`exnumbers: ${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.log(e); process.exit(1); });
