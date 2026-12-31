#!/usr/bin/env node
// 2026-12-23 (package DECK2, owner 12-23 07:37, board 22.4): the deck list is a tile grid, the Bramble one of each deck's 4 cards, a plain
// star, Share / Delete by swipe or ⋯; the editor finds pool cards, has a Stats toggle (off) and Suggest swap with Undo.
//   --no-browser skips the browser part (the real page at 1366 and 390).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const DC = require(path.join(ROOT, 'bramblewood-deckcheck.js'));

// the chosen card only: suggest(ctx.only) never takes another card out
const defs = {a:{attack:1, health:2, wait:1}, b:{attack:1, health:1, wait:1}, c:{attack:4, health:9, wait:1}};
const ctx = {defs, swapClearlyBetter: (i, o)=> i.attack > o.attack, swapOutAllowed: ()=> true, eligible: ()=> true, strength: d=> d.attack * 2 + d.health, deckPower: ()=> 0};
const s = DC.suggest({a:2, b:2}, ['c'], Object.assign({only:'a'}, ctx));
ok(s.out === 'a' && s.in === 'c', 'only: the picked card goes out ' + JSON.stringify(s));
ok(JSON.stringify(DC.revert(DC.apply({a:2, b:2}, s), s)) === JSON.stringify({b:2, a:2}) || DC.revert(DC.apply({a:2, b:2}, s), s).a === 2, 'apply / revert');
ok(/tests\/deck2-2026-12-23\.js/.test(fs.readFileSync(path.join(ROOT, 'tests/run-all.sh'), 'utf8')), 'in run-all.sh');

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const http = require('http'), mime = {'.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json'};
  const srv = http.createServer((q, r)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': mime[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
  await new Promise(r=> srv.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${srv.address().port}/index.html`;
  const INIT = "try{ localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); }catch(e){}";
  // two decks, sixty cards unlocked for this device, swaps judged by the Map 0-1 rule so a fresh deck has one to offer (2026-12-31: with the undiscovered ones, true; a fresh device lists only 1 discovered card, 2 before FOLD11, so nothing was unlocked; the collection reward sixty cards earn stays shut, it lay over the page)
  const SETUP = "(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} localStorage.setItem(DECK_SLOTS_KEY, '3'); schedulePackReveals = ()=>{}; getDraftableIds(true).slice(0, 60).forEach(id=>{ try{ myDiscoveredCardIds.add(id); grantCardCopy(id); grantCardCopy(id); }catch(e){} }); swapMuchBetterOn = ()=> false; const d = createNewDeck(); d.name = 'Second'; d.counts = Object.assign({}, myDecks[0].counts); saveMyDecks(); switchActiveDeck(myDecks[0].id); setMainDeck(myDecks[0].id); switchTab('deck'); return 1; })()";
  const b = await pw.chromium.launch({executablePath: EXE, args: ['--no-sandbox']}); const errs = [];
  try{
    for(const w of [1366, 390]){
      const c = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 860}, hasTouch: w < 700});
      await c.route(/supabase|googleapis|accounts\.google/, r=> r.abort());
      const pg = await c.newPage(); pg.on('pageerror', e=> errs.push(w + ' ' + String(e))); pg.setDefaultTimeout(120000);
      await pg.addInitScript(INIT); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 180000}); await pg.waitForTimeout(2500); await pg.evaluate(SETUP); await pg.waitForTimeout(800);
      const l = await pg.evaluate("[...document.querySelectorAll('.dl-row')].map(r=> ({four: r.querySelectorAll('.dl-four > .dl-c').length, br: r.querySelectorAll('.dl-c.is-bramble').length, star: r.querySelector('[data-dl-main]').textContent, w: Math.round(r.getBoundingClientRect().width), h: Math.round(r.getBoundingClientRect().height), acts: getComputedStyle(r.querySelector('.dl-acts')).visibility}))");
      ok(l.length === 2 && l.every(r=> r.four === 4 && r.br === 1 && r.acts === 'hidden') && l[0].star === '★' && l[1].star === '☆' && l[0].w === l[1].w, `@${w} two tiles, 4 cards with the Bramble, star on the main ${JSON.stringify(l)}`);
      if(w < 700){ // swipe left on the second tile
        await pg.evaluate("(()=>{ const f = document.querySelectorAll('.dl-face')[1], r = f.getBoundingClientRect(), ev = (t, x)=> f.dispatchEvent(new PointerEvent(t, {pointerType:'touch', clientX:x, clientY:r.top + 40, bubbles:true})); ev('pointerdown', r.right - 20); ev('pointermove', r.right - 90); ev('pointerup', r.right - 90); f.querySelector('.dl-open').click(); })()");
      } else await pg.click('.dl-row:nth-child(2) [data-dl-more]');
      await pg.waitForTimeout(400);
      const o = await pg.evaluate("({open: document.querySelectorAll('.dl-row.is-open').length, editing: deckEditingId, acts: [...document.querySelectorAll('.dl-row.is-open .dl-acts button')].map(x=> x.textContent.trim())})");
      ok(o.open === 1 && !o.editing && o.acts.length === 2 && /Share/.test(o.acts[0]) && /Delete/.test(o.acts[1]), `@${w} ${w < 700 ? 'swipe' : 'the row menu'} shows Share and Delete only ${JSON.stringify(o)}`);
      await pg.click('.dl-row.is-open [data-dl-del]'); await pg.click('.dl-row.is-open [data-dl-del]'); await pg.waitForTimeout(400);
      ok(await pg.evaluate("myDecks.length") === 1, `@${w} two taps delete`);
      await pg.click('.dl-row .dl-name'); await pg.waitForTimeout(800);
      const e = await pg.evaluate("({ed: !!deckEditingId, on: document.querySelector('[data-deck-stats]').getAttribute('aria-pressed'), stats: !!document.querySelector('#deckHeroBanner .dt-stats'), swaps: document.querySelectorAll('#myDeckList .dchip-swap').length})");
      ok(e.ed && e.on === 'false' && !e.stats && e.swaps > 0, `@${w} editor: Stats off by default, ⇄ on deck cards ${JSON.stringify(e)}`);
      await pg.click('[data-deck-stats]'); await pg.waitForTimeout(300);
      ok(await pg.evaluate("!!document.querySelector('#deckHeroBanner .dt-stats') && !!(document.querySelector('.dt-stats').compareDocumentPosition(document.getElementById('myDeckList')) & 4)"), `@${w} Stats on: above the deck's cards`);
      // search finds a pool card
      await pg.click('#deckSearch'); await pg.waitForTimeout(900);
      const name = await pg.evaluate("getCardDefs()[document.querySelector('#myDeckPool .card-tile').dataset.defid].name");
      await pg.fill('#deckSearch', name); await pg.waitForTimeout(500);
      const q = await pg.evaluate("({focus: document.activeElement.id, seen: document.getElementById('deckSearch').getBoundingClientRect().top < innerHeight, names: [...document.querySelectorAll('#myDeckPool .card-tile')].map(t=> getCardDefs()[t.dataset.defid].name), w: Math.round(document.querySelector('#myDeckPool .card-tile').getBoundingClientRect().width)})");
      ok(q.focus === 'deckSearch' && q.seen && q.names.includes(name) && q.names.every(x=> x.toLowerCase().includes(name.toLowerCase())) && q.w >= 140, `@${w} the search takes focus; "${name}" found, shown big ${JSON.stringify(q)}`);
      // Suggest swap: legal, never a leader, Undo restores
      const before = await pg.evaluate("JSON.stringify(Object.entries(myDeckCounts).filter(x=> x[1]).sort())");
      await pg.click('#deckSwapBtn'); await pg.waitForTimeout(600);
      const sw = await pg.evaluate("(()=>{ const c = deckSwapSuggestion(null, []); return c.none ? c : {out: c.out, in: c.in, legal: swapClearlyBetter(getCardDefs()[c.in], getCardDefs()[c.out]) && swapOutAllowed(c.out, c.in), leader: c.in === myLeaderId || c.out === myLeaderId, cards: document.querySelectorAll('.deck-swap .ds2-card').length}; })()");
      ok(sw.legal && !sw.leader && sw.cards === 2, `@${w} a legal swap, two cards shown ${JSON.stringify(sw)}`);
      if(!sw.none){
        await pg.click('.deck-swap [data-ds="swap"]'); await pg.waitForTimeout(400);
        const after = await pg.evaluate("JSON.stringify(Object.entries(myDeckCounts).filter(x=> x[1]).sort())");
        ok(after !== before && await pg.evaluate("deckDirty && deckTotal(myDeckCounts) === DECK_SIZE"), `@${w} Swap changes the draft, still 20`);
        await pg.click('.deck-swap [data-ds="undo"]'); await pg.waitForTimeout(400);
        ok(await pg.evaluate("JSON.stringify(Object.entries(myDeckCounts).filter(x=> x[1]).sort())") === before, `@${w} Undo restores the deck`);
      }
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
      // one card's ⇄
      const one = await pg.evaluate("(()=>{ const id = Object.keys(myDeckCounts).find(k=> myDeckCounts[k] && !deckSwapSuggestion(k, []).none); if(!id) return null; const s = deckSwapSuggestion(id, []); return {id, out: s.out}; })()");
      ok(one && one.id === one.out, `@${w} a picked card gets its own suggestion ${JSON.stringify(one)}`);
      await c.close();
    }
  } finally { await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors (' + errs.slice(0, 2).join(' | ') + ')');
}

(process.argv.includes('--no-browser') ? Promise.resolve() : browser()).then(()=>{
  console.log(`deck2: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
}).catch(e=>{ console.log('  x', e && e.stack || e); console.log(`deck2: ${n - fail}/${n + 1} passed`); process.exit(1); });
