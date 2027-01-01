#!/usr/bin/env node
// 2026-12-30 (package EXLOOK2, owner 12-27 21:45 A11 "taking screenshots of every page and subpage"): every page and sub-page of the Expedition at 390 and 1366,
// each put there by a seeded run walked by the model's own bots (no clicking through), then one labelled contact sheet a width (exlook_sheet.py).
//   bash tools/pipeline/locked.sh --class ui node tools/rogue/exlook.js --out DIR [--root BUILT_PAGE_DIR] [--only REGEX] [--widths 390,1366] [--lang de]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const REPO = path.join(__dirname, '..', '..'), ROOT = path.resolve(arg('root', REPO)), OUT = path.resolve(arg('out', path.join(REPO, 'tests/out/exlook'))), ONLY = new RegExp(arg('only', '.')), LANG = arg('lang', ''), WIDTHS = arg('widths', '390,1366').split(',').map(Number);
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/node22/lib/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const INIT = `localStorage.setItem('bramblewood_ex_tut_v1','{"seen":{},"off":1}'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_arena_tutorial_done','1');
  localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','g-initiative']));`;
// In the page: a run walked to the first stop pred takes (its fights won 2 in 3, so a third win and a lost heart come by), then saved and drawn.
const LIB = ()=>{
  window.exSeek = (pred, o)=>{ o = o || {}; const R = BramblewoodRogue, ctx = expeditionCtx(), day = dungeonDayIndex(), facts = {turns: 7, alive: 4, lost: 0, kills: 6, firstKill: 1, hqLost: 3, played: 8};
    for(let s = 0; s < 40; s++){ const run = R.newRun('look' + (o.seed || '') + s, null, Date.now(), R.LOOP_V, o.day == null ? day : o.day, o.wilds ? {mode: 'wilds', step: o.step | 0} : {}); // EXMODES: o.wilds
      for(let g = 0; g < 900 && !run.over; g++){ if(!run.twin && pred(run, run.pending)) return run; const p = run.pending;
        if(p.k === 'fight') R.fightDone(ctx, run, o.lose ? false : o.win || o.wilds ? true : (g % 3 !== 1), Math.max(9, run.hp - 7), Date.now(), facts); else if(!R.botAnswer(ctx, run, 3)) break; }
      if(run.over && pred(run, null)) return run; }
    return null; };
  window.exPut = (run, view, map)=>{ if(!run) return false; if(typeof expMapOpen !== 'undefined') expMapOpen = !!map; document.querySelectorAll('.ex8-coin, .ex8-fan, .ex8-fade, .modal-overlay').forEach(x=> x.remove()); expeditionUpdate(s=>{ s.run = run; return true; }); return exOpen(view || 'play'); };
  window.exOpen = view=>{ expView = view; expSelect = null; expArmyOpen = false; expShopSeen = ''; if(typeof expSwap !== 'undefined') expSwap = null; homeGo('play', 'expedition'); return true; };
  window.exRich = ()=>{ const P = BramblewoodExProgress, p = expProgressLoad(null); for(let i = 0; i < 9; i++) P.apply(p, {id: 'h' + i, day: dungeonDayIndex() - i, at: Date.now() - i * 864e5, leader: ['wandering-traveller', 'gold-throat-elder', 'yeti-chieftain'][i % 3], twist: 'plenty', over: i % 4 ? 'fell' : 'cleared', finished: 1, cleared: i % 4 ? 0 : 1, wins: [10, 4, 6, 2, 10, 7, 3, 5, 10][i], losses: 3, draws: 1, hearts: 0, goals: 2, missions: 3, artefacts: 4, army: 14, bossWon: 1}, {day: dungeonDayIndex() - i}); localStorage.setItem(P.KEY, JSON.stringify(p)); return true; };
  window.exOver = async w=>{ const m = matchState; m.players[w === 1 ? 2 : 1].hq.shield = 0; m.players[w === 1 ? 2 : 1].hq.hp = 0; m.forcedWinner = w; await resolveRound({manual: true, run: ()=> true}); return true; };
};
// [name, code in the page: falsy = this build has no such page, ms to wait]
const PAGES = [
  ['01 title, first visit', `exOpen('front')`],
  ['02 leader', `exRich() && exPut(exSeek((r, p)=> p && p.k === 'leader'))`],
  ['03 start cards', `exPut(exSeek((r, p)=> p && p.k === 'start'))`],
  ['04 path map, first', `exPut(exSeek((r, p)=> p && p.k === 'way')) `],
  ['05 path map, later', `(()=>{ const r = exSeek((r, p)=> p && p.k === 'shop' && r.round === 4 && r.relics.length); if(typeof expMapOpen === 'undefined') return false; return exPut(r, 'play', true); })()`],
  ['06 path map, boss next', `(()=>{ const r = exSeek((r, p)=> p && p.k === 'shop' && p.next); if(typeof expMapOpen === 'undefined') return false; return exPut(r, 'play', true); })()`],
  ['06b path map, a stop marked', `(()=>{ const r = exSeek((r, p)=> p && p.k === 'shop' && r.round === 3); if(typeof expMapOpen === 'undefined') return false; exPut(r, 'play', true); document.querySelector('.ex8-n.go').classList.add('sel'); return true; })()`],
  ['06c path map, legend', `(()=>{ if(typeof expLegend === 'undefined') return false; expLegend(true); return true; })()`],
  ['07 fight start', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'fight' && r.round === 3))`],
  ['08 boss start', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'boss'))`],
  ['09 match', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'fight' && r.round === 3)) && startExpeditionFight()`, 2500],
  ['10 result, won', `exOver(1)`, 1800, 1],
  ['11 result, lost', `(async ()=>{ matchState = null; try{ clearResumeSnapshot(); }catch(e){} document.querySelectorAll('.winloss-overlay').forEach(x=> x.remove()); exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'fight' && r.round === 2)); startExpeditionFight(); await new Promise(r=> setTimeout(r, 1500)); return exOver(2); })()`, 1800, 1],
  ['12 reward, a card', `exPut(exSeek((r, p)=> p && p.k === 'steps' && p.steps[0].t === 'card' && r.wins === 2))`],
  ['13 reward, swap', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'steps' && p.steps[0].t === 'card' && r.wins === 2)); const b = document.querySelector('[data-ex="take"]'); if(b) b.click(); return !!b; })()`],
  ['14 artefact pick', `exPut(exSeek((r, p)=> p && p.k === 'steps' && p.steps[0].t === 'relic'))`],
  ['15 artefact taken', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'steps' && p.steps[0].t === 'relic')); document.querySelector('.ex-line[data-ex="choose"]').click(); return true; })()`, 700],
  ['15b copies to choose', `(()=>{ const r = exSeek((r, p)=> p && p.k === 'shop' && r.round === 3); if(!R5.twinIds) return false; R5.gainArt(expeditionCtx(), r, 'twinFigurine'); return exPut(r); })()`],
  ['16 shop', `exPut(exSeek((r, p)=> p && p.k === 'shop' && r.round === 3 && r.shells > 5)) && (document.querySelector('.ex7-splash') || {remove(){}}).remove() === undefined`],
  ['17 shop, system done', `exPut(exSeek((r, p)=> p && p.k === 'shop' && p.used && r.round > 3)) && (document.querySelector('.ex7-splash') || {remove(){}}).remove() === undefined`],
  ['18 shop, trim', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'shop' && r.round > 3 && R5.shopView(expeditionCtx(), r).items.some(x=> x.t === 'trim' && x.ok))); const b = document.querySelector('[data-ex="trim"]'); if(b) b.click(); return !!b; })()`],
  ['19 laboratory', `exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'lab'))`],
  ['20 forge', `exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'forge'))`],
  ['21 altar', `exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'altar'))`],
  ['22 temple', `exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'temple'))`],
  ['23 campfire', `exPut(exSeek((r, p)=> p && p.k === 'camp'))`],
  ['24 choose a card', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'act' && p.o.some(o=> R5.OPT[o.id] && R5.OPT[o.id].need && R5.optOk(expeditionCtx(), r, o)))); if(typeof expPick !== 'undefined'){ const x = expPowerOpts(expeditionLoad().run).find(x=> x.ok && expNeed(expeditionLoad().run, x.o) === 1); document.querySelector('[data-ex="mark"][data-v="' + x.key + '"]').click(); document.querySelector('[data-ex="markcard"]').click(); return true; } const p = expeditionLoad().run.pending, i = p.o.findIndex(o=> R5.OPT[o.id] && R5.OPT[o.id].need); const b = document.querySelector('[data-ex="opt"][data-v="' + i + '"]'); if(b) b.click(); return !!b; })()`],
  ['25 army drawer', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'shop' && r.round > 4 && r.relics.length > 1)); (document.querySelector('.ex7-splash') || {remove(){}}).remove(); document.querySelector('[data-ex="army"]').click(); return true; })()`],
  ['26 settings', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'shop' && r.round === 3)); (document.querySelector('.ex7-splash') || {remove(){}}).remove(); const b = document.querySelector('[data-ex="settings"]'); if(b) b.click(); return !!b; })()`],
  ['27 give up', `(()=>{ const b = document.querySelector('[data-s="give"]'); if(b) b.click(); return !!b; })()`, 500, 1],
  ['28 title, run waiting', `(()=>{ document.querySelectorAll('.bw-dialog, dialog').forEach(x=> x.remove()); return exPut(exSeek((r, p)=> p && p.k === 'shop' && r.round === 3), 'front'); })()`],
  ['29 title, run of another day', `exPut(exSeek((r, p)=> p && p.k === 'shop' && r.round === 3, {day: dungeonDayIndex() - 1}), 'front')`],
  ['30 ten wins', `exPut(exSeek((r, p)=> p && p.k === 'end', {win: 1}))`],
  ['31 run end, fell', `exPut(exSeek((r)=> r.over === 'fell' && r.wins > 1))`],
  ['32 run end, won', `(()=>{ const r = exSeek((r, p)=> p && p.k === 'end', {win: 1, seed: 'c'}); R5.choose(expeditionCtx(), r, {pick: 'rest'}, Date.now()); return exPut(r); })()`],
  ['33 history', `exOpen('history')`], ['34 trail tree', `exOpen('tree')`], ['35 unlocks', `exOpen('unlocks')`], ['36 profile', `exOpen('profile')`, 900], ['37 wardrobe', `exOpen('card')`, 900],
  // EXMODES (2027-01-01): the choice of mode and the Wilds
  ['50 home, two modes', `(()=>{ expeditionUpdate(s=>{ s.meta.n.runs = 3; s.run = null; return true; }); return exOpen('front'); })()`],
  ['51 home, a Wilds run waiting', `exPut(exSeek((r, p)=> p && p.k === 'map' && r.act === 2, {wilds: 1}), 'front')`],
  ['52 wilds, start', `(()=>{ expeditionUpdate(s=>{ s.meta.n.step = 3; return true; }); return exPut(exSeek((r, p)=> p && p.k === 'leader', {wilds: 1, step: 2})); })()`],
  ['53 wilds, map', `exPut(exSeek((r, p)=> p && p.k === 'map', {wilds: 1}))`],
  ['54 wilds, map later', `exPut(exSeek((r, p)=> p && p.k === 'map' && r.act === 2 && r.row === 2, {wilds: 1}))`],
  ['55 wilds, a stop marked', `(()=>{ document.querySelector('.ex8-n.go').classList.add('sel'); return true; })()`],
  ['56 wilds, legend', `(()=>{ document.querySelector('.ex8-n.sel').classList.remove('sel'); expLegend(true); return true; })()`],
  ['57 wilds, fight', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'fight', {wilds: 1}))`],
  ['58 wilds, elite', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'elite', {wilds: 1}))`],
  ['59 wilds, boss', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'boss' && r.act === 2, {wilds: 1}))`],
  ['60 wilds, boss match', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'boss' && r.act === 2, {wilds: 1})) && startExpeditionFight()`, 2500],
  ['61 wilds, result', `exOver(1)`, 1800, 1],
  ['62 wilds, event', `exPut(exSeek((r, p)=> p && p.k === 'event' && p.id === 'bees', {wilds: 1}))`],
  ['63 wilds, camp', `exPut(exSeek((r, p)=> p && p.k === 'camp' && r.hp < r.maxHp - 9, {wilds: 1}))`],
  ['64 wilds, Peddler', `exPut(exSeek((r, p)=> p && p.k === 'shop' && r.shells > 5, {wilds: 1}))`],
  ['65 wilds, power', `exPut(exSeek((r, p)=> p && p.k === 'act', {wilds: 1}))`],
  ['66 wilds, drawer', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'map' && r.relics.length > 2, {wilds: 1})); document.querySelector('[data-ex="army"]').click(); return true; })()`],
  ['67 wilds, end won', `exPut(exSeek((r)=> r.over === 'cleared', {wilds: 1}))`],
  ['68 wilds, end fell', `(()=>{ const r = exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'elite' && r.act === 2, {wilds: 1}); R5.fightDone(expeditionCtx(), r, false, 0, Date.now(), null); return exPut(r); })()`],
  ['69 profile, both modes', `(()=>{ expeditionUpdate(s=>{ s.meta.modes = {rivals: {begun: 9, ended: 7, won: 1, again: 5, last: 1, at: {r5: 3, r8: 2, r3: 1}}, wilds: {begun: 6, ended: 5, won: 1, again: 3, last: 1, at: {'a1-boss': 2, 'a2-elite': 1, 'a2-boss': 1}}}; return true; }); return exOpen('profile'); })()`, 900],
  // EXLUPUS1 (2027-01-01): the Curse of Lupus, the sky, the road, the wild good
  ['70 curse', `exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'moon'))`],
  ['71 curse, a card marked', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'moon' && p.o.some(o=> o.id === 'lupusDebt'))); document.querySelector('[data-ex="mark"][data-v="' + expPowerOpts(expeditionLoad().run).find(x=> x.o.id === 'lupusDebt').key + '"]').click(); document.querySelector('[data-ex="markcard"]').click(); return true; })()`],
  ['72 road, a meeting', `exPut(exSeek((r, p)=> p && p.k === 'event' && p.id === 'packman'))`],
  ['73 road, a stray', `exPut(exSeek((r, p)=> p && p.k === 'event' && p.id === 'stray'))`],
  ['74 army with a curse', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'shop' && Object.values(r.patches).some(x=> x.enh && x.enh.lupus))); document.querySelector('[data-ex="army"]').click(); return true; })()`],
  ['75 a match under a sky', `exPut(exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'fight' && p.sky === 'rain'))`],
  ['76 wilds, curse', `exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'moon', {wilds: 1}))`],
  ['77 curse, the scene', `(()=>{ exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'moon' && p.o.some(o=> o.id === 'lupusDebt'))); document.querySelector('[data-ex="mark"][data-v="' + expPowerOpts(expeditionLoad().run).find(x=> x.o.id === 'lupusDebt').key + '"]').click(); document.querySelector('[data-ex="markcard"]').click(); document.querySelector('[data-ex="takeopt"]').click(); return true; })()`, 420, 2],
  ['78 curse, the wolf', `(()=>{ document.querySelectorAll('.ex9').forEach(x=> x.click()); exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'moon' && p.o.some(o=> o.id === 'lupusDebt'), {seed: 'b'})); document.querySelector('[data-ex="mark"][data-v="' + expPowerOpts(expeditionLoad().run).find(x=> x.o.id === 'lupusDebt').key + '"]').click(); document.querySelector('[data-ex="markcard"]').click(); document.querySelector('[data-ex="takeopt"]').click(); return true; })()`, 860, 2],
  ...[140, 430, 560, 1100].map((ms, i)=> ['79' + 'abcd'[i] + ' match, the turning', `(async ()=>{ const r = exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'fight' && r.round === 3), id = Object.keys(r.army).sort()[0]; r.patches[id] = {atk: 0, hp: 0, add: {}, enh: {lupus: 6}}; exPut(r); startExpeditionFight(); await new Promise(z=> setTimeout(z, 2600)); const m = matchState, did = Object.keys(getCardDefs()).find(k=> k.startsWith(id + '~rg10') && (getCardDefs()[k].effects || {}).lupus);
    ['left', 'center', 'right'].forEach(s=> m.engine.debugSpawnCard(m.players, m.sideOf, 1, did, s, m.stats, [])); renderPlay(); await new Promise(z=> setTimeout(z, 900)); m.players[1].row.center[0].hp = 0; const ev = []; m.engine.removeDeadCards(m.players, m.sideOf, {}, m.stats, ev); renderPlay(); renderVfxForEvent(ev.find(x=> x.kind === 'lupus')); return true; })()`, ms, 2]),
  // with motion: the coin, the fanfare, the way into a power
  ['38 coin flip', `(()=>{ const r = exSeek((r, p)=> p && p.k === 'fight' && p.kind === 'fight' && r.round === 3); if(typeof expCoinFlip === 'undefined') return false; exPut(r); expCoinFlip(expeditionLoad().run, ()=>{}); return true; })()`, 1400, 2],
  ['39 fanfare', `(()=>{ if(typeof expFanfare === 'undefined') return false; exPut(exSeek((r, p)=> p && p.k === 'steps' && p.steps[0].t === 'relic')); document.querySelector('.ex-line[data-ex="choose"]').click(); return true; })()`, 700, 2],
  ['40 into a power', `(()=>{ if(typeof expAfterDraw === 'undefined') return false; exPut(exSeek((r, p)=> p && p.k === 'shop' && r.round === 3)); setTimeout(()=> exPut(exSeek((r, p)=> p && p.k === 'act' && p.a === 'lab')), 500); return true; })()`, 900, 2],
];
(async ()=>{
  fs.mkdirSync(OUT, {recursive: true});
  const srv = http.createServer((q, s)=>{ const rel = decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'); let f = path.join(ROOT, rel); if(!fs.existsSync(f)) f = path.join(REPO, rel);
    fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const b = await pw().chromium.launch({executablePath: EXE}); let bad = 0;
  for(const w of WIDTHS){
    const pg = await b.newPage({viewport: {width: w, height: w < 600 ? 844 : 768}, reducedMotion: 'reduce', hasTouch: w < 600}); pg.on('pageerror', e=> console.log('  page error', String(e).slice(0, 200)));
    await pg.addInitScript(INIT + (LANG ? `localStorage.setItem('bramblewood_lang_v1', '${LANG}');` : '')); await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await pg.waitForTimeout(1500); await pg.evaluate(LIB); await pg.evaluate(()=>{ window.R5 = BramblewoodRogue; });
    await pg.evaluate(()=> homeGo('play', 'expedition')); await pg.waitForTimeout(700);
    for(const [name, js, wait, keep] of PAGES){ if(!ONLY.test(name)) continue;
      try{ await pg.emulateMedia({reducedMotion: keep === 2 ? 'no-preference' : 'reduce'}); if(keep !== 1) await pg.evaluate(()=>{ if(matchState){ matchState = null; try{ clearResumeSnapshot(); }catch(e){} document.querySelectorAll('.winloss-overlay').forEach(x=> x.remove()); currentTab = 'play'; renderPlay(); } });
        const ok = await pg.evaluate(js); if(!ok){ console.log(w, name, '- not in this build (on screen: ' + await pg.evaluate(()=>{ const e = document.querySelector('#playSubBody .ex'); return e ? e.dataset.screen + ' ' + e.innerText.replace(/\s+/g, ' ').slice(0, 160) : 'none'; }) + ')'); continue; }
        await pg.waitForTimeout(wait || 350); await pg.evaluate(()=> window.scrollTo(0, 0)); await pg.screenshot({path: path.join(OUT, w + '-' + name.replace(/[^a-z0-9]+/gi, '-') + '.png')});
      }catch(e){ bad++; console.log(w, name, '! ' + String(e).split('\n')[0].slice(0, 220)); } }
    await pg.close(); }
  await b.close(); srv.close(); console.log('pictures in ' + OUT + (bad ? ', ' + bad + ' failed' : '')); process.exit(bad ? 1 : 0);
})();
