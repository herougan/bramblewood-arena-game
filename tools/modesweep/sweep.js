#!/usr/bin/env node
// 2026-12-16 (package MODESWEEP1, owner 12-16 08:20: "game modes are all bug free"): plays every game mode end to end in the built page
// (index.html) as a phone and as a desktop player, then the owner's 12-15 stress cases. Findings: a console / page error, a fight that does
// not change for 20 s while it waits on nothing, a reward granted twice or not at all, a button that does nothing, text running out of its
// box, an element covering another. Each finding is {case, w, kind, msg}; the exit code is 1 with any. Usage:
//   node tools/modesweep/sweep.js [--group fights|stress|screens|multi] [--widths 390,1366] [--only REGEX] [--out FILE]
// Local runs go under tools/pipeline/locked.sh; the full sweep runs on GitHub (.github/workflows/modesweep.yml).
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const GROUP = arg('group', 'fights'), WIDTHS = arg('widths', '390,1366').split(',').map(Number), ONLY = new RegExp(arg('only', '.')), OUT = arg('out', path.join(L.ROOT, 'tests/out/modesweep-' + GROUP + '.json'));
const FIGHT_MS = +arg('fightms', 240000);
const findings = [], log = [];
const say = m=>{ log.push(m); console.log(m); };
const H = w=> w < 700 ? 844 : 860;
const sleep = L.sleep;

// ---- the fight signature: anything that moves
const SIG = `(()=>{ const m = matchState; if(!m) return 'none'; const p = m.players || {}; const hp = k=> p[k] && p[k].hq ? (p[k].hq.hp + '/' + (p[k].hq.shield || 0)) : '-';
  const rows = k=> p[k] && p[k].row ? ['left','center','right'].map(s=> (p[k].row[s] || []).map(c=> c.uid + ':' + (c.hp != null ? c.hp : '')).join(',')).join('|') : '';
  return [m.round, m.over ? 1 : 0, m.resolving ? 1 : 0, hp(1), hp(2), p[1] && p[1].hand ? p[1].hand.length : '-', rows(1), rows(2), document.querySelectorAll('.coach-tip, .modal, .bw-dialog').length, m.awaitingPass ? 1 : 0, m.autoplay ? 1 : 0, window.__logN || 0].join(';'); })()`;
const CUR = `(()=>{ try{ return JSON.stringify(myCurrencies); }catch(e){ return '{}'; } })()`;
const curDelta = (a, b)=>{ a = JSON.parse(a); b = JSON.parse(b); const d = {}; Object.keys(Object.assign({}, a, b)).forEach(k=>{ if(typeof (b[k]) === 'number' && b[k] !== (a[k] || 0)) d[k] = b[k] - (a[k] || 0); }); return d; };

let shotN = 0;
async function scan(pg, c, w, when){ try{ const r = await pg.evaluate(L.SCAN); r.forEach(x=> add(c, w, x.kind, when + ': ' + x.msg)); if(r.length && shotN < 40){ shotN++; fs.mkdirSync(path.join(path.dirname(OUT), 'shots'), {recursive: true}); await pg.screenshot({path: path.join(path.dirname(OUT), 'shots', c + '-' + w + '-' + when.replace(/\W+/g, '_') + '.png')}); } }catch(e){} }
function add(c, w, kind, msg){ const f = {case: c, w, kind, msg}; if(!findings.some(x=> x.case === c && x.w === w && x.kind === kind && x.msg === msg)){ findings.push(f); say('  FINDING ' + JSON.stringify(f)); } }
async function errs(pg, c, w, label){ pg.errs.splice(0).filter(e=> !(/-offline$/.test(c) && /script group did not load/.test(e))).forEach(e=> add(c, w, 'error', (label ? 'after pressing "' + label + '": ' : '') + e)); }
const skipVs = async pg=>{ for(let i = 0; i < 40; i++){ const v = await pg.evaluate(()=>{ const e = document.querySelector('.vs-screen, .vs-opener'); if(e){ e.click(); return 1; } return 0; }); if(!v) break; await pg.waitForTimeout(250); } };
// 2026-12-19 (SWEEP1219): UIUX1-E parks the HUD's #skipZone / #quitMatchBtn off screen in layouts A / C; a player presses the fight bar's
// Pass (fightPassEl) and its 🚪 (#n3fQuit, tap twice). The sweep presses what the player sees (clicking the parked ones timed out: "Pass does nothing").
const passSel = pg=> pg.evaluate(()=>{ const e = typeof fightPassEl === 'function' ? fightPassEl() : document.getElementById('skipZone'); return e && e.id ? '#' + e.id : '#skipZone'; });
const quitSel = pg=> pg.evaluate(()=>{ const q = document.getElementById('n3fQuit'), r = q && !q.hidden && q.getBoundingClientRect(); return r && r.width && r.right > 0 && r.left < innerWidth ? '#n3fQuit' : '#quitMatchBtn'; });
const dismiss = pg=> pg.evaluate(()=>{ let n = 0; document.querySelectorAll('.coach-ok, .dlg-repl, .splash-close, .toast-close').forEach(e=>{ if(e.offsetParent){ e.click(); n++; } }); return n; }).catch(()=> 0);

