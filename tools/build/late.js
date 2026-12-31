#!/usr/bin/env node
// 2026-12-31 (package OPT5 B2): parts of the engine block that no start screen runs leave it for "late-<part>" files (bramblewood late_boot.js).
// A unit is a whole top-level statement: a named function, or the module (IIFE) that puts a named object on the page. stdin: {part: text}.
// stdout: {part: {base, late}} and the names. A late file can be read twice (a synchronous read while its tag loads): a function declared again
// is harmless, a module is guarded so its object and what was patched on it stay.
'use strict';
function load(){ for(const p of ['acorn', __dirname + '/../node_modules/acorn', '/opt/npm-tools/node_modules/acorn']){ try{ return require(p); }catch(e){} } throw new Error('acorn not found'); }
// Home reads BramblewoodRaid (its chips, a signed-in player's points) and the front screen's card fan ProcFX.decorateOld, so both stay (measured: no start path may read a late file).
const LATE = {engine: {fns: ['makeSimEngine']}, core: {objs: ['BramblewoodTrench', 'BramblewoodAutobattle']}, fx: {objs: ['SkillFX']}, screens: {objs: ['BramblewoodWorld', 'SkillCosts']}, // screens: OPT17
  mods: {objs: ['BramblewoodRogue', '__EXPROGRESS__', 'BramblewoodExProgress', 'BramblewoodDeckCheck', 'StoryUI']}}; // 2027-01-01 (OPT21): modules at the end of the app script; a start only needs two save keys of theirs (expeditionRegisterSave)
const src = JSON.parse(require('fs').readFileSync(0, 'utf8')), out = {}, fns = {}, objs = {};
for(const [part, want] of Object.entries(LATE)){ if(src[part] === undefined) continue;
  const s = src[part], seen = new Set(); let base = '', decl = '', mods = '', at = 0;
  for(const n of load().parse(s, {ecmaVersion: 'latest'}).body){
    const t = s.slice(n.start, n.end); let kind = null;
    if(n.type === 'FunctionDeclaration' && (want.fns || []).includes(n.id.name)){ kind = 'fn'; seen.add(n.id.name); fns[n.id.name] = part; }
    else if(n.type === 'ExpressionStatement') for(const name of want.objs || []) if(new RegExp('(?<![\\w$.])[A-Za-z_$][\\w$]*\\.' + name + '\\s*=(?!=)').test(t)){ kind = 'obj'; seen.add(name); objs[name] = part; }
    if(!kind) continue;
    base += s.slice(at, n.start) + ';'; at = n.end; if(kind === 'fn') decl += t + '\n'; else mods += t.replace(/;?$/, ';') + '\n';
  }
  for(const name of (want.fns || []).concat(want.objs || [])) if(!seen.has(name)) throw new Error('late: no unit for ' + name + ' in ' + part);
  out[part] = {base: base + s.slice(at), late: decl + (mods ? 'if(!__bwLateIn.' + part + '){\n' + (part === 'mods' ? want.objs.map(n=> 'window.' + n + '=void 0;').join('') + '\n' /* X = root.X || {} must not find its own stand-in */ : '') + mods + '}\n' : '') + '__bwLateIn.' + part + '=1;\n'};
}
process.stdout.write(JSON.stringify({parts: out, fns, objs}));
