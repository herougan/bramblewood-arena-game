'use strict';
// SPEED1 (2026-10-31): the `measure` step. Wraps tools/skill_canon_2026_10_31.js (the measure) with the plan of tools/skill2_measure_2026_10_31.js.
//   run.sh measure [--skills a,b=3,armor=4] [--map N] [--bramble H] [--carriers a,b,c] [--only plan,keys] [--minutes M] [--fights 200,400,700,1000] [--report] [--force]
// --skills: `id` = every plan item of that skill; `id=N` = that item, and when no in-play card carries it, an ad hoc item (Armor 4, 5).
// --map N: the skills on map N's own context (its pool, fields and level; tools/bench), stored apart from the global ones.
// Early stopping (new): each item is played in stages of fights (200, 400, 700, 1000); after each the 95% interval of its worth is read and the
// item stops when it is as narrow as `high` confidence in the price tool (config.json measure). The bench cache keeps every fight played, so a
// later stage plays only the fights it adds, and an item whose result is on file for the same game (fingerprint) is not played again.
// Results: docs/balance/pipeline/measures.json, key "<global|mapN>|<plan key>", the same fields as docs/balance/skill2-measures-2026-10-31.json.
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const P = require('./lib.js');
const STORE = path.join(P.OUTDIR, 'measures.json');

function itemsFor(plan, args) {
  const out = [], seen = new Set(), add = it => { if (!seen.has(it.key)) { seen.add(it.key); out.push(it); } };
  // 2026-11-03 (package BAL14): --only-file F, a JSON list played in its own order: a plan key (string; keys hold commas, so --only cannot
  // name trigger items) or a whole ad hoc item {key, id, class, test, ...} (a skill on no card, a trigger action such as grantShield)
  if (args['only-file']) {
    const byKey = {}; plan.forEach(it => { byKey[it.key] = it; });
    JSON.parse(fs.readFileSync(String(args['only-file']), 'utf8')).forEach(x => {
      if (typeof x === 'string') { if (!byKey[x]) throw new Error(`measure: '${x}' is not a plan key`); add(byKey[x]); }
      else add(Object.assign({ kind: 'measure', class: 'keyword', nCards: 0, cards: [], adhoc: true }, x)); });
    return out;
  }
  if (args.skills) {
    String(args.skills).split(',').map(s => s.trim()).filter(Boolean).forEach(tok => {
      const [id, n] = tok.split('='), hit = plan.filter(it => it.kind !== 'skip' && (n == null ? it.id === id : (it.key === tok || (it.id === id && String(it.n) === n && !it.pair))));
      if (hit.length) hit.forEach(add);
      else if (n != null) { const v = isNaN(+n) ? n : +n; add({ key: tok, id, class: 'keyword', kind: 'measure', n: v, nCards: 0, cards: [], test: { [id]: v }, adhoc: true }); }
      else throw new Error(`measure: skill '${tok}' is not on an in-play card (give id=N to measure it anyway)`);
    });
  } else {
    const only = args.only ? String(args.only).split(',') : null;
    plan.filter(it => (it.kind === 'measure' || (args.report && it.kind === 'report')) && (!only || only.includes(it.key))).forEach(add);
  }
  return out;
}
// the carriers' mean (attackWeight x Attack + Health): the stat terms a half-miss multiplier acts on (price.js reads it)
function statBaseOf(res) { const cards = P.readJson(path.join(P.ROOT, 'canonical', 'cards.json')), by = {}; cards.forEach(c => { by[c.id] = c; });
  const v = (res.carriers || []).map(id => by[id]).filter(Boolean).map(c => (res.attackWeight || 3) * (c.attack || 0) + (c.health || 0)); return v.length ? P.r2(v.reduce((a, b) => a + b, 0) / v.length) : null; }
const seOf = w => (w.hi - w.lo) / 3.92;
function converged(w, cfg) { return seOf(w) <= Math.max(cfg.seLow, cfg.seRel * Math.abs(w.m)); }

