#!/usr/bin/env node
// 2026-12-30 (package OPT1): the built app script as several files (tools/build/pieces.py). Every top-level function declaration goes to the file
// its NAME hashes to, so an edit to one function changes one file and nothing else moves; every other statement stays, in order, in "app",
// which loads last. A function declaration is hoisted anyway, so having them all read first changes nothing.
// stdin: the script. stdout: {files: [[name, text], ...] (load order), order: [[file, characters], ...] (puts the script back together)}.
'use strict';
function load(){ for(const p of ['acorn', __dirname + '/../node_modules/acorn', '/opt/npm-tools/node_modules/acorn']){ try{ return require(p); }catch(e){} } throw new Error('acorn not found'); }
const N = 12; // 2026-12-30: about 400 kB of functions a file (under 130 kB compressed); 16 files cost 30 kB more on a first visit, 8 put a one-line fix near 0.2 MB
const src = require('fs').readFileSync(0, 'utf8');
const ast = load().parse(src, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true});
if(ast.body.some(n=> n.directive)) throw new Error('the app script starts with a directive: each file would need it');
const fnv = s=>{ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const files = Array.from({length: N + 1}, ()=> ''), order = [];
let at = 0;
// in "app" a ";" follows each statement (two that had a function between them must not run together); order's length leaves it out
const put = (i, end)=>{ const t = src.slice(at, end); files[i] += i === N ? t + ';' : t; order.push([i, t.length]); at = end; };
for(const n of ast.body) put(n.type === 'FunctionDeclaration' ? fnv(n.id.name) % N : N, n.end);
if(at < src.length) put(N, src.length);
const name = i=> i === N ? 'app' : 'appf' + String(i).padStart(2, '0');
process.stdout.write(JSON.stringify({files: files.map((t, i)=> [name(i), t]), order}));
