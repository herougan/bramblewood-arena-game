#!/usr/bin/env node
// 2026-12-05 (package BIOME2-B, owner BIOME2-1/2/3 a at 21:17 "your biome changes - im all for" + 21:15 "add an ice submap"): the map structure of
// docs/design/biome2-2026-12-05.md. Road Maps 34-36 become Waterfall Gorge (mwg), Bamboo Forest (mbb), Jungle River (mjr); the Glimmer Depths (mn),
// the Deep Dark (mjd, raid gate kept) and the Long Burrow (mlb, endless) are side maps of Caves & Alcoves (m4) again; the Ice Hollow (mi) grows
// 4 -> 7 fights; the Ice Floes (mif) is a new side map off Wolfsbane Tundra (m6). Map lists, card sources, deck swaps on the maps that lost a card.
// Run once on a clean tree: node tools/biome2b_2026_12_05.js   (git checkout to retry). Follow-ups are in docs/design/biome2-2026-12-05.md.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); process.chdir(ROOT);
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const STAMP = '2026-12-05 (BIOME2-B)';
const LB = require('./lib_bramble.js'), G = LB.G, D = LB.CARD_DEFS_BASELINE;
let app = fs.readFileSync('arena_app.js', 'utf8');
const rep = (a, b, all) => { if (!app.includes(a)) throw new Error('missing: ' + a.slice(0, 80)); app = all ? app.split(a).join(b) : app.replace(a, () => b); };

// ---------------------------------------------------------------- the lists
const NEW = {
  mwg: ['platypus-spur', 'river-mink', 'signal-crayfish', 'box-turtle', 'snapstick-turtle', 'muskrat-lodgekeeper', 'pearl-mussel-anchorer', 'fruit-bat', 'whip-spider', 'oilbird'],
  mbb: ['badger-sapper', 'muntjac-barker', 'boar-rampager', 'porcupine-roller', 'tusked-vanguard', 'woodland-brawler'],
  mjr: ['hoatzin', 'piranha-shoal', 'anaconda-coil', 'tapir', 'voltaic-eel', 'cave-swiftlet', 'vampire-bat-nurse', 'glass-frog'],
};
const FLOES = ['walrus-icebreaker', 'polar-bear', 'ringed-seal', 'beluga', 'arctic-tern', 'ice-petrel', 'harp-seal-pup', 'narwhal-lancer', 'harbor-seal', 'snow-owl-sentinel'];
const pools = J('canonical/map-pools.json'), P = pools.maps, picks = J('canonical/map-picks.json');
const take = (map, ids) => { ids.forEach(id => { const i = P[map].cards.indexOf(id); if (i < 0) throw new Error(map + ' lacks ' + id); P[map].cards.splice(i, 1); }); };
take('m2', ['snapstick-turtle', 'muskrat-lodgekeeper']); take('m5', ['river-mink']); take('m21', ['pearl-mussel-anchorer']); take('mk', ['voltaic-eel']);
const mn = P.mn, mjd = P.mjd, mlb = P.mlb;
mn.cards = mn.cards.filter(x => !['fruit-bat', 'whip-spider'].includes(x));
mjd.cards = mjd.cards.filter(x => x !== 'cave-swiftlet');
mlb.cards = mlb.cards.filter(x => !['oilbird', 'badger-sapper', 'vampire-bat-nurse'].includes(x));
P.m4.submaps = { mn: mn.cards, mjd: mjd.cards, mlb: mlb.cards };
P.m4.special = [...new Set(P.m4.special.concat(mlb.special))]; // the Long Burrow's Naked Mole-rat Digger (Excavate) stays on a list
P.m6.submaps = Object.assign({}, P.m6.submaps, { mif: FLOES });
const maps = {};
Object.keys(P).forEach(k => { if (k === 'mn' || k === 'mlb') return; if (k === 'mjd') { Object.keys(NEW).forEach(n => { maps[n] = { cards: NEW[n], submaps: {}, special: [] }; }); return; } maps[k] = P[k]; });
pools.maps = maps;
pools._changes.push(`${STAMP} (owner BIOME2-1/2/3 a): Maps 34-36 are Waterfall Gorge (mwg), Bamboo Forest (mbb) and Jungle River (mjr) with the plan's lists from today's cards; the Glimmer Depths, the Deep Dark and the Long Burrow are side maps of Caves & Alcoves (m4); the Ice Floes (mif) is a side map of Wolfsbane Tundra (m6). Moved: snapstick-turtle and muskrat-lodgekeeper (m2), river-mink (m5), pearl-mussel-anchorer (m21), voltaic-eel (mk), fruit-bat and whip-spider (mn), cave-swiftlet (mjd), oilbird, badger-sapper and vampire-bat-nurse (mlb).`);
const idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';
(function writePools(d) { const L = ['{', ' "_about": ' + JSON.stringify(d._about) + ',', ' "_changes": [', d._changes.map(c => '  ' + JSON.stringify(c)).join(',\n'), ' ],', ' "maps": {'];
  const ks = Object.keys(d.maps);
  ks.forEach((k, i) => { const m = d.maps[k], subs = Object.keys(m.submaps || {}); L.push('  ' + JSON.stringify(k) + ': {', '   "cards": ' + idsJ(m.cards) + ',');
    if (!subs.length) L.push('   "submaps": {},'); else { L.push('   "submaps": {'); subs.forEach((x, j) => L.push('    ' + JSON.stringify(x) + ': ' + idsJ(m.submaps[x]) + (j < subs.length - 1 ? ',' : ''))); L.push('   },'); }
    L.push('   "special": ' + idsJ(m.special || []), '  }' + (i < ks.length - 1 ? ',' : '')); });
  L.push(' }', '}'); fs.writeFileSync('canonical/map-pools.json', L.join('\n') + '\n'); })(pools);
