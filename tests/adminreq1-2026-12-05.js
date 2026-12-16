#!/usr/bin/env node
// 2026-12-05 (package ADMINREQ1, owner 13:37): "Card wanted" requests on a map's card list, and art flags that hide when the art changes.
//   static: texts in 12 packs, tool, run-all.sh. browser: the dialog adds a want (row shape published), tile shows, a met want hides (toggle shows it), removal,
//   an art flag hides after its card's art changes and an old flag without the field shows, non-admin sees nothing; the pull tool reads a dump.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  x ' + m); } };
ok(/adminreq1-2026-12-05/.test(rd('tests/run-all.sh')), 'run-all.sh lists this test');
const tx = rd('bramblewood-texts.js');
['btn', 'title', 'body', 'search', 'note', 'add', 'cancel', 'wanted', 'met', 'show-met', 'remove'].forEach(k => { ok(tx.includes('"ui.ar1-' + k + '"'), 'text key ui.ar1-' + k);
  const en = (tx.match(new RegExp('"ui\\.ar1-' + k + '": "([^"]*)"')) || [])[1];
  for (const c of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']) ok(en && JSON.parse(rd('lang/' + c + '.json'))[en], c + ' has "' + en + '"'); });
// the tool
{ const dir = fs.mkdtempSync('/tmp/ar1-'), f = path.join(dir, 'rows.json');
  fs.writeFileSync(f, JSON.stringify([{ id: '__cfg:card-wants:mh', data: { kind: 'card-wants', mapId: 'mh', mapNo: 1, wants: [{ skill: 'noSuchSkill', note: 'n1' }, { skill: 'armor' }] } },
    { id: '__cfg:map-picks:mh', data: { yes: ['otter-centurion'] } },     { id: 'otter-centurion', data: { id: 'otter-centurion', effects: { armor: 2 }, art: 'x', artReview: { status: 'rejected', reason: 'old' } } },
    { id: 'zzz', data: { id: 'zzz', art: 'x', artReview: { status: 'rejected', reason: 'stale', art: '9:zz' } } }]));
  const o = cp.execSync('node ' + path.join(ROOT, 'tools/admin/pull_requests.js') + ' ' + f + ' --all').toString();
  ok(/WANT .*noSuchSkill - n1 +\[open\]/.test(o) && /WANT .*armor +\[met\]/.test(o), 'tool: open and met wants (met via the map picks): ' + o);
  ok(/ART +otter-centurion.*\[live\]/.test(o) && /ART +zzz.*\[art changed\]/.test(o), 'tool: old flag live, changed-art flag stale');
  ok(!/zzz/.test(cp.execSync('node ' + path.join(ROOT, 'tools/admin/pull_requests.js') + ' ' + f).toString()), 'tool: stale flags hidden without --all'); }

async function browser() {
  let pw; try { pw = require('playwright'); } catch (e) { try { pw = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } catch (_) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (__) { console.log('  (browser part skipped: no playwright)'); return; } } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if (!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))) { console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({ executablePath: EXE });
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
    await ctx.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e && e.message || e).slice(0, 200)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'domcontentloaded', timeout: 180000 });
    await pg.waitForFunction("typeof switchTab === 'function' && typeof mpEntry === 'function'", null, { timeout: 180000 }); await pg.waitForTimeout(1500);
    // 2026-12-16 (TESTFIX1216E): the page's own cloud start-up ends 4-5 s later here (guest: refreshCloudCardAdmin sets cloudCardAdmin = false); landing inside a
    // 500 ms publish wait it dropped the removal's publish (CI run 49811030597). Set the admin flag after it ends (ui12CloudInitDone), so nothing resets it mid-test.
    await pg.waitForFunction('ui12CloudInitDone', null, { timeout: 180000 });
    // capture what would be published
    await pg.evaluate(() => { window.__pub = []; cloudCardAdmin = true; cloudWriteCardOverride = async (id, row) => { window.__pub.push({ id, row }); return true; }; adminModeEnabled = false; });
    const top = await pg.evaluate(() => mainConquestMaps()[1].id);
    // non-admin: nothing
    await pg.evaluate(t => pk1OpenMapCards(t), top); await pg.waitForTimeout(400);
    ok(await pg.evaluate(() => !document.getElementById('ar1Wants') && !document.getElementById('ar1AddBtn')), 'non-admin: no Card wanted button');
    ok(await pg.evaluate(() => artReviewBadgeHTML({ artReview: { status: 'rejected', reason: 'r' } }) === ''), 'non-admin: no art badge');
    await pg.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(o => o.remove()); adminModeEnabled = true; });
    await pg.evaluate(t => pk1OpenMapCards(t), top); await pg.waitForTimeout(600);
    ok(await pg.evaluate(() => !!document.getElementById('ar1AddBtn')), 'admin: the Card wanted button is on the map list');
    // add a want
    await pg.evaluate(() => { cloudCardAdmin = true; }); await pg.click('#ar1AddBtn'); await pg.waitForSelector('.ar1-dialog');
    ok(await pg.evaluate(() => document.querySelector('[data-ok]').disabled), 'dialog: Add is off until a skill is picked');
    await pg.fill('.ar1-search', 'Stealth'); await pg.click('.ar1-skills li >> nth=0');
    await pg.fill('.ar1-note', 'x'.repeat(260)); await pg.click('.ar1-dialog [data-ok]'); await pg.waitForTimeout(900);
    const R = await pg.evaluate(() => ({ pub: window.__pub.filter(p => /card-wants/.test(p.id)), tiles: [...document.querySelectorAll('.ar1-tile')].map(t => t.textContent), local: ar1WantsOf(mainConquestMaps()[1].id) }));
    const row = R.pub[R.pub.length - 1];
    ok(row && row.id === '__cfg:card-wants:' + top && row.row.data.kind === 'card-wants' && row.row.data.mapId === top && Number.isInteger(row.row.data.mapNo) && row.row.data.wants.length === 1, 'row shape: ' + JSON.stringify(row && row.row.data).slice(0, 200));
    const w = row && row.row.data.wants[0];
    ok(w && typeof w.skill === 'string' && w.note.length === 200 && !isNaN(Date.parse(w.at)), 'want {skill, note <= 200, at}: ' + JSON.stringify(w && { s: w.skill, n: w.note.length, at: w.at }));
    ok(R.tiles.length === 1 && /wanted/.test(R.tiles[0]), 'the request tile shows: ' + R.tiles);
    await pg.screenshot({ path: '/tmp/ar1-want.png' });
    // met: a Yes card on this map carrying the skill hides it; the toggle shows it
    const met = await pg.evaluate(skill => { const k = mainConquestMaps()[1].id, defs = getCardDefs(), id = Object.keys(defs).find(i => cardHasSkill(defs[i], skill) && !ui47YesList(k).includes(i));
      ui37SetFlag(k, id, 'yes'); ui37Live && ui37Live.draw(); return { id, tiles: document.querySelectorAll('.ar1-tile').length, chk: !!document.getElementById('ar1MetChk') }; }, w.skill);
    ok(met.id && met.tiles === 0 && met.chk, 'a card with the skill is Yes: the want hides, "show met" appears: ' + JSON.stringify(met));
    await pg.check('#ar1MetChk'); ok(await pg.evaluate(() => document.querySelectorAll('.ar1-tile.is-met').length === 1), 'show met lists it, marked met');
    await pg.uncheck('#ar1MetChk');
    await pg.evaluate(([k, id]) => { ui37SetFlag(k, id, 'no'); ui37Live.draw(); }, [top, met.id]);
    ok(await pg.evaluate(() => document.querySelectorAll('.ar1-tile').length === 1), 'dropping the card brings the want back');
    // remove
    await pg.evaluate(() => { cloudCardAdmin = true; }); await pg.click('[data-ar1-rm="0"]'); await pg.waitForTimeout(1500);
    ok(await pg.evaluate(() => document.querySelectorAll('.ar1-tile').length === 0 && ar1WantsOf(mainConquestMaps()[1].id).length === 0), 'the admin removes it');
    ok(await pg.evaluate(() => window.__pub.filter(p => /card-wants/.test(p.id)).pop().row.data.wants.length === 0), 'the removal is published');
    // level skills count (up to 10, not 11)
    ok(await pg.evaluate(() => ar1CardCarries({ effects: {}, levelBonus: { 10: { skills: { zzz: 1 } } } }, 'zzz') && !ar1CardCarries({ effects: {}, levelBonus: { 11: { skills: { zzz: 1 } } } }, 'zzz')), 'level 10 skills count, level 11 do not');
    // art flags
    const A = await pg.evaluate(() => { const d = { art: 'data:A', artReview: { status: 'rejected', reason: 'r', art: artSig('data:A') } };
      const o = { same: !!artReviewOf(d), badge: artReviewBadgeHTML(d) !== '', old: !!artReviewOf({ art: 'data:B', artReview: { status: 'rejected', reason: 'r' } }) };
      d.art = 'data:C'; o.changed = !!artReviewOf(d); o.badgeChanged = artReviewBadgeHTML(d) !== '';
      const c = { art: 'data:A' }; applyArtReview(c, true, 'why'); o.stamped = c.artReview.art === artSig('data:A');
      const defs = getCardDefs(), id = Object.keys(defs)[0], raw = defs[id]; raw.artReview = { status: 'rejected', reason: 'q', art: artSig(raw.art) }; const before = artRejectedIds().includes(id);
      raw.art = 'data:changed'; o.listBefore = before; o.sameObj = getCardDefs()[id] === raw; o.listAfter = artRejectedIds().includes(id); delete raw.artReview; return o; });
    ok(A.same && A.badge, 'a flag shows while the art is the same'); ok(A.old, 'an old flag without the art field still shows');
    ok(!A.changed && !A.badgeChanged, 'the flag and its badge hide after the art changes'); ok(A.stamped, 'a new flag stores the art signature');
    ok(A.listBefore && !A.listAfter, JSON.stringify(A) + 'the art rejected filter counts a flag only while the art matches');
    ok(errs.length === 0, 'no page errors: ' + errs.join(' | '));
  } finally { await b.close(); }
}
browser().then(() => { console.log(fail ? 'adminreq1: ' + fail + ' of ' + n + ' checks FAILED' : 'adminreq1: all ' + n + ' checks passed'); process.exit(fail ? 1 : 0); }, e => { console.log('  x ' + (e && e.stack || e)); process.exit(1); });
