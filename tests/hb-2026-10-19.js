#!/usr/bin/env node
// 2026-10-19 (package HB, owner 17:44: "Where is our balance, monsters, and skills file -> can it be put into the artefact for my
// assessment. Also s.t. i can edit the values"): the hub's 🎚️ Budget & stats tab and tools/hub/apply_balance_edits.js.
//   1. apply_balance_edits.js on a copy of the files (a temp tree): budget constants into skill-costs.json and bramblewood-budget.js
//      DEFAULTS, card stats + creatorNote, a bramble into raids.json, an async boss into raid-bosses.json, a computed monster onto
//      docs/balance/monster-overrides.json; --dry-run writes nothing; the files keep their formatting.
//   2. the built hub (.hub/index.html, if present) in Chromium with a stub db: a saved budget edit loads, an edit saves to
//      budgetEdits and recomputes the cards, Reset to file deletes the doc, a card's Attack saves to cardEdits, a monster's Health to
//      monsterEdits, no horizontal page scroll at 390 and 1366.
// 2026-12-06 (HUB5Xb): the six-tab hub (HUB5X) dropped the 🎚️ Budget & stats tab; its editors came back inside the tabs, and part 2 follows them with every
// assertion kept: the budget constants are 🎴 Cards -> 🧮 Skills and costs -> 📐 Budget constants, a card's Attack is its detail's ✏️ Edit mode (the old Cards
// table), the monsters are 📖 Docs -> 🗺️ Biomes -> 👹 Special monsters. The page is served over http (the card detail and the monster rows are lazy files beside it).
// New: the Edit mode's Wait and a skill number per level save (wait, skills, prev.skills) and a number carries to the next level; part 1 also applies
// wait, skill numbers (in place, then a new step) and a note-only edit.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0; const ok = (c, m)=>{ if(c) pass++; else { fail++; console.log('  FAIL ' + m); } };

// ---------- 1. the apply tool on a temp tree ----------
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-'));
['tools/hub/apply_balance_edits.js', 'tools/lib/gzfs.js', 'bramblewood-budget.js', 'canonical/skill-costs.json', 'canonical/cards.json', 'canonical/raids.json', 'canonical/raid-bosses.json', 'canonical/special-monsters.json']
  .forEach(f=>{ fs.mkdirSync(path.dirname(path.join(T, f)), {recursive: true}); fs.copyFileSync(path.join(ROOT, f), path.join(T, f)); });
fs.mkdirSync(path.join(T, 'docs', 'balance'), {recursive: true});
const raids0 = JSON.parse(fs.readFileSync(path.join(T, 'canonical/raids.json'), 'utf8')), rb0 = JSON.parse(fs.readFileSync(path.join(T, 'canonical/raid-bosses.json'), 'utf8'));
const cards0 = JSON.parse(fs.readFileSync(path.join(T, 'canonical/cards.json'), 'utf8')), card = cards0.find(c=> c.id === 'otter-centurion');
const leftHp = raids0[0].parts.find(p=> p.id === 'left').fight.castleHp, yeti = rb0.find(b=> b.id === 'the-frost-yeti-king');
const edits = {budgetEdits: [{id: 'levelDiv', data: {key: 'levelDiv', value: 25, prev: 30, updatedAt: '2026-10-19T18:00:00Z'}}, {id: 'bandLow', data: {key: 'bandLow', value: 0.55, prev: 0.6}}],
  cardEdits: [{id: 'otter-centurion', data: {id: 'otter-centurion', attack: card.attack + 1, health: card.health + 2, prev: {attack: card.attack, health: card.health}, note: 'hb test', updatedAt: '2026-10-19T18:00:00Z'}}],
  monsterEdits: [{id: 'bramble:left', data: {id: 'bramble:left', group: 'brambles', attack: 0, health: leftHp - 10, prev: {attack: 0, health: leftHp}}},
    {id: 'the-frost-yeti-king', data: {id: 'the-frost-yeti-king', group: 'async', attack: 0, health: yeti.hqHp - 5, prev: {attack: 0, health: yeti.hqHp}}},
    {id: 'kraken-spawnling~boss@x', data: {id: 'kraken-spawnling~boss', name: 'Kraken Brute', group: 'units', attack: 3, health: 40, prev: {attack: 3, health: 50}, note: 'elder'}}]};
