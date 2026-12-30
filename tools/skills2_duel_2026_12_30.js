#!/usr/bin/env node
// 2026-12-30 (package SKILLS2, step 3): the cards whose rule changed, in paired duels (same seeds, the engine's CPU on both seats): 6 copies in a deck of
// everyday units against the same deck without them. node tools/skills2_duel_2026_12_30.js [--root=<another checkout>] [--games=400] [--hp=card:+3,...]
'use strict';
const path = require('path'), opt = (k, d)=>{ const a = process.argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))), H = require(path.join(ROOT, 'tests/lib/harness.js')), GAMES = +opt('games', 400);
const defs = Object.assign({}, H.loadCardDefs());
opt('hp', '').split(',').filter(Boolean).forEach(s=>{ const [id, n] = s.split(':'); defs[id] = Object.assign({}, defs[id], {health: defs[id].health + Number(n)}); });
const FILL = ['fennec-raider', 'beach-crab', 'otter-centurion', 'badger-berserker', 'alley-cat', 'snapstick-turtle', 'feral-tuskboar', 'meerkat-sentry', 'praying-mantis-striker', 'goose-sentry', 'dust-hyena', 'harbor-seal', 'raccoon-nightcrew', 'swordfish-spearman'].filter(id=> defs[id] && !defs[id].token);
const deck = o=>{ const d = {}; Object.keys(o).forEach(k=> d[k] = o[k]); let n = Object.values(d).reduce((a, b)=> a + b, 0), i = 0; while(n < 20){ const f = FILL[i++ % FILL.length]; d[f] = (d[f] || 0) + 1; n++; } return d; };
const CASES = {'otter-royal-guard':{'otter-royal-guard':6}, 'cobalt-talon-captain':{'cobalt-talon-captain':6}, 'hedgehog-herbalist':{'hedgehog-herbalist':6}, 'common-eider':{'common-eider':6}, 'rafflesia':{rafflesia:6}, 'nightgrazer-tapir':{'nightgrazer-tapir':6}, 'sunspire-chorister':{'sunspire-chorister':6},
  'hoopoe-herald + multi-hitters':{'hoopoe-herald':4, 'alley-cat':3, 'swordfish-spearman':3}, 'cricket-drummer + multi-hitters':{'cricket-drummer':4, 'alley-cat':3, 'swordfish-spearman':3}, 'plain (no change expected)':{}};
const only = opt('only', ''), base = deck({});
Object.entries(CASES).filter(([k])=> !only || k.includes(only)).forEach(([name, o])=>{ const d = deck(o); let s = 0;
  for(let g = 0; g < GAMES; g++){ const swap = g % 2, r = H.runMatch(swap ? base : d, swap ? d : base, {seed: 7000 + 13 * (g >> 1), defs}); const w = r.winner; s += w == null || w === 'draw' ? 0.5 : (String(w) === (swap ? 'B' : 'A') || w === (swap ? 2 : 1)) ? 1 : 0; }
  console.log(`${name}\t${(100 * s / GAMES).toFixed(1)}%\t+-${(98 / Math.sqrt(GAMES)).toFixed(1)}`); });
