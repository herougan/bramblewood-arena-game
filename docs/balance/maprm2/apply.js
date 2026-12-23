#!/usr/bin/env node
// 2026-12-24 (package MAPRM2): the arena_app.js half of the pass, apart so it can be dropped and re-run over another branch's arena_app.js.
// Idempotent; fails loudly when a line it expects is gone. node docs/balance/maprm2/apply.js
'use strict';
const fs = require('fs'), path = require('path'), APP = path.join(__dirname, '..', '..', '..', 'arena_app.js');
let lines = fs.readFileSync(APP, 'utf8').split('\n'), done = [];
const one = (pre, what) => { const at = lines.map((l, i) => l.startsWith(pre) ? i : -1).filter(i => i >= 0); if (at.length !== 1) throw new Error('MAPRM2: ' + what + ' found ' + at.length + ' times'); return at[0]; };
// Map 1's focus row gains Regenerate (canonical/map-skills.json "mf"), or the Hazel Coppice's skill would be To remove there
{ const i = one('const MAP_FOCUS_SKILLS = {', 'MAP_FOCUS_SKILLS'), m = /\b1: \[([^\]]*)\]/.exec(lines[i]); if (!m) throw new Error('MAPRM2: no Map 1 row');
  if (!m[1].includes("'regen'")) { lines[i] = lines[i].replace(m[0], `1: [${m[1]}, 'regen']`) + ' // 2026-12-24 (MAPRM2): row 1 gains Regenerate (the Hazel Coppice)'; done.push('Map 1 row + regen'); } }
// Fights: the card that left a map's lists leaves its CPU decks and leaders too (tools/maprm2_data_2026_12_24.js LIST). node -> {out: in}
const HEDGE = { 'hedgehog-scout': 'hazel-coppice' }, BIT = { 'booming-bittern': 'barrow-leech-bat' }, BOX = { 'box-turtle': 'nutria-reedcutter' }, VUL = { 'stonedrop-vulture': 'scree-goat' };
const SWORN = { 'sworn-shieldbearer': 'quarry-troll' }, MULE = { 'pack-mule': 'arctic-tern' }, PIR = { 'piranha-shoal': 'river-mink' }, CAT = { 'meerkat-sentry': 'dhole-runner' }, HARE = { 'frost-hare-sprinter': 'gannet-nestweaver' };
const FEN = { 'static-fennec': 'pale-oryx' }, OCT = { 'blue-ringed-octopus': 'beluga' }, MOLE = { 'naked-mole-rat-digger': 'ember-jackal' };
const NODES = {
  '1-5': HEDGE, '68-1': BIT, '68-4': BIT, '68-6': BIT,
  '11-10': { 'red-billed-chough': 'cliff-swallow' }, '11-A-2': { 'eagle-owl-quartermaster': 'firetail-trickster' },
  '34-1': BOX, '34-2': BOX, '34-4': BOX, '34-5': BOX, '34-6': BOX,
  '23-3': Object.assign({}, SWORN, MULE), '23-4': Object.assign({}, SWORN, MULE), '23-5': Object.assign({}, SWORN, MULE), '23-6': Object.assign({ 'meerkat-sentry': 'chipmunk-cavalry' }, SWORN), '23-7': SWORN, '23-8': MULE,
  // 20-1: the Fire-chaser Beetle (Refining, a Map 40 premiere) takes the Pack Mule's place, so the first fight shows one new skill (SKSPREAD2-1)
  '20-1': { 'pack-mule': 'fire-chaser-beetle' }, '20-4': MULE, '20-8': MULE, '20-9': MULE, '20-2': { 'yeti-chieftain': 'dhole-matriarch' },
  '35-1': { 'pack-mule': 'hooded-pitohui' }, '35-5': { 'pack-mule': 'hooded-pitohui' }, '35-7': { 'pack-mule': 'hooded-pitohui' }, '26-4': { 'pack-mule': 'tax-collector-teal' },
  '30-3': FEN, '30-5': FEN, '30-7': FEN, '20-A-1': { 'thunder-lizard': 'salamander-pyromancer' },
  '62-6': OCT, '62-7': OCT, '69-3': MOLE, '69-6': MOLE,
  '21-1': VUL, '21-3': VUL, '21-4': VUL, '21-6': VUL,
  '36-1': PIR, '36-2': PIR, '36-3': PIR, '36-4': PIR, '36-5': PIR, '36-6': PIR, '36-7': PIR,
  '65-1': CAT, '65-2': CAT, '65-3': CAT, '65-4': CAT, '65-6': CAT,
  '72-1': HARE, '72-2': HARE, '72-6': HARE, '72-7': HARE, '17-3': { 'frost-hare-sprinter': 'hedgerow-shrew' } };
