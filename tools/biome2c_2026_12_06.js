#!/usr/bin/env node
// 2026-12-06 (package BIOME2-C, owner BIOME2-1/2/3 a at 12-05 21:17 "your biome changes - im all for"; owner 12-06 02:53 "Cards: Entoniscid Isopods /
// Salp / Myxozoa / Polypodium hydriforme / Echinoids / Dendrogaster"): the card step of docs/design/biome2c-2026-12-06.md. Card moves and
// placements on the lists (map-pools.json, map-picks.json), the one-line level-table fixes, the Map 36 choice, rewards that follow a card, the
// 14 needed cards and the six unplaced cards. Run once on a clean tree (git checkout to retry), then the follow-ups in the design doc's BIOME2-C section.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'); process.chdir(ROOT);
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const STAMP = '2026-12-06 (BIOME2-C)';
const idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';
const G = require('./lib_bramble.js').G;
const pools = J('canonical/map-pools.json'), P = pools.maps, picks = J('canonical/map-picks.json'), cards = J('canonical/cards.json');
const by = Object.fromEntries(cards.map(c => [c.id, c])), log = [];
const note = (c, t) => { c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `${STAMP}: ${t}`; };
// ---- list helpers: 'mr' = a main list, 'm4/mjd' = a submap's whole list
const listOf = k => { const [m, s] = k.split('/'); return s ? P[m].submaps[s] : P[m].cards; };
const yesOf = k => { const s = k.split('/').pop(), p = picks.maps[s]; return p && p.yes; };
const rm = (k, id) => { const l = listOf(k), i = l.indexOf(id); if (i < 0) throw new Error(k + ' lacks ' + id); l.splice(i, 1); const y = yesOf(k); if (y && y.includes(id)) y.splice(y.indexOf(id), 1); log.push(`${k}: -${id}`); };
const add = (k, id) => { const l = listOf(k); if (l.includes(id)) throw new Error(k + ' has ' + id); l.push(id); const y = yesOf(k); if (y && !y.includes(id)) y.push(id); log.push(`${k}: +${id}`); };
const rmSpecialOk = (m, id) => { const l = P[m].special, i = l.indexOf(id); if (i >= 0) l.splice(i, 1); };
// ---- source of a pack card: the lowest main map whose list (or whose submap's list) holds it; tier by FIXC3's rule
const tierOf = n => n <= 6 ? 1 : n <= 13 ? 2 : n <= 20 ? 3 : n <= 31 ? 4 : 5;
function firstMap(id) { let best = null;
  for (const [m, e] of Object.entries(P)) { const n = G.mapNumberOf(m); if (n == null) continue; const here = e.cards.includes(id) || Object.values(e.submaps || {}).some(l => l.includes(id));
    if (here && (best == null || n < best.n)) best = { m, n }; }
  return best; }
const setPack = id => { const c = by[id], f = firstMap(id); if (!f) return; c.source = { kind: 'pack', tier: tierOf(f.n), map: f.m }; };
const place = (id, k, why) => { add(k, id); const c = by[id]; delete c.unattainable; delete c.awaitingSource; if (!c.source || c.source.kind !== 'map') setPack(id); note(c, why); };
const reward = (id, map, node, why) => { const c = by[id]; c.source = { kind: 'map', id: map, node }; note(c, why); };