// 2026-12-06 (HUB5Xb): a card with a plain number in its effects that no level changes (edited at its first level: written in place), and a note-only card
const BBr = require(path.join(ROOT, 'bramblewood-budget.js'));
const stepped = (c, k)=> Object.values(c.levelBonus || {}).some(o=> o && o.skills && k in o.skills) || Object.values(c.levelSkills || {}).some(o=> o && k in o);
const sw = cards0.find(c=> c.id !== card.id && !c.token && !c.test && c.creatorNote && c.baseLevel == null && Object.keys(c.effects || {}).some(k=> typeof c.effects[k] === 'number' && !stepped(c, k)));
const swk = Object.keys(sw.effects).find(k=> typeof sw.effects[k] === 'number' && !stepped(sw, k)), swv = sw.effects[swk];
const nn = cards0.find(c=> c.id !== card.id && c.id !== sw.id && !c.token && !c.test && c.creatorNote);
edits.cardEdits.push({id: sw.id, data: {id: sw.id, attack: sw.attack, health: sw.health, wait: sw.wait + 1, prev: {attack: sw.attack, health: sw.health, wait: sw.wait, skills: {1: {[swk]: swv}}}, skills: {1: {[swk]: swv + 1}}, base: 1, note: ''}},
  {id: nn.id, data: {id: nn.id, attack: nn.attack, health: nn.health, note: 'hb5xb note only'}});
