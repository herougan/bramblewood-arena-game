#!/usr/bin/env node
// 2026-12-23 (package ROAD4160-C, Maps 41-49 round 3 on the REF4160-1 series line): legal one-move trials for the Maps 41-49 curve fights, played
// on GitHub (gauntlet.yml, input tool) against the series reference exactly as `skirmish_pass measure` plays them (tools/ref4160/series_ref.js
// measureFight, the same seeds K + 37g), so a trial row reads like that fight's road-measure row with the trial deck / Shield in place.
// Deck rules for a trial (each against the deck it starts from, so an old break may stay but no new one comes):
//   skir1's (tools/road50/skir1_rules.js breaks with anyMap: pool, size, different cards, copy and rank caps, K14, kept first-clear / leader /
//   showcase cards, the showcase leader, the boon, the map's reuse line and mix, two-card families); SKSPREAD2's new-skill spread read on Maps
//   41-49 (a fight debuts at most one of its map's premieres, the first fight keeps its count); a skirmish's Rare-or-better share stays at a
//   quarter or does not fall; no more repeated animals (cards of one family) than the deck had. A card off the fight's pool leaves first
//   (22-6's Sulfur Vent Crab, 17-6 / 17-7's Common Eider: REWARDS4160 made them other fights' exclusives).
//   gen   --base <rows.jsonl> --out <variants.json> [--maps 41-49] [--picks picks.json] [--fights code,code] [--margin 2] [--shield]
//         [--grow [--top 6] [--model rows]] [--hp] [--need id]   (ROAD4160-D: decks grown toward 20 cards, ROADFIX8-1 a; Health back to the
//         bramble's own; only decks holding card id)
//   run   --variants <json> --games G --seed S --shard i --of n --workers k --out f      (gauntlet.yml's CLI; --seed a number, e.g. 7300)
//   sum   rows.jsonl [more]                                                               per fight: its start and the closest trials
//   pick  --base <rows.jsonl> --rows a.jsonl[,b] --out picks.json [--picks prev.json]     per fight the trial closest to target, kept if it closes
//         the gap by 2+ on these seeds; the map rules re-read on the combined set (a pick that breaks one with the others falls to its next best)
//   final --picks picks.json --out <variants.json>                                         the picks as one trial each (run it on B)
//   fixes --picks picks.json --a <A rows> --b <B rows> --base-b <B base rows> --out <fixes.jsonl> [--tag text]   picks whose B closes 2+ ->
//         rows for `node tools/skirmish_pass.js apply --fixes=<path under docs/balance, no .jsonl>`
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const SET = 'docs/balance/ref4160/series-ref-21-40.json';
const readRows = files => [].concat(...files.map(f => fs.readFileSync(path.resolve(ROOT, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))));
const size = d => Object.values(d).reduce((t, k) => t + k, 0);
const keyOf = d => Object.keys(d).sort().map(id => id + ':' + d[id]).join(',');
const fk = (map, key) => map + ':' + key;
let _L = null; const lib = () => _L || (_L = require('../lib_bramble.js'));

// ---------------------------------------------------------------- one trial node
function nodeOf(G, mapId, key) { const m = G.CONQUEST_MAPS.find(x => x.id === mapId); return { m, n: m && (m.nodes || []).find(x => x.key === key) }; }
function trialNode(n, v) {
  const nn = Object.assign({}, n); if (v.deck) nn.deck = Object.assign({}, v.deck); if (v.leaders) nn.leaders = v.leaders.slice(); // leaders: 2027-01-02 (ROAD4, 17-2)
  ['shieldOverride', 'hqHp'].forEach(k => { if (v[k] === undefined) return; if (v[k] === null) delete nn[k]; else nn[k] = v[k]; });
  return nn;
}

