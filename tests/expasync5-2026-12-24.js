#!/usr/bin/env node
// 2026-12-24 (packages EXPASYNC4 + EXPASYNC5L; owner 12-24 16:17 "test ... the expedition gameplay until it works", 17:09 items 8b-9): the v 4 Expedition
// played through the built page's own screens. Run 1: the main menu's Expedition box, the home (twist, "Changes in", first-play x2, Level), the leader
// pick (one open, the rest black with their tasks), 3 of 6 Commons onto the leader's 9, a real match (Auto-play) whose setup is checked (Level 10 copies,
// the leader on its button, the foe's copies apart, both brambles at the round's Health, no level badge), forced results after it, pick or pass, the
// round's activity, Merge, the boss and its goals, the fall, the end (XP, first-play x2, the 2nd leader unlocked). Run 2: the 2nd leader is offered and
// taken, a draw costs nothing, 10 wins, Rest here, the clear; the history lists both runs. No main-game currency moves; no overlapping controls.
// Shots: EX5_SHOTS=<dir> writes PNGs of each screen (docs/screens/expasync5 keeps them as WebP).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } return !!c; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const SPLASH = "localStorage.setItem('bramblewood_ex_tut_v1','{\"seen\":{},\"off\":1}'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
// 2026-12-31 (VILLAGE2): the menu this test reads is Settings > Main menu > List now; the village has tests/village2-2026-12-31.js
const DONE = "localStorage.setItem('bramblewood_main_menu','list'); localStorage.setItem('bramblewood_arena_tutorial_done','1');";
const KEY = 'bramblewood_expedition_v1', PKEY = 'bramblewood_exprogress_v1';
const OVERLAPS = `(()=>{ const els = [...document.querySelectorAll('#playSubBody button, #playSubBody .ex-pill, #playSubBody .ex-chip, #playSubBody .ex4-ms')].filter(e=>{ const r = e.getBoundingClientRect(); if(e.classList.contains('ex8-foot') && document.getElementById('playSubBody').scrollHeight > innerHeight + 1) return false; /* EXLOOK2: the main button stays at the bottom, the page scrolls under it */ return r.width > 0 && r.height > 0; });
  const bad = []; for(let i = 0; i < els.length; i++) for(let j = i + 1; j < els.length; j++){ const a = els[i], b = els[j]; if(a.contains(b) || b.contains(a)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if(w > 2 && h > 2) bad.push((a.className || a.tagName) + ' x ' + (b.className || b.tagName) + ' ' + Math.round(w) + 'x' + Math.round(h)); }
  const wide = document.documentElement.scrollWidth > innerWidth + 1; return {bad, wide}; })()`;
