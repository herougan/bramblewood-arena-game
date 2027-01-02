#!/usr/bin/env node
// 2027-01-02 (package PROMAPS1): single PRO / BPRO / WPRO decks outside the protocol's marks (docs/evaluation-protocol.md section 3) brought back with SKWK4's per-deck
// descent (docs/balance/skwk4/skwk4_2026_11_19.js tuneDeck / keepOf, unchanged: its rules, its seeds, its check on fresh seeds).
//   node tools/promaps1/pro_tune.js tune 24-BPRO-3,20-B-PRO-1      -> docs/balance/promaps1/tune-<id>.json (a finished deck is skipped, so a stopped run goes on; --force)
//   node tools/promaps1/pro_tune.js apply <ids> [--dry]            the kept decks into canonical/pro-skirmishes.json, the old ones under `history`
//   node tools/promaps1/pro_tune.js pack                           the search runs of docs/balance/{deck1,bpro2,wpro} as .json.gz, as tools/balroad18/probake.js take leaves them
'use strict';
require('../lib/gzfs.js');
const fs = require('fs'), path = require('path'), zlib = require('zlib'), ROOT = path.resolve(__dirname, '..', '..'), [cmd, list] = process.argv.slice(2), has = k => process.argv.includes(k);
const DIR = path.join(ROOT, 'docs/balance/promaps1'), PRO = path.join(ROOT, 'canonical/pro-skirmishes.json'), fileOf = id => path.join(DIR, `tune-${id}.json`);
if (cmd === 'pack') { let n = 0; ['deck1', 'bpro2', 'wpro'].forEach(d => { const abs = path.join(ROOT, 'docs/balance', d); fs.readdirSync(abs).filter(f => /-map\d+-.*\.json$/.test(f)).forEach(f => { const p = path.join(abs, f);
  fs.writeFileSync(p + '.gz', zlib.gzipSync(fs.readFileSync(p), { level: 9 })); fs.unlinkSync(p); n++; }); }); console.log(n + ' run files packed'); return; }
if (!['tune', 'apply'].includes(cmd) || !list) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 7).join('\n')); process.exit(1); }
const O = require('../opt/deckopt.js'), P = require('../opt/pro_skirmishes.js'), T3 = require('../bench/deck.js'), SK = require('../../docs/balance/skwk4/skwk4_2026_11_19.js');
const g = O.loadGame(ROOT), file = JSON.parse(fs.readFileSync(PRO, 'utf8')), kindOf = id => /-WPRO-/.test(id) ? 'wpro' : /-BPRO-/.test(id) ? 'bpro' : 'pro';
const find = id => { const kind = kindOf(id); for (const [mid, ent] of Object.entries(file.maps)) { const e = (ent[kind] || []).find(x => x.id === id); if (e) return { kind, ent, e, map: g.G.CONQUEST_MAPS.find(m => m.id === mid) }; } throw new Error('no deck ' + id); };
fs.mkdirSync(DIR, { recursive: true });
list.split(',').forEach(id => { const { kind, ent, e, map } = find(id), f = fileOf(id), sk = kind === ((ent.bpro || []).length ? 'bpro' : 'pro');
  const r = fs.existsSync(f) && !(cmd === 'tune' && has('--force')) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  if (cmd === 'tune') { const q = r || SK.tuneDeck(g, map, ent, e, kind, sk, (...x) => console.log(...x)); if (!r) fs.writeFileSync(f, JSON.stringify(q, null, 1) + '\n'); if (SK.keepOf(q)) e.deck = q.pick.deck; /* the map's next deck reads the overlap rule against it */ return; }
  if (!r || !SK.keepOf(r)) { console.log(id + ': nothing to apply'); return; }
  ent.history = (ent.history || []).concat([{ package: 'PROMAPS1', on: '2027-01-02', why: 'outside the protocol marks; tuned (docs/balance/promaps1/)', decks: { [id]: e.deck } }]);
  e.deck = r.pick.deck; e.leaders = kind === 'wpro' ? [] : P.leadersFor(g, map, e.deck); e.labels = T3.describe(g, e.deck, O.loadRules(ROOT), [e.focus], null).labels;
  e.skwk2 = (e.skwk2 ? e.skwk2 + ' || ' : '') + `2027-01-02 (PROMAPS1): tuned, ${r.objective.metric === 'ladder' ? 'its wins against the reference ladder' : 'the Map reference\'s wins'} ${r.before.val.v} -> ${r.pick.val.v}`; // the field tests/pro reads as "tuned, not re-searched"
  console.log(id, JSON.stringify(r.before.val), '->', JSON.stringify(r.pick.val)); });
if (cmd === 'apply' && !has('--dry')) fs.writeFileSync(PRO, JSON.stringify(file, null, 1) + '\n');
