#!/usr/bin/env node
// 2026-12-10 (package RD0, owner 12-10 00:23 "redesign, rebalance, reassign ALL the cards"): the facts the redesign worklist reads, read
// through the game's own functions (tools/lib_bramble.js) and the budget pass's reading (tools/budget3/lib_2026_12_03.js):
// per card its kind, first map, budget status and owner flag; per map its number, list tiers and road decks.
//   node tools/rd0/facts_2026_12_10.js > /tmp/rd0-facts.json
'use strict';
const path = require('path'), L = require('../budget3/lib_2026_12_03.js');
const ctx = L.load(), G = ctx.G, LB = ctx.LB, cards = L.J('canonical/cards.json'), pools = L.J('canonical/map-pools.json').maps;
const meas = Object.fromEntries(L.measure(ctx, cards).map(r=> [r.id, r]));
const kindOf = c=> { const s = c.source && typeof c.source === 'object' ? c.source : {};
  if(c.kind === 'baby') return 'baby'; if(c.rarity === 'starter' || c.faction === 'base' || s.kind === 'base') return 'starter';
  if(s.kind === 'pack' && (parseInt(s.tier, 10) || 1) === 11) return 'faction'; if(c.worldBoss || c.raid || s.kind === 'raid') return 'boss'; return 'base'; };
const out = {cards: {}, maps: []};
cards.forEach(c=>{ const d = LB.CARD_DEFS_BASELINE[c.id]; const m = meas[c.id];
  out.cards[c.id] = {name: c.name, animal: c.animal || '', kind: kindOf(c), rarity: c.rarity || '', effects: c.effects || {}, levelSkills: c.levelSkills || {},
    obtain: d ? G.cardObtainMap(d) : null, outOfPlay: d ? ctx.lmp.isOutOfPlay(G, d) : true, unattainable: !!c.unattainable, token: !!c.token, test: !!c.test,
    creature: L.creature(c), budget: m ? m.status : 'n/a', owner: L.owned(ctx, c), species: c.species || [], archetypes: c.archetypes || [], atk: c.attack, hp: c.health }; });
LB.MAPS.forEach((m, i)=>{ const p = ctx.lmp.normalizeEntry ? ctx.lmp.normalizeEntry(pools[m.id]) : (pools[m.id] || {});
  out.maps.push({i, id: m.id, name: m.name, num: G.mapNumberOf(m.id), parent: m.parent || null,
    pool: p, nodes: (m.nodes || []).map(n=> ({key: n.key, kind: n.kind, name: n.name, deck: n.deck || {}, leader: n.leader || n.leaderId || n.characterId || null, showcase: n.showcase || null, reward: n.reward || n.rewards || null})) }); });
process.stdout.write(JSON.stringify(out));
