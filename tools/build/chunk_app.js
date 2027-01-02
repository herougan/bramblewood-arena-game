#!/usr/bin/env node
// 2026-12-30 (package OPT1): the built app script as several files (tools/build/pieces.py). Every top-level function declaration goes to the file
// its NAME hashes to, so an edit to one function changes one file and nothing else moves; every other statement stays, in order, in "app",
// which loads last. A function declaration is hoisted anyway, so having them all read first changes nothing.
// 2026-12-31 (package OPT5 B2): the functions no start runs (tools/build/app_late.json, measured by tools/perf/app_cover.js) go to "appl" files read
// after the loading screen; a synchronous stand-in takes each one's place (late_boot.js). A function added since the measuring stays.
// usage: chunk_app.js <app_late.json> <other scripts.json>. stdin: the script. stdout: {files: [[name, text], ...] (load order),
// order: [[file, characters], ...] (puts the script back together), late: {file: [names]}}. A third argument is a file with the page's own text (its handlers name functions and constants).
'use strict';
function load(){ for(const p of ['acorn', __dirname + '/../node_modules/acorn', '/opt/npm-tools/node_modules/acorn']){ try{ return require(p); }catch(e){} } throw new Error('acorn not found'); }
const fs = require('fs'), acorn = load(), parse = s=> acorn.parse(s, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true});
const N = 8, L = 4; // 2026-12-31: about 300 kB of start functions a file, 500 kB of late ones; 2027-01-02 (APPSIZE2): 8 files, not 6: a fix resends less
const src = fs.readFileSync(0, 'utf8'), ast = parse(src);
if(ast.body.some(n=> n.directive)) throw new Error('the app script starts with a directive: each file would need it');
const [listFile, otherFile] = process.argv.slice(2);
const want = listFile && fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};

// A function stays in the start, whatever the list says, when a stand-in could behave differently from it.
const declared = new Map(); for(const n of ast.body) if(n.type === 'FunctionDeclaration') declared.set(n.id.name, (declared.get(n.id.name) || 0) + 1);
const keep = new Set();
for(const [n, k] of declared) if(k > 1) keep.add(n);
for(const n of ast.body) if(n.type === 'FunctionDeclaration' && n.generator) keep.add(n.id.name);
const id = x=> x && x.type === 'Identifier' ? x.name : x && x.type === 'MemberExpression' && !x.computed && x.object.name === 'window' ? x.property.name : null;
const hold = x=>{ const n = id(x); if(n) keep.add(n); };
function walk(n){
  if(!n || typeof n.type !== 'string') return;
  if(n.type === 'AssignmentExpression' || n.type === 'UpdateExpression') hold(n.left || n.argument);              // x = gate(x): the late file's declaration would undo it
  else if(n.type === 'BinaryExpression' && /^[!=]==?$|^instanceof$/.test(n.operator)){ hold(n.left); hold(n.right); } // compared: the stand-in is not the function
  else if(n.type === 'NewExpression') hold(n.callee);
  else if(n.type === 'CallExpression' && n.callee.property && n.callee.property.name === 'removeEventListener') n.arguments.forEach(hold);
  else if(n.type === 'MemberExpression' && declared.has(id(n.object)) && !(!n.computed && /^(call|apply|bind)$/.test(n.property.name))) hold(n.object); // used as an object
  else if(n.type === 'VariableDeclarator') hold(n.id);
  else if(n.type === 'Literal' && typeof n.value === 'string' && declared.has(n.value)) keep.add(n.value);           // looked up by name
  for(const k in n){ const v = n[k]; if(Array.isArray(v)) v.forEach(walk); else if(v && typeof v.type === 'string') walk(v); }
}
walk(ast);
// What a start reads depends on the save: a hero, a fight left behind, the cloud's copy. So the loaders, migrations and merges and the grants a level-up pays on the way in, what they
// name and what that names stay (50 kB sent).
const body = new Map(ast.body.filter(n=> n.type === 'FunctionDeclaration').map(n=> [n.id.name, n]));
const names = (n, out)=>{ if(!n || typeof n.type !== 'string') return out; if(n.type === 'Identifier' && declared.has(n.name)) out.add(n.name); for(const k in n){ const v = n[k]; if(Array.isArray(v)) v.forEach(x=> names(x, out)); else if(v && typeof v.type === 'string') names(v, out); } return out; };
// 2027-01-02 (APPSIZE2): a screen is not a loader. Those a loader names (to draw again what is open) may leave the start like any other:
// kept, they were about 100 kB of the first download. app_cover.js --held is the check.
const SCREEN = /^(render|wire|playDialogue$|openTavern$|openGuild|openCharacterEditor$)|(Panel|Card|Medals|Upgrades|Hero|Track|Fan)HTML$/;
let saved = new Set([...declared.keys()].filter(n=> /^(load|migrate|cloud|wallet|progress|sf1|deckSync|applySession|livePull|buildCardDefs|res3|awardXp|refreshLevelBadge|grant|unlockCardForPlayer|purchasePackOnce|deckRefit|clampDeck|deckSizeOk)|Migrate|Merge/.test(n)));
for(let d = 0; d < 2; d++) for(const n of [...saved]) if(!SCREEN.test(n)) names(body.get(n), saved);
saved.forEach(n=> SCREEN.test(n) || keep.add(n));
// the page's other scripts: a name they declare (a screen group's real function behind the app's stub) or change must not be declared again late
for(const t of (otherFile ? JSON.parse(fs.readFileSync(otherFile, 'utf8')) : [])){ const a = parse(t); for(const n of a.body){ if(n.type === 'FunctionDeclaration') keep.add(n.id.name); if(n.type === 'VariableDeclaration') n.declarations.forEach(d=> hold(d.id)); } walk(a); }

