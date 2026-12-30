#!/usr/bin/env node
// 2026-11-13 (package UI53, owner 17:29 #1 #2 #4): Venom / Bleed pips carry their count, the battle hover lists the unit's live tokens and statuses,
// a Guardian's plates follow the card's tile, and a new skill in the Map cards window is red. Source checks (no browser).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = rel=> fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } };
const app = read('arena_app.js'), tpl = read('arena_template.html');

// 1 pips: Venom and Bleed show their count (a bare 1 is dropped by ui14ChipCount like every chip)
ok(/function ui7PoisonChip[^\n]*>☠\$\{c\.poison\}<\/span>/.test(app), 'the Venom pip says ☠ and its count');
ok(/function ui30BleedChip[^\n]*>🩸\$\{c\.bleed\}<\/span>/.test(app), 'the Bleed pip says 🩸 and its count');
{ const fn = new Function('return ' + app.match(/function ui14ChipCount\(b\)\{[^\n]*\}/)[0].replace(/^function ui14ChipCount/, 'function'))();
  ok(fn('<span class="abadge poison">☠4</span>').includes('☠4'), 'Venom 4 keeps its 4');
  ok(fn('<span class="abadge poison">☠1</span>') === '<span class="abadge poison">☠</span>', 'Venom 1 stays the bare icon'); }
ok(/status-chips > \.abadge\.poison\{padding:0 calc\(var\(--sc-h\) \* \.16\) !important; width:auto; min-width:var\(--sc-h\);\}/.test(tpl), 'the Venom chip grows to fit its count');
// every counted pip builder prints a number after its icon
['scar', 'exposed', 'creativity', 'prayerTokens', 'asleep', 'paralyzed', 'shocked', 'corrode', 'staggered', 'irradiation', 'gpoison', 'silenced', 'stymied', 'exhaust', 'brittle', 'exploit', 'ffCounters', 'sk2Berries', 'water', 'burn', 'bound', 'webbed', 'toxin'].forEach(f=>
  ok(new RegExp('\\$\\{c\\.' + f + '\\}<\\/span>|\\$\\{n\\}<\\/span>|\\$\\{b\\}<\\/span>').test(app), `a pip shows c.${f}`));

// 1b hover: the unit's live rows are in the sheet and follow it
ok(/function ui53StatusHTML\(uid\)\{ const c = currentCardByUid\(uid\); return c \? liveStatusGlossHTML\(c\) : ''; \}/.test(app), 'ui53StatusHTML reads the live unit');
ok(/\$\{!liveCard && opts\.logUid != null \? ui53StatusHTML\(opts\.logUid\)/.test(app), 'fullCardHTML adds the live rows above the battle log');
ok(/const og = pop\.querySelector\('\.live-status-gloss'\), g = ui53StatusHTML\(lc\.uid\)/.test(app), 'the open hover refreshes the rows');

// 2 Guardian plates follow the tile
ok(/function ui53PlatesOn\(\)/.test(app) && /new MutationObserver\(l=>\{ for\(const r of l\) ui53Plate\(r\.target\); \}\)/.test(app) && /gp\.style\.transform = v/.test(app), 'a change of the tile\'s style copies its transform onto the plates (2026-12-31, LAG4: was a GSAP tick)');
ok(/if\(guards\) ui53PlatesOn\(\);/.test(app), 'the follower starts when a Guardian is drawn');
ok(/renderBoard\(\);\n  ui53PlatesOn\(\);/.test(app.slice(app.indexOf('function renderMatchUI(){'))), 'and after a full redraw, which may keep the old rows in a new board layer (2026-12-31, LAG5)');
{ const src = app.match(/function ui53Plate\([\s\S]*?\n(?=function ui53PlatesOn)/)[0], cl = (...c)=> ({contains: x=> c.includes(x)});
  const plates = {style: {transform: ''}, classList: cl('guard-plates')}, card = {children: [plates]}, tile = {style: {transform: 'translate(0px, -15px) scale(1.06)'}, classList: cl('card-tile'), closest: q=> q === '.board-card.has-guard' ? card : null};
  const fn = new Function(src + '; return ui53Plate;')();
  fn(tile); ok(plates.style.transform === tile.style.transform, 'the plates take the lunge transform');
  tile.style.transform = ''; fn(tile); ok(plates.style.transform === '', 'and let go when the tile rests'); }

// 4 Map cards: NEW! skill red
ok(/\.pk1-mc-overlay \.ui19-sk \.ui19-new\{background:#c62828; color:#fff;/.test(tpl), 'the NEW! marker on a skill is white on red');
ok(/\.pk1-mc-overlay \.ui19-sk\.is-new, \.pk1-mc-overlay \.ui19-sk\.is-new\.is-intro\{border-color:#c62828;/.test(tpl), 'a new skill tile is red-tinted');
ok(/\.sk-new\{[^}]*background:#e9b949/.test(tpl), 'the card-details .sk-new tag is untouched (gold)');

console.log(fail ? `ui53: ${fail} failed` : 'ui53: all passed'); process.exit(fail ? 1 : 0);