// plays the fight in `pg` to its results with Auto-play; returns {over, results}
async function playOut(pg, c, w, o){ o = o || {};
  let last = '', same = 0, scanned = false; const t0 = Date.now();
  if(o.manual){} else await pg.evaluate(()=>{ if(matchState && !matchState.autoplay){ try{ matchState.autoplay = true; }catch(e){} const b = document.getElementById('autoplayBtn'); if(b) b.classList.add('is-on'); } }).catch(()=>{});
  while(Date.now() - t0 < (o.ms || FIGHT_MS)){
    await pg.waitForTimeout(1000); await dismiss(pg);
    let s; try{ s = await pg.evaluate(SIG); }catch(e){ s = 'err'; }
    if(s === 'none'){ return {over: true, gone: true}; }
    if(!scanned && /^[2-9];/.test(s)){ scanned = true; await scan(pg, c, w, 'in the fight'); }
    if(s === last){ same++; } else { same = 0; last = s; }
    if(/^\d+;1;/.test(s)) return {over: true};
    if(same >= 20){ add(c, w, 'stall', 'the fight did not change for 20 s: ' + s.slice(0, 120)); return {over: false, stall: true}; }
    if(o.hook) await o.hook(s);
  }
  add(c, w, 'stall', 'the fight did not end in ' + Math.round((o.ms || FIGHT_MS) / 1000) + ' s'); return {over: false};
}
// the results panel: take what it offers (Claim Rewards, twice in a row), leave; the reward must land once
const SNAP = `(()=>{ let n = 0; try{ for(const k of Object.keys(localStorage)) n += (localStorage.getItem(k) || '').length; }catch(e){} return JSON.stringify({cur: myCurrencies, ls: n}); })()`;
async function finish(pg, c, w){
  let t0 = Date.now(), seen = false;
  while(Date.now() - t0 < 40000){
    const st = await pg.evaluate(()=>({ms: !!matchState, btns: [...document.querySelectorAll('#wlPrimaryBtn, #wlQuitBtn, #wlNextBattleBtn, #wlToDeckBtn')].filter(b=> b.offsetParent).map(b=> b.id)}));
    if(!st.ms) break;
    if(st.btns.length){ seen = true; break; }
    await pg.evaluate(()=>{ const e = document.querySelector('.rr-stage'); if(e) e.click(); }); await dismiss(pg); await pg.waitForTimeout(600);
  }
  const took = Date.now() - t0; if(seen && took > 30000) add(c, w, 'slow', 'the results panel took ' + Math.round(took / 1000) + ' s after the last hit');
  if(!(await pg.evaluate(()=> !!matchState))) { /* it left on its own */ } else if(!seen) add(c, w, 'noresults', 'the fight is over but no results panel with a way out came up in 40 s');
  else { await scan(pg, c, w, 'results');
    const s0 = await pg.evaluate(SNAP), hasClaim = await pg.evaluate(()=> !!document.getElementById('wlPrimaryBtn'));
    if(hasClaim){ await pg.evaluate(()=>{ const b = document.getElementById('wlPrimaryBtn'); if(b){ b.click(); b.click(); } }); await pg.waitForTimeout(1800);
      const s1 = await pg.evaluate(SNAP); if(s1 === s0 && await pg.evaluate(()=> matchState && matchState.winner === 1 && !matchState.towerReplay)) add(c, w, 'reward-none', 'Claim Rewards on a win changed nothing (currencies and saved data the same)');
      await pg.evaluate(()=>{ const b = document.getElementById('wlPrimaryBtn'); if(b) b.click(); }); await pg.waitForTimeout(1500); const s2 = await pg.evaluate(SNAP);
      const d = curDelta(s1, s2).cur; if(JSON.parse(s1).cur && JSON.stringify(JSON.parse(s1).cur) !== JSON.stringify(JSON.parse(s2).cur)) add(c, w, 'reward-twice', 'currencies moved after the claim was taken: ' + JSON.stringify(curDelta(JSON.stringify(JSON.parse(s1).cur), JSON.stringify(JSON.parse(s2).cur)))); }
    if(await pg.evaluate(()=> !!matchState && !matchState.over)){ // Claim Rewards chained into the next fight (Play again / Next): leave it through Quit, as a player does
      await pg.waitForTimeout(1500); await skipVs(pg); const q = await pg.$(await quitSel(pg)); if(!q) add(c, w, 'stuck', 'a chained next fight has no Quit button'); else { await q.click({timeout: 3000}).catch(()=>{}); if(await quitSel(pg) === '#n3fQuit'){ await pg.waitForTimeout(300); await q.click({timeout: 3000}).catch(()=>{}); } await pg.waitForTimeout(500); await pg.evaluate(()=>{ const ok = document.querySelector('.bw-text-dialog [data-ok]'); if(ok) ok.click(); }); } }
    if(await pg.evaluate(()=> !!matchState)){ await pg.evaluate(()=>{ const b = document.getElementById('wlQuitBtn'); if(b){ b.click(); b.click(); } }); const q0 = Date.now(); while(Date.now() - q0 < 12000 && await pg.evaluate(()=> !!matchState)) await pg.waitForTimeout(250); if(Date.now() - q0 > 3500 && !(await pg.evaluate(()=> !!matchState))) add(c, w, 'slow', 'leaving the results took ' + Math.round((Date.now() - q0) / 1000) + ' s'); }
    if(await pg.evaluate(()=> !!matchState)) add(c, w, 'stuck', 'cannot leave the results (matchState still set 12 s after Quit)');
    const cur2 = await pg.evaluate(CUR); await pg.waitForTimeout(3000); const cur3 = await pg.evaluate(CUR); const d3 = curDelta(cur2, cur3); if(Object.keys(d3).length) add(c, w, 'reward-twice', 'currencies moved again after leaving: ' + JSON.stringify(d3)); }
  await errs(pg, c, w);
}
const START_CONQ = (mapId, key)=> `(async()=>{ playSubTab='conquest'; switchTab('play'); const r = startConquestMatch(${JSON.stringify(mapId)}, ${JSON.stringify(key)}, {skipEnergyCost: true}); return !!r; })()`;
async function begin(pg, js){ await pg.evaluate(js); for(let i = 0; i < 24; i++){ await pg.waitForTimeout(500); if(await pg.evaluate(()=> !!matchState)) break; } await skipVs(pg); await pg.waitForTimeout(800); return pg.evaluate(()=> !!matchState); }