// the owner's Map cards picks follow the lists
picks.maps.mn = { yes: mn.cards.slice(), no: [] };
Object.entries(NEW).forEach(([k, l]) => { picks.maps[k] = { yes: l.slice(), no: [] }; }); picks.maps.mif = { yes: FLOES.slice(), no: [] };
['m2', 'm5', 'm21', 'mk'].forEach(k => { if (picks.maps[k]) { picks.maps[k].yes = picks.maps[k].yes.filter(x => P[k].cards.includes(x)); } });
{ const L = ['{', ' "_about": ' + JSON.stringify(picks._about) + ',', ' "maps": {'], ks = Object.keys(picks.maps);
  ks.forEach((k, i) => L.push('  ' + JSON.stringify(k) + ': {"yes": ' + idsJ(picks.maps[k].yes || []) + ', "no": ' + idsJ(picks.maps[k].no || []) + '}' + (i < ks.length - 1 ? ',' : ''))); L.push(' }', '}'); fs.writeFileSync('canonical/map-picks.json', L.join('\n') + '\n'); }

// ---------------------------------------------------------------- the nodes of the new maps
const q = s => JSON.stringify(s);
function node(key, kind, name, icon, leaders, deck, showcase, requires, extra) {
  return `      { key:${q(key)}, kind:${q(kind)}, name:${q(name)}, icon:${q(icon)}, shieldOverride:0, leaders:${q(leaders)}, showcase:${q(showcase)}, deck:${q(deck)}${extra || ''}, requires:${q(requires)}${kind === 'boss' ? ', grantsItem:true' : ''} },`;
}
function nodesText(prefix, rows) { return rows.map((r, i) => node(`${prefix}-${i + 1}`, r[0], r[1], r[2], r[3], r[4], r[5], i ? [`${prefix}-${i}`] : [], r[6])).join('\n'); }
const GORGE = [
  ['skirmish', 'Spray Ledge', '💦', ['river-mink'], { 'signal-crayfish': 4, 'snapstick-turtle': 4, 'box-turtle': 3, 'platypus-spur': 3, 'fruit-bat': 2 }, 'signal-crayfish'],
  ['skirmish', 'Crayfish Run', '🦞', ['muskrat-lodgekeeper'], { 'signal-crayfish': 4, 'platypus-spur': 4, 'snapstick-turtle': 3, 'oilbird': 3, 'box-turtle': 2 }, 'platypus-spur'],
  ['skirmish', 'Slick Stones', '🪨', ['whip-spider'], { 'box-turtle': 4, 'snapstick-turtle': 3, 'fruit-bat': 4, 'oilbird': 3, 'platypus-spur': 2 }, 'fruit-bat'],
  ['elite', 'The Bat Mouth', '🦇', ['oilbird'], { 'fruit-bat': 4, 'whip-spider': 4, 'river-mink': 3, 'signal-crayfish': 2, 'muskrat-lodgekeeper': 2, 'box-turtle': 2 }, 'fruit-bat'],
  ['skirmish', 'Mussel Beds', '🦪', ['pearl-mussel-anchorer'], { 'river-mink': 4, 'platypus-spur': 3, 'signal-crayfish': 3, 'snapstick-turtle': 3, 'oilbird': 2, 'box-turtle': 2 }, 'river-mink'],
  ['elite', 'The Plunge Pool', '🌊', ['muskrat-lodgekeeper'], { 'muskrat-lodgekeeper': 3, 'river-mink': 4, 'whip-spider': 3, 'oilbird': 3, 'platypus-spur': 2, 'box-turtle': 2 }, 'river-mink'],
  ['boss', 'The Gorge Warden', '👑', ['pearl-mussel-anchorer'], { 'muskrat-lodgekeeper': 3, 'river-mink': 4, 'whip-spider': 3, 'oilbird': 2, 'snapstick-turtle': 3, 'signal-crayfish': 2 }, 'pearl-mussel-anchorer'],
];
const BAMBOO = [
  ['skirmish', 'Stem Thicket', '🎋', ['muntjac-barker'], { 'porcupine-roller': 5, 'badger-sapper': 5, 'boar-rampager': 3, 'tusked-vanguard': 3 }, 'porcupine-roller'],
  ['skirmish', 'Quill Path', '🐾', ['woodland-brawler'], { 'badger-sapper': 4, 'porcupine-roller': 4, 'muntjac-barker': 4, 'boar-rampager': 2, 'tusked-vanguard': 2 }, 'badger-sapper'],
  ['skirmish', 'Mist in the Stalks', '🌫️', ['tusked-vanguard'], { 'porcupine-roller': 5, 'muntjac-barker': 5, 'badger-sapper': 3, 'boar-rampager': 3 }, 'muntjac-barker'],
  ['elite', 'Boar Wallow', '🐗', ['boar-rampager'], { 'boar-rampager': 3, 'tusked-vanguard': 3, 'porcupine-roller': 4, 'badger-sapper': 3, 'muntjac-barker': 3 }, 'boar-rampager'],
  ['skirmish', 'Sett Under the Roots', '🦡', ['badger-sapper'], { 'badger-sapper': 5, 'porcupine-roller': 4, 'muntjac-barker': 4, 'tusked-vanguard': 2 }, 'badger-sapper'],
  ['elite', 'The Quill Wall', '🦔', ['porcupine-roller'], { 'porcupine-roller': 5, 'badger-sapper': 3, 'boar-rampager': 2, 'tusked-vanguard': 2, 'muntjac-barker': 3 }, 'porcupine-roller'],
  ['boss', 'The Bamboo Brawler', '👑', ['woodland-brawler'], { 'boar-rampager': 3, 'tusked-vanguard': 3, 'badger-sapper': 4, 'muntjac-barker': 4, 'porcupine-roller': 3 }, 'woodland-brawler'],
];
const JUNGLE = [
  ['skirmish', 'Hoatzin Bank', '🐦', ['tapir'], { 'hoatzin': 4, 'glass-frog': 5, 'cave-swiftlet': 5, 'piranha-shoal': 2 }, 'hoatzin'],
  ['skirmish', 'Piranha Shallows', '🐟', ['anaconda-coil'], { 'piranha-shoal': 4, 'glass-frog': 4, 'hoatzin': 3, 'vampire-bat-nurse': 3, 'cave-swiftlet': 2 }, 'piranha-shoal'],
  ['skirmish', 'Muddy Bend', '🐊', ['voltaic-eel'], { 'tapir': 4, 'glass-frog': 4, 'hoatzin': 4, 'piranha-shoal': 4 }, 'tapir'],
  ['elite', 'The Swiftlet Cave', '🦇', ['vampire-bat-nurse'], { 'vampire-bat-nurse': 3, 'cave-swiftlet': 5, 'hoatzin': 3, 'piranha-shoal': 3, 'glass-frog': 2, 'tapir': 1 }, 'cave-swiftlet'],
  ['skirmish', 'Tapir Ford', '🦛', ['vampire-bat-nurse'], { 'tapir': 4, 'glass-frog': 4, 'piranha-shoal': 3, 'cave-swiftlet': 3, 'hoatzin': 2 }, 'tapir'],
  ['elite', 'The Eel Pool', '⚡', ['voltaic-eel'], { 'voltaic-eel': 3, 'piranha-shoal': 4, 'glass-frog': 4, 'tapir': 2, 'vampire-bat-nurse': 2, 'hoatzin': 2 }, 'voltaic-eel'],
  ['boss', 'The Old Coil', '👑', ['anaconda-coil'], { 'voltaic-eel': 3, 'tapir': 3, 'piranha-shoal': 4, 'glass-frog': 4, 'hoatzin': 3 }, 'anaconda-coil'],
];
const FLOE = [
  ['skirmish', 'Open Lead', '🧊', ['snow-owl-sentinel'], { 'harp-seal-pup': 5, 'narwhal-lancer': 5, 'harbor-seal': 4, 'ringed-seal': 2 }, 'harp-seal-pup', ', rules:{wind:"windy"}'],
  ['skirmish', 'Seal Hole', '🦭', ['ringed-seal'], { 'harbor-seal': 5, 'harp-seal-pup': 5, 'narwhal-lancer': 4, 'ice-petrel': 2 }, 'harbor-seal', ', rules:{hail:1}'],
  ['elite', 'The Haul-out', '🦭', ['walrus-icebreaker'], { 'narwhal-lancer': 5, 'harbor-seal': 5, 'harp-seal-pup': 4, 'arctic-tern': 2 }, 'narwhal-lancer', ', rules:{slippery:30}'],
  ['elite', 'Narwhal Pod', '🐋', ['beluga'], { 'harp-seal-pup': 5, 'narwhal-lancer': 4, 'harbor-seal': 4, 'ice-petrel': 2, 'ringed-seal': 1 }, 'narwhal-lancer', ', rules:{wind:"windy",hail:1}'],
  ['boss', 'The Floe Hunter', '👑', ['polar-bear'], { 'harbor-seal': 5, 'narwhal-lancer': 5, 'harp-seal-pup': 3, 'ringed-seal': 1, 'arctic-tern': 1, 'ice-petrel': 1 }, 'polar-bear', ', rules:{wind:"gale",slippery:50}'],
];
const MAPS_TEXT = `  // 2026-12-05 (package BIOME2-B, owner BIOME2-1 a): the river down from the caves, Maps 34-36 (was the Glimmer Depths, the Long Burrow, the Deep Dark; those are side maps of Caves & Alcoves again). Decks from the map's own list (BIOME2 section 2), no Enemy levels; fights by the FIELD3 rules (canonical/map-fields.json). Art: borrowed (MAP_ART_ALIAS / ART19_REUSE) until the art step.
  { id:"mwg", unlockAfter:"m4", mapField:{permaTide:true, rapids:true}, name:"Waterfall Gorge", icon:"💧", blurb:"A river drops through a limestone gorge below the caves — spray, slick stones and crayfish under every ledge.", sequential:true,
    nodes: [
${nodesText('34', GORGE)}
    ]},
  { id:"mbb", unlockAfter:"mwg", mapField:{undergrowth:true}, name:"Bamboo Forest", icon:"🎋", blurb:"Green-gold light through the stems, mist between them — the rattle of quills and a badger who knows every tunnel.", sequential:true,
    nodes: [
${nodesText('35', BAMBOO)}
    ]},
  { id:"mjr", unlockAfter:"mbb", mapField:{field:"rain"}, name:"Jungle River", icon:"🌴", blurb:"A wide brown river under a hot, hazy sky — a storm builds over it, and everything in it bites.", sequential:true,
    nodes: [
${nodesText('36', JUNGLE)}
    ]},
`;
const FLOES_TEXT = `  // 2026-12-05 (package BIOME2-B, owner 21:15 "add an ice submap"): the Ice Floes, a side map off Wolfsbane Tundra: pack ice with leads of open water. Opens after the Tundra's first fight. Art: the Tundra's (MAP_ART_ALIAS).
  { id:"mif", sub:true, parent:"m6", entry:{x:70, y:58, after:"17-1", label:"The Ice Floes"}, mapField:{field:"frozen"}, name:"The Ice Floes", icon:"🦭", blurb:"Pack ice drifting on black water — walruses on the floes, narwhals in the leads and a bear that waits at every edge.", sequential:true,
    nodes: [
${nodesText('22-A', FLOE)}
    ]},
`;

