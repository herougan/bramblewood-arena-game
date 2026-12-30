// 2026-12-25 (package CLEANUP1-P1; playwright): dated designer notes are the lazy card-notes data file, not the app script. 1. the build; 2. the Admin
// card detail and the card editor show the note; 3. a notes file that does not load never blanks a note.
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib'), I = require('../bramblewood-integrity.js');
const ROOT = L.ROOT, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8'), DATED = /\b20\d\d-\d\d-\d\d\b/;
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } };
const js = fs.readdirSync(path.join(ROOT, 'assets/js')), one = r=> js.find(f=> r.test(f)), app = require('./lib/built-page.js').appText({raw: true}), nf = one(/^card-notes\./);
const live = JSON.parse(rd('canonical/cards.json')).filter(c=> !c.pool), dated = live.filter(c=> DATED.test(c.creatorNote || ''));
const w = {}; new Function('window', rd('assets/js/' + nf))(w); const notes = w.__BW_DATA['card-notes'];
ok(dated.length > 0 && Object.keys(notes).length === dated.length && dated.every(c=> notes[c.id] === c.creatorNote), '1. the notes file is the canonical dated notes');
// 2026-12-30 (OPT1): the baseline cards are a data file, a JSON.parse string; the slice ends where the leaders (who keep their notes in the page) begin
const cardsFile = rd('assets/js/' + one(/^cards\./)).replace(/\\"/g, '"'), base = cardsFile.slice(cardsFile.indexOf('"CARD_DEFS_BASELINE":'), cardsFile.indexOf('"CHARACTER_DEFS":'));
ok(base.length > 1e5 && !/"creatorNote":"20/.test(base), '1. no dated note in the app script\'s cards');
ok(I.cardDataHash([{id: 'a', attack: 1, creatorNote: 'x'}]) === I.cardDataHash([{id: 'a', attack: 1}]), '1. a note is outside the card-data hash');
const ID = dated.find(c=> !c.token && !c.test).id, NOTE = notes[ID].trim();
(async()=>{
  const S = await L.serve(), b = await L.launch();
  const open = async block=>{ const ctx = await b.newContext({viewport: {width: 1200, height: 800}}), pg = await ctx.newPage(), reqs = []; await pg.addInitScript(L.INIT);
    pg.on('request', r=>{ if(/card-notes\./.test(r.url())) reqs.push(1); }); if(block) await pg.route(/card-notes\./, r=> r.abort());
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'load'}); await pg.waitForTimeout(2000); return {ctx, pg, reqs}; };
  try{
    let {ctx, pg, reqs} = await open(false);
    ok(reqs.length === 0, '2. boot does not fetch the notes');
    const hash = await pg.evaluate("currentCardDataHash()");
    await pg.evaluate(`openCardDetail('${ID}', {codex:true})`); await pg.waitForTimeout(500);
    ok(reqs.length === 0 && !(await pg.$('.creator-note')), '2. a player sees no dated note and fetches nothing');
    await pg.evaluate(`adminModeEnabled = true; openCardDetail('${ID}', {codex:true})`);
    ok(await pg.waitForSelector('#cardDetailOverlay .creator-note', {timeout: 10000}).then(()=> true, ()=> false), '2. Admin: the card detail shows the note');
    await ctx.close(); ({ctx, pg, reqs} = await open(false)); // a fresh page: the editor is the first to ask
    const v = await pg.evaluate(`(async()=>{ adminModeEnabled = true; await openCardEditor('${ID}'); for(let i = 0; i < 100 && !document.getElementById('fCreatorNote'); i++) await new Promise(r=> setTimeout(r, 100));
      return {box: document.getElementById('fCreatorNote').value.trim(), ready: bwDataReady('card-notes'), saved: readEditorFormIntoCard().creatorNote, cleared: (document.getElementById('fCreatorNote').value = '', readEditorFormIntoCard().creatorNote), hash: currentCardDataHash()}; })()`);
    ok(v.ready && v.box === NOTE && v.saved === NOTE, '2. the editor opens with the note, and reads it back whole');
    ok(v.cleared === '', '2. clearing the box on purpose clears the note');
    ok(v.hash === hash && reqs.length === 1, '2. the card-data hash does not move; one fetch');
    await ctx.close(); ({ctx, pg} = await open(true));
    const g = await pg.evaluate(`(async()=>{ adminModeEnabled = true; await openCardEditor('${ID}'); for(let i = 0; i < 100 && !document.getElementById('fCreatorNote'); i++) await new Promise(r=> setTimeout(r, 100));
      const c = readEditorFormIntoCard(), blank = c.creatorNote; document.getElementById('fCreatorNote').value = 'typed'; return {ready: bwDataReady('card-notes'), blank: blank === undefined ? null : blank, typed: readEditorFormIntoCard().creatorNote}; })()`);
    // case b: the form was drawn blank, then the notes arrive while it is open: a read leaves the note alone, the saved row gets it back
    const late = await pg.evaluate(`(async()=>{ closeCardEditor(); await openCardEditor('${ID}'); const box = document.getElementById('fCreatorNote'), blank = box.value; __BW_DATA = Object.assign(window.__BW_DATA || {}, {'card-notes': ${JSON.stringify({[ID]: NOTE})}}); await bwData('card-notes');
      editingCard.creatorNote = getCardDefs()['${ID}'].creatorNote; const kept = readEditorFormIntoCard().creatorNote; delete editingCard.creatorNote; const c = readEditorFormIntoCard(); liveCards[c.id] = JSON.parse(JSON.stringify(c)); invalidateCardDefs(); return {blank, kept, row: getCardDefs()['${ID}'].creatorNote}; })()`);
    ok(late.blank === '' && late.kept === NOTE && late.row === NOTE, '3. notes arriving under an open blank editor are not wiped ' + JSON.stringify(late).slice(0, 200));
    // case a: a note-less row (saved before the load) comes back from the poll; the next editor save keeps the note; a cleared row stays cleared
    const poll = await pg.evaluate(`(async()=>{ closeCardEditor(); const r = JSON.parse(JSON.stringify(CARD_DEFS_BASELINE['${ID}'])); delete r.creatorNote; liveCards['${ID}'] = r; onCardsChanged(); await openCardEditor('${ID}');
      const box = document.getElementById('fCreatorNote').value.trim(), saved = readEditorFormIntoCard().creatorNote; liveCards['${ID}'] = Object.assign({}, r, {creatorNote: ''}); onCardsChanged(); return {box, saved, cleared: getCardDefs()['${ID}'].creatorNote}; })()`);
    ok(poll.box === NOTE && poll.saved === NOTE && poll.cleared === '', '3. a polled row without a note gets it back, a cleared one stays cleared ' + JSON.stringify(poll).slice(0, 200));
    ok(!g.ready && g.blank === null && g.typed === 'typed', '3. notes file missing: no empty note is written, a typed one is ' + JSON.stringify(g));
    await ctx.close();
  }catch(e){ ok(false, 'browser run failed: ' + e.message); } finally { await b.close(); S.srv.close(); }
  console.log(`cleanup1p1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