// ================================================================ 1. moves (design section 1)
const MOVES = [
  ['feral-tomcat', 'mr', 'ml', 'Tomcat (owner card, unchanged): Map 10 -> The Long Grass (16); Map 0 would show Swift and Pierce before their premieres'],
  ['anhinga-spearbird', 'mr', 'mw', 'Map 10 -> Gatorback Swamp (6): anhingas spear fish in cypress swamps (owner card, map only)'],
  ['fire-salamander', 'm11/mx', 'mu', 'Volcano Lair -> The Morel Hollow (8): fire salamanders live in damp oak woods'],
  ['proboscis-monkey', 'mo', 'mk', 'Map 11 -> Mangrove Shallows (12): the mangrove swimmer'],
  ['clownfish-scout', 'm2', 'm7', 'Sea Grotto -> Coral Current (14): reef anemone fish'],
  ['shoal-shark', 'm2', 'mj', 'Sea Grotto -> The Open Blue (15): open-water schooling shark (owner card, map only)'],
  ['orca-vanguard', 'm4/mjd', 'm6/mif', 'Deep Dark -> the Ice Floes (22): Pack premieres on 18, so not Map 15; orcas wash seals off floes (Wave) and hunt as a pod (Pack)'],
  ['pika-hoarder', 'mr', 'mv', 'Map 10 -> Edelweiss Meadow (26): lives in alpine scree (owner card, map only)'],
  ['alpine-salamander', 'm21', 'mv', 'Quiet Summit -> Edelweiss Meadow (26): alpine meadows below the summit'],
  ['bramblewood-macaque', 'my', null, 'Canopy leaves for Rimefire Springs (28), where it is already a Special: snow monkeys bathe in hot springs'],
  ['fumarole-ibex', 'm21', null, 'Quiet Summit leaves for Rimefire Springs (28), where it is already a Special: steam vents in the snow'],
  ['red-billed-chough', 'mv', null, 'Edelweiss Meadow leaves for Eyrie Heights (25), where it is already a Special: nests on high crags (owner card, map only)'],
  ['stalactite-golem', 'm9', null, 'Basalt Steps leaves for Caves & Alcoves (33), where it is already listed: woodlice in limestone caves'],
  ['voltaic-eel', 'm7', null, 'Coral Current drops it: electric eels are freshwater fish and live on the Jungle River (36)'],
  ['tasmanian-devil', 'mr', null, 'an Australian marsupial leaves Maps 0-40 (off Map 10 and Map 17)'],
  ['tasmanian-devil', 'm5', null, null],
  ['balloon-archer', 'm5', null, 'a mouse in a hot-air balloon is not a real animal: off Map 17 and Map 19'],
  ['balloon-archer', 'md', null, null],
];
MOVES.forEach(([id, from, to, why]) => { rm(from, id); if (to) add(to, id); if (why) note(by[id], 'moved: ' + why + '.'); });
// bigger moves that carry a first-clear reward with them
rm('m21', 'archerfish'); add('mk', 'archerfish');
reward('archerfish', 'mk', '9-2', 'Quiet Summit -> Mangrove Shallows (12): spits water at insects on mangrove leaves; first-clear reward of 9-2 now (was 21-1, whose spot a pack card of the map takes)');
rm('mi', 'ur-elk'); add('m6', 'ur-elk');
reward('ur-elk', 'm6', '17-2', 'Ice Hollow -> Wolfsbane Tundra (22): an Ice Age giant deer of the open tundra; first-clear reward of 17-2 now (was 17-A-1)');
rm('m11', 'ossuary-lammergeier'); add('m10', 'ossuary-lammergeier');
reward('ossuary-lammergeier', 'm10', '11-4', 'The Sundered Peak -> Eyrie Heights (25): bearded vultures live on alpine crags; first-clear reward of 11-4 now (was 20-10)');
rm('m11', 'magma-salamander'); rm('m11/mx', 'magma-salamander'); add('m9', 'magma-salamander');
reward('magma-salamander', 'm9', '19-A-2', 'The Sundered Peak -> The Basalt Steps (30): Galapagos lava shores (the Marine Iguana; its death damage reads as kin of Landslide, the plan\'s reading); first-clear reward of 19-A-2 now (was 20-9)');
// the four Deep Dark cave cards join Caves & Alcoves' main list (they stay on the Deep Dark)
['blind-cave-fish', 'cave-cricket', 'cave-centipede', 'cave-pseudoscorpion'].forEach(id => { add('m4', id); note(by[id], 'joins the Caves & Alcoves main list (33) and stays on the Deep Dark.'); });