// ---------------------------------------------------------------- CONQUEST_MAPS
rep('  { id:"mn", unlockAfter:"m4", mapField:', MAPS_TEXT + `  // ${STAMP}: a side map of Caves & Alcoves again (was Map 34); opens after the Stalactite Warden. Fruit Bat and Whip Spider moved to Waterfall Gorge.\n  { id:"mn", sub:true, parent:"m4", entry:{x:31, y:81, after:"8-8", afterMapCleared:"mt", label:"The Glimmer Depths"}, mapField:`);
rep(/\n  \{ id:"mlb", unlockAfter:"mn", name:"The Long Burrow"[^\n]*\n/.exec(app)[0], '\n');
rep('  { id:"mjd", unlockAfter:"mn", name:"The Deep Dark"', `  // ${STAMP}: a side map of Caves & Alcoves again (was Map 36); opens once the Glimmer Depths are cleared. The raid gate stays (raidgateOpen on its boss clear). Fights keep counting as Map 36 (shieldMap).\n  { id:"mjd", sub:true, parent:"m4", shieldMap:36, entry:{x:62, y:82, after:"8-8", afterMapCleared:"mn", label:"The Deep Dark"}, name:"The Deep Dark"`);
rep('{ id:"r19", unlockAfter:"mjd"', '{ id:"r19", unlockAfter:"mjr"'); { const i = app.indexOf('  { id:"m23"'), j = app.indexOf('unlockAfter:"mjd"', i); if (j < 0 || j > i + 3000) throw new Error('m23 unlockAfter'); app = app.slice(0, j) + 'unlockAfter:"mjr"' + app.slice(j + 'unlockAfter:"mjd"'.length); }
rep('mo1FillSlot(endlessDungeon({id:\'mlb\', code:\'LB\', keyNo:22, mapNumber:35, axis:\'x\',', `CONQUEST_MAPS.push(endlessDungeon({id:'mlb', code:'LB', keyNo:22, mapNumber:35, parent:'m4' /* ${STAMP}: an endless side dungeon of Caves & Alcoves (was Map 35's slot) */, axis:'x',`);
// the Ice Hollow: 3 new fights before the boss (keys 17-A-5..7; the boss keeps 17-A-4 for saves), the Floes after it
const HOLLOW = [
  ['skirmish', 'Snow Den', '🐇', ['arctic-fox-raider'], { 'arctic-fox-raider': 3, 'lemming-swarm': 4, 'glacier-yak': 4, 'arc-bat': 2, 'ringed-seal': 1, 'snow-ermine': 1 }, 'lemming-swarm', 130, 18],
  ['skirmish', 'Lemming Run', '🐁', ['badger-berserker'], { 'lemming-swarm': 5, 'glacier-yak': 3, 'arctic-fox-raider': 3, 'arc-bat': 2, 'snow-ermine': 1, 'beluga': 1 }, 'lemming-swarm', 150, 21],
  ['elite', 'The Blue Vault', '🧊', ['ur-elk'], { 'glacier-yak': 4, 'lemming-swarm': 4, 'badger-berserker': 3, 'arctic-fox-raider': 2, 'arc-bat': 2, 'ringed-seal': 1 }, 'glacier-yak', 170, 25],
];
const hk = ['17-A-5', '17-A-6', '17-A-7'];
const hText = HOLLOW.map((r, i) => `      { key:${q(hk[i])}, kind:${q(r[0])}, name:${q(r[1])}, icon:${q(r[2])}, shieldOverride:21, leaders:${q(r[3])}, showcase:${q(r[5])}, deck:${q(r[4])}, rewards:{first:{gold:${r[6]},dust:${r[7]}}}, requires:[${q(i ? hk[i - 1] : '17-A-3')}] },`).join('\n') + '\n';
{ const i0 = app.indexOf('  { id:"mi", unlockAfter:"m6"'), i1 = app.indexOf('\n  { id:"r18"', i0), blk = app.slice(i0, i1);
  const b0 = blk.indexOf('      { key:"17-A-4"'); if (b0 < 0) throw new Error('no Hollow King');
  let nb = blk.slice(0, b0) + hText + blk.slice(b0);
  nb = nb.replace(/(\{ key:"17-A-4"[^\n]*?)requires:\["17-A-3"\]/, '$1requires:["17-A-7"]'); if (!nb.includes('requires:["17-A-7"]')) throw new Error('boss requires');
  nb = nb.replace('The cold in here has teeth.', 'The cold in here has teeth.'); // blurb kept
  app = app.slice(0, i0) + `  // ${STAMP} (owner BIOME2-1 a): the Ice Hollow grows 4 -> 7 fights (a glacier ice cave and snow dens): Snow Den, Lemming Run and The Blue Vault come before the Hollow King.\n` + nb + '\n' + FLOES_TEXT.replace(/\n$/, '') + app.slice(i1); }
fs.writeFileSync('/tmp/biome2b_app_stage1.js', app); // (debug copy)
// ---------------------------------------------------------------- tables
rep("const MAP_ART_ALIAS = {mjd: 'mabyss'};", `const MAP_ART_ALIAS = {mjd: 'mabyss', mwg: 'mp', mbb: 'my', mjr: 'mk', mif: 'm6' /* ${STAMP}: borrowed map art until the art step (Lilypad stream, Canopy, Mangrove Shallows, Tundra) */};`);
rep("function art19Cls(id, m){\n  try{ art19Css(); }catch(e){}", `const ART19_REUSE = {mwg:'mp', mbb:'my', mjr:'mk', mif:'m6'}; // ${STAMP}: battle floors borrowed until the art step (the same four maps as MAP_ART_ALIAS)
function art19Cls(id, m){
  try{ art19Css(); }catch(e){}
  id = ART19_REUSE[id] || id;`);
rep("  mjd:'map-mabyss', // 2026-11-19 (RAIDGATE)", `  mwg:'map-mp', mbb:'map-my', mjr:'map-mk', mif:'map-m6', // ${STAMP}: borrowed battlefields until the art step\n  mjd:'map-mabyss', // 2026-11-19 (RAIDGATE)`);
rep("const MAP_BIOME_OF = {", "const MAP_BIOME_OF = {mwg:'water', mbb:'forest', mjr:'swamp', mif:'tundra' /* BIOME2-B */, ");
rep("const MAP_MUSIC = {\n", "const MAP_MUSIC = {\n  mwg:'map_water', mbb:'map_sky', mjr:'map_swamp', mif:'map_snow', // 2026-12-05 (BIOME2-B)\n");
// pay nothing on the old reward nodes: a free gold pack (RW3 GD2-4's fallback)
const OLDREW = { 'm2:4-1': 'muskrat-lodgekeeper', 'm21:21-1': 'pearl-mussel-anchorer', 'mk:9-6': 'voltaic-eel', 'mn:8-A-1': 'fruit-bat', 'mlb:22-LB-1': 'oilbird' };
rep("const SKIRMISH_FIRST_PACKS = {\n", "const SKIRMISH_FIRST_PACKS = {\n" + Object.entries(OLDREW).map(([k, c]) => `  '${k}': {kind:'free', id:'gold'}, // ${STAMP}: ${c} moved to the river maps (its reward went with it); a free gold pack in its place\n`).join(''));
// ---------------------------------------------------------------- deck swaps on the maps that lost a card (cost first, then the map's own list, then the nearest stat score)
const lists = id => new Set((P[id] ? P[id].cards.concat(P[id].special || []) : []).concat(id === 'mn' ? mn.cards : id === 'mjd' ? mjd.cards : []));
function blockRange(id) { const s = app.indexOf(`  { id:"${id}"`); if (s < 0) throw new Error('no map ' + id); const e = app.indexOf('\n  { id:"', s + 5), e2 = e < 0 ? app.length : e; return [s, e2]; }
const score = id => G.skirmishCardScore(D[id]);
function swap(mapId, poolOf, outId, nodeKeys) {
  const [s, e] = blockRange(mapId); let blk = app.slice(s, e); const pool = [...lists(poolOf)].filter(x => D[x] && x !== outId);
  const mapNo = G.mapNumberOf(poolOf) || 0;
  nodeKeys.forEach(key => { const m = new RegExp(`( *\\{ key:"${key.replace(/[-]/g, '\\-')}"[^\\n]*)`).exec(blk); if (!m) throw new Error('no node ' + mapId + ':' + key);
    let line = m[1]; const dm = /deck:(\{[^}]*\})/.exec(line); const deck = JSON.parse(dm[1]); const k = deck[outId]; if (!k) return; delete deck[outId];
    const nodeKind = (/kind:"([^"]*)"/.exec(line) || [0, 'skirmish'])[1], maxTypes = nodeKind === 'skirmish' ? 6 : 7;
    const leaders = ((/leaders:(\[[^\]]*\])/.exec(line) || [0, '[]'])[1]); const ld = JSON.parse(leaders);
    const cand = pool.filter(x => !D[x].token && !D[x].test && !(D[x].effects || {}).leader && D[x].cardType !== 'equipment' && !ld.includes(x) && !(deck[x] ? false : Object.keys(deck).length >= maxTypes) && (deck[x] || 0) < Math.min(4, G.maxCopiesForRarity(D[x].rarity))
      && !(D[x].source && D[x].source.kind === 'map' && !(D[x].source.id === mapId)))
      .sort((a, b) => Math.abs((+D[a].cost || 0) - (+D[outId].cost || 0)) - Math.abs((+D[b].cost || 0) - (+D[outId].cost || 0)) || Math.abs(score(a) - score(outId)) - Math.abs(score(b) - score(outId)) || (a < b ? -1 : 1));
    const got = {}; let left = k; for (const x of cand) { if (!left) break; const room = Math.min(4, G.maxCopiesForRarity(D[x].rarity)) - (deck[x] || 0); if (room <= 0) continue; if (!deck[x] && Object.keys(deck).length >= maxTypes) continue; const t = Math.min(room, left); deck[x] = (deck[x] || 0) + t; got[x] = t; left -= t; }
    if (left) throw new Error(`no swap for ${outId} x${k} in ${mapId}:${key}`);
    const was = dm[1]; let nl = line.replace(/deck:\{[^}]*\}/, 'deck:' + JSON.stringify(Object.fromEntries(Object.keys(deck).sort().map(x => [x, deck[x]]))) + ` /* ${STAMP}: ${outId} moved to a river map, ${outId} x${k} -> ${Object.entries(got).map(([x, t]) => x + ' x' + t).join(' + ')} (the nearest same-cost card of the list); deck (was ${was}) */`);
    if (new RegExp(`showcase:"${outId}"`).test(nl)) nl = nl.replace(`showcase:"${outId}"`, `showcase:"${Object.keys(got)[0]}"`);
    if (ld.includes(outId)) nl = nl.replace(leaders, JSON.stringify([ld.map(x => x === outId ? (P[poolOf].cards.find(c => !deck[c] && D[c] && D[c].rarity !== 'common' && c !== outId) || Object.keys(got)[0]) : x)[0]]));
    blk = blk.replace(line, () => nl); console.log(`  ${mapId}:${key} ${outId} x${k} -> ${Object.entries(got).map(([x, t]) => x + ' x' + t).join(' + ')}`); });
  app = app.slice(0, s) + blk + app.slice(e);
}
const nodesOf = (mapId, c) => { const m = G.CONQUEST_MAPS.find(x => x.id === mapId); return m.nodes.filter(n => (n.deck && n.deck[c]) || (n.leaders || []).includes(c) || n.showcase === c).map(n => n.key); };
[['m2', 'm2', 'muskrat-lodgekeeper'], ['m2', 'm2', 'snapstick-turtle'], ['m5', 'm5', 'river-mink'], ['m21', 'm21', 'pearl-mussel-anchorer'], ['mk', 'mk', 'voltaic-eel'], ['mn', 'mn', 'fruit-bat'], ['mn', 'mn', 'whip-spider'], ['mjd', 'mjd', 'cave-swiftlet']]
  .forEach(([mapId, poolOf, c]) => swap(mapId, poolOf, c, nodesOf(mapId, c)));
