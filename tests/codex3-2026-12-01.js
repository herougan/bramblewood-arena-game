#!/usr/bin/env node
// 2026-12-01 (package UI2, CODEX3 A-D; owner CODEX3-1..3 "a"): the Codex as a book. Static: the volumes map today's sub-tabs, the How-to has a
// row per map function, the Spellbook is hidden (no slot) before Map 51. Browser: the book is picked up (top-bar book, reduced motion = no
// flight), the shelf (locked Guide slot with its map, then the Guide with a ribbon that goes once opened), a new How-to chapter drops a ribbon
// toast, the road chapter grows, Hunter's Guide run chapters filter the skills book, and a save already past the pickup gets it all silently.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const app = rd('arena_app.js'), tpl = rd('arena_template.html');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- static
const blk = (app.match(/\/\/ CODEX3:BEGIN[\s\S]*?\/\/ CODEX3:END/) || [''])[0];
ok(blk.length > 3000, 'the CODEX3 block is in arena_app.js');
ok(/id:'bestiary'[^\n]*tabs:\['browse', 'brambles', 'halloffame'/.test(blk) && /id:'guide'[^\n]*tabs:\['skills', 'maps'\][^\n]*tabOpen\('skillcodex'\)/.test(blk), 'Bestiary holds Browse / Brambles / Hall of Fame; the Hunter\'s Guide Skills / Maps, opening with the skill codex');
ok(/id:'spellbook'[^\n]*furthestMapReached\(\) > 50, hidden:true/.test(blk), 'the Magus Spellbook is hidden (no slot) until Map 51 (CODEX3-3 a)');
['nest', 'shop', 'arena', 'forge', 'smith', 'raid', 'daily', 'coop', 'market', 'scrapyard'].forEach(id=> ok(new RegExp(`\\{id:'${id}'`).test(blk), `How-to has a chapter row for ${id}`));
ok(/id="cx3BookBtn"/.test(tpl) && /\.cx3-ribbon\{/.test(tpl), 'the top-bar book and the ribbon style are in the template');
ok(/cx3Pickup\(document\.querySelector\('\[data-spot="codex"\]'\)\)/.test(app), 'the Codex spot plays the pickup');

// ---- browser
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const URL = 'file://' + path.join(ROOT, 'index.html');
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  const open = async (opts, init)=>{ const ctx = await b.newContext(Object.assign({viewport: {width: 390, height: 844}}, opts)), pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(INIT + (init || '')); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2200); return {ctx, pg}; };
  const SHELF = `[...document.querySelectorAll('.cx3-shelf .cx3-vol')].map(e=> (e.dataset.cx3vol || 'locked') + (e.classList.contains('is-on') ? '*' : '') + (e.querySelector('.cx3-ribbon') ? '^' : ''))`;
  try{
    // a new player: no book until the pickup; the pickup flies; then the shelf
    { const {ctx, pg} = await open({});
      const before = await pg.evaluate("localStorage.removeItem('bramblewood_codex3_v1'); cx3SyncBook(); document.getElementById('cx3BookBtn').hidden");
      ok(before === true, 'before the pickup there is no book in the top bar');
      const fly = await pg.evaluate(`(()=>{ unlockFeature('codex'); const spot = document.createElement('div'); spot.style.cssText = 'position:fixed;left:100px;top:400px;width:40px;height:40px'; document.body.appendChild(spot);
        cx3Pickup(spot); return {fly: !!document.querySelector('.cx3-fly'), book: !document.getElementById('cx3BookBtn').hidden}; })()`);
      ok(fly.fly && fly.book, `the pickup: the book flies to the top bar, which now holds it (${JSON.stringify(fly)})`);
      await pg.waitForTimeout(1500);
      ok(await pg.evaluate("!document.querySelector('.cx3-fly')"), 'the flying book is gone after its flight');
      await pg.evaluate("cx3Announce(); 1"); await pg.waitForTimeout(200);
      await pg.evaluate("codexSubTab = 'browse'; switchTab('codex'); 1"); await pg.waitForTimeout(500);
      const s1 = await pg.evaluate(SHELF);
      ok(s1.join() === 'bestiary*,locked,howto^', `shelf at the pickup: Bestiary open, Guide a locked slot, How-to with its ribbon, no Spellbook (${s1})`);
      ok(await pg.evaluate("/Map 9/.test(document.querySelector('.cx3-vol.is-locked').textContent)"), 'the locked slot names its map');
      // the Guide arrives: a ribbon toast, then a ribbon until opened
      await pg.evaluate("unlockFeature('skillcodex'); cx3Announce(); 1"); await pg.waitForTimeout(300);
      const toast = await pg.evaluate("[...document.querySelectorAll('.toast, #toast, [class*=toast]')].map(t=> t.textContent).join(' | ')");
      ok(/Hunter's Guide/.test(toast), `a ribbon toast names the new volume (${toast.slice(0, 120)})`);
      await pg.evaluate("renderCodex(); 1"); await pg.waitForTimeout(200);
      const s2 = await pg.evaluate(SHELF);
      ok(s2.includes('guide^'), `the Guide has a ribbon (${s2})`);
      await pg.click('[data-cx3vol="guide"]'); await pg.waitForTimeout(400);
      const g = await pg.evaluate(`({shelf: ${SHELF}, tab: codexSubTab, runs: [...document.querySelectorAll('[data-cx3run]')].map(b=> b.dataset.cx3run)})`);
      ok(g.tab === 'skills' && g.shelf.some(x=> x.startsWith('guide*')), `opening the Guide shows its Skills chapter (${JSON.stringify(g)})`);
      if(g.runs.length > 1){ const r = g.runs[1];
        await pg.click(`[data-cx3run="${r}"]`); await pg.waitForTimeout(500);
        const f = await pg.evaluate(`(()=>{ const S = codexBookState; return {run: cx3Run, all: S.entries.every(e=> e.ch === 'sk' && cx3RunOf(e.key) === cx3Run), n: S.entries.length}; })()`);
        ok(f.run === r && f.all && f.n > 0, `a run chapter shows only that run's skills (${JSON.stringify(f)})`); }
      const s3 = await pg.evaluate(SHELF);
      ok(s3.includes('guide*'), `the Guide's ribbon is gone once its chapters are opened (${s3})`);
      // How-to: a new chapter on unlock (toast, dot), the road chapter's pages, go: callers keep their sub-tab
      await pg.evaluate("unlockFeature('nest'); cx3Announce(); 1"); await pg.waitForTimeout(300);
      const toast2 = await pg.evaluate("[...document.querySelectorAll('.toast, #toast, [class*=toast]')].map(t=> t.textContent).join(' | ')");
      ok(/New in your How-to/.test(toast2), 'a new How-to chapter drops a ribbon toast');
      await pg.click('[data-cx3vol="howto"]'); await pg.waitForTimeout(400);
      const h = await pg.evaluate(`({tab: codexSubTab, chips: [...document.querySelectorAll('[data-cx3ch]')].map(b=> b.dataset.cx3ch + (b.querySelector('.cx3-dot') ? '•' : '')), pages: document.querySelectorAll('.cx3-book .cx3-pg').length})`);
      ok(h.tab === 'howto' && h.chips[0] === 'road' && h.chips.includes('nest•') && h.pages >= 10, `How-to: the road chapter first, Nest new with a dot, the road's pages (${JSON.stringify(h)})`);
      await pg.click('[data-cx3ch="nest"]'); await pg.waitForTimeout(400);
      ok(await pg.evaluate("document.querySelectorAll('.cx3-book .cx3-pg').length >= 2 && !document.querySelector('[data-cx3ch=\"nest\"] .cx3-dot')"), 'the Nest chapter shows its pages and loses its dot');
      const grow = await pg.evaluate("(()=>{ const a = cx3RoadPages().length; coachSeen.add('tl-what'); return cx3RoadPages().length - a; })()");
      ok(grow === 1, 'the road chapter grows when a lesson is met (Triggers)');
      await pg.evaluate("codexSubTab = 'maps'; renderCodex(); 1"); await pg.waitForTimeout(300);
      ok(await pg.evaluate("document.querySelector('.cx3-vol.is-on').dataset.cx3vol === 'guide'"), 'an old go: (codexSubTab maps) opens the Guide volume');
      ok(await pg.evaluate("!document.querySelector('[data-cx3vol=\"spellbook\"]') && !CX3_VOLUMES[3].open()"), 'no Spellbook slot on a fresh save');
      await ctx.close(); }
    // a save past the pickup: everything earned at once, silently (no ribbons)
    { const {ctx, pg} = await open({}, "localStorage.removeItem('bramblewood_codex3_v1');");
      const m = await pg.evaluate("FEATURE_SPOTS.forEach(sp=>{ const u = loadUnlocks(); u.unlocked[sp.key] = true; saveUnlocks(u); }); localStorage.removeItem('bramblewood_codex3_v1'); cx3SyncBook(); ({ribbon: cx3HasRibbon(), book: !document.getElementById('cx3BookBtn').hidden, seen: Object.keys(cx3State().seen).length})");
      ok(m.book && !m.ribbon && m.seen >= 5, `migration: the book is there, every earned volume and chapter read, no ribbon (${JSON.stringify(m)})`);
      await ctx.close(); }
    // reduced motion: no flight
    { const {ctx, pg} = await open({reducedMotion: 'reduce'});
      const r = await pg.evaluate("unlockFeature('codex'); cx3Pickup(document.body); ({fly: !!document.querySelector('.cx3-fly'), book: !document.getElementById('cx3BookBtn').hidden})");
      ok(!r.fly && r.book, `reduced motion: the book is simply in the bar (${JSON.stringify(r)})`);
      await ctx.close(); }
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(`codex3: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); }, e=>{ console.error(e); process.exit(1); });
