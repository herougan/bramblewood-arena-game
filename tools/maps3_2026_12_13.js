'use strict';
// 2026-12-13 (package MAPS3, owner table docs/design/skmap2-owner-table-2026-12-13.tsv): Maps 21-40 follow the owner's table. Model: tools/maps2_2026_12_12.js.
// Twelve new maps (placeholder fights, decks from a neighbour, the card package fills them), eight renames, the 13 maps no longer in 0-40 move after Map 40 unchanged
// (the Babel Spire keeps its slot, Map 50), number-keyed rows follow their maps, registries and art for the new maps, one-time save migration maps3.
// Run once from the repo root: node tools/maps3_2026_12_13.js
const fs = require('fs');
const G = require('./lib_bramble.js').G;
const P = 'arena_app.js'; let L = fs.readFileSync(P, 'utf8').split('\n');
const STAMP = '2026-12-13 (MAPS3, owner table skmap2)';
const cur = G.CONQUEST_MAPS.filter(m => !m.sub).map(m => m.id);
const oldNum = Object.fromEntries(cur.map((id, i) => [id, i]));
const MOVED = ['m6','mi','m22','m10','mbb','mcm','mo','mwg','mjr','msn','m9','me','mj'];   // current relative order
const NEW = ['m1','mf','mq','mb','mp','mc','mw','m8','mu','m4','mh','mtg','mr','mk','m2','m7','ml','m5','my','md','mpd',
  'mt','mfs','mtp','mv','msr','mcq','mbs','mpc','mdv','mtr','mbc','mrf','mkf','mdd','msf','mbk','mfj','m21','m3','m11','m23','m24',
  ...MOVED.slice(0, 7), 'tw', ...MOVED.slice(7), 'r23','r24','r25','r26','r27','r28'];
if (NEW.length !== 63 || new Set(NEW).size !== 63 || NEW.indexOf('tw') !== 50) throw new Error('order ' + NEW.length);
const newNum = Object.fromEntries(NEW.map((id, i) => [id, i]));
fs.writeFileSync('/tmp/maps3_newnum.json', JSON.stringify(newNum)); fs.writeFileSync('/tmp/maps3_oldnum.json', JSON.stringify(oldNum));
// ---- 1. the chain before this package (MO5_OLD_CHAIN), read before anything changes
const chain = {};
G.CONQUEST_MAPS.forEach(m => { if (m.reserved) return;
  if (!m.sub) chain[m.id] = [m.unlockAfter || ''];
  else if (m.id === 'mtut') chain[m.id] = ['m1', '', ''];
  else { const e = m.entry || {}; const c = [m.parent, e.after || '', e.afterMapCleared || '']; if (e.afterDays) c.push(e.afterDays); chain[m.id] = c; } });
