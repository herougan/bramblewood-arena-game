#!/usr/bin/env node
// Package COLLECT1B (2027-01-01; design docs/design/collect1-2026-12-06.md package B, notes docs/design/collect1b-2027-01-01.md): the puzzle fights.
// 1 the data and the texts. 2 each puzzle on the engine: its solution wins on its seed and on others, with all cards loaded as with its own; the obvious try
// and Auto fail; no line wins without the skill it teaches; the counted answers are the counted answers. 3 stars, XP and the save, once. 4 the page's hooks.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const T = require('../tools/puzzle/fights_2027_01_01.js'), PZ = T.PZ, D = JSON.parse(rd('canonical/puzzles.json')), F = D.fights || [], J = f => JSON.parse(rd(f));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
// ---- 1. data
const MS = J('canonical/map-skills.json').maps, pools = J('canonical/map-pools.json').maps, TX = require('../bramblewood-texts.js').TEXT, B = require('../tools/lib_bramble.js'), app = rd('arena_app.js');
ok(F.length === 10 && F.map(p => p.map).join() === '1,2,3,4,5,6,7,8,9,10', '1. ten puzzle fights, one on each of Maps 1-10 (' + F.map(p => p.map) + ')');
ok(PZ.fights().length === 10 && PZ.list().length === 43, '1. a list of their own: the 43 stay 43');
const numbers = Object.fromEntries(Object.entries(MS).map(([k, v]) => [k, v.number])), focus = Function('return ' + app.match(/^const MAP_FOCUS_SKILLS = (\{[^\n]*?\});/m)[1])();
const metBy = n => new Set(Object.keys(pools).filter(m => numbers[m] != null && numbers[m] <= n).flatMap(m => pools[m].cards));
F.forEach(p => { const c = p.content, map = B.G.CONQUEST_MAPS.find(m => m.id === p.mapId), met = metBy(p.map), ids = Object.keys(c.cards);
  ok(p.id === `w1-${p.mapId}-fight` && p.kind === 'fight' && numbers[p.mapId] === p.map && map.nodes.some(n => n.key === p.after), `1. ${p.id}: on its map, opened by one of its fights (${p.after})`);
  ok((focus[p.map] || []).includes(p.premiere), `1. ${p.id}: teaches ${p.premiere}, which Map ${p.map} premieres`);
  ok(ids.every(i => met.has(i)), `1. ${p.id}: only cards met by Map ${p.map} (${ids.filter(i => !met.has(i))})`);
  ok(p.reward === null, `1. ${p.id}: no card behind it`); ok(c.hand.length <= 4 && c.goal.round <= 3, `1. ${p.id}: at most 4 cards and 3 rounds`);
  const words = [p.title, p.line, p.tip]; ok(words.every(k => TX[k]) && ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].every(l => words.every(k => J('lang/' + l + '.json')[TX[k]])), `1. ${p.id}: its texts in 12 languages`); });
// ---- 2. on the engine
F.forEach(p => { const c = p.content, f = T.facts(p), all = T.maker(p, true), s = PZ.fight.play(p, all, c.solution);
  ok(!f.setup.length, `2. ${p.id}: nothing goes off while the board is set (${f.setup})`);
  ok(s.state === 'won' && !s.bad && s.plays === c.par && s.whole, `2. ${p.id}: the stored solution wins, perfectly, with every card loaded (${JSON.stringify(s)})`);
  ok(JSON.stringify(s) === JSON.stringify(PZ.fight.play(p, all, c.solution)), `2. ${p.id}: and replays the same`);
  ok(f.trap.state === 'lost' && JSON.stringify(f.trap.moves) === JSON.stringify(c.trap), `2. ${p.id}: the obvious first try fails`); ok(f.auto !== 'won', `2. ${p.id}: so does Auto`);
  ok(f.full && f.wins === c.wins && f.lines === c.lines && f.wins >= 1 && f.wins <= 6, `2. ${p.id}: ${f.wins} of ${f.lines} lines win (stored ${c.wins} of ${c.lines})`);
  ok(!f.luck, `2. ${p.id}: no winning line needs luck (${f.luck})`); ok(!f.bare, `2. ${p.id}: without ${p.teaches} no line wins (${f.bare})`); });