// ================================================================ 2. placements (design section 2)
const PLACE = [
  ['field-vole', 'ml', 'Field Vole (owner card, unchanged) placed on The Long Grass (16): Cure at Level 3 comes before its premiere (6), so not Map 1'],
  ['jay-pilferer', 'mq', 'placed on Clovermead (2)'], ['collector-urchin', 'mb', 'placed on Pebble Beach (3)'], ['royal-flush-sea-slug', 'm7', 'placed on Coral Current (14): a Rare is under the floor on Map 3'],
  ['water-vole', 'mp', 'placed on Lilypad Reach (4)'], ['lotus-frog', 'mp', 'placed on Lilypad Reach (4)'], ['grey-seal-bull', 'mc', 'placed on Gannet Cliffs (5)'],
  ['caiman-hatchling', 'mw', 'placed on Gatorback Swamp (6)'], ['mangrove-mudskipper', 'mk', 'placed on Mangrove Shallows (12)'], ['mangrove-kingfisher', 'mk', 'placed on Mangrove Shallows (12)'],
  ['moray-ambusher', 'm2', 'placed on The Sea Grotto (13)'], ['grotto-lobster', 'm2', 'placed on The Sea Grotto (13)'], ['pistol-shrimp', 'm2', 'placed on The Sea Grotto (13)'], ['snapgun-shrimp', 'm2', 'placed on The Sea Grotto (13); the same animal as the Pistol Shrimp, the owner may keep one'],
  ['reef-manta-glider', 'mj', 'placed on The Open Blue (15)'], ['marmot-stonecutter', 'mv', 'placed on Edelweiss Meadow (26)'],
  ['glowworm-cluster', 'm4', 'placed on Caves & Alcoves (33)'], ['guano-beetle', 'm4', 'placed on Caves & Alcoves (33)'], ['red-panda', 'mbb', 'placed on the Bamboo Forest (35)'],
];
PLACE.forEach(([id, k, why]) => place(id, k, why));
// fire-chaser beetle: placed on Eye of the Volcano (31) as that map's reward (it was the 20-7 reward of The Sundered Peak)
add('me', 'fire-chaser-beetle'); rmSpecialOk('m11', 'fire-chaser-beetle');
reward('fire-chaser-beetle', 'me', '20-A-5', 'placed on Eye of the Volcano (31): it breeds in freshly burnt wood; first-clear reward of 20-A-5 now (was 20-7)');
// moved pack cards: the source record follows the first list
MOVES.map(m => m[0]).concat(['clownfish-scout', 'pika-hoarder', 'alpine-salamander']).forEach(id => { if (by[id].source && by[id].source.kind === 'pack' && firstMap(id)) setPack(id); });
['feral-tomcat', 'anhinga-spearbird', 'fire-salamander', 'proboscis-monkey', 'clownfish-scout', 'shoal-shark', 'orca-vanguard', 'pika-hoarder', 'alpine-salamander', 'stalactite-golem'].forEach(id => setPack(id));

