#!/usr/bin/env node
// 2026-12-02 (package ROAD1202, owner-approved road re-tune after the 2026-12-02 release; ROADFIX8-1 a / ROADFIX8-2 a): curve rounds on the
// Maps 0-20 road inside tests/skir1's deck rules (BIOAUDIT1: pool, copy caps, K14, two-card families, a card in at most half a map's fights,
// each mix kind shown, the boss unit out of earlier fights, an explicit leader not added to its own deck). Every fight of --from more than
// --gap points off its target (closest to the line first) tries, on the tune seeds (60 games, 7300):
//   - whole-card swaps of one deck card for a weaker (too hard) or stronger (too easy) legal card of its pool, 2 greedy steps;
//   - too easy (ROADFIX8-1 a): the deck grows toward 20 cards from its own cards and pool;
//   - too hard (ROADFIX8-2 a): a lower fight level (enemyLevel 0.5 / 1 / 1.5 under the road schedule; not a challenge fight, not Maps 0-1).
// The best is re-measured at 400 games on the road seeds (9100, as skirmish_pass measure) and kept only if the gap closes by 2+ there.
// Kept fixes go to docs/balance/<fixes>.jsonl (skirmish_pass apply's format); every fight tried to <fixes>-log.jsonl.
//   node tools/road1202_tune_2026_12_02.js --from=post1202d --fixes=road1202-r1 [--gap=10] [shard nshards]   (shards split by map)
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
// --fields (ROADFIX8-2 a "soften their fields"): the trials need the app's own FIELD3 table in hand, so lib_bramble's read of canonical/map-fields.json
// also leaves it on globalThis.__MF3 (the same object fightRules reads); a trial edits one fight's rules there and puts them back
const FIELDS = process.argv.includes('--fields');
{ const rf = fs.readFileSync, MFP = path.join(ROOT, 'canonical', 'map-fields.json'); fs.readFileSync = function (f, ...a) { const out = rf.call(fs, f, ...a); return FIELDS && path.resolve(String(f)) === MFP && typeof out === 'string' ? 'globalThis.__MF3 = ' + out : out; }; }
require(path.join(ROOT, 'tools', 'side2', 'holds_2026_11_13.js')).patch();
const L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D, M = L.M;
const opt = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const nums = process.argv.slice(2).filter(x => /^\d+$/.test(x)).map(Number), SH = nums[0] || 0, NSH = nums[1] || 1;
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const STAMP = '2026-12-02 (ROAD1202)', GAP = +(opt('gap') || 10), TG = +(opt('tune') || 60), TSEED = +(opt('seed') || 7300), PER = +(opt('per') || 2), RELAX = process.argv.includes('--relax'), STEPS = +(opt('steps') || 2); // later rounds: fresh tune seeds (--seed=7700) and a wider search (--per=3)
const sortDeck = d => Object.fromEntries(Object.keys(d).sort().map(x => [x, d[x]]));
const size = L.size;
// node tools/road1202_tune_2026_12_02.js state --from=post1202e --out=road1202-r5-state --fixes=road1202-r5[,...]: the measure with the kept fixes'
// 400-game results laid over it (docs/balance/skirmish-pass-<out>.jsonl), and its totals
if (process.argv[2] === 'state') {
  const rdj = f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)), R = rdj(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${opt('from')}.jsonl`)), by = {};
  R.forEach(r => { by[r.map + ':' + r.key] = r; }); let nf = 0;
  (opt('fixes') || '').split(',').filter(Boolean).forEach(fx => rdj(path.join(ROOT, 'docs', 'balance', fx + '.jsonl')).forEach(x => { const r = by[x.map + ':' + x.key]; if (!r) return;
    r.win = x.after; if (x.deck) r.deck = x.deck; if (x.enemyLevel !== undefined) r.enemyLevel = x.enemyLevel; r.green = r.win >= r.lo && r.win <= r.hi ? 'green' : 'off'; r.fix = fx; nf++; }));
  if (opt('out')) fs.writeFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${opt('out')}.jsonl`), R.map(r => JSON.stringify(r)).join('\n') + '\n');
  const c = R.filter(r => r.curve && r.target != null); let ib = 0, w10 = 0, hard = 0, easy = 0; const gap = {};
  c.forEach(r => { const g = r.win - r.target; if (r.win >= r.lo && r.win <= r.hi) ib++; if (Math.abs(g) <= 10) w10++; if (g < -20) hard++; if (g > 20) easy++; (gap[r.mapNo] = gap[r.mapNo] || []).push(Math.abs(g)); });
  const worst = Object.entries(gap).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  console.log(`${opt('out') || opt('from')}: fixes ${nf}; ${c.length} fights: in band ${ib} / within 10 ${w10} (${(100 * w10 / c.length).toFixed(1)}%) / beyond 20 ${hard + easy} (${hard} too hard, ${easy} too easy); mean win ${(c.reduce((t, r) => t + r.win, 0) / c.length).toFixed(1)}`);
  console.log('worst maps (mean gap): ' + worst.map(([k, v]) => `Map ${k} ${v.toFixed(1)}`).join(', ')); process.exit(0);
}
// node tools/road1202_tune_2026_12_02.js fields --fixes=road1202-r3[,...]: the kept field changes into docs/design/field3-2026-12-01.json (then
// python3 tools/field3_apply.py writes canonical/map-fields.json); prints any fight whose written rules differ from the measured ones
if (process.argv[2] === 'fields') {
  const DF = path.join(ROOT, 'docs', 'design', 'field3-2026-12-01.json'), d = JSON.parse(fs.readFileSync(DF, 'utf8')), all = [];
  opt('fixes').split(',').forEach(fx => fs.readFileSync(path.join(ROOT, 'docs', 'balance', fx + '.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(x => x.field3).forEach(x => all.push(x)));
  all.forEach(x => { const e = d[String(x.field3.mapNo)]; if (x.field3.fields) e.fights[x.key] = x.field3.fields;
    if (x.field3.tuned) { const [fid, nt] = x.field3.tuned; if (Object.keys(nt).length) e.boss.tuned[fid] = nt; else delete e.boss.tuned[fid]; } });
  // written by Python: the file's map keys ("0".."40") follow "_meta" / "_fields", an order a JS object cannot keep
  if (process.argv.includes('--write')) require('child_process').execFileSync('python3', ['-c', `import json,sys
p=sys.argv[1]; d=json.loads(open(p,encoding='utf-8').read())
for x in json.loads(sys.argv[2]):
  e=d[str(x['mapNo'])]
  if x.get('fields'): e['fights'][x['key']]=x['fields']
  if x.get('tuned'):
    fid,nt=x['tuned']
    if nt: e['boss']['tuned'][fid]=nt
    else: e['boss']['tuned'].pop(fid,None)
open(p,'w',encoding='utf-8').write(json.dumps(d,indent=1,ensure_ascii=False))`, DF, JSON.stringify(all.map(x => Object.assign({ key: x.key }, x.field3)))]);
  else { const MF = J('canonical/map-fields.json'); all.forEach(x => { const now = MF.maps[x.map].fights[x.key].rules, want = x.field3.rules, ks = new Set([...Object.keys(now), ...Object.keys(want)]);
    const diff = [...ks].filter(k => JSON.stringify(now[k]) !== JSON.stringify(want[k])); console.log(x.code, x.key, diff.length ? 'DIFFERS ' + diff.join(',') : 'same as measured'); }); }
  console.log(all.length, 'field changes'); process.exit(0);
}
const rd = t => fs.readFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${t}.jsonl`), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const NOW = {}; rd(opt('from')).forEach(r => { NOW[r.map + ':' + r.key] = r; });
const OUTF = path.join(ROOT, 'docs', 'balance', opt('fixes') + '.jsonl'), LOGF = path.join(ROOT, 'docs', 'balance', opt('fixes') + '-log.jsonl');
const done = new Set(fs.existsSync(LOGF) ? fs.readFileSync(LOGF, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return r.map + ':' + r.key; }) : []);
const UT = {}; J('canonical/unit-themes.json').units.forEach(u => { UT[u.id] = u; }); const AT = {}; J('canonical/animal-tags.json').cards.forEach(t => { AT[t.id] = t; });
const family = id => (UT[id] || {}).animalGroup || (AT[id] || {}).group || (D[id] || {}).animal || id;
const S3SLACK = (() => { try { return J('docs/balance/skir3/slack-2026-11-12.json').maps || {}; } catch (e) { return {}; } })(), F3 = J('docs/design/field3-2026-12-01.json');
const DES = J('docs/design/field3-2026-12-01.json'), TABLE_OFF = ['misty', 'dark', 'wind', 'permaTide', 'rapids', 'highTide', 'tideSpout']; // tools/field3_apply.py's TABLE_OFF
const COUNTK = { sporeCloud: 'sporeCloudCount', tangledRoots: 'tangledRootsCount', graspingBriars: 'graspingBriarsCount', haunted: 'hauntedCount', thunderstorm: 'thunderstormCount', awash: 'awashCount' };
const MIN = { cost1: 4, cost0: 3, wait1: 4, wait0: 3, lumber: 2, plain: 2, status: 2 }; // tests/skir1 section 3
const score = id => G.skirmishCardScore(D[id] || {});
// the deck in sorted order, as skirmish_pass apply writes it: the CPU's seeded shuffle follows the deck's key order, so an unsorted trial deck plays
// other games than the same deck once applied (2026-12-02: the first rounds' 400-game checks differed from the applied measure by up to 5 points)
const measure = (m, n, deck, lvl, games, seed) => { const nn = Object.assign({}, n, { deck: sortDeck(deck) }); if (lvl != null) nn.enemyLevel = lvl; G.NODE_MAP_HINT.set(nn, m.id);
  const r = G.simulateReferenceFight(m.id, nn, games, { seed0: seed }); return Math.round(r.wins / games * 1000) / 10; };
// fixes already kept in this file (a restarted run, or the other shard's maps) sit in memory first, so spread and kinds see them
if (fs.existsSync(OUTF)) fs.readFileSync(OUTF, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).forEach(x => { const m = L.maps().find(y => y.id === x.map), n = m && L.fightsOf(m).find(y => y.key === x.key); if (!n) return; if (x.deck) n.deck = x.deck; if (x.enemyLevel !== undefined) n.enemyLevel = x.enemyLevel; });
const OURS = new Set(); fs.readdirSync(path.join(ROOT, 'docs', 'balance')).filter(x => /^road1202-r\d+\.jsonl$/.test(x)).forEach(x => fs.readFileSync(path.join(ROOT, 'docs', 'balance', x), 'utf8').split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l); if (r.enemyLevel != null) OURS.add(r.map + ':' + r.key); }));
const maps = L.maps().filter((m, i) => i % NSH === SH);
const todo = [];
for (const m of maps) for (const n of L.fightsOf(m)) { const r = NOW[m.id + ':' + n.key]; if (r && r.curve && r.target != null && Math.abs(r.win - r.target) > GAP && !done.has(m.id + ':' + n.key)) todo.push({ m, n, r }); }
todo.sort((a, b) => Math.abs(a.r.win - a.r.target) - Math.abs(b.r.win - b.r.target)); // the fights nearest the line first
console.log('shard', SH, 'fights', todo.length);
for (const { m, n, r } of todo) {
  const t0 = Date.now(), fl = L.fightsOf(m), i = fl.indexOf(n), F = fl.map(x => L.fight(m, x)), f = F[i], ucap = L.ucapOf(m) + ((S3SLACK[m.id] || {}).extra || 0);
  const avail = [...new Set([].concat(...F.map(x => x.pool)))], fam = {}; avail.forEach(id => { fam[family(id)] = (fam[family(id)] || 0) + 1; });
  const no = G.mapNumberOf(m.id), fb = !m.sub && ((F3[no] || {}).boss || {}).node, bi = m.sub ? -1 : (fl.findIndex(x => x.key === fb) >= 0 ? fl.findIndex(x => x.key === fb) : fl.length - 1);
  let unit = []; if (bi >= 0) { G.NODE_MAP_HINT.set(fl[bi], m.id); try { unit = G.skirmishLeadersOf(fl[bi], m.id) || []; } catch (e) {} }
  const kindsMiss = decks => { const shown = new Set([].concat(...decks.map(d => Object.keys(d)))); return Object.keys(MIN).filter(k => [...shown].filter(id => M.kinds(D[id])[k]).length < Math.min(MIN[k], avail.filter(id => M.kinds(D[id])[k]).length)).length; };
  const miss0 = kindsMiss(fl.map(x => x.deck));
  const d0 = Object.assign({}, n.deck), S0 = size(d0), easy = r.win > r.target, use = id => fl.reduce((t, x, j) => t + (j !== i && x.deck[id] && !F[j].keep.has(id) ? 1 : 0), 0);
  const probs = d => f.problems(d).filter(p => !/showcase leader/.test(p) && !/^\d+ cards, not \d+$/.test(p)), P0 = new Set(probs(d0)); // no new problem (a deck already off a rule may still move)
  const pairs = d => { const by = {}; Object.keys(d).filter(id => fam[family(id)] === 2).forEach(id => { (by[family(id)] = by[family(id)] || []).push(id); }); return Object.values(by).filter(p => p.length > 1 && !p.every(id => f.keep.has(id))).length; }, pairs0 = pairs(d0);
  const legal = d => { const sz = size(d); if (sz > 20 || (sz !== S0 && !(easy && sz > S0))) return false;
    if (probs(d).some(p => !P0.has(p))) return false;
    if (Object.keys(d).some(id => !f.keep.has(id) && !d0[id] && use(id) + 1 > ucap)) return false;
    if (f.explicit && Object.keys(d).some(id => !d0[id] && f.L0.includes(id))) return false; // an explicit leader not added to its own deck (owner 12-01 22:43)
    if (pairs(d) > pairs0) return false;
    if (i < bi && unit.some(u => d[u] && !f.keep.has(u))) return false;
    if (kindsMiss(fl.map((x, j) => j === i ? d : x.deck)) > miss0) return false;
    return f.explicit || JSON.stringify(f.leadOf(d)) === JSON.stringify(f.L0); };
  const cap = id => f.cap(id);
  const variants = (dc, per) => { const out = [], seen = new Set(), push = (d, what) => { const k = L.keyOf(d); if (seen.has(k) || k === L.keyOf(dc) || !legal(d)) return; seen.add(k); out.push({ deck: d, what }); };
    Object.keys(dc).filter(x => !f.keep.has(x)).forEach(x => { const ys = f.pool.filter(y => y !== x && (RELAX || (easy ? score(y) > score(x) : score(y) < score(x)))).sort((p, q) => easy ? score(q) - score(p) : score(p) - score(q)); // --relax: any pool card (the card score is a rough guide; the trial decides)
      let got = 0; for (const y of ys) { if (got >= per) break; const d = Object.assign({}, dc), kx = d[x]; delete d[x]; const add = Math.min(kx, cap(y) - (d[y] || 0)); if (add <= 0) continue; d[y] = (d[y] || 0) + add;
        let left = kx - add; for (const z of Object.keys(d).sort((p, q) => easy ? score(q) - score(p) : score(p) - score(q))) { if (!left) break; const rz = cap(z) - d[z]; if (rz > 0) { const t = Math.min(rz, left); d[z] += t; left -= t; } }
        if (left) continue; const n1 = out.length; push(d, `${x} -> ${y}`); if (out.length > n1) got++; } });
    if (easy && size(dc) < 20) { // ROADFIX8-1 a: grow toward 20 (+4, or to 20), starting with one card, the rest on the deck's strongest cards
      const starts = [...Object.keys(dc).sort((p, q) => score(q) - score(p)).slice(0, 3), ...f.pool.filter(y => !dc[y] && score(y) >= Math.min(...Object.keys(dc).map(score))).sort((p, q) => score(q) - score(p)).slice(0, 3)];
      for (const grow of [Math.min(4, 20 - size(dc)), 20 - size(dc)]) for (const y of starts) { const d = Object.assign({}, dc); let left = grow; const a = Math.min(left, cap(y) - (d[y] || 0)); if (a <= 0) continue; d[y] = (d[y] || 0) + a; left -= a;
        for (const z of Object.keys(d).sort((p, q) => score(q) - score(p))) { if (!left) break; const rz = cap(z) - d[z]; if (rz > 0) { const t = Math.min(rz, left); d[z] += t; left -= t; } }
        if (size(d) > size(dc)) push(d, `grow +${grow - left} (${y} first)`); } } // as far as the copy caps allow
    return out; };
  const off = w => Math.abs(w - r.target);
  let cur = { deck: d0, lvl: null, win: measure(m, n, d0, null, TG, TSEED), what: [] }; const base = cur.win; let tried = 0;
  // the tune seeds aim for the 400-game gap as a shift from their own start (paired seeds), not the raw target: a 60-game start in band says little
  const sh = base - r.win, offT = w => Math.abs(w - r.target - sh), inT = w => w - sh >= r.lo && w - sh <= r.hi;
  for (let step = 0; step < STEPS && !inT(cur.win); step++) {
    const vs = variants(cur.deck, step ? Math.max(1, PER - 1) : PER); if (!vs.length) break; let best = null;
    vs.forEach(v => { v.win = measure(m, n, v.deck, null, TG, TSEED); tried++; if (!best || offT(v.win) < offT(best.win)) best = v; });
    if (offT(best.win) > offT(cur.win) - 3) break; cur = { deck: best.deck, lvl: null, win: best.win, what: cur.what.concat(best.what) };
  }
  // ROADFIX8-2 a: a lower fight level when the deck alone stays too hard (not a challenge fight's designed level, not Maps 0-1's early levels)
  // a level this package set earlier may go lower, at most 2 under the road schedule
  G.NODE_MAP_HINT.set(n, m.id); const L0v = G.roadEnemyLevelExact(n), bare = Object.assign({}, n); delete bare.enemyLevel; G.NODE_MAP_HINT.set(bare, m.id); const Ls = G.roadEnemyLevelExact(bare);
  if (!easy && offT(cur.win) > 8 && cur.win - sh < r.target && !n.challenge && (n.enemyLevel == null || OURS.has(m.id + ':' + n.key)) && G.earlyEnemyLevel(bare) == null && L0v >= 1) {
    let bestL = null; for (const dl of [0.5, 1, 1.5, 2]) { const lv = Math.round((L0v - dl) * 100) / 100; if (lv < 0.5 || Ls - lv > 2 + 1e-9) break; const w = measure(m, n, cur.deck, lv, TG, TSEED); tried++; if (!bestL || offT(w) < offT(bestL.win)) bestL = { lvl: lv, win: w }; if (w - sh >= r.target) break; }
    if (bestL && offT(bestL.win) <= offT(cur.win) - 3) cur = { deck: cur.deck, lvl: bestL.lvl, win: bestL.win, what: cur.what.concat(`fight level ${L0v} -> ${bestL.lvl} (schedule ${Ls})`) };
  }
  // --fields: a two-field skirmish / elite drops one field (the set still differs from its neighbours and every pool field stays on the map); a boss's
  // tune steps back one (FIELD3-3 a). Boss picks stay (2-3 a boss). The trial edits the app's FIELD3 rules in memory (globalThis.__MF3).
  let fieldFix = null;
  const DE = FIELDS && !m.sub ? DES[String(no)] : null, MF = FIELDS ? globalThis.__MF3 : null, f3 = MF && MF.maps[m.id] && MF.maps[m.id].fights[n.key];
  if (DE && f3 && !easy && offT(cur.win) > 8 && cur.win - sh < r.target) {
    const order = Object.keys(DE.fights).concat(DE.boss.node), at = order.indexOf(n.key), isB = n.key === DE.boss.node, setK = ids => ids.slice().sort().join('+');
    const idsAt = k => k === DE.boss.node ? DE.boss.picks : DE.fights[k], opts = [];
    if (!isB && (DE.fights[n.key] || []).length >= 2) DE.fights[n.key].forEach(drop => { const ids = DE.fights[n.key].filter(x => x !== drop);
      if (at > 0 && setK(idsAt(order[at - 1])) === setK(ids)) return; if (at < order.length - 1 && setK(idsAt(order[at + 1])) === setK(ids)) return;
      if (!order.some(k => k !== n.key && idsAt(k).includes(drop)) && !Object.keys(DE.boss.tuned || {}).includes(drop)) return; // the field stays on the map
      const rules = Object.assign({}, f3.rules); Object.keys(DES._fields[drop].rules).forEach(k => { if (TABLE_OFF.includes(k)) rules[k] = false; else delete rules[k]; });
      opts.push({ what: `field ${drop} off (${setK(DE.fights[n.key])} -> ${setK(ids)})`, rules, fields: ids }); });
    if (isB) Object.entries(DE.boss.tuned || {}).forEach(([fid, tu]) => { const rules = Object.assign({}, f3.rules), nt = {};
      Object.entries(tu).forEach(([k, v]) => { const base = k === 'count' ? 1 : (DES._fields[fid].rules[k] != null ? DES._fields[fid].rules[k] : 0), key = k === 'count' ? COUNTK[fid] : k === 'every' ? 'funkySporesEvery' : k;
        if (typeof v !== 'number' || k === 'every') return; const nv = v - 1; if (nv > base) { nt[k] = nv; rules[key] = nv; } else { if (k === 'count') delete rules[key]; else rules[key] = base; } });
      opts.push({ what: `boss tune ${fid} ${JSON.stringify(tu)} -> ${JSON.stringify(nt)} (FIELD3-3 a: one step back)`, rules, tuned: [fid, nt] }); });
    const keep = f3.rules; let bestF = null;
    opts.forEach(o => { f3.rules = o.rules; o.win = measure(m, n, cur.deck, cur.lvl, TG, TSEED); tried++; f3.rules = keep; if (!bestF || offT(o.win) < offT(bestF.win)) bestF = o; });
    if (bestF && offT(bestF.win) <= offT(cur.win) - 3) { fieldFix = bestF; cur = Object.assign({}, cur, { win: bestF.win, what: cur.what.concat(bestF.what) }); }
  }
  const row = { map: m.id, key: n.key, code: r.code, target: r.target, before: r.win, tuneBase: base, tune: cur.win, tried, what: cur.what };
  if (cur.what.length) {
    const keepR = f3 && f3.rules; if (fieldFix) f3.rules = fieldFix.rules;
    const v = measure(m, n, cur.deck, cur.lvl, 400, 9100); row.after = v; row.kept = off(v) <= off(r.win) - 2; if (fieldFix && !row.kept) f3.rules = keepR; // a kept field stays in memory
    if (row.kept) { const fx = { map: m.id, key: n.key, code: r.code, before: r.win, after: v, target: r.target, size: [S0, size(cur.deck)],
        note: `${STAMP}: road curve round after the release (owner-approved re-tune; ${cur.what.join(', ')}${size(cur.deck) > S0 ? `; ROADFIX8-1 a: grown ${S0} -> ${size(cur.deck)} cards from its list` : ''}${cur.lvl != null ? '; ROADFIX8-2 a: a lower fight level' : ''}), target ${r.target}: ${r.win} -> ${v} at 400 games on seeds 9100 (tune ${base} -> ${cur.win} on ${TSEED})` };
      if (L.keyOf(cur.deck) !== L.keyOf(d0)) fx.deck = sortDeck(cur.deck); if (cur.lvl != null) fx.enemyLevel = cur.lvl;
      if (fieldFix) { fx.field3 = { mapNo: no, fields: fieldFix.fields, tuned: fieldFix.tuned, rules: fieldFix.rules }; fx.note = fx.note.replace('a lower fight level', 'a lower fight level / softer fields'); if (!/softer/.test(fx.note)) fx.note = fx.note.replace(/\), target/, '; ROADFIX8-2 a: softer fields), target'); }
      fs.appendFileSync(OUTF, JSON.stringify(fx) + '\n'); n.deck = cur.deck; if (cur.lvl != null) n.enemyLevel = cur.lvl; } // later fights of the map see the kept deck (spread, kinds)
  }
  fs.appendFileSync(LOGF, JSON.stringify(Object.assign(row, { ms: Date.now() - t0 })) + '\n');
  console.log(r.code, `t${r.target} ${r.win} tune ${base} -> ${cur.win} [${cur.what.join('; ')}]`, row.after != null ? `400: ${row.after} ${row.kept ? 'KEEP' : 'revert'}` : 'no move', Math.round((Date.now() - t0) / 1000) + 's');
}
console.log('done');
