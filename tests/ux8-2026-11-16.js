#!/usr/bin/env node
// 2026-11-16 (package UX8, owner 23:35): kits are Baby; Worker Ant a Level 0 starter whose trigger arrives at Level 1; a skill only Baby cards carry below their map level is listed last with a Baby tag;
// Starter / Baby tags on Map card tiles, no "Your note"; AI pick wording; LvL button on skill and trigger rows (levelSkills[L].triggers).
'use strict';
const fs = require('fs'), path = require('path');
const R = p=> fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const app = R('arena_app.js'), cards = JSON.parse(R('canonical/cards.json')), T = require('../bramblewood-texts.js').TEXT;
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } };
function fnSrc(name){ const a = app.indexOf('\nfunction ' + name + '('); if(a < 0) return ''; let i = app.indexOf('{', a), d = 0; for(; i < app.length; i++){ const ch = app[i]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) break; } } return app.slice(a, i + 1); }
const by = id=> cards.find(c=> c.id === id);
['fox-kit', 'otter-kit', 'rabbit-kit'].forEach(id=> ok(by(id) && by(id).kind === 'baby', id + ' is a Baby'));
const lift = new Function(['cardBaseLevel', 'effectsAtLevel', 'ux8TriggerLevels'].map(fnSrc).join('\n') + '\nreturn {cardBaseLevel, effectsAtLevel, ux8TriggerLevels};')();
const ant = by('worker-ant');
ok(lift.cardBaseLevel(ant) === 0, 'Worker Ant starts at Level 0');
ok(lift.cardBaseLevel(by('honey-bee')) === 0, 'other Base starters start at Level 0 too (CARDS1, 2026-11-24, owner #6; was Level 1)');
// 2026-12-31 (FOLD11): the owner gave the Wood Ant its draw from Level 0; the Amber Cicada's trigger still arrives with a level (5)
ok(lift.effectsAtLevel(ant, 0).triggers.length === 1, 'the Wood Ant draws from Level 0');
{ const cic = by('amber-cicada'); ok(!(lift.effectsAtLevel(cic, 4).triggers || []).length && lift.effectsAtLevel(cic, 5).triggers.length === 1, 'the Amber Cicada\'s trigger arrives at Level 5'); }
// 2026-12-03 (TESTFIX25): BUDGET3b (owner 12-03 07:41, BUDGET3-1 a) re-fit it 1/6 -> 1/4, SHAPE1 kept 1/4
ok((ant.attack === 1 && ant.health === 6) || require('./lib/redesign.js').shapedTo(ant), `stats unchanged (but BUDGET3b's re-fit: ${ant.attack}/${ant.health})`);
// editor round trip: a levelled trigger reads back as lv, the base-level list does not
const c = {effects: {triggers: [{on: 'onAttack', do: 'drawCard'}, {on: 'onKill', do: 'drawCard'}]}, levelSkills: {0: {triggers: [{on: 'onAttack', do: 'drawCard'}]}, 2: {triggers: [{on: 'onAttack', do: 'drawCard'}, {on: 'onKill', do: 'drawCard'}]}}, baseLevel: 0};
lift.ux8TriggerLevels(c); ok(c.effects.triggers[0].lv === undefined && c.effects.triggers[1].lv === 2, 'trigger levels derive from levelSkills');
ok(/levelFx\[L\] = levelFx\[L\] \|\| \{\}\)\.triggers = triggers\.filter/.test(app) && /data-tlvadd/.test(app), 'trigger rows save and offer the LvL button');
ok(T['ui.ux8-lvl-btn'] === 'LvL' && !/＋<\/button>`}\n    <button class="btn small danger rm" data-rmskill/.test(app), 'skill row button reads LvL');
ok(/AI pick/.test(T['ui.rv2-tag-claude']) && !/Claude|Codex/.test(T['ui.ui37-src-claude']) && T['ui.ui37-src-flag'] === 'My pick', 'AI pick / My pick wording');
ok(!/rv2-tag-owner/.test(fnSrc('rv2TagsOf')) && /ux8-tag-starter/.test(fnSrc('rv2TagsOf')), 'Starter tag in, Your note out');
// 2026-12-07 (TESTFIX33): MAPSKILL (owner 12-06 21:44) sorts the list by category (carried 5, Suggested 6, Lord / Signature 7); a late skill is a grey
// carried tile and goes last of the main and other cards' skills (category 5.5); re-pointed from the old template's flagged.filter(r=> r.late) tail
ok(/lateBaby/.test(app) && /flaggedMain\.forEach\(r=> put\(r\.late \? 5\.5 :/.test(app) && /flaggedOther\.forEach\(r=> put\(r\.late \? 5\.5 : 5,/.test(app), 'late (Baby-only) skills go last');
console.log(fail ? 'FAIL ' + fail : 'ok: ux8'); process.exit(fail ? 1 : 0);