// ================================================================ 3. level-table lines (design section 2)
const line = (id, f, why) => { const c = by[id]; f(c); note(c, why); };
line('caiman-hatchling', c => { c.effects = { pounce: 1 }; c.levelSkills = { '1': { hatchling: true, pounce: 1 } }; c.levelBonus['7'] = { skills: { pounce: 2 } }; }, 'Ambush (premieres 21) -> Pounce (4): the hatchling lunges.');
line('moray-ambusher', c => { c.effects = { stealth: true, pounce: 2, tide: true }; }, 'Wave (premieres 14) -> Pounce 2: the moray lunges from its den.');
line('grotto-lobster', c => { c.levelSkills = null; }, 'the Level 5 Offspring (premieres 23) is dropped; its Armor still grows 1 -> 3.');
line('pistol-shrimp', c => { c.effects = { daunt: 2 }; }, 'stun on hit (the Stun family premieres 32) -> Daunt 2: the snap\'s shock wave dazes.');
line('marmot-stonecutter', c => { c.effects = { foraging: 1 }; c.levelBonus['7'] = { skills: { foraging: 2 } }; }, 'Masonry (a Stone skill, none before 29) -> Foraging 1 -> 2: marmots fatten on meadow plants.');
line('fire-chaser-beetle', c => { c.effects = { flying: true, heat: true, carrion: 2 }; c.levelBonus['7'] = { skills: { carrion: 3 } }; }, 'Scavenge (a Lumber skill, none before 40) -> Carrion 2 -> 3: it breeds in freshly burnt wood.');
line('red-panda', c => { c.levelSkills = { '4': { intimidate: 1 } }; }, 'Rage at Level 4 (only past Map 40) -> Intimidate 1: red pandas rear up with their arms spread.');
// Map 36: Bloodlust (Piranha Shoal) and Spawner (Saddle Tapir) stay; the Hoatzin's Poison Gas becomes Intimidate (the stinkbird's reek drives the facing enemy back)
line('hoatzin', c => { c.effects = { flying: true, intimidate: 1 }; c.levelBonus['8'] = { skills: { intimidate: 2 } }; }, 'Map 36 keeps 2 new skills: Poison Gas -> Intimidate 1 -> 2 (the reek of the stinkbird; Poison Gas has no carrier, a gap); Bloodlust (Piranha Shoal) and Spawner (Saddle Tapir, it plants seeds) stay.');

// ================================================================ 4. the 14 needed cards (design section 3a) and the six unplaced cards
let nid = Math.max(...cards.map(c => c.numericId || 0));
const mk = o => ({ id: o.id, name: o.name, icon: o.icon, cost: o.cost, wait: o.wait, attack: o.attack, health: o.health, rarity: o.rarity, species: o.species, animal: o.animal, archetypes: o.archetypes,
  effects: o.effects, flavor: o.flavor, dmgType: 'physical', resist: [], tags: [], locked: true, test: false, numericId: ++nid, uuid: crypto.randomUUID(), levelSkills: o.ls || null, levelBonus: o.lb });
