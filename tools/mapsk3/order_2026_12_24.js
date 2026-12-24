#!/usr/bin/env node
// 2026-12-24 (package MAPSK3, owner 12-24 11:51 item 1: "Swap map 2 with 3"): Pebble Beach becomes Map 2 and Clovermead Map 3 in the game's order.
// The order lives in CONQUEST_MAPS (mapNumberOf / skirmishCode read the position) and the unlock chain (unlockAfter); saves key by map id, so a
// one-time migration (p.mapsk3, the chain before this package as MO6_OLD_CHAIN) keeps every map a save could open. Number-keyed rows that follow
// their map: MAP_SPECIAL_SKILL_NAMES (Pebble Beach's Loyal 3 -> 2), the Tide Pooler achievement (Pebble Beach by id, not Map 3). MAP_FOCUS_SKILLS
// is re-derived from canonical/map-skills.json (tools/mapfocus_from_skills_2026_12_13.js). Idempotent; fails loudly when a line it expects is gone.
//   node tools/mapsk3/order_2026_12_24.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), P = path.join(ROOT, 'arena_app.js');
const STAMP = '2026-12-24 (MAPSK3, owner 12-24 11:51 item 1)';
let t = fs.readFileSync(P, 'utf8');
if (t.includes('const MO6_OLD_CHAIN = ')) { console.log('already applied'); process.exit(0); }
// ---- 1. the chain before this package (same shape as MO5: main map [unlockAfter]; side map [host, fight, gate map, days]), read before anything moves
const G = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, chain = {};
G.CONQUEST_MAPS.forEach(m => { if (m.reserved) return;
  if (!m.sub) chain[m.id] = [m.unlockAfter || ''];
  else if (m.id === 'mtut') chain[m.id] = ['m1', '', ''];
  else { const e = m.entry || {}; const c = [m.parent, e.after || '', e.afterMapCleared || '']; if (e.afterDays) c.push(e.afterDays); chain[m.id] = c; } });
if (chain.mq[0] !== 'mf' || chain.mb[0] !== 'mq' || chain.mp[0] !== 'mb') throw new Error('MAPSK3: the chain is not Thistlewood -> Clovermead -> Pebble Beach -> Lilypad Reach');
// ---- 2. move the Pebble Beach block (its leading comments too) in front of Clovermead's
let L = t.split('\n');
function span(id) { const s = L.findIndex(l => l.startsWith(`  { id:"${id}"`)); if (s < 0) throw new Error('MAPSK3: no block ' + id);
  let a = s; while (/^\s*\/\//.test(L[a - 1])) a--; let e = s; while (!/^    \]\},/.test(L[e])) e++; return [a, e]; }
const [qa] = span('mq'), [ba, be] = span('mb'); if (ba < qa) throw new Error('MAPSK3: Pebble Beach already sits before Clovermead');
const blk = L.slice(ba, be + 1); L.splice(ba, be - ba + 1); L.splice(qa, 0, `  // ${STAMP}: Map 2 (was Map 3; Clovermead, the block below, is Map 3).`, ...blk);
t = L.join('\n');
function once(a, b) { if (t.split(a).length !== 2) throw new Error('MAPSK3: not once: ' + a.slice(0, 80)); t = t.replace(a, () => b); }
once('{ id:"mb", unlockAfter:"mq",', `{ id:"mb", unlockAfter:"mf" /* ${STAMP}: after Thistlewood (was after Clovermead) */,`);
once('{ id:"mq", unlockAfter:"mf",', `{ id:"mq", unlockAfter:"mb" /* ${STAMP}: after Pebble Beach (was after Thistlewood) */,`);
once('{ id:"mp", unlockAfter:"mb",', `{ id:"mp", unlockAfter:"mq" /* ${STAMP}: after Clovermead, Map 3 (was after Pebble Beach) */,`);
// ---- 3. the migration and the new-save flag
once('const MO5_OLD_CHAIN = ', `// ${STAMP}: the chain before Pebble Beach and Clovermead swapped (generated from CONQUEST_MAPS by tools/mapsk3/order_2026_12_24.js, same shape); a save from before keeps every map it could open then (p.mapsk3)\nconst MO6_OLD_CHAIN = ${JSON.stringify(chain)};\nconst MO5_OLD_CHAIN = `);
once("    // 2026-10-12: the world boss moved from the Sundered Peak's trail", "    if(!p.mapsk3){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO6_OLD_CHAIN, null, p.keepOpen || [])))]; p.mapsk3 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} } // MAPSK3: once; Pebble Beach is Map 2 and Clovermead Map 3, every map open before stays open (completed fights are mapId:key and need no change)\n    // 2026-10-12: the world boss moved from the Sundered Peak's trail");
once('bio1205:1, maps2:1, maps3:1}', 'bio1205:1, maps2:1, maps3:1, mapsk3:1}');
// ---- 4. number-keyed rows that follow their map
once("const MAP_SPECIAL_SKILL_NAMES = {1: ['Esprit'], 3: ['Loyal'],", `// ${STAMP}: Pebble Beach's row (Loyal) follows it to Map 2\nconst MAP_SPECIAL_SKILL_NAMES = {1: ['Esprit'], 2: ['Loyal'],`);
once("const pm = CONQUEST_MAPS.find(m=> m.id === mapIdAt(3) /* 2026-12-05 (MAPORDER3): Pebble Beach is Map 3 */);", `const pm = CONQUEST_MAPS.find(m=> m.id === 'mb' /* ${STAMP}: Pebble Beach by id (Map 2 now; was mapIdAt(3)) */);`);
once("progress: ()=> cos2MapFights(3) /* MAPORDER3: Pebble Beach is Map 3 */", `progress: ()=> cos2MapFights(mapNumberOf('mb')) /* ${STAMP}: Pebble Beach by id (was cos2MapFights(3)) */`);
fs.writeFileSync(P, t);
console.log('MAPSK3 order: Pebble Beach Map 2, Clovermead Map 3; MO6_OLD_CHAIN + p.mapsk3; MAP_SPECIAL_SKILL_NAMES 3 -> 2; Tide Pooler by id');
