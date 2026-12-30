#!/usr/bin/env node
// 2026-12-30 (package OPT1): the built app script as several files (tools/build/pieces.py). Every top-level function declaration goes to the file
// its NAME hashes to, so an edit to one function changes one file and nothing else moves; every other statement stays, in order, in "app",
// which loads last. A function declaration is hoisted anyway, so having them all read first changes nothing.
// 2026-12-31 (package OPT5): the functions no start path runs (tools/build/cold.json, measured by tools/perf/start_cover.js) go to "appc" files that
// load after the first screen; a function added since the measuring is not in the list and stays hot.
// usage: chunk_app.js <cold.json> <other scripts.txt>. stdin: the script. stdout: {files: [[name, text], ...] (load order),
// order: [[file, characters], ...] (puts the script back together), cold: [[names of one cold file], ...]}.
'use strict';
function load(){ for(const p of ['acorn', __dirname + '/../node_modules/acorn', '/opt/npm-tools/node_modules/acorn']){ try{ return require(p); }catch(e){} } throw new Error('acorn not found'); }
const fs = require('fs');
const NH = 4, NC = 6; // 2026-12-31: about 250 kB of hot functions a file, 500 kB of cold ones; 4 cold files put a one-line fix over its 200 kB budget
const src = fs.readFileSync(0, 'utf8');
const ast = load().parse(src, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true});
if(ast.body.some(n=> n.directive)) throw new Error('the app script starts with a directive: each file would need it');
const [coldFile, otherFile] = process.argv.slice(2);
const cold = new Set(coldFile && fs.existsSync(coldFile) ? JSON.parse(fs.readFileSync(coldFile, 'utf8')) : []);
// A function stays hot whatever the list says when a stand-in could behave differently from it: its name is assigned (a patch at load would be lost
// when the real one arrives) or written as a string (patched by name), or the function is used as an object, built with new, or un-listened.
const text = src + (otherFile ? fs.readFileSync(otherFile, 'utf8') : '');
for(const n of ['equipTimeOf' /* a timer of the first fight reaches it */]) cold.delete(n); // by hand: seen called late on a start path
for(const re of [/(?<![\w$])([A-Za-z_$][\w$]*)\s*(?:[-+*/|&?]{0,2}=)(?![=>])/g, /['"`]([A-Za-z_$][\w$]*)['"`]/g, /(?<![\w$.])([A-Za-z_$][\w$]*)\s*(?:\??\.(?=[A-Za-z_$])|\[)/g,
  /\bnew\s+([A-Za-z_$][\w$]*)/g, /removeEventListener\(\s*[^,]+,\s*([A-Za-z_$][\w$]*)/g]){ let m; while((m = re.exec(text))) cold.delete(m[1]); }
const fnv = s=>{ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const APP = NH + NC, files = Array.from({length: APP + 1}, ()=> ''), order = [], moved = Array.from({length: NC}, ()=> []);
let at = 0;
// in "app" a ";" follows each statement (two that had a function between them must not run together); order's length leaves it out
const put = (i, end)=>{ const t = src.slice(at, end); files[i] += i === APP ? t + ';' : t; order.push([i, t.length]); at = end; };
for(const n of ast.body){ let i = APP; if(n.type === 'FunctionDeclaration'){ const c = cold.has(n.id.name), h = fnv(n.id.name); if(c) moved[h % NC].push(n.id.name); i = c ? NH + h % NC : h % NH; } put(i, n.end); }
if(at < src.length) put(APP, src.length);
const name = i=> i === APP ? 'app' : i < NH ? 'appf' + String(i).padStart(2, '0') : 'appc' + String(i - NH).padStart(2, '0');
process.stdout.write(JSON.stringify({files: files.map((t, i)=> [name(i), t]), order, cold: moved}));