for (const [key, swaps] of Object.entries(NODES)) {
  const at = lines.map((l, i) => l.startsWith(`      { key:"${key}",`) ? i : -1).filter(i => i >= 0); if (at.length !== 1) throw new Error('MAPRM2: fight ' + key + ' found ' + at.length + ' times');
  // the line's live code only: its /* history */ comments keep the old decks
  const parts = lines[at[0]].split(/(\/\*.*?\*\/)/), was = [];
  let did = false, seen = new Set(), deckAt = -1;
  for (let p = 0; p < parts.length; p += 2) {
    parts[p] = parts[p].replace(/\bdeck:(\{[^}]*\})/, (all, d) => { const deck = JSON.parse(d), out = {}; let hit = false;
      for (const [k, n] of Object.entries(deck)) { const to = swaps[k]; if (to) hit = true; const id = to || k; seen.add(id); out[id] = (out[id] || 0) + n; }
      if (!hit) return all; did = true; deckAt = p; was.push(d); return 'deck:' + JSON.stringify(out); });
    for (const [o, n] of Object.entries(swaps)) { const t = parts[p].replace(/\b(leaders:\[[^\]]*\]|showcase:"[^"]*"|cardLevels:\{[^}]*\})/g, f => f.split(`"${o}"`).join(`"${n}"`)); if (t !== parts[p]) { parts[p] = t; did = true; } }
  }
  const code = parts.filter((_, i) => !(i % 2)).join(''), left = Object.keys(swaps).filter(o => code.includes(`"${o}"`)), miss = Object.values(swaps).filter(n => !code.includes(`"${n}"`));
  if (left.length || miss.length) throw new Error(`MAPRM2: fight ${key} still holds ${left} / lacks ${miss}`);
  if (did) { const why = ` /* 2026-12-24 (MAPRM2, owner 02:28: a skill this map's rows do not take, or Hedgehog Scout, leaves the map): ${Object.entries(swaps).map(x => x.join(' -> ')).join(', ')}${was.length ? '; deck (was ' + was[0] + ')' : ''} */`;
    const p = deckAt >= 0 ? deckAt : 0; parts[p] = deckAt >= 0 ? parts[p].replace(/\bdeck:\{[^}]*\}/, m => m + why) : parts[p] + why; lines[at[0]] = parts.join(''); done.push(key); }
}
// K14 (owner 10-27: cards not unique to the map, at most 1 copy each and 6 in all): the replacements come from earlier maps, so the fights they
// joined are refilled with the map's own cards (tools/bal7_k14_decks_2026_10_28.js fix(); size, leaders and first-clear cards kept)
const K14 = {
  '72-1': {"ice-crawler":5,"snow-ermine":4,"gannet-nestweaver":1,"beluga":3,"old-sturgeon":1},
  '72-2': {"glasswing-moth":5,"gannet-nestweaver":1,"ice-worm":5,"arctic-fox-raider":3},
  '72-6': {"frostbitten-wolverine":4,"glacier-wolf-pack":3,"walrus-icebreaker":1,"snow-ermine":1,"ice-worm":4,"gannet-nestweaver":1,"mammoth-fossil":4},
  '72-7': {"bowhead-whale":2,"mammoth-fossil":5,"frostbitten-wolverine":4,"ringed-seal":1,"gannet-nestweaver":1,"glasswing-moth":5,"ice-crawler":2},
  '21-1': {"mountain-goat-climber":4,"scree-goat":1,"himalayan-jumping-spider":5,"snowcock":5,"bar-headed-goose-leader":1},
  '21-3': {"glacier-yak":4,"alpine-swift":4,"snowcock":5,"himalayan-jumping-spider":2,"scree-goat":1},
  '21-4': {"alpine-swift":4,"glacier-yak":4,"himalayan-jumping-spider":2,"mountain-goat-climber":4,"scree-goat":1,"snowcock":5},
  '21-6': {"alpine-swift":5,"bar-headed-goose-leader":4,"glacier-yak":5,"scree-goat":1,"alpine-marmot":4},
  '20-2': {"deep-cave-troll":4,"basalt-boar":5,"dhole-matriarch":1,"alpha-howler":2,"obsidian-scorpion":1,"bogfire-newt":4},
  '23-3': {"siege-rhino":2,"howdah-archers":3,"badger-trench-digger":5,"quarry-troll":1,"arctic-tern":1,"village-miller":4},
  '23-4': {"siege-rhino":2,"meerkat-burrower":5,"arctic-tern":1,"quarry-troll":1,"secretary-bird-stomper":3,"cape-buffalo-bulwark":3,"beetle-battering-ram":2},
  '23-5': {"siege-rhino":2,"badger-trench-digger":5,"arctic-tern":1,"beetle-battering-ram":2,"howdah-archers":3,"quarry-troll":1,"marching-elephant":2},
  '23-6': {"siege-rhino":2,"bison-bulldozer":1,"mouse-sapper":1,"pangolin-roller":1,"quarry-troll":1,"acacia-giraffe":1,"chipmunk-cavalry":1,"secretary-bird-stomper":3,"beetle-battering-ram":2},
  '23-7': {"siege-rhino":2,"bison-bulldozer":1,"mouse-sapper":1,"cape-buffalo-bulwark":3,"meerkat-burrower":5,"secretary-bird-stomper":3,"quarry-troll":1,"beetle-battering-ram":1},
  '34-2': {"signal-crayfish":4,"platypus-spur":4,"snapstick-turtle":3,"oilbird":4,"nutria-reedcutter":1},
  '34-4': {"fruit-bat":5,"whip-spider":1,"river-mink":4,"signal-crayfish":4,"muskrat-lodgekeeper":1,"nutria-reedcutter":1,"platypus-spur":1},
  '34-5': {"river-mink":4,"platypus-spur":3,"signal-crayfish":4,"snapstick-turtle":3,"oilbird":2,"nutria-reedcutter":1},
  '34-6': {"muskrat-lodgekeeper":3,"river-mink":4,"whip-spider":1,"oilbird":4,"platypus-spur":4,"nutria-reedcutter":1} };
