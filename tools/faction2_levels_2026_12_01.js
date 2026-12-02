#!/usr/bin/env node
// 2026-12-01 (package FACTION2-build): the Level 2-10 growth of the faction cards after the FACTION2 refits (tools/faction2_apply_2026_12_01.py).
//   1. a new card with no levelBonus gets the Forge curve's stat steps at its track map (stats only: the design's skills all arrive at Level 1);
//   2. a card whose old levelBonus now breaks a cap at N(L) on its refitted Level 1 stats loses Health steps (the latest first) until every level fits.
// Usage: node tools/faction2_levels_2026_12_01.js [--dry]. A re-run changes nothing.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), CARDS = path.join(ROOT, 'canonical', 'cards.json');
const BB = require(path.join(ROOT, 'bramblewood-budget.js'));
const T = require(path.join(ROOT, 'tools', 'skill_costs.js')).make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'skill-costs.json'), 'utf8')));
const G = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G;
const raw = fs.readFileSync(CARDS, 'utf8'), cards = JSON.parse(raw), by = {}; cards.forEach(c=> by[c.id] = c);
const ids = [].concat(G.FACTION2_TRACK.otters, G.FACTION2_TRACK.hummingbirds, G.FACTION2_GENERIC).map(([, id])=> id);
const out = [];
const over = (c, L, from)=>{ const r = T.budgetAt(c, L, from); return r.x1 > r.N + 0.01 || r.x2 > r.N2 + 0.01; };
ids.forEach(id=>{ const c = by[id]; if(!c) return; const from = Math.max(1, G.cardBaseLevel(c)), map = G.cardObtainMap(c);
  if(!c.levelBonus){ const rows = BB.forgeCurve(Object.assign({}, c, {obtainMap: map, levelBonus: undefined}), from, 10).rows, lb = {};
    for(let L = from + 1; L <= 10; L++){ const a = (rows[L].attack || 0) - (rows[L - 1].attack || 0), h = (rows[L].health || 0) - (rows[L - 1].health || 0), s = {};
      if(a > 0) s.attack = a; if(h > 0) s.health = h; if(Object.keys(s).length) lb[String(L)] = s; }
    c.levelBonus = lb; out.push(id + ' (curve)'); }
  if(over(c, from, from)) return; // over at Level 1 already: the refit's call, not this tool's
  let cut = 0;
  for(let L = from + 1; L <= 10; L++){
    while(over(c, L, from)){ const k = Object.keys(c.levelBonus).map(Number).filter(x=> x <= L && (c.levelBonus[x].health || 0) > 0).sort((a, b)=> b - a)[0]; if(k == null) break;
      const s = c.levelBonus[k]; s.health -= 1; if(!s.health) delete s.health; if(!Object.keys(s).length) delete c.levelBonus[k]; cut++; } }
  if(cut) out.push(`${id} (-${cut} Health)`);
});
console.log(out.length, 'cards:', out.join(', '));
const text = JSON.stringify(cards, null, 2).replace(/[\u0080-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
if(!process.argv.includes('--dry') && text !== raw) fs.writeFileSync(CARDS, text);
