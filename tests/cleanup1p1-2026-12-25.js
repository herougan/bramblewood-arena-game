// 2026-12-25 (package CLEANUP1-P1; playwright): dated designer notes are the lazy card-notes data file, not the app script. 1. the build; 2. the Admin
// card detail and the card editor show the note; 3. a notes file that does not load never blanks a note.
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib'), I = require('../bramblewood-integrity.js');
const ROOT = L.ROOT, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8'), DATED = /\b20\d\d-\d\d-\d\d\b/;
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } };
const js = fs.readdirSync(path.join(ROOT, 'assets/js')), one = r=> js.find(f=> r.test(f)), app = rd('assets/js/' + one(/^app\./)), nf = one(/^card-notes\./);
const live = JSON.parse(rd('canonical/cards.json')).filter(c=> !c.pool), dated = live.filter(c=> DATED.test(c.creatorNote || ''));
const w = {}; new Function('window', rd('assets/js/' + nf))(w); const notes = w.__BW_DATA['card-notes'];
ok(dated.length > 0 && Object.keys(notes).length === dated.length && dated.every(c=> notes[c.id] === c.creatorNote), '1. the notes file is the canonical dated notes');
const base = app.slice(app.indexOf('const CARD_DEFS_BASELINE = '), app.indexOf('const POOL_CARD_DEFS = '));
ok(base.length > 1e5 && !base.includes('"creatorNote":"20'), '1. no dated note in the app script\'s cards');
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
      return {box: document.getElementById('fCreatorNote').value.trim(), ready: bwDataReady('card-notes'), saved: readEditorFormIntoCard().creatorNote, hash: currentCardDataHash()}; })()`);
    ok(v.ready && v.box === NOTE && v.saved === NOTE, '2. the editor opens with the note, and reads it back whole');
    ok(v.hash === hash && reqs.length === 1, '2. the card-data hash does not move; one fetch');
    await ctx.close(); ({ctx, pg} = await open(true));
    const g = await pg.evaluate(`(async()=>{ adminModeEnabled = true; await openCardEditor('${ID}'); for(let i = 0; i < 100 && !document.getElementById('fCreatorNote'); i++) await new Promise(r=> setTimeout(r, 100));
      const c = readEditorFormIntoCard(), blank = c.creatorNote; document.getElementById('fCreatorNote').value = 'typed'; return {ready: bwDataReady('card-notes'), blank: blank === undefined ? null : blank, typed: readEditorFormIntoCard().creatorNote}; })()`);
    ok(!g.ready && g.blank === null && g.typed === 'typed', '3. notes file missing: no empty note is written, a typed one is ' + JSON.stringify(g));
    await ctx.close();
  }catch(e){ ok(false, 'browser run failed: ' + e.message); } finally { await b.close(); S.srv.close(); }
  console.log(`cleanup1p1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