for (const [key, deck] of Object.entries(K14)) {
  const i = one(`      { key:"${key}",`, 'fight ' + key), m = /deck:(\{[^}]*\})( \/\* 2026-12-24 \(MAPRM2[^*]*\*\/)?/.exec(lines[i]); if (!m) throw new Error('MAPRM2: ' + key + ' has no deck');
  if (m[1] === JSON.stringify(deck)) continue;
  const extra = Object.keys(JSON.parse(m[1])).filter(id => !deck[id]); if (extra.length) throw new Error(`MAPRM2: ${key} holds ${extra}, not in the refill`);
  lines[i] = lines[i].replace(m[0], `deck:${JSON.stringify(deck)}${m[2] || ''} /* 2026-12-24 (MAPRM2, K14): copies of the replacement to the map's own cards; deck (was ${m[1]}) */`); done.push('K14 ' + key); }
// the PvP test decks baked into the game follow canonical/pvp-test-decks.json
{ const P = require('../../../canonical/pvp-test-decks.json').decks, i = lines.findIndex(l => l.includes('/*PVP-TEST-DECKS-START*/')); if (i < 0) throw new Error('MAPRM2: no PvP test deck block');
  const j = lines.findIndex((l, k) => k >= i && l.includes('/*PVP-TEST-DECKS-END*/')); let block = lines.slice(i, j + 1).join('\n'); const d = P.find(x => x.id === 'pvp1-27');
  const a = block.indexOf('/*PVP-TEST-DECKS-START*/') + 24, b = block.indexOf('/*PVP-TEST-DECKS-END*/'), baked = JSON.parse(block.slice(a, b)), x = baked.find(y => y.id === 'pvp1-27'); if (!x) throw new Error('MAPRM2: pvp1-27 is not baked');
  if (x.leader !== d.leader) { let t = block.slice(a, b); t = t.split(x.code).join(d.code); const at = t.indexOf('"pvp1-27"'), head = t.slice(0, at), tail = t.slice(at).replace(`"${x.leader}"`, `"${d.leader}"`); block = block.slice(0, a) + head + tail + block.slice(b); lines.splice(i, j - i + 1, ...block.split('\n')); done.push('pvp1-27 leader ' + d.leader); } }
// the winrate reference decks (what a player holds on the road): the parked cards leave them too
{ const i = one('const WINRATE_REF_DECKS = ', 'WINRATE_REF_DECKS'); let t = lines[i];
  for (const [o, n] of Object.entries({ 'red-billed-chough': 'cave-swiftlet', 'stonedrop-vulture': 'scree-goat' })) t = t.replace(/\{[^{}]*\}/g, d => { if (!d.includes(`"${o}":`)) return d; const out = {}; for (const [k, c] of Object.entries(JSON.parse(d))) { const id = k === o ? n : k; out[id] = (out[id] || 0) + c; } return JSON.stringify(out); });
  if (t !== lines[i]) { lines[i] = t; done.push('reference decks drop the parked cards'); } }
fs.writeFileSync(APP, lines.join('\n'));
console.log('MAPRM2 apply:', done.join('; ') || 'already applied');
