#!/usr/bin/env node
// 2026-12-17 (package LEAD1, decision LEAD1-1; owner 12-17 08:22: "lower the amount of natural leaders from Map0-40 to about 3-4"):
// the natural leaders a player can get by Map 40 are the Wandering Traveller, the faction pair (Legate of Rivergate / Gold-throat Elder) and
// the Yeti Chieftain; the eight that lost the passive stay on their maps; every reference deck (the ladder, Reference (Random), Reference-2)
// and every PvP test deck names a leader that may lead (or the Traveller) and keeps it out of the deck; the bakes are up to date.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), D = B.CARD_DEFS_BASELINE, G = B.G;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const natural = d => !!(d && d.effects && (d.effects.leader || d.effects.dictator));
const app0 = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), BANDS = JSON.parse(/const RARITY_TIER_BANDS = Object\.assign\((\[[^\]]*\])/.exec(app0)[1].replace(/'/g, '"')); // arena_app.js RARITY_TIER_BANDS (canLeadDef's ladder)
const canLead = d => !!d && !d.token && !d.test && !d.hero && (!d.cardType || d.cardType === 'unit') && (natural(d) || BANDS.indexOf(d.rarity || 'common') >= BANDS.indexOf('heroic'));
const om = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'card-obtain-maps.json'), 'utf8')).maps;

// 1. natural leaders by Map 40
const kept = ['wandering-traveller', 'legate-of-rivergate', 'gold-throat-elder', 'yeti-chieftain'];
const dropped = ['old-shell', 'old-snapjaw', 'heron-hag', 'echo-matriarch', 'drowned-matriarch', 'reef-admiral', 'pride-queen', 'alpha-howler'];
ok(kept.every(id => natural(D[id])), 'the four kept natural leaders keep the passive');
ok(dropped.every(id => D[id] && !natural(D[id])), 'the eight others lost it and are still cards');
const by40 = Object.values(D).filter(d => natural(d) && !d.token && !d.test && !d.unattainable && (d.id === 'wandering-traveller' || (om[d.id] != null && om[d.id] <= 40))).map(d => d.id).sort();
// 2026-12-24 (MAPRM2): the Yeti Chieftain is parked (Natural Leader is on no map row), so three of them can be had
ok(JSON.stringify(by40) === JSON.stringify(kept.filter(id => !require('./lib/maprm2.js').parked(D[id])).sort()), 'natural leaders a player can get by Map 40: ' + by40.join(', '));
ok(natural(D['wandering-mage']), 'the Wandering Mage keeps it (story character, no source yet)');

// 2. reference decks: a leader that may lead, out of the deck
const S = G.REF_DECK_SETS, bad = [];
Object.values(S).forEach(s => { if (s.leader && !canLead(D[s.leader])) bad.push(s.id + ': ' + s.leader);
  Object.entries(s.decks || {}).forEach(([k, list]) => (Array.isArray(list) ? list : [list]).forEach(d => { if (!d || !d.leader) return;
    if (d.leader !== 'wandering-traveller' && !canLead(D[d.leader])) bad.push(s.id + ' ' + k + ': ' + d.leader);
    if ((d.counts || {})[d.leader] > 0) bad.push(s.id + ' ' + k + ': leader in the deck'); })); });
ok(!bad.length, 'every reference deck names a leader it may field, out of the deck (' + (bad.slice(0, 5).join('; ') || 'all') + ')');
ok(/up to date/.test(cp.execSync('node tools/opt/ref_decks.js --check', { cwd: ROOT }).toString()), 'REF_DECK_SETS baked from the files (tools/opt/ref_decks.js --check)');

// 3. PvP test decks: a valid leader (the PvP lib's list), its deck code carries it, the baked copy matches
const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'pvp-test-decks.json'), 'utf8')).decks, L = require(path.join(ROOT, 'tools', 'pvp1', 'lib.js')), valid = new Set(L.leaders());
const pb = P.filter(d => !valid.has(d.leader) || d.cards[d.leader] || JSON.parse(Buffer.from(d.code.slice(5), 'base64').toString('utf8')).l !== d.leader).map(d => d.id + ' ' + d.leader);
ok(!pb.length, 'every PvP test deck leads with a valid leader its code carries (' + (pb.join(', ') || 'all 30') + ')');
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), a = app.indexOf('/*PVP-TEST-DECKS-START*/') + 24, baked = JSON.parse(app.slice(a, app.indexOf('/*PVP-TEST-DECKS-END*/', a)));
ok(P.every((d, i) => baked[i] && baked[i].id === d.id && baked[i].leader === d.leader), 'PVP_TEST_DECKS baked with the new leaders');
ok(['old-shell', 'reef-admiral'].every(id => !P.some(d => d.leader === id)), 'no PvP test deck leads with Old Shell or Reef Admiral');

console.log(`lead1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