const chainText = JSON.stringify(chain);
// ---- 2. block spans of the main maps, in file order
function span(id) {
  const s = L.findIndex(l => l.startsWith(`  { id:"${id}"`)); if (s < 0) throw new Error('no block ' + id);
  let a = s; while (/^\s*\/\//.test(L[a - 1])) a--;
  let e = s; if (!/nodes: \[\] \}/.test(L[s])) { while (!/^    \]\}/.test(L[e])) e++; }
  return [a, e];
}
const spans = cur.map(id => [id, ...span(id)]);
spans.forEach((s, i) => { if (i && s[1] <= spans[i - 1][2]) throw new Error('overlap ' + s[0]); });
const blocks = Object.fromEntries(spans.map(([id, a, e]) => [id, L.slice(a, e + 1)]));
// ---- 3. new maps: n = map number, tpl = neighbour whose decks the placeholders copy, boss = last fight kind
const q = JSON.stringify;
const NEWMAPS = {
  mfs: {n: 22, name: 'Frostbitten Shore', icon: '❄️', blurb: 'A frozen beach where the surf turns to slush — everything here sleeps through the worst of it.', field: '{field:"frozen"}', tpl: 'mt',
    names: [['Slush Line','❄️'],['Seal Haul-Out','🦭'],['Hibernation Den','🐻'],['Rime Tide','🌊'],['Frozen Driftwood','🪵'],['The Ice Shelf','🧊'],['The Frost Warden','👑']]},
  mtp: {n: 23, name: 'The Tide Pools', icon: '🦀', blurb: 'Pools left behind by the tide, each a small world — crabs, anemones and things that grow back what you bite off.', field: '{tide:true, tideAs:"coveTide"}', tpl: 'mp',
    names: [['Low Tide','🌊'],['Anemone Garden','🪸'],['Hermit Alley','🐚'],['Starfish Ledge','⭐'],['Urchin Bed','🌀'],['The Big Pool','🦀'],['The Pool Warden','👑']]},
  msr: {n: 25, name: 'Storm Reef', icon: '🌩️', blurb: 'A reef under a black sky — lightning walks the water, and what hunts here hunts in the surge.', field: '{thunderstorm:true}', tpl: 'mc',
    names: [['First Squall','🌩️'],['Breaker Line','🌊'],['The Eel Garden','⚡'],['Wreck Shallows','🚢'],['Surge Channel','🌀'],['The Eye Wall','🌪️'],['The Reef Tyrant','👑']]},
  mcq: {n: 26, name: 'Copper Quarry', icon: '⛏️', blurb: 'A green-stained pit cut into the hill — ore carts, echoing tunnels and a toll on everything that leaves.', field: '{landslide:true}', tpl: 'mbb',
    names: [['Slag Heap','🪨'],['Ore Cart Run','🛒'],['The Assay Office','⚖️'],['Pickaxe Row','⛏️'],['Flooded Shaft','💧'],['The Smelter','🔥'],['The Quarry Boss','👑']]},
  mbs: {n: 27, name: 'The Border Skirmish', icon: '⚔️', blurb: 'Two banners and no treaty — a muddy frontier where every scuffle is a small war.', field: '{slippery:30}', tpl: 'mrf',
    names: [['The Picket Line','🚩'],['Mud Ford','🌾'],['Burnt Farmstead','🏚️'],['Signal Hill','⛰️'],['Supply Wagons','🛒'],['The Front','🛡️'],['The Border Marshal','👑']]},
  mpc: {n: 28, name: 'Painted Canyon', icon: '🏜️', blurb: 'Red and ochre walls stacked like a layer cake — narrow ledges, thin shade and echoes that climb.', field: null, tpl: 'md',
    names: [['The Mouth','🪨'],['Ochre Wall','🎨'],['Ledge Path','🧗'],['Dry Wash','🏜️'],['Hanging Arch','🌉'],['The Rim Trail','⛰️'],['The Canyon Warden','👑']]},
  mdv: {n: 29, name: 'Death Valley', icon: '☠️', blurb: 'The lowest, hottest place on the map — salt flats, cracked clay and nothing that lives by luck.', field: '{field:"heatwave", heatLevel:1}', tpl: 'm3',
    names: [['Salt Flat','🧂'],['Cracked Clay','🏺'],['Ghost Well','💀'],['Bleached Ribs','🦴'],['Mirage Road','🌅'],['Furnace Creek','🔥'],['The Valley Lord','👑']]},
  mtr: {n: 30, name: 'The Tar Pits', icon: '⚫', blurb: 'Black pools that never dry — old bones surface, and carrion birds circle the sticky ground.', field: '{quicksand:true}', tpl: 'mw',
    names: [['The Black Seep','⚫'],['Bubbling Pool','🫧'],['Mammoth Rib','🦴'],['Scavenger Ring','🦅'],['Sticky Ground','🕸️'],['Oil Slick','🛢️'],['The Tar Monarch','👑']]},
  mbc: {n: 31, name: 'Bone Canyon', icon: '🦴', blurb: 'A dry canyon whose walls are made of fossils — someone has been digging, and something has been waiting.', field: "{misty:true, mistyAs:'burrowDust'}", tpl: 'ml',
    names: [['Fossil Wall','🦴'],['Dig Site','⛏️'],['Ribcage Arch','🏛️'],['Harbinger Ridge','🦅'],['Carrion Court','🪶'],["The Sleeper's Hall",'🕳️'],['The Bone Keeper','👑']]},
  mkf: {n: 33, name: 'Kelp Forest', icon: '🌿', blurb: 'Tall kelp sways in green light — octopus, seals and things that copy whatever they see.', field: '{awash:true}', tpl: 'mk',
    names: [['Holdfast Floor','🪸'],['Green Light','🌿'],['Otter Raft','🦦'],["The Mimic's Grove",'🐙'],['Current Tangle','🌊'],['Canopy Surface','🦭'],['The Octopus Matron','👑']]},
  mbk: {n: 36, name: 'The Broken Siege', icon: '🏚️', blurb: 'A siege abandoned halfway — broken engines, scrap piles and acid pooling in the ditches.', field: '{sulphurFumes:true}', tpl: 'mcm',
    names: [['The Siege Road','🛤️'],['Toppled Tower','🗼'],['Scrap Yard','⚙️'],['Acid Ditch','🧪'],['Dynamite Cache','🧨'],['The Breach','🕳️'],['The Siege Master','👑']]},
  mfj: {n: 37, name: 'The Frozen Fjord', icon: '🏔️', blurb: 'Cold water between black cliffs — ice that shatters at a glance and whales under the floes.', field: '{field:"frozen"}', tpl: 'mi',
    names: [['Ice Floe','🧊'],['Cliff Ledge','🪨'],['The Narrows','🌊'],['Brittle Bay','❄️'],['Whale Song','🐋'],['Glacier Mouth','🏔️'],['The Fjord Lord','👑']]},
};
Object.entries(NEWMAPS).forEach(([id, d]) => { if (newNum[id] !== d.n) throw new Error('number ' + id); });
function newBlock(id) {
  const d = NEWMAPS[id], t = G.CONQUEST_MAPS.find(m => m.id === d.tpl), pre = 61 + Object.keys(NEWMAPS).indexOf(id), bossSlot = d.n % 5 === 0;  // fight key prefix 61.. (unique, not a map number)
  if (t.nodes.length !== 7) throw new Error('template ' + d.tpl);
  const out = [`  // ${STAMP}: Map ${d.n}. A NEW map of the owner's Maps 0-40 order. Its seven fights are PLACEHOLDERS: names mine, decks / leaders copied from ${t.name}'s fights (no Shield override, no Health override: the rules by map number); the last is a boss on every 5th map, else a miniboss. The next card package fills them from its own list (canonical/map-pools.json: empty lists, canonical/map-skills.json says what it features). Art: ART28 (art/maps/${id}.png, art/battlefields/${id}.png).`,
    `  { id:${q(id)}, unlockAfter:"PREV"${d.field ? `, mapField:${d.field}` : ''}, name:${q(d.name)}, icon:${q(d.icon)}, blurb:${q(d.blurb)}, sequential:true,`, '    nodes: ['];
  t.nodes.forEach((n, i) => {
    const k = `${pre}-${i + 1}`, prev = i ? `${pre}-${i}` : null, kind = i === 6 ? (bossSlot ? 'boss' : 'miniboss') : n.kind;
    const parts = [`key:${q(k)}`, `kind:${q(kind)}`, `name:${q(d.names[i][0])}`, `icon:${q(d.names[i][1])}`];
    if (n.leaders) parts.push(`leaders:${q(n.leaders)}`); if (n.showcase) parts.push(`showcase:${q(n.showcase)}`);
    parts.push(`deck:${q(n.deck)}`); parts.push(`requires:${q(prev ? [prev] : [])}`);
    out.push(`      { ${parts.join(', ')} /* ${STAMP}: placeholder fight, deck copied from ${t.name} ${n.key} (to be filled by the next package) */ },`);
  });
  out.push('    ]},'); return out;
}
// ---- 4. assemble: the first 51 blocks into the old main slots (sub blocks stay), the 12 surplus blocks right after the last slot
const NEWB = {}; NEW.forEach(id => { NEWB[id] = blocks[id] ? blocks[id].slice() : null; });
Object.keys(NEWMAPS).forEach(id => { NEWB[id] = newBlock(id); });
const prevOf = i => NEW[i - 1] === 'tw' ? NEW[i - 2] : NEW[i - 1];
const rep = (arr, id, prev) => {
  const hi = arr.findIndex(l => /nodes:/.test(l)); const end = hi < 0 ? arr.length : hi + 1; let done = false;
  for (let i = 0; i < end && !done; i++) { const m = /unlockAfter:"[^"]*"/.exec(arr[i]); if (m) { arr[i] = arr[i].replace(m[0], `unlockAfter:${q(prev)}`); done = true; } }
  if (!done) { const i = arr.findIndex(l => l.startsWith(`  { id:"${id}"`)); arr[i] = arr[i].replace(`{ id:"${id}", `, `{ id:"${id}", unlockAfter:${q(prev)}, `); }
};
NEW.forEach((id, i) => { if (!i || id === 'tw') return; const b = NEWB[id];
  if (NEWMAPS[id]) b.forEach((l, j) => { b[j] = l.replace('unlockAfter:"PREV"', `unlockAfter:${q(prevOf(i))}`); }); else rep(b, id, prevOf(i)); });
