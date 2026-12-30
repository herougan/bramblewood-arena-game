#!/usr/bin/env node
// 2026-11-16 (package UX7, owner 20:24): the Map cards window's "Skills on these cards" list: red = the map's focus skills only (MAP_FOCUS_SKILLS, the one table the Skills by map view shares),
// order: red focus on main cards, normal, new-but-not-focus (small NEW!, no red), red-outlined focus not yet on a main card, counters, suggestions, special-only (muted). "N new" counts the red chips.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = read('arena_app.js'), tpl = read('arena_template.html');
ok(/const MAP_FOCUS_SKILLS = \{/.test(app) && !/SKMAP_PICKS/.test(app.replace(/\/\/.*$/gm, '')), 'one focus table; SKMAP_PICKS is gone');
ok(/__cfg:map-focus/.test(app), 'a live __cfg:map-focus row overrides (read only)');
ok(/mapFocusKeys\(r\.n\)/.test(app.slice(app.indexOf('function skmapHTML('), app.indexOf('function openSkillsByMap('))) && /mapFocusSet\(mapId \|\| top\)/.test(app), 'both views read the table');
ok(/\.ui19-sk\.is-focus\{outline:/.test(tpl) && /\.ui19-sk\.is-new\{border-color:#c62828/.test(tpl), 'focus is an outline, red is NEW! (UIQ2 2026-11-20)');
ok(/ux7-2026-11-16/.test(read('tests/run-all.sh')), 'run-all.sh lists this test');
// 2026-11-22 (MAPADD1, owner 13:22 #1): every table skill no main card carries (not only the first 3) is a half-red, half-blue "please add" tile
ok(/function mapTableSet\(mapId\)/.test(app) && /const focusAdd = \[\.\.\.new Set\(\[\.\.\.focus, \.\.\.\(typeof mapTableSet/.test(app) && /\.ui19-sk\.is-focus-add\{background:linear-gradient\(90deg, #c62828 50%, #2f6fd0 50%\)/.test(tpl), 'a table skill on no main card: red to the middle, then blue (MAPADD1)');
const F = new Function(app.match(/const MAP_FOCUS_SKILLS = \{[^\n]*\n/)[0] + 'return MAP_FOCUS_SKILLS;')();
// 2026-11-19 (TESTFIX7): UIFIN (11-18) put REDESIGN3 v2's focus in the table: up to 5 a map, mapFocusKeys shows the first 3
// 2026-12-02 (BIOAUDIT1): the table is re-derived from SKILLDIST1's runs for every listed map 0-40 (tests/uifin checks each row against the map's own cards)
ok(Object.keys(F).length >= 21 && Object.values(F).every(a=> a.length >= 1 && a.length <= 5) && /function mapFocusKeys\(n\)\{[^\n]*\.slice\(0, 3\)/.test(app), '21+ maps, 1-5 focus skills each, 3 shown');
ok(F[0].includes('swarm') && !F[0].includes('nursing') && !F[0].includes('forestry') && F[5].includes('arrow') && F[20].includes('fireArrow') && !(F[37] || []).includes('fireArrow'), 'the plan values (2026-12-13 PRICE1: the table follows canonical/map-skills.json, the owner\'s 12-12 picks: Swarm on Map 0, Arrow on Gannet Cliffs, Arrow (Flaming) on The Pale Desert (Map 20), no longer on Ashen Spurn (Map 37)); Map 0 without Nursing or Forestry (SKDIST3)'); // 2026-12-05 (TESTFIX29): Nursing left Map 0 with the bees (owner 12-05 01:43: "the other 2 in map 1") and Forestry is past Map 40 (owner 01:48), so row 0 keeps Swarm alone; was Swarm + Nursing // 2026-12-02 (BIOAUDIT1): was the REDESIGN3 v2 values // 2026-12-01 (MAPORDER1-D): rows keyed by the MAPORDER2 numbers (old 3 / 19 / 20 are 5 / 29 / 32)

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(_){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high');";
  const b = await pw.chromium.launch({executablePath: EXE}); const errs = [];
  try{
    const ctx = await b.newContext({viewport: {width: 1366, height: 900}});
    await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 120000});
    await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 120000}); await pg.waitForTimeout(1500);
    const r = await pg.evaluate(`(async()=>{
      adminModeEnabled = true; const out = {}, defs = getCardDefs(), mapId = mainConquestMaps()[5].id; // Map 5: arrow, swift, pounce (2026-12-01 MAPORDER1-D: Gannet Cliffs' row follows it to Map 5; was Map 3)
      const has = k=> Object.keys(defs).filter(id=> defs[id] && !defs[id].token && !defs[id].test && defs[id].effects && defs[id].effects[k] && skillValOn(defs[id].effects[k]));
      const only = (k, not)=> has(k).find(id=> !not.some(x=> defs[id].effects[x] && skillValOn(defs[id].effects[x])));
      const arrow = only('arrow', ['swift', 'pounce']), bleed = only('bleed', ['arrow', 'swift', 'pounce']), pounce = only('pounce', ['arrow', 'swift']);
      const html = ui19McSkillsHTML(mapId, [arrow, bleed], defs, ()=> true, mapId, [pounce]), box = document.createElement('div'); box.innerHTML = html;
      const tiles = [...box.querySelectorAll('section > .ui19-sk-list > .ui19-sk')], key = t=> t.dataset.ui19Skill || t.dataset.ui24Rec || t.dataset.ui34Counter || '';
      out.keys = tiles.map(key); out.red = tiles.filter(t=> t.classList.contains('is-focus')).map(key); // 2026-11-20 (UIQ2): is-focus is the outline now, not red
      out.cls = tiles.map(t=> t.classList.contains('is-focus-add') ? 'add' : t.classList.contains('is-focus') ? 'red' : t.classList.contains('is-counter') ? 'counter' : t.classList.contains('is-rec') || t.classList.contains('is-sugg') || t.classList.contains('ui30-sugg-tile') ? 'sugg' : t.classList.contains('is-other') ? 'other' : 'normal');
      out.cats = tiles.map(li=>{ const c = li.className; return /is-dni/.test(c) ? 4 : /is-(lord|sig)/.test(c) ? 7 : /is-sug-new/.test(c) ? 1 : /is-focus-remove/.test(c) ? 3 : /is-focus-add/.test(c) ? 2 : /is-new/.test(c) ? 0 : /is-(grey|carried|other)/.test(c) ? 5 : 6; }); // 2026-12-07 (TESTFIX33): MAPSKILL's categories (tests/mapskill-2026-12-06.js)
      out.newN = box.querySelector('[data-ui35-new]').dataset.ui35New; out.newCount = tiles.filter(t=> t.classList.contains('is-new')).length; out.swift = key(tiles.find(t=> t.classList.contains('is-focus-add') && key(t) === 'swift') || tiles[0]);
      out.pounceOther = tiles.filter(t=> t.classList.contains('is-other') && key(t) === 'pounce').length;
      // minor NEW!: a main skill new on the map but not focus wears the small tag, no red
      const bl = tiles.find(t=> key(t) === 'bleed'); out.bleedMinor = !!bl && bl.classList.contains('is-soon') && !bl.classList.contains('is-focus'); // 2026-12-30 (MAPCARDS3, owner A15): premieres later, "?" // 2026-11-24 (MAPUI2): New! outside the row wears To remove // UIQ2: NEW! is red, no minor tag
      // the table is overridable
      mapFocusCfg = {5: ['bleed']}; const h2 = document.createElement('div'); h2.innerHTML = ui19McSkillsHTML(mapId, [arrow, bleed], defs, ()=> true, mapId, []);
      out.cfgRed = [...h2.querySelectorAll('.ui19-sk.is-focus')].map(key); mapFocusCfg = null;
      // a side map has no focus skills
      const sub = (typeof mpSubsOf === 'function' ? mpSubsOf(mapId) : [])[0]; out.subRed = sub ? mapFocusSet(sub.id).size : 0;
      return out; })()`);
    ok(JSON.stringify([...r.red].sort()) === JSON.stringify(F[5].slice(0, 3).sort()), /* 2026-12-02 (BIOAUDIT1): Map 5's focus is the table's (SKILLDIST1 runs: Arrow, Dogfighter, Pierce); was REDESIGN3 v2's Pounce / Swift / Arrow */ `only the three focus skills are red (${r.red})`);
    // 2026-12-07 (TESTFIX33): MAPSKILL (owner 12-06 21:44) set one category order: New (red), Suggest New, To add, To remove, Don't include, carried, Suggested (carried),
    // Lord / Signature; re-pointed from MAPUI2's red, to-add, blue, grey (Suggest New tiles now sit before To add, the carried skills before the Suggested ones)
    ok(r.cls.indexOf('red') < r.cls.indexOf('add') && r.cats.every((c, k)=> k === 0 || c >= r.cats[k - 1]), `red, Suggest New, to-add, carried, Suggested order (${r.cls.join(',')} / ${r.cats.join(',')})`);
    ok(r.newN === String(r.newCount) && r.newCount >= 1 /* 2026-12-30 (MAPCARDS3): a later premiere is not red */, /* 2026-11-22 (NOC7): the picked Arrow card can bring another skill that is New! here (Owl Fletcher's Nocturnal, now first on Map 7), so count the red tiles, not a fixed 3 */ `N new counts the red chips (${r.newN} of ${r.newCount})`);
    ok(r.bleedMinor && r.pounceOther === (F[5].slice(0, 3).includes('pounce') ? 0 : 1), /* 2026-12-02 (BIOAUDIT1): Pounce is no longer Map 5's focus, so it stays in the muted group */ `a new non-focus skill keeps a muted tag; a focus skill leaves the muted group (${r.bleedMinor} ${r.pounceOther})`);
    ok(r.cfgRed.join() === 'bleed', `a map-focus row overrides (${r.cfgRed})`);
    ok(r.subRed === 0, 'a side map has no focus skills');
    await ctx.close();
  } finally { await b.close(); }
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
}
browser().then(()=>{ console.log(fail ? `ux7: ${fail} of ${n} checks FAILED` : `ux7: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part crashed:', e && e.stack || e); process.exit(1); });