const N14 = [
  { id: 'nurse-shark', name: 'Nurse Shark', icon: '🦈', cost: 1, wait: 2, attack: 4, health: 12, rarity: 'rare', species: ['Fish'], animal: 'nurse shark', archetypes: ['Fish', 'Ocean'], effects: { tide: true, reach: true },
    ls: { '2': { thorns: 2 } }, lb: { '3': { health: 1 }, '7': { health: 1, skills: { thorns: 3 } }, '10': { attack: 1 } }, map: 'm2', real: 'Ginglymostoma cirratum',
    flavor: 'Sleeps in a heap with its cousins by day. At night it sucks crabs out of the cracks.' },
  { id: 'flashlight-fish', name: 'Flashlight Fish', icon: '🐟', cost: 0, wait: 1, attack: 3, health: 7, rarity: 'common', species: ['Fish'], animal: 'flashlight fish', archetypes: ['Fish', 'Ocean'], effects: { tide: true, illuminate: true },
    ls: { '2': { daunt: 2 } }, lb: { '3': { health: 1 }, '6': { health: 1 }, '7': { skills: { daunt: 3 } }, '10': { health: 1 } }, map: 'm2', real: 'Anomalops katoptron',
    flavor: 'Lanterns under its eyes. Blink: dark, a dart sideways, and it lights up somewhere else.' },
  { id: 'ice-crawler', name: 'Ice Crawler', icon: '🦗', cost: 0, wait: 1, attack: 3, health: 8, rarity: 'common', species: ['Insect'], animal: 'ice crawler', archetypes: ['Insect', 'Frost'], effects: { carrion: 2 },
    ls: { '3': { nocturnal: true } }, lb: { '4': { health: 1 }, '7': { health: 1, skills: { carrion: 3 } }, '10': { health: 1 } }, map: 'mi', real: 'Grylloblatta',
    flavor: 'A warm hand would kill it. It lives on the insects the wind leaves frozen on the glacier.' },
  { id: 'ice-worm', name: 'Ice Worm', icon: '🪱', cost: 0, wait: 0, attack: 2, health: 6, rarity: 'common', species: ['Annelid'], animal: 'ice worm', archetypes: ['Worm', 'Frost'], effects: { swarm: true },
    ls: { '2': { regen: 1 }, '3': { nocturnal: true } }, lb: { '5': { health: 1 }, '7': { skills: { regen: 2 } }, '10': { health: 1 } }, map: 'mi', real: 'Mesenchytraeus solifuga',
    flavor: 'It lives inside the glacier and comes up at dusk to graze. Sunshine sends it back down.' },
  { id: 'bamboo-rat', name: 'Bamboo Rat', icon: '🐀', cost: 1, wait: 1, attack: 4, health: 11, rarity: 'uncommon', species: ['Rodent'], animal: 'bamboo rat', archetypes: ['Rodent', 'Forest'], effects: { excavate: 1 },
    ls: { '3': { evasive: true } }, lb: { '2': { health: 1 }, '5': { health: 1 }, '7': { skills: { excavate: 2 } }, '8': { health: 1 }, '10': { health: 1 } }, map: 'mbb', real: 'Rhizomys sinensis',
    flavor: 'It digs all day under the bamboo, eating roots, and turns up stranger things than roots.' },
  { id: 'golden-pheasant', name: 'Golden Pheasant', icon: '🐦', cost: 1, wait: 1, attack: 4, health: 11, rarity: 'rare', species: ['Bird'], animal: 'golden pheasant', archetypes: ['Bird', 'Forest'], effects: { daunt: 2 },
    ls: { '2': { evasive: true } }, lb: { '3': { health: 1 }, '4': { skills: { daunt: 3 } }, '7': { health: 2, skills: { daunt: 4 } }, '10': { attack: 1, health: 1 } }, map: 'mbb', real: 'Chrysolophus pictus',
    flavor: 'He flicks his golden cape across his face, then runs rather than flies.' },
  { id: 'bamboo-pit-viper', name: 'Bamboo Pit Viper', icon: '🐍', cost: 1, wait: 1, attack: 3, health: 10, rarity: 'uncommon', species: ['Reptile'], animal: 'bamboo pit viper', archetypes: ['Snake', 'Forest'], effects: { poison: 2 },
    ls: { '2': { ambush: 2 }, '5': { keenSense: true } }, lb: { '3': { health: 1 }, '4': { health: 1 }, '7': { skills: { poison: 3, ambush: 3 } }, '10': { attack: 1, health: 1 } }, map: 'mbb', real: 'Trimeresurus stejnegeri',
    flavor: 'As green as the stalk it coils on. The pits on its face feel a mouse\'s warmth in the dark.' },
  { id: 'takin', name: 'Takin', icon: '🐐', cost: 2, wait: 2, attack: 4, health: 16, rarity: 'veryrare', species: ['Bovine'], animal: 'takin', archetypes: ['Ox', 'Mountain'], effects: { bulldoze: 2, mountainClimber: true },
    ls: { '3': { pack: 2 } }, lb: { '4': { skills: { bulldoze: 3 } }, '7': { attack: 1, skills: { pack: 3 } }, '10': { health: 3, skills: { bulldoze: 4 } } }, map: 'mbb', real: 'Budorcas taxicolor',
    flavor: 'A golden ox-goat that crashes through the bamboo in herds, its coat oiled against the rain.' },
  { id: 'giant-otter', name: 'Giant Otter', icon: '🦦', cost: 1, wait: 1, attack: 3, health: 10, rarity: 'rare', species: ['Mustelid'], animal: 'giant otter', archetypes: ['Otter', 'River'], effects: { tide: true, pack: 2 },
    ls: { '3': { intimidate: 1 } }, lb: { '4': { health: 1 }, '7': { health: 1, skills: { pack: 3 } }, '10': { attack: 1, health: 1, skills: { intimidate: 2 } } }, map: 'mjr', real: 'Pteronura brasiliensis',
    flavor: 'The river wolf. The whole family screams together until even the caiman leaves.' },
  { id: 'river-dolphin', name: 'River Dolphin', icon: '🐬', cost: 1, wait: 2, attack: 5, health: 15, rarity: 'uncommon', species: ['Cetacean'], animal: 'river dolphin', archetypes: ['Cetacean', 'River'], effects: { tide: 2, reach: true },
    ls: { '2': { keenSense: true } }, lb: { '3': { health: 1 }, '4': { health: 1 }, '7': { health: 1, skills: { tide: 3 } }, '10': { attack: 1, health: 1 } }, map: 'mjr', real: 'Inia geoffrensis',
    flavor: 'Its neck bends where no other dolphin\'s can, to pick fish from between the drowned trees.' },
  { id: 'bearded-seal', name: 'Bearded Seal', icon: '🦭', cost: 1, wait: 1, attack: 3, health: 8, rarity: 'uncommon', species: ['Pinniped'], animal: 'bearded seal', archetypes: ['Mammal', 'Tundra'], effects: { tide: true, inspiring: 2 },
    ls: { '3': { foraging: 1 } }, lb: { '4': { health: 1 }, '7': { health: 1, skills: { inspiring: 3 } }, '10': { health: 1, skills: { foraging: 2 } } }, map: 'm6/mif', real: 'Erignathus barbatus',
    flavor: 'Its whiskers find clams in the dark mud. Its spring song trills for miles under the ice.' },
  { id: 'common-eider', name: 'Common Eider', icon: '🦆', cost: 0, wait: 1, attack: 2, health: 7, rarity: 'common', species: ['Bird'], animal: 'common eider', archetypes: ['Bird', 'Duck'], effects: { flying: true, tide: true, triggers: [{ on: 'onSpawn', do: 'grantShield', adjacent: 2 }] },
    ls: { '3': { guardian: true } }, lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { skills: { shieldGrant: 3 } }, '10': { attack: 1 } }, map: 'm6/mif', real: 'Somateria mollissima',
    flavor: 'She plucks her own down to line the nest: the warmest quilt in the north.' },
  { id: 'bowhead-whale', name: 'Bowhead Whale', icon: '🐋', cost: 3, wait: 3, attack: 6, health: 19, rarity: 'superrare', species: ['Cetacean'], animal: 'bowhead whale', archetypes: ['Cetacean', 'Ocean'], effects: { tide: true, sturdy: true },
    ls: { '2': { bulldoze: 2 }, '5': { regen: 2 } }, lb: { '3': { health: 1 }, '7': { health: 1, skills: { bulldoze: 3 } }, '10': { attack: 1, health: 2, skills: { regen: 3 } } }, map: 'm6/mif', real: 'Balaena mysticetus',
    flavor: 'It breaks the ice with its head. Some swimming today were born before the first railway.' },
  { id: 'arctic-cod', name: 'Arctic Cod', icon: '🐟', cost: 0, wait: 0, attack: 2, health: 6, rarity: 'common', species: ['Fish'], animal: 'arctic cod', archetypes: ['Fish', 'Frost'], effects: { tide: true, swarm: true },
    ls: { '2': { evasive: true } }, lb: { '5': { health: 1 }, '10': { health: 1 } }, map: 'm6/mif', real: 'Boreogadus saida',
    flavor: 'Antifreeze in its blood lets it hide in the cracks under the sea ice.' },
];
// the six unplaced cards (owner 12-06 02:53): on no list, pack or reward; sized for the map in `home`
const N6 = [
  { id: 'entoniscid-isopod', name: 'Entoniscid Isopod', icon: '🦐', cost: 1, wait: 1, attack: 3, health: 10, rarity: 'uncommon', species: ['Crustacean'], animal: 'entoniscid isopod', archetypes: ['Crustacean', 'Coastal'], effects: { parasite: true },
    ls: { '3': { sap: true } }, lb: { '2': { health: 1 }, '4': { health: 1 }, '6': { health: 1 }, '7': { attack: 1 }, '9': { health: 2 }, '10': { health: 1 } }, home: 13, real: 'Portunion / Entoniscidae',
    flavor: 'It lives inside a crab, grows until it fills the shell, and the crab never lays another egg.',
    why: 'a parasitic isopod that lives inside the body of crabs and drinks their blood: Parasite (it rides its host), Sap learnt early (the blood it takes heals it).' },
  { id: 'salp', name: 'Salp', icon: '🫧', cost: 0, wait: 1, attack: 2, health: 6, rarity: 'common', species: ['Tunicate'], animal: 'salp', archetypes: ['Ocean'], effects: { tide: true, swarm: true },
    ls: { '3': { evasive: true } }, lb: { '2': { health: 1 }, '5': { health: 1 }, '7': { health: 2 }, '10': { attack: 1 } }, home: 15, real: 'Salpa / Thalia',
    flavor: 'A hundred clones hold on to each other and drift as one long glassy chain.',
    why: 'a barrel-shaped pelagic tunicate that buds long chains of clones: Swarm (the chain), Evasive learnt early (it is almost invisible in open water), Tide.' },
  { id: 'myxozoan', name: 'Myxozoan', icon: '🦠', cost: 0, wait: 0, attack: 2, health: 6, rarity: 'common', species: ['Cnidaria'], animal: 'myxozoan', archetypes: ['Fish', 'River'], effects: { parasite: true, swarm: true },
    lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { attack: 1 }, '9': { health: 1 } }, home: 7, real: 'Myxobolus cerebralis',
    flavor: 'Smaller than a grain of pollen and kin to the jellyfish, it sets a young trout swimming in circles.',
    why: 'a microscopic cnidarian that parasitises fish (whirling disease): Parasite and Swarm (its spores come in millions); it grows by stats only.' },
  { id: 'polypodium-hydriforme', name: 'Polypodium', icon: '🪼', cost: 1, wait: 1, attack: 3, health: 9, rarity: 'uncommon', species: ['Cnidaria'], animal: 'polypodium hydriforme', archetypes: ['Fish', 'River'], effects: { tide: true, parasite: true },
    ls: { '3': { regen: 1 } }, lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { attack: 1, skills: { regen: 2 } }, '9': { health: 1 }, '10': { health: 1 } }, home: 10, real: 'Polypodium hydriforme',
    flavor: 'It grows inside a sturgeon\'s eggs, and the day the eggs are laid it turns itself inside out and swims off.',
    why: 'a cnidarian that lives inside sturgeon eggs, then turns itself inside out and swims free: Parasite, Tide (the free-living stage), Regenerate learnt early.' },
  { id: 'purple-sea-urchin', name: 'Purple Sea Urchin', icon: '🌰', cost: 0, wait: 1, attack: 2, health: 5, rarity: 'common', species: ['Echinoderm'], animal: 'sea urchin', archetypes: ['Coastal', 'Ocean'], effects: { tide: true, thorns: 1 },
    ls: { '3': { foraging: 1 } }, lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { health: 1, skills: { thorns: 2 } }, '9': { health: 1 } }, home: 3, real: 'Strongylocentrotus purpuratus',
    flavor: 'Five teeth under the spines, scraping kelp off the stone until only a barren is left.',
    why: 'an echinoid, the regular purple sea urchin that grazes kelp: Thorns (the spines), Foraging learnt early (the grazing), Tide.' },
  { id: 'dendrogaster', name: 'Dendrogaster', icon: '🐚', cost: 1, wait: 1, attack: 3, health: 9, rarity: 'uncommon', species: ['Crustacean'], animal: 'dendrogaster', archetypes: ['Crustacean', 'Coastal'], effects: { parasite: true, poison: 1 },
    lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { attack: 1, skills: { poison: 2 } }, '9': { health: 2 } }, home: 13, real: 'Dendrogaster',
    flavor: 'A barnacle that gave up its shell: now a branching sac inside a starfish, eating the eggs it should have laid.',
    why: 'a parasitic barnacle that lives inside starfish and eats their gonads: Parasite, Poison (the slow wasting of the host).' },
];
// the Common Eider's Shield grant grows 2 -> 3: stored as the trigger's own number
N14.find(c => c.id === 'common-eider').lb['7'] = { skills: { triggers: [{ on: 'onSpawn', do: 'grantShield', adjacent: 3 }] } };
const made = [];
N14.forEach(o => { const c = mk(o); c.source = { kind: 'pack', tier: 0, map: '' }; P[o.map.split('/')[0]]; add(o.map, o.id); cards.push(c); by[c.id] = c; setPack(c.id);
  c.creatorNote = `${STAMP}: new card (BIOME2-C section 3a, the plan's needed card for ${o.map}): *${o.real}*; Level 1 ${o.attack}/${o.health}, Level 10 from its table.`; made.push(c.id); });