const EF = path.join(T, 'edits.json'); fs.writeFileSync(EF, JSON.stringify(edits));
const snap = ()=> ['bramblewood-budget.js', 'canonical/skill-costs.json', 'canonical/cards.json', 'canonical/raids.json', 'canonical/raid-bosses.json'].map(f=> fs.readFileSync(path.join(T, f), 'utf8'));
const before = snap();
const dry = cp.execFileSync('node', [path.join(T, 'tools/hub/apply_balance_edits.js'), EF, '--dry-run'], {encoding: 'utf8'});
ok(JSON.stringify(snap()) === JSON.stringify(before) && !fs.existsSync(path.join(T, 'docs/balance/monster-overrides.json')), '1a. --dry-run writes nothing');
ok(/DEFAULTS\.levelDiv: 30 -> 25/.test(dry) && /budget\.bandLow/.test(dry) && /castleHp/.test(dry) && /hqHp/.test(dry) && /override list/.test(dry), '1b. the dry run lists every change');
cp.execFileSync('node', [path.join(T, 'tools/hub/apply_balance_edits.js'), EF], {encoding: 'utf8'});
const sc = JSON.parse(fs.readFileSync(path.join(T, 'canonical/skill-costs.json'), 'utf8')), bjs = fs.readFileSync(path.join(T, 'bramblewood-budget.js'), 'utf8');
ok(sc.budget.levelDiv === 25 && sc.budget.bandLow === 0.55 && /levelDiv:25[,}]/.test(bjs), '1c. budget into skill-costs.json and DEFAULTS');
const BBt = require(path.join(T, 'bramblewood-budget.js')); ok(BBt.DEFAULTS.levelDiv === 25, '1d. the edited helper still loads');
const c1 = JSON.parse(fs.readFileSync(path.join(T, 'canonical/cards.json'), 'utf8')).find(c=> c.id === 'otter-centurion');
ok(c1.attack === card.attack + 1 && c1.health === card.health + 2 && /hub edit.*hb test/.test(c1.creatorNote), '1e. card stats + creatorNote');
ok(snap()[2].split('\n').length === before[2].split('\n').length, '1f. cards.json keeps its layout (same line count)');
// 2026-12-06 (HUB5Xb): Wait, a skill number at the first level (into effects, in place), a note-only edit; then a new step and a re-run
const cards1 = JSON.parse(fs.readFileSync(path.join(T, 'canonical/cards.json'), 'utf8')), sw1 = cards1.find(c=> c.id === sw.id), nn1 = cards1.find(c=> c.id === nn.id);
ok(sw1.wait === sw.wait + 1 && sw1.effects[swk] === swv + 1 && /hub edit, Cards tab\): Wait .*at Level 1/.test(sw1.creatorNote), `1j. Wait and a skill number at the first level (${sw.id} ${swk}) into cards.json`);
ok(/hub note, Cards tab\): hb5xb note only/.test(nn1.creatorNote), '1k. a note-only edit goes on the creatorNote');
const o1 = cards1.find(c=> c.id === card.id), lv = L=> BBr.levelEffectsAt(o1, L, null, 1).armor, a4 = lv(4), a3 = lv(3), a5 = lv(5), a9 = lv(9), a10 = lv(10);
if(typeof a5 === 'number'){
  const EF2 = path.join(T, 'edits2.json'); fs.writeFileSync(EF2, JSON.stringify({cardEdits: [{id: card.id, data: {id: card.id, attack: o1.attack, health: o1.health, prev: {attack: o1.attack, health: o1.health, skills: {5: {armor: a5}}}, skills: {5: {armor: a5 + 7}}, base: 1}}]}));
  cp.execFileSync('node', [path.join(T, 'tools/hub/apply_balance_edits.js'), EF2], {encoding: 'utf8'});
  const o2 = JSON.parse(fs.readFileSync(path.join(T, 'canonical/cards.json'), 'utf8')).find(c=> c.id === card.id), l2 = L=> BBr.levelEffectsAt(o2, L, null, 1).armor;
  ok(l2(4) === a4 && l2(3) === a3 && l2(5) === a5 + 7 && (a10 !== a9 ? l2(10) === a10 : true), `1l. a skill number at Level 5 holds from 5 up to the next step (armor ${a4}/${a5}/${a10} -> ${l2(4)}/${l2(5)}/${l2(10)})`);
  const again = cp.execFileSync('node', [path.join(T, 'tools/hub/apply_balance_edits.js'), EF], {encoding: 'utf8'});
  ok(/Files written: none/.test(again) && !/\): note only · /.test(again), '1m. a re-run changes nothing (no note twice)');
}
ok(JSON.parse(fs.readFileSync(path.join(T, 'canonical/raids.json'), 'utf8'))[0].parts.find(p=> p.id === 'left').fight.castleHp === leftHp - 10, '1g. the bramble into raids.json');
ok(JSON.parse(fs.readFileSync(path.join(T, 'canonical/raid-bosses.json'), 'utf8')).find(b=> b.id === 'the-frost-yeti-king').hqHp === yeti.hqHp - 5 && snap()[4].split('\n').length === before[4].split('\n').length, '1h. the async boss into raid-bosses.json, one line each');
const ov = JSON.parse(fs.readFileSync(path.join(T, 'docs/balance/monster-overrides.json'), 'utf8'));
ok(ov.overrides['kraken-spawnling~boss@x'] && ov.overrides['kraken-spawnling~boss@x'].health === 40, '1i. a computed monster on the override list');
fs.rmSync(T, {recursive: true, force: true});

