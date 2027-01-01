// 2026-12-24 (package EXPUNLOCK1; docs/design/expunlock1-2026-12-24.md): Expedition progress, DOM-free: XP from a run record, the Level from XP,
// leaders and card bundles unlocked by tasks, achievements, the run history and the monthly Trail Tree. Data: canonical/expedition-progress.json.
// The page loads it at the end of the app script with __EXPROGRESS__ (assemble_arena.py, EXPASYNC5L; items as id and Level only). Cosmetic only: nothing here pays a currency, a card or a pack (ECON2B-1).
(function(root){
'use strict';
let bud = null;
function Bud(){ return bud || (bud = root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null)); }
// 2026-12-25 (EXPASYNC5L-2): the items and the ex- categories live in canonical/cosmetics.json; the page's copy gets them from assemble_arena.py.
const D = typeof __EXPROGRESS__ !== 'undefined' ? __EXPROGRESS__ // eslint-disable-line no-undef
  : (typeof require === 'function' ? nodeData() : null);
function nodeData(){
  const at = f=> require(require('path').join(__dirname, 'canonical', f)), C = at('cosmetics.json').categories, ex = Object.keys(C).filter(c=> c.startsWith('ex-'));
  const items = Object.keys(C).reduce((a, c)=> a.concat(C[c].items.filter(it=> ex.includes(c) || it.source.kind === 'expedition').map(it=> Object.assign({category: c}, it))), []);
  return Object.assign({}, at('expedition-progress.json'), {categories: ex.reduce((o, c)=> (o[c] = C[c], o), {}), items});
}

const KEY = 'bramblewood_exprogress_v1', DONE_KEEP = 60;
const N_KEYS = ['runs', 'finished', 'left', 'wins', 'clears', 'goals', 'missions', 'fresh', 'bestWins'];
const REC_NUM = ['day', 'at', 'finished', 'cleared', 'wins', 'losses', 'draws', 'hearts', 'bossWon', 'goals', 'missions', 'artefacts', 'merges', 'mergeMax', 'army', 'commons', 'streak', 'opening', 'fresh', 'xp'];
const isObj = o=> !!o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k)=> isObj(o) && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const num = x=> Math.max(0, Math.floor(Number(x) || 0));
const str = (x, n)=> typeof x === 'string' && x.length <= (n || 80) ? x : null;
const strs = (a, n)=> (Array.isArray(a) ? a : []).filter(x=> str(x)).slice(0, n || 200);
const uniq = a=> [...new Set(a)];

// ---- the Level: XP from L to L + 1 grows by early.step up to early.to, then by late.step; Level max is the cap
function needOf(L){ const c = D.curve; return L <= c.early.to ? c.early.base + c.early.step * (L - 1) : c.late.base + c.late.step * (L - c.early.to - 1); }
function levelOf(xp){ xp = num(xp); let L = 1, at = 0;
  while(L < D.curve.max && xp >= at + needOf(L)){ at += needOf(L); L++; }
  return {level: L, into: xp - at, need: L < D.curve.max ? needOf(L) : 0, xp}; }
const LEVEL_ITEM = {}; D.items.forEach(it=>{ if(it.source.from === 'level') LEVEL_ITEM[it.source.level] = it.id; });