// ---------------------------------------------------------------- the one-time migration (the Ice Hollow's new fights must not close the road behind a save that cleared its 4)
rep("function mo1OldOpen(p, chain){", "function mo1OldOpen(p, chain, oldKeys){ // 2026-12-05 (BIOME2-B): oldKeys {mapId: [fight keys then]} counts a map cleared by the fights it had then (the Ice Hollow had 4)");
rep("const cleared = id=>{ const m = CONQUEST_MAPS.find(x=> x.id === id), f = m ? m.nodes.filter(", "const cleared = id=>{ const m = CONQUEST_MAPS.find(x=> x.id === id), f = m ? m.nodes.filter(n=> !(oldKeys && oldKeys[id]) || oldKeys[id].includes(n.key)).filter(");
rep("    // 2026-10-12: the world boss moved from the Sundered Peak's trail", "    if(!p.bio1205){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO3_OLD_CHAIN, {mi: ['17-A-1', '17-A-2', '17-A-3', '17-A-4']})))]; p.bio1205 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} } // BIOME2-B: once; Maps 34-36 changed and the Ice Hollow grew, every map open before stays open\n    // 2026-10-12: the world boss moved from the Sundered Peak's trail");
rep("return {completed:[], raidUnlocked:[], ranks:{}, mo1130:1, mo1205:1};", "return {completed:[], raidUnlocked:[], ranks:{}, mo1130:1, mo1205:1, bio1205:1};");
{ const i = app.indexOf('{ id:"mn", sub:true'), j = app.indexOf('{ key:"8-A-1"', i), k = app.indexOf('leaders:["whip-spider"]', j); if (k < 0 || k - j > 2500) throw new Error('mn leader'); app = app.slice(0, k) + 'leaders:["glimmer-spider"] /* ' + STAMP + ': Whip Spider moved to Waterfall Gorge */' + app.slice(k + 'leaders:["whip-spider"]'.length); }
fs.writeFileSync('arena_app.js', app);

