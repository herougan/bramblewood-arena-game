'use strict';
// 2026-12-12 (package MAPS2, owner 12-12 01:57: "release the update - with the maps and cards all updated in game too"): the owner's Maps 0-40 order into arena_app.js.
// Reorders the main CONQUEST_MAPS blocks (sub maps stay put), re-chains unlockAfter, adds six new maps (placeholder decks copied from a neighbour, to be filled by the
// next card package), renames the Briar Glade, rekeys the number-keyed tables, and adds the one-time save migration mo1212 (every map open before stays open).
// Run once from the repo root: node tools/maps2_2026_12_12.js
const fs = require('fs');
const G = require('./lib_bramble.js').G;
const P = 'arena_app.js'; let L = fs.readFileSync(P, 'utf8').split('\n');
const STAMP = '2026-12-12 (MAPS2, owner 12-12 01:57)';
const cur = G.CONQUEST_MAPS.filter(m => !m.sub).map(m => m.id);          // current main order
const oldNum = Object.fromEntries(cur.map((id, i) => [id, i]));
const NEW = ['m1','mf','mq','mb','mp','mc','mw','m8','mu','m4','mh','mtg','mr','mk','m2','m7','ml','m5','my','md','mpd','mt','m6','mi','m22','m10','mv','m21','mbb','mcm','mrf','mo','mwg','mjr','mdd','msf','msn','m3','m9','me','m11','m23','m24','mj','r23','r24','r25','r26','r27','r28','tw'];
if (NEW.length !== 51) throw new Error('order length ' + NEW.length);
const newNum = Object.fromEntries(NEW.map((id, i) => [id, i]));
// ---- 1. the old unlock chain (MO4_OLD_CHAIN), read before anything changes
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
spans.forEach((s, i) => { if (i && s[1] <= spans[i - 1][2] ) throw new Error('overlap ' + s[0]); });
const blocks = Object.fromEntries(spans.map(([id, a, e]) => [id, L.slice(a, e + 1)]));
// ---- 3. new maps
const q = JSON.stringify;
const NEWMAPS = {
  mtg: {name: 'Tranquil Glade', icon: '🌿', blurb: 'A sunlit glade where rabbits and deer raise their young — and the hawks have learned to wait.', field: '{field:"rain"}', tpl: 'mh', pre: '25',
    names: [['Clover Path','🍀'],['Nursery Warren','🐇'],['Fawn Hollow','🦌'],['Dewfall Meadow','💧'],['Hawk Shadow','🦅'],['The Quiet Stand','🌳'],['The Doe Mother','👑']]},
  mcm: {name: 'The Caravan Market', icon: '🐫', blurb: 'A walled market city where every caravan meets — haggling, pickpockets and guards who look the other way.', field: null, tpl: 'mbb', pre: '26',
    names: [['Spice Row','🌶️'],['Camel Yard','🐫'],['Pickpocket Alley','👛'],['The Gate Toll','🚪'],['Grain Hall','🌾'],['The Bazaar Guard','🛡️'],['The Caravan Master','👑']]},
  mrf: {name: 'The River Fort', icon: '🏰', blurb: 'Where the Legion holds the ford — palisades, war drums and a long wall of arrow slits.', field: '{arrowSlits:true}', tpl: 'mbb', pre: '27',
    names: [['The Ford','🌊'],['Palisade Gate','🚧'],['Drum Tower','🥁'],['The Fossil Pit','🦴'],['Sally Port','🚪'],['The Siege Yard','🏹'],['The Fort Commander','👑']]},
  mdd: {name: 'Deep Jungle: Dusk', icon: '🌇', blurb: 'The light goes amber under the canopy as the day shift hands over to the night one.', field: '{field:"rain", tangledRoots:true}', tpl: 'mjr', pre: '28',
    names: [['Amber Light','🌇'],['Vine Crossing','🌿'],['The Mimic Bough','🦋'],['Dart Frog Pool','🐸'],['Spider Silk','🕸️'],['Dusk Chorus','🎶'],['The Dusk Queen','👑']]},
  msf: {name: 'The Strangler Fig', icon: '🌳', blurb: 'A moonlit fig that has swallowed its host whole — and everything that lives in its hollows.', field: '{phase:"night", misty:true, tangledRoots:true}', tpl: 'mjr', pre: '29',
    names: [['Aerial Roots','🌿'],['The Wasp Gallery','🐝'],['Hollow Trunk','🕳️'],['Fig Fall','🍈'],['Moonlit Boughs','🌙'],['The Strangled Giant','🌳'],['The Fig Warden','👑']]},
  msn: {name: 'Storm Night', icon: '⛈️', blurb: 'A jungle storm at night — rain loud enough to hide anything, and lightning that shows too much.', field: '{phase:"night", field:"rain"}', tpl: 'mjr', pre: '30',
    names: [['First Thunder','🌩️'],['The Flooded Trail','🌊'],['Lightning Snag','⚡'],['Sheet Rain','🌧️'],['Glow in the Dark','🍄'],['The Eye of the Storm','🌀'],['The Storm Caller','👑']]},
};
function newBlock(id) {
  const d = NEWMAPS[id], t = G.CONQUEST_MAPS.find(m => m.id === d.tpl);
  const out = [`  // ${STAMP}: Map ${newNum[id]}. A NEW map of the owner's Maps 0-40 order. Its seven fights are PLACEHOLDERS: names mine, decks / leaders copied from ${t.name}'s fights (no Shield override, no Health override: the rules by map number) until the next card package fills them from its own list (canonical/map-pools.json: empty lists). ART27 hook: map and battlefield art are in art/maps/${id}.png and art/battlefields/${id}.png.`,
    `  { id:${q(id)}, unlockAfter:"PREV"${d.field ? `, mapField:${d.field}` : ''}, name:${q(d.name)}, icon:${q(d.icon)}, blurb:${q(d.blurb)}, sequential:true,`, '    nodes: ['];
  t.nodes.forEach((n, i) => {
    const k = `${d.pre}-${i + 1}`, prev = i ? `${d.pre}-${i}` : null;
    const parts = [`key:${q(k)}`, `kind:${q(n.kind)}`, `name:${q(d.names[i][0])}`, `icon:${q(d.names[i][1])}`, 'shieldOverride:0'.replace('shieldOverride:0', '')].filter(Boolean);
    if (n.leaders) parts.push(`leaders:${q(n.leaders)}`); if (n.showcase) parts.push(`showcase:${q(n.showcase)}`);
    parts.push(`deck:${q(n.deck)}`); parts.push(`requires:${q(prev ? [prev] : [])}`);
    out.push(`      { ${parts.join(', ')} /* ${STAMP}: placeholder fight, deck copied from ${t.name} ${n.key} (to be filled by the next package) */ },`);
  });
  out.push('    ]},'); return out;
}
// ---- 4. assemble: the new order into the old main slots (sub blocks and everything between stay where they are)
const NEWB = {}; NEW.forEach(id => { NEWB[id] = blocks[id] ? blocks[id].slice() : null; });
Object.keys(NEWMAPS).forEach(id => { NEWB[id] = newBlock(id); });
// reserved slots that become real maps (r18..r22, and r29) are dropped; Open Blue and r23.. move
const dropped = cur.filter(id => !NEW.includes(id));
if (dropped.join() !== 'r18,r19,r20,r21,r22,r29') throw new Error('dropped ' + dropped);
// unlockAfter per new order
const rep = (arr, id, prev) => {
  const hi = arr.findIndex(l => /nodes:/.test(l)); const end = hi < 0 ? arr.length : hi + 1; let done = false;
  for (let i = 0; i < end && !done; i++) { const m = /unlockAfter:"[^"]*"/.exec(arr[i]); if (m) { arr[i] = arr[i].replace(m[0], prev ? `unlockAfter:${q(prev)}` : '').replace(/\{ id:"(\w+)", ,/, '{ id:"$1",'); done = true; } }
  if (!done && prev) { const i = arr.findIndex(l => l.startsWith(`  { id:"${id}"`)); arr[i] = arr[i].replace(`{ id:"${id}", `, `{ id:"${id}", unlockAfter:${q(prev)}, `); }
};
NEW.forEach((id, i) => { if (!i) return; const b = NEWB[id]; if (b[b.length - 1].includes('Reserved') || id === 'tw') { if (id !== 'tw') rep(b, id, id === 'r23' ? 'mj' : NEW[i - 1]); return; }
  if (NEWMAPS[id]) b.forEach((l, j) => { b[j] = l.replace('unlockAfter:"PREV"', `unlockAfter:${q(NEW[i - 1])}`); }); else rep(b, id, NEW[i - 1]); });
