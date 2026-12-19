#!/usr/bin/env node
// 2026-12-07 (package UXF): static checks for the first-session fixes
'use strict';
const fs = require('fs'), path = require('path'), R = f=> fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = R('arena_app.js'), tpl = R('arena_template.html'), tx = R('bramblewood-texts.js');
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } };
ok(/\/\* UXE:END \*\/\n\/\* UXF:BEGIN[\s\S]*\/\* UXF:END \*\//.test(tpl), 'UXF block sits right after UXE:END');
ok(/\.winloss-card\.is-tutorial \.splash-sub\{[^}]*opacity:1/.test(tpl), 'tutorial results sub line is full opacity');
ok(/tip\.id === 'g-combat' && W <= 640 && matchState/.test(app), 'g-combat tip moves off the enemy Bramble on phones');
const line = k=> (tx.match(new RegExp('"' + k.replace(/[.]/g, '\\.') + '": "([^"]*)"')) || [])[1] || '';
ok(line('tutorial.you-look-like-you-need-help').length < 130, 'Traveller line is short');
ok(line('results.your-first-deck-is-waiting-part').length < 80, 'first-deck sub line is short');
const lang = JSON.parse(R('lang/fr.json')); ok(lang['Good first fight. The road ahead is tougher, and safer walked by two. Call me onto the field when you need me.'], 'fr row for the Traveller line');
// 2026-12-19 (TESTFIX1219): UIUX1-E (big Pass button) anchors the tip with fightPassEl() instead of the #skipZone lookup
ok(/\{id:'g-pass', stage:1, fadeMs:\d+[^\n]*anchor:\(\)=> fightPassEl\(\)/.test(app), 'a timed Pass tip follows the first card');
ok(/ni\.value = nm\[Math\.floor/.test(app), 'the name box starts with a woodland name');
ok(/<details class="faction-story">/.test(app) && /ui\.uxf-side-hint/.test(app), 'side pick: one play line, lore behind a toggle');
ok(/ui\.uxf-take-deck/.test(app) && /ui\.uxf-xp-note/.test(app), 'first deck: "Take my deck" and a line on what XP is');
ok(/uxf-low/.test(app) && /\.coach-tip\.uxf-low\{/.test(tpl), 'the combat tip is compact on a phone');
for(const k of ['press-pass','story','side-hint','take-deck','xp-note']) ok(line('ui.uxf-' + k), 'text ui.uxf-' + k);
console.log(fail ? fail + ' failed' : 'uxf: all ok'); process.exit(fail ? 1 : 0);
