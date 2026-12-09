#!/usr/bin/env node
// 2026-12-09 (package NPS1, owner 12-09 08:18: estimate the NPS of our features before players):
//   1. the panel: 15-25 features with a spec, 10 personas, both passes complete with a why per rating; tools/nps/panel.js runs and the
//      design doc's top and bottom rows match it
//   2. tools/nps/fun_metrics.js plays the game's own fight: on Map 0 (2 seeds) its win rate equals simulateReferenceFight's, fight by fight
//      (it copies playReferenceGame's loop, so a change there must reach it)
//   3. the docs: personas.md (10 personas, says simulated), review-similarity.md (six games, a URL per source), the design doc under
//      90 lines with its sections, the fun-metrics record (four bands), the CHANGELOG entry and the run-all.sh line
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// 1. panel
const P = JSON.parse(rd('docs/nps/panel-2026-12-09.json')), ids = P.personas.map(p=> p.id);
ok(P.features.length >= 15 && P.features.length <= 25 && P.features.every(f=> f.id && f.name && f.spec), `15-25 features with a spec (${P.features.length})`);
ok(ids.length === 10, '10 personas');
ids.forEach(p=> ok(P.A[p] && P.A[p].length === P.features.length && P.A[p].every(([s, w])=> s >= 0 && s <= 10 && w), `pass A: ${p} rates every feature with a why`));
P.features.forEach(f=> ok(P.B[f.id] && ids.every(p=> P.B[f.id][p] && P.B[f.id][p][0] >= 0 && P.B[f.id][p][0] <= 10 && P.B[f.id][p][1]), `pass B: every persona rates ${f.id} with a why`));
const out = JSON.parse(cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/nps/panel.js'), '--json'], {encoding: 'utf8'}));
const doc = rd('docs/design/nps1-2026-12-09.md'), table = doc.split('\n').filter(l=> /^\| \d+ \| /.test(l));
ok(table.length === P.features.length, `the design doc ranks every feature (${table.length})`);
const first = out.rows[0], last = out.rows[out.rows.length - 1];
ok(table[0] && table[0].includes(first.name) && table[0].includes(String(first.nps)), 'the design doc top row matches panel.js');
ok(table[table.length - 1] && table[table.length - 1].includes(last.name) && table[table.length - 1].includes(String(last.nps)), 'the design doc bottom row matches panel.js');

// 2. fun metrics: the tool's loop equals the game's
const tmp = path.join(os.tmpdir(), 'nps1-test-' + process.pid + '.json');
cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/nps/fun_metrics.js'), '--games=2', '--maps=0-0', '--out=' + tmp], {encoding: 'utf8'});
const FM = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.unlinkSync(tmp);
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, m0 = G.CONQUEST_MAPS.find(m=> !m.sub && G.mapNumberOf(m.id) === 0);
const nodes = m0.nodes.filter(nd=> nd.deck && Object.keys(nd.deck).length && !['tutorial', 'raidboss'].includes(nd.kind || 'skirmish'));
ok(FM.fights.length === nodes.length && nodes.length > 0, `Map 0: every fight measured (${FM.fights.length} of ${nodes.length})`);
nodes.forEach((nd, i)=>{ G.NODE_MAP_HINT.set(nd, m0.id); const r = G.simulateReferenceFight(m0.id, nd, 2, {seed0: 9100}), f = FM.fights[i];
  ok(f && Math.abs(f.win - r.wins / 2 * 100) < 1e-9, `Map 0 fight ${i + 1}: the tool's win rate equals the game's (${f && f.win} vs ${r.wins / 2 * 100})`); });
ok(FM.fights.every(f=> f.playable >= 0 && f.rounds > 0 && f.firstStrike != null), 'Map 0: decisions, length and first strike recorded');

// 3. docs
const per = rd('docs/nps/personas.md');
['Casual phone player', 'Deck-builder veteran', 'Collector', 'Lapsed Hearthstone player', 'Parent and kid', 'Cozy-game fan', 'Speedrunner / optimiser', 'Lore reader', 'F2P skeptic', 'Accessibility-needs player']
  .forEach(x=> ok(per.includes(x), 'personas.md: ' + x));
ok(/simulated panel/i.test(per) && /not real NPS/.test(per) && /Pass B/.test(per), 'personas.md: says simulated, not real NPS, and both passes');
const rev = rd('docs/nps/review-similarity.md');
['Marvel Snap', 'Hearthstone', 'Slay the Spire', 'Legends of Runeterra', 'Pokémon TCG Pocket', 'Balatro'].forEach(g=> ok(rev.includes(g), 'review-similarity.md: ' + g));
ok((rev.match(/^- \[S\d+\] .+ https?:\/\/\S+/gm) || []).length >= 6, 'review-similarity.md: a URL per source');
ok(doc.split('\n').length < 90, `design doc under 90 lines (${doc.split('\n').length})`);
ok(/## Ranked features/.test(doc) && /## The 5 highest-value improvements/.test(doc) && /## Method and its limits/.test(doc) && (doc.match(/^\d\. \*\*/gm) || []).length === 5, 'design doc: ranked table, five improvements, method');
const rec = JSON.parse(rd('docs/nps/fun-metrics-2026-12-09.json'));
ok(rec.bands.length === 4 && rec.maps.length === 21 && rec.dullest.length >= 3, 'fun-metrics record: four bands, Maps 0-20, the dullest maps');
ok(/(^|\n)## 2026-12-09 Package NPS1 - /.test(rd('docs/CHANGELOG.md')) && /tests\/nps1-2026-12-09\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG entry and run-all.sh line');
console.log(fail ? `nps1: ${fail} of ${n} failed` : `nps1: all ${n} ok`); process.exit(fail ? 1 : 0);