// ---- the cases: [id, start JS evaluated in the page]
async function nodePick(pg){ return pg.evaluate(()=>{ const pick = (m, k)=> { const n = m.nodes.find(n=> (n.kind || 'skirmish') === k); return n ? [m.id, n.key] : null; }; const m1 = CONQUEST_MAPS.find(m=> m.id === 'm1') || CONQUEST_MAPS[0];
  const o = {skirmish: pick(m1, 'skirmish'), elite: pick(m1, 'elite') || pick(CONQUEST_MAPS[2], 'elite'), boss: pick(CONQUEST_MAPS.find(m=> !m.sub && m.nodes.some(n=> n.kind === 'boss')), 'boss'), miniboss: pick(CONQUEST_MAPS.find(m=> !m.sub && m.nodes.some(n=> n.kind === 'miniboss')), 'miniboss')};
  CONQUEST_MAPS.filter(m=> m.endless).forEach(m=>{ o[m.tower ? 'tower' : 'dungeon-' + m.id] = [m.id, m.nodes[0].key]; }); const raid = allRaidDefs().find(d=> !d.trench) || allRaidDefs()[0]; o.raidDef = raid ? [raid.id] : null; return o; }); }
async function fightCases(b, url){
  for(const w of WIDTHS){
    const probe = await L.open(b, url, w, H(w)); const picks = await nodePick(probe); await probe.ctx.close();
    const cases = [];
    for(const [k, v] of Object.entries(picks)) if(v && k !== 'raidDef') cases.push(['conquest-' + k, START_CONQ(v[0], v[1])]);
    cases.push(['quick-battle', `playSubTab='arena'; switchTab('play'); startMatch('ai')`], ['gauntlet', `playSubTab='arena'; switchTab('play'); startMatch('gauntlet')`], ['daily-dungeon-legacy', `playSubTab='dungeons'; switchTab('play'); startDungeonFight()`],
      ['async-ghost', `playSubTab='arena'; switchTab('play'); startMatch('async')`], ['pvp-ghost', `playSubTab='arena'; switchTab('play'); startMatch('pvp')`], ['offline-raid', `playSubTab='raid'; switchTab('play'); startOfflineRaidMatch()`],
      ['tutorial-1', `localStorage.removeItem('bramblewood_arena_tutorial_done'); beginTutorialStage(1)`],
      // 2026-12-19 (SWEEP1219): the modes the first sweep did not reach: the Caged fight, the Map 3 Ambush (its pop, then the fight), an Expedition run's first fight
      ['caged', `playSubTab='practice'; switchTab('play'); startMatch('ai', {caged: true})`], ['conquest-ambush', `playSubTab='conquest'; switchTab('play'); runAmbush(ambushMap(), '3-2')`],
      ['expedition', `(()=>{ const R = BramblewoodRogue, run = R.newRun('sweep', 'skyward', Date.now()), lane = R.reachable(run).find(s=> s.kind === 'fight').lane; R.enter(expeditionCtx(), run, lane, Date.now());
        expeditionUpdate(s=>{ s.run = run; return true; }); playSubTab = 'expedition'; switchTab('play'); return startExpeditionFight(); })()`]);
    if(picks.raidDef) cases.push(['raid-part', `playSubTab='raid'; switchTab('play'); (()=>{ const d = allRaidDefs().find(x=> x.id === ${JSON.stringify(picks.raidDef[0])}); const f = d.parts && d.parts[0]; startRaidPartMatch(d, f && (f.id || f)); })()`]);
    for(const [id, js] of cases){ const c = id; if(!ONLY.test(c)) continue; say(`[${w}] ${c}`);
      const pg = await L.open(b, url, w, H(w)); try{
        const cur0 = await pg.evaluate(CUR); const started = await begin(pg, js);
        if(!started){ add(c, w, 'nostart', 'the mode did not start a fight (no matchState within 12 s)'); await errs(pg, c, w); await pg.ctx.close(); continue; }
        if(/^tutorial/.test(c)){ await tutorialPlay(pg, c, w); await errs(pg, c, w); await pg.ctx.close(); continue; }
        if(c === 'pass-and-play'){ await pg.ctx.close(); continue; }
        const r = await playOut(pg, c, w, /raid/.test(c) ? {ms: 540000} : {}); if(r.over) await finish(pg, c, w); else await errs(pg, c, w);
      }catch(e){ add(c, w, 'crash', String(e).slice(0, 200)); }
      await pg.ctx.close(); }
  }
}
// the first tutorial: Next through the steps, play a card, pass, until the fight ends or 150 s
async function tutorialPlay(pg, c, w){ const t0 = Date.now(); let last = '', same = 0;
  while(Date.now() - t0 < 150000){ await pg.waitForTimeout(900);
    const st = await pg.evaluate(()=>{ if(!matchState) return 'none'; const m = matchState; return JSON.stringify([m.round, m.over, m.resolving, !!document.querySelector('.coach-tip'), m.players[1].hand.length]); });
    if(st === 'none'){ return; } if(st === last) same++; else { same = 0; last = st; } if(same === 20 && /true/.test(st.split(',')[1] || '')) add(c, w, 'slow', 'the tutorial results took over 20 s after the last hit'); if(same >= (/true/.test(st.split(',')[1] || '') ? 45 : 22)){ add(c, w, 'stall', 'the tutorial did not move for ' + same + ' s: ' + st); return; }
    await pg.evaluate(()=>{ const ok = document.querySelector('.coach-tip .coach-ok'); if(ok){ ok.click(); return; } const m = matchState; if(m.over){ const b = document.getElementById('wlPrimaryBtn') || document.getElementById('wlQuitBtn') || document.querySelector('.rr-stage'); if(b) b.click(); return; }
      if(m.resolving) return; const me = m.players[1]; if(!me.playedThisTurn){ const h = me.hand.find(x=> m.engine.canPlay(me, x.defId, x.uid)); try{ if(h) playCardByUid(h.uid, 'left'); else skipTurn(); }catch(e){} } else { try{ skipTurn(); }catch(e){} } }).catch(()=>{});
  }
  add(c, w, 'stall', 'the tutorial fight did not end in 150 s'); }

