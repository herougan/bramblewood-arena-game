#!/usr/bin/env node
// 2026-12-13 (package PRICE1, item 4): MAP_FOCUS_SKILLS (arena_app.js) re-derived from canonical/map-skills.json (the owner's 12-12 Maps 0-40 picks,
// "featured"). Read inside the built game (index.html), so a featured name is matched by the game's own labels (codexSkillName) and a skill key
// is the one the map's own cards carry (ux8CardSkillKeys, fused keys); a name no label matches is printed, not guessed.
//   node tools/mapfocus_from_skills_2026_12_13.js          the rows it would write and the names it could not match
//   node tools/mapfocus_from_skills_2026_12_13.js --apply  writes the table into arena_app.js (then rebuild)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), APP = path.join(ROOT, 'arena_app.js');
const MS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-skills.json'), 'utf8')).maps;
// the plan's names the game spells otherwise (its label in brackets), each checked against a card on that map's list (--carried prints them)
const ALIAS = { inspire: 'inspiring', 'sleep powder': 'sleepPowder', 'electric bolt': 'shockBolt' /* Spark */, spawn: 'spawner', tangle: 'tangle' /* Tangleweed */, 'fire bolt': 'fireBolt' /* Cinder */,
  desparado: 'desperado', 'fire arrow': 'fireArrow' /* Arrow (Flaming) */, 'poison bolt': 'poisonBolt' /* Poison Spit */, scavenger: 'scavenge', 'ice bolt': 'iceBolt' /* Ice */, salvager: 'salvage', refinement: 'refining',
  excavate: 'excavate' /* 2026-12-14 (SKPREM1): its label is "⬆️ Excavate", so Map 31's row lacked it */, prepare: 'prepare' /* 2026-12-15 (BALDEC1): its label is "⬆️ Prepare" */ };
const want = Object.values(MS).filter(r => r.number != null).map(r => ({ n: r.number, id: Object.keys(MS).find(k => MS[k] === r), names: (r.featured || []).map(s => s.replace(/\s*\(.*\)\s*$/, '').trim()) }));
(async () => {
  const pw = require('playwright'), b = await pw.chromium.launch(process.env.BW_CHROMIUM ? { executablePath: process.env.BW_CHROMIUM } : {}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => typeof MAP_FOCUS_SKILLS !== 'undefined' && typeof mpEntry === 'function', null, { timeout: 120000 });
  const res = await p.evaluate(([want, ALIAS]) => {
    const defs = getCardDefs(), low = s => String(s || '').toLowerCase(), fk = k => typeof eng35FusedKey === 'function' ? eng35FusedKey(k) : k;
    const byLabel = new Map(); SKILL_DEFS.concat(PASSIVE_DEFS).forEach(d => { if (!d || !d.key || d.retired) return; const l = low(codexSkillName(d.key)); if (!byLabel.has(l)) byLabel.set(l, new Set()); byLabel.get(l).add(fk(d.key)); });
    return want.map(w => { const rows = new Set(); try { (mpEntry(w.id).cards || []).forEach(id => { if (defs[id]) ux8CardSkillKeys(defs[id]).forEach(x => rows.add(x.key)); }); } catch (e) { }
      const keys = [], miss = [];
      w.names.forEach(nm => { const l = low(nm), c = byLabel.get(l) || byLabel.get(l + 's') || byLabel.get(l.replace(/s$/, ''));
        if (!c && ALIAS[l] && rows.has(ALIAS[l])) { keys.push(ALIAS[l]); return; }
        if (!c) { miss.push(nm); return; } const on = [...c].filter(k => rows.has(k)); keys.push(on[0] || [...c][0]); });
      return { n: w.n, keys: [...new Set(keys)], miss, old: MAP_FOCUS_SKILLS[w.n] || [], carried: miss.length ? [...rows].filter(k => !keys.includes(k)).map(k => k + '=' + codexSkillName(k)) : [] }; });
  }, [want, ALIAS]);
  await b.close();
  res.forEach(r => console.log(`${String(r.n).padStart(2)} ${JSON.stringify(r.keys)}${r.miss.length ? '  no label: ' + r.miss.join(', ') + (process.argv.includes('--carried') ? '  [list carries: ' + r.carried.join(', ') + ']' : '') : ''}   (was ${JSON.stringify(r.old)})`));
  if (!process.argv.includes('--apply')) return;
  const body = '{' + res.filter(r => r.keys.length).sort((a, b) => a.n - b.n).map(r => `${r.n}: [${r.keys.map(k => `'${k}'`).join(', ')}]`).join(', ') + '}';
  let t = fs.readFileSync(APP, 'utf8'); const re = /(const MAP_FOCUS_SKILLS = )(\{[^;\n]*?\})(;)( \/\/ )/; if (!re.test(t)) throw new Error('MAP_FOCUS_SKILLS not found');
  t = t.replace(re, (m, a, old, c, d) => `${a}${body}${c}${d}`); // 2026-12-14 (SKPREM1): the dated note is written once by hand, not again on each run
  fs.writeFileSync(APP, t); console.log('written: arena_app.js MAP_FOCUS_SKILLS');
})().catch(e => { console.error(e); process.exit(1); });
