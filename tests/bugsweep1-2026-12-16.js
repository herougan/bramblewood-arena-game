#!/usr/bin/env node
// BUGSWEEP1 (2026-12-16, owner 08:20: "Make sure every mechanic in the game is bug free, interactions are bug free"): one case per bug the
// fuzzer (tools/bugsweep/fuzz.js) or the pairwise sweep (tools/bugsweep/pairs.js) found, each failing on the engine before its fix.
// Plus a small fixed fuzz slice (tools/bugsweep/fuzz.js, 12 games of seed 'bs1-test') that must stay free of every invariant.
'use strict';
const H = require('./lib/harness.js'), E = H.Engine;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name: id, attack: 0, health: 10, wait: 0, cost: 0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'bs-undead': U('bs-undead', {}, {species: ['Undead'], health: 10}),
  'bs-wall': U('bs-wall', {}, {health: 30}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right].filter(c=> c && !c.gap);
function mk(opts, chars){ const e = E.makeSimEngine(defs, E.mulberry32(7), Object.assign({recordEvents: true, battleMode: 'open'}, opts || {}));
  return {e, P: {1: e.newPlayer(1, {}, (chars || {})[1]), 2: e.newPlayer(2, {}, (chars || {})[2])}}; }
function put(e, P, pid, id, side){ e.debugSpawnCard(P, so, pid, id, side || 'left', {}, []); return all(P[pid]).filter(x=> x.defId === id).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); }

// ---- BUG-1: a round-start heal that hurts an Undead unit (ENG26) killed it, and nothing swept it: it stood at 0 Health through both turns
{ const {e, P} = mk({}, {1: {id: 'bs-castle', health: 30, effects: {castleRegen: 4}}});
  const u = put(e, P, 1, 'bs-undead'); u.hp = 3; // wounded, so the bramble's mend picks it; 4 "healing" is 4 damage to an Undead unit
  const ev = []; e.roundStart(P, 2, so, {}, ev);
  ok(ev.some(x=> x.type === 'undeadHeal' && x.uid === u.uid), 'BUG-1 setup: the bramble mend hurts the Undead unit');
  ok(!all(P[1]).includes(u), `BUG-1: the Undead unit the mend killed leaves the board at the round start (hp ${u.hp}, still there: ${all(P[1]).includes(u)})`);
  ok(ev.some(x=> x.type === 'death' && x.uid === u.uid), 'BUG-1: ... with its death event'); }
{ const {e, P} = mk({}, {}); e.setField && e.setField('rain');
  const u = put(e, P, 1, 'bs-undead'); u.hp = 2; const ev = []; e.roundStart(P, 2, so, {}, ev);
  ok(!all(P[1]).includes(u), 'BUG-1: Spring Rain killing an Undead unit sweeps it too'); }

// ---- BUG-4: Endurance, Thanatosis and Undead's return set Health to 1 whatever the max: a unit whose max Health was drained to 0
// (Irradiation, Wither) stood at 1 / 0 (Health above its max)
for(const [k, fx] of [['endurance', {endurance: true}], ['thanatosis', {thanatosis: true}], ['undead', {undead: true}]]){
  defs['bs-' + k] = U('bs-' + k, fx, {health: 4});
  const {e, P} = mk(); const u = put(e, P, 1, 'bs-' + k); u.maxHp = 0; u.hp = 0; // its max drained away (Irradiation's hp points)
  const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  const back = all(P[1]).find(c=> c.uid === u.uid) || all(P[1]).find(c=> c.defId === 'bs-' + k);
  ok(back && back.maxHp >= 1 && back.hp <= back.maxHp, `BUG-4: ${k} saves it with Health within its max (${back ? back.hp + '/' + back.maxHp : 'gone'})`); }

