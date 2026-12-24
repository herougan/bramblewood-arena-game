#!/usr/bin/env node
// 2026-12-25 (package PUZZLE-CORE, owner 12-25 03:12: "Finish the puzzles too."): the first writer of canonical/puzzles.json, World 1's 43 puzzles
// (placements: docs/design/spread1-puzzles-2026-12-25.json; kinds and ramp: docs/design/puzzle1-2026-12-16.md sections 1-3). After this run the
// JSON is the canonical source (edit it, not this script); the script stays as the record of how the content was made:
//   look   glint spots by hand on each map's art (viewed with the map's fights drawn on), checked here for 44 px targets on a 390 x 460 phone
//          canvas and a 920 x 518 desktop one, clear of fights, spots and each other (bramblewood-puzzle.js lookFit);
//   who    the answer, a close-up crop by hand on its portrait, the names (the ramp: other tribes, the same tribe, then six names) from the map's
//          own card list first, then World 1's lists up to that map, picked by a hash of the puzzle id (no Math.random);
//   paths  a seeded generator: the answer's channels first (a random walk), then filler tiles and a scramble; par = the taps to the stored answer;
//   next   frozen boards by hand from the map's list (tests/puzzle-core-2026-12-25.js plays each one round on the engine);
//   drill  a set deck from the map's list against one of the map's fights (its deck, leader, fields and bramble), CPU level by the ramp.
//   node tools/puzzle/build_2026_12_25.js [--write]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), WRITE = process.argv.includes('--write');
const J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, PZ = require(path.join(ROOT, 'bramblewood-puzzle.js'));
const PLACE = J('docs/design/spread1-puzzles-2026-12-25.json').puzzles;
const CARDS = J('canonical/cards.json'), BYC = {}; CARDS.forEach(c=> BYC[c.id] = c);
const POOLS = J('canonical/map-pools.json').maps;
const hash = s=>{ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry = seed=>{ let a = seed >>> 0; return ()=>{ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const firstFight = id=>{ const m = G.CONQUEST_MAPS.find(x=> x.id === id); const f = m.nodes.filter(n=> n.kind !== 'tutorial' && n.kind !== 'raidboss'); return f[0].key; };
const kindOf = p=> p.kind;
const keyOf = p=> p.id + '-' + p.kind;

// ---- authored content (one entry a placement, by map id and kind)
// look glints: x, y in % of the map canvas (the space of the fights' positions, canonical/map-layouts.json); card: a creature's portrait as the
// sprite (a card of that map's list or World 1's), label: an object's name (ui.pz-thing-<thing>; icon: its fallback sprite); decoy: a glint that is
// not one of the finds (a tap on it costs a star).
const T = (thing, icon)=> ({label: 'ui.pz-thing-' + thing, icon}); // the label key sits whole in the JSON (tests/game-texts.js counts a quoted key as used)
const A = {
  'mf-look': {after: '1-1', teaches: ['thorns', 'inspiring'], tipFirst: true, glints: [[8, 14, {card: 'hedgerow-shrew'}], [56, 12, {card: 'cricket-drummer'}], [24, 92, {card: 'slow-worm'}]]},
  'mc-look': {teaches: ['flying'], glints: [[22, 38, T('egg', '🥚')], [55, 90, T('egg', '🥚')], [92, 32, T('egg', '🥚')]]},
  'm8-look': {teaches: ['nocturnal'], glints: [[10, 14, T('firefly', '✨')], [90, 50, T('firefly', '✨')], [20, 56, T('firefly', '✨')], [64, 52, Object.assign(T('coldlight', '🟢'), {decoy: true})]]},
  'mr-look': {teaches: ['taunt', 'armor'], glints: [[8, 14, {card: 'green-shield-bug'}], [34, 12, {card: 'banana-slug'}], [76, 90, {card: 'water-shrew'}], [92, 76, {card: 'amber-cicada'}]]},
  'my-look': {teaches: ['pickpocket'], glints: [[8, 10, T('key', '🔑')], [76, 10, T('ring', '💍')], [90, 48, T('coin', '🪙')], [40, 56, T('watch', '⌚')]]},
  'mpd-look': {after: '18-A-2', teaches: ['mirage'], glints: [[18, 40, T('bone', '🦴')], [70, 30, T('bone', '🦴')], [92, 88, T('bone', '🦴')], [24, 80, T('bone', '🦴')], [68, 72, T('bone', '🦴')],
    [38, 76, Object.assign(T('mirage', '🦴'), {decoy: true})], [72, 8, Object.assign(T('mirage', '🦴'), {decoy: true})]]},
  'mn-look': {teaches: ['illuminate'], glints: [[8, 86, T('coin', '🪙')], [36, 90, T('ring', '💍')], [56, 10, T('gem', '💎')], [90, 18, T('key', '🔑')], [60, 74, Object.assign(T('puddle', '💧'), {decoy: true})]]},
  'mfs-look': {teaches: ['frostbite', 'hibernate'], glints: [[90, 92, T('fish', '🐟')], [8, 90, T('feather', '🪶')], [88, 12, T('shell', '🐚')], [12, 12, T('mitten', '🧤')], [52, 68, Object.assign(T('icesun', '✨'), {decoy: true})]]},
  'mpc-look': {teaches: ['mountainClimber'], glints: [[8, 12, {card: 'horned-lizard'}], [92, 40, {card: 'frillneck-duelist'}], [22, 72, {card: 'collared-lizard-firekeeper'}], [88, 80, {card: 'chuckwalla-waterbearer'}], [30, 12, T('hat', '👒')]]},
  'mbc-look': {teaches: ['excavate'], glints: [[8, 12, {card: 'trilobite-fossil'}], [72, 20, {card: 'ammonite-fossil'}], [60, 50, {card: 'raptor-fossil'}], [92, 56, {card: 'sabretooth-fossil'}], [50, 92, {card: 'nautilus-drifter', alive: true}]]},
  'mbk-look': {teaches: ['salvage'], glints: [[8, 88, T('gear', '⚙️')], [90, 86, T('bolt', '🔩')], [92, 16, T('rope', '🪢')], [44, 10, T('wheel', '🛞')], [74, 62, T('gear', '⚙️')], [40, 68, Object.assign(T('puddle', '💧'), {decoy: true})]]},
  'm11-look': {teaches: ['ashRain'], glints: [[25, 10, T('ember', '🔥')], [85, 8, T('ember', '🔥')], [25, 62, T('ember', '🔥')], [72, 48, T('ember', '🔥')], [60, 92, T('coal', '⚫')], [88, 30, Object.assign(T('crystal', '🔺'), {decoy: true})]]},
  // who: crop = the close-up's centre in % of the portrait and its zoom (background-size %); mimic: a second lens (Map 33)
  'mq-who': {after: '1-A-2', teaches: ['nursing'], crop: [55, 30, 320]},
  'mu-who': {teaches: ['bleed', 'poison'], crop: [28, 33, 350]},
  'mk-who': {teaches: ['stealth'], crop: [52, 45, 450]},
  'm5-who': {teaches: ['evasive'], crop: [40, 17, 450]},
  'mv-who': {teaches: ['flying'], crop: [62, 78, 550]},
  'mtr-who': {teaches: ['regen'], crop: [45, 60, 500]},
  'mkf-who': {after: '70-2', teaches: ['mimic'], crop: [32, 60, 550], mimic: {card: 'cuttlefish-illusionist', crop: [50, 50, 550]}},
  'm3-who': {teaches: ['poison'], crop: [60, 72, 550]},
  // paths: skin, size, sources / goals, the ramp's tiles (rocks, tees, bridges, one-way), the par band the scramble must land in
  'mb-paths': {after: '2-1', teaches: ['tide'], skin: 'water', w: 4, h: 4, src: [[0, 1]], goals: [[3, 0], [3, 3]], rocks: 1, tees: true, par: [5, 8]},
  'm4-paths': {after: '8-1', teaches: ['illuminate'], skin: 'light', w: 5, h: 5, src: [[0, 0]], goals: [[4, 4]], rocks: 2, tees: false, par: [7, 11]},
  'm2-paths': {after: '4-1', teaches: ['ink', 'wave'], skin: 'water', w: 5, h: 5, src: [[2, 0]], goals: [[0, 4], [4, 4]], rocks: 3, tees: true, par: [9, 13]},
  'md-paths': {teaches: ['dry'], skin: 'water', w: 5, h: 5, src: [[0, 2]], goals: [[4, 0], [4, 4]], rocks: 3, tees: true, par: [9, 13]},
  'mtp-paths': {teaches: ['tide', 'regen'], skin: 'water', w: 6, h: 6, src: [[0, 0]], goals: [[5, 1], [5, 5], [0, 5]], rocks: 3, tees: true, cross: 1, par: [12, 18]},
  'mcq-paths': {after: '64-1', teaches: ['quarrying'], skin: 'rails', w: 6, h: 6, src: [[0, 1], [0, 4]], goals: [[5, 4], [5, 1]], rocks: 3, tees: false, cross: 1, oneway: 2, par: [12, 18]},
  'msf-paths': {teaches: ['blind'], skin: 'light', w: 6, h: 6, src: [[0, 0], [0, 5]], goals: [[5, 5], [5, 0]], rocks: 4, tees: true, cross: 1, oneway: 1, par: [12, 18]},
  'mfj-paths': {after: '72-1', teaches: ['brittle'], skin: 'ice', w: 6, h: 6, src: [[2, 0]], goals: [[0, 5], [5, 5]], rocks: 4, tees: true, cross: 1, oneway: 2, par: [12, 18]},
  // next: the frozen board (slots: 0 the middle, one a step; hp now; st: the unit's statuses; plays: cards played this round, in order),
  // event: what the round brings (Map 4: the storm's strike), ask: what to tap (units on a side that stand or take damage, a number, one of)
  'mp-next': {after: '2-A-3', teaches: ['wet', 'thunderstorm'], board: {A: [{id: 'duck-paddler', slot: 0, wait: 2}, {id: 'river-dolphin', slot: 1, wait: 2}],
    B: [{id: 'raft-spider', slot: 0, st: {water: 1}}, {id: 'lotus-frog', slot: 1, st: {water: 1}}, {id: 'water-vole', slot: -1, st: {water: 1}}, {id: 'beaver-builder', slot: 2}, {id: 'muskrat-reedgatherer', slot: 3, st: {water: 1}}],
    event: {kind: 'lightning', side: 'B', slot: 0, field: 'thunderstorm'}}, ask: {type: 'units', side: 'B', what: 'damaged'}},
  'mtg-next': {after: '25-3', teaches: ['twinStrike', 'arrow'], board: {A: [{id: 'gatling-hog', slot: 0, wait: 0}], B: [{id: 'cottontail', slot: 0, wait: 1}]}, ask: {type: 'number', side: 'B', what: 'brambleLoss', choices: [0, 1, 2, 3, 5]}},
  'ml-next': {teaches: ['thorns', 'recoil'], board: {A: [{id: 'quill-thorn-boar', slot: 0, wait: 0, hp: 7}], B: [{id: 'hedgehog-scout', slot: 0, wait: 0, hp: 9}]}, ask: {type: 'one', what: 'moreHealth', choices: ['A:0', 'B:0', 'tie']}},
  'mt-next': {after: '16-5', teaches: ['ambush', 'pack'], board: {A: [{id: 'woodland-caribou', slot: 0, wait: 0}, {id: 'bramblewood-lynx', slot: 1, wait: 0}], B: [{id: 'timber-wolf-pack', slot: 0, wait: 0, hp: 5}], plays: {B: [{id: 'timber-wolf-pack', slot: 1}]}}, ask: {type: 'units', side: 'B', what: 'standing'}},
  'mbs-next': {after: '65-2', teaches: ['puncture', 'embolden'], board: {A: [{id: 'woodpecker-sapper', slot: 0, wait: 0}, {id: 'golden-pheasant', slot: 1, wait: 0}], B: [{id: 'goose-sentry', slot: 0, wait: 1}], hq: {B: {shield: 1}}}, ask: {type: 'number', side: 'B', what: 'brambleLoss', choices: [0, 1, 2, 3, 4]}},
  'mdd-next': {after: '28-2', teaches: ['dart', 'web'], board: {A: [{id: 'trapdoor-spider', slot: 0, wait: 0}], B: [{id: 'inkcoat-jaguar', slot: 0, wait: 0, hp: 6}, {id: 'boar-rampager', slot: 1, wait: 0, hp: 3}], plays: {A: [{id: 'poison-dart-frog', slot: 1}]}}, ask: {type: 'units', side: 'B', what: 'standing'}},
  'm21-next': {after: '21-1', teaches: ['endurance'], board: {A: [{id: 'great-skua', slot: 0, wait: 0}, {id: 'alpine-swift', slot: 1, wait: 0}], B: [{id: 'bar-headed-goose-leader', slot: 0, wait: 1, hp: 3}, {id: 'cave-swiftlet', slot: 1, wait: 1, hp: 3}]}, ask: {type: 'units', side: 'B', what: 'standing'}},
  // drill: foe = a fight of the map (its deck, leader, bramble and fields); deck: the set deck (20 cards, DECK_SIZE); level 'ref': the road's
  // reference player level for the map; cpu by the ramp (1 on Maps 1-10, 2 after); byRound and keep: the second and third stars
  'mw-drill': {after: '5-2', teaches: ['ambush', 'gatorChannels'], foe: '5-5', deck: {'mudpuppy': 4, 'marsh-mallow-hare': 4, 'raft-spider': 4, 'fire-ant-raft': 4, 'planarian-splitter': 4}, cpu: 1, byRound: 8, keep: 'mudpuppy'},
  'mh-drill': {after: '12-1', teaches: ['stealth', 'graspingBriars'], foe: '12-6', deck: {'cunning-vixen': 4, 'roe-deer': 4, 'fawn-scout': 3, 'field-crow': 4, 'terrier-pup': 5}, cpu: 1, byRound: 8, keep: 'fawn-scout'},
  'm7-drill': {after: '10-1', teaches: ['awash', 'evasive'], foe: '10-9', deck: {'dolphin-knight': 2, 'sea-turtle-elder': 3, 'giant-clam': 3, 'tidefolk-harpooner': 3, 'conch-crawler': 3, 'crown-of-thorns-star': 3, 'riptide-eel': 3}, cpu: 2, byRound: 10, keep: 'sea-turtle-elder'},
  'mpd-drill': {after: '18-A-2', teaches: ['mirage', 'rage'], foe: '18-A-6', deck: {'dromedary': 3, 'fennec-fox': 3, 'pale-oryx': 3, 'horned-lizard': 3, 'barrel-cactus': 2, 'dune-jackal': 3, 'roadrunner-courier': 3}, cpu: 2, byRound: 10, keep: 'fennec-fox'},
  'msr-drill': {after: '63-1', teaches: ['oceanSwell', 'momentum'], foe: '63-7', deck: {'great-barracuda': 2, 'coral-reef-shark': 3, 'hammerhead-shark': 2, 'reef-manta-glider': 3, 'humpback-elder': 2, 'sea-turtle-elder': 3, 'electric-ray': 3, 'narwhal-lancer': 2}, cpu: 2, byRound: 9, keep: 'humpback-elder'},
  'mdv-drill': {after: '67-3', teaches: ['injured', 'wither'], foe: '67-6', deck: {'ravenous-wolverine': 3, 'ember-jackal': 3, 'bramblewood-macaque': 3, 'quill-volley': 3, 'porcupine-roller': 2, 'thorny-devil': 3, 'tarantula-hawk': 3}, cpu: 2, byRound: 9, keep: 'ember-jackal'},
  'mrf-drill': {after: '27-4', teaches: ['bulwark', 'fortify', 'counterattack'], foe: '27-7', deck: {'moat-snapper': 3, 'turtle-bastion': 2, 'great-gate': 2, 'shieldbearer-hound': 3, 'thornwood-palisade': 3, 'war-hound': 2, 'kamchatka-bear': 2, 'otter-riverguard': 3}, cpu: 2, byRound: 9, keep: 'great-gate'},
  'm11-drill': {after: '20-2', teaches: ['ashRain', 'huge'], foe: '20-9', deck: {'deep-cave-troll': 2, 'magma-titan': 2, 'rockslide-ram': 3, 'pumice-beetle': 3, 'ur-elk': 2, 'obsidian-scorpion': 3, 'berserker-boar': 3, 'stalactite-golem': 2}, cpu: 2, byRound: 10, keep: 'ur-elk'},
};
// rewards the placement file holds that are no longer pool cards (a fight pays them since SPREAD1's table), and the waiting Map 27, filled from
// the cards MAPRM2 (12-24) took off the lists: World-1-ready natural animals whose skills premiere by that map (decision PUZZLECORE-1)
const REWARD_FIX = {
  'mfs-look': {reward: 'frost-hare-sprinter', why: 'Steppe Saiga is now the reward of Map 38\'s fight 6 (The Frozen Crown); the Frost Hare Sprinter (Evasive, Frostbite: Map 22) left the lists on 12-24 (MAPRM2) and fits the floes'},
  'msr-drill': {reward: null, why: 'Sulfur Vent Crab is now the reward of Map 45\'s fight 5; no World-1-ready reef card is left in the pool (JUNIOR1 or a new card fills it)'},
  'mbs-next': {reward: 'meerkat-sentry', why: 'Trickster Fox waits (its swap premieres on Map 43); the Meerkat Sentry (Embolden: Map 27, Pack) left the lists on 12-24 (MAPRM2) and is this puzzle\'s own skill'},
  'mf-look': {reward: null, why: 'no pool card is legal on Map 1 (only Swarm, Foraging, Thorns, Inspiring, Diurnal and Slow have premiered); card idea 1, the Hedge Snail, waits on his design; Leaves until then'},
};

// ---- look: the fit of 44 px targets (same rule as the test)
const SPOTS = {}; // FEATURE_SPOTS' fixed positions, by map number
(()=>{ const s = B.src.slice(B.src.indexOf('const FEATURE_SPOTS = ['), B.src.indexOf('\n];', B.src.indexOf('const FEATURE_SPOTS = ['))); s.split('\n').forEach(l=>{ const p = l.match(/pos:\{x:\s*([\d.]+),\s*y:\s*([\d.]+)\}/), n = l.match(/mapNumber:(\d+)/); if(p && n) (SPOTS[n[1]] = SPOTS[n[1]] || []).push({x: +p[1], y: +p[2]}); }); })();
const LAYOUT = J('canonical/map-layouts.json').maps;
function lookIssues(mapId, mapNo, glints){
  const obst = Object.entries(LAYOUT[mapId] || {}).filter(([, v])=> Number.isFinite(v.x)).map(([k, v])=> ({k, x: v.x, y: v.y})).concat((SPOTS[mapNo] || []).map(v=> ({k: 'spot', x: v.x, y: v.y})));
  return PZ.lookFit(glints, obst);
}

// ---- who: the names
const NOT_CREATURE = new Set(['Plant', 'Fungi', 'Elemental', 'Undead']);
const sp = id=> ((BYC[id] || {}).species || ['-'])[0];
const mainIds = G.CONQUEST_MAPS.filter(m=> !m.sub && G.mapNumberOf(m.id) != null).map(m=> m.id);
const listUpTo = n=> mainIds.filter(id=> G.mapNumberOf(id) <= n).flatMap(id=> (POOLS[id] || {}).cards || []);
function names(p, answer){
  const n = p.map <= 10 ? 3 : p.map <= 20 ? 3 : 5, same = p.map > 10;
  const ok = id=> BYC[id] && id !== answer && !NOT_CREATURE.has(sp(id)) && !BYC[id].easterEgg && BYC[id].name !== BYC[answer].name;
  const order = ids=> [...new Set(ids)].filter(ok).sort((a, b)=> hash(p.id + a) - hash(p.id + b));
  const own = order((POOLS[p.mapId] || {}).cards || []), wide = order(listUpTo(p.map));
  let pick;
  if(!same){ const seen = new Set([sp(answer)]); pick = own.filter(id=>{ if(seen.has(sp(id))) return false; seen.add(sp(id)); return true; }).slice(0, n); }
  else { const tribe = id=> sp(id) === sp(answer); pick = own.filter(tribe).concat(wide.filter(tribe)).filter((x, i, a)=> a.indexOf(x) === i).slice(0, n); }
  if(pick.length < n) pick = pick.concat(own.filter(id=> !pick.includes(id))).slice(0, n);
  return pick;
}

// ---- paths: a seeded layout
const DRr = [-1, 0, 1, 0], DCc = [0, 1, 0, -1];
const SHAPE = {I: [0, 2], L: [0, 1], T: [1, 2, 3], X: [0, 1, 2, 3]};
function rotFor(letter, sides){ const want = [...sides].sort().join(); for(let r = 0; r < 4; r++){ if(SHAPE[letter].map(s=> (s + r) % 4).sort().join() === want) return r; } return -1; }
function shapeOf(sides){ const s = [...new Set(sides)].sort(); if(s.length === 2) return Math.abs(s[0] - s[1]) === 2 ? 'I' : 'L'; return s.length === 3 ? 'T' : 'X'; }
function inward(r, c, w, h){ return r === 0 ? 2 : r === h - 1 ? 0 : c === 0 ? 1 : 3; } // a border cell's side that faces the board
function makePaths(key, spec){
  for(let attempt = 0; attempt < 4000; attempt++){
    const rnd = mulberry(hash(key) + attempt * 7919), w = spec.w, h = spec.h, cell = {}, K = (r, c)=> r + ',' + c;
    const fixed = {}; spec.src.forEach(([r, c])=> fixed[K(r, c)] = {t: 'S', r: (inward(r, c, w, h) + 2) % 4}); spec.goals.forEach(([r, c])=> fixed[K(r, c)] = {t: 'G', r: (inward(r, c, w, h) + 2) % 4});
    // S opens S (2) at turn 0, G opens N (0): a border tile facing in at side d has turn (d - 2) for S, d for G
    spec.src.forEach(([r, c])=>{ fixed[K(r, c)].r = (inward(r, c, w, h) - 2 + 4) % 4; }); spec.goals.forEach(([r, c])=>{ fixed[K(r, c)].r = inward(r, c, w, h); });
    const sides = {}, add = (k, d)=> (sides[k] = sides[k] || []).push(d), crossAt = new Set(), oneway = {};
    let crosses = 0;
    // walk from a start cell (entered from side d0) to the goal's inner neighbour, a random self-avoiding walk with a bias to the target
    const walk = (sr, sc, d0, tr, tc, td)=>{
      for(let tries = 0; tries < 60; tries++){
        const path = [[sr, sc, d0]], used = new Set([K(sr, sc)]); let r = sr, c = sc, ok = false;
        for(let step = 0; step < w * h * 2; step++){
          if(r === tr && c === tc){ ok = true; break; }
          const opts = [0, 1, 2, 3].map(d=> [d, r + DRr[d], c + DCc[d]]).filter(([d, nr, nc])=> nr >= 0 && nc >= 0 && nr < h && nc < w && !fixed[K(nr, nc)] && !used.has(K(nr, nc)) && !rock.has(K(nr, nc))
            && (!sides[K(nr, nc)] || (spec.cross && sides[K(nr, nc)].length === 2 && shapeOf(sides[K(nr, nc)]) === 'I' && sides[K(nr, nc)][0] % 2 !== d % 2 && !crossAt.has(K(nr, nc)))));
          if(!opts.length) break;
          opts.sort((a, b)=> (Math.abs(a[1] - tr) + Math.abs(a[2] - tc)) - (Math.abs(b[1] - tr) + Math.abs(b[2] - tc)));
          const [d, nr, nc] = rnd() < 0.55 ? opts[0] : opts[Math.floor(rnd() * opts.length)];
          if(sides[K(nr, nc)]){ // a crossing: go straight over
            const fr = nr + DRr[d], fc = nc + DCc[d]; if(fr < 0 || fc < 0 || fr >= h || fc >= w || fixed[K(fr, fc)] || used.has(K(fr, fc)) || sides[K(fr, fc)] || rock.has(K(fr, fc))) continue;
            path.push([nr, nc, (d + 2) % 4, 'x']); used.add(K(nr, nc)); r = fr; c = fc; path.push([fr, fc, (d + 2) % 4]); used.add(K(fr, fc)); continue; }
          path.push([nr, nc, (d + 2) % 4]); used.add(K(nr, nc)); r = nr; c = nc;
        }
        if(ok) return path;
      }
      return null;
    };
    const rock = new Set();
    let bad = false; const flows = [];
    spec.goals.forEach(([gr, gc], gi)=>{ if(bad) return;
      const gd = inward(gr, gc, w, h), tr = gr + DRr[gd], tc = gc + DCc[gd];
      // the first goal: from a source; later goals: a branch off a path tile (a tee) or another source
      let start;
      const si = Math.min(gi, spec.src.length - 1);
      if(gi < spec.src.length){ const [sr, sc] = spec.src[si], sd = inward(sr, sc, w, h); start = [sr + DRr[sd], sc + DCc[sd], (sd + 2) % 4]; }
      else { const cands = flows.flat().filter(([r, c, , x])=> !x && sides[K(r, c)] && sides[K(r, c)].length === 2 && spec.tees);
        if(!cands.length){ bad = true; return; } const [br, bc] = cands[Math.floor(rnd() * cands.length)];
        const out = [0, 1, 2, 3].filter(d=> !sides[K(br, bc)].includes(d)).map(d=> [d, br + DRr[d], bc + DCc[d]]).filter(([d, nr, nc])=> nr >= 0 && nc >= 0 && nr < h && nc < w && !fixed[K(nr, nc)] && !sides[K(nr, nc)]);
        if(!out.length){ bad = true; return; } const [d, nr, nc] = out[Math.floor(rnd() * out.length)]; add(K(br, bc), d); start = [nr, nc, (d + 2) % 4]; }
      const p = walk(start[0], start[1], start[2], tr, tc, gd); if(!p){ bad = true; return; }
      p.forEach(([r, c, inSide, x], i)=>{ const next = p[i + 1]; let out;
        if(next){ const dd = [0, 1, 2, 3].find(d=> r + DRr[d] === next[0] && c + DCc[d] === next[1]); out = dd; } else out = (gd + 2) % 4;
        if(x){ crossAt.add(K(r, c)); crosses++; add(K(r, c), inSide); add(K(r, c), out); return; }
        add(K(r, c), inSide); add(K(r, c), out); });
      flows.push(p);
    });
    if(bad || (spec.cross && crosses < spec.cross)) continue;
    // the answer's tiles
    const tiles = [], solution = [];
    for(let r = 0; r < h; r++){ tiles.push([]); for(let c = 0; c < w; c++){ const k = K(r, c);
      if(fixed[k]){ tiles[r].push(fixed[k].t + fixed[k].r); continue; }
      if(crossAt.has(k)){ tiles[r].push('B0'); continue; }
      if(sides[k]){ const s = [...new Set(sides[k])], L = shapeOf(s); if(L === 'X' || (L === 'T' && !spec.tees)){ tiles[r].push('?'); continue; } tiles[r].push(L + rotFor(L, s)); continue; }
      tiles[r].push(null); } }
    if(tiles.some(row=> row.includes('?'))) continue;
    // one-way tiles: straight answer tiles along a single flow, pointed with it
    if(spec.oneway){ const straight = flows.flatMap(p=> p.map(([r, c, inSide], i)=> ({r, c, inSide, i, p})).filter(o=> o.i > 0 && o.i < o.p.length - 1 && /^I/.test(tiles[o.r][o.c]) && new Set(sides[K(o.r, o.c)]).size === 2));
      for(let n = 0; n < spec.oneway && straight.length; n++){ const o = straight.splice(Math.floor(rnd() * straight.length), 1)[0]; tiles[o.r][o.c] = 'O' + o.inSide; oneway[K(o.r, o.c)] = 1; } }
    // filler: rocks first, then straights, corners (and tees on the later maps)
    const free = []; for(let r = 0; r < h; r++) for(let c = 0; c < w; c++) if(tiles[r][c] === null) free.push([r, c]);
    for(let n = 0; n < spec.rocks && free.length; n++){ const [r, c] = free.splice(Math.floor(rnd() * free.length), 1)[0]; tiles[r][c] = '#0'; }
    free.forEach(([r, c])=>{ const L = spec.tees && rnd() < 0.2 ? 'T' : rnd() < 0.5 ? 'I' : 'L'; tiles[r][c] = L + Math.floor(rnd() * 4); });
    // the answer = the turns of the answer's tiles; the start = every turnable tile scrambled
    for(let r = 0; r < h; r++) for(let c = 0; c < w; c++){ const t = tiles[r][c]; if(sides[K(r, c)] && PZ.paths.turnable(t[0])) solution.push([r, c, Number(t[1])]); }
    const start = tiles.map(row=> row.map(t=> PZ.paths.turnable(t[0]) ? t[0] + Math.floor(rnd() * 4) : t));
    const layout = {tiles: start.map(row=> row.join(' '))}, sol = {tiles: tiles.map(row=> row.join(' '))};
    if(!PZ.paths.solved(sol, PZ.paths.startRots(sol))) continue; // the answer must flow
    if(PZ.paths.solved(layout, PZ.paths.startRots(layout))) continue; // never solved at the start
    const par = PZ.paths.tapsTo(layout, solution); if(par < spec.par[0] || par > spec.par[1]) continue;
    if(!PZ.paths.solved(layout, PZ.paths.applyTurns(layout, solution))) continue;
    return {skin: spec.skin, w, h, tiles: layout.tiles, solution, par, seed: hash(key) + attempt * 7919};
  }
  throw new Error('paths: no layout for ' + key);
}

// ---- build
const issues = [], out = [];
PLACE.forEach(pl=>{
  const k = keyOf(pl), a = A[k]; if(!a) throw new Error('no content for ' + k);
  const id = 'w1-' + pl.id + '-' + pl.kind, fix = REWARD_FIX[k];
  const reward = fix ? fix.reward : pl.rewardId, why = fix ? fix.why : (pl.note || null);
  const p = {id, map: pl.map, mapId: pl.id, side: !!pl.side, kind: pl.kind, after: a.after || firstFight(pl.id), teaches: a.teaches || [],
    reward: reward || null, rewardRarity: reward ? BYC[reward].rarity : null, rewardNote: why || null,
    title: `ui.pz-${pl.id}-${pl.kind}`, line: `ui.pz-${pl.id}-${pl.kind}-q`, tip: `ui.pz-${pl.id}-${pl.kind}-tip`, content: null};
  if(pl.kind === 'look'){ const glints = a.glints.map(([x, y, o])=> Object.assign({x, y}, o)); issues.push(...lookIssues(pl.id, pl.side ? null : pl.map, glints).map(s=> k + ' ' + s));
    p.content = {art: 'art/maps/' + (pl.id === 'mn' ? 'm4' : pl.id) + '.png', glints}; if(a.tipFirst) p.content.tipFirst = true; }
  if(pl.kind === 'who'){ const ans = pl.rewardId, nm = names(p, ans); if(a.mimic && !nm.includes(a.mimic.card)) nm[nm.length - 1] = a.mimic.card;
    const shown = [ans].concat(nm).sort((x, y)=> hash(id + '#' + x) - hash(id + '#' + y));
    p.content = {answer: ans, clues: ['closeup', 'words', 'skills'], crop: {x: a.crop[0], y: a.crop[1], zoom: a.crop[2]}, names: shown};
    if(a.mimic) p.content.mimic = {card: a.mimic.card, crop: {x: a.mimic.crop[0], y: a.mimic.crop[1], zoom: a.mimic.crop[2]}}; }
  if(pl.kind === 'paths') p.content = makePaths(id, a);
  if(pl.kind === 'next') p.content = {board: Object.assign({round: 2}, a.board), ask: a.ask}; // round 2: the storm and every round-start effect play (the engine skips them on round 1)
  if(pl.kind === 'drill'){ const m = G.CONQUEST_MAPS.find(x=> x.id === pl.id), f = m.nodes.find(n=> n.key === a.foe), MF = J('canonical/map-fields.json').maps[pl.id].fights[a.foe] || {};
    p.content = {foe: a.foe, fields: MF.fields || [], deck: a.deck, level: 'ref', cpu: a.cpu, seed: hash(id) % 100000, byRound: a.byRound, keep: a.keep}; }
  out.push(p);
});
const doc = {_about: 'World 1 puzzles (package PUZZLE-CORE 2026-12-25; design docs/design/puzzle1-2026-12-16.md, placements docs/design/spread1-puzzles-2026-12-25.json, API docs/design/puzzle-core-2026-12-25.md). The canonical source: edit here. First written by tools/puzzle/build_2026_12_25.js. Read by bramblewood-puzzle.js (the page: __PUZZLES__). Texts are TX keys (bramblewood-texts.js); a riddle\'s words are the card\'s own flavour line.',
  v: 1, world: 1,
  kinds: {
    look: {name: 'ui.pz-kind-look', how: 'ui.pz-how-look', icon: '🔍', stars: 'every find solves; 3 stars, one less a decoy tapped (1 at least)', content: 'art (the map picture), glints [{x, y} in % of the map canvas, card (portrait sprite) or label (TX key) + icon, decoy}]'},
    who: {name: 'ui.pz-kind-who', how: 'ui.pz-how-who', icon: '🦉', stars: 'the right name solves; 4 - clues shown - wrong names (1 at least)', content: 'answer, clues (in order), crop {x, y, zoom} of the answer\'s portrait, names (shown order), mimic (a second lens)'},
    paths: {name: 'ui.pz-kind-paths', how: 'ui.pz-how-paths', icon: '🧩', stars: 'the flow reaching every goal solves; 3 at par taps or fewer, 2 within twice par, else 1', content: 'skin, w, h, tiles (start; letter + quarter turns: I L T X B O # S G), solution [row, col, turns], par (taps to the solution)'},
    next: {name: 'ui.pz-kind-next', how: 'ui.pz-how-next', icon: '🔮', stars: 'the engine\'s answer solves (BramblewoodPuzzle.nextAnswer, never stored); 3 on the first try, 2 on the second, else 1', content: 'board {round, A, B: [{id, slot, hp, wait, st}], plays, hq, event}, ask {type units / number / one, side, what, choices}'},
    drill: {name: 'ui.pz-kind-drill', how: 'ui.pz-how-drill', icon: '🎖️', stars: 'a win solves; +1 a win by byRound, +1 with keep alive', content: 'foe (a fight of the map: its name, deck, leader, bramble, read from the map data), fields (that fight\'s), deck (the set deck), level (ref: the road\'s reference level), cpu, seed, byRound, keep'}},
  puzzles: out};
console.log('puzzles', out.length, '| look issues', issues.length); issues.forEach(s=> console.log('  ' + s));
out.filter(p=> p.kind === 'paths').forEach(p=> console.log('  paths', p.id, p.content.w + 'x' + p.content.h, 'par', p.content.par, p.content.tiles.join(' / ')));
out.filter(p=> p.kind === 'who').forEach(p=> console.log('  who', p.id, p.content.names.map(id=> id + '(' + sp(id) + ')').join(', ')));
if(WRITE){ fs.writeFileSync(path.join(ROOT, 'canonical/puzzles.json'), JSON.stringify(doc, null, 1) + '\n'); console.log('wrote canonical/puzzles.json'); }
module.exports = {doc, lookIssues};