// ---------------------------------------------------------------- the rules
let R = null;
function rules() {
  if (R) return R;
  const S = require('../road50/skir1_rules.js'); S.anyMap();
  const L = require('../skir1/lib_fight_2026_11_11.js'), SKS = require('../skspread1_2026_12_06.js'), G = L.G, D = L.D;
  const A = SKS.analyse(49);
  const rare = id => ['common', 'uncommon', 'starter', 'quest'].indexOf((D[id] || {}).rarity || 'common') < 0;
  const share = d => { const t = size(d); return t ? Object.entries(d).reduce((a, [id, k]) => a + (rare(id) ? k : 0), 0) / t : 0; };
  const repeats = d => { const by = {}; Object.keys(d).forEach(id => { const f = S.family(id); by[f] = (by[f] || 0) + 1; }); return Object.values(by).reduce((t, c) => t + c - 1, 0); };
  // SKSPREAD2 on Maps 41-49: premieres debuted per fight (road order), for the map's decks as given
  const spread = (mapId, decks) => { const o = A.maps.find(x => x.id === mapId); if (!o) return null; const ds = o.fights.map(f => decks[f[0]] || {});
    const c = o.fights.map(() => 0); o.premieres.forEach(p => { const i = ds.findIndex(d => Object.keys(d).some(id => (A.kit[id] || []).includes(p))); if (i >= 0) c[i]++; }); return c; };
  const spreadOk = (mapId, before, after) => { const w = spread(mapId, before), n = spread(mapId, after); if (!w) return true; return n.every((c, i) => i === 0 ? (c === w[0] || c === 1) : c <= Math.max(w[i], 1)); };
  const fightOf = (m, n) => L.fight(m, n), DR = require('../lib/deck_rules.js'), hard = (mapId, key, d) => DR.hard(G, D, mapId, nodeOf(G, mapId, key).n, d); // 2026-12-31 (BALROAD18): the Rare share, SKLEAD1 and the copy limits, whatever the deck held before
  return (R = { S, L, G, D, share, repeats, spread /* 2026-12-31 (FOLD11): mapsolve --strict */, spreadOk, fightOf, rare, hard });
}
// a trial deck d for fight key on map m, the map's decks `decks` (key -> deck) as they would stand with it, against `from` (the map's decks before).
// With SLACK (--slack), a card one fight over the map's reuse line is allowed and reported (the skir1 / SKIR3 slack: docs/balance/skir3/slack-2026-11-12.json
// gives the map one fight more, with the reason, as SKIR3 did for Maps 0-20 fights that could not reach their band inside the line).
const SLACK = argv.includes('--slack');
const overLine = b => { const x = /^(\S+) in (\d+) of the map's fights \(at most (\d+)\)$/.exec(b); return x && SLACK && +x[2] === +x[3] + 1 ? x[1] : null; };
// 2026-12-23 (ROAD4160-D): --grow lets a deck grow toward 20 cards (ROADFIX8-1 a, owner 12-01: too-easy small decks), so "N cards, not S" is no
// break when S < N <= 20 (the copy caps, K14 and the 5-6 / 5-7 different cards still hold)
const GROW = argv.includes('--grow'), GROW_MAX = 20;
const grownOk = b => { const x = GROW && /^(\d+) cards, not (\d+)$/.exec(b); return !!x && +x[1] > +x[2] && +x[1] <= GROW_MAX; };
function legal(mapId, key, d, decks, from, kind) {
  const r = rules(), slack = new Set(), fresh = (k, dk, before) => { const was = new Set(r.S.breaks(mapId, k, before[k], before)); return r.S.breaks(mapId, k, dk[k], dk).filter(x => !was.has(x) && !grownOk(x)); };
  for (const b of fresh(key, decks, from)) { const id = overLine(b); if (!id) return { bad: b }; slack.add(id); }
  const m = r.G.CONQUEST_MAPS.find(x => x.id === mapId);
  for (const n of r.L.fightsOf(m)) { if (n.key === key) continue; for (const b of fresh(n.key, decks, from)) { const id = overLine(b); if (!id) return { bad: n.key + ': ' + b }; slack.add(id); } }
  if (!r.spreadOk(mapId, from, decks)) return { bad: 'SKSPREAD2' };
  const hd = r.hard(mapId, key, d)[0]; if (hd) return { bad: hd };
  if (kind === 'skirmish' && r.share(d) < 0.25 && r.share(d) < r.share(from[key]) - 1e-9) return { bad: 'Rare share' };
  if (r.repeats(d) > r.repeats(from[key])) return { bad: 'repeated animal' };
  return { bad: null, slack: [...slack] };
}
const mapDecks = (G, mapId, picks) => { const m = G.CONQUEST_MAPS.find(x => x.id === mapId), out = {}; rules().L.fightsOf(m).forEach(n => { const p = picks[fk(mapId, n.key)]; out[n.key] = Object.assign({}, p && p.deck ? p.deck : n.deck); }); return out; };

// ---------------------------------------------------------------- gen
function moves(F, s) {
  const out = [], ids = Object.keys(s), keepK = id => F.keep.get(id) || 0, add = (d, why) => out.push({ d, why });
  const offPool = ids.filter(id => !F.pool.includes(id));
  const outs = offPool.length ? offPool : ids;
  for (const x of outs) {
    const free = s[x] - keepK(x); if (free <= 0) continue;
    for (const y of F.pool) { if (s[y]) continue; const c = F.cap(y);
      for (const j of [...new Set([free, 1, 2])].filter(j => j >= 1 && j <= free && j <= c)) { if (offPool.length && j !== s[x]) continue;
        const d = Object.assign({}, s); d[x] -= j; if (!d[x]) delete d[x]; d[y] = j; add(d, `${x} -${j} / ${y} +${j}`); } }
    for (const z of ids) { if (z === x) continue; const room = F.cap(z) - s[z];
      for (const j of [...new Set([free, 1, 2])].filter(j => j >= 1 && j <= free && j <= room)) { if (offPool.length && j !== s[x]) continue;
        const d = Object.assign({}, s); d[x] -= j; if (!d[x]) delete d[x]; d[z] += j; add(d, `${x} -${j} / ${z} +${j}`); } }
  }
  if (offPool.length) { // two cards share the copies when no one card can take them all
    for (const x of offPool) for (const y of F.pool) for (const z of F.pool.concat(ids)) { if (y >= z || s[y] || (s[z] && z === x)) continue; for (let a = 1; a < s[x]; a++) { const b = s[x] - a;
      if (a > F.cap(y) || (s[z] || 0) + b > F.cap(z)) continue; const d = Object.assign({}, s); delete d[x]; d[y] = a; d[z] = (d[z] || 0) + b; add(d, `${x} -${s[x]} / ${y} +${a}, ${z} +${b}`); } } }
  return out;
}
// --compose rows.jsonl[,more] [--top K]: round 2+, the K best earlier trials of each fight (by how far they moved it toward its target) re-applied as
// deltas on its pick (or start), alone and in pairs, instead of every move again
const COMPOSE = arg('compose', null), FULL = (arg('full', '') || '').split(',').filter(Boolean); // --full code,..: these fights scan every move again
let _cr = null;
function composed(k, s, b, win) {
  if (!_cr) { _cr = {}; readRows(COMPOSE.split(',')).forEach(x => { (_cr[fk(x.map, x.key)] = _cr[fk(x.map, x.key)] || []).push(x); }); }
  const rs = _cr[k] || [], st = rs.find(x => /~0$/.test(x.id)); if (!st) return [];
  const top = +arg('top', 12), dir = win > b.target ? -1 : 1, t = b.target;
  const delta = x => { const d = {}; new Set(Object.keys(x.deck).concat(Object.keys(st.deck))).forEach(id => { const v = (x.deck[id] || 0) - (st.deck[id] || 0); if (v) d[id] = v; }); return d; };
  const good = rs.filter(x => !/~0$/.test(x.id) && (x.win - st.win) * dir > 0 && x.shieldOverride === st.shieldOverride && x.hqHp === st.hqHp && Object.keys(delta(x)).length)
    .sort((a, c) => Math.abs(a.win - t) - Math.abs(c.win - t)).slice(0, top);
  const add = (base, d) => { const o = Object.assign({}, base); for (const [id, v] of Object.entries(d)) { o[id] = (o[id] || 0) + v; if (o[id] < 0) return null; if (!o[id]) delete o[id]; } return o; };
  const same = keyOf(s) === keyOf(st.deck); // no pick yet: the singles were measured already (same seeds), only pairs are new
  const out = []; good.forEach((x, i) => { const d1 = delta(x), one = add(s, d1); if (one && !same) out.push({ d: one, why: x.why });
    good.slice(i + 1).forEach(y => { const two = one && add(one, delta(y)); if (two) out.push({ d: two, why: x.why + '; ' + y.why }); }); });
  return out;
}
// --model rows.jsonl[,more] [--depth 5] [--beam 6]: a per-map card value fitted on the earlier trials (ridge regression of each one-move trial's
// change in logit win rate on its change in copies, the map's fights together), then a beam search from the fight's pick through legal moves
// toward its target's logit; every deck the search keeps at each depth becomes a trial (the measure decides, the model only orders)
const MODEL = arg('model', null), TAG = arg('tag', ''); // --tag: a prefix for the trial ids, so two gen runs' files can merge
const logit = w => { const p = Math.min(0.995, Math.max(0.005, w / 100)); return Math.log(p / (1 - p)); };
let _mv = null;
function modelValues() {
  if (_mv) return _mv; _mv = {}; const by = {}; readRows(MODEL.split(',')).forEach(x => { (by[x.map] = by[x.map] || []).push(x); });
  for (const [map, rs] of Object.entries(by)) { const st = {}; rs.filter(x => /~0$/.test(x.id)).forEach(x => { st[x.code] = x; });
    const obs = []; rs.forEach(x => { const s0 = st[x.code]; if (!s0 || /~0$/.test(x.id) || x.shieldOverride !== s0.shieldOverride || x.hqHp !== s0.hqHp) return; const d = {};
      new Set(Object.keys(x.deck).concat(Object.keys(s0.deck))).forEach(id => { const v = (x.deck[id] || 0) - (s0.deck[id] || 0); if (v) d[id] = v; }); if (Object.keys(d).length) obs.push({ d, y: logit(x.win) - logit(s0.win) }); });
    const ids = [...new Set([].concat(...obs.map(o => Object.keys(o.d))))], ix = Object.fromEntries(ids.map((id, i) => [id, i])), n = ids.length, lam = 2;
    const A = Array.from({ length: n }, () => new Float64Array(n)), bv = new Float64Array(n);
    obs.forEach(o => { const e = Object.entries(o.d); e.forEach(([a, va]) => { bv[ix[a]] += va * o.y; e.forEach(([c, vc]) => { A[ix[a]][ix[c]] += va * vc; }); }); });
    for (let i = 0; i < n; i++) A[i][i] += lam;
    for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [bv[i], bv[p]] = [bv[p], bv[i]];
      for (let r = 0; r < n; r++) { if (r === i) continue; const f = A[r][i] / A[i][i]; if (!f) continue; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; bv[r] -= f * bv[i]; } }
    _mv[map] = Object.fromEntries(ids.map((id, i) => [id, bv[i] / A[i][i]])); }
  return _mv;
}
function modelled(F, s, b, win, from) {
  const V = modelValues()[b.map] || {}, depth = +arg('depth', 5), beam = +arg('beam', 6), goal = logit(b.target) - logit(win);
  const pred = d => Object.entries(d).reduce((t, [id, c]) => t + c * (V[id] || 0), 0) - Object.entries(s).reduce((t, [id, c]) => t + c * (V[id] || 0), 0);
  let front = [{ d: s, why: [] }]; const seen = new Set([keyOf(s)]), out = [];
  for (let step = 0; step < depth; step++) { const next = [];
    for (const node of front) { const ms = moves(F, node.d).filter(m => !seen.has(keyOf(m.d))).sort((a, c) => Math.abs(pred(a.d) - goal) - Math.abs(pred(c.d) - goal)); let got = 0, tried = 0;
      for (const m of ms) { if (got >= 10 || tried >= 80) break; tried++; seen.add(keyOf(m.d)); const lg = legal(b.map, b.key, m.d, Object.assign({}, from, { [b.key]: m.d }), from, F.kind); if (lg.bad) continue; got++;
        next.push({ d: m.d, why: node.why.concat(m.why + (lg.slack.length ? ' (slack: ' + lg.slack.join(', ') + ')' : '')), p: pred(m.d) }); } }
    next.sort((a, c) => Math.abs(a.p - goal) - Math.abs(c.p - goal)); front = next.slice(0, beam); front.forEach(x => out.push({ d: x.d, why: x.why.join('; '), pre: true }));
    if (!front.length) break; }
  return out;
}
// 2026-12-23 (ROAD4160-D) --grow [--top 6]: the fight's deck, or it less one card (not a kept one), grown by copies of pool cards to every size
// S+1..20 (copy caps, K14's carried cap and the different-card range pruned here, the rest by legal()); per size the --top decks the map's card
// values (--model, else none: every size's first decks) put closest to the target
function grown(F, s, b, win, ok) {
  const S0 = size(s), out = [], seen = new Set(), dir = win > b.target ? 1 : -1, top = +arg('top', 6);
  const V = MODEL ? (modelValues()[b.map] || {}) : {}, pred = d => Object.entries(d).reduce((t, [id, c]) => t + c * (V[id] || 0), 0);
  const capOf = (id, have) => F.U && !F.U.has(id) && !F.L0.includes(id) ? Math.max(have, F.carriedMax) : F.cap(id);
  const bases = [s].concat(Object.keys(s).filter(x => !F.keep.has(x)).map(x => { const d = Object.assign({}, s); delete d[x]; return d; }));
  const bySize = {};
  for (const b0 of bases) { const rec = (i, d) => { const t = size(d); if (t > GROW_MAX || Object.keys(d).length > F.dMax) return;
      if (t > S0) { const k = keyOf(d); if (!seen.has(k)) { seen.add(k); (bySize[t] = bySize[t] || []).push(d); } }
      if (i >= F.pool.length) return; const id = F.pool[i], have = d[id] || 0, room = capOf(id, have) - have;
      for (let k = 0; k <= room && t + k <= GROW_MAX; k++) { const dd = Object.assign({}, d); if (have + k) dd[id] = have + k; rec(i + 1, dd); } };
    rec(0, Object.assign({}, b0)); }
  const tell = d => { const parts = []; new Set(Object.keys(d).concat(Object.keys(s))).forEach(id => { const v = (d[id] || 0) - (s[id] || 0); if (v) parts.push(`${id} ${v > 0 ? '+' : ''}${v}`); }); return `grow ${S0} -> ${size(d)}: ${parts.join(', ')}`; };
  Object.keys(bySize).forEach(t => { let got = 0; for (const d of bySize[t].sort((a, c) => dir * (pred(a) - pred(c)))) { if (got >= top) break; const lg = ok(d); if (lg.bad) continue; got++; out.push({ d, why: tell(d), lg }); } });
  return out;
}
// --hp: a too-easy fight whose hqHp cuts its bramble's Health gets that Health back (the hqHp that plays its own Health, as skirmish_pass --hpup)
const HP = argv.includes('--hp'), NEED = arg('need', null); // --need <card id>: only trial decks that hold that card (ROAD4160-D: Trickster Fox's Scurry debut)
const ownHq = (G, n, mapId) => { const bare = Object.assign({}, n); delete bare.hqHp; delete bare.shieldOverride; G.NODE_MAP_HINT.set(bare, mapId); return Math.round(G.skirmishCastle(bare).hp / G.BRAMBLE_SCALE); };
function cmdGen() {
  // 2026-12-24 (package MAPRM2-ROAD): --maps lo-hi (default 41-49); Maps 21-40 trials play the Map reference (cmdRun)
  const [mLo, mHi] = arg('maps', '41-49').split('-').map(Number);
  const r = rules(), G = r.G, base = {}; readRows(arg('base').split(',')).forEach(x => { if (x.curve && Math.max(x.mapNo, x.unlock || 0) >= mLo && Math.max(x.mapNo, x.unlock || 0) <= mHi) base[fk(x.map, x.key)] = x; });
  const picks = arg('picks') ? JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('picks')), 'utf8')) : {}, margin = +arg('margin', 2);
  const only = (arg('fights', '') || '').split(',').filter(Boolean), vars = [], tally = [];
  for (const [k, b] of Object.entries(base)) {
    const p = picks[k], win = p ? p.a : b.win;
    if (only.length ? !only.includes(b.code) : (win >= b.lo + margin && win <= b.hi - margin && !(p && p.forceOff))) continue;
    const { m, n } = nodeOf(G, b.map, b.key), F = r.fightOf(m, n), from = mapDecks(G, b.map, picks), s = from[b.key];
    const easy = win > b.target, sh = p && p.shieldOverride !== undefined ? p.shieldOverride : undefined, hq = p && p.hqHp !== undefined ? p.hqHp : undefined;
    const common = { map: b.map, key: b.key, code: b.code, target: b.target, lo: b.lo, hi: b.hi, start: win };
    vars.push(Object.assign({ id: b.code + '~0', why: 'start', deck: s, shieldOverride: sh, hqHp: hq }, common));
    let i = 0, ok = 0; const seen = new Set([keyOf(s)]), why = {};
    const shown = []; // 2026-12-23 (ROAD4160-D): the legal grown decks in order, for the Shield / Health trials on top of the first few
    for (const mv of (GROW ? grown(F, s, b, win, d => NEED && !d[NEED] ? { bad: 'no ' + NEED } : legal(b.map, b.key, d, Object.assign({}, from, { [b.key]: d }), from, F.kind)) : MODEL ? modelled(F, s, b, win, from) : !COMPOSE ? moves(F, s) : FULL.includes(b.code) ? moves(F, s).concat(composed(k, s, b, win)) : composed(k, s, b, win))) { const kk = keyOf(mv.d); if (seen.has(kk) || (NEED && !mv.d[NEED])) continue; seen.add(kk);
      const lg = mv.lg || (mv.pre ? { bad: null, slack: [] } : legal(b.map, b.key, mv.d, Object.assign({}, from, { [b.key]: mv.d }), from, F.kind)), bad = lg.bad; if (bad) { const w = bad.replace(/[0-9]+/g, '#').slice(0, 50); why[w] = (why[w] || 0) + 1; continue; }
      ok++; const why1 = mv.why + (lg.slack.length ? ' (slack: ' + lg.slack.join(', ') + ')' : ''); shown.push({ d: mv.d, why: why1 }); vars.push(Object.assign({ id: b.code + '~' + TAG + (++i), why: why1, deck: mv.d, shieldOverride: sh, hqHp: hq }, common)); }
    // --hp: Health back on the deck and on the first 3 grown decks (by size, largest first)
    const own = ownHq(G, n, b.map), cut = easy && HP && Number(n.hqHp) > 0 && Number(n.hqHp) < own;
    if (cut) [{ d: s, why: 'start' }].concat(shown.slice().sort((a, c) => size(c.d) - size(a.d)).slice(0, 3)).forEach(x => vars.push(Object.assign({ id: b.code + '~' + TAG + (++i), why: (x.why === 'start' ? '' : x.why + '; ') + `Health back: hqHp ${n.hqHp} -> ${own}`, deck: x.d, shieldOverride: sh, hqHp: own }, common)));
    // Shield (the item's lever): a too-easy fight's Shield up to 1.5x / 2x its rule, or back to the rule from under it (2026-12-23 review: no Health
    // clear trial, since skirmish_pass apply reads hqHp null as "leave Health alone", the way curve writes it)
    if (argv.includes('--shield') && easy) { const nn = trialNode(n, { deck: s, shieldOverride: sh, hqHp: hq }); G.NODE_MAP_HINT.set(nn, b.map); const rule = G.ruleShieldOf(nn), now = nn.shieldOverride != null ? Number(nn.shieldOverride) : rule;
      // 2026-12-23 (ROAD4160-D): with --grow, also on the best grown deck of each of the two largest sizes (and with --hp, at the bramble's own Health)
      const big = GROW ? [...new Set(shown.map(x => size(x.d)))].sort((a, c) => c - a).slice(0, 2).map(t => shown.find(x => size(x.d) === t)) : [];
      [{ d: s, why: '' }].concat(big).forEach(x => [rule, Math.round(rule * 1.5), rule * 2].filter(v => v > now).forEach(v => vars.push(Object.assign({ id: b.code + '~' + TAG + (++i), why: (x.why ? x.why + '; ' : '') + `Shield ${now} -> ${v} (rule ${rule})` + (cut ? `; Health back: hqHp ${n.hqHp} -> ${own}` : ''), deck: x.d, shieldOverride: v, hqHp: cut ? own : hq }, common))));
    }
    tally.push(`${b.code.padEnd(7)} ${easy ? 'easy' : 'hard'} win ${win} t ${b.target}: ${ok} legal moves${Object.keys(why).length ? ' (out: ' + Object.entries(why).sort((a, c) => c[1] - a[1]).slice(0, 3).map(([w, c]) => c + ' ' + w).join('; ') + ')' : ''}`);
  }
  fs.writeFileSync(path.resolve(ROOT, arg('out')), JSON.stringify({ about: 'ROAD4160-C trials (tools/road4160c/trials.js gen)', variants: vars }) + '\n');
  tally.forEach(t => console.log(t)); console.log(vars.length, 'variants ->', arg('out'));
}

