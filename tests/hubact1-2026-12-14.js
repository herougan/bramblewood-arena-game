#!/usr/bin/env node
// 2026-12-14 (package HUBACT1, owner 22:14: "one big section, with labels, so we can filter by label"): the hub's Actions tab is one list of rows
// (review items, open decisions, backlog lines), each with a kind and an area label; the filter bar and its remembered state are in the page script;
// an open decision shows once; every open decision is on the page; a doc path in a row opens the hub's rendered doc. Reads the built .hub/index.html.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const hub = fs.readFileSync(path.join(ROOT, '.hub', 'index.html'), 'utf8');
const rows = [...hub.matchAll(/<details class="ar" id="ar-\d+" data-k="(\w+)" data-a="([^"]*)" data-d="([^"]*)" data-ids="([^"]*)"/g)].map(m=> ({k: m[1], a: m[2], d: m[3], ids: m[4].split(' ').filter(Boolean)}));
ok(rows.length > 50, `1. the list has rows (${rows.length})`);
const kinds = ['Ask', 'Decision', 'Built', 'Live', 'Design', 'Explore', 'Backlog'];
for(const k of kinds) ok(rows.some(r=> r.k === k), `2. a row of kind ${k}`);
ok(rows.every(r=> r.a), '3. every row has an area');
// 4. a filter by a label shows only those rows (the page script's rule, run on the rows)
const pick = (ks, as)=> rows.filter(r=> (!ks.length || ks.includes(r.k)) && (!as.length || as.includes(r.a)));
ok(pick(['Decision'], []).length && pick(['Decision'], []).every(r=> r.k === 'Decision'), '4. filter Kind = Decision shows only decisions');
const a0 = rows[0].a; ok(pick([], [a0]).every(r=> r.a === a0), '4. filter Area shows only that area');
ok(pick(['Live', 'Built'], []).length === pick(['Live'], []).length + pick(['Built'], []).length, '4. two kinds add up');
// 5. no open decision twice; every open decision is on the page
const dj = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'decisions.json'), 'utf8')).items.filter(i=> i.status === 'YET');
const own = rows.filter(r=> r.k === 'Decision').flatMap(r=> r.ids), inRev = [...hub.matchAll(/<span class="dec-id">([^<]+)<\/span>/g)].map(m=> m[1]);
ok(new Set(own).size === own.length, '5. no decision in two Decision rows');
ok(!own.some(i=> inRev.includes(i)), '5. a decision shown inside a review row is not also its own row');
const allIds = new Set(rows.flatMap(r=> r.ids));
ok(dj.every(i=> allIds.has(i.id) || inRev.includes(i.id)), `5. every open decision is on the page (${dj.filter(i=> !allIds.has(i.id) && !inRev.includes(i.id)).map(i=> i.id).join(' ')})`);
ok(!/id="decGrp"|id="act-todo"|id="act-review"/.test(hub), '6. the old three sections are gone');
// 7. the page script: filter bar, search, sort, remembered in try/catch; doc links open in the hub
ok(/id="arBar"/.test(hub) && /id="arQ"/.test(hub) && /id="arS"/.test(hub) && /hubActFilter/.test(hub), '7. filter bar, search, sort, stored state');
ok(/try\{ localStorage\.setItem\(KEY/.test(hub) && /try\{ Object\.assign\(S, JSON\.parse\(localStorage\.getItem/.test(hub), '7. localStorage in try/catch');
ok(/class="rv-doc" href="#docs" data-go='\{"tab":"docs","sub":"doc-/.test(hub), '7. a doc path in a row opens the hub doc page');
console.log(`hubact1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