// ---- a run record: what a finished round-track run (EXPASYNC2B, v 4: hearts) keeps for XP, achievements, the tree and the history.
// opts: {bossAfter, bossCounts}; by default the boss's place and rule come from BramblewoodRogue.EX.BOSS (the boss is the fight after round
// bossAfter; when it is no match its log entry is left out of the streaks).
function recordOf(run, defs, opts){
  if(!isObj(run) || !run.over || !Number.isFinite(run.hearts)) return null;
  opts = opts || {}; const R = root && root.BramblewoodRogue, B = (R && R.EX && R.EX.BOSS) || {};
  const after = Number.isFinite(opts.bossAfter) ? opts.bossAfter : Number.isFinite(B.AFTER) ? B.AFTER : 5, counts = opts.bossCounts != null ? !!opts.bossCounts : !!B.COUNTS;
  const army = isObj(run.army) ? run.army : {}, ids = Object.keys(army), patches = isObj(run.patches) ? run.patches : {};
  const fights = (Array.isArray(run.log) ? run.log : []).map(e=> typeof e === 'string' ? e : isObj(e) ? e.fight : null).filter(r=> r === 'w' || r === 'l' || r === 'd');
  let streak = 0, best = 0, opening = 0, lost = false;
  fights.forEach((r, i)=>{ if(i === after && run.boss && !counts) return; // a draw neither adds nor breaks a streak
    if(r === 'w'){ best = Math.max(best, ++streak); if(!lost) opening++; } else if(r === 'l'){ streak = 0; lost = true; } });
  const wild = run.mode === 'wilds'; // EXMODES (2027-01-01): a Wilds run has no hearts and no losses to count, so no hearts, first-loss or best-wins goal is met by one; its bosses are bosses
  const merged = ids.map(id=> num((patches[id] || {}).merged)), over = str(run.over, 12), done = over === 'fell' || over === 'cleared';
  return {id: String(run.id), mode: wild ? 'wilds' : null, day: num(run.day), at: num(run.updatedAt), leader: str(run.leader), twist: str(run.twist), over,
    finished: done ? 1 : 0, cleared: over === 'cleared' ? 1 : 0, wins: num(run.wins), losses: num(run.losses), draws: num(run.draws), hearts: wild ? 0 : num(run.hearts),
    bossWon: (isObj(run.boss) && run.boss.won) || (wild && num(run.bosses)) ? 1 : 0, goals: isObj(run.boss) && Array.isArray(run.boss.met) ? run.boss.met.length : 0, missions: num(run.mdone),
    artefacts: Array.isArray(run.relics) ? run.relics.length : 0, merges: merged.reduce((a, b)=> a + b, 0), mergeMax: Math.max(0, ...merged),
    army: ids.reduce((a, id)=> a + num(army[id]), 0), commons: defs && ids.length && ids.every(id=> defs[id] && Bud().rankOf(defs[id].rarity) <= 1) ? 1 : 0, // Commons (and Starters) only
    streak: best, opening: wild ? 0 : opening};
}
// A run's XP: finishing, each match win, each boss goal, each mission, the clear; Fresh Tracks (the day's first finished run) multiplies it.
function runXp(rec){ const X = D.xp, parts = {finish: rec.finished ? X.finish : 0, wins: num(rec.wins) * X.win, goals: num(rec.goals) * X.goal, missions: num(rec.missions) * X.mission, clear: rec.cleared ? X.clear : 0};
  const base = Object.keys(parts).reduce((a, k)=> a + parts[k], 0), mult = rec.fresh ? X.freshMult : 1; return {parts, base, mult, total: base * mult}; }

// ---- rules: {n, at} counters (lifetime or derived), {ledger, at} from the caller, {mastery} from the caller, {run: {field: [min, max]}} one record
const inRange = (v, r)=> v >= (r[0] == null ? -Infinity : r[0]) && v <= (r[1] == null ? Infinity : r[1]);
const runMeets = (spec, rec)=> !!rec && Object.keys(spec).every(k=> inRange(num(rec[k]), spec[k]));
const DERIVED = {leaders: p=> leadersOpen(p).length, bundles: p=> bundlesOpen(p).length, twists: p=> p.twists.length,
  clearLeaders: p=> Object.keys(p.leaders).filter(id=> p.leaders[id].clears > 0).length};
