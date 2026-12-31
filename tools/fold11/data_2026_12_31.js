#!/usr/bin/env node
// 2026-12-31 (package FOLD11): what follows from the owner's 14 card edits and his picks for Maps 0, 1, 2 and 4 (docs/balance/server-overrides/card-overrides-dump-2026-12-31.json): the dated
// list notes, where each card comes from now, the four cards he took off their map, the rewards of 1-5 and 7-1, the owner-card list. Run once: node tools/fold11/data_2026_12_31.js
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), D = '2026-12-31';
const cards = JSON.parse(rd('canonical/cards.json')), by = Object.fromEntries(cards.map(c => [c.id, c])), PF = 'canonical/map-pools.json', P = JSON.parse(rd(PF));
if (P._changes.some(x => /\(FOLD11\)/.test(x))) throw new Error('already run');
const note = (id, t) => { by[id].creatorNote = (by[id].creatorNote || '').replace(/\s+$/, '') + ` ${D} (FOLD11): ${t}`; }, log = (op, id, map, why) => P._changes.push(`${D} (FOLD11) ${op} ${id} ${op === 'add' ? 'on' : 'off'} ${map}: ${why}`);
const his = 'the owner\'s own pick';
// his lists are in the file already (branch fold11); here their record
['field-vole', 'pigeon-peon'].forEach(i => log('add', i, 'm1', his)); ['forager-ant', 'bee-drone', 'springtail-hopper', 'millipede-hauler', 'pill-bug', 'chipmunk-forager', 'worker-ant'].forEach(i => log('add', i, 'mf', his)); log('add', 'beachcomber-sanderling', 'mb', his);
[['mole-cricket-megaphone', 'mf'], ['hazel-coppice', 'mf'], ['collector-urchin', 'mb'], ['water-vole', 'mp']].forEach(([i, m]) => log('drop', i, m, his));
// the four that lost their place, each on a later map its skill and home fit
const list = m => P.maps[m].cards, put = (i, m, tier, why) => { list(m).push(i); log('add', i, m, why); by[i].source = { kind: 'pack', tier, map: m }; };
put('water-vole', 'mw', 1, 'off Lilypad Reach by the owner\'s picks; a vole of the swamp banks, its Wet and Foraging already met (Maps 4, 0)'); put('collector-urchin', 'm7', 3, 'off Pebble Beach by the owner\'s picks; an urchin among the corals, its Tide, Armor and Thorns already met (Maps 2, 2, 1)');
put('hazel-coppice', 'mr', 2, 'off Thistlewood by the owner\'s picks; a hazel under the redwoods, its Diurnal already met (Map 1)'); put('mole-cricket-megaphone', 'mu', 2, 'off Thistlewood by the owner\'s picks; a burrowing insect of the Hollow, its Inspire already met (Map 1)');
P.maps.ml.cards = list('ml').filter(i => i !== 'field-vole'); log('drop', 'field-vole', 'ml', 'first met on Map 0 now');
// where his cards come from
const src = (i, s, why) => { const was = by[i].source; by[i].source = s; delete by[i].unattainable; delete by[i].awaitingSource; note(i, `source ${JSON.stringify(was || null)} -> ${JSON.stringify(s)} (${why}).`); };
const pack = m => ({ kind: 'pack', tier: 1, map: m }); src('field-vole', pack('m1'), 'first met on Map 0'); src('pigeon-peon', pack('m1'), 'first met on Map 0; back in play');
['forager-ant', 'springtail-hopper', 'millipede-hauler', 'pill-bug'].forEach(i => src(i, pack('mf'), 'first met on Map 1')); src('bee-drone', { kind: 'map', id: 'mf', node: '1-5' }, 'the Thistle Baron\'s own reward, in the Hazel Coppice\'s place');
by['mole-cricket-megaphone'].source = { kind: 'map', id: 'mu', node: '7-1' }; note('mole-cricket-megaphone', 'Thistlewood\'s list -> The Morel Hollow\'s, 7-1\'s own reward (the Millipede, first met on Map 1 now, held it).');
note('water-vole', 'Lilypad Reach\'s list -> Gatorback Swamp\'s.'); note('collector-urchin', 'Pebble Beach\'s list -> Coral Current\'s.'); note('hazel-coppice', 'Thistlewood\'s list and 1-5\'s reward -> Redwood Giants\' list.');
const esc = o => JSON.stringify(o, null, 2).replace(/[\u007f-\uffff]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'; fs.writeFileSync(path.join(ROOT, 'canonical/cards.json'), esc(cards));
fs.writeFileSync(path.join(ROOT, PF), JSON.stringify(P, null, 1) + '\n');
// the owner-card list (tools/pipeline/config.json): the re-fit never touches them
const CF = 'tools/pipeline/config.json'; let c = rd(CF); const O = JSON.parse(c).refit.ownerCards, add = ['house-cat', 'farm-dog', 'duck-paddler', 'chipmunk-forager', 'honey-bee', 'worker-ant', 'field-vole', 'pigeon-peon', 'fiddler-crab-swarm', 'anvil-thrush', 'lucky-hopper', 'springtail-hopper', 'millipede-hauler', 'pill-bug'].filter(i => !O.includes(i));
const last = O[O.length - 1]; c = c.replace(new RegExp('("' + last + '")(\\s*\\])'), (m, a, b) => a + ', ' + add.map(x => JSON.stringify(x)).join(', ') + b); if (JSON.parse(c).refit.ownerCards.length !== O.length + add.length) throw new Error('owner list'); fs.writeFileSync(path.join(ROOT, CF), c);
console.log('owner cards +', add.join(', '));
