#!/usr/bin/env node
// 2026-12-03 (package ROAD51; coordinator 12-03: "targeted rounds on just those maps and fights, at 100 games a try ... Change Enemy level and
// Shield first, then card swaps within the fight's theme and map list. Keep the deck rules (the skir1 checker) and BOSSLVL1"): re-picks named
// road fights toward their road-curve target (the band each row of the --from measure carries, skirmish_pass bandOf).
//   1. (removed 2026-12-04, ROAD53: no per-fight Enemy level on the road, owner BAL2-1; tools/road50/no_levels.js guards the output)
//   2. Shield (shieldOverride): an easy fight up to 2x the rule (owner BF3 16:22, "none over ~2x the rule"; --shieldmax=K: K x the rule), a hard one down to 0.
//   3. The deck: moves of 1, 2 or all copies of a card to another card of the fight's own pool (its map list + SPECIAL, its reward and kept cards:
//      tools/skir1/lib_fight_2026_11_11.js), the size, the copy caps and the different-card range kept; kept cards (first-clear cards, leaders in
//      the deck, the showcase) stay at 1 copy at least; a move may add no deck-rule break the deck does not already have (skir1's fight rules on
//      every map, and on Maps 0-20 also its map rules: tools/road50/skir1_rules.js). Each step screens up to --screen moves (two thirds the top of
//      the stat score's order in the wanted direction, a third spread over the rest) at --sgames games, the best --confirm (3) at the full games; a step
//      must close the gap by 2+ points. Theme: a card new to the deck shares a species, an animal group or a habitat type (Forest, Coastal, ...)
//      with a card of the deck or a leader (the fight's own animals and place).
// Trials play --games games on --seed (seed + 37g; not the measure seeds). The leader, showcase, size and theme stay (a new card comes from the map's
// list only). Output: docs/balance/<fixes>.jsonl for `node tools/skirmish_pass.js apply --fixes=<fixes>`.
//   4. (2026-12-04, ROAD53) --size: a too-easy deck under 20 cards may also grow by 1-2 copies of a deck or themed pool card (owner ROADFIX8-1 a:
//      small decks grow toward 20 from their map list); tests/skir1 lists the grown fights (ROADFIX8_GROW).
//   node tools/road51/repick.js --from=<tag>[,<tag>] --codes=12-4,11-7 [--games=100] [--seed=6100] [--fixes=road51-r1-fixes] [--screen=24] [--sgames=40]
//        [--steps=4] [--confirm=3] [--tag='2026-12-04 (ROAD52)']   (--tag, 2026-12-04 ROAD52: the date and package the note starts with)
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const L = require('../skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D;
const SK1 = require('../road50/skir1_rules.js');
const NL = require('../road50/no_levels.js'); // 2026-12-04 (ROAD53): the no-Enemy-level guard
const argv = process.argv.slice(2), opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SHX = +opt('shieldmax', 2); // 2026-12-04 (ROAD53): an easy fight's Shield goes up to the rule x this (ROAD53: 1, BAL19-1's "never above the rule")
const SIZE = argv.includes('--size'); // 2026-12-04 (ROAD53): deck size as a lever (ROADFIX8-1 a)
const GAMES = +opt('games', 100), SEED = +opt('seed', 6100), SCREEN = +opt('screen', 24), SG = +opt('sgames', 40), STEPS = +opt('steps', 4), CONFIRM = +opt('confirm', 3);
const FIX = path.join(ROOT, 'docs', 'balance', opt('fixes', 'road51-r1-fixes') + '.jsonl');
const rows = {}; opt('from', '').split(',').filter(Boolean).forEach(t=> fs.readFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${t}.jsonl`), 'utf8').split('\n').filter(Boolean).forEach(l=>{ const r = JSON.parse(l); rows[r.code] = r; }));
const CODES = opt('codes', '').split(',').filter(Boolean);
const done = new Set(); try{ fs.readFileSync(FIX, 'utf8').split('\n').filter(Boolean).forEach(l=> done.add(JSON.parse(l).code)); }catch(e){}
// the fights, coded as skirmish_pass codes them
const all = {};
for(const m of G.CONQUEST_MAPS){ if(m.reserved || m.tower) continue; const no = G.mapNumberOf(m.id); if(no == null) continue; const sibs = G.CONQUEST_MAPS.filter(x=> x.sub && x.parent === m.parent && !x.endless);
  m.nodes.forEach((n, i)=>{ if(!n.deck || !Object.keys(n.deck).length) return; const code = n.code || (m.sub ? `${no}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${i+1}` : `${no}-${i+1}`); all[code] = {m, n, code, no}; }); }
const size = d=> Object.values(d).reduce((t, k)=> t + k, 0);
const score = id=> G.skirmishCardScore(D[id] || {});
const UT = {}; JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'unit-themes.json'), 'utf8')).units.forEach(u=>{ UT[u.id] = u; });
const GENERIC = new Set(['Leader', 'Structure', 'Beast', 'Mammal']);
const kin = id=> new Set([].concat((D[id] || {}).species || [], ((D[id] || {}).archetypes || []).filter(a=> !GENERIC.has(a)), (UT[id] || {}).animalGroup || [], (D[id] || {}).animal || []));
const themeOk = (y, d, leaders)=>{ if(d[y]) return true; const ky = kin(y); return Object.keys(d).concat(leaders).some(x=> [...kin(x)].some(t=> ky.has(t))); };
const sumOv = v=> Array.isArray(v) ? null : v == null || v === '' ? null : +v;
function measure(f, node, games){ G.NODE_MAP_HINT.set(node, f.m.id); const r = G.simulateReferenceFight(f.m.id, node, games, {seed0: SEED});
  return {win: Math.round(r.wins / games * 1000) / 10, hpLost: Math.round(r.hpLost * 1000) / 10, shield: r.shield}; }

for(const code of CODES){
  if(done.has(code)) continue; const f = all[code], row = rows[code]; if(!f){ console.log(code, 'no such fight'); continue; } if(!row){ console.log(code, 'not in --from'); continue; }
  const t0 = Date.now(), want = row.target, lo = row.lo, hi = row.hi, AIM = Math.min(4, (hi - lo) / 2 - 1), trail = [];
  const off = w=> Math.abs(w - want), good = w=> off(w) <= AIM && w >= lo && w <= hi;
  const P = (r, easy)=> off(r.win) + 10 * (easy ? 1 - r.hpLost / 100 : r.hpLost / 100); // a saturated fight still has a way (skirmish_pass curveTune's P)
  const T = (nn, what, games)=>{ const r = measure(f, nn, games || GAMES); trail.push({what, win: r.win, games: games || GAMES}); return r; };
  let node = Object.assign({}, f.n), cur = T(node, 'start'); const easy0 = cur.win > want;
  let enemyLevel, shield, deckMoves = [];
  // 1. Enemy level: removed 2026-12-04 (ROAD53; owner BAL2-1 "use our agreed philosophy and schedule, not my balancing"): the fight plays at its
  // schedule level; ROAD51 / ROAD52's level search wrote per-fight levels the owner's rule does not allow
  // 2. Shield
  if(!good(cur.win) && f.m.id !== 'mpd' && !Array.isArray(f.n.shieldOverride)){
    const c = Object.assign({}, node); delete c.shieldOverride; G.NODE_MAP_HINT.set(c, f.m.id);
    const rule = G.ruleShieldOf(c), base = sumOv(node.shieldOverride) != null ? sumOv(node.shieldOverride) : rule, easy = cur.win > want;
    if(easy ? base < SHX * rule : base > 0){ let a = easy ? base + 1 : 0, b = easy ? Math.max(base, Math.round(SHX * rule)) : base - 1, best = null;
      for(let it = 0; it < 6 && a <= b; it++){ const sv = Math.floor((a + b) / 2), nn = Object.assign({}, node, {shieldOverride: sv}), r = T(nn, {shield: sv});
        if(!best || off(r.win) < off(best.r.win)) best = {sv, r, nn}; if(r.win > want) a = sv + 1; else b = sv - 1; }
      if(best && off(best.r.win) < off(cur.win) - 2){ node = best.nn; cur = best.r; shield = best.sv; } }
  }
  // 3. The deck
  const F = L.fight(f.m, f.n), inSk1 = f.no <= 20; // F: the fight as it stands (pool, caps, kept cards, size)
  // 2026-12-04 (ROAD53): a size move (--size) is judged on every rule but the size itself (ROADFIX8-1 a)
  const sizeMsg = p=> /^\d+ cards, not \d+$/.test(p), grown = (trial, curD)=> size(trial) !== size(curD);
  // 2026-12-04 (ROAD53): SKLEAD1 (owner 12-01 22:43): a move never leaves a skirmish's leader in its own deck at 1-2 copies (tests/lead)
  const leadHeld = d=> (f.n.kind || 'skirmish') === 'skirmish' && Array.isArray(f.n.leaders) && f.n.leaders.some(id=> d[id] > 0 && d[id] < 3);
  // 2026-12-04 (ROAD54): a card the move adds copies of keeps the road's rarity cap for the fight's kind, its leader too (the fight library lets a
  // leader past the cap: ROAD54's first 7-3 try put the Rare Cottonmouth Matriarch x3 in a Map 7 deck; BAL2-2, no Rares in skirmishes before Map 10)
  const rareOk = (trial, curD)=> Object.keys(trial).every(id=> trial[id] <= (curD[id] || 0) || G.roadRarityOk((D[id] || {}).rarity, f.no, f.n.kind || 'skirmish', f.m.id));
  const newBreaks = (trial, curD)=>{ if(leadHeld(trial) && !leadHeld(curD)) return true; if(!rareOk(trial, curD)) return true; const g = grown(trial, curD), probs = d=> F.problems(d).filter(p=> !(g && sizeMsg(p))), was = new Set(probs(curD)); if(probs(trial).some(p=> !was.has(p))) return true;
    if(!inSk1) return false; if(!g) return !SK1.ok(f.m.id, f.n.key, trial, curD); const w2 = new Set(SK1.breaks(f.m.id, f.n.key, curD)); return SK1.breaks(f.m.id, f.n.key, trial).some(b=> !sizeMsg(b) && !w2.has(b)); };
  for(let step = 0; step < STEPS && !good(cur.win); step++){
    const easy = cur.win > want, d = node.deck, cands = [], seen = new Set();
    const keepMin = id=> F.keep.get(id) || 0;
    Object.keys(d).forEach(x=>{ const room = d[x] - keepMin(x); if(room <= 0) return;
      F.pool.forEach(y=>{ if(y === x || !themeOk(y, d, F.L0 || [])) return; const capY = F.cap(y) - (d[y] || 0); if(capY <= 0) return;
        const add = (t, why, delta)=>{ const key = JSON.stringify(Object.keys(t).sort().map(id=> [id, t[id]])); if(seen.has(key)) return; seen.add(key); cands.push({t, why, delta: (easy ? 1 : -1) * delta}); };
        [...new Set([1, 2, room])].filter(k=> k >= 1 && k <= room && k <= capY).forEach(k=>{ const t = Object.assign({}, d); t[x] -= k; if(!t[x]) delete t[x]; t[y] = (t[y] || 0) + k;
          add(t, `${x} -${k}, ${y} +${k}`, k * (score(y) - score(x))); });
        // a whole card out whose copies the incoming card cannot all take (its cap, K14's 1 copy): the rest to a card already in the deck
        if(room === d[x] && capY < room) [1, Math.min(capY, room - 1)].filter((k, i, a)=> k >= 1 && a.indexOf(k) === i).forEach(k=> Object.keys(d).filter(z=> z !== x && z !== y && F.cap(z) - d[z] >= room - k).forEach(z=>{
          const t = Object.assign({}, d); delete t[x]; t[y] = (t[y] || 0) + k; t[z] += room - k; add(t, `${x} -${room}, ${y} +${k}, ${z} +${room - k}`, k * (score(y) - score(x)) + (room - k) * (score(z) - score(x))); })); }); });
    // 2026-12-04 (ROAD53) --size: a too-easy deck under 20 grows by 1-2 copies (ROADFIX8-1 a)
    if(SIZE && easy && size(d) < 20) F.pool.forEach(y=>{ if(!(d[y] || themeOk(y, d, F.L0 || []))) return; const room = Math.min(F.cap(y) - (d[y] || 0), 20 - size(d));
      [1, 2].filter(k=> k <= room).forEach(k=>{ const t = Object.assign({}, d); t[y] = (t[y] || 0) + k; const key = JSON.stringify(Object.keys(t).sort().map(id=> [id, t[id]])); if(seen.has(key)) return; seen.add(key); cands.push({t, why: `${y} +${k} (deck ${size(d)} -> ${size(t)})`, delta: k * Math.max(1, score(y))}); }); });
    // the stat score only orders the moves (the wanted direction first): it misreads some walls (Grizzly Vanguard's 3/15 scores under a 2/5 Tomcat),
    // so two thirds of the screen are the top of that order and a third is spread over the rest, the other direction included
    const legal = cands.filter(c=> !newBreaks(c.t, d)).sort((p, q)=> q.delta - p.delta);
    if(!legal.length){ trail.push({what: 'no legal move', win: cur.win}); break; }
    const top = Math.ceil(SCREEN * 2 / 3), rest = legal.slice(top), nr = SCREEN - top;
    const pick = legal.length <= SCREEN ? legal : legal.slice(0, top).concat(Array.from({length: nr}, (_, i)=> rest[Math.round(i * (rest.length - 1) / Math.max(1, nr - 1))]));
    const screened = pick.map(c=> Object.assign(c, {r: T(Object.assign({}, node, {deck: c.t}), {move: c.why}, SG)})).sort((p, q)=> P(p.r, easy) - P(q.r, easy)).slice(0, CONFIRM);
    let best = null; screened.forEach(c=>{ const r = T(Object.assign({}, node, {deck: c.t}), {move: c.why}); if(!best || P(r, easy) < P(best.r, easy)) best = {c, r}; });
    if(!best || P(best.r, easy) > P(cur, easy) - 2) break;
    node = Object.assign({}, node, {deck: best.c.t}); cur = best.r; deckMoves.push(best.c.why);
  }
  const deckChanged = deckMoves.length > 0, changed = deckChanged || enemyLevel !== undefined || shield !== undefined;
  const bits = [enemyLevel !== undefined ? `Enemy level ${enemyLevel}` : '', shield !== undefined ? `Shield ${shield}` : '', deckChanged ? deckMoves.join('; ') : ''].filter(Boolean).join(', ');
  const note = `${opt('tag', '2026-12-03 (ROAD51)')}: toward the road curve (target ${want}), ${trail[0].win} -> ${cur.win} at ${GAMES} games on seeds ${SEED}; ${bits}`;
  const out = {map: f.m.id, key: f.n.key, code, name: f.n.name, kind: f.n.kind || 'skirmish', target: want, lo, hi, before: row.win, start: trail[0].win, after: cur.win, good: good(cur.win), ms: Date.now() - t0, apply: changed};
  if(changed){ out.deck = node.deck; out.note = note; } if(enemyLevel !== undefined) out.enemyLevel = enemyLevel; if(shield !== undefined) out.shieldOverride = shield;
  out.trail = trail; NL.guard(out, 'repick'); fs.appendFileSync(FIX, JSON.stringify(out) + '\n'); // 2026-12-04 (ROAD53): never a per-fight Enemy level
  console.log(code.padEnd(8), String(row.win).padEnd(5), 'start', String(trail[0].win).padEnd(5), '-> target', want, ':', cur.win, good(cur.win) ? 'green' : 'OFF', bits || 'no move', `${Math.round((Date.now() - t0) / 1000)}s`);
}
