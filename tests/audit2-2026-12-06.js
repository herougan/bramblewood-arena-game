#!/usr/bin/env node
// 2026-12-07 (package AUDIT2): SKILL_COSTS_TABLE and REF_DECK_SETS are hashed data files loaded on first use, not part of the boot scripts. Checks:
//   1. the built app script holds neither table; the two data files hold them; the page names them; the merge script treats them as generated
//   2. cold boot over http: no data file is fetched, no page error; a fight (startMatch('ai')) plays a round without them
//   3. first use loads them: the card editor (skill costs, S priced like tools/skill_costs.js), the reference decks (pl2ProPreview / refSetIds); once, not twice
//   4. the same from file:// ; Node: tests/lib/built-page.js puts the data ahead of the app; the budget in tools/audit/budget.json is lowered
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const js = fs.readdirSync(path.join(ROOT, 'assets/js')), one = re=> js.find(f=> re.test(f));
const appF = one(/^app\.[0-9a-f]+\.js$/), skF = one(/^skill-costs\.[0-9a-f]+\.js$/), rfF = one(/^ref-decks\.[0-9a-f]+\.js$/);
ok(appF && skF && rfF, 'app, skill-costs and ref-decks files exist');
const app = require('./lib/built-page.js').appText({raw: true}), html = rd('index.html');
ok(!/"ladder":\{"id":"ladder"/.test(app) && !/\{"id":"ladder"|"label":"Reference ladder"/.test(app), 'the app script holds no reference deck data');
// 2026-12-16 (TESTFIX1216E): the size half reads the app's budget (tools/audit/budget.json + its tolerance, which each package raises on purpose with its reason)
// instead of AUDIT2's 8.2e6-character constant, which ROGUE5's budgeted growth passed (merge 2fb823f30, +33.6 kB at release check 2); the table (about 480 kB) back in the app still overruns it
const AB = JSON.parse(rd('tools/audit/budget.json')), appMax = Math.round(AB.bytes['assets/js/app'] * (1 + AB.tolerance_pct / 100)), appBytes = Buffer.byteLength(rd('assets/js/' + appF)); // 2026-12-31 (OPT5): the start's own app file; the line below looks for the table in the late ones too
ok(!/"halfMiss"\s*:\s*\[/.test(app) && appBytes <= appMax, `the app script holds no skill-cost table (${appBytes} bytes, budget ${appMax})`);
ok(/"label":"Reference ladder"/.test(rd('assets/js/' + rfF)) && /\["ref-decks"\]=/.test(rd('assets/js/' + rfF)), 'ref-decks file holds the sets');
ok(/"actions"/.test(rd('assets/js/' + skF)) && /\["skill-costs"\]=/.test(rd('assets/js/' + skF)), 'skill-costs file holds the table');
ok(html.includes('assets/js/' + skF) && html.includes('assets/js/' + rfF), 'the page names both data files');
ok(!new RegExp('src="assets/js/(' + skF + '|' + rfF + ')"').test(html), 'index.html does not load them');
ok(/assets\/js\/\*\.js[|)]/.test(rd('tools/merge/merge_pkg.sh')), 'merge_pkg.sh treats assets/js/*.js (the data files too) as generated');
const B = JSON.parse(rd('tools/audit/budget.json')); const movedIn = Object.entries(B.appMovedIn || {}).filter(([k])=> k[0] !== '_').reduce((t, [, v])=> t + v, 0); // 2026-12-24 (TESTDEBT5): engine code moved to the app script later (FXMOVE1, TESTDEBT5) is not a table coming back
ok(B.bytes['assets/js/app'] - movedIn < 8.4e6, 'budget.json app is lowered (' + B.bytes['assets/js/app'] + ', ' + movedIn + ' of it moved in from the engine script)');
// the same table the game prices with (tools/skill_costs.js) gives the same S as the page does after loading
const SC = require('../tools/skill_costs.js'), TABLE = JSON.parse(rd('canonical/skill-costs.json'));
(async()=>{
  const S = await L.serve(), b = await L.launch();
  async function session(url, label){
    const ctx = await b.newContext({viewport: {width: 1000, height: 800}}), pg = await ctx.newPage(), reqs = [], errs = [];
    await pg.addInitScript(L.INIT); pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); pg.on('request', r=> reqs.push(r.url()));
    await pg.goto(url, {waitUntil: 'load'}); await pg.waitForTimeout(2500);
    const data = ()=> reqs.filter(u=> /\/(skill-costs|ref-decks)\.[0-9a-f]+\.js/.test(u)).length;
    ok(data() === 0, label + ': cold boot fetches no data file'); ok(errs.length === 0, label + ': no page error at boot ' + errs.join('|'));
    ok(await pg.evaluate(()=> !bwDataReady('skill-costs') && !bwDataReady('ref-decks') && Object.keys(REF_DECK_SETS).length === 0), label + ': tables start empty');
    // a fight needs neither
    await pg.evaluate(()=>{ playSubTab = 'arena'; switchTab('play'); startMatch('ai'); }); await pg.waitForTimeout(3500);
    const f = await pg.evaluate(()=> ({live: !!(matchState && !matchState.over), hand: (matchState && matchState.players ? 1 : 0)})).catch(()=> ({}));
    ok(f.live, label + ': a fight starts'); ok(data() === 0, label + ': the fight fetched no data file ' + data()); ok(errs.length === 0, label + ': no page error in the fight ' + errs.join('|'));
    await pg.evaluate(()=>{ try{ endMatch(); }catch(e){} }); await pg.waitForTimeout(500);
    // first use: reference decks
    await pg.evaluate(()=> { pl2ProPreview('0-PRO-0'); }); await pg.waitForTimeout(1500);
    ok(await pg.evaluate(()=> bwDataReady('ref-decks') && refSetIds()[0] === 'ladder' && !!REF_DECK_SETS.ladder.perMap), label + ': first use loads the reference decks (ladder first)');
    ok(reqs.filter(u=> /ref-decks\./.test(u)).length === 1 && reqs.filter(u=> /skill-costs\./.test(u)).length === 0, label + ': one ref-decks fetch, skill costs still unfetched');
    // first use: the card editor through the gate
    const r = await pg.evaluate(async()=>{ const id = Object.keys(getCardDefs()).find(i=> getCardDefs()[i].effects && Object.keys(getCardDefs()[i].effects).length) || Object.keys(getCardDefs())[0];
      const pre = bwDataReady('skill-costs'); await openCardEditor(id); await new Promise(r=> setTimeout(r, 800));
      const d = getCardDefs()[id], pr = sbPriceS(d, sbLoad());
      return {pre, post: bwDataReady('skill-costs'), modal: !!document.querySelector('#editorOverlay .modal'), n: Object.keys(SKILL_COSTS_TABLE).length, skills: SKILL_COSTS_TABLE.skills.length, S: pr.S, missing: pr.missing, effects: d.effects, attack: d.attack}; });
    ok(!r.pre && r.post && r.modal, label + ': the card editor waits for the table, then opens (' + JSON.stringify([r.pre, r.post, r.modal]) + ')');
    ok(r.skills === TABLE.skills.length, label + ': the table is whole (' + r.skills + ' skills)');
    const T = SC.make(TABLE, {fallback: ()=> 0}); const want = T.cardS(r.effects, {attack: r.attack}).S;
    ok(Math.abs(want - r.S) < 1e-6, label + ': S priced ' + r.S + ' vs tools ' + want);
    ok(reqs.filter(u=> /skill-costs\./.test(u)).length === 1, label + ': one skill-costs fetch'); ok(errs.length === 0, label + ': no page error after the loads ' + errs.join('|'));
    await ctx.close();
  }
  try{ await session('http://127.0.0.1:' + S.port + '/index.html', 'http'); await session('file://' + path.join(ROOT, 'index.html'), 'file'); }
  catch(e){ ok(false, 'browser run failed: ' + e.message); }
  finally{ await b.close(); S.srv.close(); }
  // Node: the built page as the tests read it carries the data ahead of the app, so the tables are there from the start
  const bp = require('./lib/built-page.js').readBuilt(); const ia = bp.indexOf('<script id="bwAppBlock">'), id1 = bp.indexOf('["ref-decks"]='), id2 = bp.indexOf('["skill-costs"]=');
  ok(id1 > 0 && id2 > 0 && id1 < ia && id2 < ia, 'built-page.js puts both tables ahead of the app block');
  console.log(fail ? `audit2: ${fail} of ${n} checks failed` : `audit2: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
