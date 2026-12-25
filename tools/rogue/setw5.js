#!/usr/bin/env node
// 2026-12-25 (package EXLOOP1): fits BOT.W on loop5.js fit rows and writes it into bramblewood-rogue.js (between the BOT-W marks).
//   node tools/rogue/setw5.js rows.jsonl [more.jsonl]
'use strict';
const fs = require('fs'), path = require('path'), L = require('./loop5.js'), f = path.join(__dirname, '../../bramblewood-rogue.js');
const rows = process.argv.slice(2).flatMap(x=> fs.readFileSync(x, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l))), te = rows.filter((r, i)=> !(i % 5)), a = L.fit(rows.filter((r, i)=> i % 5), 10, 0, false);
const {W, Z} = L.fit(rows, 10, 0, false), out = {}; Object.keys(W).sort((x, y)=> Math.abs(Z[y]) - Math.abs(Z[x])).forEach(k=>{ if(Math.abs(Z[k]) >= 0.015 && !/^c:/.test(k)) out[k] = +W[k].toFixed(2); });
console.log(rows.length + ' rows; held out ' + JSON.stringify(L.score(te, a.W)) + '; trimmed ' + JSON.stringify(L.score(te, out)) + '; ' + Object.keys(out).length + ' weights');
const s = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, s.replace(/\/\*BOT-W\*\/.*\/\*BOT-W\*\//, ()=> '/*BOT-W*/' + JSON.stringify(out) + '/*BOT-W*/'));
