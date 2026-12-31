#!/usr/bin/env node
// 2026-12-02 (package RELPREP1: LEADER1, SKLEAD1 UI, UIQUICK2; owner 12-01 22:43 / 22:44):
//   - a leader's death ends Loyal (and Usurper) at once: stats, granted skills and the pip (_ctxOn), with a 'ctxSkill' event for the replay;
//   - every leader on the board wears the crown badge (.leader-mark), the CPU's included; a CPU leader that is not a natural leader shows the
//     purple "Skirmish Leader" line (ui.sklead1-tag, 12 packs);
//   - changing a Settings option keeps Settings open (also when a stray click follows the change);
//   - the post-round wait is 0.9 s at 1x (was 1.5 s), scaled by speed.
// Static and engine checks always run; the browser part runs when index.html and Chromium are there.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const app = rd('arena_app.js'), tpl = rd('arena_template.html'), texts = rd('bramblewood-texts.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- engine: Loyal goes dark the moment its leader dies (not at the next upkeep)
{ const H = require('./lib/harness.js'), E = H.Engine, so = id=> id === 1 ? 'A' : 'B';
  const defs = Object.assign({}, H.loadCardDefs(), {
    'rp-loyal': {id:'rp-loyal', name:'Loyal', attack:1, health:10, wait:0, cost:0, effects:{loyal:[2,3], loyalGrant:{armor:2}}},
    'rp-usurp': {id:'rp-usurp', name:'Usurp', attack:1, health:10, wait:0, cost:0, effects:{usurper:[4,0]}},
    'rp-lead':  {id:'rp-lead', name:'Lead', attack:1, health:10, wait:0, cost:0, effects:{leader:true}},
    'rp-plain': {id:'rp-plain', name:'Plain', attack:1, health:10, wait:0, cost:0, rarity:'common', effects:{}},
  });
  const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
  const mk = ()=>{ const e = E.makeSimEngine(defs, E.mulberry32(5), {recordEvents:true, battleMode:'open'}); return {e, P:{1:e.newPlayer(1, {}), 2:e.newPlayer(2, {})}}; };
  for(const [label, leadId, extra] of [['a natural leader', 'rp-lead', {}], ['a skirmish leader (isLeader on a plain card)', 'rp-plain', {isLeader:true}]]){
    const {e, P} = mk(); e.debugSpawnCard(P, so, 1, 'rp-loyal', 'left', {}, []); e.debugSpawnCard(P, so, 2, 'rp-usurp', 'left', {}, []);
    e.debugSpawnCard(P, so, 1, leadId, 'right', {}, []); const Ld = all(P[1]).find(c=> c.defId === leadId); Object.assign(Ld, extra);
    e.resolveCombat(P, so, {}, [], 1);
    const L = all(P[1]).find(c=> c.defId === 'rp-loyal' || (defs[c.defId] && defs[c.defId].effects && defs[c.defId].effects.loyal)), U = all(P[2])[0];
    ok(L.phaseAtk === 2 && String(L._ctxOn).split(',').includes('loyal'), `${label}: Loyal is on with its leader out (${L.phaseAtk}, ${L._ctxOn})`);
    ok(U.phaseAtk === 4 && String(U._ctxOn).split(',').includes('usurper'), `${label}: Usurper is on facing it (${U.phaseAtk}, ${U._ctxOn})`);
    Ld.hp = 0; const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
    ok(!L.phaseAtk && !String(L._ctxOn || '').includes('loyal') && L.defId === 'rp-loyal', `${label}: the leader falls, Loyal ends at once, no upkeep needed (${L.phaseAtk}, "${L._ctxOn}", ${L.defId})`);
    ok(!U.phaseAtk && !String(U._ctxOn || '').includes('usurper'), `${label}: Usurper ends at once too (${U.phaseAtk}, "${U._ctxOn}")`);
    const cx = ev.filter(x=> x.type === 'statusFx' && x.kind === 'ctxSkill');
    ok(cx.some(x=> x.targetUid === L.uid && x.ctxOn === ''), `${label}: a ctxSkill event tells the replay the pip went dark (${JSON.stringify(cx.map(x=> [x.targetUid, x.ctxOn]))})`);
  }
}