const WIDTHS = (process.env.EX5_WIDTHS || '390,1366').split(',').map(Number);
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await pw().chromium.launch({executablePath: EXE});
  const shot = process.env.EX5_SHOTS; if(shot) fs.mkdirSync(shot, {recursive: true});
  for(const w of WIDTHS){
    const errs = [], pg = await b.newPage({viewport: {width: w, height: 860}, reducedMotion: 'reduce'}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SPLASH + DONE); await pg.goto(url); await pg.waitForTimeout(1500);
    const scr = ()=> pg.evaluate(()=> (document.querySelector('#playSubBody .ex') || {dataset: {}}).dataset.screen || null);
    const save = ()=> pg.evaluate(k=> JSON.parse(localStorage.getItem(k) || 'null'), KEY);
    const prog = ()=> pg.evaluate(k=> JSON.parse(localStorage.getItem(k) || 'null'), PKEY);
    const click = async sel=>{ await pg.locator(sel).first().click(); await pg.waitForTimeout(150); };
    const shots = new Set();
    const look = async name=>{ if(shots.has(name)) return; shots.add(name); const o = await pg.evaluate(OVERLAPS);
      ok(o.bad.length === 0 && !o.wide, w + ' px ' + name + ': no overlapping controls, no sideways scroll ' + JSON.stringify(o.bad.slice(0, 3)) + (o.wide ? ' wide' : ''));
      ok(await pg.evaluate(()=> [...document.querySelectorAll('#playSubBody .levelbadge, #playSubBody .eng28-later-row')].filter(e=> e.offsetParent).length) === 0, w + ' px ' + name + ': no card level shown');
      ok(await pg.evaluate(()=> [...document.querySelectorAll('#playSubBody .ex-th')].filter(e=> e.offsetParent && !e.closest('.ex5-cell, .ex4-rec')).every(e=>{ const u = e.querySelector('u'); return u && u.textContent && u.getBoundingClientRect().height > 8; })), w + ' px ' + name + ': every card thumbnail is named');
      if(shot) await pg.screenshot({path: path.join(shot, name + '-' + w + '.png')}); };
    const wallet = await pg.evaluate(()=> JSON.stringify(myCurrencies));
    // ---- the main menu's box opens the Expedition home
    await pg.evaluate(()=> renderHome()); await pg.waitForFunction(()=>{ const a = document.querySelector('#homeAscendBtn'); return !a || /Changes in/.test(a.innerText); }, null, {timeout: 20000}).catch(()=>{}); /* 2027-01-01 (TESTDEBT18): the day's line follows the Expedition's rules, which come after the first screen (OPT21) */
    const box = await pg.evaluate(()=>{ const a = document.querySelector('#homeAscendBtn'); return a ? a.innerText : null; });
    if(box != null){ ok(/Expedition/.test(box) && !/Ascend/.test(box) && /Changes in/.test(box), w + ' px: the menu box is the Expedition with the day\'s line (' + box.replace(/\n/g, ' / ') + ')'); await click('#homeAscendBtn'); await pg.waitForTimeout(500); }
    else await pg.evaluate(()=>{ expView = 'front'; homeGo('play', 'expedition'); });
    await pg.waitForTimeout(400);
    ok(await scr() === 'front', w + ' px: the box opens the Expedition home');
    const home = await pg.locator('#playSubBody .ex').innerText(); // EXLOOK2: the twist hangs above the panel
    ok(/Changes in \d+h \d+m/.test(home) && /double XP/i.test(home) && /Level 1/.test(home) && /Start a run/.test(home), w + ' px: home: the twist and when it changes, the first-play x2, the Level, Start a run');
    ok(await pg.locator('#playSubBody [data-ex="new"]').count() === 1 && await pg.locator('#playSubBody [data-ex="daily"], #playSubBody .ex-thumbs').count() === 0, w + ' px: home: one Start, no deck list, no daily');
    const tree = await pg.evaluate(()=>{ const vis = sel=>{ const e = document.querySelector(sel); if(!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }; // fixed bars have no offsetParent
      return {bar: vis('.topbar-wrap'), me: vis('#playSubBody .ex-head [data-ex="profile"]'), nav: vis('#nav3Tabs'), tabs: vis('#pageBackBar .pb-shortcuts'), energy: vis('#energyPill'), menu: !!document.querySelector('#playSubBody .ex4-top [data-ex="menu"][aria-label]'), info: (document.querySelector('#playSubBody .ex-head [data-ex="settings"]') || {title: ''}).title,
        buttons: [...document.querySelectorAll('#playSubBody .ex4-home button')].map(b=> b.dataset.ex)}; });
    ok(!tree.nav && !tree.tabs && !tree.energy && !tree.bar && tree.me && tree.menu && /Settings/.test(tree.info || '') && JSON.stringify(tree.buttons) === '["tree","new"]' /* EXPASYNC5L-2: "tree" is the Level bar itself */, w + ' px: the Expedition is its own tree: no bar, rail, Play tabs or Energy; the title logo and ⓘ above; Start a run is the home\'s one button (' + JSON.stringify(tree) + ')');
    await look('home');
    // ---- run 1
    await click('[data-ex="new"]'); await pg.waitForTimeout(300);
    ok(await scr() === 'leader', w + ' px: Start a run opens the leader pick');
    let s = await save(); ok(s.run && s.run.v === 4 && s.run.pending.k === 'leader' && s.run.pending.o.length === 1 && s.run.pending.o[0] === 'wandering-traveller', w + ' px: a new player is offered the Wandering Traveller alone (' + (s.run && s.run.pending.o) + ')');
    ok(await pg.locator('.ex4-lead.locked').count() === 3 && /Finish 1 runs?/.test(await pg.locator('.ex4-lead.locked').first().innerText()), w + ' px: three black slots with their tasks, no card shown');
    const lb = await pg.evaluate(()=>{ const base = BramblewoodRogue.LEADER_BASE['wandering-traveller'] || {}, th = [...document.querySelectorAll('#playSubBody .ex4-base .ex-th')], row = document.querySelector('.ex4-leads'), cols = [...document.querySelectorAll('.ex4-lead')].map(e=> e.getBoundingClientRect());
      return {want: Object.keys(base).sort(), got: th.map(e=> (e.dataset.defid || '').replace(/~rg10~ex$/, '')), pops: th.every(e=> /~rg10~ex$/.test(e.dataset.defid || '')), oneRow: cols.every(r=> Math.abs(r.top - cols[0].top) < 2)}; });
    ok(lb.want.length && JSON.stringify(lb.got) === JSON.stringify(lb.want) && lb.pops, w + ' px: the leader pick shows the leader\'s own base, each card its Level 10 copy (' + lb.got.join(',') + ')');
    ok(lb.oneRow || w < 560, w + ' px: the four leader columns sit in one row (two by two on a phone)');
    const lt = await pg.evaluate(()=>{ const t = document.querySelector('.ex4-lead:not(.locked) .card-tile'), d = t && getCardDefs()[t.dataset.defid], r = document.querySelector('.ex4-lead:not(.locked) .ex-rar').getBoundingClientRect(), c = t.getBoundingClientRect();
      const chips = [...document.querySelectorAll('.ex4-lead:not(.locked) .card-tile *')].map(e=> e.getBoundingClientRect()).filter(b=> b.width > 0 && b.bottom > c.bottom - 1);
      return {id: t && t.dataset.defid, atk: d && d.attack, hp: d && d.health, txt: t.innerText.replace(/\s+/g, ' '), clear: chips.every(b=> b.bottom <= r.top + 1)}; });
    ok(/^wandering-traveller~rg10~ex$/.test(lt.id) && lt.atk === 3 && lt.hp === 10 && /\b3\b/.test(lt.txt) && /\b10\b/.test(lt.txt), w + ' px: the Traveller\'s tile is its Level 10 form, 3/10 (' + JSON.stringify(lt) + ')');
    ok(lt.clear, w + ' px: the card\'s chip row clears the Mastery line');
    await look('leader');
    await click('[data-ex="lead"]'); ok(await scr() === 'start', w + ' px: the leader taken, the start cards');
    s = await save(); ok(Object.values(s.run.army).reduce((a, c)=> a + c, 0) === 9 && s.run.pending.o.length === 6, w + ' px: the leader brings 9 Commons, 6 offered');
    ok(await pg.locator('[data-ex="setout"]').isDisabled(), w + ' px: Set out waits for 3');
    for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click();
    await look('start');
    const tile = pg.locator('#playSubBody [data-ex="spick"] .card-tile').first(); await tile.hover(); await pg.waitForSelector('#cardPop:not([hidden])', {timeout: 5000}).catch(()=>{}); await pg.waitForTimeout(300);
    const pop = await pg.evaluate(()=>{ const t = document.querySelector('#playSubBody [data-ex="spick"] .card-tile'), id = t.dataset.defid, d = getCardDefs()[id], b = referenceBaseDefs()[d.derivedFrom], p = document.getElementById('cardPop');
      const vis = sel=> [...p.querySelectorAll(sel)].filter(e=> e.offsetParent).length;
      return {id, open: !p.hidden, atk: d.attack, hp: d.health, batk: b.attack, bhp: b.health, txt: p.innerText, popId: (p.querySelector('[data-defid]') || {dataset: {}}).dataset.defid || null, q: vis('.eng28-later-row') + vis('.skill-q'), lv: vis('.levelbadge')}; });
    ok(/~rg10~ex$/.test(pop.id) && pop.open && pop.txt.includes(String(pop.atk)) && pop.txt.includes(String(pop.hp)) && pop.q === 0 && pop.lv === 0 && !/higher level/.test(pop.txt),
      w + ' px: the card pop shows the Level 10 card (' + pop.id + ' ' + pop.atk + '/' + pop.hp + ', base ' + pop.batk + '/' + pop.bhp + '), no "?" line, no level');
    if(shot) await pg.screenshot({path: path.join(shot, 'pop-' + w + '.png')}); await pg.mouse.move(2, 2); await pg.waitForTimeout(300);
    await click('[data-ex="setout"]'); ok(await scr() === 'way', w + ' px: Set out opens the path map (EXLOOK2)'); await look('map');
    ok(await pg.locator('.ex8-n.go').count() === 2 && await pg.locator('.ex8-map .ex8-n').count() >= 7, w + ' px: two powers to choose, the next rounds ahead'); await click('.ex8-n.go'); ok(await scr() === 'fight', w + ' px: a power opens round 1\'s match');
    s = await save(); ok(Object.values(s.run.army).reduce((a, c)=> a + c, 0) === 12 && s.run.pending.foe && s.run.pending.foe.bot, w + ' px: 12 cards; the foe (a saved run of the stage, a bot today) is chosen and saved before the fight');
    ok(/Wanderer/.test(await pg.locator('#playSubBody').innerText()) && await pg.locator('.ex4-foe .ex-th').count() > 0, w + ' px: the hand-off names the foe and shows its army');
    await look('fight');
    // RELFIX8 (2027-01-01): a rival with a Deep Moat starts your bramble 30% weaker, yours theirs; the match has it and the HUD says it before the fight
    const moat = await pg.evaluate(()=>{ const R = BramblewoodRogue, a = expeditionLoad().run, b = JSON.parse(JSON.stringify(a)), c = JSON.parse(JSON.stringify(a)); b.pending.foe.field = ['moat']; c.field = ['moat']; const hp = r=>{ const f = expeditionV4Setup(r); return [f.hpA, f.hpB, expBramble(r)]; }, n = R.TEMPLE.moat.fx.foeHp; return {n, plain: hp(a), theirs: hp(b), mine: hp(c)}; }), less = v=> Math.round(v * (1 - moat.n / 100));
    ok(moat.theirs[0] === less(moat.plain[0]) && moat.theirs[2] === moat.theirs[0] && moat.theirs[1] === moat.plain[1] && moat.mine[1] === less(moat.plain[1]) && moat.mine[0] === moat.plain[0], w + ' px: a Deep Moat weakens the other bramble in the match, and the HUD says so first ' + JSON.stringify(moat));
    const flow = {n: 0, ms: 0}; const seen = new Set(['leader', 'start']); let probed = false;
    // one match: start it, check its setup (first time), settle it as asked (w / l / d, or real: Auto-play), back to the run
    const play = async (res, check, go = '[data-ex="fight"]')=>{
      await require('./lib/boast.js')(pg); const before = await save(), chipHp = Number((await pg.locator('#playSubBody .ex-bramble').innerText()).replace(/\D/g, '')), t1 = Date.now(); await click(go);
      await pg.waitForFunction(()=> !!matchState && matchState.mode === 'rogue', null, {timeout: 20000});
      flow.n++; flow.ms += Date.now() - t1; // the coin flip and the start
      if(before.run.pending.k === 'fight' && before.run.pending.kind !== 'boss'){ const q = await pg.evaluate(()=> ({hp: matchState.players[1].hq.maxHp || matchState.players[1].hq.hp, cut: matchState.players[1].hq.hp})); ok(Math.abs(chipHp - q.cut) <= 1 || Math.abs(chipHp - q.hp) <= 1, w + ' px: the HUD\'s bramble (' + chipHp + ') is the match\'s (' + q.cut + ')'); }
      if(check){ const c = await pg.evaluate(()=>{ const m = matchState, R = BramblewoodRogue, run = expeditionLoad().run, p = run.pending, ids = pl=> pl.deck.concat(pl.hand.map(h=> h.defId)).map(x=> x.defId || x);
          const less = (v, o)=> Math.max(1, Math.round(v * (1 - Math.min(R.EX.FOE_HP_CAP, (o && o.foeHp) || 0) / 100))); /* RELFIX8 (2027-01-01): the other side's "enemy brambles start n% weaker" (Deep Moat, Briar Moat ...), a random later rival may hold one */ const fm = R.fightMods(expV4Side(run, run.round)), ff = p.foe && p.kind === 'fight' ? R.fightMods(expV4Side(p.foe, run.round)) : null;
          return {v4: !!m.rogue.v4, lead: m.leaderDefId, want: run.leader + '~rg10', mine: ids(m.players[1]), theirs: ids(m.players[2]), hp1: m.players[1].hq.hp, hp2: m.players[2].hq.hp, want1: less(p.hp + fm.hp, ff), want2: ff ? less(p.hp + ff.hp, fm) : null,
            kind: p.kind, body: document.body.classList.contains('ex4-fight'), badges: [...document.querySelectorAll('.levelbadge')].filter(e=> e.offsetParent).length, where: [...document.querySelectorAll('.levelbadge')].filter(e=> e.offsetParent).slice(0, 2).map(e=> e.parentElement.className + ' < ' + (e.closest('[id]') || {}).id), reserve: (m.players[2].reserveLeaders || []).length, auto: autoplayAllowed(m),
            perks: Object.keys(R.relicRanks(run)).length + (p.foe && p.kind === 'fight' ? Object.keys(R.relicRanks(expV4Side(p.foe, run.round))).length : 0)}; });
        ok(c.v4 && c.lead === c.want, w + ' px: your leader waits on its button at Level 10 (' + c.lead + ')');
        const ld = await pg.evaluate(run=>{ const d = getCardDefs()[matchState.leaderDefId], b = referenceBaseDefs()[d.derivedFrom], L = statsBeyondLevel(b, 10), mod = BramblewoodRogue.cardMods(referenceBaseDefs(), run, d.derivedFrom), pt = (run.patches || {})[d.derivedFrom] || {}; /* artefacts, merges and boons, added to Level 10 */ return {id: d.derivedFrom, atk: d.attack, hp: d.health, want: [Math.max(0, L.attack + (pt.atk || 0) + mod.atk), Math.max(1, L.health + (pt.hp || 0) + mod.hp)]}; }, before.run);
        ok(ld.atk === ld.want[0] && ld.hp === ld.want[1] && (before.run.round > 1 || ld.id !== 'wandering-traveller' || (ld.atk === 3 && ld.hp === 10)), w + ' px: the fight\'s leader is summoned at its Level 10 stats (' + JSON.stringify(ld) + ')');
        ok(c.mine.length && c.mine.every(x=> /~rg10$/.test(x)), w + ' px: your army fights as its Level 10 copies');
        if(c.kind === 'fight'){ ok(c.theirs.length && c.theirs.every(x=> /~rg10~fo$/.test(x)) && c.reserve === (await save().then(x=> x.run.pending.foe && x.run.pending.foe.leader) ? 1 : 0) /* EXBAL2: the first two foes bring no leader */, w + ' px: the foe\'s army as its own Level 10 copies, its leader in reserve');
          if(!c.perks) ok(c.hp1 === c.want1 && c.hp2 === c.want2, w + ' px: both brambles at the round\'s Health with their own effects (' + c.hp1 + '/' + c.want1 + ', ' + c.hp2 + '/' + c.want2 + ')'); }
        else ok(c.theirs.length && c.theirs.every(x=> /~boss$/.test(x)), w + ' px: the boss\'s army at Level 10 (~boss copies)');
        ok(c.body && c.badges === 0 && c.auto, w + ' px: in the match no card shows a level; Auto-play is allowed ' + JSON.stringify([c.body, c.badges, c.auto, c.kind, c.where]));
        const cd = await pg.evaluate(()=>{ openCardDetail(matchState.players[1].hand[0].defId); const o = [...document.querySelectorAll('.c2-lv, .c2-levels')].filter(e=> e.offsetParent).length; document.querySelector('#cdCloseXBtn') && document.querySelector('#cdCloseXBtn').click(); return o; });
        ok(cd === 0, w + ' px: a card\'s details in the match show no level'); await pg.waitForTimeout(200); }
      if(check && res !== 'real' && !probed){ probed = true;
        const u = await pg.evaluate(()=>{ const ev = [], fake = {kill(a){ a.push({type: 'death', side: 'B'}); }, undead(a){ a.push({type: 'death', side: 'A', revives: {}}); }, lose(a, b){ b.push({type: 'death', side: 'A'}); }, plain(){ return 1; }};
          const m = {engine: fake, round: 1, rogue: {}, stats: {'A|x': {side: 'A', played: 2}}, players: {1: {row: {left: [], center: [], right: []}, hq: {hp: 30, maxHp: 30}}}};
          expeditionWatch(m); fake.kill(ev); m.round = 3; fake.undead(ev); fake.lose(null, []); fake.kill([]); m.round = 5; fake.plain(); return expeditionFacts(m); });
        ok(u.kills === 2 && u.lost === 1 && u.firstKill === 1 && u.turns === 5 && u.played === 2, w + ' px: every engine call\'s deaths count, by round, a revive is none (' + JSON.stringify(u) + ')');
        const rs = await pg.evaluate(()=>{ const m = matchState; m.round = 4; m.rogue.dl.push(['B', 2]); saveResumeSnapshot(); const uid = m.matchUid; matchState = null;
          const ok = resumeAbandonedMatchNow(), n = matchState; return {ok, same: !!n && n.matchUid === uid, watched: !!(n && n.engine._exWatch), dl: n && n.rogue.dl, round: n && n.round, facts: n && expeditionFacts(n)}; });
        ok(rs.ok && rs.same && rs.watched && rs.round === 4 && JSON.stringify(rs.dl) === '[["B",2]]' && rs.facts.kills === 1 && rs.facts.firstKill === 2, w + ' px: a reloaded match keeps its deaths and rounds and is watched again (' + JSON.stringify(rs) + ')'); }
      const t0 = Date.now(); if(res === 'real'){ await pg.evaluate(()=>{ matchState.autoplay = true; }); }
      else await pg.evaluate(async r=>{ const m = matchState; if(r === 'w'){ m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; } else if(r === 'l'){ m.players[1].hq.shield = 0; m.players[1].hq.hp = 0; m.forcedWinner = 2; } else m.forcedWinner = 0;
        await resolveRound({manual: true, run: ()=> true}); }, res);
      await pg.waitForSelector('#wlPrimaryBtn', {timeout: res === 'real' ? 300000 : 40000}); await pg.waitForTimeout(300);
      const after = await save(), real = res === 'real' ? (after.run.log.slice().reverse().find(e=> typeof e === 'string' || (e && e.fight)) || {}) : null;
      if(res === 'real'){ const st = await pg.evaluate(()=>{ const o = {A: 0, B: 0}; Object.values(matchState.stats || {}).forEach(x=>{ if(x && (x.side === 'A' || x.side === 'B')) o[x.side] += x.deaths | 0; }); return o; }), F = real.facts || {};
        ok(F.lost <= st.A && F.kills <= st.B && (st.A + st.B === 0 || F.lost + F.kills > 0), w + ' px: the real match\'s facts count its deaths (' + F.lost + '/' + st.A + ' lost, ' + F.kills + '/' + st.B + ' kills)'); }
      if(res === 'real'){ const r = typeof real === 'string' ? real : real.fight, turns = real.facts ? real.facts.turns : 0; console.log('  real match (Auto-play, Fast, reduced motion): ' + turns + ' turns in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s, ' + (turns ? ((Date.now() - t0) / 1000 / turns).toFixed(1) : '-') + ' s a turn'); ok(['w', 'l', 'd'].includes(r) && real.facts && real.facts.turns >= 1, w + ' px: the real match settled into the run with its fight facts (' + JSON.stringify(real).slice(0, 160) + ')'); }
      if(shot && !shots.has('match')){ shots.add('match'); await pg.screenshot({path: path.join(shot, 'match-' + w + '.png')}); }
      if(before.run.pending.kind !== 'boss'){ const res = await pg.evaluate(()=> ({line: (document.querySelector('.ex4-res') || {}).textContent || '', deck: !!document.querySelector('#wlReworkDeckBtn, .loss-tip')}));
        ok(/\/10/.test(res.line) && !res.deck, w + ' px: the result says hearts and wins of 10, no deck advice (' + res.line + ')'); }
      await click('#wlPrimaryBtn'); await pg.waitForTimeout(500);
      return {before, after};
    };
    // walk the run's screens until it ends; plan(run) is the next match's result
    const walk = async (plan, tag, until)=>{
      let first = true, merged = false, shopTried = false;
      for(let g = 0; g < 300; g++){
        const sc = await scr(); seen.add(sc); s = await save(); const run = s.run;
        if(sc === 'end' || (until && until(run))) return;
        if(run.twin){ await look('twin'); await click('#playSubBody [data-ex="twin"]'); ok(((await save()).run.twin | 0) < run.twin, w + ' px: an artefact\'s copy chosen'); continue; } // 2027-01-01 (TESTDEBT18): the Twin Figurine and the Mirror Shard owe copies (EXLOOK2), chosen before the waiting offer; a run that drew one stuck here
        if(sc === 'start'){ for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click(); await click('[data-ex="setout"]'); continue; }
        if(sc === 'way'){ const sys = await pg.evaluate(()=> expeditionLoad().run.pending.path[0]); await click('#playSubBody .ex8-n.go'); ok((await save()).run.sys === sys && ['fight', 'event'].includes(await scr()) /* EXLUPUS1: a meeting may come first */, w + ' px: the stop chosen, the road leads on'); continue; }
        if(sc === 'fight'){ const boss = run.pending.kind === 'boss'; if(boss){ seen.add('boss'); await look('boss'); } const res = plan(run); const r = await play(res, first || boss); first = false;
          const a = r.after.run, b4 = r.before.run;
          if(res === 'd') ok(a.wins === b4.wins && a.hearts === b4.hearts && a.draws === b4.draws + 1, w + ' px: a draw costs no heart and is no win');
          if(res === 'l' && !boss) ok(a.hearts === Math.max(0, b4.hearts - 1), w + ' px: a loss costs a heart');
          if(boss) ok(a.boss && a.losses === b4.losses && a.hearts === b4.hearts, w + ' px: the boss costs no heart and is no match (' + JSON.stringify(a.boss) + ')');
          continue; }
        if(sc === 'steps'){ const t = run.pending.steps[0].t; await look('steps-' + t);
          if(t === 'card'){ const n0 = Object.values(run.army).reduce((x, y)=> x + y, 0);
            if(run.round % 2){ await click('#playSubBody [data-ex="take"]'); let grow = 1; if(await pg.locator('#playSubBody [data-ex="swap"]').count()){ await look('swap'); if(await pg.locator('#playSubBody [data-ex="swap"][data-v=""]').count()) await click('#playSubBody [data-ex="swap"][data-v=""]'); else { grow = 0; await click('#playSubBody .ex-thumbs [data-ex="swap"]'); } } // a full army only swaps
              const a = (await save()).run, q = a.pending; ok(Object.values(a.army).reduce((x, y)=> x + y, 0) === n0 + grow && !(q.k === 'steps' && q.steps[0].t === 'card'), w + ' px: a card taken (kept or swapped in), then on (a met mission\'s artefact may follow)'); }
            else { const sh = run.shells; await click('#playSubBody .ex7-cash'); const a = (await save()).run; ok(a.shells > sh, w + ' px: cash out pays Shells (' + sh + ' -> ' + a.shells + ')'); } }
          else if(t === 'relic') await click('#playSubBody .ex-line[data-ex="choose"]'); else await click('#playSubBody .ex-offer'); continue; }
        if(['camp', 'shop', 'act'].includes(sc)){ await look(sc + (sc === 'act' ? '-' + run.pending.a : ''));
          if(!merged){ const can = Object.keys(run.army).some(id=> run.army[id] >= 2) && Object.values(run.army).reduce((x, y)=> x + y, 0) > run.floor;
            if(can){ await click('[data-ex="army"]'); if(await pg.locator('[data-ex="merge"]').count()){ const id = await pg.locator('[data-ex="merge"]').first().getAttribute('data-v'); await look('army'); await click('[data-ex="merge"]'); const m2 = await save();
                ok((m2.run.patches[id] || {}).merged === 1 && m2.run.army[id] === run.army[id] - 1, w + ' px: Merge: a copy onto its twin (+1/+1, ' + id + ')'); merged = true; seen.add('merge'); }
              if(await pg.locator('[data-ex="army"][aria-expanded="true"]').count()) await click('[data-ex="army"]'); } }
          if(sc === 'shop'){
            const P = ()=> save().then(x=> x.run.pending);
            if(!shopTried){ shopTried = true; const h = pg.locator('#playSubBody [data-ex="hold"]').first(); await h.click(); await pg.waitForTimeout(150); ok((await P()).held != null, w + ' px: the Shop holds an item');
              if(await pg.locator('#playSubBody [data-ex="reroll"]:not([disabled])').count()){ const r0 = (await P()).rolls; await click('#playSubBody [data-ex="reroll"]'); ok((await P()).rolls === r0 + 1, w + ' px: reroll draws new goods'); } }
            // EXLOOK2 (2026-12-30): the Shop leads to the path map; its power is already taken
            ok((await P()).used && await pg.locator('#playSubBody .btn.primary').count() === 1, w + ' px: the Shop has one gold button, to the map'); await click('#playSubBody [data-ex="tomap"]'); ok(await scr() === 'way', w + ' px: the map'); }
          else { if(run.round % 2 === 0 && await pg.locator('#playSubBody [data-ex="takeopt"]').count()){ const x = await pg.evaluate(()=> expNeed(expeditionLoad().run, expPickNow(expeditionLoad().run).x.o)); // EXLOOK2: the marked option, its cards, Take
              for(let i = 0; i < x; i++) await pg.locator('#playSubBody [data-ex="markcard"]:not(.sel)').first().click(); await click('#playSubBody [data-ex="takeopt"]'); }
            else if(sc === 'camp') await click('#playSubBody [data-ex="takeopt"]');
            else await click('#playSubBody .btn.ghost[data-ex="choose"]'); }
          continue; }
        if(sc === 'event'){ await look('event'); const l = pg.locator('#playSubBody .ex-line[data-ex="choose"]'); ok(await l.count() === 2, w + ' px: a meeting on the road: two answers'); await l.nth(1).click(); continue; } // EXLUPUS1 (2027-01-01)
        if(sc === 'ten'){ await look('ten'); await click('#playSubBody .btn.primary[data-ex="choose"]'); continue; }
        ok(false, w + ' px ' + tag + ': an unknown screen ' + sc); return;
      }
      ok(false, w + ' px ' + tag + ': the run never ended');
    };
    let k = 0; // run 1: a real match first (390 only), then wins to the boss, the boss, then losses until the fall
    await walk(run=>{ k++; if(k === 1 && w === WIDTHS[0] && !process.env.EX5_NOREAL) return 'real'; if(run.pending.kind === 'boss') return 'w'; return run.round <= 5 && !run.boss ? 'w' : 'l'; }, 'run 1');
    s = await save(); let p = await prog();
    ok(s.run.over === 'fell' && s.run.counted && s.run.boss && s.run.prog, w + ' px: run 1 fell after the boss, counted once (' + s.run.over + ', boss ' + JSON.stringify(s.run.boss) + ')');
    ok(p && p.hist.length === 1 && p.xp > 0 && p.hist[0].fresh === 1 && s.run.prog.fresh && s.run.prog.leaders.includes('gold-throat-elder'), w + ' px: XP with the first-play x2, the history, the Gold-throat Elder unlocked (' + JSON.stringify(s.run.prog) + ')');
    const end = await pg.locator('#playSubBody').innerText();
    ok(/XP/.test(end) && /First run ×2/.test(end) && /Gold-throat Elder/.test(end) && /Out of hearts/.test(end), w + ' px: the end screen: wins, XP, the x2 tag, the new leader');
    await look('end'); await require('./lib/won.js')(pg); // what the run won (OPEN1)
    console.log('  Fight to match on screen: ' + (flow.n ? Math.round(flow.ms / flow.n) : '-') + ' ms over ' + flow.n + ' (reduced motion)');
    ['leader', 'start', 'fight', 'boss', 'steps', 'shop', 'end'].forEach(x=> ok(seen.has(x), w + ' px: run 1 went through the ' + x + ' screen'));
    ok(seen.has('camp') || seen.has('act'), w + ' px: run 1 met activities (' + [...seen].join(' ') + ')');
    // ---- home again: x2 spent, the last run; the history
    await click('#playSubBody [data-ex="front"]'); ok(await scr() === 'front', w + ' px: Home');
    const home2 = await pg.locator('#playSubBody').innerText(); ok(!/double XP/i.test(home2) && /Fell at \d+ wins/.test(home2), w + ' px: home: the x2 spent, the last run');
    await look('home2');
    await click('[data-ex="history"]'); ok(await scr() === 'history' && await pg.locator('.ex4-hist .ex4-rec').count() === 1, w + ' px: the history lists the run'); await look('history');
    await click('[data-ex="front"]');
    // ---- run 2: the 2nd leader offered and taken; a draw; 10 wins; Rest here
    await click('[data-ex="new"]'); await pg.waitForTimeout(300); s = await save();
    const ei = s.run.pending.o.indexOf('gold-throat-elder');
    ok(s.run.pending.o.length === 2 && ei >= 0 && await pg.locator('.ex4-lead.locked').count() === 2, w + ' px: run 2 offers the Gold-throat Elder beside the Traveller, two black slots left');
    await pg.locator('[data-ex="lsel"]').nth(ei).click(); await click('[data-ex="lead"]'); s = await save(); ok(s.run.leader === 'gold-throat-elder', w + ' px: run 2 led by the Gold-throat Elder');
    if(w !== WIDTHS[0]){ // the second width walks run 2's middle through the model (the first width plays every match on the page), to stay inside the runner's 10 minutes
      for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click(); await click('[data-ex="setout"]'); await click('.ex8-n.go');
      await walk(()=> 'd', 'run 2 (draw)', run=> run.draws >= 1);
      await pg.evaluate(()=>{ const R = BramblewoodRogue, ctx = expeditionCtx(); expeditionUpdate(s=>{ const r = s.run;
        for(let g = 0; g < 400 && !(r.wins >= 9 && r.pending && r.pending.k === 'fight' && r.pending.kind === 'fight'); g++){ const p = r.pending; if(!p) break;
          if(p.k === 'fight') R.fightDone(ctx, r, true, 0, Date.now(), R.botFacts(r, true)); else if(p.k === 'end') R.choose(ctx, r, {pick: 'endless'}, Date.now()); else R.botAnswer(ctx, r); }
        return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); }); }
    k = 0; await walk(run=> (++k === 1 && run.draws === 0 ? 'd' : 'w'), 'run 2');
    s = await save(); p = await prog();
    ok(s.run.over === 'cleared' && s.run.wins === 10 && s.run.draws === 1 && seen.has('ten'), w + ' px: 10 wins, Rest here: the run is won (' + s.run.over + ' ' + s.run.wins + '-' + s.run.losses + '-' + s.run.draws + ')');
    ok(p.hist.length === 2 && p.n.clears === 1 && p.hist[0].fresh === 0 && p.hist[1].fresh === 1 && /Expedition cleared/.test(await pg.locator('#playSubBody').innerText()), w + ' px: the clear is counted; no second x2 today (' + JSON.stringify(p.hist.map(r=> [r.over, r.fresh, r.xp])) + ' ' + JSON.stringify(p.n) + ')');
    await look('end-won'); await require('./lib/won.js')(pg); // what the run won (OPEN1)
    ok(await pg.locator('#playSubBody [data-ex="claimpick"]').count() > 0, w + ' px: a won run\'s end offers the week\'s card pick');
    await click('#playSubBody [data-ex="front"]'); ok(await pg.locator('#playSubBody [data-ex="claimpick"]').count() === 0, w + ' px: the home shows no card pick (only Start a run)');
    await click('#playSubBody [data-ex="menu"]'); await pg.waitForTimeout(400); ok(await pg.evaluate(()=> currentTab) === 'home', w + ' px: the title logo leads to the Main Menu');
    ok(await pg.evaluate(()=> JSON.stringify(myCurrencies)) === wallet, w + ' px: no main-game currency moved');
    ok(await pg.evaluate(k=> PROGRESS_KEYS.includes(k) && typeof PROGRESS_MERGE_KEYS[k] === 'function', PKEY), w + ' px: the progress save rides the progress blob');
    // ---- 2026-12-25 (EXPASYNC5L-2): the Trail Tree and Unlocks pages, a badge earned, a Level item granted and worn, the Level chip on the shared profile card
    await pg.evaluate(()=>{ expView = 'front'; homeGo('play', 'expedition'); }); await pg.waitForTimeout(300);
    await click('#playSubBody [data-ex="tree"]');
    ok(await scr() === 'tree' && await pg.locator('#playSubBody .ex5-row').count() >= 16 && /Trail Tree/.test(await pg.locator('#playSubBody').innerText()), w + ' px: the Trail Tree: the trunk, the month\'s tasks and the crown');
    await look('tree'); await click('#playSubBody [data-ex="unlocks"]');
    ok(await scr() === 'unlocks' && await pg.locator('#playSubBody .ex5-grid').count() === 2 && await pg.locator('#playSubBody .ex6-badge').count() === 0, w + ' px: Unlocks: the leaders and the card bundles (badges are on the profile)');
    await look('unlocks');
    const worn = await pg.evaluate(k=>{ const P = BramblewoodExProgress, p = P.parse(localStorage.getItem(k)); p.xp = 1e6; localStorage.setItem(k, JSON.stringify(p)); renderExpeditionSubTab(document.getElementById('playSubBody'));
      const it = P.DATA.items.find(x=> x.source.from === 'level' && x.id.startsWith('ex-heart:')), own = COS.isOwned(it.id); const wore = COS.wear('ex-heart', it.id); return {id: it.id, own, wore, now: COS.worn('ex-heart'), glyph: expLook('ex-heart'), hearts: expHearts(3).includes(COS.item(it.id).glyph)}; }, PKEY);
    ok(worn.own && worn.now === worn.id && worn.hearts, w + ' px: a Level item is granted, worn, and drawn as the hearts ' + JSON.stringify(worn));
    // 2026-12-25 (EXSHELL1): profile and wardrobe are one page; the card editor is its sub-page
    await click('#playSubBody [data-ex="front"]'); await click('#playSubBody [data-ex="profile"]');
    const prf = await pg.evaluate(()=> ({card: !!document.querySelector('.ex6-card .ui16-name'), badges: document.querySelectorAll('.ex6-badge').length, lit: document.querySelectorAll('.ex6-badge:not(.off)').length,
      tabs: [...document.querySelectorAll('#cos2Inline [data-cos2-tab]')].map(t=> t.dataset.cos2Tab), dialog: !!document.querySelector('#cos2Inline [role="dialog"]'), level: (document.querySelector('.ex4-lv b') || {}).textContent}));
    ok(await scr() === 'profile' && prf.card && prf.badges === 31 && prf.lit >= 1 && !prf.dialog && prf.tabs.includes('ex-heart') && !prf.tabs.includes('title') && /Expedition Level/.test(prf.level), w + ' px: the profile: your card, the Expedition Level, 31 badges, the looks to wear ' + JSON.stringify(prf));
    await look('profile-page');
    await click('#cos2Inline [data-cos2-tab="ex-heart"]'); await click('#cos2Inline .cos2-tile:not(.is-locked)');
    ok(await pg.locator('#cos2Inline .cos2-tile.is-on').count() === 1 && await scr() === 'profile', w + ' px: a look is worn in place');
    await click('#playSubBody [data-ex="card"]');
    ok(await scr() === 'card' && await pg.locator('#cos2Inline [data-cos2-tab="title"]').count() === 1 && await pg.locator('#cos2Inline [data-cos2-badge]').count() >= 1, w + ' px: Edit card: the card\'s title, banner and Expedition badges');
    await look('card'); await click('#playSubBody [data-ex="profile"]'); ok(await scr() === 'profile', w + ' px: back from the card editor to the profile');
    ok(await pg.evaluate(()=>{ switchTab('profile'); cos2OpenWardrobe('title'); cos2CloseWardrobe(); switchTab('play'); playSubTab = 'conquest'; renderPlay(); cos2OpenWardrobe('title'); cos2CloseWardrobe(); return !document.querySelector('#playSubBody .ex'); }), w + ' px: the Wardrobe never paints the Expedition over another Play tab');
    const card = await pg.evaluate(()=>{ COS.setProfile({badges: ['ex:ex-first-steps']}); switchTab('profile'); const s = document.querySelector('.cos2-strip'); return s && {chip: (s.querySelector('.ex5-lvchip') || {}).title || '', badge: s.querySelectorAll('.cos2-badge').length}; });
    ok(card && card.chip === 'Expedition Level 100' && card.badge === 1, w + ' px: the shared profile card wears the Level chip and the pinned Expedition badge ' + JSON.stringify(card));
    await pg.waitForTimeout(300); if(shot) await pg.locator('.cos2-strip').screenshot({path: path.join(shot, 'profile-' + w + '.png')});
    ok(errs.length === 0, w + ' px: no page errors ' + errs.slice(0, 2).join(' | '));
    await pg.close();
  }
  await b.close(); srv.close();
  console.log(fail ? 'expasync5: ' + fail + ' of ' + n + ' failed' : 'expasync5: ' + n + ' checks passed'); process.exit(fail ? 1 : 0);
})();
