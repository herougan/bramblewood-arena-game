#!/usr/bin/env node
// 2026-12-01 (REVIEW1, owner 00:21: "prepare the master hub, game's card list and skirmish list for my review tomorrow morning"; 00:23 FACTION2): the hub's
// 🔎 Review tab (tools/hub/review_data.py + review_tab.js) renders its four views with every input, with the late proposals missing (SKILLVAR1, PACKS2,
// FACTION2 read "pending"), with every input missing, and with PACKS2 / FACTION2 in a shape it does not know (shown raw, not dropped); BOSSLVL1's step
// k = 2 + floor((map-1)/10); no page error and no sideways scroll at 390 and 1366. The data runs in python, the page on a stub in Chromium.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), HUB = path.join(ROOT, 'tools', 'hub');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } };
const data = (root, skip) => JSON.parse(cp.execFileSync('python3', ['-c', `import sys, json; sys.path.insert(0, ${JSON.stringify(HUB)}); import review_data as R\nprint(json.dumps(R.review(${JSON.stringify(root)}, skip=${JSON.stringify(skip || [])})))`], { encoding: 'utf8', maxBuffer: 64e6 }));

// 1. the data
const full = data(ROOT), opt = data(ROOT, ['skillvar1', 'packs2', 'faction2']);
const none = data(ROOT, ['cardmap1', 'newcards3', 'skilldist1', 'skillvar1', 'field3', 'packs2', 'faction2']);
ok(full.status.cardmap1 === 'ok' && full.status.field3 === 'ok', 'CARDMAP1 and FIELD3 read: ' + JSON.stringify(full.status));
ok(full.cards.length >= 400 && full.cards.every(c => c.map >= 0 && c.map <= 40 && c.run && c.src), `${full.cards.length} cards on Maps 0-40, each with a run and a source`);
ok(full.fights.length === 41, '41 maps of fights');
const bosses = full.fights.map(f => [f.n, f.rows.find(r => r.boss)]).filter(([, r]) => r);
ok(bosses.length === 41 && bosses.every(([m, r]) => r.k === 2 + Math.max(0, Math.floor((m - 1) / 10))), 'BOSSLVL1: k = 2 on Maps 0-10, 3 on 11-20, 4 on 21-30, 5 on 31-40');
ok(bosses.every(([, r]) => r.exp === full.stepDust[r.k]), 'the boss EXP is the forge step k → k+1 of canonical/upgrade-costs.json');
ok(['ok', 'pending'].includes(opt.status.skillvar1.slice(0, 7)) && opt.status.packs2 === 'pending' && opt.status.faction2 === 'pending' && opt.packs2 === null && opt.faction2 === null, 'skipped late inputs read pending');
ok(opt.cards.length > 0 && opt.cards.every(c => !c.src.startsWith('faction')), 'without FACTION2 no card reads faction');
ok(none.cards.length === 0 && none.fights.length === 0 && Object.values(none.status).every(s => s === 'pending'), 'every input missing: empty lists, all pending');
if (full.status.faction2 === 'ok') ok(full.cards.some(c => /^faction \(.+\)$/.test(c.src)), 'FACTION2 cards read "faction (side)"');

// unknown shapes: a temp root that links everything but two odd proposals
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'review1-'));
fs.mkdirSync(path.join(T, 'docs', 'design'), { recursive: true });
fs.symlinkSync(path.join(ROOT, 'canonical'), path.join(T, 'canonical')); fs.symlinkSync(path.join(ROOT, 'docs', 'balance'), path.join(T, 'docs', 'balance'));
if (fs.existsSync(path.join(ROOT, 'arena_app.js'))) fs.symlinkSync(path.join(ROOT, 'arena_app.js'), path.join(T, 'arena_app.js'));
for (const f of ['cardmap1-2026-11-30.json', 'field3-2026-12-01.json']) fs.symlinkSync(path.join(ROOT, 'docs', 'design', f), path.join(T, 'docs', 'design', f));
fs.writeFileSync(path.join(T, 'docs', 'design', 'packs2-2026-12-01.json'), JSON.stringify({ _about: 'x', plan: [{ what: 'odd' }] }));
fs.writeFileSync(path.join(T, 'docs', 'design', 'faction2-2026-12-01.json'), '{"broken": ');
const odd = data(T);
ok(/shape not recognised/.test(odd.status.packs2) && odd.packs2raw && odd.packs2raw.plan, 'PACKS2 in an unknown shape: kept as raw data');
ok(/^error/.test(odd.status.faction2), 'FACTION2 that does not parse: an error status, no crash');
fs.rmSync(T, { recursive: true, force: true });

