#!/usr/bin/env node
// 2026-12-30 (package MAPCARDS3, owner items 19, 26, 28, C-4, A15, A18): the admin Map cards window. Static rows, then Chromium on index.html:
// one tile size, the T section, the map dropdown, the No fold, "+ Carry a card", To remove with "shows as ? until Map N" (his Diurnal edit on Map 0), nothing written to his picks by looking.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  x ' + m); } };
ok(/mapcards3-2026-12-30/.test(rd('tests/run-all.sh')), 'run-all.sh lists this test');
ok(/Package MAPCARDS3\b/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG entry');

async function browser() {
  let pw; try { pw = require('playwright'); } catch (e) { try { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } catch (_) { console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if (!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))) { console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const b = await pw.chromium.launch({ executablePath: EXE });
  try {
    for (const w of [1366, 390]) {
      const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
      await ctx.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
      const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e && e.message || e).slice(0, 200)));
      await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
      await pg.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'domcontentloaded', timeout: 180000 });
      await pg.waitForFunction("typeof switchTab === 'function' && typeof mc3Flag === 'function'", null, { timeout: 180000 }); await pg.waitForTimeout(1500);
      await pg.evaluate("ensureGroup('admin')"); // 2026-12-31 (OPT1): the admin screens are a file of their own
      const ev = (f, a) => pg.evaluate(f, a);
      // Map 0 with the Bee Forager picked (Flying and Nursing at Level 0, his own pick)
      const m0 = await ev(() => { adminModeEnabled = true; const m = mainConquestMaps().find(x => mapNumberOf(x.id) === 0).id; ui37SetFlag(m, 'bee-forager', 'yes'); pk1OpenMapCards(m); return m; });
      await pg.waitForSelector('#ui37Pros .ui37-tile', { timeout: 60000 });
      const rm = () => ev(() => [...document.querySelectorAll('#ui19McSkills .is-focus-remove')].map(li => [li.dataset.ui19Skill, (li.querySelector('.mc3-until') || {}).textContent || '', li.getAttribute('data-eng35-ctx') || li.outerHTML]));
      const s0 = await rm(), keys0 = s0.map(x => x[0]);
      ok(['flying', 'nursing'].every(k => keys0.includes(k)), `@${w} Flying and Nursing read "To remove" (${keys0})`);
      ok(s0.filter(x => x[0] === 'flying' || x[0] === 'nursing').every(x => /^Shows as \? until Map \d+$/.test(x[1])), `@${w} the second line (${s0.map(x => x[0] + ':' + x[1])})`);
      ok(s0.some(x => x[0] === 'flying' && /Bee Forager/.test(x[2])), `@${w} the carrier is named in the hover`);
      // his Diurnal edit: give a Yes card of Map 0 Diurnal at Level 0 in the editor, close it, no reload
      const d0 = s0.find(x => x[0] === 'diurnal');
      ok(!d0 || !/Bee Forager/.test(d0[2]), `@${w} the Bee Forager has no Diurnal before the edit`);
      await ev(() => { const id = 'bee-forager', d = getCardDefs()[id]; const tile = document.querySelector(`#ui37Pros .ui37-tile[data-ui37-id="${id}"] .rv1-tile`); ui13EditFromGallery(document.getElementById('pk1MapCardsOverlay'), tile);
        liveCards[id] = Object.assign({}, d, { effects: Object.assign({}, d.effects, { diurnal: true }) }); ceSavedIds.add(id); closeCardEditor(); });
      await pg.waitForTimeout(300);
      const s1 = await rm();
      ok(s1.some(x => x[0] === 'diurnal' && x[1] === 'Shows as ? until Map 1' && /Bee Forager/.test(x[2])), `@${w} Diurnal reads "To remove" at once (${s1.map(x => x[0] + ':' + x[1])})`);
      // one size, three rows under the card, the pip clear of the first row
      const g = await ev(() => { const t = [...document.querySelectorAll('#ui37Pros [data-ui37-grp] .ui37-tile')]; t.forEach(x => x.style.contentVisibility = 'visible');
        const box = e => e.getBoundingClientRect(); return { w: [...new Set(t.map(x => Math.round(box(x).width)))], h: [...new Set(t.map(x => Math.round(box(x).height)))], n: t.length,
          over: t.filter(x => { const p = x.querySelector('.vis4-mc-card .vis4-pip, .vis4-mc-card .card-pip, .vis4-mc-card .pips'); const r = x.querySelector('.rv2-pills'); return p && r && box(p).bottom > box(r).top + 1; }).length,
          wide: document.querySelector('#pk1MapCardsOverlay .pk1-mc-modal').scrollWidth - document.querySelector('#pk1MapCardsOverlay .pk1-mc-modal').clientWidth }; });
      ok(g.n > 20 && g.w.length === 1 && g.h.length === 1, `@${w} every tile one size (${g.n} tiles, w ${g.w}, h ${g.h})`);
      const cut = await ev(() => [...document.querySelectorAll('#ui37Pros [data-ui37-grp] .ui37-tile')].flatMap(t => [...t.querySelectorAll('.ui37-pills, .rv2-pills, .mc3-row3')].filter(r => r.scrollWidth > r.clientWidth + 1).map(r => t.dataset.ui37Id + ' ' + r.className + ' ' + (r.scrollWidth - r.clientWidth))));
      ok(!cut.length, `@${w} no row is cut off (${cut.length}: ${cut.slice(0, 4)})`);
      const read = await ev(() => { const t = [...document.querySelectorAll('#ui37Pros [data-ui37-grp="new"] .ui37-tile')], top = t[0].offsetTop;
        return { small: Math.min(...t.flatMap(x => [...x.querySelectorAll('.ui37-pills > *, .rv2-pills > *')]).filter(e => e.offsetWidth).map(e => parseFloat(getComputedStyle(e).fontSize))), row: t.filter(x => x.offsetTop === top).length, tut: document.querySelectorAll('#pk1MapCardsOverlay [data-ui51-go="mtut"]').length }; });
      ok(read.small >= 11 && read.row >= (w > 560 ? 6 : 2) && !read.tut, `@${w} facts at 11 px or more, 6+ a row on desktop, no Tutorial button (${JSON.stringify(read)})`);
      ok(g.over === 0 && g.wide <= 1, `@${w} no pip over row 1, no sideways scroll (${g.over}, ${g.wide})`);
      // dropdown: T first, numbers, side maps under their map; no arrows
      const dd = await ev(() => ({ o: [...document.querySelectorAll('#ui39Head [data-mc3-map] option')].map(x => [x.value, x.textContent]), arrows: document.querySelectorAll('.ui37-go').length }));
      ok(dd.arrows === 0 && dd.o[0][0] === 'T' && /^0 · /.test(dd.o[1][1]) && dd.o.some(x => /↳/.test(x[1])), `@${w} the map dropdown (${dd.o.slice(0, 4).map(x => x[1])})`);
      // No -> the closed fold, stored as No; Yes brings it back
      const f = await ev(m => { const q = s => document.querySelector(s), id = q('#ui37Pros [data-ui37-grp="new"] .ui37-tile').dataset.ui37Id, sel = `#ui37Pros .ui37-tile[data-ui37-id="${id}"]`;
        q(sel + ' [data-ui37-flag="no"]').click(); const a = { stored: ui37Ent(m).no.includes(id), inFold: !!q(sel).closest('.mc3-off'), open: q('.mc3-off').open, title: q('.mc3-off summary').textContent };
        q(sel + ' [data-ui37-flag="yes"]').click(); a.back = !q(sel).closest('.mc3-off') && ui37Ent(m).yes.includes(id); a.lines = [...document.querySelectorAll('.mc3-line')].map(x => x.textContent); return a; }, m0);
      ok(f.stored && f.inFold && !f.open && /^Not on this map \(\d+\)$/.test(f.title) && f.back, `@${w} No moves to the closed fold, one tap brings it back (${JSON.stringify(f)})`);
      ok(f.lines.length === 2, `@${w} one line each for NEW! and Carried`);
      // T: Map 0 carries them with a "T" pill and they count without a row in his picks
      const t = await ev(m => { const car = [...document.querySelectorAll('#ui37Pros [data-ui37-grp="carried"] .ui37-tile')], tt = car.filter(x => x.querySelector('.ui37-from.is-tut'));
        const x = tt[0] && tt[0].dataset.ui37Id; const e = ui37Picks[m], keep = e.yes; e.yes = keep.filter(i => i !== x); const unwritten = mc3Flag(m, x); e.yes = keep;
        return { n: tt.length, pill: tt[0] && tt[0].querySelector('.ui37-from.is-tut').textContent, yes: x && tt[0].classList.contains('is-yes'), unwritten, count: +document.querySelector('[data-ui37-ct="c"] .ui37-x').textContent }; }, m0);
      ok(t.n >= 7 && t.pill === 'T' && t.yes && t.unwritten === 'yes' && t.count >= t.n, `@${w} Map 0 Carried has the T cards (${JSON.stringify(t)})`);
      // + Carry a card: from an earlier map (Map 1 can take a Map 0 Yes card)
      const c = await ev(m => { const m1 = mainConquestMaps().find(x => mapNumberOf(x.id) === 1).id; pk1OpenMapCards(m1); const o = [...document.querySelectorAll('#mc3Cards option')].filter(x => !document.querySelector(`#ui37Pros .ui37-tile[data-ui37-id="${x.dataset.id}"]`))[0] || document.querySelector('#mc3Cards option');
        const inp = document.querySelector('[data-mc3-carry]'), id = o.dataset.id; inp.value = o.value; inp.dispatchEvent(new Event('change', { bubbles: true }));
        const tile = document.querySelector(`#ui37Pros .ui37-tile[data-ui37-id="${id}"]`); return { id, grp: tile && tile.closest('[data-ui37-grp]').dataset.ui37Grp, yes: ui37Ent(m1).yes.includes(id) }; }, m0);
      ok(c.grp === 'carried' && c.yes, `@${w} + Carry a card adds it to Carried with Yes (${JSON.stringify(c)})`);
      // the T window, from the dropdown; looking writes nothing
      const before = await ev(() => JSON.stringify(ui37Picks));
      await pg.selectOption('#ui39Head [data-mc3-map]', 'T'); await pg.waitForTimeout(200);
      const tv = await ev(() => ({ n: document.querySelectorAll('#pk1MapCardsOverlay .ui37-tile').length, btn: document.querySelectorAll('#pk1MapCardsOverlay [data-ui37-flag]').length, sel: document.querySelector('[data-mc3-map]').value }));
      ok(tv.n >= 7 && tv.btn === 0 && tv.sel === 'T', `@${w} the T section (${JSON.stringify(tv)})`);
      await pg.selectOption('#pk1MapCardsOverlay [data-mc3-map]', m0); await pg.waitForSelector('#ui37Pros .ui37-tile');
      ok(before === await ev(() => JSON.stringify(ui37Picks)), `@${w} opening the maps writes no pick`);
      ok(!errs.length, `@${w} no page errors (${errs.join(' | ')})`);
      await ctx.close();
    }
  } finally { await b.close(); }
}
browser().catch(e => { ok(false, 'browser: ' + (e && e.message || e)); }).then(() => { console.log(fail ? `${fail} of ${n} FAILED` : `all ${n} passed`); process.exit(fail ? 1 : 0); });