// ---------------------------------------------------------------- run (gauntlet.yml)
function cmdRun() {
  const V = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')), only = (arg('only', '') || '').split(',').filter(Boolean);
  const games = +arg('games', 400), seed = Number(arg('seed', 7300)) || 7300, shard = +arg('shard', 0), of = +arg('of', 1), workers = +arg('workers', 1), out = path.resolve(arg('out', 'part.jsonl'));
  if (workers > 1) { const kids = []; for (let w = 0; w < workers; w++) { const o = out + '.w' + w; kids.push({ o, p: cp.spawn(process.execPath, [__filename, 'run', '--variants', arg('variants'), '--games', String(games), '--seed', String(seed), '--shard', String(shard * workers + w), '--of', String(of * workers), '--workers', '1', '--out', o].concat(only.length ? ['--only', only.join(',')] : []), { stdio: 'inherit' }) }); }
    let left = kids.length; kids.forEach(k => k.p.on('exit', () => { if (--left) return; kids.forEach(x => { if (fs.existsSync(x.o)) { fs.appendFileSync(out, fs.readFileSync(x.o)); fs.unlinkSync(x.o); } }); })); return; }
  // longest first is unknown; interleave by fight so each shard gets a spread
  const list = V.variants.filter(v => !only.length || only.includes(v.id)), mine = list.filter((v, i) => i % of === shard);
  fs.appendFileSync(out, ''); if (!mine.length) return;
  const G = lib().G, SR = require('../ref4160/series_ref.js');
  for (const v of mine) { const t = Date.now(), { m, n } = nodeOf(G, v.map, v.key); if (!n) { console.log('no fight', v.id); continue; }
    const nn = trialNode(n, v); G.NODE_MAP_HINT.set(nn, m.id);
    // 2026-12-24 (MAPRM2-ROAD): a fight outside a road series (Maps 0-40) plays the Map reference as skirmish_pass measure does
    // (G.simulateReferenceFight, same seeds); the series fights keep SR.measureFight
    const S = G.roadCurveSeries && G.roadCurveSeries(G.referenceDeckFor(m.id, nn).mapNo);
    const r = S && S.ref ? SR.measureFight(G, { map: m.id }, nn, games, seed, SET) : (q => ({ win: Math.round(q.wins / games * 1000) / 10, loss: Math.round(q.losses / games * 1000) / 10,
      rounds: q.avgRounds == null ? null : Math.round(q.avgRounds * 10) / 10, hp: q.hp, shield: q.shield, overridden: q.overridden, series: null }))(G.simulateReferenceFight(m.id, nn, games, { seed0: seed, deck: null, refSet: null }));
    fs.appendFileSync(out, JSON.stringify({ leaders: v.leaders, id: v.id, map: v.map, key: v.key, code: v.code, why: v.why, target: v.target, lo: v.lo, hi: v.hi, start: v.start, games, seed, win: r.win, loss: r.loss, rounds: r.rounds, hp: r.hp, shield: r.shield, overridden: r.overridden, series: r.series, deck: v.deck, shieldOverride: v.shieldOverride, hqHp: v.hqHp, ms: Date.now() - t }) + '\n');
    console.log(v.id, r.win, Date.now() - t + 'ms'); }
}