// ---------- 2. the hub in Chromium ----------
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const DIR = path.join(ROOT, '.hub'), HUB = path.join(DIR, 'index.html');
  if(!fs.existsSync(HUB)){ console.log('  (browser part skipped: build the hub first)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  const b = await pw.chromium.launch(fs.existsSync(EXE) ? {executablePath: EXE} : {});
  // 2026-12-06 (HUB5Xb): .hub over http (lazy/cards-detail.json and lazy/monsters.json cannot be fetched from file://)
  const MIME = {'.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png'};
  const srv = require('http').createServer((q, s)=>{ const f = path.join(DIR, decodeURIComponent(q.url.split(/[?#]/)[0]));
    if(!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); s.end(); return; }
    s.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(s); });
  await new Promise(r=> srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/index.html`;
  const STUB = `(()=>{ const store = {budgetEdits: {perWait: {key:'perWait', value: 6.5, prev: 6}}, cardEdits: {}, monsterEdits: {}, skillCosts: {}}, subs = {}; window.__store = store;
    const snap = c=> ({docs: Object.entries(store[c] || {}).map(([id, d])=> ({id, data: ()=> JSON.parse(JSON.stringify(d))}))});
    const fire = c=> (subs[c] || []).forEach(cb=> setTimeout(()=> cb(snap(c)), 5));
    const db = {collection: c=> ({onSnapshot(cb){ (subs[c] = subs[c] || []).push(cb); setTimeout(()=> cb(snap(c)), 20); return ()=>{}; },
      doc: id=> ({set(d){ (store[c] = store[c] || {})[id] = d; fire(c); return Promise.resolve(); }, delete(){ delete store[c][id]; fire(c); return Promise.resolve(); }})})};
    window.claude = {use: n=> Promise.resolve(n === 'db' ? db : null)}; })();`;
  const CARD = 'otter-centurion';
  try{
    for(const [w, h] of [[390, 844], [1366, 900]]){
      const pg = await b.newPage({viewport: {width: w, height: h}}); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
      await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, r=> r.abort()); // fonts and the like: not needed
      const wide = id=> pg.evaluate(`document.documentElement.scrollWidth <= innerWidth && (()=>{ const p = document.getElementById(${JSON.stringify(id)}); return p.scrollWidth <= p.clientWidth + 1; })()`);
      // 2a-2d: 🎴 Cards -> 🧮 Skills and costs -> 📐 Budget constants (was the #budget tab)
      await pg.addInitScript(STUB); await pg.goto(BASE + '#skills'); await pg.click('#p-skills .subtabs button[data-show=skv-costs]');  // 2026-12-06 (HUB6): the budget constants share the Costs and budget pane
      
      await pg.waitForSelector('#hbSum .sc-tile', {timeout: 30000}); await pg.waitForTimeout(300);
      ok(await pg.evaluate("document.querySelector('input[data-const=perWait]').value") === '6.5', `2a. ${w}: a saved budget edit loads`);
      const t0 = await pg.innerText('#hbSum'); await pg.fill('input[data-const=levelLinDiv]', '2'); await pg.waitForTimeout(900);
      ok((await pg.evaluate("window.__store.budgetEdits.levelLinDiv && window.__store.budgetEdits.levelLinDiv.value")) === 2 && (await pg.innerText('#hbSum')) !== t0, `2b. ${w}: an edit saves and recomputes`);
      await pg.click('button[data-reset=levelLinDiv]'); await pg.waitForTimeout(900);
      ok(await pg.evaluate("!('levelLinDiv' in window.__store.budgetEdits)"), `2c. ${w}: Reset to file deletes the doc`);
      ok(await wide('p-skills'), `2d. ${w}: no horizontal page scroll (budget)`);
      // 2e-2g: 🎴 Cards -> the card's detail -> ✏️ Edit (was the Budget & stats tab's Cards table)
      await pg.click('#p-skills .grpbar button[data-view=cards]'); await pg.fill('#cdQ', CARD); await pg.waitForTimeout(200);
      await pg.click(`#cdGrid .cd[data-id="${CARD}"]`); await pg.click('#cdBody [data-cedit]'); await pg.waitForSelector('#cdEdit:not([hidden]) input[data-stat=attack]');
      await pg.fill(`#cdEdit input[data-card="${CARD}"][data-stat=attack]`, '40'); await pg.waitForTimeout(900);
      ok(await pg.evaluate(`window.__store.cardEdits['${CARD}'] && window.__store.cardEdits['${CARD}'].attack === 40`), `2e. ${w}: a card's Attack saves to cardEdits`);
      ok(/over/.test(await pg.innerText('#cdEdit [data-cesum]')), `2f. ${w}: the card's budget recomputes (over)`);
      ok(await wide('p-cards') && await pg.evaluate("(()=>{ const c = document.querySelector('#cdSheet .cd-card'); return c.scrollWidth <= c.clientWidth + 1; })()"), `2g. ${w}: no horizontal page scroll (cards, the Edit mode)`);
      // new with HUB5Xb: Wait, and a skill number at a level whose next level carries the same number
      await pg.fill(`#cdEdit input[data-card="${CARD}"][data-stat=wait]`, '3'); await pg.waitForTimeout(900);
      ok(await pg.evaluate(`window.__store.cardEdits['${CARD}'].wait === 3`), `2k. ${w}: the Edit mode's Wait saves`);
      const cell = await pg.evaluate(`(()=>{ const rows = [...document.querySelectorAll('#cdEdit tr[data-lv]')];
        for(let i = 1; i + 1 < rows.length; i++) for(const inp of rows[i].querySelectorAll('input[data-sk]')){ const nx = rows[i + 1].querySelector('input[data-sk="' + inp.dataset.sk + '"]');
          if(nx && nx.value === inp.value) return {lv: inp.dataset.lv, nx: nx.dataset.lv, sk: inp.dataset.sk, v: +inp.value}; } return null; })()`);
      if(cell){ await pg.fill(`#cdEdit input[data-sk="${cell.sk}"][data-lv="${cell.lv}"]`, String(cell.v + 2)); await pg.waitForTimeout(900);
        const doc = await pg.evaluate(`window.__store.cardEdits['${CARD}']`), nx = await pg.evaluate(`document.querySelector('#cdEdit input[data-sk="${cell.sk}"][data-lv="${cell.nx}"]').value`);
        ok(doc.skills && doc.skills[cell.lv] && doc.skills[cell.lv][cell.sk] === cell.v + 2 && doc.prev.skills[cell.lv][cell.sk] === cell.v && nx === String(cell.v + 2),
          `2l. ${w}: a skill number at Level ${cell.lv} saves (skills, prev.skills) and Level ${cell.nx} follows it`); }
      else console.log(`  (2l skipped: ${CARD} has no skill number carried to a next level)`);
      await pg.keyboard.press('Escape');
      // 2h-2i: 🗺️ Biomes -> 👹 Special monsters (was the Budget & stats tab's Monsters view)
      await pg.click('[data-grp="docs"]'); await pg.click('#p-docs .dc-page button[data-view=biomes]'); await pg.click('#p-biomes .grpbar button[data-view=monsters]');  // 2026-12-24 (HUBPREM1): Biomes is a page under Docs await pg.waitForSelector('#hbMbody tr[data-row]');
      const key = await pg.evaluate("document.querySelector('#hbMbody input[data-mon][data-stat=health]').dataset.mon");
      await pg.fill(`#hbMbody input[data-mon="${key}"][data-stat=health]`, '7'); await pg.waitForTimeout(900);
      ok(await pg.evaluate(`(window.__store.monsterEdits[${JSON.stringify(key)}] || {}).health === 7`), `2h. ${w}: a monster's Health saves to monsterEdits`);
      ok(await wide('p-monsters'), `2i. ${w}: no horizontal page scroll (monsters)`);
      ok(!errs.length, `2j. ${w}: no page errors ${errs.slice(0, 2).join(' | ')}`);
      await pg.close();
    }
  } finally { await b.close(); srv.close(); }
}
browser().then(()=>{ console.log(`hb-2026-10-19: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  FAIL browser: ' + e.message); process.exit(1); });