// the Briar Glade renames, the Open Blue's header note
{ const b = NEWB.mh; const i = b.findIndex(l => l.includes('name:"The Briar Glade"')); if (i < 0) throw new Error('mh name'); b[i] = b[i].replace('name:"The Briar Glade"', 'name:"Briar Garden" /* ' + STAMP + ': was The Briar Glade (Tranquil Glade is the new Map 11) */'); }
{ const b = NEWB.mj; b.unshift(`  // ${STAMP}: The Open Blue moves after Map 40 (Map 43, unchanged: nothing deleted); it opens after Goldfeather Keep.`); }
// splice
const slotSpans = spans.slice().sort((x, y) => x[1] - y[1]);
const slotOrder = NEW.slice();   // the i-th main slot gets the i-th new block, EXCEPT the slot count differs (51 slots both); keep it positional
if (slotSpans.length !== NEW.length) throw new Error('slot count');
const out = []; let pos = 0;
slotSpans.forEach(([id, a, e], i) => { out.push(...L.slice(pos, a)); out.push(...NEWB[slotOrder[i]]); pos = e + 1; });
out.push(...L.slice(pos));
L = out;
let t = L.join('\n');
// ---- 5. sub maps' shieldMap (Briar Garden 10, Coral Current 15) and their comments
function once(a, b) { if (t.split(a).length !== 2) throw new Error('not once: ' + a.slice(0, 60)); t = t.replace(a, () => b); }
{ const a = t.length; t = t.replace(/(\{ id:"mz"[^\n]*?shieldMap:)9\b/, `$1${'10'} /* ${STAMP}: Briar Garden is Map 10 */`); if (t.length === a) throw new Error('mz shieldMap');
  const b = t.length; t = t.replace(/(\{ id:"ms"[^\n]*?shieldMap:)14\b/, `$1${'15'} /* ${STAMP}: Coral Current is Map 15 */`); if (t.length === b) throw new Error('ms shieldMap'); }
// ---- 6. number-keyed tables: rows follow their maps
const oldToNew = {}; cur.forEach(id => { if (newNum[id] != null) oldToNew[oldNum[id]] = newNum[id]; });
function rekeyObj(lit) { // lit: '{0: [...], 1: ...}' evaluated, re-emitted in the file's single-quote style
  const o = eval('(' + lit + ')'); const rows = Object.keys(o).map(k => [oldToNew[k] != null ? oldToNew[k] : null, o[k]]).filter(r => r[0] != null).sort((x, y) => x[0] - y[0]);
  return '{' + rows.map(([k, v]) => `${k}: [${v.map(x => `'${x}'`).join(', ')}]`).join(', ') + '}';
}
['MAP_SPECIAL_SKILL_NAMES', 'MAP_FOCUS_SKILLS'].forEach(name => {
  const i = t.indexOf(`const ${name} = {`), j = t.indexOf('};', i); if (i < 0 || j < 0) throw new Error(name);
  const lit = t.slice(i + `const ${name} = `.length, j + 1); t = t.slice(0, i) + `const ${name} = ` + rekeyObj(lit) + t.slice(j + 1);
});
once("const MAP_SPECIAL_SKILL_NAMES = ", `// ${STAMP}: the rows follow their maps to the new numbers (Maps 9-16 and 24-40 move; the new maps 11, 29, 30, 34-36 start empty, canonical/map-skills.json says what they feature)\nconst MAP_SPECIAL_SKILL_NAMES = `);
// WINRATE_REF_DECKS.road
{ const i = t.indexOf('const WINRATE_REF_DECKS = '), j = t.indexOf('\n', i); let line = t.slice(i, j); const m = /^const WINRATE_REF_DECKS = (.*?);(\s*\/\/.*)?$/.exec(line); if (!m) throw new Error('WRD');
  const o = JSON.parse(m[1]); const nr = {}; Object.keys(o.road).forEach(k => { const n = oldToNew[k]; if (n != null) nr[n] = o.road[k]; }); // the new maps have no reference deck yet (the next package builds them)
  o.road = Object.fromEntries(Object.keys(nr).map(Number).sort((a, b) => a - b).map(k => [k, nr[k]]));
  t = t.slice(0, i) + 'const WINRATE_REF_DECKS = ' + JSON.stringify(o) + ';' + (m[2] || '') + t.slice(j); }
// ---- 7. the migration and the new-save line
once('const MO3_OLD_CHAIN = ', `// ${STAMP}: the chain before the owner's Maps 0-40 order (generated from CONQUEST_MAPS by tools/maps2_2026_12_12.js, same shape; mapId: [host or unlockAfter, fight, gate map, days]); a save from before keeps every map it could open then (p.maps2)\nconst MO4_OLD_CHAIN = ${chainText};\nconst MO3_OLD_CHAIN = `);
once("    // 2026-10-12: the world boss moved from the Sundered Peak's trail", "    if(!p.maps2){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO4_OLD_CHAIN)))]; p.maps2 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} } // MAPS2: once; the owner's Maps 0-40 order moved maps, every map open before stays open (completed fights are mapId:key and need no change)\n    // 2026-10-12: the world boss moved from the Sundered Peak's trail");
once('mo1130:1, mo1205:1, bio1205:1}', 'mo1130:1, mo1205:1, bio1205:1, maps2:1}');
fs.writeFileSync(P, t);
console.log('ok', NEW.map((id, i) => i + ' ' + id).join(' | '));