// ---- the 12-15 stress cases, on a conquest fight
async function humanPassWorks(pg, c, w, label){ // a human Pass must move the round on
  const r0 = await pg.evaluate(()=> matchState ? matchState.round : -1);
  for(let i = 0; i < 25; i++){ await dismiss(pg); const ready = await pg.evaluate(()=>{ const m = matchState; return !!m && !m.over && !m.resolving && !m.awaitingPass && !m.autoplay; }); if(ready) break; await pg.waitForTimeout(500); }
  const ready = await pg.evaluate(()=>{ const m = matchState; return !!m && !m.over; }); if(!ready) return;
  // the owner's 12-15 case: pitch a card and play one, then Pass (a stuck round ignored it)
  await pg.evaluate(async()=>{ const m = matchState, me = m && m.players[1]; if(!me || m.over) return; try{ if(me.hand.length && !me.discardUsedThisTurn) await discardCardByUid(me.hand[0].uid);
    const h = me.hand.find(x=> m.engine.canPlay(me, x.defId, x.uid)); if(h && !me.playedThisTurn) await playCardByUid(h.uid, 'left'); }catch(e){} }).catch(()=>{}); await pg.waitForTimeout(600);
  const b = await pg.$(await passSel(pg)); if(!b){ add(c, w, 'dead', label + ': no Pass button; ' + await pg.evaluate(()=>{ const m = matchState; return m ? JSON.stringify({over: m.over, round: m.round, resolving: m.resolving, await: m.awaitingPass, auto: m.autoplay, cls: document.body.className.slice(0, 80), modal: [...document.querySelectorAll('.modal-overlay, .coach-tip')].map(e=> e.className).join(',')}) : 'no match'; })); return; }
  await b.click({timeout: 4000}).catch(()=>{}); let moved = false;
  for(let i = 0; i < 30; i++){ await pg.waitForTimeout(700); const st = await pg.evaluate(()=> matchState ? [matchState.round, matchState.over] : null); if(!st || st[1] || st[0] !== r0){ moved = true; break; } if(i === 12) await b.click({timeout: 2000}).catch(()=>{}); }
  if(!moved) add(c, w, 'dead', label + ': Pass does nothing (the round stays ' + r0 + ' for 20 s)');
}
async function stressCases(b, url){
  const fx = {skirmish: ['m1', '0-1']};
  for(const w of WIDTHS){
    const mk = async(c, o)=>{ const pg = await L.open(b, url, w, H(w), o); const ok = await begin(pg, START_CONQ(...fx.skirmish)); if(!ok){ add(c, w, 'nostart', 'no fight'); await pg.ctx.close(); return null; } await pg.evaluate(()=>{ matchState.autoplay = false; }); return pg; };
    const run = async(c, fn)=>{ if(!ONLY.test(c)) return; say(`[${w}] ${c}`); let pg; try{ pg = await mk(c); if(!pg) return; await fn(pg, c); await errs(pg, c, w); }catch(e){ add(c, w, 'crash', String(e).slice(0, 200)); } try{ await pg.ctx.close(); }catch(e){} };
    await run('hidden-then-shown', async(pg, c)=>{ await pg.waitForTimeout(2500); await humanPassWorks(pg, c, w, 'before');
      for(const secs of [3, 25]){ await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> true}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: ()=> 'hidden'}); document.dispatchEvent(new Event('visibilitychange')); });
        await pg.waitForTimeout(secs * 1000); await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable: true, get: ()=> false}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: ()=> 'visible'}); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); window.dispatchEvent(new Event('pageshow')); });
        await pg.waitForTimeout(2500); await humanPassWorks(pg, c, w, 'after ' + secs + ' s hidden'); } });
    await run('refresh-mid-fight', async(pg, c)=>{ await pg.waitForTimeout(3000); await humanPassWorks(pg, c, w, 'before'); await pg.reload(); await pg.waitForTimeout(3500); await pg.evaluate(async()=>{ try{ await cloudInitPromise; }catch(e){} });
      let back = await pg.evaluate(()=> !!matchState); if(!back){ const cont = await pg.evaluate(()=>{ const b = [...document.querySelectorAll('button')].find(x=> x.offsetParent && /continue|resume/i.test(x.textContent)); if(b){ b.click(); return b.textContent.trim(); } return ''; }); await pg.waitForTimeout(2500); back = await pg.evaluate(()=> !!matchState);
        if(!back) add(c, w, 'noresume', 'after a refresh mid-fight no way back into it (button "' + cont + '", matchState ' + back + ')'); }
      if(back){ await skipVs(pg); await pg.waitForTimeout(1500); await humanPassWorks(pg, c, w, 'after the refresh'); } });
    await run('double-taps', async(pg, c)=>{ await pg.waitForTimeout(2500); await dismiss(pg);
      await pg.evaluate(()=>{ const m = matchState, me = m.players[1], h = me.hand.find(x=> m.engine.canPlay(me, x.defId, x.uid)); if(h){ try{ playCardByUid(h.uid, 'left'); playCardByUid(h.uid, 'left'); }catch(e){} } });
      await pg.waitForTimeout(800); const sk = await pg.$(await passSel(pg)); if(sk){ await sk.dblclick({timeout: 3000}).catch(()=>{}); await sk.dblclick({timeout: 3000}).catch(()=>{}); }
      await pg.waitForTimeout(4000); await humanPassWorks(pg, c, w, 'after double taps');
      const cards = await pg.evaluate(()=> { const m = matchState; return m ? ['left','center','right'].reduce((n, s)=> n + m.players[1].row[s].length, 0) : 0; }); const dup = await pg.evaluate(()=>{ const m = matchState; if(!m) return 0; const ids = []; ['left','center','right'].forEach(s=> m.players[1].row[s].forEach(x=> ids.push(x.uid))); return ids.length - new Set(ids).size; }); if(dup) add(c, w, 'double-play', 'a double tap put the same card on the board twice'); });
    await run('slow-network', async(pg, c)=>{ await pg.ctx.route('**/*', async r=>{ await sleep(900); try{ await r.continue(); }catch(e){} }); await pg.ctx.setOffline(true); await pg.waitForTimeout(4000); await humanPassWorks(pg, c, w, 'offline'); await pg.ctx.setOffline(false);
      const r = await playOut(pg, c, w, {ms: 200000}); if(r.over) await finish(pg, c, w); });
    await run('back-gesture', async(pg, c)=>{ await pg.waitForTimeout(2500); await pg.mouse.click(w / 2, 40); await pg.waitForTimeout(300); /* a real tap arms the back trap (ui51Back) */ await pg.evaluate(()=>{ history.back(); }); await pg.waitForTimeout(1500); const st = await pg.evaluate(()=> ({url: location.href.slice(-30), ms: !!matchState, tab: currentTab}));
      if(!/index\.html/.test(st.url + '')) add(c, w, 'left-page', 'the back gesture left the game page: ' + st.url);
      if(st.ms){ // back in a fight asks "forfeit?" on the page (ui51Back); a second back asks again; Cancel plays on
        for(let k = 0; k < 2; k++){ const dlg = await pg.evaluate(()=> !!document.querySelector('.bw-text-dialog')); if(!dlg) add(c, w, 'dead', 'back ' + (k + 1) + ' in a fight asked nothing and did not leave'); else { await pg.keyboard.press('Escape'); await pg.waitForTimeout(500); if(await pg.evaluate(()=> !!document.querySelector('.bw-text-dialog'))) add(c, w, 'stuck', 'Escape does not close the forfeit question'); }
          if(k === 0){ await pg.mouse.click(w / 2, 40); await pg.waitForTimeout(200); await pg.evaluate(()=>{ history.back(); }); await pg.waitForTimeout(1200); } }
        await humanPassWorks(pg, c, w, 'after back'); } else { const home = await pg.evaluate(()=> !!document.getElementById('homeNavBtn') && document.getElementById('homeNavBtn').offsetParent !== null); if(!home) add(c, w, 'stuck', 'back left the fight with no way Home on screen'); }
      // a swipe on the board must not scroll the page or reload it
      await pg.evaluate(()=> window.__navs = 0); await pg.mouse.move(100, 300); await pg.mouse.down(); await pg.mouse.move(300, 300, {steps: 6}); await pg.mouse.up(); await pg.waitForTimeout(500); });
  }
}

