#!/usr/bin/env node
// Package LAG6 (2026-12-31): what a page change must not do. Source pins, plus the real pool filter over a small card table.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), A = fs.readFileSync(path.join(__dirname, '..', 'arena_app.js'), 'utf8'); let n = 0, bad = 0; const ok = (c, m)=>{ n++; if(!c){ bad++; console.log('  x ' + m); } };
const fn = name=>{ const i = A.indexOf('\nfunction ' + name + '('); let d = 0; for(let k = A.indexOf('{', A.indexOf(')', i)); k < A.length; k++){ if(A[k] === '{') d++; else if(A[k] === '}' && !--d) return A.slice(i, k + 1); } return ''; };
ok(/if\(v\.classList\.contains\('view-fade'\)\)\{ v\.classList\.remove\('view-fade'\); void v\.offsetWidth; \}/.test(A), 'the page being left is laid out only to play the fade again');
ok(/if\(!row\.isConnected \|\| currentTab !== 'play'\) return;/.test(fn('cqBarPlace')), 'the map\'s name bar is measured on the map only');
ok(/!b\.closest\('\[hidden\]'\) && \(b\.checkVisibility \? b\.checkVisibility\(\)/.test(fn('nav3Coins')), 'the Energy count asks without a layout');
ok(/readEditorFormIntoCard\(true\)/.test(fn('editorDraftFromForm')) && /if\(!draft && !c\.test/.test(fn('readEditorFormIntoCard')), 'the editor\'s preview shows no toast');
// one walk over the cards for many pools in one task; the same answer as pool by pool; a new card table is a new walk
const defs = {}; for(let i = 0; i < 60; i++) defs['c' + i] = {id: 'c' + i, cost: i % 3, tier: i % 7, token: i % 11 === 0, rarity: 'common'}; let walks = 0;
const C = {Object, Set, Math, BASIC_PACK_TIERS: [1, 2, 3, 4, 5], BASIC_PACK_POOLS: [1, 11], SPELLS_SHELVED: true, getCardDefs: ()=> defs, pitchingUnlocked: ()=> false, adminModeEnabled: false, trackMapReached: ()=> 3, isUnattainable: ()=>{ walks++; return false; }, isEasterEgg: ()=> false, hofBlocked: ()=> false, isEquipmentDef: ()=> false, packPoolOf: d=> d.tier, packCardReached: (d, r)=> r === Infinity || d.tier <= r, setTimeout};
vm.createContext(C); vm.runInContext(fn('packCardPool'), C); const live = Object.values(defs).filter(d=> !d.token), ids = f=> live.filter(f).map(d=> d.id).join();
ok(C.packCardPool(null, 2).join() === ids(d=> d.tier === 2), 'a pool holds its own cards'); ok(C.packCardPool(null, 'basic').join() === ids(d=> d.tier >= 1 && d.tier <= 5), 'every basic pack together'); ok(C.packCardPool(null, 'basic', false, true).join() === ids(d=> d.tier >= 1 && d.tier <= 3 && !d.cost), 'gated: the maps reached, no Lumber cost before pitching opens');
ok(walks === live.length, `three pools, one walk (${walks} looks at ${live.length} cards)`); const more = Object.assign({}, defs, {x: {id: 'x', cost: 0, tier: 2, rarity: 'common'}}); ok(C.packCardPool(more, 2).includes('x') && !C.packCardPool(defs, 2).includes('x'), 'another card table is walked anew');
setTimeout(()=>{ ok(C.packCardPool._base === null, 'nothing is kept past the task'); console.log(`lag6: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0); }, 20);
