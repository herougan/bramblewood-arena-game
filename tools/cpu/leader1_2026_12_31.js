#!/usr/bin/env node
// 2026-12-31 (LEADER2, from FOLD11's summary: the reference player wins about 9 points less with a leader): what a leader costs or gives a seat the engine plays, rule by rule, on road fights with paired seeds.
//   node tools/cpu/leader1_2026_12_31.js run --shard K/N [--games 200] [--fights 24] [--leaders wandering-traveller,thistle-baron] [--rules none,now,...] [--seed0 9100] --out <file.json>
//   node tools/cpu/leader1_2026_12_31.js show <file.json> [...]
// Rules (your seat unless said): none = no leader; now = the engine as it is; level = now, the leader at the deck's level; slot = now, the planner's slot; opt<b> = the leader is one more option
// of the turn planner, worth its score + b (at the deck's level); cpu<b> = no leader of yours, the ENEMY's leader as that option instead of LEAD-4's 35% roll. The engine file is untouched: the rules are patched into a copy in memory.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const LD = globalThis.__LD = { on: false, cpu: false, slot: false, beta: 0 };
function patchedEngine() {
  const f = path.join(ROOT, 'bramblewood-engine.js'); let s = fs.readFileSync(f, 'utf8');
  const rep = (a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw new Error(k + ' of ' + n + ': ' + a.slice(0, 80)); s = s.split(a).join(b); };
  const OPT = "(aiSmart() && slotMode && aiAim && (ai.leaderPlan ? __LD.on : __LD.cpu))";
  rep("if(ready.length && (ai.leaderPlan ||", `if(ready.length && !${OPT} && (ai.leaderPlan ||`);
  rep("if(ai.leaderPlan && ai.reserveLeaders && ai.reserveLeaders.length && !ai.playedThisTurn){", `if(ai.leaderPlan && !${OPT} && ai.reserveLeaders && ai.reserveLeaders.length && !ai.playedThisTurn){`);
  rep("summonLeader(players, sideOf, aiId, id, rnd() < 0.5 ? 'left' : 'right', stats, events)", "summonLeader(players, sideOf, aiId, id, __LD.slot && ai.leaderPlan ? (sl=> sl == null ? 'left' : sl)(aiChooseSlot(players, aiId, id)) : rnd() < 0.5 ? 'left' : 'right', stats, events)", 2);
  rep("    const hadPlay = playable.length > 0 &&", `    if(${OPT} && !ai.playedThisTurn && ai.reserveLeaders && ai.reserveLeaders.length) playable = playable.concat(ai.reserveLeaders.filter(id=> CARD_DEFS[id] && canPlay(ai, id, null)).map(id=> ({uid:'leader:' + id, defId:id, leader:true})));\n    const hadPlay = playable.length > 0 &&`);
  rep("const scored = playable.map(hc=> [hc, situational(hc.defId)]);", "const scored = playable.map(hc=> [hc, situational(hc.defId) + (hc.leader ? __LD.beta : 0)]);");
  rep("if(best[1] > -50 && isEquipDef(CARD_DEFS[best[0].defId])) aiEquipPlay(", "if(best[0].leader){ if(best[1] > -50 && summonLeader(players, sideOf, aiId, best[0].defId, planSlot != null ? planSlot : 'left', stats, events)) ai.reserveLeaders = ai.reserveLeaders.filter(x=> x !== best[0].defId); }\n      else if(best[1] > -50 && isEquipDef(CARD_DEFS[best[0].defId])) aiEquipPlay(");
  const Module = require('module'), m = new Module(f, null); m.filename = f; m.paths = Module._nodeModulePaths(ROOT); m._compile(s, f); m.loaded = true; require.cache[f] = m;
}
function setRule(r) { Object.assign(LD, { on: false, cpu: false, slot: false, beta: 0 }); let m; if (r === 'slot') LD.slot = true; else if ((m = /^opt(-?\d+)$/.exec(r))) { LD.on = true; LD.beta = +m[1]; } else if ((m = /^cpu(-?\d+)$/.exec(r))) { LD.cpu = true; LD.beta = +m[1]; } }
if (argv[0] === 'run') {
  patchedEngine(); require('../lib/gzfs.js'); const G = require('../lib_bramble.js').G, [K, N] = arg('shard', '0/1').split('/').map(Number), GAMES = +arg('games', 200), seed0 = +arg('seed0', 9100);
  const leaders = arg('leaders', 'wandering-traveller,thistle-baron').split(','), rules = arg('rules', 'none,now,level,slot,opt-40,opt0,opt3,opt6,cpu0,cpu3').split(',');
  // the fights: main maps 1-20, the first skirmish, the middle one and the boss in turn, so the sample spreads over the road
  const pool = []; G.CONQUEST_MAPS.filter(m => !m.sub && G.mapNumberOf(m.id) >= 1 && G.mapNumberOf(m.id) <= 20).forEach((m, i) => { const f = (m.nodes || []).filter(n => n.deck && Object.keys(n.deck).length && /^(skirmish|elite|boss|miniboss)$/.test(n.kind || '')); if (f.length < 3) return; [0, f.length >> 1, f.length - 1].forEach((j, k) => pool.push({ m, n: f[j], ord: k * 100 + (i * 7) % 23 })); });
  pool.sort((a, b) => a.ord - b.ord || (a.n.key < b.n.key ? -1 : 1)); const step = Math.max(1, pool.length / +arg('fights', 24)), F = []; for (let i = 0; i < pool.length && F.length < +arg('fights', 24); i += step) F.push(pool[Math.floor(i)]);
  const base = (m, n, leader, lvl) => { G.NODE_MAP_HINT.set(n, m.id); if (!leader) return G.referenceFightSetup(m.id, n, { noLeader: true, seed0 }); if (!lvl) return G.referenceFightSetup(m.id, n, { leader, seed0 });
    const ref = G.referenceDeckFor(m.id, n), d = Object.assign({}, ref.deck); d[leader] = (d[leader] || 0) + 1; const c = G.referenceFightSetup(m.id, n, { deck: d, level: ref.level, noLeader: true, seed0 }), id = Object.keys(c.mine).reverse().find(x => x === leader || x.startsWith(leader + '@')); if (--c.mine[id] <= 0) delete c.mine[id]; c.ref.leader = id; return c; };
  const play = (c) => { let w = 0; const v = []; for (let g = 0; g < GAMES; g++) { const x = G.playReferenceGame(c, g).win ? 1 : 0; w += x; v.push(x); } return { win: Math.round(w / GAMES * 1000) / 10, v: v.join('') }; };
  const rows = [], jobs = []; F.forEach(f => rules.forEach(r => (/^(none|cpu)/.test(r) ? [null] : leaders).forEach(l => jobs.push({ f, r, l })))); const t0 = Date.now();
  jobs.filter((j, i) => i % N === K).forEach(({ f, r, l }) => { setRule(r); const c = base(f.m, f.n, l, /^(level|opt)/.test(r)), x = play(c); rows.push(Object.assign({ key: f.n.key, map: G.mapNumberOf(f.m.id), kind: f.n.kind, enemyLeader: (c.setup.reserveLeaders || []).join(), rule: r, leader: l, level: c.ref.level, games: GAMES }, x)); });
  fs.mkdirSync(path.dirname(path.resolve(arg('out'))), { recursive: true }); fs.writeFileSync(arg('out'), JSON.stringify(rows) + '\n'); console.log(rows.length, 'rows', Math.round((Date.now() - t0) / 1000) + ' s');
} else {
  const R = [].concat(...argv.slice(1).filter(f => !f.startsWith('--')).map(f => JSON.parse(fs.readFileSync(f, 'utf8')))), none = {}; R.filter(r => r.rule === 'none').forEach(r => { none[r.key] = r; });
  const by = {}; R.forEach(r => { const k = r.rule + (r.leader ? ' ' + r.leader : ''); (by[k] = by[k] || []).push(r); });
  Object.entries(by).forEach(([k, l]) => { const d = l.map(r => r.win - (none[r.key] || r).win), m = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, d.length - 1)); console.log(k.padEnd(28), 'fights', l.length, 'win', (l.reduce((a, r) => a + r.win, 0) / l.length).toFixed(1), 'vs none', (m >= 0 ? '+' : '') + m.toFixed(1), '+-' + (1.96 * sd / Math.sqrt(d.length)).toFixed(1), 'worst', Math.min(...d).toFixed(1), 'best', Math.max(...d).toFixed(1)); });
}