// wiring
const bh = fs.readFileSync(path.join(HUB, 'build_hub.py'), 'utf8');
ok(/RVD\.review\(ROOT\)/.test(bh) && /id="p-review"/.test(bh) && /review:\[\['review'/.test(bh), 'build_hub.py inlines RV_DATA, the p-review panel and the Review group');
ok(/TABS = \['master', 'review'/.test(fs.readFileSync(path.join(HUB, 'build.py'), 'utf8')), "the hub check renders the review tab");

// 2. the page, on a stub
const css = ['cardtable_tab.css', 'mapcards_tab.css', 'review_tab.css'].map(f => fs.readFileSync(path.join(HUB, f), 'utf8')).join('\n');
const page = d => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{--bg:#f4ecd8;--surface:#fffaf0;--surface-2:#efe3c8;--ink:#2b2216;--ink-muted:#6b5a43;--line:#dccaa5;--accent:#2f6b3a;--accent-ink:#fff;--link:#2f5f8a;}
body{margin:0;font:16px Nunito,system-ui,sans-serif;background:var(--bg);color:var(--ink);} .dec-seg{display:flex;} ${css}</style></head><body><section class="panel" id="p-review"><div class="rv" id="rvHost"></div></section>
<script>window.hub = {onShow:{}, hasCard: id=> id === 'farm-dog'}; const RV_DATA = ${JSON.stringify(d).replace(/<\//g, '<\\/')};</script>
<script>${fs.readFileSync(path.join(HUB, 'review_tab.js'), 'utf8')}</script><script>hub.onShow.review();</script></body></html>`;
let pw; try { pw = require('playwright'); } catch (e) { pw = null; }
(async () => {
  let b = null; if (pw) { try { b = await pw.chromium.launch(); } catch (e) { b = null; } }
  if (!b) { console.log('review1: browser part skipped (no playwright / Chromium)'); }
  else {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review1p-'));
    for (const [name, d] of [['full', full], ['opt', opt], ['none', none]]) {
      const f = path.join(dir, name + '.html'); fs.writeFileSync(f, page(d));
      for (const w of [390, 1366]) {
        const p = await b.newPage({ viewport: { width: w, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
        await p.goto('file://' + f); const txt = {};
        for (const v of ['cards', 'skir', 'packs', 'fac']) {
          await p.click(`[data-rv=${v}]`); await p.evaluate(() => document.querySelectorAll('#rvHost details').forEach(x => x.open = true));
          txt[v] = await p.evaluate(() => document.getElementById('rvHost').innerText);
          const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          ok(over <= 1, `${name} ${v} at ${w}: no sideways scroll (${over}px)`);
        }
        ok(!errs.length, `${name} at ${w}: no page error ${errs.slice(0, 2).join(' | ')}`);
        if (name === 'full') {
          ok(/Map 0 · Bramblewood Outskirts/.test(txt.cards) && /cards · ⚡ \d+% trigger · \d+ combo · \d+ simple/.test(txt.cards), `full ${w}: card list by map with run totals`);
          ok(/→/.test(txt.cards) && /Flags: ✨ magical/.test(txt.cards), `full ${w}: effects today → proposed and the flag legend`);
          ok(/👹 0-4/.test(txt.skir) && /\+EXP of step 2→3/.test(txt.skir) && /\+EXP of step 5→6/.test(txt.skir) && /🌦/.test(txt.skir), `full ${w}: fights with fields, bosses with their EXP step`);
          ok(full.packs2 ? /Pack 1/.test(txt.packs) : /PACKS2 pending/.test(txt.packs), `full ${w}: packs (PACKS2 or pending)`);
          ok(full.faction2 ? /Predictable track/.test(txt.fac) && /Generic cards in the faction pack/.test(txt.fac) : /FACTION2 pending/.test(txt.fac), `full ${w}: factions (FACTION2 or pending)`);
          if (w === 390) { await p.click('[data-rv=cards]'); await p.check('#rvFlag');
            const shown = await p.evaluate(() => [...document.querySelectorAll('#rvHost .rv-c')].every(c => c.classList.contains('is-fl')));
            ok(shown, 'flagged only: every card shown carries a flag');
            await p.selectOption('#rvSrc', 'skirmish'); ok(await p.evaluate(() => [...document.querySelectorAll('#rvHost .rv-src')].every(s => s.textContent === 'skirmish')), 'source filter: skirmish only'); }
        }
        if (name === 'opt') ok(/PACKS2 pending/.test(txt.packs) && /FACTION2 pending/.test(txt.fac) && /Pack 1/.test(txt.packs), `opt ${w}: PACKS2 / FACTION2 pending, CARDMAP1's packs shown until then`);
        if (name === 'none') ok(/CARDMAP1 pending/.test(txt.cards) && /FIELD3 pending/.test(txt.skir) && /PACKS2 pending/.test(txt.packs), `none ${w}: each view says pending`);
        await p.close();
      }
    }
    fs.rmSync(dir, { recursive: true, force: true }); await b.close();
  }
  console.log(`review1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