// ---- static
ok(/function boardIsLeader\(c\)/.test(app) && /boardIsLeader\(c\) \? 'is-leader' : ''/.test(app), 'every leader on the board gets is-leader (boardIsLeader)');
ok(/function leaderMarkHTML\(c, d, pid\)/.test(app) && /\$\{leaderMarkHTML\(c, d, opts\.pid\)\}/.test(app), 'boardCardHTML draws the leader badge');
// 2026-12-19 (PIPS5): the label became a skill pip
ok(/pid === 2 && boardIsLeader\(lc\) && !canLeadDef\(d\)/.test(app) && /TX\('ui\.sklead1-tag'\)/.test(app), 'a CPU leader that canLeadDef refuses gets the Skirmish Leader pip (ui.sklead1-tag)');
ok(/\.board-card \.leader-mark\{[^}]*width:24px/.test(tpl) && /\.ab-sklead\{[^}]*rgba\(88,28,135/.test(tpl), 'the badge and the purple tag are styled');
ok(!/html\[data-fx="none"\][^{]*leader-mark/.test(tpl), 'the badge shows at every effects level');
ok(/"ui\.sklead1-tag": "Skirmish Leader"/.test(texts), 'the English text is "Skirmish Leader"');
for(const l of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']){ const pk = JSON.parse(rd('lang/' + l + '.json'));
  ok(pk['Skirmish Leader'] && pk['Skirmish Leader'] !== 'Skirmish Leader', `${l}: "Skirmish Leader" is translated`); }
ok(/isLeader:!!c\.isLeader \/\* LEADER1 \*\//.test(app) && /isLeader:!!rc\.isLeader \/\* LEADER1 \*\//.test(app), 'the replay snapshot keeps isLeader, so the CPU leader keeps its badge mid-round');
ok(/ev\.kind === 'ctxSkill'\)\{ const rc = /.test(app) && /if\(ev\.kind === 'ctxSkill'\) return null;/.test(app), 'the replay mirrors ctxSkill on the pip, and the log stays quiet');
ok(/const ROUND_END_PAUSE_MS = 900\b/.test(app), 'the post-round wait is 0.9 s at 1x');
ok(/var settingsChangedAt = /.test(app) && /performance\.now\(\) - settingsChangedAt < 800/.test(app), 'a click right after a Settings change does not close Settings');

// ---- browser
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const URL = 'file://' + path.join(ROOT, 'index.html');
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  try{
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true}), pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(INIT);
    await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2200);
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); 1");
    // Settings stays open after a change, and after a stray click that follows it; a later click outside still closes it
    await pg.click('#nav3Avatar'); await pg.click('#nav3Menu button:has-text("Settings")') /* 2026-12-18 (TESTFIX1218B): layout A opens Settings from the avatar menu */; await pg.waitForTimeout(300);
    await pg.selectOption('#dialogueSpeedSelect', 'fast'); await pg.waitForTimeout(400);
    ok(await pg.evaluate("!document.getElementById('settingsPanel').hidden"), 'Settings stays open after a change');
    await pg.evaluate("document.body.click(); 1"); await pg.waitForTimeout(200);
    ok(await pg.evaluate("!document.getElementById('settingsPanel').hidden"), 'a stray click right after the change does not close Settings');
    await pg.waitForTimeout(900); await pg.evaluate("document.body.click(); 1"); await pg.waitForTimeout(200);
    ok(await pg.evaluate("document.getElementById('settingsPanel').hidden"), 'a click outside later still closes Settings');
    // the post-round wait: 0.9 s at 1x, scaled by speed
    const w = await pg.evaluate("(()=>{ window.__bwRoundPause = true; const r = [1, 2, 0.5].map(s=> roundEndPauseMs({mode:'conquest', speedMult:s})); window.__bwRoundPause = false; return r; })()");
    ok(w[0] === 900 && w[1] === 450 && w[2] === 1800, `post-round wait 900 ms at 1x, 450 at 2x, 1800 at 0.5x (${w})`);
    // a fight: a leader on each side, a Loyal unit beside yours
    await pg.evaluate("(()=>{ try{ saveTutorial2Done(); saveTutorialDone(); skipTriggerLesson(); }catch(e){} window.deckSizeOkOrWarn = ()=> true; window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; forcedNextSeed = 777; switchTab('play'); startConquestMatch('m1', '0-2', {skipEnergyCost:true, noOpener:true}); })()");
    await pg.waitForTimeout(3500);
    const r = await pg.evaluate(`(async()=>{ const m = matchState, e = m.engine; if(!m) return {err:'no match'}; m.resolving = true;
      [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
      const put = (pid, id, slot, extra)=>{ const c = e.makeBoardCard(id); c.wait = 0; c.slot = slot; Object.assign(c, extra || {}); const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); return c; };
      const mine = put(1, 'wandering-traveller', 0, {isLeader:true}), loyal = put(1, 'sworn-shieldbearer', 1, {_ctxOn:'loyal'}), foe = put(2, 'honey-bee', 0, {isLeader:true}), nat = put(2, 'yeti-chieftain', 1, {isLeader:true}) /* 2026-12-17 (LEAD1-1): a natural leader that kept the passive (Old Shell lost it) */, plain = put(2, 'bee-forager', -1, {});
      m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 700));
      const el = u=> boardCardEl(u), has = (u, s)=> !!(el(u) && el(u).querySelector(s));
      const pipLit = ()=>{ const p = el(loyal.uid) && el(loyal.uid).querySelector('[data-sk="loyal"]'); return p ? p.classList.contains('zeit-live') : null; };
      const before = pipLit(); en5Vfx({type:'statusFx', kind:'ctxSkill', ctxOn:'', side:'A', attUid:loyal.uid, attDefId:loyal.defId, targetUid:loyal.uid, targetDefId:loyal.defId}); const after = pipLit();
      const mk = el(foe.uid) && el(foe.uid).querySelector('.leader-mark'), rr = mk ? mk.getBoundingClientRect() : null;
      return {mine: has(mine.uid, '.leader-mark'), foe: has(foe.uid, '.leader-mark'), plain: has(plain.uid, '.leader-mark'), cls: !!(el(foe.uid) && el(foe.uid).classList.contains('is-leader')),
        tagFoe: (el(foe.uid) && el(foe.uid).querySelector('.ab-sklead') || {title: ''}).title, tagNat: has(nat.uid, '.ab-sklead'), tagMine: has(mine.uid, '.ab-sklead'), oldPill: has(foe.uid, '.sklead-tag'), size: rr ? Math.round(rr.width) : 0, before, after}; })()`);
    ok(!r.err, 'the fight opened (' + (r.err || 'ok') + ')');
    ok(r.mine && r.foe && !r.plain && r.cls, `the crown badge marks both leaders and nobody else (${JSON.stringify(r)})`);
    ok(r.size >= 20, `the badge reads at 390 px (${r.size} px wide)`);
    ok(r.tagFoe.startsWith('Skirmish Leader') && !r.tagNat && !r.tagMine && !r.oldPill, `"Skirmish Leader" only on the CPU leader that is not a natural one (${r.tagFoe}, natural ${r.tagNat}, yours ${r.tagMine})`);
    ok(r.before === true && r.after === false, `the Loyal pip goes dark the moment ctxSkill says so (${r.before} -> ${r.after})`);
    await ctx.close();
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  } finally { await b.close(); }
}
browser().catch(e=>{ fail++; console.log('  x browser part threw:', e && e.message); }).then(()=>{
  console.log(`relprep1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); });