N6.forEach(o => { const c = mk(o); c.awaitingSource = true; c.unattainable = true;
  c.creatorNote = `${STAMP}: new card (owner 12-06 02:53 "Cards: Entoniscid Isopods / Salp / Myxozoa / Polypodium hydriforme / Echinoids / Dendrogaster"; earlier "You design all. But the 3 new cards are in general - may not necessarily be assigned now."): unplaced, on no map list, pack or reward; ${o.why} Sized for Map ${o.home} (${o.real}).`;
  cards.push(c); by[c.id] = c; made.push(c.id); });

// ================================================================ write
const L = ['{', ' "_about": ' + JSON.stringify(pools._about) + ',', ' "_changes": [', pools._changes.concat([`${STAMP}: BIOME2-C card moves and placements (docs/design/biome2c-2026-12-06.md): ${log.length} list edits; the 14 needed cards join their maps.`]).map(c => '  ' + JSON.stringify(c)).join(',\n'), ' ],', ' "maps": {'];
const ks = Object.keys(P);
ks.forEach((k, i) => { const m = P[k], subs = Object.keys(m.submaps || {}); L.push('  ' + JSON.stringify(k) + ': {', '   "cards": ' + idsJ(m.cards) + ',');
  if (!subs.length) L.push('   "submaps": {},'); else { L.push('   "submaps": {'); subs.forEach((x, j) => L.push('    ' + JSON.stringify(x) + ': ' + idsJ(m.submaps[x]) + (j < subs.length - 1 ? ',' : ''))); L.push('   },'); }
  L.push('   "special": ' + idsJ(m.special || []), '  }' + (i < ks.length - 1 ? ',' : '')); });
L.push(' }', '}'); fs.writeFileSync('canonical/map-pools.json', L.join('\n') + '\n');
{ const L2 = ['{', ' "_about": ' + JSON.stringify(picks._about) + ',', ' "maps": {'], k2 = Object.keys(picks.maps);
  k2.forEach((k, i) => L2.push('  ' + JSON.stringify(k) + ': {"yes": ' + idsJ(picks.maps[k].yes || []) + ', "no": ' + idsJ(picks.maps[k].no || []) + '}' + (i < k2.length - 1 ? ',' : ''))); L2.push(' }', '}'); fs.writeFileSync('canonical/map-picks.json', L2.join('\n') + '\n'); }
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
fs.writeFileSync('/tmp/biome2c_log.txt', log.join('\n'));
console.log(log.length, 'list edits;', made.length, 'new cards:', made.join(' '));