// renames (name; blurb where the old one no longer fits)
const RENAME = {mtg: ['Tranquil Glade', 'Windfall Orchard', 'Apples fall faster than anyone can gather them — and rabbits, deer and hawks all come for the windfall.', '🍎'],
  mr: ['The Redwood Deep', 'Redwood Giants'], mv: ['Edelweiss Meadow', 'The Scout Camp', 'A scouts’ camp in the high meadow — tents, signal smoke and bounty notices nailed to every post.'],
  mrf: ['The River Fort', 'The Watchtowers', 'A line of stone towers on the frontier — every wall braced, every blade sharpened, every attack answered.'],
  mdd: ['Deep Jungle: Dusk', 'The Jungle', 'Deep jungle under a dripping canopy — dart frogs, webs and hungry things in the leaves.'],
  msf: ['The Strangler Fig', 'The Cenote', 'A flooded sinkhole in the jungle where the sun falls in one beam — and eggs hatch in the dark water.'],
  m21: ['The Quiet Summit', 'The Frozen Crown'], m3: ['Ashen Spurn', 'Ashen Slopes']};
Object.entries(RENAME).forEach(([id, [from, to, blurb, icon]]) => { const b = NEWB[id], i = b.findIndex(l => l.includes(`name:"${from}"`)); if (i < 0) throw new Error('rename ' + id);
  b[i] = b[i].replace(`name:"${from}"`, `name:"${to}" /* ${STAMP}: was ${from} */`);
  if (blurb) { const m = /blurb:"([^"]*)"/.exec(b[i]); if (!m) throw new Error('blurb ' + id); b[i] = b[i].replace(m[0], `blurb:${q(blurb)}`); }
  if (icon) b[i] = b[i].replace(/icon:"[^"]*"/, `icon:${q(icon)}`); });
MOVED.forEach(id => { NEWB[id].unshift(`  // ${STAMP}: moves from Map ${oldNum[id]} to Map ${newNum[id]} (after Map 40, unchanged: nothing deleted).`); });
const slotSpans = spans.slice().sort((x, y) => x[1] - y[1]);
const out = []; let pos = 0;
slotSpans.forEach(([id, a, e], i) => { out.push(...L.slice(pos, a)); out.push(...NEWB[NEW[i]]); pos = e + 1; if (i === slotSpans.length - 1) NEW.slice(51).forEach(x => out.push(...NEWB[x])); });
out.push(...L.slice(pos));
let t = out.join('\n');
function once(a, b) { if (t.split(a).length !== 2) throw new Error('not once: ' + a.slice(0, 60)); t = t.replace(a, () => b); }
// ---- 5. number-keyed tables: rows follow their maps
const oldToNew = {}; cur.forEach(id => { if (newNum[id] != null) oldToNew[oldNum[id]] = newNum[id]; });
function rekeyObj(lit) { const o = eval('(' + lit + ')'); const rows = Object.keys(o).map(k => [oldToNew[k] != null ? oldToNew[k] : null, o[k]]).filter(r => r[0] != null).sort((x, y) => x[0] - y[0]);
  return '{' + rows.map(([k, v]) => `${k}: [${v.map(x => `'${x}'`).join(', ')}]`).join(', ') + '}'; }
['MAP_SPECIAL_SKILL_NAMES', 'MAP_FOCUS_SKILLS'].forEach(name => {
  const i = t.indexOf(`const ${name} = {`), j = t.indexOf('};', i); if (i < 0 || j < 0) throw new Error(name);
  const lit = t.slice(i + `const ${name} = `.length, j + 1); t = t.slice(0, i) + `const ${name} = ` + rekeyObj(lit) + t.slice(j + 1); });
once('const MAP_SPECIAL_SKILL_NAMES = ', `// ${STAMP}: the rows follow their maps to the new numbers (the new maps start empty; canonical/map-skills.json says what each features; MAP_FOCUS_SKILLS is re-derived by tools/mapfocus_from_skills_2026_12_13.js)\nconst MAP_SPECIAL_SKILL_NAMES = `);
{ const i = t.indexOf('const WINRATE_REF_DECKS = '), j = t.indexOf('\n', i); const m = /^const WINRATE_REF_DECKS = (.*?);(\s*\/\/.*)?$/.exec(t.slice(i, j)); if (!m) throw new Error('WRD');
  const o = JSON.parse(m[1]); const nr = {}; Object.keys(o.road).forEach(k => { const n = oldToNew[k]; if (n != null) nr[n] = o.road[k]; });
  o.road = Object.fromEntries(Object.keys(nr).map(Number).sort((a, b) => a - b).map(k => [k, nr[k]]));
  t = t.slice(0, i) + 'const WINRATE_REF_DECKS = ' + JSON.stringify(o) + ';' + (m[2] || '') + t.slice(j); }
// ---- 6. registries for the new maps (art ids, music, battlefield class, biome)
const IDS = Object.keys(NEWMAPS), MUSIC = {mfs:'map_snow', mtp:'map_water', msr:'map_water', mcq:'map_cave', mbs:'conquest', mpc:'map_sand', mdv:'map_sand', mtr:'map_swamp', mbc:'map_sand', mkf:'map_water', mbk:'conquest', mfj:'map_snow'};
const BIOME = {mfs:'tundra', mtp:'beach', msr:'reef', mcq:'cave', mbs:'warfield', mpc:'desert', mdv:'desert', mtr:'swamp', mbc:'desert', mkf:'reef', mbk:'castle', mfj:'tundra'};
once('const MAP_MUSIC = {\n', `const MAP_MUSIC = {\n  ${IDS.map(i => `${i}:'${MUSIC[i]}'`).join(', ')}, // ${STAMP}\n`);
once("  mtg:'map-mtg', mcm:'map-mcm',", `  ${IDS.map(i => `${i}:'map-${i}'`).join(', ')}, // ${STAMP}: the twelve new maps' own ART28 art\n  mtg:'map-mtg', mcm:'map-mcm',`);
once("const ART19_BF = new Set(['mtg',", `const ART19_BF = new Set([${IDS.map(i => `'${i}'`).join(',')} /* ${STAMP}: ART28 battle floors */,'mtg',`);
once('const MAP_ART_IDS = new Set(["marena",', `const MAP_ART_IDS = new Set(["marena",${IDS.map(i => `"${i}"`).join(',')},`);
once('const MAP_BIOME_OF = {', `const MAP_BIOME_OF = {${IDS.map(i => `${i}:'${BIOME[i]}'`).join(', ')} /* ${STAMP} */, `);
// ---- 7. the migration and the new-save line
once('const MO4_OLD_CHAIN = ', `// ${STAMP}: the chain before Maps 21-40 followed the owner's table (generated from CONQUEST_MAPS by tools/maps3_2026_12_13.js, same shape); a save from before keeps every map it could open then (p.maps3)\nconst MO5_OLD_CHAIN = ${chainText};\nconst MO4_OLD_CHAIN = `);
once("    // 2026-10-12: the world boss moved from the Sundered Peak's trail", "    if(!p.maps3){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO5_OLD_CHAIN, null, p.keepOpen || [])))]; p.maps3 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} } // MAPS3: once; Maps 21-40 follow the owner's table and 13 maps moved after Map 40, every map open before stays open (completed fights are mapId:key and need no change)\n    // 2026-10-12: the world boss moved from the Sundered Peak's trail");
once('bio1205:1, maps2:1}', 'bio1205:1, maps2:1, maps3:1}');
fs.writeFileSync(P, t);
// ---- 8. the other id lists
function patch(file, a, b) { let s = fs.readFileSync(file, 'utf8'); if (s.split(a).length !== 2) throw new Error('not once in ' + file + ': ' + a); fs.writeFileSync(file, s.replace(a, () => b)); }
patch('assemble_arena.py', '["tg", "cm", "rf", "dd", "sf", "sn", ', '["tg", "cm", "rf", "dd", "sf", "sn", ' + IDS.map(i => `"${i.slice(1)}"`).join(', ') + ', ');
const TH = {mfs:'tundra-ice', mtp:'coast', msr:'reef-ocean', mcq:'caves', mbs:'village-keep', mpc:'desert-glass', mdv:'desert-glass', mtr:'swamp', mbc:'desert-glass', mkf:'mangrove', mbk:'village-keep', mfj:'tundra-ice'};
patch('tools/unit_themes.js', "mtg:'meadow-forest', mcm:'village-keep',", IDS.map(i => `${i}:'${TH[i]}'`).join(', ') + ` /* ${STAMP} */, mtg:'meadow-forest', mcm:'village-keep',`);
// art: map picture 256x144 and battle floor 256x256 (ART28), Windfall Orchard replaces the Tranquil Glade's
const SLUG = {mtg:'windfall-orchard', mfs:'frostbitten-shore', mtp:'tide-pools', msr:'storm-reef', mcq:'copper-quarry', mbs:'border-skirmish', mpc:'painted-canyon', mdv:'death-valley', mtr:'tar-pits', mbc:'bone-canyon', mkf:'kelp-forest', mbk:'broken-siege', mfj:'frozen-fjord'};
Object.entries(SLUG).forEach(([id, s]) => { fs.copyFileSync(`/home/claude/art28/fin/${s}_map.png`, `art/maps/${id}.png`); fs.copyFileSync(`/home/claude/art28/fin/${s}_battlefield.png`, `art/battlefields/${id}.png`); });
console.log('ok', NEW.map((id, i) => i + ' ' + id).join(' | '));