// ---------------------------------------------------------------- sum
function cmdSum(files) {
  const by = {}; readRows(files).forEach(r => (by[r.code] = by[r.code] || []).push(r));
  Object.keys(by).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).forEach(c => { const rs = by[c], s = rs.find(r => /~0$/.test(r.id)), t = rs[0].target;
    const best = rs.filter(r => !/~0$/.test(r.id)).sort((a, b) => Math.abs(a.win - t) - Math.abs(b.win - t)).slice(0, 3);
    console.log(`${c.padEnd(7)} t ${t} start ${s ? s.win : '?'} (${rs.length} rows) | ` + best.map(r => `${r.win} ${r.why}`).join(' | ')); });
}

// ---------------------------------------------------------------- pick
const FORCE = (arg('force', '') || '').split(',').filter(Boolean);
function cmdPick() {
  const r = rules(), G = r.G, base = {}; readRows(arg('base').split(',')).forEach(x => { base[fk(x.map, x.key)] = x; });
  const prev = arg('picks') ? JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('picks')), 'utf8')) : {}, out = JSON.parse(JSON.stringify(prev));
  const rows = readRows(arg('rows').split(',')).filter(x => x.games >= 400), by = {}; rows.forEach(x => (by[fk(x.map, x.key)] = by[fk(x.map, x.key)] || []).push(x));
  const cand = Object.entries(by).map(([k, rs]) => { const b = base[k], t = b.target, now = prev[k] ? prev[k].a : b.win;
    // a move that needs the map's slack (one fight over the reuse line) counts 2 points further, so a move inside the line wins a near tie;
    // --force code,..: a fight whose deck holds a card off its pool takes its best deck move even if it closes nothing (a rule fix)
    const cost = x => Math.abs(x.win - t) + (/\(slack: /.test(x.why) ? 2 : 0), forced = FORCE.includes(b.code) && !prev[k];
    const list = rs.filter(x => !/~0$/.test(x.id) && (forced ? keyOf(x.deck) !== keyOf((rs.find(y => /~0$/.test(y.id)) || x).deck) : Math.abs(x.win - t) <= Math.abs(now - t) - 2)).sort((a, c) => cost(a) - cost(c) || size(a.deck) - size(c.deck));
    const st = rs.find(x => /~0$/.test(x.id)); return { k, b, t, now, list, start: st ? st.win : null }; }).filter(c => c.list.length)
    .sort((a, c) => (Math.abs(c.now - c.t) - Math.abs(c.list[0].win - c.t)) - (Math.abs(a.now - a.t) - Math.abs(a.list[0].win - a.t)));
  const orig = {}; // the map's decks before the package (the checkout)
  for (const c of cand) { const mapId = c.b.map; if (!orig[mapId]) orig[mapId] = mapDecks(G, mapId, {});
    let took = null; for (const x of c.list) { const trial = Object.assign({}, out, { [c.k]: Object.assign({}, out[c.k] || {}, { deck: x.deck }) }), decks = mapDecks(G, mapId, trial)
      const lg = legalSet(mapId, decks, orig[mapId]); if (lg.bad) continue; took = Object.assign({}, x, { slack: lg.slack }); break; }
    if (!took) { console.log(`${c.b.code.padEnd(7)} no pick keeps the map's rules (${c.list.length} candidates)`); continue; }
    out[c.k] = { code: c.b.code, map: c.b.map, key: c.b.key, deck: took.deck, shieldOverride: took.shieldOverride, hqHp: took.hqHp, why: ((prev[c.k] || {}).why ? prev[c.k].why + '; ' : '') + took.why, a0: (prev[c.k] || {}).a0 != null ? prev[c.k].a0 : c.b.win, a: took.win, target: c.t, lo: c.b.lo, hi: c.b.hi, deck0: (prev[c.k] || {}).deck0 || c.b.deck, start: c.start, id: took.id };
    console.log(`${c.b.code.padEnd(7)} t ${c.t} A ${c.now} -> ${took.win}  ${took.why}${took.slack.length ? '  [map slack: ' + took.slack.join(', ') + ']' : ''}`); }
  fs.writeFileSync(path.resolve(ROOT, arg('out')), JSON.stringify(out, null, 1) + '\n'); console.log(Object.keys(out).length, 'picks ->', arg('out'));
}
// every fight of the map against the map's decks before the package: no new break (a card one fight over the reuse line with --slack, reported),
// the spread and share and repeats held
function legalSet(mapId, decks, orig) {
  const r = rules(), m = r.G.CONQUEST_MAPS.find(x => x.id === mapId), slack = new Set();
  for (const n of r.L.fightsOf(m)) { const was = new Set(r.S.breaks(mapId, n.key, orig[n.key], orig));
    for (const b of r.S.breaks(mapId, n.key, decks[n.key], decks).filter(x => !was.has(x) && !grownOk(x))) { const id = overLine(b); if (!id) return { bad: n.key + ': ' + b }; slack.add(id); }
    if (keyOf(decks[n.key]) !== keyOf(orig[n.key])) { const hd = r.hard(mapId, n.key, decks[n.key])[0]; if (hd) return { bad: n.key + ': ' + hd }; if ((n.kind || 'skirmish') === 'skirmish' && r.share(decks[n.key]) < 0.25 && r.share(decks[n.key]) < r.share(orig[n.key]) - 1e-9) return { bad: n.key + ': Rare share' }; if (r.repeats(decks[n.key]) > r.repeats(orig[n.key])) return { bad: n.key + ': repeated animal' }; } }
  if (!r.spreadOk(mapId, orig, decks)) return { bad: 'SKSPREAD2' };
  return { bad: null, slack: [...slack] };
}