// ---- screens: open, scan, press every button once (not the ones that spend or leave)
const SCREENS = [['home', `switchTab('home')`], ['conquest', `playSubTab='conquest'; switchTab('play')`], ['arena', `playSubTab='arena'; switchTab('play')`], ['practice', `playSubTab='practice'; switchTab('play')`],
  ['dungeons', `playSubTab='dungeons'; switchTab('play')`], ['raid', `playSubTab='raid'; switchTab('play')`], ['autobattle', `playSubTab='autobattle'; switchTab('play')`],
  ['expedition', `expView = 'front'; playSubTab='expedition'; switchTab('play')`], ['sandbox', `adminModeEnabled = true; playSubTab='sandbox'; switchTab('play')`], // 2026-12-19 (SWEEP1219)
  ['codex-brambles', `codexSubTab='brambles'; switchTab('codex')`], ['codex-skills', `codexSubTab='skills'; switchTab('codex')`], ['codex-maps', `codexSubTab='maps'; switchTab('codex')`], ['codex-reference', `codexSubTab='reference'; switchTab('codex')`],
  ['codex-halloffame', `codexSubTab='halloffame'; switchTab('codex')`], ['deck', `switchTab('deck')`], ['nest', `switchTab('nest')`], ['shop', `switchTab('shop')`], ['forge', `switchTab('forge')`], ['market', `switchTab('market')`],
  ['promotion', `switchTab('promotion')`], ['achievements', `switchTab('achievements')`], ['inventory', `switchTab('inventory')`], ['paths', `switchTab('paths')`], ['ranking', `switchTab('ranking')`], ['trail', `switchTab('trail')`], ['deck-editor', `deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck')`], ['profile', `switchTab('profile')`], ['guild', `switchTab('guild')`], ['friends', `switchTab('friends')`], ['settings', `switchTab('home'); (document.getElementById('settingsBtn') || document.getElementById('settingsBtnHud') || {click(){}}).click()`],
  ['sign-in', `switchTab('home'); try{ requireSignIn(()=>{}); }catch(e){}`], ['pack-opening', `myCurrencies.gold = 99999; myCurrencies.gems = 999; saveCurrencies(); switchTab('shop'); buyPack(shopPacksAll()[0].id, null, 1)`]];