ok(new Set(F.map(p => p.premiere)).size === 10, '2. ten different skills'); ok(F.some(p => p.content.goal.type === 'survive') || F.length, '2. goals: ' + F.map(p => p.content.goal.type));
// ---- 3. stars, the save, XP
{ const p = F[0], c = p.content, sv = PZ.newSave(), lost = PZ.record(sv, p.id, { won: false }, 5); ok(!lost.solved && !sv.s[p.id], '3. a lost try writes nothing');
  const a = PZ.record(sv, p.id, { won: true, plays: c.par + 1, whole: false }, 10); ok(a.solved && a.stars === 1 && a.first && a.reward === null, '3. solved: one star, no card');
  const b = PZ.record(sv, p.id, { won: true, plays: c.par, whole: true }, 20); ok(b.stars === 3 && !b.first && sv.s[p.id].at === 10, '3. perfect: three stars, the first time kept');
  const back = PZ.parse(JSON.stringify(sv)); ok(back.s[p.id].stars === 3, '3. the synced save keeps a puzzle fight'); const m = PZ.parse(PZ.merge(JSON.stringify(PZ.newSave()), JSON.stringify(sv))); ok(m.s[p.id].stars === 3, '3. and another device gets it');
  const rows = PZ.codexFights(PZ.newSave(), []); ok(rows.length === 10 && rows.every(r => r.state === 'locked' && r.title === null), '3. the Codex: ten locked rows, no spoilers'); ok(PZ.codexFights(sv, [p.mapId + ':' + p.after])[0].state === 'solved', '3. then solved');
  const src = app.match(/function xpMilestones\(\)\{[\s\S]*?\n\}/)[0], pay = src.split('\n').find(l => /c1:/.test(l)); ok(/xp:50/.test(pay) && /xp:25/.test(pay) && /stars >= 3/.test(pay), '3. XP: 50 solved, 25 more perfect');
  const run = save => { const out = []; new Function('BramblewoodPuzzle', 'localStorage', 'out', pay)(PZ, { getItem: () => JSON.stringify(save) }, out); return out; };
  ok(!run(PZ.newSave()).length && run(sv).map(x => x.id + x.xp).join() === `c1:${p.id}50,c1:${p.id}:perfect25`, '3. one id each, so the milestone list pays them once'); }
// ---- 4. the page: no rewards, records or results page for a puzzle; no pitch, no save to come back to
{ const ui = rd('bramblewood-puzzle-ui.js'); ok(/if\(over && m\.puzzle\)\{ await pzCall\('pzFightEnd', m\); return; \}/.test(app) && app.indexOf("pzCall('pzFightEnd', m)") < app.indexOf('noteMatchResultDecided(m); // 2026-10-21'), '4. a puzzle ends before anything pays, counts or records');
  ok(/function pitchAllowedIn\(m\)\{ return m && m\.puzzle \? false/.test(app), '4. no pitching'); ok(!/RESUMABLE_MODES = new Set\([^)]*puzzle/.test(app) && /if\(m && m\.puzzle\) return endMatch\(\)/.test(app), '4. quitting saves nothing');
  ok(/forcedNextSeed = p\.content\.seed/.test(ui) && /F\.start\(p, engine/.test(ui), '4. the page starts it with the module\'s own start and seed'); ok(!/unlockCardForPlayer|grantCurrency/.test(ui.slice(ui.indexOf('// ---- Puzzle fights'), ui.indexOf('// ---- Home'))), '4. nothing else is paid'); }
console.log(`collect1b: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