function have(rule, p, ctx){ return rule.ledger ? num(((ctx || {}).ledger || {})[rule.ledger]) : own(DERIVED, rule.n) ? DERIVED[rule.n](p) : num(p.n[rule.n]); }
function meets(rule, p, rec, ctx){
  if(!rule) return true;
  if(rule.run) return runMeets(rule.run, rec);
  if(rule.mastery){ const m = isObj(ctx && ctx.mastery) ? ctx.mastery : {}, want = Bud().rankOf(rule.mastery); return Object.keys(m).some(id=> Bud().rankOf(m[id]) >= want); }
  return have(rule, p, ctx) >= rule.at;
}
const leadersOpen = p=> D.leaders.filter(l=> meets(l.task, p)).map(l=> l.id);
const bundlesOpen = p=> D.bundles.filter(b=> meets(b.task, p)).map(b=> b.id);
// The leader pick: every leader in order; a locked one shows black with its task and no skill (owner 12-24 17:09).
function leaderRoster(p){ return D.leaders.map(l=> ({id: l.id, unlocked: meets(l.task, p), task: l.task, have: l.task ? have(l.task, p) : 0, need: l.task ? l.task.at : 0})); }
// The cards still locked (a run keeps this list so its offers and its replay match); a pool without them.
function lockedCards(p){ const open = bundlesOpen(p); return D.bundles.filter(b=> !open.includes(b.id)).reduce((a, b)=> a.concat(b.cards), []).sort(); }
function filterPool(ids, locked){ const L = new Set(Array.isArray(locked) ? locked : []); return (ids || []).filter(id=> !L.has(id)); }
// The model's input (EXPASYNC3: newRun(..., {unlocked: {leaders, cards}}), allow-lists; a kind left out = all of it): the open leaders, and the Expedition's
// pool (pool: every card its acts deal, BramblewoodRogue.cardPool without a run) less the locked cards. Nothing locked leaves the kind out.
function unlockedFor(p, pool){ const out = {}, open = leadersOpen(p), locked = lockedCards(p);
  if(open.length < D.leaders.length) out.leaders = open.slice().sort();
  if(locked.length) out.cards = uniq(filterPool(pool, locked)).sort();
  return out; }
function bundlesView(p){ return D.bundles.map(b=> ({id: b.id, unlocked: meets(b.task, p), cards: b.cards.slice(), task: b.task, have: have(b.task, p), need: b.task.at})); }
function achievementsView(p, ctx){ return D.achievements.map(a=>{ const r = a.rule, counted = !!(r.n || r.ledger);
  return {id: a.id, icon: a.icon, name: a.name, desc: a.desc, tier: a.tier, item: a.item || null, done: own(p.ach, a.id), have: counted ? Math.min(r.at, have(r, p, ctx)) : own(p.ach, a.id) ? 1 : 0, need: counted ? r.at : 1}; }); }

