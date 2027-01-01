#!/usr/bin/env node
// Package COLLECT1B (2027-01-01), in the page at 390 and 1366: a stop on the map, the briefing, a lost try and the instant retry, the stored solution played by
// hand, 75 XP once, nothing else paid or recorded, the Codex rows. PZ_SHOTS=dir keeps pictures. Playwright (the runner takes the browser lock).
'use strict';
const L = require('../tools/audit/lib'), fs = require('fs'), path = require('path'), T = require('../tools/puzzle/fights_2027_01_01.js'), SHOTS = process.env.PZ_SHOTS;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
(async () => { const S = await L.serve(), b = await L.launch(), P = JSON.parse(fs.readFileSync(T.FILE)).fights;
  for (const [w, h] of [[390, 844], [1366, 768]]) { const ctx = await b.newContext({ viewport: { width: w, height: h } }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e).slice(0, 300))); pg.setDefaultTimeout(25000);
    await pg.addInitScript(L.INIT + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','g-play','g-hand']));");
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html', { waitUntil: 'load', timeout: 90000 }); await pg.waitForFunction('typeof switchTab === "function" && typeof BramblewoodPuzzle === "object"'); await pg.waitForTimeout(2500);
    await pg.addStyleTag({ content: '#packOpenOverlay, #dialogueDock, .cine-overlay, .bw-sheet-wrap{display:none !important} body{pointer-events:auto !important}' });
    const go = async p => { await pg.evaluate(p => { queuePackReveal = () => {}; maybeOfferDeckSwap = () => {}; const pr = loadConquestProgress(), done = new Set(pr.completed); pr.clearedAt = pr.clearedAt || {};
        CONQUEST_MAPS.filter(m => !m.sub && mapNumberOf(m.id) < p.map).forEach(m => m.nodes.forEach(k => done.add(m.id + ':' + k.key))); done.add(p.mapId + ':' + p.after); pr.completed = [...done]; pr.completed.forEach(x => pr.clearedAt[x] = pr.clearedAt[x] || 1); saveConquestProgress(pr);
        checkXpMilestones(); playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = p.mapId; conquestSelectedNodeKey = null; switchTab('play'); }, p);
      await pg.waitForSelector(`[data-pz="${p.id}"]`); await pg.waitForTimeout(3600); await pg.evaluate(() => { dialogueEpoch++; dialoguesPending.clear(); }); };
    const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `${n}-${w}.png`) }); } };
    const brief = async p => { const hit = await pg.locator(`[data-pz="${p.id}"]`).evaluate(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && t.closest('button') === e && r.width >= 44 && r.height >= 44; });
      ok(hit, `${w} ${p.id}: its stop can be tapped`); await pg.locator(`[data-pz="${p.id}"]`).dispatchEvent('click'); await pg.waitForSelector('#pzScreen .pz-hand'); await pg.waitForTimeout(400);
      const box = await pg.evaluate(() => [...document.querySelectorAll('#pzScreen .way-go, #pzScreen .way-alt, #pzScreen .pz-x')].map(e => e.getBoundingClientRect()).every(r => r.height >= 44 && r.left >= 0 && r.right <= innerWidth)); ok(box, `${w} ${p.id}: the buttons are 44 px and on screen`); };
    const play = async (p, moves) => { for (let r = 1; r <= moves.length; r++) { await pg.waitForFunction(r => matchState && matchState.puzzle && matchState.round === r && !matchState.resolving && !matchState._committing && !matchState._upkeep, r, { timeout: 60000 }).catch(() => {});
        if (!await pg.evaluate(() => !!matchState)) break; const mv = moves[r - 1];
        if (mv) await pg.evaluate(([m, n]) => { const pl = matchState.players[1], k = matchState.puzzle && (matchState._uids || (matchState._uids = pl.hand.map(h => h.uid))); playCardByUid(k[m], n); }, mv); else await pg.evaluate(() => { if (matchState && !matchState.resolving) skipTurn(); }); }
      await pg.waitForSelector('#pzScreen', { timeout: 60000 }); await pg.waitForTimeout(500); };
    const ledger = () => pg.evaluate(() => JSON.stringify([myCurrencies, Object.keys(myCardCopies).length, loadLifetimeStats(), localStorage.getItem('bramblewood_match_stats')])), xp = () => pg.evaluate(() => loadXp().xp);
    for (const n of w === 390 ? [2, 9] : [2, 10]) { const p = P.find(x => x.map === n); await go(p); if (n === 2) await shot('map'); await brief(p); await shot('brief-' + n); const b0 = await ledger(), x0 = await xp();
      await pg.click('#pzScreen .way-go'); await pg.waitForFunction(() => matchState && matchState.puzzle); await pg.waitForTimeout(1800);
      ok(await pg.evaluate(() => { const c = document.getElementById('dungeonChip'); return !!c && /\d/.test(c.textContent) && !!document.getElementById('pzRetryBtn'); }), `${w} ${p.id}: the goal and the round are on screen, and a retry button`); await shot('board-' + n);
      if (n === 2) { await play(p, p.content.trap); ok(await pg.evaluate(() => !document.querySelector('#pzScreen .pz-goals') && !matchState), `${w}: the obvious try fails, and the page says so`); await shot('lost-' + n); ok(await ledger() === b0 && await xp() === x0, `${w}: a lost try pays and records nothing`);
        const t0 = Date.now(); await pg.click('#pzScreen .way-go'); await pg.waitForFunction(() => matchState && matchState.puzzle && matchState.round === 1 && !matchState.resolving); ok(Date.now() - t0 < 3000, `${w}: the retry is at once (${Date.now() - t0} ms)`); await pg.waitForTimeout(900); }
      await play(p, p.content.solution); await shot('won-' + n); await pg.waitForTimeout(1200);
      const r = await pg.evaluate(id => ({ on: document.querySelectorAll('#pzScreen .pz-goals .on').length, s: BramblewoodPuzzle.parse(localStorage.getItem(BramblewoodPuzzle.KEY)).s[id], m: loadXp().milestones.filter(x => /^c1:/.test(x) && x.includes(id)), open: !!matchState }), p.id);
      ok(r.on === 3 && r.s && r.s.stars === 3 && !r.open, `${w} ${p.id}: the stored solution wins in the page, three stars (${JSON.stringify(r)})`); ok(r.m.length === 2 && await xp() === x0 + 75, `${w} ${p.id}: 75 XP (${await xp() - x0})`); ok(await ledger() === b0, `${w} ${p.id}: and nothing else`);
      await pg.click('#pzScreen .way-go'); await pg.waitForTimeout(500);
      if (n === 2) { await pg.evaluate(id => pzFightStart(id), p.id); await pg.waitForTimeout(900); await play(p, p.content.solution); await pg.waitForTimeout(1200); ok(await xp() === x0 + 75, `${w}: solved again, no XP`); await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
        await pg.evaluate(id => pzFightStart(id), p.id); await pg.waitForTimeout(900); await pg.evaluate(() => leaveMatchResumable()); await pg.waitForTimeout(500); ok(await pg.evaluate(() => !matchState && !loadResumeSnapshot()), `${w}: Quit leaves nothing to come back to`); } }
    await pg.evaluate(() => { codexSubTab = 'puzzles'; switchTab('codex'); }); await pg.waitForSelector('.pz-row'); await pg.waitForTimeout(600); ok(await pg.locator('.pz-row[data-row$="-fight"]').count() === 10, `${w}: ten rows in the Codex`); await shot('list');
    ok(!errs.length, `${w}: no page errors (${errs.join(' | ')})`); await ctx.close(); }
  await b.close(); S.close && S.close(); console.log(`collect1b-page: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
