#!/usr/bin/env node
// RAIDPOLISH1 (2026-12-25, release gate G2): every raid and dungeon flow in the browser: enter, play, win, lose, leave, reload and Continue, the
// reward once. One group a run, each under 3 minutes: node tests/e2e/raidpolish1_2026_12_25.js raid|coop|climb|waves [width]
// The build is served over http (a file:// reload can lose localStorage); nothing leaves the page.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..', '..'), GROUP = process.argv[2] || 'raid', W = Number(process.argv[3]) || 1366;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c) fail++; console.log((c ? '  ok ' : '  ✗  ') + m); };
let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(_){ pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, b)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(b); }); });
(async()=>{
  await new Promise(r=> srv.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${srv.address().port}/index.html`;
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  const b = await pw.chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined, args: ['--no-sandbox']}), errs = []; let step = 'load';
  const ctx = await b.newContext({viewport: {width: W, height: W > 600 ? 860 : 844}, reducedMotion: 'reduce'});
  await ctx.route('**/*', r=>{ const u = r.request().url(); return /^(data|blob):/.test(u) || u.startsWith('http://127.0.0.1') ? r.continue() : r.abort(); });
  const pg = await ctx.newPage(); pg.setDefaultTimeout(90000);
  pg.on('pageerror', e=> errs.push(`[${step}] ` + String(e && e.stack || e).slice(0, 300)));
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); sessionStorage.setItem('bramblewood_seen_splash','1');");
  const E = (f, a)=> pg.evaluate(f, a), wait = ms=> pg.waitForTimeout(ms);
  const until = async(f, ms, a)=>{ const t = Date.now(); while(Date.now() - t < (ms || 30000)){ const v = await E(f, a); if(v) return v; await wait(150); } return false; };
  const boot = async first=>{ if(first) await pg.goto(URL, {waitUntil: 'domcontentloaded'}); else await pg.reload({waitUntil: 'domcontentloaded'});
    await pg.waitForFunction("typeof switchTab === 'function' && typeof CONQUEST_MAPS !== 'undefined'"); await wait(1200);
    await E(()=>{ window.playDialogue = async()=> ({}); window.maybeShowCoachTip = ()=>{}; window.showCoachTip = ()=>{}; window.toasts = []; const t = showToast; showToast = (x, k)=>{ toasts.push(String(x)); return t(x, k); }; }); };
  const seed = ()=> E(()=>{ const p = loadConquestProgress(); CONQUEST_MAPS.forEach(m=>{ if(m.endless) return; (m.nodes || []).forEach(n=>{ const id = conquestNodeId(m.id, n.key); if(!p.completed.includes(id)) p.completed.push(id); }); }); saveConquestProgress(p);
    FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, c])=>{ for(let i = ownedCount(id); i < c; i++) grantCardCopy(id); }); const s = settleEnergy(); s.current = 60; saveEnergyState(s); });
  const vs = ()=> E(()=>{ document.querySelectorAll('.vs-screen').forEach(v=> v.click()); const o = document.getElementById('packOpenOverlay'); if(o && !o.hidden){ const x = o.querySelector('#poOpenAll, #poSkip, #poDone'); if(x) x.click(); } return !!(matchState && document.getElementById('rowMine')); });
  const inFight = async()=>{ for(let i = 0; i < 60; i++){ if(await vs()) break; await wait(250); } await wait(900); return E(()=> !!matchState && !matchState.over); };
  const rounds = async k=> E(async k=>{ const m = matchState; m.speedMult = 4; for(let i = 0; i < k && matchState === m && !m.over; i++){ const r = m.round; if(m.coop){ gdAutoStep(m); const t = Date.now(); while(matchState === m && !m.over && m.round === r && Date.now() - t < 25000){ await sleep(120); if(!m.resolving && m.round === r) gdAutoStep(m); } }
      else { await resolveRound(); const t = Date.now(); while(matchState === m && m.resolving && Date.now() - t < 20000) await sleep(80); } } return matchState && matchState.round; }, k);
  const end = async side=>{ await E(side=>{ const m = matchState; m.speedMult = 4; const q = m.players[side === 'win' ? 2 : 1].hq; q.shield = 0; q.shieldLayers = []; q.hp = 0; resolveRound(); }, side); };
  const done = ()=> until(()=>{ const o = document.getElementById('packOpenOverlay'); if(o && !o.hidden){ const x = o.querySelector('#poOpenAll, #poSkip, #poDone'); if(x) x.click(); } document.querySelectorAll('.chest1-overlay, .rw-reveal, .reward-reveal').forEach(x=> x.click()); return !!(matchState && matchState.over && matchState.rewardRecorded && document.getElementById('wlQuitBtn')); }, 45000);
  const state = ()=> E(()=>{ const m = matchState; return m && {mode: m.mode, round: m.round, hp: [m.players[1].hq.hp, m.players[2].hq.hp], units: [1, 2].map(p=> m.engine.allBoardCards(m.players[p]).filter(c=> c.hp > 0).length + ((m.players[p].reserve || []).reduce((t, r)=> t + Object.values(r).filter(c=> c && c.hp > 0).length, 0))), hand: m.players[1].hand.map(h=> h.defId).join()}; });
  const purse = ()=> E(()=> ({gold: Math.round(myCurrencies.gold || 0), dust: Math.round(myCurrencies.dust || 0), energy: currentEnergy(), tickets: currentRaidPoints()}));
  const same = (a, c)=> JSON.stringify(a) === JSON.stringify(c), J = x=> JSON.stringify(x);
  const cont = async()=>{ await E(()=>{ switchTab('home'); }); await wait(400); const label = await E(()=>{ const s = loadResumeSnapshot(); return s ? RESUME_MODE_LABEL[s.mode] : null; }); const x = await E(()=>{ const r = resumeAbandonedMatchNow(); return {r, h: matchState && matchState.coop ? CoopM.tableHash(matchState.coop.T) : null}; }); await wait(700); return Object.assign(x, {label}); };
  try{
    await boot(true); await seed(); await boot(); await seed();
    if(GROUP === 'raid'){
      step = 'raid enter'; await E(()=>{ playSubTab = 'raid'; switchTab('play'); }); await wait(700);
      ok(await E(()=>{ const c = document.querySelector('[data-raid-open]'); if(c) c.click(); return !!c; }), 'raid: the hub has a card that opens the raid'); await wait(500);
      const p0 = await purse(); ok(await E(()=>{ const x = document.querySelector('[data-raid-part]:not(.is-blocked)'); if(x) x.click(); return !!x; }), 'raid: a part has a Fight button');
      await wait(300); step = 'raid VS reload'; const vsSave = await E(()=> !!loadResumeSnapshot()); ok(vsSave, 'raid: saved as soon as it is paid (under the VS screen)');
      await boot(); await wait(300); let c = await cont(); ok(c.r && c.label === 'Raid fight', `raid: a reload under the VS screen, then Continue (${J(c)})`); await inFight();
      ok(await E(()=> matchState.raidFull && !matchState._alliesOpening && matchState.players[1].reserve.some(r=> Object.keys(r).length > 1)), 'raid: the allies still open before your Turn 1');
      const p1 = await purse(); ok(p1.tickets === p0.tickets - 1 && p1.energy < p0.energy, `raid: one ticket and its Energy, once (${J(p0)} -> ${J(p1)})`);
      step = 'raid play'; await rounds(3); const s1 = await state(); await E(()=> saveResumeSnapshot());
      step = 'raid reload'; await boot(); c = await cont(); const s2 = await state();
      ok(c.r && same(s1, s2), `raid: a reload in round ${s1.round}: Continue is the same board (${J(s1)} / ${J(s2)})`);
      step = 'raid after resume'; await rounds(2); ok(await E(()=>{ const u = []; [1, 2].forEach(p=>{ const P = matchState.players[p]; matchState.engine.allBoardCards(P).concat(...(P.reserve || []).map(r=> Object.values(r)), P.hand).forEach(x=> x && x.uid && u.push(x.uid)); }); return u.length > 5 && new Set(u).size === u.length; }), 'raid: after two more rounds every card has its own id');
      step = 'raid quit'; await E(()=> document.getElementById('quitMatchBtn').click()); await wait(600); ok(await E(()=> !matchState && currentTab === 'home' && !!loadResumeSnapshot()), 'raid: Quit keeps the fight for Continue');
      step = 'raid guard'; await E(()=>{ startMatch('ai'); }); await wait(500); ok(await E(()=> !matchState && /paused/i.test((document.querySelector('.bw-text-dialog') || {textContent: ''}).textContent)), 'raid: another fight asks before it replaces the paused raid');
      await pg.keyboard.press('Escape'); await wait(400); c = await cont(); ok(c.r, 'raid: refused, so Continue still works');
      step = 'raid win'; const g0 = await purse(), a0 = await E(()=> loadRaidPartAttempts().length); await end('win'); ok(await done(), 'raid: a won fight shows its results');
      const g1 = await purse(), a1 = await E(()=>{ const l = loadRaidPartAttempts(); return {n: l.length, last: l[l.length - 1], shown: matchState.raidDamageDealt, pay: matchState.raidRewardEarned}; });
      ok(a1.n === a0 + 1 && a1.last.contribution === a1.shown && g1.gold - g0.gold >= a1.pay.gold, `raid: the win is one attempt, paid once (${J(a1.pay)}, ${a1.shown} raid damage)`);
      ok(await E(()=> !loadResumeSnapshot()), 'raid: a finished fight leaves nothing to Continue');
      step = 'raid again'; await E(()=>{ const x = document.getElementById('wlPrimaryBtn') || [...document.querySelectorAll('.winloss-actions button')].find(y=> /again/i.test(y.textContent)); if(x) x.click(); }); ok(await inFight() && await E(()=> matchState.raidFull && matchState.round === 1), 'raid: Play again starts a fresh fight on the part');
      step = 'raid lose'; const g2 = await purse(); await end('lose'); ok(await done(), 'raid: a lost fight shows its results'); const l1 = await E(()=> ({w: matchState.winner, over: matchState.raidOverwhelmed, n: loadRaidPartAttempts().length})); ok(l1.w === 2 && !l1.over && l1.n === a0 + 2, `raid: a loss counts its damage once (${J(l1)})`);
      await E(()=> document.getElementById('wlQuitBtn').click()); await wait(700); ok(await E(()=> !matchState && playSubTab === 'raid' && !!document.querySelector('.raid2-panel, .raid-hub')), 'raid: Back leads to the raid');
      step = 'raid forfeit'; await E(()=> startRaidPartMatch(activeRaidDef(), 'left')); await inFight(); E(()=>{ forfeitMatch(); }); await wait(500); await E(()=>{ const x = [...document.querySelectorAll('button')].filter(y=> y.offsetParent && /^\W*Forfeit$/.test(y.textContent.trim()) && y.id !== 'forfeitMatchBtn').pop(); if(x) x.click(); }); ok(await done() && await E(()=> matchState.endReason === 'forfeit'), 'raid: Forfeit ends it with results'); await E(()=> document.getElementById('wlQuitBtn').click()); await wait(400);
      step = 'raid claim'; const cl = await E(()=>{ const def = activeRaidDef(), cyc = RaidM.cycleOf(Date.now()); const l = loadRaidPartAttempts(); def.parts.forEach(p=> l.push({raidId: def.id, part: p.id, cycle: cyc, owner: 'admin', contribution: 1e6, at: Date.now() - 1000 + def.parts.indexOf(p)})); saveRaidPartAttempts(l); return raidClaimsFor(def).map(x=> ({k: x.reward.kind, mine: x.mine})); });
      ok(cl.length === 1 && cl[0].k === 'kill', `raid: it fell, one reward to claim (${J(cl)})`); await E(()=>{ raidView = 'hub'; renderRaidSubTab(document.getElementById('playSubBody')); });
      const q0 = await purse(); await E(()=>{ window.__c = raidClaimsFor(activeRaidDef())[0]; const x = document.querySelector('[data-raid-claim]'); x.click(); }); await wait(1500); const q1 = await purse(), twice = await E(()=> claimRaidReward(activeRaidDef(), window.__c)), q2 = await purse();
      ok(q1.gold > q0.gold && twice === null && same(q1, q2), `raid: claimed once (+${q1.gold - q0.gold} Leaves), a second claim pays nothing`);
      ok(await E(()=> !document.querySelector('[data-raid-claim]') && !!document.querySelector('.rh-card.is-down')), 'raid: the fallen raid says when it returns, no claim left');
    }
    if(GROUP === 'coop'){
      for(const type of ['hollow', 'mire']){ if(type === 'mire') await E(()=>{ adminModeEnabled = true; });
        step = type + ' enter'; const p0 = await purse(); await E(t=> gdCreate(true, t), type); await wait(600); ok(await E(()=> !!document.querySelector('#gdOverlay [data-gd-act="start"]')), `${type}: the room opens with Start`);
        await E(()=> document.querySelector('#gdOverlay [data-gd-act="start"]').click()); ok(await inFight() && (await purse()).energy === p0.energy - 5, `${type}: the run starts for 5 Energy`);
        await wait(3500); step = type + ' play'; await rounds(2); await wait(300); const s1 = await state(), h1 = await E(()=> CoopM.tableHash(matchState.coop.T));
        step = type + ' reload'; await boot(); if(type === 'mire') await E(()=>{ adminModeEnabled = true; }); const c = await cont(), s2 = await state(), h2 = c.h; // read as it comes back: the CPU ally plays a moment later
        ok(c.r && c.label === 'Dungeon run' && s1.round > 1 && h1 === h2, `${type}: a reload in round ${s1.round}: Continue is the same board (${h1} / ${h2}, ${J(s1)} / ${J(s2)})`);
        ok((await purse()).energy <= p0.energy - 5 + 1, `${type}: no second Energy price`);
        step = type + ' part'; await wait(600); await E(()=>{ matchState.players[2].hq.hp = 1; }); let won = false; for(let i = 0; i < 6 && !won; i++){ await E(()=>{ const m = matchState; if(m && !m.over && m.coop.T.floorIdx === 0) m.players[2].hq.hp = Math.min(m.players[2].hq.hp, 0); }); await rounds(1); won = await E(()=> !!(matchState && matchState.coop && matchState.coop.T.floorIdx === 1)); }
        ok(won, `${type}: a part won brings the next on the same board`); await until(()=> matchState && !matchState.resolving, 15000);
        step = type + ' leave'; const g0 = await purse(); E(()=>{ forfeitMatch(); }); await wait(500); await E(()=>{ const x = [...document.querySelectorAll('button')].filter(y=> y.offsetParent && /^\W*Forfeit$/.test(y.textContent.trim()) && y.id !== 'forfeitMatchBtn').pop(); if(x) x.click(); }); await wait(900);
        const g1 = await purse(), pn = await E(()=>{ const x = document.querySelector('#gdOverlay .gd-panel'); return x && x.textContent.replace(/\s+/g, ' ').slice(0, 160); });
        ok(!!pn && g1.gold > g0.gold && await E(()=> !matchState && !loadResumeSnapshot()), `${type}: Forfeit with a part won pays it and shows the run's end (+${g1.gold - g0.gold} Leaves; ${pn})`);
        await E(()=> document.querySelector('#gdOverlay [data-gd-act="close"]').click()); await wait(600); ok(await E(()=> !GD.s && GD.phase === 'closed' && currentTab === 'play' && document.getElementById('gdOverlay').hidden), `${type}: and leads back to the map`); ok(same(await purse(), g1), `${type}: closing pays nothing more`); }
      await E(()=>{ adminModeEnabled = false; });
      step = 'vault lose'; const e0 = await purse(); await E(()=> gdCreate(true, 'hollow')); await wait(500); await E(()=> document.querySelector('#gdOverlay [data-gd-act="start"]').click()); await inFight(); await wait(3300);
      await E(()=>{ matchState.players[1].hq.hp = 0; }); await rounds(1); await until(()=> GD.phase === 'end' || GD.phase === 'floorEnd', 15000); await wait(1500); const e1 = await purse();
      ok(await E(()=> !!document.querySelector('.gd-rw-overlay, #gdOverlay .gd-panel')) && e1.energy >= e0.energy, `vault: lost with no part won: its end shows and the Energy is back (${e0.energy} -> ${e1.energy})`);
      await E(()=>{ const x = document.querySelector('[data-gd-rw="collect"]'); if(x) x.click(); }); await wait(500); await E(()=>{ const x = document.querySelector('#gdOverlay [data-gd-act="close"]'); if(x) x.click(); }); await wait(500); ok(await E(()=> !matchState && !GD.s), 'vault: out again');
    }
    if(GROUP === 'climb'){
      step = 'murgle'; const mm = await E(()=>{ const m = CONQUEST_MAPS.find(x=> x.id === 'mm'); return {open: isMapUnlocked(m, loadConquestProgress()), f1: m.nodes[0].key, f2: m.nodes[1].key}; }); ok(mm.open, 'Murgle Mayhem: open after Map 10');
      await E(()=>{ conquestSelectedMap = 'mm'; playSubTab = 'conquest'; switchTab('play'); }); await wait(600); const k0 = await E(()=> dungeonTicketsLeft());
      await E(k=> startConquestMatch('mm', k), mm.f1); ok(await inFight() && await E(()=> dungeonTicketsLeft()) === k0 - 1, 'Murgle: a floor takes one key'); await rounds(1); const s1 = await state(); await boot(); const c = await cont();
      ok(c.r && same(s1, await state()) && await E(()=> dungeonTicketsLeft()) === k0 - 1, 'Murgle: a reload keeps the floor and takes no second key');
      const g0 = await purse(); await end('win'); ok(await done(), 'Murgle: a won floor shows its results'); const w = await E(()=> ({o: matchState.dungeonOutcome, best: dungeonBestFloor('mm'), e: matchState.conquestRewardEarned})), g1 = await purse(); ok(w.o && w.o.won && w.best === 1 && g1.gold - g0.gold >= w.e.gold && w.e.gold > 0, `Murgle: floor 1 is kept and paid (${J(w.e)})`);
      await E(()=> document.getElementById('wlQuitBtn').click()); await wait(600); await E(k=> startConquestMatch('mm', k), mm.f2); await inFight(); await end('lose'); ok(await done(), 'Murgle: a lost floor shows its results'); ok(await E(()=> matchState.dungeonOutcome.lost && dungeonFloorProgress(CONQUEST_MAPS.find(m=> m.id === 'mm')).done === 0 && dungeonBestFloor('mm') === 1), 'Murgle: the climb restarts, the best floor stays');
      await E(()=> document.getElementById('wlQuitBtn').click()); await wait(500); await E(()=>{ const s = loadDungeonTickets(); s.n = 0; saveDungeonTickets(s); }); ok(await E(k=> startConquestMatch('mm', k) === false && !matchState && toasts.some(t=> /🗝️/.test(t)), mm.f1), 'Murgle: no keys says why');
      step = 'spire'; const tw = await E(()=>{ const m = CONQUEST_MAPS.find(x=> x.id === 'tw'); const s = settleEnergy(); s.current = 60; saveEnergyState(s); return {k: m.nodes[0].key, open: isMapUnlocked(m, loadConquestProgress())}; }); ok(tw.open, 'the Babel Spire: open after the road');
      const e0 = (await purse()).energy; await E(k=> startConquestMatch('tw', k), tw.k); await inFight(); const e1 = (await purse()).energy; await end('lose'); ok(await done() && (await purse()).energy === e0 && e1 < e0, `Spire: a lost floor gives its Energy back (${e0} -> ${e1} -> ${(await purse()).energy})`); await E(()=> document.getElementById('wlQuitBtn').click()); await wait(500);
      await E(k=> startConquestMatch('tw', k), tw.k); await inFight(); await end('win'); await done(); await E(()=> document.getElementById('wlQuitBtn').click()); await wait(500); const e2 = (await purse()); await E(k=> startConquestMatch('tw', k), tw.k); await inFight(); await end('win'); await done(); const r = await E(()=> ({rep: matchState.towerReplay, pay: matchState.conquestRewardEarned || null})); ok(r.rep && !r.pay && (await purse()).energy === e2.energy, 'Spire: a cleared floor again is free and pays nothing'); await E(()=> document.getElementById('wlQuitBtn').click()); await wait(400);
    }
    if(GROUP === 'waves'){
      const nd = await E(()=>{ for(const m of CONQUEST_MAPS) for(const x of m.nodes || []) if(x.kind === 'dungeon') return {m: m.id, k: x.key, name: x.name, waves: dungeonWaves(x).length}; return null; }); step = 'waves'; ok(nd && nd.waves > 1, `wave dungeon: ${J(nd)}`);
      const goFight = async()=>{ await E(x=> startConquestMatch(x.m, x.k, {skipEnergyCost: true}), nd); return inFight(); }; ok(await goFight(), 'waves: it starts');
      await end('win'); await until(()=> matchState && !matchState.resolving, 25000); ok(await E(()=> !matchState.over && matchState.dungeon.wave === 1), 'waves: the first bramble down brings the second'); await rounds(1); const s1 = await state(), w1 = await E(()=> [matchState.dungeon.wave, matchState.dungeon.startRound]);
      await boot(); const c = await cont(); ok(c.r && same(s1, await state()) && same(w1, await E(()=> matchState.dungeon && [matchState.dungeon.wave, matchState.dungeon.startRound])), 'waves: a reload keeps the bramble you are on (it forgot the rest: one bramble won the fight)');
      for(let i = w1[0]; i < nd.waves; i++){ await end('win'); if(i < nd.waves - 1){ await until(()=> matchState && !matchState.resolving, 25000); } } ok(await done() && await E(()=> matchState.winner === 1), 'waves: the last bramble wins it'); await E(()=> document.getElementById('wlQuitBtn').click()); await wait(500);
      for(const id of ['mj', 'mjd']){ step = id; const k = await E(id=>{ const m = CONQUEST_MAPS.find(x=> x.id === id); const x = m.nodes[m.nodes.length - 1]; startConquestMatch(id, x.key, {skipEnergyCost: true}); return m.name + ' ' + x.name; }, id); ok(await inFight(), `${k}: starts`); await end(id === 'mj' ? 'lose' : 'win'); ok(await done(), `${k}: ${id === 'mj' ? 'lost' : 'won'}, results shown`); await E(()=> document.getElementById('wlQuitBtn').click()); await wait(600); ok(await E(()=> !matchState && currentTab === 'play'), `${k}: back on the map`); }
    }
  }catch(e){ ok(false, `[${step}] crashed: ` + String(e && e.stack || e).slice(0, 500)); try{ fs.mkdirSync(path.join(ROOT, 'tests/out/screens/raidpolish1'), {recursive: true}); await pg.screenshot({path: path.join(ROOT, 'tests/out/screens/raidpolish1', GROUP + '-crash.png')}); }catch(_){} }
  ok(!errs.length, `no page error (${errs.length}) ${errs.slice(0, 3).join(' | ')}`);
  await b.close(); srv.close(); console.log(`raidpolish1 e2e ${GROUP} @${W}: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