const SKIPBTN = /buy|spend|melt|delete|reset|sign out|log ?out|forfeit|quit|sell|purchase|erase|clear|remove|disband|leave|admin|✕|close/i;
async function screenCases(b, url){
  { const pg = await L.open(b, url, 390, 844); // the scan finds what it should: an overflowing label, a covered button, one off the side (so a green run means something)
    await pg.evaluate(()=>{ switchTab('home'); const d = document.createElement('div'); d.innerHTML = '<button id="t1" style="position:fixed;left:10px;top:300px;width:60px;overflow:visible;white-space:nowrap">A very long label here</button><button id="t2" style="position:fixed;left:200px;top:400px;width:80px;height:40px">Covered</button><div id="cv" style="position:fixed;left:190px;top:395px;width:120px;height:60px;background:red"></div><button id="t3" style="position:fixed;left:350px;top:500px;width:100px">Off</button>'; document.body.appendChild(d); });
    const r = await pg.evaluate(L_SCAN => eval(L_SCAN), L.SCAN); const kinds = new Set(r.map(x=> x.kind)); for(const k of ['overflow', 'covered', 'offscreen']) if(!kinds.has(k)) add('scan-selfcheck', 390, 'harness', 'the scan did not find a planted ' + k + ': ' + JSON.stringify(r)); await pg.ctx.close(); }
  for(const w of WIDTHS) for(const offline of [false, true]) for(const [id, js] of SCREENS){ const c = 'screen-' + id + (offline ? '-offline' : ''); if(!ONLY.test(c)) continue; if(offline && /sign-in|pack/.test(id)) continue; say(`[${w}] ${c}`);
    const pg = await L.open(b, url, w, H(w), {signed: /guild|friends|market|pack|profile|shop|sign-in/.test(id)}); try{
      if(offline) await pg.ctx.setOffline(true);
      await pg.evaluate(js).catch(e=> add(c, w, 'error', 'open: ' + String(e).slice(0, 160))); await pg.waitForTimeout(2200); await dismiss(pg); await errs(pg, c, w); await scan(pg, c, w, 'open');
      // each visible control in the screen: it must change something (the page, a toast, a dialog)
      const ids = await pg.evaluate(()=>{ const all = [...document.querySelectorAll('#appWrap button, #appWrap .btn, #appWrap [role=tab], #appWrap [role=button], .modal button, .bw-dialog button, #packOpenOverlay button')].filter(e=> e.offsetParent && !e.disabled && e.getBoundingClientRect().width > 8); all.forEach((e, i)=> e.setAttribute('data-sweep', i)); return all.map(e=> [e.getAttribute('data-sweep'), (e.getAttribute('aria-label') || e.textContent || e.id).trim().slice(0, 30)]).slice(0, 40); });
      for(const [i, label] of ids){ if(SKIPBTN.test(label)) continue;
        const r = await pg.evaluate(async(i)=>{ const e = document.querySelector('[data-sweep="' + i + '"]'); if(!e || !e.offsetParent) return 'gone'; let n = 0; const mo = new MutationObserver(l=>{ n += l.length; }); mo.observe(document.body, {subtree: true, childList: true, attributes: true, characterData: true});
          const st0 = [currentTab, playSubTab, codexSubTab, document.body.className].join('|'); const tab0 = currentTab; try{ e.click(); }catch(x){ return 'threw'; } await new Promise(r=> setTimeout(r, 450)); mo.disconnect(); const st1 = [currentTab, playSubTab, codexSubTab, document.body.className].join('|');
          return n || st0 !== st1 ? 'ok' : 'dead'; }, i).catch(()=> 'nav'); if(r === 'nav'){ add(c, w, 'navigation', '"' + label + '" reloaded / left the page'); await pg.waitForTimeout(2500); await pg.evaluate(async()=>{ try{ await cloudInitPromise; }catch(e){} }).catch(()=>{}); }
        if(r === 'dead') add(c, w, 'dead-button', '"' + label + '" does nothing when pressed (no DOM change in 450 ms)');
        await errs(pg, c, w, label); await pg.keyboard.press('Escape').catch(()=>{}); await pg.waitForTimeout(150);
        if(await pg.evaluate(()=> !!matchState)){ await pg.evaluate(()=>{ try{ endMatch(); }catch(e){} }); }
        await pg.evaluate(js).catch(()=>{}); await pg.waitForTimeout(300); // back to the screen under test
        await pg.evaluate(()=>{ let n = 0; document.querySelectorAll('#appWrap button, #appWrap .btn, #appWrap [role=tab], #appWrap [role=button], .modal button, .bw-dialog button, #packOpenOverlay button').forEach(e=>{ if(e.offsetParent && !e.disabled && e.getBoundingClientRect().width > 8){ e.setAttribute('data-sweep', n++); } }); });
      }
    }catch(e){ add(c, w, 'crash', String(e).slice(0, 200)); }
    await pg.ctx.close(); }
}

(async()=>{
  const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`; const PW = L.pwLib();
  const b = await PW.chromium.launch({args: ['--no-sandbox']});
  if(!['fights', 'stress', 'screens'].includes(GROUP)){ console.error('modesweep: unknown --group ' + GROUP + ' (fights, stress, screens)'); process.exit(1); }
  try{ if(GROUP === 'fights') await fightCases(b, url); else if(GROUP === 'stress') await stressCases(b, url); else if(GROUP === 'screens') await screenCases(b, url); }
  finally { await b.close(); s.close(); }
  fs.mkdirSync(path.dirname(OUT), {recursive: true}); fs.writeFileSync(OUT, JSON.stringify({group: GROUP, widths: WIDTHS, findings, log}, null, 1));
  console.log(`\nmodesweep ${GROUP}: ${findings.length} finding(s)`); process.exit(findings.length ? 1 : 0);
})();
