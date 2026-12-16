#!/usr/bin/env node
// 2026-12-17 (package BALROAD13, RAIDRETUNE1): raid measures on GitHub through .github/workflows/gauntlet.yml's run / sum CLI (the 2-core box
// stays free), so a retune trial plays 60+ games a part in minutes.
//   Goliath variants: tools/raid_full_sim.js's playOne (the page's buildRaidFullFight, two CPU allies, rows, specials, Commons), the part at
//   share s<share> (default s1, a fresh part, as BALROAD12 / MP1 measured), each deck key (default "21", the Map 21 reference at the gate).
//   A variant's edit tries values on an in-memory copy of canonical/raids.json: {"castle": {"left": 1100}, "decks": {"left": {...}},
//   "tuning": {...}, "shield": n, "partShield": {"left": 150}} (mp1_raid.js --edit's castle / tuning, plus part decks, the raid Shield and a
//   part's own Shield, raids.json units: the fight halves it as it does the bramble). A variant's "parts" / "decks" narrow the file's.
//   Rotating raid bosses (canonical/raid-bosses.json): a variant {"id": "boss:<id>", "boss": "<id>"} plays bramblewood-ghosts.js's
//   simulateRaidFight (the stand-ins' fight) with the deck key's reference deck against the boss deck behind brambleHp(hqHp) (the page's
//   fresh castle); a win = the bramble destroyed.
//   node tools/raidretune1/gh_raid_2026_12_17.js run --variants <file> [--only id,id] --games N --seed g0 --shard i --of n --out part.jsonl
//   node tools/raidretune1/gh_raid_2026_12_17.js sum rows.jsonl
// Variants file: {"decks": ["21"], "parts": ["left","right","tail","core"], "share": "s1", "variants": [{"id": "base"}, ...]}.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), a = process.argv.slice(2), opt = (k, d)=>{ const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
if(a[0] === 'run'){
  const V = JSON.parse(fs.readFileSync(path.resolve(ROOT, opt('variants')), 'utf8')), only = opt('only', '') ? opt('only').split(',') : null;
  const N = +opt('games', 60), g0 = Number(opt('seed', 0)) || 0, sh = +opt('shard', 0), of = +opt('of', 1), out = opt('out', 'part.jsonl');
  const sim = require(path.join(ROOT, 'tools/raid_full_sim.js')), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js')), B = require(path.join(ROOT, 'tools/lib_bramble.js'));
  const RAID0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/raids.json'), 'utf8'))[0], BOSSES = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/raid-bosses.json'), 'utf8'));
  { const extra = {}; // "<N>+<k>": the Map N reference at referencePlayerLevel(N) + k (mp1_raid.js's RAIDBAL1 W8 decks)
    [].concat(V.decks || [], ...V.variants.map(v=> v.decks || [])).filter(d=> /^\d+\+\d+(\.\d+)?$/.test(d)).forEach(d=>{ const [n, k] = d.split('+').map(Number), lvl = sim.A.referencePlayerLevel(n) + k;
      extra[d] = {parts: B.G.levelMixDeck(B.G.WINRATE_REF_DECKS.road[n], lvl), level: +lvl.toFixed(2)}; }); sim.setDecks(extra); }
  const decks = V.decks || ['21'], parts = V.parts || ['left', 'right', 'tail', 'core'], share = V.share || 's1';
  const raidOf = ed=>{ const r = JSON.parse(JSON.stringify(RAID0)); if(!ed) return r;
    Object.keys(ed.castle || {}).forEach(id=>{ const p = r.parts.find(x=> x.id === id); p.fight = Object.assign({}, p.fight, {castleHp: ed.castle[id]}); });
    Object.keys(ed.decks || {}).forEach(id=>{ const p = r.parts.find(x=> x.id === id); p.fight = Object.assign({}, p.fight, {deck: ed.decks[id]}); });
    Object.keys(ed.partShield || {}).forEach(id=>{ r.parts.find(x=> x.id === id).shield = ed.partShield[id]; }); // a part's own Shield (RaidM.raidShieldMax)
    if(ed.tuning) r.tuning = Object.assign({}, r.tuning || {}, ed.tuning); if(ed.shield != null) r.shield = ed.shield; return r; };
  const jobs = [];
  for(const v of V.variants.filter(x=> !only || only.includes(x.id))) for(const d of (v.decks || decks)){
    if(v.boss){ for(let g = 0; g < N; g++) jobs.push({v, d, part: 'boss', g: g0 + g}); continue; }
    for(const p of (v.parts || parts)) for(let g = 0; g < N; g++) jobs.push({v, d, part: p, g: g0 + g}); }
  fs.writeFileSync(out, '');
  jobs.forEach((j, i)=>{ if(i % of !== sh) return; let row;
    if(j.v.boss){ const boss = BOSSES.find(b=> b.id === j.v.boss), defs = Object.assign({}, B.CARD_DEFS_BASELINE), ov = {}, raw = (()=>{ const built = Object.keys(B.G.WINRATE_REF_DECKS.road).map(Number).sort((x, y)=> x - y), no = Number(j.d), at = built.filter(k=> k <= no).pop(); const lvl = sim.A.referencePlayerLevel(no); return {deck: B.G.refPartsDeck(B.G.levelMixDeck(B.G.WINRATE_REF_DECKS.road[at], lvl), defs, ov), level: lvl}; })();
      const castle = sim.A.brambleHp(boss.hqHp), r = Gh.simulateRaidFight(B.E, Object.assign(defs, ov), boss, raw.deck, castle, (0xB055 + j.g * 7919) >>> 0);
      row = {v: j.v.id, d: j.d, part: 'boss', g: j.g, ow: r.won ? 1 : 0, dealt: r.damage, castle, rounds: r.rounds, level: +raw.level.toFixed(2)};
    } else { const r = sim.playOne(raidOf(j.v.edit), j.part, share, j.d, j.g);
      row = {v: j.v.id, d: j.d, part: j.part, g: j.g, ow: r.overwhelmed ? 1 : 0, dealt: r.dealt, rank: r.rank || null, surv: r.survived, contribution: r.contribution, level: r.level}; }
    fs.appendFileSync(out, JSON.stringify(row) + '\n'); });
} else if(a[0] === 'sum'){
  const by = {}; fs.readFileSync(a[1], 'utf8').split('\n').filter(Boolean).map(JSON.parse).forEach(r=>{ const k = r.v + ' | ' + r.d + ' | ' + r.part; (by[k] = by[k] || []).push(r); });
  Object.keys(by).sort().forEach(k=>{ const rs = by[k], w = rs.filter(r=> r.ow).length;
    console.log(`${k}: wins ${w}/${rs.length} (${(100 * w / rs.length).toFixed(1)}%), bramble ${Math.round(rs.reduce((t, r)=> t + r.dealt, 0) / rs.length)}${rs[0].castle ? ' of ' + rs[0].castle : ''}, Lv ${rs[0].level}`); });
} else { console.log('usage: run --variants f [--only ids] --games N --seed g0 --shard i --of n --out f | sum rows.jsonl'); process.exit(2); }
