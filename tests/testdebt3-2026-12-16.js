#!/usr/bin/env node
// 2026-12-16 (package TESTDEBT3, coordinator review): the pipeline's re-fit note writer and the stat pins that read its lines.
//   1. tools/skill2_apply_cards_2026_10_31.py on a copy of canonical/cards.json (--cards): run twice on one day, then on the next day; no dated line of a
//      note is lost (each note before is the start of the note after), a same-day re-run replaces its own line, the next day adds one, the real file is untouched
//   2. tests/lib/redesign.js pipelineRefitTo / shapedTo read both stamps: the old "2026-10-31" (only after a November / December line) and the day's own
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const R = require('./lib/redesign.js');
const sha = f=> crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');

// ---- 1. the writer, on a copy
{ const real = path.join(ROOT, 'canonical', 'cards.json'), before = sha(real);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td3-refit-')), copy = path.join(dir, 'cards.json'), plan = path.join(dir, 'plan.json');
  fs.copyFileSync(real, copy);
  const all = JSON.parse(fs.readFileSync(copy, 'utf8')), by = id=> all.find(c=> c.id === id);
  // Riverside Peddler ends in an old-stamped PRICE6-era line; Plains Zebra has a "2026-10-31 SPEED1 refit" line with later dated lines after it (the old cut point)
  const IDS = ['riverside-peddler', 'plains-zebra'].filter(id=> by(id));
  ok(IDS.length === 2 && /2026-10-31 SPEED1 refit: [^]*2026-1[12]-\d\d \(/.test(by('plains-zebra').creatorNote || ''), '1. the copy holds a note with dated lines after an old SPEED1 line (plains-zebra)');
  const row = c=> ({id: c.id, inPlay: true, attack: c.attack, health: c.health + 1, stats: `${c.attack}/${c.health}`, to: `${c.attack}/${c.health + 1}`, kind: 'lift', old: {use: 0.9}, new: {use: 0.8}, after: {use: 0.95}});
  fs.writeFileSync(plan, JSON.stringify({changes: IDS.map(id=> row(by(id)))}));
  const run = date=> cp.spawnSync('python3', ['-I', path.join(ROOT, 'tools', 'skill2_apply_cards_2026_10_31.py'), '--plan', plan, '--cards', copy, '--label', 'SPEED1 refit', '--date', date], {encoding: 'utf8'});
  const notes = ()=>{ const d = JSON.parse(fs.readFileSync(copy, 'utf8')); return Object.fromEntries(IDS.map(id=> [id, d.find(c=> c.id === id)])); };
  const n0 = notes(), r1 = run('2026-12-16'), n1 = notes(), r2 = run('2026-12-16'), n2 = notes(), r3 = run('2026-12-17'), n3 = notes();
  ok(!r1.status && !r2.status && !r3.status, `1. the three runs exit 0 (${[r1, r2, r3].map(r=> r.status + (r.stderr || '').slice(0, 80))})`);
  const count = (s, d)=> (s.match(new RegExp(d + ' SPEED1 refit:', 'g')) || []).length;
  IDS.forEach(id=>{
    ok(n1[id].creatorNote.startsWith(n0[id].creatorNote) && n3[id].creatorNote.startsWith(n0[id].creatorNote), `1. ${id}: every dated line before the runs is kept`);
    ok(n2[id].creatorNote === n1[id].creatorNote && count(n2[id].creatorNote, '2026-12-16') === 1, `1. ${id}: a same-day re-run replaces its own line (one 2026-12-16 line)`);
    ok(n3[id].creatorNote.startsWith(n2[id].creatorNote) && count(n3[id].creatorNote, '2026-12-17') === 1 && count(n3[id].creatorNote, '2026-12-16') === 1, `1. ${id}: the next day adds its own line and keeps the day before`);
    ok(R.shapedTo(n3[id]), `2. ${id}: the stat pin reads the new-stamped line (${n3[id].attack}/${n3[id].health})`); });
  ok(sha(real) === before, '1. canonical/cards.json itself is untouched');
  fs.rmSync(dir, {recursive: true, force: true}); }

// ---- 2. the stat pin, one old and one new stamp
{ const mk = (a, h, note)=> ({id: 'td3-x', attack: a, health: h, creatorNote: note});
  const old = mk(2, 3, '2026-10-24 BAL2 re-fit: 1/6 -> 1/7. 2026-12-03 (SHAPE1 reshape, owner 08:25): 1/7 -> 2/5 (Level 10 1/10 -> 2/7). 2026-10-31 SPEED1 refit: 2/5 -> 2/3, the skill re-pricing.');
  const neu = mk(2, 3, '2026-10-24 BAL2 re-fit: 1/6 -> 1/7. 2026-12-12 (SKMAP1-CARDS, card power): 1/7 -> 2/5. 2026-12-17 SPEED1 refit: 2/5 -> 2/3, the skill re-pricing.');
  const oct = mk(2, 3, '2026-10-24 BAL2 re-fit: 1/6 -> 1/7. 2026-10-31 SPEED1 refit: 1/7 -> 2/3, the skill re-pricing.');
  const later = mk(2, 3, '2026-12-03 (SHAPE1 reshape): 1/7 -> 2/5. 2026-12-17 SPEED1 refit: 2/5 -> 2/3. 2026-12-18 (RD99, card power): 2/3 -> 2/4.');
  ok(R.shapedTo(old) && R.pipelineRefitTo(old), '2. an old "2026-10-31" stamp after a December line counts (PRICE6 12-15)');
  ok(R.shapedTo(neu) && R.pipelineRefitTo(neu), '2. a new stamp ("2026-12-17 SPEED1 refit") counts');
  ok(!R.pipelineRefitTo(oct), '2. a real October line with nothing after it is not taken for a later one');
  ok(!R.pipelineRefitTo(later) && !R.shapedTo(later), '2. a re-fit line with a later A/H line after it does not count'); }

console.log(fail ? `testdebt3: ${fail} of ${n} FAILED` : `testdebt3: ${n}/${n} passed`);
process.exit(fail ? 1 : 0);