// ---------------------------------------------------------------- final: the picks as one trial each (the B reading: run on --seed 9100)
function cmdFinal() {
  const picks = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('picks')), 'utf8'));
  const vars = Object.values(picks).map(p => ({ id: p.code + '~B', map: p.map, key: p.key, code: p.code, why: p.why, target: p.target, lo: p.lo, hi: p.hi, start: p.a0, deck: p.deck, shieldOverride: p.shieldOverride, hqHp: p.hqHp }));
  fs.writeFileSync(path.resolve(ROOT, arg('out')), JSON.stringify({ about: 'ROAD4160-C final picks (tools/road4160c/trials.js final)', variants: vars }) + '\n'); console.log(vars.length, 'variants ->', arg('out'));
}
const tidy = w => { const sl = new Set(); return w.replace(/ \(slack: ([^)]*)\)/g, (m, ids) => { ids.split(', ').forEach(x => sl.add(x)); return ''; }) + (sl.size ? ' (one fight over the reuse line: ' + [...sl].join(', ') + ')' : ''); };
// ---------------------------------------------------------------- fixes (accept on B)
function cmdFixes() {
  const picks = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('picks')), 'utf8')), B = {}, B0 = {}, A = {};
  readRows(arg('b').split(',')).forEach(x => { B[fk(x.map, x.key)] = x; }); readRows(arg('base-b').split(',')).forEach(x => { B0[fk(x.map, x.key)] = x; });
  if (arg('a')) readRows(arg('a').split(',')).forEach(x => { A[fk(x.map, x.key)] = x; });
  const tag = arg('tag', 'ROAD4160-C'), rows = [], date = arg('date', '2026-12-23'); // 2026-12-24 (MAPRM2-ROAD): --date, --what (the round's words in the note)
  for (const [k, p] of Object.entries(picks)) { const b = B[k], b0 = B0[k]; if (!b || !b0) { console.log(p.code, 'no B row'); continue; }
    const g0 = Math.abs(b0.win - p.target), g1 = Math.abs(b.win - p.target), forced = FORCE.includes(p.code), keep = g1 <= g0 - 2 || forced; // --force: a rule fix stays
    console.log(`${p.code.padEnd(7)} t ${p.target} A ${p.a0} -> ${p.a} | B ${b0.win} -> ${b.win} ${keep ? (forced && g1 > g0 - 2 ? 'KEEP (rule fix)' : 'KEEP') : 'drop'}  ${tidy(p.why)}`);
    if (!keep) continue;
    const row = { map: p.map, key: p.key, code: p.code, note: `${date} (${tag}, ${arg('what', 'Maps 41-49 ' + arg('round', 'round 3') + ' on the series line')}${forced ? '; ' + arg('forced-why', 'the card off its pool out') : ''}): ${tidy(p.why)}; 400 games, A 7300 ${p.a0} -> ${p.a}, B 9100 ${b0.win} -> ${b.win} (target ${p.target})` }; // 2026-12-23 (ROAD4160-D): --round / --forced-why name the round and a forced pick's reason
    if (keyOf(p.deck) !== keyOf(p.deck0)) row.deck = p.deck;
    if (p.shieldOverride !== undefined) row.shieldOverride = p.shieldOverride; if (p.hqHp != null) row.hqHp = p.hqHp;
    rows.push(row); }
  fs.writeFileSync(path.resolve(ROOT, arg('out')), rows.map(x => JSON.stringify(x)).join('\n') + (rows.length ? '\n' : '')); console.log(rows.length, 'fixes ->', arg('out'));
}

if (require.main === module) {
  const c = argv[0];
  if (c === 'gen') cmdGen(); else if (c === 'run') cmdRun(); else if (c === 'sum') cmdSum(argv.slice(1).filter(x => !x.startsWith('--'))); else if (c === 'pick') cmdPick(); else if (c === 'fixes') cmdFixes(); else if (c === 'final') cmdFinal();
  else { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 20).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }
}
module.exports = { trialNode, legal, legalSet, moves, rules, mapDecks }; // + the last three: 2026-12-25 (BALROAD17, tools/balroad17/tune.js)
