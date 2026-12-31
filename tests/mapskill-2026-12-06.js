#!/usr/bin/env node
// 2026-12-06 (package MAPSKILL, owner 21:44 items 2 and 5): the Map cards window's skill panel.
//   1. static: run-all.sh, CHANGELOG, the split-colour CSS (To remove red | black, Suggest New blue | red), Don't include, Lord / Signature, the 8 new texts in 12 packs, "Suggest New" without "!";
//   2. browser (index.html + Chromium; skipped when missing): category order on every Map 0-20 panel, a tile with two inner pills (Counter + Suggest New), the Premieres line (Flying), no
//      "No hit of its own" line, Flying first among the carried tiles of Gannet Cliffs (wind, alpine), Forestry shown as Don't include, a Lord / Signature tile after every other category.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f => JSON.parse(rd(f));
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  x ' + m); } };
const app = rd('arena_app.js'), tpl = rd('arena_template.html'), tx = rd('bramblewood-texts.js');

// ---- 1. static
ok(/mapskill-2026-12-06/.test(rd('tests/run-all.sh')), '1. run-all.sh lists this test');
ok(/^## 2026-12-06 Package MAPSKILL\b/m.test(rd('docs/CHANGELOG.md')), '1. CHANGELOG entry');
ok(/\.is-new\.is-focus-remove\{background:linear-gradient\(90deg, #c62828 50%, #2b2b2b 50%\)/.test(tpl), '1. To remove is red left (what it is), black right (what it becomes)');
// 2026-12-16 (TESTDEBT3): NEXTTURN1 (owner 12-14 15:32) made both halves full strength: the blue #2f6fd0 and the strong red of the NEW! pills (was 40% mixes)
ok(/\.ui19-sk\.is-sug-new\{background:linear-gradient\(90deg, #2f6fd0 50%, #c62828 50%\)/.test(tpl), '1. Suggest New is blue | red');
ok(/\.ui19-sk\.is-dni\{background:#2b2b2b/.test(tpl) && /\.ui19-sk\.is-sig::after/.test(tpl) && /\.ui19-sk\.is-lord, [^{]*\.is-sig\{border-color:#f2c200/.test(tpl), '1. Don\'t include is black; Lord / Signature are yellow, Signature has a corner');
ok(/"ui\.fp1-sug-new": "Suggest New"/.test(tx) && !/Suggest New!/.test(tx), '1. "Suggest New", no "!"');
const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
['mapsk-premiere', 'mapsk-map', 'mapsk-planned', 'mapsk-none', 'mapsk-dni', /* 'mapsk-dni-forestry' left with EDITMAP1 (2026-12-31): the owner's table gives Forestry to Map 21 */ 'mapsk-dni-magic', 'mapsk-sug-lord', 'fp1-sug-new'].forEach(k => { const en = (tx.match(new RegExp('"ui\\.' + k + '": "([^"]*)"')) || [])[1];
  ok(en, '1. text key ui.' + k); LANGS.forEach(c => ok(en && J('lang/' + c + '.json')[en], `1. lang/${c}.json has "${en}"`)); });

// ---- 2. browser
async function browser() {
  let pw; try { pw = require('playwright'); } catch (e) { try { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } catch (_) { console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if (!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))) { console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({ executablePath: EXE });
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
    await ctx.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e && e.message || e).slice(0, 200)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'domcontentloaded', timeout: 180000 });
    await pg.waitForFunction("typeof switchTab === 'function' && typeof mpEntry === 'function'", null, { timeout: 180000 }); await pg.waitForTimeout(1500);
    await pg.evaluate("ensureGroup('admin')"); // 2026-12-31 (OPT1): the admin screens are a file of their own
    const D = await pg.evaluate(() => { adminModeEnabled = true; const maps = mainConquestMaps(), out = [];
      const cat = li => { const c = li.className; return /is-dni/.test(c) ? 4 : /is-(lord|sig)/.test(c) ? 7 : /is-sug-new/.test(c) ? 1 : /is-focus-remove/.test(c) ? 3 : /is-focus-add/.test(c) ? 2 : /is-new/.test(c) ? 0 : /is-(grey|carried|other)/.test(c) ? 5 : 6; };
      maps.slice(0, 21).forEach((m, i) => { pk1OpenMapCards(m.id); const lis = [...document.querySelectorAll('#ui19McSkills > .ui19-sk-list > li')], cs = lis.map(cat), idea = [...document.querySelectorAll('#ui19McIdeas .ui19-sk-list > li')]; // 2026-12-16 (SKALIGN1): the main list is sheet only; the ideas sit in a closed section
        out.push({ i, id: m.id, n: lis.length, cats: cs, keys: lis.map(x => x.dataset.ui19Skill), dual: lis.filter(x => x.querySelector('.ui35-pill.is-counter') && x.querySelector('.ui28-sug.is-sug-new')).length,
          dni: lis.filter(x => /is-dni/.test(x.className)).map(x => x.dataset.eng35Key), dualIdea: idea.filter(x => x.querySelector('.ui35-pill.is-counter') && x.querySelector('.ui28-sug.is-sug-new')).length, dniIdea: idea.filter(x => /is-dni/.test(x.className)).map(x => x.dataset.eng35Key), uniq: lis.filter(x => /is-(lord|sig)/.test(x.className)).length, legend: [...document.querySelectorAll('.uiq2-legend span')].map(x => x.textContent) }); });
      return out; });
    ok(D.every(d => d.n > 0), '2. every Map 0-20 panel has tiles');
    ok(D.every(d => d.cats.every((c, k) => k === 0 || c >= d.cats[k - 1])), '2. categories in order (New, Suggest New, To add, To remove, Don\'t include, carried, Suggested, Lord / Signature): ' + JSON.stringify(D.filter(d => d.cats.some((c, k) => k && c < d.cats[k - 1])).map(d => d.id + ':' + d.cats)));
    ok(D.every(d => { const k = d.cats.indexOf(7); return k < 0 || d.cats.slice(k).every(c => c === 7); }), '2. Lord / Signature tiles come last');
    ok(D.every(d => d.dual === 0) && D.some(d => d.dualIdea > 0), '2. a tile carries two inner pills (Counter + Suggest New) in the ideas section, never in the sheet list: ' + D.map(d => d.dualIdea).join());
    ok(D.some(d => d.uniq > 0), '2. a Lord / Signature tile shows on a map');
    ok(D.some(d => d.dniIdea.length), '2. a forbidden skill on a real Map 0-20 panel is Don\'t include (in the ideas section): ' + JSON.stringify(D.map(d => d.dniIdea)));
    const F = await pg.evaluate(() => { const defs = getCardDefs(), id = 'ant-scout', d2 = Object.assign({}, defs, { 'zz-forest': Object.assign({}, defs[id], { id: 'zz-forest', effects: { forestry: 1 }, levelSkills: {} }) });
      const h = ui19McSkillsHTML('m1', [id, 'zz-forest'], d2, () => true, 'm1', []), el = document.createElement('div'); el.innerHTML = h; const li = el.querySelector('[data-ui19-skill="forestry"]');
      return { cls: li ? li.className : null, pill: li ? !!li.querySelector('.ui35-pill.is-dni') : false, first: el.querySelectorAll('.ui19-sk-list > li').length }; });
    ok(F.cls && /is-focus-remove/.test(F.cls) && !F.pill, '2. Forestry on Map 0 is To remove, as any skill its sheet lacks (EDITMAP1, 2026-12-31: the owner\'s table gives it to Map 21): ' + JSON.stringify(F));
    ok(D[0].legend.length === 4 && !D[0].legend.some(t => /include|suggest/i.test(t)), '2. SKALIGN1: the legend has 4 entries (new, to add, to remove, carried): ' + D[0].legend);
    const G = D.find(d => d.id === 'mc'), carried = G.keys.filter((k, i) => G.cats[i] === 5);
    ok(G && G.keys.slice(0, 6).includes('flying') && carried.length > 0 /* 2026-12-31 (FOLD11): the owner's Honey Bee brings Flying on Map 0, so it is no NEW! here */, '2. Gannet Cliffs (wind, alpine): Flying is among the first tiles of the sheet list: ' + carried.slice(0, 4));
    const SL = await pg.evaluate(() => { const e = (SKILL_CLASSES.suggestLord || []).find(x => mainConquestMaps().some(m => mapNumberOf(m.id) === x.map)); if (!e) return null; const m = mainConquestMaps().find(m => mapNumberOf(m.id) === e.map); pk1OpenMapCards(m.id);
      const lis = [...document.querySelectorAll('#ui19McSkills .ui19-sk-list > li')], li = lis.find(x => x.dataset.ui19Skill === e.id), last = lis[lis.length - 1];
      const rk = SKILL_CLASSES.ranked.indexOf(e.id); return { id: e.id, has: !!li, pill: !!(li && li.querySelector('.ui35-pill.is-sug-lord')), yellow: !!(li && /is-(lord|sig)/.test(li.className)), rk }; });
    ok(!SL || (SL.has && SL.pill && SL.yellow), '2. a suggestLord entry shows as a yellow tile with the Suggest Lord inner pill: ' + JSON.stringify(SL));
    const T = await pg.evaluate(() => ({ fly: eng35SkillTipHTML('flying', 'Flies.', ''), crep: eng35SkillTipHTML('crepuscular', 'x', ''), arr: eng35SkillTipHTML('arrow', 'x', ''), prem: mapskPremText('flying'), plan: mapskPrem.plan.get('flying') }));
    ok(/Premieres<\/dt><dd>Map \d+/.test(T.fly), '2. the hover window says "Premieres: Map N" for Flying: ' + T.prem);
    ok(!/No hit of its own/.test(T.crep + T.fly) && !/One value/.test(T.fly) && /Ranged/.test(T.arr), '2. no "No hit of its own" / "One value" lines; a ranged skill still says Ranged');
    ok(T.plan === 5, '2. Flying is planned for Map 5 (Gannet Cliffs keyword): ' + T.plan);
    ok(!errs.length, '2. no page errors: ' + errs.join(' | '));
    console.log('  info: Flying ' + T.prem);
  } finally { await b.close(); }
}
browser().then(() => { console.log(fail ? `mapskill: ${fail} of ${n} checks failed` : `mapskill: all ${n} checks passed`); process.exit(fail ? 1 : 0); }).catch(e => { console.log('  x ' + (e && e.message || e)); process.exit(1); });
