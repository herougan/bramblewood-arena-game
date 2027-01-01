#!/usr/bin/env node
// 2027-01-01 (package COLLECT1B): the puzzle fights' checker and writer. A draft (docs/design/collect1b-drafts.json: board, hand, goal, which skill) becomes a
// record of canonical/puzzles.json "fights": its cards frozen as they are today, every line played, the solution the shortest win that keeps the bramble whole.
//   node tools/puzzle/fights_2027_01_01.js check [id]     the stored records, as the test reads them
//   node tools/puzzle/fights_2027_01_01.js write [id]     drafts -> records (a stored puzzle keeps its frozen cards unless --fresh)
'use strict';
require('../lib/gzfs.js');
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..'), PZ = require(path.join(ROOT, 'bramblewood-puzzle.js')), E = require(path.join(ROOT, 'bramblewood-engine.js'));
const H = require(path.join(ROOT, 'tests/lib/harness.js')), defs = H.loadCardDefs(), FILE = path.join(ROOT, 'canonical/puzzles.json'), DRAFTS = path.join(ROOT, 'docs/design/collect1b-drafts.json');
const SEEDS = Array.from({ length: 40 }, (x, i) => 101 + i * 7919);
const freeze = id => { const d = defs[id]; if (!d) throw new Error('no card ' + id); return { attack: d.attack || 0, health: d.health, wait: d.wait || 0, cost: d.cost || 0, effects: JSON.parse(JSON.stringify(d.effects || {})) }; };
// the engine gets the puzzle's own cards only (30 times quicker to make than with all of them; the test plays the solutions with all)
const maker = (p, every) => { const ids = Object.keys(p.content.cards), all = Object.assign({}, every ? defs : Object.fromEntries(ids.map(i => [i, defs[i]])), PZ.fight.defs(p, defs)); return (seed, rules) => E.makeSimEngine(all, H.seededRng(seed), { recordEvents: true, battleMode: 'open', rules }); };
// the obvious first try: every round the card with the most Attack you can pay, in front of an enemy unit (else the middle-most place)
function trap(p) { const c = p.content, mk = maker(p), moves = []; for (let r = 1; r <= c.goal.round; r++) { const o = PZ.fight.play(p, mk, moves); if (o.state !== 'open') return { moves, state: o.state };
  const atk = m => c.cards[c.hand[m[0]]].attack, face = m => c.board.B.some(u => u.slot === m[1]) ? 1 : 0, a = o.options.filter(Boolean).sort((x, y) => atk(y) - atk(x) || face(y) - face(x) || Math.abs(x[1]) - Math.abs(y[1]) || x[1] - y[1]); moves.push(a[0] || null); }
  return { moves, state: PZ.fight.play(p, mk, moves).state }; }
function without(p) { const q = JSON.parse(JSON.stringify(p)); q.id = p.id; Object.values(q.content.cards).forEach(c => p.teaches.forEach(k => { delete c.effects[k]; if (k === 'swift') delete c.effects.speed; })); return q; }
// one record's facts. Every line on its own seed; the winning lines again on forty other seeds (five let a 1-in-4 line through) (luck = a line that wins on some only)
function facts(p, o) { const mk = maker(p), s = PZ.fight.search(p, mk, o), setup = PZ.fight.play(p, mk, []).setup, luck = s.wins.filter(w => SEEDS.some(seed => PZ.fight.play(p, mk, w.moves, { seed }).state !== 'won'));
  const t = trap(p), auto = PZ.fight.play(p, mk, [], { auto: true }), bare = without(p), b = PZ.fight.search(bare, maker(bare), o);
  const best = s.wins.slice().sort((x, y) => x.plays - y.plays || y.whole - x.whole || x.round - y.round)[0] || null;
  return { lines: s.lines, full: s.full, wins: s.wins.length, par: s.par, best, perfect: s.wins.filter(w => w.plays === s.par && w.whole).length, luck: luck.length, trap: t, auto: auto.state, bare: b.wins.length, setup }; }
module.exports = { facts, trap, maker, freeze, defs, PZ, without, FILE, DRAFTS, H };
if (require.main === module) { const [cmd, one] = process.argv.slice(2).filter(a => !/^--/.test(a)), D = JSON.parse(fs.readFileSync(FILE, 'utf8')), fresh = process.argv.includes('--fresh');
  const show = (p, f) => console.log(`${p.id} ${JSON.stringify(p.content.goal)} lines ${f.lines} wins ${f.wins} perfect ${f.perfect} par ${f.par} luck ${f.luck} trap ${f.trap.state} auto ${f.auto} without ${p.teaches}: ${f.bare} best ${JSON.stringify(f.best)} trap ${JSON.stringify(f.trap.moves)}${f.setup.length ? ' SETUP ' + f.setup : ''}`);
  if (cmd === 'check') (D.fights || []).filter(p => !one || p.id === one).forEach(p => show(p, facts(p)));
  if (cmd === 'write') { const old = Object.fromEntries((D.fights || []).map(p => [p.id, p])); D.fights = JSON.parse(fs.readFileSync(DRAFTS, 'utf8')).map(d => { if (one && d.id !== one) return old[d.id];
      const c = d.content, ids = [...new Set(c.hand.concat(...['A', 'B'].map(s => (c.board[s] || []).map(u => u.id))))], was = !fresh && old[d.id] && old[d.id].content.cards || {};
      let p = Object.assign({}, d, { content: Object.assign({}, c, { cards: Object.fromEntries(ids.map(i => [i, was[i] || freeze(i)])) }) }); let f = facts(p);
      const top = f.best && PZ.fight.search(p, maker(p)).wins.filter(w => w.plays === f.par).map(w => PZ.fight.play(p, maker(p), w.moves).hp.A); if (top && Math.max(...top) < c.hq.A) { p.content.keep = Math.max(...top); f = facts(p); } show(p, f); // the third star: what the best line keeps
      Object.assign(p.content, { solution: f.best && f.best.moves, par: f.par, lines: f.lines, wins: f.wins, trap: f.trap.moves }); return p; }).filter(Boolean);
    fs.writeFileSync(FILE, JSON.stringify(D, null, 1) + '\n'); } }