// ---- BUG-2: engine events with no battle-log branch fell to logText's default, which prints the raw type ("bleedFade", "moon", "rally" ...)
{ const fs = require('fs'), path = require('path'), F = require('../tools/bugsweep/fuzz.js');
  const handled = F.logHandled(), src = fs.readFileSync(path.join(__dirname, '..', 'bramblewood-engine.js'), 'utf8');
  const QUIET = new Set(['triggerFired' /* pushLog skips it */, 'waitTick' /* renderLogLine skips it */]);
  const NOT_EVENTS = new Set(['Structure', 'Wolf', 'structure']); // {type: ...} objects that are not events (taxonomy)
  const types = new Set([...src.matchAll(/type: ?'([A-Za-z0-9_]+)'/g)].map(m=> m[1]).filter(t=> !NOT_EVENTS.has(t)));
  const miss = [...types].filter(t=> !handled.has(t) && !QUIET.has(t)).sort();
  ok(types.size > 150 && !miss.length, `BUG-2: every engine event type (${types.size}) has a battle-log branch; missing: ${miss.join(', ')}`);
  ok([...QUIET].every(t=> handled.has(t)), 'SWEEP1219: the fuzzer\'s own log-gap line (fuzz.js sum) counts the two quiet types too (its 100,000-game run named them as gaps)');
  const T = require('../bramblewood-texts.js').TEXT;
  ok(['mend', 'rally', 'dampened'].every(k=> T['ui.bugsweep1-log-' + k]), 'BUG-2: the new log lines are TX keys (12 packs: tools/i18n_2026_12_16_bugsweep1.json)'); }

// ---- BUG-3: canLeadDef (arena_app.js, the deck builder's leader picker and matchLeaderId) let equipment and materia lead on rarity alone;
// the engine then fielded Dragonscale Mail as a 0/11 unit
{ const L = require('../tools/lib_bramble.js'), base = L.G.referenceBaseDefs();
  const bands = JSON.parse(/const RARITY_TIER_BANDS = Object\.assign\((\[[^\]]*\])/.exec(L.src)[1].replace(/'/g, '"'));
  const canLead = new Function('RARITY_TIER_BANDS', L.grab('canLeadDef') + '\nreturn canLeadDef;')(bands);
  const nonCreatures = Object.values(base).filter(d=> d && !d.pool && !(!d.cardType || d.cardType === 'unit') && canLead(d)).map(d=> d.id);
  ok(base['dragonscale-mail'] && !nonCreatures.length, `BUG-3: no equipment, materia or spell can lead (could: ${nonCreatures.join(', ')})`);
  const units = Object.values(base).filter(d=> d && !d.pool && !d.token && !d.test && !d.hero && (!d.cardType || d.cardType === 'unit') && bands.indexOf(d.rarity || 'common') >= bands.indexOf('heroic'));
  ok(units.length > 10 && units.every(d=> canLead(d)), `BUG-3: every Heroic+ creature still leads (${units.length})`);
  const pick = new Function('getCardDefs', 'gladiatorPower', L.grab('pickGladiatorLeader') + '\nreturn pickGladiatorLeader;')(()=> base, d=> (d.attack || 0) + (d.health || 0));
  const g = pick({'dragonscale-mail': 1, 'miasma': 1, 'acorn-chipmunk': 1});
  ok(g && g.defId === 'acorn-chipmunk', `BUG-3: the gladiator picked from a deck is a creature, not Dragonscale Mail (0/11) (${g && g.defId})`);
  const lead = new Function('getCardDefs', 'DECK_DEFAULT_LEADER_ID', L.grab('deckLeaderIdOf') + '\nreturn deckLeaderIdOf;')(()=> base, 'wandering-traveller');
  ok(lead({leaderId: 'dragonscale-mail'}) === 'wandering-traveller' && lead({leaderId: 'terraumbra'}) === 'wandering-traveller', 'BUG-3: a saved deck led by equipment loads with the default leader');
  ok(lead({leaderId: units[0].id}) === units[0].id && lead({}) === 'wandering-traveller' && lead({leaderId: 'no-such-card'}) === 'no-such-card', 'BUG-3: ... other saved leaders load as they were');
  ok(/asyncGhost\.leaders\.length && canLeadDef\(getCardDefs\(\)\[asyncGhost\.leaders\[0\]\]\)\) dealPlayerLeader\(/.test(L.src), 'BUG-3: an async ghost deals its leader only when canLeadDef allows it'); }

// ---- a fixed fuzz slice: every invariant holds (tools/bugsweep/fuzz.js; the GitHub sweep plays thousands)
{ const F = require('../tools/bugsweep/fuzz.js');
  for(let g = 0; g < 12; g++){ const c = F.makeCase('bs1-test', g); let r; try{ r = F.playCase(c, {maxViol: 1}); }catch(err){ r = {viol: [{check: 'setup', detail: err.message}]}; }
    ok(!r.viol.length, `fuzz bs1-test game ${g}: ${r.viol.length ? JSON.stringify(r.viol[0]) + ' case ' + JSON.stringify(c) : ''}`); } }

console.log(`bugsweep1: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