// ---- the Trail Tree: a calendar month (from the day index: days since 1970-01-01, the app's dungeonDayIndex) fills it from that month's runs
function monthOf(day){ const d = new Date(num(day) * 864e5); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
// A month's tasks: the next window of the task list (6 a month, two a branch), so each task comes as often and two months in a row share none.
function tasksOf(key){ const [y, mo] = key.split('-').map(Number), a = D.tree.tasks, k = 2 * D.tree.branches.length, at = ((y * 12 + mo - 1) * k) % a.length;
  return Array.from({length: k}, (_, i)=> a[(at + i) % a.length]); }
// 2026-12-25 (CRIT1-9): a month with no set of its own shows the same month of the latest year that has one, so the tree is never bare.
function monthDef(key){ const M = D.tree.months; return M[key] || M[Object.keys(M).filter(k=> k.slice(4) === key.slice(4)).sort().pop()] || {}; }
const nodeIds = key=> D.tree.trunk.map((t, i)=> 'trunk' + (i + 1)).concat(tasksOf(key).map(t=> 'task:' + t.id), ['crown']);
function treeAfter(p, rec, day){
  const T = D.tree, key = monthOf(day), out = {xp: 0, nodes: [], items: []};
  if(p.month && p.month.key > key) return out; // a late record from a past month never reopens it
  if(!p.month || p.month.key !== key) p.month = {key, marks: 0, t: {}, d: {}, nodes: []};
  const m = p.month, tasks = tasksOf(key), items = monthDef(key).items || {};
  m.marks += num(rec.wins) * T.marks.win + (rec.finished ? T.marks.finish : 0);
  tasks.forEach(t=>{ const r = t.rule;
    if(r.sum) m.t[t.id] = num(m.t[t.id]) + num(rec[r.sum]);
    else if(r.runs) m.t[t.id] = num(m.t[t.id]) + (runMeets(r.runs, rec) ? 1 : 0);
    else if(r.distinct && rec.finished && str(rec[r.distinct])){ m.d[r.distinct] = uniq((m.d[r.distinct] || []).concat([rec[r.distinct]])); m.t[t.id] = m.d[r.distinct].length; } });
  const done = id=> m.nodes.includes(id), finish = (id, xp, item)=>{ m.nodes.push(id); out.nodes.push(id); out.xp += xp; if(item && items[item]){ out.items.push(items[item]); p.treeItems = uniq(p.treeItems.concat([items[item]])); } };
  T.trunk.forEach((n, i)=>{ if(!done('trunk' + (i + 1)) && m.marks >= n.at) finish('trunk' + (i + 1), n.xp, n.item); });
  tasks.forEach((t, i)=>{ const b = T.branches[Math.floor(i / 2)]; if(!done('task:' + t.id) && done('trunk' + b.opens) && num(m.t[t.id]) >= t.rule.n) finish('task:' + t.id, T.taskXp); });
  if(!done('crown') && done('trunk' + T.crown.trunk) && tasks.filter(t=> done('task:' + t.id)).length >= T.crown.tasks) finish('crown', T.crown.xp, 'crown');
  return out;
}
function treeView(p, day){ const key = monthOf(day), T = D.tree, m = p.month && p.month.key === key ? p.month : {marks: 0, t: {}, nodes: []}, M = monthDef(key);
  return {key, theme: M.theme || null, marks: m.marks, items: Object.assign({}, M.items || {}),
    trunk: T.trunk.map((n, i)=> ({id: 'trunk' + (i + 1), at: n.at, xp: n.xp, item: n.item ? (M.items || {})[n.item] || null : null, done: m.nodes.includes('trunk' + (i + 1))})),
    tasks: tasksOf(key).map((t, i)=> ({id: t.id, name: t.name, desc: t.desc, branch: Math.floor(i / 2), open: m.nodes.includes('trunk' + T.branches[Math.floor(i / 2)].opens),
      have: Math.min(t.rule.n, num(m.t[t.id])), need: t.rule.n, done: m.nodes.includes('task:' + t.id)})),
    crown: {item: (M.items || {}).crown || null, done: m.nodes.includes('crown')}}; }

// ---- 2026-12-30 (package EXLOOK2, owner 12-27 21:45 A12 "today's quest list"): three quests a day (D.quests, a different three each day of nine), paid
// in Expedition XP. What is done counts for the day it is done on (questAdd's day), whatever day the run began. On a new day a quest already met is kept in
// owed until claimed; an unfinished one is gone and the day's own three start at 0. A count is {matches, wins, kills, cards, powers, arts, clean, quick}.
const questsOf = day=> [0, 1, 2].map(i=> D.quests[(((day | 0) * 4 + i) % D.quests.length + D.quests.length) % D.quests.length]);
const questId = (day, id)=> (day | 0) + ':' + id;
function questDay(p, day){ const q = p.q; if(q && q.day >= day && q.day < day + 2) return q; // a clock set back a day never reopens it; one that was far ahead and is corrected does not leave the quests out there (EXLOOK2 review)
  if(q) questsOf(q.day).forEach(x=>{ const id = questId(q.day, x.id); if(num(q.n[x.k]) >= x.n && !q.paid.includes(id) && !q.owed.includes(id)) q.owed.push(id); });
  p.q = {day, n: {}, paid: q ? q.paid.slice(-QUEST_KEEP) : [], owed: q ? q.owed.slice(-QUEST_KEEP) : []}; return p.q; }
function questAdd(p, day, add){ const q = questDay(p, day), met = questsView(p, day).filter(x=> x.done).map(x=> x.key); Object.keys(add || {}).forEach(k=>{ if(num(add[k])) q.n[k] = num(q.n[k]) + num(add[k]); });
  return questsView(p, day).filter(x=> x.done && !met.includes(x.key)); } // the quests this finished
// The day's three, then finished ones of earlier days still to claim: [{key, id, n, have, xp, done, paid, old}]
function questsView(p, day){ const q = questDay(p, day), row = (d, x, old)=>{ const key = questId(d, x.id), have = old ? x.n : Math.min(x.n, num(q.n[x.k])); return {key, id: x.id, n: x.n, have, xp: x.xp, done: have >= x.n, paid: q.paid.includes(key), old}; };
  return questsOf(q.day).map(x=> row(q.day, x, false)).concat(q.owed.filter(id=> !q.paid.includes(id)).map(id=>{ const [d, k] = id.split(':'), x = D.quests.find(y=> y.id === k); return x ? row(Number(d), x, true) : null; }).filter(Boolean)); }
// Paid once: null, or addXp's result.
function questClaim(p, day, key){ const x = questsView(p, day).find(y=> y.key === key); if(!x || !x.done || x.paid) return null; p.q.paid.push(key); p.q.owed = p.q.owed.filter(id=> id !== key); return addXp(p, x.xp); }
const QUEST_KEEP = 30, QKEY = /^\d{1,6}:[a-z0-9-]{1,30}$/;
function cleanQuests(q){ if(!isObj(q) || !Number.isFinite(q.day)) return null; const n = {}, ids = a=> uniq(strs(a, 60).filter(x=> QKEY.test(x))); D.quests.forEach(x=>{ if(isObj(q.n) && num(q.n[x.k])) n[x.k] = num(q.n[x.k]); }); return {day: num(q.day), n, paid: ids(q.paid), owed: ids(q.owed)}; }
// Two devices: the later day's counts (the same day: each the larger), a claim on either is a claim.
function mergeQuests(a, b){ if(!a || !b) return a || b; const [x, y] = a.day >= b.day ? [a, b] : [b, a]; if(y.day < x.day) questDay({q: y}, x.day); const z = {day: x.day, n: Object.assign({}, x.n), paid: uniq(x.paid.concat(y.paid)), owed: []};
  if(y.day === x.day) Object.keys(y.n).forEach(k=> z.n[k] = Math.max(num(z.n[k]), y.n[k])); z.owed = uniq(x.owed.concat(y.owed)).filter(id=> !z.paid.includes(id)); return z; }

// ---- the save (KEY): counters, XP, the day Fresh Tracks was last used, per-leader record, twists finished, achievements, history, the month
function newProgress(){ const n = {}; N_KEYS.forEach(k=> n[k] = 0); return {v: 1, xp: 0, n, freshDay: -1, leaders: {}, twists: [], ach: {}, hist: [], done: [], month: null, treeItems: [], q: null}; }
const ID = /^[a-z0-9-]{1,60}$/; // a leader id: the key of p.leaders, so never a prototype name with underscores
function cleanRec(r){ if(!isObj(r) || !str(r.id, 120)) return null; const o = {id: r.id, mode: r.mode === 'wilds' ? 'wilds' : null, leader: ID.test(r.leader) ? r.leader : null, twist: str(r.twist), over: str(r.over, 12)}; REC_NUM.forEach(k=> o[k] = num(r[k])); return o; }
function normProgress(o){
  const z = newProgress(); if(!isObj(o)) return z;
  z.xp = num(o.xp); N_KEYS.forEach(k=> z.n[k] = num(o.n && o.n[k])); z.freshDay = Number.isFinite(o.freshDay) ? Math.max(-1, Math.floor(o.freshDay)) : -1;
  Object.keys(isObj(o.leaders) ? o.leaders : {}).forEach(id=>{ const e = o.leaders[id]; if(ID.test(id) && isObj(e)) z.leaders[id] = {runs: num(e.runs), clears: num(e.clears), best: num(e.best)}; });
  z.twists = uniq(strs(o.twists, 50)); z.treeItems = uniq(strs(o.treeItems, 400)); z.done = strs(o.done, DONE_KEEP);
  Object.keys(isObj(o.ach) ? o.ach : {}).forEach(id=>{ if(D.achievements.some(a=> a.id === id)) z.ach[id] = num(o.ach[id]) || 1; });
  z.hist = (Array.isArray(o.hist) ? o.hist : []).map(cleanRec).filter(Boolean).slice(0, D.history.keep);
  z.q = cleanQuests(o.q);
  const m = o.month; if(isObj(m) && /^\d{4}-\d{2}$/.test(m.key)){ const t = {}, d = {};
    const known = tasksOf(m.key).map(x=> x.id); Object.keys(isObj(m.t) ? m.t : {}).forEach(k=>{ if(known.includes(k)) t[k] = num(m.t[k]); });
    ['leader', 'twist'].forEach(k=>{ if(isObj(m.d) && Array.isArray(m.d[k])) d[k] = uniq(strs(m.d[k], 50)); });
    z.month = {key: m.key, marks: num(m.marks), t, d, nodes: uniq(strs(m.nodes, 40)).filter(id=> nodeIds(m.key).includes(id))}; }
  return z;
}
function parse(x){ let o = null; try{ o = typeof x === 'string' ? JSON.parse(x) : x; }catch(e){} return normProgress(o); }
// A finished run, counted once (its id): counters, Fresh Tracks, XP, the tree, achievements, the Level, unlocks, the history.
// ctx: {day: the finishing day (dungeonDayIndex; default the record's), mastery: {leader: rarity} (BramblewoodRogue.mastery), ledger: {relics, boons}}.
// Fresh Tracks: the day's first finished run (EXU-1 b: a left run never spends it, so the model's firstPlayOfDay, which counts any end, is not used).
// Returns what the end screen shows: {xp, run (its parts), fresh, levelFrom, levelTo, items, ach, leaders, bundles, nodes}, or null when already counted.
function apply(p, rec, ctx){
  ctx = ctx || {}; rec = cleanRec(rec); if(!rec || p.done.includes(rec.id)) return null;
  const day = Number.isFinite(ctx.day) ? Math.floor(ctx.day) : rec.day, L0 = levelOf(p.xp).level, before = {leaders: leadersOpen(p), bundles: bundlesOpen(p)};
  rec.fresh = rec.finished && day > p.freshDay ? 1 : 0; if(rec.fresh) p.freshDay = day;
  const n = p.n, run = runXp(rec), out = {xp: run.total, run, fresh: !!rec.fresh, levelFrom: L0, items: [], ach: [], leaders: [], bundles: [], nodes: []};
  n.runs++; n.finished += rec.finished; n.left += rec.finished ? 0 : 1; n.wins += rec.wins; n.clears += rec.cleared; n.goals += rec.goals; n.missions += rec.missions; n.fresh += rec.fresh;
  if(!rec.mode) n.bestWins = Math.max(n.bestWins, rec.wins); // EXMODES: wins of ten, a Rivals run's
  if(rec.leader){ const L = own(p.leaders, rec.leader) ? p.leaders[rec.leader] : (p.leaders[rec.leader] = {runs: 0, clears: 0, best: 0}); L.runs += rec.finished; L.clears += rec.cleared; if(!rec.mode) L.best = Math.max(L.best, rec.wins); }
  if(rec.finished && rec.twist && !p.twists.includes(rec.twist)) p.twists.push(rec.twist);
  const t = treeAfter(p, rec, day); out.xp += t.xp; out.nodes = t.nodes; out.items.push(...t.items);
  D.achievements.forEach(a=>{ if(own(p.ach, a.id) || !meets(a.rule, p, rec, ctx)) return; p.ach[a.id] = rec.at || 1; out.ach.push(a.id); out.xp += D.xp.medal[a.tier]; if(a.item) out.items.push(a.item); });
  p.xp += out.xp; out.levelTo = levelOf(p.xp).level;
  for(let L = L0 + 1; L <= out.levelTo; L++) if(LEVEL_ITEM[L]) out.items.push(LEVEL_ITEM[L]);
  out.leaders = leadersOpen(p).filter(id=> !before.leaders.includes(id)); out.bundles = bundlesOpen(p).filter(id=> !before.bundles.includes(id));
  p.hist = [Object.assign({}, rec, {xp: out.xp})].concat(p.hist).slice(0, D.history.keep); p.done = [rec.id].concat(p.done).slice(0, DONE_KEEP);
  return out;
}
// XP from outside a run (the Expedition rank's once-only rewards, RANK1): the Level and its items.
function addXp(p, xp){ const L0 = levelOf(p.xp).level, add = num(xp), items = []; p.xp += add; const L1 = levelOf(p.xp).level;
  for(let L = L0 + 1; L <= L1; L++) if(LEVEL_ITEM[L]) items.push(LEVEL_ITEM[L]);
  return {xp: add, levelFrom: L0, levelTo: L1, items}; }
// Every item earned so far (for granting into the cosmetics save on any device): the Level's, the achievements', the trees'.
function itemsEarned(p){ const L = levelOf(p.xp).level, out = [];
  for(let k = 2; k <= L; k++) if(LEVEL_ITEM[k]) out.push(LEVEL_ITEM[k]);
  D.achievements.forEach(a=>{ if(a.item && own(p.ach, a.id)) out.push(a.item); });
  return uniq(out.concat(p.treeItems.filter(id=> D.items.some(it=> it.id === id)))); } // 2026-12-25 (EXPASYNC5L-2): a saved id grants only the Expedition's own items
// Runs finished before this progress existed (the Expedition's meta.n) count for the run tasks once, with no XP.
function catchUp(p, meta){ const m = isObj(meta) && isObj(meta.n) ? meta.n : {}; p.n.runs = Math.max(p.n.runs, num(m.runs)); p.n.finished = Math.max(p.n.finished, num(m.runs)); p.n.clears = Math.max(p.n.clears, num(m.clears)); return p; }
// Two devices' saves: counters and XP the larger, sets joined, the history by run id (newest first), the later month (the same month: each part the larger).
function mergeProgress(a, b){
  const A = parse(a), B = parse(b), z = newProgress(), u = (x, y)=> uniq(x.concat(y));
  z.xp = Math.max(A.xp, B.xp); N_KEYS.forEach(k=> z.n[k] = Math.max(A.n[k], B.n[k])); z.freshDay = Math.max(A.freshDay, B.freshDay);
  u(Object.keys(A.leaders), Object.keys(B.leaders)).forEach(id=>{ const x = own(A.leaders, id) ? A.leaders[id] : {}, y = own(B.leaders, id) ? B.leaders[id] : {}; z.leaders[id] = {runs: Math.max(num(x.runs), num(y.runs)), clears: Math.max(num(x.clears), num(y.clears)), best: Math.max(num(x.best), num(y.best))}; });
  z.twists = u(A.twists, B.twists); z.treeItems = u(A.treeItems, B.treeItems); z.done = u(A.done, B.done).slice(0, DONE_KEEP);
  u(Object.keys(A.ach), Object.keys(B.ach)).forEach(id=> z.ach[id] = Math.min(A.ach[id] || Infinity, B.ach[id] || Infinity));
  const seen = new Set(); z.hist = A.hist.concat(B.hist).sort((x, y)=> y.at - x.at).filter(r=> !seen.has(r.id) && seen.add(r.id)).slice(0, D.history.keep);
  const ma = A.month, mb = B.month;
  if(ma && mb && ma.key === mb.key){ const t = {}, d = {}; u(Object.keys(ma.t), Object.keys(mb.t)).forEach(k=> t[k] = Math.max(num(ma.t[k]), num(mb.t[k])));
    u(Object.keys(ma.d), Object.keys(mb.d)).forEach(k=> d[k] = u(ma.d[k] || [], mb.d[k] || []));
    z.month = {key: ma.key, marks: Math.max(ma.marks, mb.marks), t, d, nodes: u(ma.nodes, mb.nodes)}; }
  else z.month = !ma || (mb && mb.key > ma.key) ? mb : ma;
  z.q = mergeQuests(A.q, B.q);
  return JSON.stringify(z);
}

const api = {KEY, DATA: D, needOf, levelOf, recordOf, runXp, meets, leaderRoster, lockedCards, filterPool, unlockedFor, bundlesView, achievementsView,
  monthOf, tasksOf, treeView, newProgress, normProgress, parse, apply, addXp, questsOf, questAdd, questsView, questClaim, itemsEarned, catchUp, mergeProgress, merge: {[KEY]: mergeProgress}};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodExProgress = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
