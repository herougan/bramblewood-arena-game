#!/usr/bin/env node
// 2026-11-17 (package UX9, owner 22:33): a focus (New!) skill is a solid red pill (red fill and border), on the main cards or "To Add"; order: red on main cards, other main, red "To Add", then counters / suggestions / others.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8'), app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/\.ui19-sk\.is-new\{border-color:#c62828; background:#c62828; color:#fff;\}/.test(tpl), 'NEW! tile: red fill, red border, white text (UIQ2 2026-11-20: was the focus tile)');
ok(!/\.is-focus-add\{border:2px solid #c62828; background:var\(--bg\)/.test(tpl), 'To Add tile is no longer an outline on the plain background');
const L = app.slice(app.indexOf('function ui19McSkillsHTML('));
// 2026-11-25 (TESTFIX11): MAPUI2 (owner 11-23 #6 #8) made one list: red New! first, To add, counters and the blue groups, then the grey main skills
// 2026-12-07 (TESTFIX33): MAPSKILL (owner 12-06 21:44) builds the list by category: New (red) 0, Suggest New 1, To add 2, To remove 3, Don't include 4,
// carried 5, Suggested (carried) 6, Lord / Signature 7, sorted by category; re-pointed from MAPUI2's template order
ok(L.includes("flaggedMain.forEach(r=> put(r.late ? 5.5 : r.isNew ? (isRm(r) ? 3 : 0) : 5,") && L.includes("focusAdd.forEach((k, i)=> put(2, k, addTiles[i]));")
  && /ctr\.forEach\(\(r, i\)=>\{ if\(ctrTiles\[i\]\) put\(sugSet\.has\(r\.key\) \? sc\(r\.key\) : 6,/.test(L) && L.includes('T.sort((a, b)=> (a.cat - b.cat)'), 'list order (MAPSKILL categories): red New first, To Add red pills after Suggest New, then carried main skills, then the Suggested counters');
ok(/function ux7Rank\(r\)\{ return r\.outside \? 0 : r\.isNew \? 0 : r\.isFocus \? 1 :/.test(L), 'red NEW! (then focus) skills sort first among the main skills');
console.log(fail ? `ux9: ${fail} of ${n} checks FAILED` : `ux9: ${n} checks passed`); process.exit(fail ? 1 : 0);