async function step(args, S) {
  const SM = require('../skill2_measure_2026_10_31.js'), C = require('../skill_canon_2026_10_31.js'), L = require('../bench/lib.js');
  const cfg = P.CONFIG.measure, stages = args.fights ? String(args.fights).split(',').map(Number) : cfg.stages, maxF = stages[stages.length - 1];
  // 2026-11-02 (package BAL12, owner BAL11-2 a): the brambles' Health of the measure (config.json measure.bramble, the road's 15; --bramble H);
  // a stored result counts as done only at the same Health, and the SKILL2 measures (30) are not reused at another
  const bramble = args.bramble != null ? +args.bramble : (cfg.bramble || 30);
  // 2026-11-21 (BSWEEP): --ctx-tag T stores results under '<ctx>@T|<key>' (e.g. another bramble Health) so they never replace the priced ones
  const ctx = (args.map != null ? 'map' + args.map : 'global') + (args['ctx-tag'] ? '@' + args['ctx-tag'] : ''), cacheDir = args['cache-dir'] || path.join(P.ROOT, 'tests', 'out', 'skill2-cache');
  const fp = L.fingerprint(), plan = SM.buildPlan(), items = itemsFor(plan, args), store = P.readJson(STORE, { _about: 'SPEED1 pipeline measures (tools/pipeline/measure.js): key "<ctx>|<plan key>"', results: {} });
  const skill2 = ctx === 'global' ? P.readJson(SM.OUT, { results: {} }).results : {};
  S.inputs = { context: ctx, bramble, fingerprint: fp, stages, cacheDir: path.relative(P.ROOT, cacheDir), maxFights: maxF, items: items.map(i => i.key) };
  const t0 = Date.now(), budgetMin = args.minutes != null ? +args.minutes : Infinity;
  let reused = 0, measured = 0, early = 0, saved = 0, left = 0;
  for (const it of items) {
    const key = ctx + '|' + it.key, have = store.results[key], s2 = skill2[it.key];
    const ok = r => r && r.fingerprint === fp && (r.bramble || 30) === bramble && !args.force && (r.converged || r.fights >= maxF);
    if (ok(have)) { reused++; S.cached.hits++; continue; }
    if (s2 && bramble === 30 && s2.fingerprint === fp && !args.force && s2.fights >= stages[1]) { reused++; S.cached.hits++; S.notes.push(it.key + ': reused the SKILL2 measure (same game)'); continue; }
    if ((Date.now() - t0) / 60000 > budgetMin) { left++; continue; }
    const s0 = Date.now(), trail = []; let res = null, conv = false, empty = false;
    for (const M of stages) {
      res = await C.run(Object.assign(L.defaults(), { cmd: 'measure', test: it.test, games: M, cacheDir, workers: 2, quiet: true, bramble, map: args.map != null ? String(args.map) : null, carriers: args.carriers ? String(args.carriers).split(',') : undefined },
        args.copies != null ? { k: +args.copies } /* 2026-11-21 (COPIES): the slot's copies (bench default 6); pair with --ctx-tag */ : {},
        args.level != null ? { level: +args.level } /* 2026-11-22 (LEVEL): the level both decks play at (global default 1); pair with --ctx-tag */ : {},
        args.ai != null ? { ai: +args.ai } /* 2026-11-22 (AI): the CPU level both seats play (default 1, smart); pair with --ctx-tag */ : {},
        args['ai-mine'] != null ? { aiMine: L.aiMineOf(args['ai-mine']) } /* 2026-11-22 (PILOT): the measured deck's seat alone at this CPU level (the opponents stay smart); LOOKAHEAD1: or 'look' (the look-ahead pilot); pair with --ctx-tag */ : {},
        args.seed != null ? { seed: String(args.seed) } /* 2026-11-22 (SEED): a fresh, independent set of fights (bench default tools1); pair with --ctx-tag */ : {},
        args['pool-file'] ? { pool: JSON.parse(require('fs').readFileSync(String(args['pool-file']), 'utf8')) } /* 2026-11-22 (POOL): the cards both decks' rests and the opponents are drawn from; pair with --ctx-tag */ : {}));
      const w = res.test.worthRuler; if (w.m == null) { empty = true; break; } trail.push({ fights: M, m: w.m, lo: w.lo, hi: w.hi }); conv = converged(w, cfg);
      if (conv) break;
    }
    if (empty) { S.flagged.push({ id: it.key, why: `no reading in context ${ctx} (no vanilla carriers in its pool?): pass --carriers a,b,c` }); continue; }
    const used = trail[trail.length - 1].fights; if (conv && used < maxF) { early++; saved += maxF - used; }
    const prev = have ? have.test.worthRuler : null, t = res.test;
    store.results[key] = { key: it.key, ctx, bramble, id: it.id, class: it.class, kind: it.kind, n: it.n, nCards: it.nCards, cards: it.cards, fights: used, converged: conv, stages: trail, fingerprint: res.fingerprint,
      canonRate: res.canonRate, statRate: res.statRate, kappa: res.kappa, placebo: res.placebo || null, test: res.test, statBase: statBaseOf(res), measuredAt: new Date().toISOString(), seconds: Math.round((Date.now() - s0) / 1000) };
    P.writeJson(STORE, store); measured++; S.cached.played++;
    S.changed.push({ id: it.key, field: 'worth', old: prev ? `${prev.m}` : '-', new: `${t.worthRuler.m} [${t.worthRuler.lo}, ${t.worthRuler.hi}] at ${used} fights, price on carriers ${t.price}` });
    if (!conv) S.flagged.push({ id: it.key, why: `interval still wide at ${used} fights (se ${P.r2(seOf(t.worthRuler))}); measure again with --fights ${used},${used * 2}` });
    else if (Math.abs(t.net) >= 1 && t.verdict !== 'within its interval') S.flagged.push({ id: it.key, why: `${t.verdict}: worth ${t.worthRuler.m} against ${t.price} on the carriers` });
  }
  S.files.push(path.relative(P.ROOT, STORE));
  S.counts = { items: items.length, measured, reused, 'stopped early': early, 'fights saved': saved, 'left (--minutes)': left };
  if (left) S.status = 'partial', S.notes.push(`${left} item(s) left: run the same command again`);
}
module.exports = { step, STORE, itemsFor, converged };
