#!/usr/bin/env node
// 2026-12-05 (package SKDIST3; owner 12-05 01:43-01:48): (1) SKDIST2's Maps 21-40 moves (docs/design/skdist2-2026-12-03.md "Moves off this map")
// applied to the cards; (2) Forestry off every card of Maps 0-40 (owner: "Don't introduce forestry till realllly late"); (3) Maps 0-2 ants and bees
// spread out (Map 0: 2 ants + 1 bee, Honey Bee, no Flying at Level 0; Map 1: the other 2 bees + the next ant; Map 2: none).
//   node tools/skdist3_2026_12_05.js cards [--apply]    card skill lines, Forestry replacements, Soldier Ant's source
//   node tools/skdist3_2026_12_05.js lists [--apply]    canonical/map-pools.json + map-picks.json for Maps 0-2
// Budget stats follow separately (tools/budget3/fit_2026_12_03.js); decks are in arena_app.js (by hand, dated comments).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), CMD = process.argv[2], APPLY = process.argv.includes('--apply');
const STAMP = '2026-12-05 (SKDIST3)';
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const asciiJson = o => JSON.stringify(o, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';

if (CMD === 'cards') {
  const cards = J('canonical/cards.json'), by = id => cards.find(c => c.id === id) || (() => { throw new Error('no card ' + id); })();
  const log = [];
  // set(id, why, {effects, levelBonus, levelSkills}): a field given replaces the card's own (null removes it); the note records why
  const set = (id, why, f) => { const c = by(id); Object.keys(f).forEach(k => { if (f[k] === null) delete c[k]; else c[k] = f[k]; });
    c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + STAMP + ': ' + why; log.push(id + ': ' + why); };
  const RP = n => ({ v: n, when: 'play' }); // ⬆️ Rend N
  // ---- 1. SKDIST2 Maps 21-40: what moves off each map (and the carriers that take the premiere)
  set('owl-sentinel', 'Keen Sense (33, with the caves) leaves; Prepare (Map 21 premiere) in its place, beside Expose: a sentinel readies the roost.',
    { effects: { flying: true, nocturnal: 2, expose: 1, prepare: 1 }, levelBonus: { '4': { health: 1 }, '7': { attack: 1, skills: { nocturnal: 3 } }, '10': { health: 1, skills: { prepare: 2 } } } });
  set('woodland-caribou', 'Momentum (Map 22) leaves; Prepare (Map 21 premiere) beside Sturdy: the herd gets ready before the snow.',
    { effects: { sturdy: true, prepare: 1 }, levelBonus: { '3': { attack: 1 }, '7': { health: 3 }, '10': { health: 2, skills: { prepare: 2 } } } });
  set('timber-wolf-pack', 'Momentum (Map 22) leaves; Ambush + Pack (Pack from Map 18).',
    { effects: { pack: 2, ambush: 2 }, levelBonus: { '3': { health: 1 }, '7': { attack: 1, skills: { ambush: 3, pack: 3 } }, '10': { health: 2 } } });
  set('snowshoe-hare', 'Offspring (Map 23, Lemming Swarm) leaves; Swift in its place (Evasive + Swift): the hare outruns the snow.',
    { effects: { evasive: true, speed: { kind: 'swift' } } });
  set('mallard-halberdier', 'Rend (Map 22, the x2 tokens) leaves; Reach + Pierce back (3, the lowest in Pierce\'s 3-6 range; the plan said 2).',
    { effects: { reach: true, pierce: 3 }, levelBonus: { '4': { attack: 1 }, '7': { health: 2, skills: { pierce: 4 } }, '10': { health: 1, skills: { pierce: 5 } } } });
  set('walrus-icebreaker', 'Pulverise (Map 30) leaves; Rend (the x2 tokens, Map 22 premiere): the tusks open the ice and the foe.',
    { effects: { rend: 2 }, levelBonus: { '2': { health: 1 }, '4': { health: 2 }, '7': { health: 3 }, '10': { attack: 1, health: 1, skills: { rend: 3 } } } });
  set('pinecone-sapper', '💀 damage (Map 28, Landslide) leaves; Thorns in its place (the rolled-up pangolin).',
    { effects: { sturdy: true, thorns: 1 }, levelBonus: { '4': { health: 2 }, '7': { health: 2, skills: { thorns: 2 } }, '10': { health: 2 } } });
  set('beluga', 'Keen Sense (L5, Map 33) leaves; Prepare learnt at Level 5 (Inspiring + Prepare).',
    { levelSkills: { '5': { prepare: 1 } }, levelBonus: { '4': { health: 2 }, '7': { health: 1, skills: { inspiring: 3 } }, '10': { health: 1, skills: { inspiring: 4, prepare: 2 } } } });
  set('polar-bear', 'Offspring (Map 23) leaves; Ambush + Momentum (Map 22 premiere).',
    { effects: { momentum: true, ambush: 2 }, levelBonus: { '3': { attack: 1 }, '7': { attack: 1, skills: { ambush: 3 } }, '9': { health: 2 }, '10': { attack: 1 } } });
  set('chamois-leaper', 'Anchor (Map 27) leaves; Pounce + Mountain Climber (a light flag: rides free). It stays the 11-9 reward and on the Map 26 list.',
    { effects: { pounce: 3, mountainClimber: true } });
  set('yeti', 'Bulwark (past Map 40, the Goldfeather walls) leaves; Daunt + Guardian.',
    { effects: { daunt: 2, guardian: true }, levelBonus: { '4': { attack: 1, skills: { daunt: 3 } }, '6': { health: 1 }, '7': { health: 2 }, '9': { health: 1 }, '10': { attack: 1, skills: { daunt: 4 } } } });
  set('eyrie-warden', 'Bulwark (past Map 40) leaves; Flying, Pounce + Guardian.',
    { effects: { flying: true, pounce: 2, guardian: true }, levelBonus: { '2': { health: 1 }, '4': { health: 1 }, '6': { health: 1 }, '7': { skills: { pounce: 3 } }, '10': { attack: 1, health: 1 } } });
  set('fumarole-ibex', '⬆️ Rend (Map 29) leaves; Pounce + Mountain Climber: the ibex of the fumaroles.',
    { effects: { pounce: 2, mountainClimber: true } });
  set('grave-grin-hyena', 'Hunter (past Map 40) leaves; Bleed in its place: it bites the wounded and the bites keep bleeding.',
    { effects: { bleed: 2 }, levelBonus: { '3': { health: 2 }, '7': { health: 3, skills: { bleed: 3 } }, '10': { attack: 1 } } });
  set('anvilwhisker-otter', 'Armourer (past Map 40, Caddisfly Casemaker) leaves; the ⏱️ Forged Blade stays alone.',
    { levelBonus: { '2': { health: 1 }, '7': { health: 1 }, '10': { attack: 1, health: 1 } }, levelSkills: null });
  set('grindstone-boar', 'Pounce leaves; ⬆️ Rend (Map 29 premiere) + Crack.',
    { effects: { rend: RP(1), crack: 4, recoil: 1 }, levelBonus: { '3': { attack: 1 }, '4': { health: 1 }, '7': { health: 1, skills: { rend: RP(2) } }, '10': { health: 2 } } });
  set('obsidian-scorpion', 'Armor leaves; Venomous + ⬆️ Rend (Map 29 premiere).',
    { effects: { poison: 2, rend: RP(1) }, levelBonus: { '3': { health: 2 }, '4': { health: 1 }, '7': { skills: { rend: RP(2) } }, '10': { attack: 1, skills: { poison: 3 } } } });
  set('kamchatka-bear', 'The 🎯 grow leaves; Pounce + Pulverise (Map 30 premiere).',
    { effects: { pounce: 2, pulverise: true } });
  set('deep-cave-troll', 'Siege leaves; Mighty + Pulverise (the second Pulverise carrier, Map 31).',
    { effects: { mighty: true, pulverise: true }, levelBonus: { '4': { attack: 1, health: 1 }, '7': { health: 2 }, '10': { health: 4 } } });
  set('rockslide-ram', '⚔️ On Attack grow (past Map 40) leaves; Pounce + Overwhelm: the ram charges.',
    { effects: { pounce: 2, overwhelm: true }, levelBonus: { '7': { attack: 1, health: 1, skills: { pounce: 3 } }, '10': { health: 3 } } });
  set('komodo-warlord', 'Gash (⬆️ Bleed, Map 34) leaves; Venomous + Bleed.',
    { effects: { poison: 3, bleed: 2 }, levelBonus: { '4': { health: 2, skills: { poison: 4 } }, '7': { health: 3, skills: { poison: 5, bleed: 3 } }, '10': { attack: 1, health: 1, skills: { poison: 6 } } } });
  set('cave-swiftlet', 'Delivery leaves; 🃏 On Pitch gain (Map 36 premiere): pitched, it pays a Lumber.',
    { effects: { flying: true, keenSense: true, triggers: [{ on: 'onPitch', do: 'gain', amount: 1, resource: 'lumber' }] }, levelBonus: { '7': { health: 3 }, '10': { attack: 1 } } });
  // ---- 2. Forestry off Maps 0-40 (it premieres past Map 40): each card a fitting replacement
  set('chipmunk-hoarder', 'Forestry (past Map 40) and the 🃏 pitch gain (Map 36) leave; Foraging: the hoarder stuffs its cheeks.',
    { effects: { foraging: 1 }, levelBonus: { '3': { attack: 1 }, '7': { skills: { foraging: 2 } }, '10': { health: 2 } } });
  set('elder-willow', 'Forestry leaves; Regenerate: a willow grows back from any cutting.',
    { effects: { regen: 1 }, levelBonus: { '4': { health: 4 }, '7': { health: 2, skills: { regen: 2 } }, '9': { health: 3 }, '10': { health: 1 } } });
  set('nautilus-drifter', 'Forestry leaves; Armor: the nautilus builds its shell chamber by chamber.',
    { effects: { armor: 1, mountainClimber: true }, levelBonus: { '7': { health: 1 }, '8': { skills: { armor: 2 } }, '10': { health: 1 } } });
  set('lodge-engineer', 'Forestry (Level 9) leaves; its Delivery grows instead: the beaver engineer hauls the logs.',
    { levelSkills: null, levelBonus: { '3': { attack: 1 }, '7': { health: 3, skills: { delivery: 2 } }, '9': { skills: { delivery: 3 } } } });
  set('rodent-king', 'Forestry leaves; Foraging + Guardian: his court brings the king the harvest.',
    { effects: { foraging: 1, guardian: true }, levelBonus: { '3': { attack: 1 }, '7': { health: 3 }, '9': { skills: { foraging: 2 } } } });
  set('coral-polyp-colony', 'Forestry leaves; Armor: the colony builds its own reef skeleton.',
    { effects: { tide: true, armor: 1, triggers: [{ on: 'onReady', do: 'buff', amount2: 1, who: 'self' }] } });
  set('land-tiller', 'Forestry leaves; Foraging: the tiller turns the soil for berries.',
    { effects: { foraging: 1 }, levelBonus: { '4': { attack: 1 }, '7': { skills: { foraging: 2 } }, '9': { health: 2 } } });
  set('truffle-piglet', 'Forestry leaves; Foraging from Level 1 (it learnt it at Level 2): it roots up truffles.',
    { effects: { foraging: 1 }, levelSkills: null });
  set('guano-beetle', 'Forestry leaves; Delivery: it hauls guano to the cave floor.',
    { effects: { carrion: 1, delivery: 1 }, levelBonus: { '3': { health: 1 }, '7': { skills: { delivery: 2 } }, '10': { attack: 1 } } });
  set('nutria-reedcutter', 'Forestry leaves; Delivery with its Plunder: it cuts and carries reeds.',
    { effects: { delivery: 1, plunder: { v: 1, res: 'lumber' } } });
  set('muskrat-reedgatherer', 'Forestry leaves; Delivery: it gathers reeds and brings them in.',
    { effects: { delivery: 1 } });
  // ---- 3. Maps 0-2: Soldier Ant is Map 1's ant (a Map 1 pack card)
  const sa = by('soldier-ant'); sa.source = { kind: 'pack', tier: 1, map: 'mf' };
  sa.creatorNote = (sa.creatorNote ? sa.creatorNote + ' ' : '') + STAMP + ': Map 1\'s ant (owner 12-05 01:43: Map 0 two ants, the next ant on Map 1 or 2).';
  log.push('soldier-ant: source -> pack tier 1, Map 1');
  console.log(log.join('\n')); if (APPLY) fs.writeFileSync(path.join(ROOT, 'canonical/cards.json'), asciiJson(cards));
}

if (CMD === 'lists') {
  const P = J('canonical/map-pools.json'), K = J('canonical/map-picks.json'), ch = [];
  const rm = (m, id, tier) => { const l = tier === 'special' ? P.maps[m].special : P.maps[m].cards; const i = l.indexOf(id); if (i >= 0) { l.splice(i, 1); const k = K.maps[m] && K.maps[m].yes; if (tier !== 'special' && k && k.includes(id)) k.splice(k.indexOf(id), 1); ch.push(`${m} ${tier || 'cards'}: -${id}`); } };
  const add = (m, id) => { if (!P.maps[m].cards.includes(id)) { P.maps[m].cards.push(id); const k = K.maps[m] && K.maps[m].yes; if (k && !k.includes(id)) k.push(id); ch.push(`${m}: +${id}`); } };
  rm('m1', 'bee-forager'); rm('m1', 'bee-sentry'); add('mf', 'bee-forager'); add('mf', 'bee-sentry'); add('mf', 'soldier-ant');
  rm('mf', 'ant-scout', 'special'); rm('mq', 'ant-scout', 'special'); rm('mq', 'honey-bee'); rm('mq', 'bee-forager');
  P._changes.push('2026-12-05 SKDIST3 Maps 0-2: Map 0 keeps 2 ants (Ant Scout, Worker Ant) and 1 bee (Honey Bee); Map 1 takes Bee Forager, Bee Sentry and Soldier Ant; Map 2 carries no ant or bee (owner 12-05 01:43)');
  console.log(ch.join('\n'));
  if (APPLY) {
    const L = ['{', ' "_about": ' + JSON.stringify(P._about) + ',', ' "_changes": [', P._changes.map(c => '  ' + JSON.stringify(c)).join(',\n'), ' ],', ' "maps": {'];
    const ks = Object.keys(P.maps);
    ks.forEach((k, i) => { const m = P.maps[k], subs = Object.keys(m.submaps || {}); L.push('  ' + JSON.stringify(k) + ': {', '   "cards": ' + idsJ(m.cards) + ',');
      if (!subs.length) L.push('   "submaps": {},'); else { L.push('   "submaps": {'); subs.forEach((x, j) => L.push('    ' + JSON.stringify(x) + ': ' + idsJ(m.submaps[x]) + (j < subs.length - 1 ? ',' : ''))); L.push('   },'); }
      L.push('   "special": ' + idsJ(m.special || []), '  }' + (i < ks.length - 1 ? ',' : '')); });
    L.push(' }', '}'); fs.writeFileSync(path.join(ROOT, 'canonical/map-pools.json'), L.join('\n') + '\n');
    const L2 = ['{', ' "_about": ' + JSON.stringify(K._about) + ',', ' "maps": {'], k2 = Object.keys(K.maps);
    k2.forEach((k, i) => L2.push('  ' + JSON.stringify(k) + ': {"yes": ' + idsJ(K.maps[k].yes || []) + ', "no": ' + idsJ(K.maps[k].no || []) + '}' + (i < k2.length - 1 ? ',' : ''))); L2.push(' }', '}');
    fs.writeFileSync(path.join(ROOT, 'canonical/map-picks.json'), L2.join('\n') + '\n');
  }
}

if (CMD === 'cards2') { // Whip Spider: Gash (⬆️ Bleed) is the Map 34 premiere, its second carrier's line moves with it
  const cards = J('canonical/cards.json'), c = cards.find(x => x.id === 'whip-spider');
  c.effects = { gash: 2, ambush: 2 }; c.levelBonus = { '3': { health: 2 }, '7': { skills: { gash: 3, ambush: 3 } }, '10': { attack: 1 } };
  c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + STAMP + ': Bleed -> Gash (⬆️ Bleed, the Map 34 premiere of SKDIST2): the strike that opens the wound on arrival, with Ambush.';
  if (APPLY) fs.writeFileSync(path.join(ROOT, 'canonical/cards.json'), asciiJson(cards));
}

if (CMD === 'newcards') { // the three sea cards (owner 12-05 01:43), unplaced: awaitingSource + unattainable, no list, pack or reward offers them
  const cards = J('canonical/cards.json'), tpl = cards.find(c => c.id === 'pincushion-urchin'); let nid = Math.max(...cards.map(c => c.numericId || 0));
  const base = (o) => { const c = JSON.parse(JSON.stringify(tpl)); delete c.art; delete c.source; delete c.creatorNote; delete c.levelBonus; delete c.levelSkills; delete c.pool;
    Object.assign(c, o, { numericId: ++nid, uuid: require('crypto').randomUUID(), awaitingSource: true, unattainable: true, locked: true });
    c.creatorNote = STAMP + ': new card (owner 12-05 01:43 "You design all. But the 3 new cards are in general - may not necessarily be assigned now."): unplaced, on no map list, pack or reward; ' + o.why; delete c.why; return c; };
  const N = [
    base({ id: 'collector-urchin', name: 'Collector Urchin', icon: '🌰', cost: 0, wait: 1, attack: 1, health: 4, species: ['Echinoderm'], animal: 'sea urchin', archetypes: ['Coastal', 'Ocean'], rarity: 'uncommon',
      effects: { tide: true, armor: 1 }, levelSkills: { '3': { thorns: 1 } },
      flavor: 'Never leaves the pool bare-headed: today a rock, tomorrow a clam shell, and if the tide takes the hat it walks home in a bottle cap.',
      why: 'Tripneustes, the collector urchin that holds rocks and shells over itself with its tube feet. Armor is the hat, Thorns the spines under it, Tide as in its pool.' }),
    base({ id: 'shingle-urchin', name: 'Shingle Urchin', icon: '🌰', cost: 1, wait: 1, attack: 1, health: 5, species: ['Echinoderm'], animal: 'sea urchin', archetypes: ['Coastal', 'Ocean'], rarity: 'uncommon',
      effects: { tide: true, anchor: true }, levelSkills: { '2': { armor: 1 } },
      flavor: 'Its flat spines lie like roof shingles, so the surf slides off and nothing pries it from the rock.',
      why: 'Colobocentrotus atratus, the shingle urchin of wave-battered shores. Anchor (nothing moves it), Armor learnt early (the tiled spines), Tide.' }),
    base({ id: 'royal-flush-sea-slug', name: 'Royal Flush Sea Slug', icon: '🐌', cost: 0, wait: 1, attack: 1, health: 3, species: ['Mollusc'], animal: 'sea slug', archetypes: ['Coastal', 'Ocean'], rarity: 'rare',
      effects: { tide: true, triggers: [{ on: 'onSpawn', do: 'drawCard', count: 1 }] }, levelSkills: { '3': { evasive: true } },
      flavor: 'Five frilled lobes, all of one suit: it flaps through the shallows and deals you a fresh hand.',
      why: 'Akera bullata, the bubble-shell sea slug that swims by flapping its lobes. Draw on arrival (the royal flush), Evasive learnt early (it flaps away), Tide.' }),
  ];
  console.log(N.map(c => c.id + ' ' + c.numericId).join(', ')); if (APPLY) { cards.push(...N); fs.writeFileSync(path.join(ROOT, 'canonical/cards.json'), asciiJson(cards)); }
}