// ---------------------------------------------------------------- cards: sources of the placed and moved cards
const cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c => [c.id, c]));
const REW = { 'fruit-bat': ['mwg', '34-1'], 'pearl-mussel-anchorer': ['mwg', '34-5'], 'muskrat-lodgekeeper': ['mwg', '34-6'], 'muntjac-barker': ['mbb', '35-2'], 'boar-rampager': ['mbb', '35-4'], 'hoatzin': ['mjr', '36-1'], 'voltaic-eel': ['mjr', '36-6'] };
const HOME = {}; Object.entries(NEW).forEach(([m, l]) => l.forEach(id => { HOME[id] = m; })); ['harp-seal-pup', 'narwhal-lancer', 'harbor-seal', 'snow-owl-sentinel'].forEach(id => { HOME[id] = 'mif'; });
Object.entries(HOME).forEach(([id, map]) => { const c = by[id]; if (!c) throw new Error('no card ' + id); const was = JSON.stringify(c.source || null);
  c.source = REW[id] ? { kind: 'map', id: REW[id][0], node: REW[id][1] } : { kind: 'pack', tier: 4, map };
  delete c.awaitingSource; delete c.unattainable;
  c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `${STAMP} (owner BIOME2-1 a, 12-05 21:17): placed on ${map === 'mif' ? 'The Ice Floes (side map of Wolfsbane Tundra)' : G.CONQUEST_MAPS.find(m => m.id === map) ? map : map}; source ${was} -> ${JSON.stringify(c.source)}.`; });
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
console.log('done');