const fnv = s=>{ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// 2026-12-31 (package OPT17): a constant that only late functions (or other such constants) name, and whose value is written out plainly (no call but TX and
// array helpers: nothing happens when it is read), goes to "applc", read ahead of the late functions. A name counts wherever a start file has the word.
const lateFn = n=> n.type === 'FunctionDeclaration' && Object.prototype.hasOwnProperty.call(want, n.id.name) && !keep.has(n.id.name), W = t=> t.match(/[A-Za-z_$][\w$]*/g) || [];
const plain = n=>{ if(!n) return true; switch(n.type){ case 'Literal': case 'FunctionExpression': case 'ArrowFunctionExpression': case 'Identifier': return true; case 'TemplateLiteral': return n.expressions.every(plain); case 'SpreadElement': case 'UnaryExpression': return n.operator !== 'delete' && plain(n.argument);
  case 'ArrayExpression': return n.elements.every(plain); case 'ObjectExpression': return n.properties.every(p=> plain(p.type === 'SpreadElement' ? p.argument : p.value)); case 'BinaryExpression': case 'LogicalExpression': return plain(n.left) && plain(n.right); case 'ConditionalExpression': return plain(n.test) && plain(n.consequent) && plain(n.alternate);
  case 'MemberExpression': return plain(n.object); case 'NewExpression': return /^(Set|Map|WeakMap|WeakSet)$/.test(n.callee.name) && n.arguments.every(plain);
  case 'CallExpression': return (n.callee.name === 'TX' || n.callee.type === 'MemberExpression' && /^(map|filter|join|concat|keys|values|entries|fromEntries|slice|split|from)$/.test(n.callee.property.name) && plain(n.callee)) && n.arguments.every(plain); default: return false; } };
const consts = new Map(), lateConst = new Set(); let startText = (otherFile ? JSON.parse(fs.readFileSync(otherFile, 'utf8')).join('\n') : '') + (process.argv[4] ? fs.readFileSync(process.argv[4], 'utf8') : '');
for(const n of ast.body){ if(lateFn(n)) continue; const d = n.type === 'VariableDeclaration' && n.kind === 'const' && n.declarations.length === 1 && n.declarations[0]; if(d && d.id.type === 'Identifier' && plain(d.init)) consts.set(d.id.name, {n, words: new Set(W(src.slice(d.id.end, n.end)))}); else startText += '\n' + src.slice(n.start, n.end); }
if(listFile){ const seen = new Set(W(startText)), q = [...consts].filter(([k])=> seen.has(k)); for(const [k] of q) seen.add(k); while(q.length){ const [, c] = q.pop(); for(const w of c.words) if(consts.has(w) && !seen.has(w)){ seen.add(w); q.push([w, consts.get(w)]); } } for(const k of consts.keys()) if(!seen.has(k)) lateConst.add(k); }
// 2027-01-01 (LOADFIX1): a start with an older save read the late files before the app had run; a constant made from one of the app's own (ADMIN_RESET_LOCAL_KEYS
// names ENERGY_KEY) threw there, and the page stopped for good. Such a constant stays in the app, and so does one made from it. What a function inside names is read later.
const eager = (n, out)=>{ if(!n || typeof n.type !== 'string' || /Function/.test(n.type)) return out; if(n.type === 'Identifier') out.add(n.name); for(const k in n){ if(k === 'key' && !n.computed || k === 'property' && !n.computed) continue; const v = n[k]; if(Array.isArray(v)) v.forEach(x=> eager(x, out)); else if(v && typeof v.type === 'string') eager(v, out); } return out; };
const made = new Set(); for(const n of ast.body) if(n.type === 'VariableDeclaration') n.declarations.forEach(d=> eager(d.id, made)); else if(n.type === 'ClassDeclaration') made.add(n.id.name);
for(let more = true; more;){ more = false; for(const k of [...lateConst]) if([...eager(consts.get(k).n.declarations[0].init, new Set())].some(x=> made.has(x) && !lateConst.has(x))){ lateConst.delete(k); more = true; } }
const CON = N + L, APP = CON + 1, files = Array.from({length: APP + 1}, ()=> ''), order = [], moved = Array.from({length: L}, ()=> []);
const name = i=> i === APP ? 'app' : i === CON ? 'applc' : i < N ? 'appf' + String(i).padStart(2, '0') : 'appl' + String(i - N).padStart(2, '0');
let at = 0;
// in "app" a ";" follows each statement (two that had a function between them must not run together); order's length leaves it out
const put = (i, end)=>{ const t = src.slice(at, end); files[i] += i >= CON ? t + ';' : t; order.push([i, t.length]); at = end; };
for(const n of ast.body){ let i = APP; if(n.type === 'FunctionDeclaration'){ const f = n.id.name, p = Object.prototype.hasOwnProperty.call(want, f) && !keep.has(f) ? want[f] : null; if(p !== null){ moved[p].push(f); i = N + p; } else i = fnv(f) % N; } else if(n.type === 'VariableDeclaration' && n.declarations[0].id.type === 'Identifier' && lateConst.has(n.declarations[0].id.name)) i = CON; put(i, n.end); }
if(at < src.length) put(APP, src.length);
process.stdout.write(JSON.stringify({files: files.map((t, i)=> [name(i), t]), order, late: Object.assign(lateConst.size ? {applc: []} : {}, Object.fromEntries(moved.map((l, i)=> [name(N + i), l])))}));
