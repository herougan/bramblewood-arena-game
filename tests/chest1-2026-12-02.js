#!/usr/bin/env node
// 2026-12-02 (package CHEST1, owner 21:41: "do a good chest opening animation. maybe for dungeons reward"): the loot chest (FX.V.chestOpen).
//   1. files: FX.V section 10 (chestOpen / chestStop / chestState, its four cues, no filter or blend mode), the game's CHEST1 block and its three
//      callers (a daily dungeon floor won, the group dungeon's rewards window, the cosmetic pack), the Lab entry, inventory row, catalogue, CHANGELOG,
//      run-all.sh, the GIF
//   2. the built page at 390 px: the sequence runs and cleans up (no node, timer, animation or inert page left); a tap skips to the end and a
//      second closes; keys; the rarity tint and wobbles (Common 1, Legendary 4; Low 1-2); Effects None draws nothing; reduced motion is a quick
//      fade (opacity only); a real daily dungeon floor won opens the chest before the results; the group dungeon's window and the cosmetic
//      pack's card follow the chest; leaving the group dungeon mid-chest closes it with no window after
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- 1. files
const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js');
const sec = V.slice(V.indexOf('// 10. CHEST1'), V.indexOf('// Which events FX.V draws'));
ok(/\nM\.chestOpen = function\(items, o\)/.test(V) && /\nM\.chestStop = function/.test(V) && /\nM\.chestState = function/.test(V), 'FX.V has chestOpen / chestStop / chestState');
ok(['chestThud', 'chestRattle', 'chestBurst', 'lootPop'].every(k=> new RegExp('\\n  ' + k + '\\(P').test(sec)), 'its four cues, built from SoundKit.prim');
ok(sec.length > 2000 && !/filter\s*:|mix-blend-mode/.test(sec), 'section 10: no filter, no blend mode');
const blk = app.slice(app.indexOf('// CHEST1:BEGIN'), app.indexOf('// CHEST1:END'));
ok(/function chest1Items\(r\)/.test(blk) && /function chest1Play\(items\)/.test(blk) && /function chest1ForMatch\(m\)/.test(blk) && /fxLevel\(\) === 'none'/.test(blk) && /reducedMotion\(\) \? 'reduced'/.test(blk), 'the CHEST1 block: items, play (none / reduced), the daily dungeon test');
ok(/if\(!\(chest1ForMatch\(m\) && await chest1Play\(chest1ItemsOfMatch\(m\)\)\)\) await playRewardReveal\(m\);/.test(app), 'a daily dungeon floor won: the chest instead of the card reveal');
ok(/function gdRewardsClose\(\)\{[^\n]*chest1Stop\(\);/.test(app) && /chest1Play\(loot\)\.then\(\(\)=>\{ if\(GD\.floorEnd === fe && GD\.s\) gdRewardsShow\(\); \}\)/.test(app), 'the group dungeon: the chest, then its rewards window; closing stops the chest');
ok(/if\(p\.kind === 'pack' && !p\.chest1\)\{ p\.chest1 = true; chest1Play\(/.test(app) && /\.cos2-reveal, \.fxv-chest'/.test(app), 'the cosmetic pack: the chest, then the card; the reveal queue waits for a chest');
{ const man = rd('tools/effects-lab/manifest/chest1.js'), inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json'));
  ok(/id:'chest-open'/.test(man) && /chestOpen\(/.test(man), 'the Effects Lab registers chest-open');
  ok(inv.some(e=> e.id === 'chest-open' && e.lab === 'chest1.js' && e.status === 'live'), 'its inventory row'); }
// 2026-12-03 (TESTFIX25): the 12-03 packages' entries (SHAPE1 ... UIFIX4) pushed CHEST1's entry past the first 4,000 characters; it stays under its own day
ok(/package CHEST1/.test(rd('docs/effects-catalogue.md')) && /\n## 2026-12-02 Package CHEST1/.test(rd('docs/CHANGELOG.md')) && /tests\/chest1-2026-12-02\.js/.test(rd('tests/run-all.sh'))
  && /Dungeon reward chest/.test(rd('tools/effects-lab/effects-lab.js')), 'catalogue, CHANGELOG (top), run-all.sh, the Lab list');
ok(fs.existsSync(path.join(ROOT, 'docs/screens/chest1/chest-open-390.webp')), 'the clip at 390 px (WebP since AGENT2)');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// loot of a given top rarity, as the game builds it
const LOOT = `window.__loot = rar=>{ const defs = getCardDefs(), d = rar ? Object.values(defs).find(x=> x.rarity === rar && !x.test) : null; return chest1Items({gold: 90, dust: 30, cards: d ? [d.id] : []}); };`;
const NODES = `(()=>{ const r = document.querySelector('.fxv-chest'); return {open: !!r, chest: document.querySelectorAll('.fxv-chest, .fxv-chest-tok, .fxv-chest-bit').length, inert: [...document.body.children].filter(e=> e.inert).length, state: FX.V.chestState().open, timers: FX.V.chestState().timers}; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof chest1Play === 'function' && window.FX && FX.V && FX.V.chestOpen, null, {timeout: 120000});
    await pg.evaluate(LOOT); await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(800); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  try{
    const pg = await open(false);
    // a. the full run at High: it lands, wobbles, opens, the loot rises, Collect shows, then the dwell closes it and nothing is left
    const a = await pg.evaluate(async()=>{ window.__done = null; chest1Play(__loot('epic')).then(v=> window.__done = v); await new Promise(r=> setTimeout(r, 60));
      const st = FX.V.chestState(), r = document.querySelector('.fxv-chest'); window.__anims = st.anims;
      return {plan: st.plan, toks: r.querySelectorAll('.fxv-chest-tok').length, inert: [...document.body.children].filter(e=> e.inert && e !== r).length, c: r.style.getPropertyValue('--c'), want: rarityStops('epic')[0], top: !!r.querySelector('.fxv-chest-tok.is-top:last-child'), role: r.getAttribute('role') + '|' + r.getAttribute('aria-label')}; });
    ok(a.plan && a.plan.level === 'high' && a.toks === 3 && a.plan.wobbles === 2 /* 2027-01-02 (OPEN1): three taps are the beats, a strain and a crack before the burst, for every tier */ && a.plan.gates.length === 3 && a.plan.sparks <= 40 && a.plan.sparks >= 22, `High, an Epic card: 3 tokens, a strain and a crack, ${a.plan && a.plan.sparks} sparks (22-40) ${JSON.stringify(a.plan)}`);
    ok(a.c === a.want && a.top, `the leak / rays / sparks take the top rarity's colour (${a.c}, Epic ${a.want}); the Epic card rises last and glows`);
    ok(a.inert > 0 && /^dialog\|/.test(a.role) && a.role.length > 7, `a modal dialog: the page under it is inert, it has a label (${a.role})`);
    await pg.evaluate(async()=>{ for(let k = 0; k < 3; k++){ const r = document.querySelector('.fxv-chest'); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); window.dispatchEvent(new PointerEvent('pointerup')); await new Promise(r=> setTimeout(r, 40)); } for(let k = 0; k < 200; k++){ const s = FX.V.chestState(); if(!s || s.anims[0].currentTime > s.plan.burst + 80) break; await new Promise(r=> setTimeout(r, 40)); } }); // 2027-01-02 (OPEN1): the chest waits for three taps
    await pg.waitForTimeout(a.plan.settle + 450); // Collect fades in over 220 ms after the settle; timers run late on a loaded box
    const s = await pg.evaluate(()=>{ const r = document.querySelector('.fxv-chest'), go = r && r.querySelector('.fxv-chest-go'), toks = r ? [...r.querySelectorAll('.fxv-chest-tok')] : [];
      return {settled: !!(r && r.classList.contains('is-settled')), go: go ? +getComputedStyle(go).opacity : -1, focus: document.activeElement === go, toks: toks.map(t=> +getComputedStyle(t).opacity).join(','),
        lid: r ? +getComputedStyle(r.querySelector('.fxv-chest-lidopen')).opacity : -1, done: window.__done}; });
    ok(s.settled && s.go > .5 && s.focus && s.toks === '1,1,1' && s.lid === 1 && s.done === null, `settled: the lid open, every token out, Collect shown and focused, still waiting (${JSON.stringify(s)})`);
    await pg.waitForTimeout(2600 - 450 + 1000);
    const g = await pg.evaluate(NODES), gd = await pg.evaluate(()=> ({done: window.__done, idle: window.__anims.every(x=> x.playState === 'idle')}));
    ok(!g.open && g.chest === 0 && g.inert === 0 && !g.state && g.timers === 0 && gd.done === true && gd.idle, `the dwell closes it: no node, timer or running animation left, the page live again, chest1Play resolved true (${JSON.stringify([g, gd])})`);
    // b. a tap skips to the end, a second tap closes; skipped is reported
    const k = await pg.evaluate(async()=>{ let res = null; FX.V.chestOpen(__loot('rare'), {level:'high', dwell:0, labels:{collect:'Collect', skip:'Tap to skip'}}).then(v=> res = v);
      await new Promise(r=> setTimeout(r, 300)); const r = document.querySelector('.fxv-chest'); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}));
      await new Promise(r=> setTimeout(r, 80)); const st = FX.V.chestState(), toks = [...r.querySelectorAll('.fxv-chest-tok')];
      const after = {settled: r.classList.contains('is-settled'), finished: st.anims.every(x=> x.playState === 'finished'), toks: toks.map(t=> +getComputedStyle(t).opacity).join(','), timers: st.timers};
      await new Promise(r=> setTimeout(r, 300)); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); await new Promise(r=> setTimeout(r, 500));
      return {after, res, left: !!document.querySelector('.fxv-chest')}; });
    ok(k.after.settled && k.after.finished && k.after.toks === '1,1,1' && k.after.timers === 0, `a tap mid-sequence skips to the end: every beat finished, all the loot out, the sounds cancelled (${JSON.stringify(k.after)})`);
    ok(k.res && k.res.skipped === true && k.res.shown === true && !k.left, `a second tap closes it ({skipped:true}) (${JSON.stringify(k.res)})`);
    // keys: Enter skips, Escape closes; Collect closes
    const kb = await pg.evaluate(async()=>{ let res = null; FX.V.chestOpen(__loot(), {level:'high', dwell:0}).then(v=> res = v); await new Promise(r=> setTimeout(r, 200));
      document.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter', bubbles:true})); await new Promise(r=> setTimeout(r, 50)); const settled = document.querySelector('.fxv-chest').classList.contains('is-settled');
      document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true})); await new Promise(r=> setTimeout(r, 500)); const esc = !document.querySelector('.fxv-chest') && !!res;
      res = null; FX.V.chestOpen(__loot(), {level:'high', dwell:0}).then(v=> res = v); await new Promise(r=> setTimeout(r, 100)); FX.V.chestState().anims.forEach(x=> x.finish());
      await new Promise(r=> setTimeout(r, 50)); document.querySelector('.fxv-chest-go').click(); await new Promise(r=> setTimeout(r, 500)); return {settled, esc, btn: !document.querySelector('.fxv-chest') && !!res}; });
    ok(kb.settled && kb.esc && kb.btn, `Enter skips, Escape closes, Collect closes (${JSON.stringify(kb)})`);
    // c. the rarity tint and the wobbles: Common only 1, Legendary 4; Low 1-2 wobbles and 6 sparks; a new chest closes the old one
    const tint = await pg.evaluate(async()=>{ const one = async(rar, lv)=>{ FX.V.chestOpen(__loot(rar), {level:lv, dwell:0}); const st = FX.V.chestState(), r = document.querySelector('.fxv-chest');
        const o = {w: +r.dataset.wobbles, c: r.style.getPropertyValue('--c'), sparks: st.plan.sparks, beams: r.querySelectorAll('.fxv-chest-beam').length, n: document.querySelectorAll('.fxv-chest').length}; return o; };
      const out = {common: await one(null, 'high'), legend: await one('legendary', 'high'), lowL: await one('legendary', 'low'), lowC: await one(null, 'low'), med: await one('rare', 'med')}; FX.V.chestStop();
      out.want = {uncommon: rarityStops('uncommon')[0], legend: rarityStops('legendary')[0]}; out.left = document.querySelectorAll('.fxv-chest').length; return out; });
    ok(tint.common.w === 1 && tint.common.c === tint.want.uncommon && tint.legend.w === 4 && tint.legend.c === tint.want.legend && tint.legend.sparks === 40 && tint.legend.beams === 3,
      `High: Leaves and Dust only, 1 wobble in Uncommon green (Dust is the top item), Legendary 4 wobbles in gold, 40 sparks, the seam's 3 leak beams (${JSON.stringify([tint.common, tint.legend])})`);
    ok(tint.lowL.w === 2 && tint.lowC.w === 1 && tint.lowL.sparks === 6 && tint.lowL.beams === 0 && tint.med.sparks === 16 && tint.med.beams === 0, `Low: 1-2 wobbles, 6 sparks, no beams; Medium: 16 sparks (${JSON.stringify([tint.lowL, tint.lowC, tint.med])})`);
    ok([tint.common, tint.legend, tint.lowL, tint.lowC, tint.med].every(x=> x.n === 1) && tint.left === 0, 'one chest at a time; chestStop closes it');
    // d. Effects None: no chest
    await level(pg, 'none');
    const none = await pg.evaluate(async()=>{ const v = await chest1Play(__loot('epic')); return {v, n: document.querySelectorAll('.fxv-chest').length}; });
    ok(none.v === false && none.n === 0, `Effects None: chest1Play draws nothing and resolves false (${JSON.stringify(none)})`);
    await level(pg, 'high');
    // e. the daily dungeon test and its loot
    const dd = await pg.evaluate(()=>{ const d = Object.values(getCardDefs()).find(x=> x.rarity === 'superrare' && !x.test);
      const m = {mode:'conquest', dungeonOutcome:{won:true, floor:2}, conquestRewardEarned:{gold:60, dust:15}, conquestGemsEarned:4, rewardCardIds:[d.id, d.id], conquestEggDrop:'bird'};
      const it = chest1ItemsOfMatch(m); return {yes: chest1ForMatch(m), lost: chest1ForMatch({mode:'conquest', dungeonOutcome:{lost:true}}), road: chest1ForMatch({mode:'conquest'}), n: it.length, tiers: it.map(x=> x.tier).join(','), nums: it.map(x=> x.n).join(',')}; });
    ok(dd.yes && !dd.lost && !dd.road && dd.n === 5 && dd.tiers === '0,0,1,1,2' && dd.nums === '60,15,4,0,0', `a daily dungeon floor won opens a chest (not a loss, not a road fight): Leaves, Dust, Gold Leaves, the card once, the egg (${JSON.stringify(dd)})`);
    // f. a real daily dungeon floor won (Murgle Mayhem floor 1, Admin's win): the chest, then the results
    const real = await pg.evaluate(async()=>{ adminModeEnabled = true; const map = CONQUEST_MAPS.find(m=> m.id === 'mm'); if(!map) return {err:'no mm'};
      FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, n])=>{ for(let i = 0; i < n; i++) unlockCardForPlayer(id, 'test'); }); // the deck's cards owned (as the vfx tests)
      try{ const s = loadDungeonTickets(); s.n = 3; saveDungeonTickets(s); }catch(e){}
      try{ saveEnergyState({current:60, lastRegenAt:Date.now()}); }catch(e){}
      startConquestMatch('mm', map.nodes[0].key); await new Promise(r=> setTimeout(r, 2600)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600));
      if(!matchState) return {err:'no match'}; adminAutoWin(); let chest = null;
      for(let i = 0; i < 100 && !chest; i++){ await new Promise(r=> setTimeout(r, 100)); const r = document.querySelector('.fxv-chest'); if(r) chest = {toks: r.querySelectorAll('.fxv-chest-tok').length, results: !!document.querySelector('.winloss-overlay')}; }
      if(!chest) return {err:'no chest', over: matchState && matchState.over, dout: matchState && matchState.dungeonOutcome};
      for(let k = 0; k < 3; k++){ const r = document.querySelector('.fxv-chest'); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); window.dispatchEvent(new PointerEvent('pointerup')); await new Promise(r=> setTimeout(r, 40)); } for(let k = 0; k < 200; k++){ const s = FX.V.chestState(); if(!s || s.anims[0].currentTime > s.plan.burst + 80) break; await new Promise(r=> setTimeout(r, 40)); } /* 2027-01-02 (OPEN1): three taps open it, the next skips, the next closes */ document.querySelector('.fxv-chest').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); await new Promise(r=> setTimeout(r, 400));
      document.querySelector('.fxv-chest').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}));
      let wl = false; for(let i = 0; i < 40 && !wl; i++){ await new Promise(r=> setTimeout(r, 100)); wl = !!document.querySelector('.winloss-overlay'); }
      return {chest, wl, gone: !document.querySelector('.fxv-chest'), dout: matchState && matchState.dungeonOutcome}; });
    ok(real.chest && real.chest.toks >= 1 && !real.chest.results && real.wl && real.gone, `a real daily dungeon floor won: the chest opens first (${real.chest && real.chest.toks} items), the results after it closes (${JSON.stringify(real)})`);
    await pg.evaluate(()=>{ try{ endMatch(); }catch(e){} adminModeEnabled = false; });
    // g. the group dungeon: the chest, then its rewards window; leaving mid-chest leaves no window behind
    const gdr = await pg.evaluate(async()=>{ GD.typeId = 'hollow'; GD.s = {isHost:true, nextFloor(){}, leave(){}}; GD.floorEnd = {result:'won', idx:0, pay:{gold:50, dust:20, rank:'A'}};
      gdRewardsShow(); await new Promise(r=> setTimeout(r, 100)); const first = {chest: !!document.querySelector('.fxv-chest'), win: !!document.querySelector('.gd-rw-overlay')};
      FX.V.chestState().anims.forEach(x=> x.finish()); await new Promise(r=> setTimeout(r, 30)); document.querySelector('.fxv-chest-go').click();
      let win = false; for(let i = 0; i < 20 && !win; i++){ await new Promise(r=> setTimeout(r, 100)); win = !!document.querySelector('.gd-rw-overlay'); }
      gdRewardsClose(); GD.floorEnd = {result:'won', idx:0, pay:{gold:10, dust:0}}; gdRewardsShow(); await new Promise(r=> setTimeout(r, 100)); const second = !!document.querySelector('.fxv-chest');
      GD.s = null; gdRewardsClose(); await new Promise(r=> setTimeout(r, 400));
      const out = {first, win, second, after: {chest: !!document.querySelector('.fxv-chest'), win: !!document.querySelector('.gd-rw-overlay'), inert: [...document.body.children].filter(e=> e.inert).length}}; GD.floorEnd = null; return out; });
    ok(gdr.first.chest && !gdr.first.win && gdr.win, `the group dungeon: the chest first, its rewards window after Collect (${JSON.stringify(gdr)})`);
    ok(gdr.second && !gdr.after.chest && !gdr.after.win && gdr.after.inert === 0, 'leaving the group dungeon mid-chest closes it, no window follows, the page is live');
    // h. the cosmetic pack: the chest, then the item's card
    const cos = await pg.evaluate(async()=>{ const it = BramblewoodCosmetics.items().find(x=> x.category === 'avatar' && x.rarity === 'rare') || BramblewoodCosmetics.items()[0];
      cos2Reveal({id: it.id, kind:'pack'}); await new Promise(r=> setTimeout(r, 100)); const r = document.querySelector('.fxv-chest');
      const first = {chest: !!r, card: !!document.querySelector('.cos2-reveal'), c: r && r.style.getPropertyValue('--c'), want: rarityStops(it.rarity)[0]};
      for(let k = 0; k < 3; k++){ r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); window.dispatchEvent(new PointerEvent('pointerup')); await new Promise(r=> setTimeout(r, 60)); } // 2027-01-02 (OPEN1): three taps
      let card = false; for(let i = 0; i < 20 && !card; i++){ await new Promise(r=> setTimeout(r, 100)); card = !!document.querySelector('.cos2-reveal'); }
      const name = card && document.querySelector('.cos2-reveal').textContent.includes(it.name); const ok2 = document.querySelector('.cos2-reveal [data-act="ok"]'); if(ok2) ok2.click();
      return {first, card, name, closed: !document.querySelector('.cos2-reveal')}; });
    ok(cos.first.chest && !cos.first.card && cos.first.c === cos.first.want && cos.card && cos.name && cos.closed, `the cosmetic pack: the chest in the item's rarity colour, then the item's card (${JSON.stringify(cos)})`);
    await pg.close();
    // i. reduced motion: a quick fade, opacity only, opened from the start
    const rm = await open(true);
    const red = await rm.evaluate(async()=>{ let done = null; chest1Play(__loot('legendary')).then(v=> done = v); await new Promise(r=> setTimeout(r, 40)); const st = FX.V.chestState(), r = document.querySelector('.fxv-chest');
      const props = new Set(); st.anims.forEach(x=> x.effect.getKeyframes().forEach(k=> Object.keys(k).forEach(p=> { if(!['offset', 'easing', 'composite', 'computedOffset'].includes(p)) props.add(p); })));
      const lid = +getComputedStyle(r.querySelector('.fxv-chest-lidopen')).opacity, shut = +getComputedStyle(r.querySelector('.fxv-chest-lid')).opacity;
      await new Promise(r=> setTimeout(r, 650)); const toks = [...r.querySelectorAll('.fxv-chest-tok')].map(t=> +getComputedStyle(t).opacity).join(','), go = +getComputedStyle(r.querySelector('.fxv-chest-go')).opacity;
      await new Promise(r=> setTimeout(r, 2200)); return {level: st.plan.level, settle: st.plan.settle, props: [...props].join(','), lid, shut, toks, go, bits: r.querySelectorAll('.fxv-chest-bit').length, done, left: !!document.querySelector('.fxv-chest')}; });
    ok(red.level === 'reduced' && red.props === 'opacity' && red.lid === 1 && red.shut === 0 && red.bits === 0 && red.settle <= 500, `reduced motion: open from the start, only opacity animates, no sparks, settled by 0.5 s (${JSON.stringify(red)})`);
    ok(red.toks === '1,1,1' && red.go > .5 && red.done === true && !red.left, 'reduced motion: the loot and Collect show, then it closes by itself');
    await rm.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`chest1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
