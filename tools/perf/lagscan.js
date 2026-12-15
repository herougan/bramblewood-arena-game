#!/usr/bin/env node
'use strict';
// 2026-12-16 (package LAGSCAN1): finds lag by reading the code, not by running the page. One acorn AST pass over arena_app.js, bramblewood-*.js and the template's
// scripts, plus a CSS pass over the template's <style> blocks and every CSS string in the scripts. Every finding gets a HEAT (how often its function runs) and a COST
// class; score = heatWeight x cost x (1.5 in a loop). Heat comes from a static call graph (name-keyed edges, per file) with roots: requestAnimationFrame / gsap ticker /
// onUpdate loops = 5 (per frame), setInterval, self-rescheduling setTimeout and scroll / pointermove / resize handlers = 4 (per tick), render* / draw* / build* names
// = 3 (per render), anything else reachable only by clicks = 2, top level = 1 (once). Name collisions blur the graph; read the list as a ranked suspect list, not a verdict.
//   node tools/perf/lagscan.js                 summary: counts per category + top 30
//   node tools/perf/lagscan.js --top 60 --cat layout,rate      more rows, only some categories
//   node tools/perf/lagscan.js --json out.json                 all findings (with line numbers)
//   node tools/perf/lagscan.js --write-baseline                rewrite docs/perf/lagscan-baseline.json (the reviewed heat 4-5 findings; the test compares against it)
// Needs acorn (found like tools/build/strip_js.js finds it).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
function loadAcorn(){ for(const p of ['acorn', ROOT + '/tools/node_modules/acorn', ROOT + '/node_modules/acorn', '/opt/npm-tools/node_modules/acorn', '/opt/node-tools/node_modules/acorn']){ try{ return require(p); }catch(e){} } throw new Error('acorn not found (npm install --prefix tools acorn)'); }
const acorn = loadAcorn();

const HEAT_W = [0, 1, 3, 9, 27, 81], HEAT_NAME = ['', 'once', 'click', 'render', 'tick', 'frame'];
const COST = {'layout-thrash': 10, 'layout-after-write': 5, 'layout-in-loop': 6, 'layout-hot': 3, 'raf-loop': 6, 'interval': 4, 'interval-fast': 7, 'timeout-loop': 5, 'handler-unthrottled': 6,
  'html-in-loop': 7, 'html-append': 9, 'html-list-render': 4, 'create-in-loop': 3, 'query-in-loop': 5, 'query-hot': 3, 'get-animations': 6,
  'leak-listener': 6, 'leak-observer': 5, 'leak-interval': 6, 'json': 5, 'storage': 5, 'storage-write': 6, 'sort': 3, 'card-defs': 8, 'nested-scan': 5,
  'css-anim-layout': 9, 'css-anim-paint': 6, 'css-transition-layout': 4, 'css-transition-all': 2, 'css-backdrop': 7, 'css-blur': 6, 'css-card-filter': 8, 'css-will-change': 3,
  'css-has': 8, 'css-has-body': 20, 'css-fullscreen-fx': 9, 'css-blend': 8};
const CAT = k=> /^layout/.test(k) ? 'layout' : /^(raf|interval|timeout|handler)/.test(k) ? 'rate' : /^(html|create|query|get-anim)/.test(k) ? 'churn' : /^leak/.test(k) ? 'leak' : /^css/.test(k) ? 'css' : 'heavy';
const WHY = {
  'layout-thrash': ['a layout read and a style / DOM write in the same loop: every pass flushes layout again', 'read all rects first in one pass, then write (or cache the rects until resize)'],
  'layout-after-write': ['a layout read after a style / DOM write in the same function forces a synchronous layout', 'move the read before the first write, or batch reads then writes; or cache the value'],
  'layout-in-loop': ['a layout read inside a loop: one layout flush per item when anything was written first', 'read once before the loop (or in one pass into an array), write after'],
  'layout-hot': ['a layout read in a per-frame / per-tick function', 'cache until resize / mutation; sample every 3rd frame; use an observer'],
  'raf-loop': ['a requestAnimationFrame loop with no stop path and / or no visibility check keeps running on every screen', 'stop on hidden tab / covered screen / live fight; run decoration at 30 fps; keep a handle and cancel it'],
  'interval': ['a timer with no document.hidden check keeps firing in a background tab', 'return early when document.hidden, or fold into an existing tick'],
  'interval-fast': ['a timer under 250 ms (4+ runs a second) with no hidden check', 'slow it to 250+ ms or fold into an existing tick; skip when hidden'],
  'timeout-loop': ['a self-rescheduling setTimeout under 250 ms: a hidden interval', 'raise the delay, skip while hidden, or use the shared tick'],
  'handler-unthrottled': ['a scroll / pointermove / resize handler with no throttle (no rAF, no timestamp check): runs on every event', 'coalesce with one requestAnimationFrame flag, mark it { passive: true }'],
  'html-in-loop': ['innerHTML / insertAdjacentHTML inside a loop: the parser and a style recalc per item', 'build one string, assign once (or a DocumentFragment)'],
  'html-append': ['innerHTML += re-parses and rebuilds all existing children each time', 'insertAdjacentHTML("beforeend") or build once'],
  'html-list-render': ['a whole list rebuilt as one HTML string in a function that runs often (all nodes replaced, images re-decoded, listeners lost)', 'diff / keep nodes, or render only changed rows; cache the tile HTML'],
  'create-in-loop': ['createElement in a loop on a hot path', 'clone a template node or build HTML once'],
  'query-in-loop': ['querySelector(All) inside a loop: a selector match walk per item', 'query once outside the loop (or keep a Map by id)'],
  'query-hot': ['querySelector(All) in a per-frame / per-tick function', 'cache the element, refresh on mutation'],
  'get-animations': ['getAnimations() walks every element / animation; costly per call', 'track tweens yourself (gsap.isTweening on the element) instead'],
  'leak-listener': ['a listener on document / window / body added in a function that can run again, with no remove and no once / guard: they pile up', 'add once (guard flag) or remove on close, or { once: true }'],
  'leak-observer': ['an observer created in a repeatable function with no disconnect on the variable', 'keep one observer; disconnect on close'],
  'leak-interval': ['a timer started in a repeatable function with no clear on the handle', 'keep the handle; clear before starting again'],
  'json': ['JSON.parse / stringify / structuredClone on a hot path (deep copy or storage read)', 'cache the parsed value; copy only changed parts'],
  'storage': ['localStorage read on a hot path (synchronous disk-backed API, parses strings)', 'read once into a variable, refresh on a storage event'],
  'storage-write': ['localStorage write on a hot path (synchronous)', 'debounce writes to idle / once per turn'],
  'sort': ['Array.sort on a hot path', 'sort once and cache; keep a sorted index'],
  'card-defs': ['getCardDefs() / buildCardDefs() called on a hot path (builds or copies the whole card table)', 'hold the result in a local / memo until the data changes'],
  'nested-scan': ['a linear search (find / filter / indexOf / includes) over a card / unit list inside a loop over the same kind of list: O(n^2)', 'build a Map / Set by id before the loop'],
  'css-anim-layout': ['an animation that changes a layout property (top / left / width / height / margin / padding): layout every frame', 'animate translate / scale / opacity instead'],
  'css-anim-paint': ['an animation of box-shadow / filter / backdrop-filter: repaints every frame', 'fade an overlay layer with opacity instead'],
  'css-transition-layout': ['a transition on a layout property: layout for the length of the transition', 'transition transform / opacity'],
  'css-transition-all': ['transition: all transitions every property that changes, layout ones included', 'list the properties'],
  'css-backdrop': ['backdrop-filter re-blurs everything behind it on any change behind it', 'drop it during fights; use a flat translucent colour'],
  'css-blur': ['filter: blur on a live element (repaints / extra layer)', 'pre-blurred image or an overlay'],
  'css-card-filter': ['filter on a card (each card gets its own layer; against the guardrail)', 'box-shadow or an overlay'],
  'css-will-change': ['will-change keeps a layer alive (memory + compositing) whether animating or not', 'set it only while animating'],
  'css-has': ['a :has() selector: invalidation walks ancestors on every DOM change', 'a class on <body> kept by syncPageFlags'],
  'css-has-body': ['body:has(): the slowest selector shape (5x style recalc measured 2026-10-06)', 'a class on <body> kept by syncPageFlags'],
  'css-fullscreen-fx': ['a full-screen fixed layer with a filter / blend / animation: a full-screen composite every frame it changes', 'remove during fights, or make it a static image'],
  'css-blend': ['mix-blend-mode forces an isolated group and a readback of what is behind it', 'a plain translucent colour'],
};
const LREAD = new Set('offsetWidth offsetHeight offsetTop offsetLeft offsetParent clientWidth clientHeight clientTop clientLeft scrollWidth scrollHeight scrollTop scrollLeft innerText getBoundingClientRect getClientRects getComputedStyle elementFromPoint elementsFromPoint'.split(' '));
const WPROP = new Set('innerHTML textContent className id hidden innerText outerHTML scrollTop scrollLeft src disabled title cssText'.split(' '));
const WCALL = new Set('appendChild insertBefore append prepend remove replaceChildren replaceWith insertAdjacentHTML insertAdjacentElement setAttribute removeAttribute setProperty removeChild before after'.split(' '));
const ITER = new Set('forEach map filter some every find findIndex findLast reduce reduceRight flatMap each'.split(' '));
const EVSTREAM = new Set('scroll pointermove mousemove touchmove resize wheel mouseover pointerover drag dragover'.split(' '));
const LOOPT = new Set(['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement']);
const FNT = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);

function kids(n){ const o = []; for(const k in n){ if(k === 'type' || k === 'start' || k === 'end' || k === 'loc') continue; const v = n[k]; if(Array.isArray(v)){ for(const x of v) if(x && typeof x.type === 'string') o.push(x); } else if(v && typeof v.type === 'string') o.push(v); } return o; }
const cname = c=> !c ? '' : c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' ? (!c.computed ? c.property.name : (c.property.type === 'Literal' ? String(c.property.value) : '')) : '';
const snip = s=> s.replace(/\s+/g, ' ').trim().slice(0, 90);

// ---------------------------------------------------------------- JS pass
function scanJS(file, src, lineBase, out, cssStrings){
  let ast; try{ ast = acorn.parse(src, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true, locations: true}); }catch(e){ out.errors.push(file + ': ' + e.message); return; }
  const L = n=> n.loc.start.line + lineBase;
  const fns = [{id: 0, name: '(top)', role: 'top', parent: -1, node: null, iter: false}]; // 0 = file top level
  const edges = [];          // {from, name, member}
  const raw = [];            // raw findings, heat filled later
  const fnStack = [0], unitStack = [0], loopStack = []; // loopStack: {id, unit}
  const unitInfo = new Map(); // unit id -> {reads: [], writes: [], returns: [], hasRaf: false}
  const U = id=> { let u = unitInfo.get(id); if(!u){ u = {reads: [], writes: [], returns: [], hasRaf: false, rafCalls: []}; unitInfo.set(id, u); } return u; };
  const byName = new Map(); // named functions in this file
  const removeEv = new Set(), disconnectVars = new Set(), clearVars = new Set(); let anyDisconnect = false, anyClear = false;
  let loopSeq = 0;
  const fnNameOf = (node, anc)=>{
    if(node.id) return node.id.name;
    const p = anc[anc.length - 1]; if(!p) return '';
    if(p.type === 'VariableDeclarator' && p.init === node && p.id.type === 'Identifier') return p.id.name;
    if(p.type === 'AssignmentExpression' && p.right === node) return cname(p.left) || '';
    if((p.type === 'Property' || p.type === 'PropertyDefinition') && p.value === node && !p.computed) return p.key.name || String(p.key.value || '');
    if(p.type === 'MethodDefinition') return p.key.name || '';
    return '';
  };
  const roleOf = (node, anc)=>{
    const p = anc[anc.length - 1];
    if(p && p.type === 'CallExpression' && p.arguments.includes(node)){
      const n = cname(p.callee), a0 = p.arguments[0];
      if(n === 'requestAnimationFrame') return 'raf';
      if(n === 'setInterval') return 'interval';
      if(n === 'setTimeout') return 'timeout';
      if(n === 'add' && /ticker/.test(snip(src.slice(p.callee.start, p.callee.end)))) return 'ticker';
      if((n === 'addEventListener' || n === 'on') && a0 && a0.type === 'Literal') return EVSTREAM.has(a0.value) ? 'stream:' + a0.value : 'listener:' + a0.value;
      if(ITER.has(n) && p.arguments[0] === node) return 'iter';
      if(n === 'then' || n === 'catch' || n === 'finally') return 'then';
      if(n === 'delayedCall') return 'timeout';
      return 'cb';
    }
    if(p && p.type === 'Property' && p.value === node && !p.computed && /^(onUpdate)$/.test(p.key.name || '')) return 'ticker';
    if(p && p.type === 'AssignmentExpression' && p.right === node){ const m = /^on(\w+)$/.exec(cname(p.left)); if(m) return EVSTREAM.has(m[1]) ? 'stream:' + m[1] : 'listener:' + m[1]; }
    return 'anon';
  };
  const cur = ()=> unitStack[unitStack.length - 1];
  const loopsHere = ()=> loopStack.filter(l=> l.unit === cur());
  const add = (kind, node, extra)=> raw.push(Object.assign({kind, file, line: L(node), unit: cur(), loops: loopsHere().map(l=> l.id), text: snip(src.slice(node.start, node.end))}, extra || {}));

  const enter = (node, anc)=>{
    const t = node.type, parent = anc[anc.length - 1];
    if(FNT.has(t)){
      const role = roleOf(node, anc), isIter = role === 'iter', id = fns.length;
      const name = fnNameOf(node, anc);
      fns.push({id, name, role, parent: cur(), node, iter: isIter, line: L(node), lines: node.loc.end.line - node.loc.start.line + 1, iife: !!(parent && parent.type === 'CallExpression' && parent.callee === node), start: node.start, end: node.end});
      const identName = !!(name && (node.id || (parent && parent.type === 'VariableDeclarator')));
      fns[id].ident = identName;
      if(name && !isIter && role !== 'cb'){ (byName.get(name) || byName.set(name, []).get(name)).push(id); }
      fnStack.push(id);
      if(isIter){ loopStack.push({id: ++loopSeq, unit: cur(), fn: id}); } else { unitStack.push(id); }
      return;
    }
    if(LOOPT.has(t)){ loopStack.push({id: ++loopSeq, unit: cur(), node}); return; }
    if(t === 'ReturnStatement'){ U(cur()).returns.push(node.start); return; }
    if(t === 'MemberExpression' && !node.computed){
      const p = node.property.name;
      if(LREAD.has(p) && p !== 'getBoundingClientRect' && p !== 'getClientRects' && p !== 'getComputedStyle' && p !== 'elementFromPoint' && p !== 'elementsFromPoint'){
        const isWrite = parent && parent.type === 'AssignmentExpression' && parent.left === node;
        if(!isWrite) U(cur()).reads.push({pos: node.start, node, name: p, loops: loopsHere().map(l=> l.id)});
      }
    }
    if(t === 'AssignmentExpression'){
      const l = node.left, ln = l.type === 'MemberExpression' ? cname(l) : '';
      const lt = l.type === 'MemberExpression' ? src.slice(l.start, l.end) : '';
      if(ln && (WPROP.has(ln) || /\.style\b|\.dataset\b/.test(lt))) U(cur()).writes.push({pos: node.start, loops: loopsHere().map(x=> x.id)});
      if(ln === 'innerHTML'){
        const r = src.slice(node.right.start, node.right.end);
        if(node.operator === '+=') add('html-append', node);
        else if(node.operator === '=' && loopsHere().length) add('html-in-loop', node);
        else if(node.operator === '=' && /\.map\(/.test(r) && /\.join\(/.test(r)) add('html-list-render', node);
      }
    }
    if(t === 'NewExpression'){
      const n = cname(node.callee);
      if(/^(Mutation|Resize|Intersection|Performance)Observer$/.test(n)) add('leak-observer', node, {obs: parent && parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier' ? parent.id.name : (parent && parent.type === 'AssignmentExpression' ? cname(parent.left) : '')});
    }
    if(t === 'CallExpression'){
      const c = node.callee, n = cname(c), obj = c.type === 'MemberExpression' ? c.object : null, objT = obj ? snip(src.slice(obj.start, obj.end)) : '';
      if(n) edges.push({from: cur(), name: n, member: !!obj});
      if(n === 'getBoundingClientRect' || n === 'getClientRects' || n === 'getComputedStyle' || n === 'elementFromPoint' || n === 'elementsFromPoint' || (n === 'focus' && obj && !/preventScroll/.test(src.slice(node.start, node.end)) && !node.arguments.length && false))
        U(cur()).reads.push({pos: node.start, node, name: n, loops: loopsHere().map(l=> l.id)});
      if(obj && WCALL.has(n)) U(cur()).writes.push({pos: node.start, loops: loopsHere().map(l=> l.id)});
      else if(obj && /^(add|remove|toggle|replace)$/.test(n) && obj.type === 'MemberExpression' && cname(obj) === 'classList') U(cur()).writes.push({pos: node.start, loops: loopsHere().map(l=> l.id)});
      else if(obj && n === 'set' && /^gsap$/.test(objT)) U(cur()).writes.push({pos: node.start, loops: loopsHere().map(l=> l.id)});
      if(n === 'insertAdjacentHTML' && loopsHere().length) add('html-in-loop', node);
      if(n === 'createElement' && loopsHere().length) add('create-in-loop', node);
      if((n === 'querySelector' || n === 'querySelectorAll' || n === 'getElementsByClassName' || n === 'getElementsByTagName') || (n === '$' && !obj) || (n === '$$' && !obj)) add(loopsHere().length ? 'query-in-loop' : 'query-hot', node);
      if(n === 'getAnimations') add('get-animations', node);
      if(obj && /^JSON$/.test(objT) && (n === 'parse' || n === 'stringify')) add('json', node);
      if(!obj && n === 'structuredClone') add('json', node);
      if(obj && /^(localStorage|sessionStorage)$/.test(objT)){ if(n === 'getItem') add('storage', node); else if(n === 'setItem' || n === 'removeItem') add('storage-write', node); }
      if(obj && n === 'sort' && node.arguments.length <= 1) add('sort', node);
      if(n === 'getCardDefs' || n === 'buildCardDefs') add('card-defs', node);
      if(obj && /^(find|filter|indexOf|includes|some|findIndex|findLast)$/.test(n) && loopsHere().length && /\b(cards|units|defs|board|hand|deck|roster|owned|players|allCards|collection)\w*$/i.test(objT.replace(/\(\)$/, '')) ) add('nested-scan', node);
      if(n === 'removeEventListener' && node.arguments[0] && node.arguments[0].type === 'Literal') removeEv.add(node.arguments[0].value);
      if(n === 'disconnect'){ anyDisconnect = true; if(obj) disconnectVars.add(objT); }
      if(n === 'clearInterval' || n === 'clearTimeout'){ anyClear = true; if(node.arguments[0]) clearVars.add(snip(src.slice(node.arguments[0].start, node.arguments[0].end))); }
      if(n === 'requestAnimationFrame'){ U(cur()).hasRaf = true; U(cur()).rafCalls.push({node, anc: anc.slice(), fnStack: fnStack.slice()}); }
      if(n === 'setInterval' || n === 'setTimeout'){
        const a = node.arguments, d = a[1], delay = d && d.type === 'Literal' && typeof d.value === 'number' ? d.value : null;
        const cb = a[0];
        raw.push({kind: n === 'setInterval' ? 'timerI' : 'timerT', file, line: L(node), unit: cur(), loops: loopsHere().map(l=> l.id), text: snip(src.slice(node.start, node.end)), delay, cbNode: cb, anc: anc.slice(), handle: parent && parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier' ? parent.id.name : (parent && parent.type === 'AssignmentExpression' ? snip(src.slice(parent.left.start, parent.left.end)) : ''), fnStackLen: fnStack.length});
      }
      if(n === 'addEventListener' && node.arguments[0] && node.arguments[0].type === 'Literal'){
        const ev = node.arguments[0].value, h = node.arguments[1], opt = node.arguments[2];
        raw.push({kind: 'listener', ev, file, line: L(node), unit: cur(), loops: loopsHere().map(l=> l.id), text: snip(src.slice(node.start, node.end)), target: objT, h, opt: opt ? src.slice(opt.start, opt.end) : '', anc: anc.slice(), fnStack: fnStack.slice()});
      }
    }
  };
  const exit = (node)=>{
    if(FNT.has(node.type)){ const id = fnStack.pop(); const f = fns[id]; if(f.iter){ loopStack.pop(); } else unitStack.pop(); return; }
    if(LOOPT.has(node.type)) loopStack.pop();
    // CSS strings inside scripts
    if((node.type === 'Literal' && typeof node.value === 'string') || node.type === 'TemplateElement'){
      const s = node.type === 'Literal' ? node.value : node.value.cooked;
      if(s && s.length > 40 && s.indexOf('{') >= 0 && /(@keyframes|animation|transition|will-change|:has\(|filter|mix-blend-mode)/.test(s) && /[\w-]+\s*:\s*[^;{}]+[;}]/.test(s)) cssStrings.push({file, text: s, line: L(node)});
    }
  };
  // iterative walk
  { const anc = []; const frames = [{n: ast, kids: kids(ast), i: 0}]; enter(ast, anc); anc.push(ast);
    while(frames.length){ const f = frames[frames.length - 1];
      if(f.i < f.kids.length){ const c = f.kids[f.i++]; enter(c, anc); anc.push(c); frames.push({n: c, kids: kids(c), i: 0}); }
      else { frames.pop(); anc.pop(); exit(f.n); } } }
  return {file, src, fns, edges, raw, unitInfo, byName, removeEv, disconnectVars, clearVars, anyDisconnect, anyClear, lineBase};
}

// ---------------------------------------------------------------- heat
function computeHeat(P){
  const {fns, edges, byName, unitInfo} = P, n = fns.length, heat = new Array(n).fill(0), adj = Array.from({length: n}, ()=> new Set());
  const anc = id=>{ const o = new Set([0]); while(id){ o.add(id); id = fns[id].parent; } return o; };
  const scoped = (name, from)=>{ const c = (byName.get(name) || []).filter(id=> fns[id].ident); if(c.length < 2) return c; const A = anc(from); const v = c.filter(id=> A.has(fns[id].parent)); return v.length ? [v.sort((a, b)=> fns[b].line - fns[a].line)[0]] : c; }; // 2026-12-16: a name resolves to the function visible from the caller, not every function of that name (go, fit, tick, run ...)
  const seed = (id, h)=>{ if(h > heat[id]) heat[id] = h; };
  const hasRafLoop = new Set();
  // raf loops: a callback that reschedules itself
  for(const [uid, u] of unitInfo){ for(const rc of u.rafCalls){ const a0 = rc.node.arguments[0], f = fns[uid];
      const self = a0 && ((a0.type === 'Identifier' && (a0.name === f.name || rc.fnStack.some(i=> fns[i].name === a0.name))));
      rc.loop = !!self; if(self) hasRafLoop.add(uid); } }
  for(const f of fns){
    if(f.id === 0) continue;
    const r = f.role;
    if(r === 'raf'){ if(hasRafLoop.has(f.id)) seed(f.id, 5); else adj[f.parent].add(f.id); }
    else if(r === 'ticker') seed(f.id, 5);
    else if(r === 'interval' || r.startsWith('stream:')) seed(f.id, 4);
    else if(r.startsWith('listener:')) seed(f.id, 2);
    else if(f.iter || r === 'timeout' || r === 'then' || r === 'cb' || r === 'anon') { if(!f.name || r !== 'anon') adj[f.parent].add(f.id); else adj[f.parent].add(f.id); }
    if(f.name && /^(render|draw|paint|redraw|refresh|update|build|layout)/i.test(f.name)) seed(f.id, 3);
    if(f.name && !heat[f.id]) seed(f.id, 2);
    if(!heat[f.id] && f.role !== 'iter') seed(f.id, f.parent === 0 && f.iife ? 1 : 2);
  }
  // named-function raf loops: requestAnimationFrame(X) from inside X
  for(const [uid, u] of unitInfo) for(const rc of u.rafCalls){ if(rc.loop){ const a0 = rc.node.arguments[0]; if(a0 && a0.type === 'Identifier'){ for(const id of scoped(a0.name, uid)) seed(id, 5); } seed(uid, 5); } }
  // setTimeout self-reschedule
  for(const r of P.raw){ if(r.kind === 'timerT' && r.cbNode && r.cbNode.type === 'Identifier'){ const f = fns[r.unit]; if(f && f.name === r.cbNode.name) seed(r.unit, 4); }
    if((r.kind === 'timerI' || r.kind === 'listener') && r.cbNode === undefined && r.h && r.h.type === 'Identifier'){ const evh = r.kind === 'listener' ? (EVSTREAM.has(r.ev) ? 4 : 2) : 4; for(const id of scoped(r.h.name, r.unit)) seed(id, evh); }
    if(r.kind === 'timerI' && r.cbNode && r.cbNode.type === 'Identifier'){ for(const id of scoped(r.cbNode.name, r.unit)) seed(id, 4); }
    if(r.kind === 'timerT' && r.cbNode && r.cbNode.type === 'Identifier'){ for(const id of scoped(r.cbNode.name, r.unit)) adj[r.unit].add(id); } }
  // call edges (named targets; member calls only to uniquely named functions)
  // 2026-12-16: heat reaches callees at most 3 call hops from its root (a callback made inside a function costs no hop); beyond that name collisions chain the whole file hot
  const call = Array.from({length: n}, ()=> new Set());
  for(const e of edges){ const t = e.member ? byName.get(e.name) : scoped(e.name, e.from); if(!t || !t.length) continue; if(e.member && t.length > 1) continue; for(const id of t) if(id !== e.from) call[e.from].add(id); }
  const hops = new Array(n).fill(99), pred = new Array(n).fill(-1), q = [];
  for(let i = 0; i < n; i++) if(heat[i] > 2){ hops[i] = 0; q.push(i); }
  const MAXH = 2; // 2026-12-16: per-frame heat reaches 1 call hop, per-tick 2 (a loop's end-of-run callbacks are not per-frame)
  while(q.length){ q.sort((x, y)=> heat[y] - heat[x] || hops[y] - hops[x]); const i = q.pop();
    const go = (j, h)=>{ if(h > (heat[i] === 5 ? 1 : MAXH)) return; if(heat[j] < heat[i] || (heat[j] === heat[i] && hops[j] > h)){ heat[j] = heat[i]; hops[j] = h; pred[j] = i; q.push(j); } };
    for(const j of adj[i]) go(j, hops[i]); for(const j of call[i]) go(j, hops[i] + 1); }
  P.pred = pred;
  for(let i = 0; i < n; i++) if(!heat[i]) heat[i] = 1;
  heat[0] = 1;
  return {heat, hasRafLoop};
}
const fnLabel = (P, id)=>{ const f = P.fns[id]; if(!f || id === 0) return '(top level)'; if(f.name) return f.name; let p = f.parent, tag = f.role.replace(/^(listener|stream):/, '$1 '); while(p && !P.fns[p].name && P.fns[p].parent) p = P.fns[p].parent; return (p ? P.fns[p].name || '(anon)' : '(top)') + ' > ' + tag; };
const fnLine = (P, id)=> id === 0 ? 0 : P.fns[id].line;

// ---------------------------------------------------------------- findings from raw events
function finish(P, out){
  const {heat, hasRafLoop} = computeHeat(P), fns = P.fns, src = P.src;
  const add = (kind, r, extra)=> out.findings.push(Object.assign({kind, cat: CAT(kind), file: P.file, line: r.line, fn: fnLabel(P, r.unit), fnLine: fnLine(P, r.unit), heat: heat[r.unit], inLoop: !!(r.loops && r.loops.length), text: r.text}, extra || {}));
  const unitText = id=> id === 0 ? '' : src.slice(fns[id].start, fns[id].end);
  for(const r of P.raw){
    const h = heat[r.unit];
    if(r.kind === 'html-append' || r.kind === 'html-in-loop' || r.kind === 'create-in-loop' || r.kind === 'query-in-loop' || r.kind === 'nested-scan'){ if(r.kind === 'html-append' ? h >= 2 || (r.loops && r.loops.length) : (h >= 3 || (r.loops && r.loops.length))) add(r.kind, r); }
    else if(r.kind === 'html-list-render'){ if(h >= 3) add(r.kind, r); }
    else if(r.kind === 'query-hot'){ if(h >= 4) add(r.kind, r); }
    else if(r.kind === 'get-animations'){ if(h >= 3 || (r.loops && r.loops.length)) add(r.kind, r); }
    else if(r.kind === 'json' || r.kind === 'storage' || r.kind === 'storage-write' || r.kind === 'sort' || r.kind === 'card-defs'){ if(h >= 4 || ((h >= 3 || (r.loops && r.loops.length)) )) add(r.kind, r); }
    else if(r.kind === 'leak-observer'){
      const rep = repeatable(P, r.unit); if(!rep) continue;
      if(r.obs && (P.disconnectVars.has(r.obs) || [...P.disconnectVars].some(v=> v === r.obs || v.endsWith('.' + r.obs)))) continue;
      if(!r.obs && P.anyDisconnect && false) continue;
      add('leak-observer', r);
    }
    else if(r.kind === 'timerI' || r.kind === 'timerT'){
      const cb = r.cbNode, cbText = cb ? src.slice(cb.start, cb.end) : '';
      let body = cbText; if(cb && cb.type === 'Identifier'){ const t = P.byName.get(cb.name); if(t) body = unitText(t[0]); }
      const hidden = /hidden|ui27Away|visibilityState|fxLevel|matchState/.test(body);
      const lines = body.split('\n').length;
      if(r.kind === 'timerI'){
        const fast = r.delay !== null && r.delay < 250, unknown = r.delay === null;
        if(!hidden) add(fast ? 'interval-fast' : 'interval', r, {delay: r.delay, bodyLines: lines, heat: 4, hidden});
        else if(fast) add('interval', r, {delay: r.delay, bodyLines: lines, heat: 4, hidden});
        // leak: started in a repeatable function without a clear
        if(r.unit !== 0 && repeatable(P, r.unit) && !(r.handle && P.clearVars.has(r.handle)) && !P.anyClear) add('leak-interval', r, {heat: Math.max(h, 2)});
        else if(r.unit !== 0 && repeatable(P, r.unit) && !r.handle) add('leak-interval', r, {heat: Math.max(h, 2)});
      } else {
        const self = cb && ((cb.type === 'Identifier' && fns[r.unit].name === cb.name) || (cb.type !== 'Identifier' && /\bsetTimeout\(/.test(cbText) && fns[r.unit] && fns[r.unit].name && new RegExp('setTimeout\\(\\s*' + fns[r.unit].name.replace(/\$/g, '\\$') + '\\b').test(cbText)));
        if(self && r.delay !== null && r.delay < 250 && !hidden) add('timeout-loop', r, {delay: r.delay, bodyLines: lines, heat: 4});
      }
    }
    else if(r.kind === 'listener'){
      const evs = EVSTREAM.has(r.ev), body = r.h && FNT.has(r.h.type) ? src.slice(r.h.start, r.h.end) : (r.h && r.h.type === 'Identifier' && P.byName.get(r.h.name) ? unitText(P.byName.get(r.h.name)[0]) : '');
      const glob = /^(document|window|document\.body|document\.documentElement|body|root)$/.test(r.target);
      if(evs && body && !/requestAnimationFrame|performance\.now|Date\.now|throttle|debounce|clearTimeout|setTimeout|ticking|_busy|__raf|raf\b/i.test(body) && body.length > 60)
        add('handler-unthrottled', r, {heat: 4, bodyLines: body.split('\n').length, passive: /passive/.test(r.opt)});
      if(glob && !/once/.test(r.opt) && !P.removeEv.has(r.ev) && r.unit !== 0 && repeatable(P, r.unit)){
        const guardTxt = r.fnStack.map(i=> i ? unitText(i) : '').join('\n');
        if(!/\b(wired|bound|hooked|installed|inited|initd|_done|once|already)\w*|\bif\s*\(\s*!\s*(window\.)?_{1,2}\w+|\b_{1,2}\w+\s*(=|\|\|=)\s*(true|1)/i.test(guardTxt)) add('leak-listener', r, {heat: Math.max(h, 2)});
      }
    }
  }
  // raf loops
  for(const [uid, u] of P.unitInfo){ for(const rc of u.rafCalls){ if(!rc.loop) continue;
      const f = fns[uid], text = unitText(uid), pos = rc.node.start;
      const cond = rc.anc.slice(rc.anc.length - 1 - 40).some((a, i, arr)=> a.start > (f.start || 0) && (a.type === 'IfStatement' || a.type === 'ConditionalExpression' || (a.type === 'LogicalExpression')) && a.start <= pos && a.end >= rc.node.end && !(a.type === 'IfStatement' && a.test && a.test.start <= pos && a.test.end >= rc.node.end));
      const earlyRet = u.returns.some(p=> p < pos), hasStop = cond || earlyRet || /cancelAnimationFrame/.test(P.src.slice(f.start || 0, f.end || 0));
      const vis = /hidden|ui27Away|visibilityState|fxLevel|reducedMotion|paused|matchState|isHidden|covered/.test(text);
      if(!hasStop || !vis) add('raf-loop', {line: rc.node.loc.start.line + P.lineBase, unit: uid, loops: [], text: snip(src.slice(rc.node.start, rc.node.end))}, {heat: 5, noStop: !hasStop, noVis: !vis, bodyLines: f.lines || 0}); } }
  // layout reads
  for(const [uid, u] of P.unitInfo){
    if(!u.reads.length) continue; const h = heat[uid];
    for(const rd of u.reads){
      const prior = u.writes.filter(w=> w.pos < rd.pos), thrash = u.writes.some(w=> w.loops.some(l=> rd.loops.includes(l)));
      const inLoop = rd.loops.length > 0;
      let kind = null;
      if(thrash) kind = 'layout-thrash'; else if(inLoop && prior.length) kind = 'layout-thrash'; else if(prior.length) kind = 'layout-after-write'; else if(inLoop) kind = 'layout-in-loop'; else if(h >= 4) kind = 'layout-hot';
      if(!kind) continue;
      if(kind === 'layout-after-write' && h < 2) continue;
      out.findings.push({kind, cat: 'layout', file: P.file, line: rd.node.loc.start.line + P.lineBase, fn: fnLabel(P, uid), fnLine: fnLine(P, uid), heat: h, inLoop, text: snip(src.slice(rd.node.start, rd.node.end)), read: rd.name});
    }
  }
  out.stats.functions += fns.length - 1;
  if(process.env.LAGSCAN_WHY){ for(const id of P.byName.get(process.env.LAGSCAN_WHY) || []){ const chain = []; let i = id, g = 0; while(i >= 0 && g++ < 30){ chain.push(fnLabel(P, i) + ':' + fnLine(P, i) + ' h' + heat[i]); i = P.pred[i]; } console.log('WHY', P.file, chain.join(' <- ')); } }
}
function repeatable(P, unit){
  let id = unit; while(id){ const f = P.fns[id]; if(f.iife && f.parent === 0) return false; if(f.name && /^(init|boot|setup|install|wire|start|main|ready|onload|bind|mount)/i.test(f.name) && f.parent === 0) return false; if(f.parent === 0) return !f.iife; id = f.parent; if(P.fns[id] && P.fns[id].iife && P.fns[id].parent === 0 && !P.fns[id].name) { /* inside a file-wide IIFE */ } }
  return false;
}

// ---------------------------------------------------------------- CSS pass
const LAYOUT_PROPS = /^(top|left|right|bottom|width|height|min-width|min-height|max-width|max-height|margin(-\w+)?|padding(-\w+)?|inset|border(-\w+)?-width|font-size|line-height|flex(-\w+)?|gap|translate-x)$/;
const PAINT_PROPS = /^(box-shadow|filter|backdrop-filter|text-shadow|-webkit-backdrop-filter)$/;
function parseCSS(css, baseLine){
  // returns {rules: [{sel, decls: [[prop, val, line]], media}], frames: {name: {props:Set, line}}}
  const rules = [], frames = {}; let i = 0, line = baseLine; const n = css.length;
  const ln = idx=> baseLine + (css.slice(0, idx).match(/\n/g) || []).length;
  // strip comments keeping newlines
  css = css.replace(/\/\*[\s\S]*?\*\//g, m=> m.replace(/[^\n]/g, ' '));
  const nl = []; for(let k = 0; k < css.length; k++) if(css.charCodeAt(k) === 10) nl.push(k);
  const lineAt = idx=>{ let lo = 0, hi = nl.length; while(lo < hi){ const m = (lo + hi) >> 1; if(nl[m] < idx) lo = m + 1; else hi = m; } return baseLine + lo; };
  function block(start, end, ctx){
    let p = start;
    while(p < end){
      const b = css.indexOf('{', p); if(b < 0 || b >= end) return;
      let depth = 1, q = b + 1; while(q < end && depth){ const c = css[q]; if(c === '{') depth++; else if(c === '}') depth--; q++; }
      const sel = css.slice(p, b).replace(/^[\s;}]+/, '').trim(), bodyStart = b + 1, bodyEnd = q - 1;
      if(/^@(media|supports|container|layer)/.test(sel)) block(bodyStart, bodyEnd, ctx + ' ' + sel.slice(0, 40));
      else if(/^@(-webkit-)?keyframes/.test(sel)){ const name = sel.split(/\s+/)[1], props = new Set();
        css.slice(bodyStart, bodyEnd).replace(/([\w-]+)\s*:/g, (m, k)=> { props.add(k); return m; }); frames[name] = {props, line: lineAt(b), body: css.slice(bodyStart, bodyEnd)}; }
      else if(sel[0] === '@'){ /* font-face etc */ }
      else { const decls = []; let off = bodyStart; css.slice(bodyStart, bodyEnd).split(';').forEach(d=>{ const m = /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*$/.exec(d); if(m) decls.push([m[1].toLowerCase(), m[2], lineAt(off + d.indexOf(m[1]))]); off += d.length + 1; }); rules.push({sel, decls, line: lineAt(b), ctx}); }
      p = q;
    }
  }
  block(0, css.length, '');
  return {rules, frames};
}
function scanCSS(file, css, baseLine, out, kw){
  const {rules, frames} = parseCSS(css, baseLine);
  const add = (kind, o)=> out.findings.push(Object.assign({kind, cat: 'css', file, fn: o.sel || '', fnLine: 0, heat: 3, inLoop: false}, o));
  const used = kw.used; // name -> [{sel, infinite, line}]
  for(const r of rules){
    const dm = {}; for(const [p, v, l] of r.decls) dm[p] = {v, l};
    const sels = r.sel.split(',').map(s=> s.trim());
    for(const s of sels){ if(/:has\(/.test(s)){ const body = /^(body|html|:root)\s*:has\(/.test(s) || /^:has\(/.test(s); add(body ? 'css-has-body' : 'css-has', {line: r.line, sel: s.slice(0, 110), text: s.slice(0, 110), heat: 3}); } }
    const anim = dm.animation || dm['animation-name'];
    if(anim){ const names = anim.v.split(/[\s,]+/).filter(w=> /^[a-zA-Z_][\w-]*$/.test(w) && !/^(infinite|alternate|alternate-reverse|reverse|forwards|backwards|both|none|normal|linear|ease|ease-in|ease-out|ease-in-out|running|paused|step-start|step-end|initial|inherit|steps)$/.test(w));
      for(const nm of names) (used[nm] = used[nm] || []).push({sel: sels[0], infinite: /infinite/.test(anim.v), line: anim.l, file}); }
    const tr = dm.transition || dm['transition-property'];
    if(tr){ const props = tr.v.split(',').map(x=> x.trim().split(/\s+/)[0]);
      const bad = props.filter(p=> LAYOUT_PROPS.test(p));
      if(bad.length) add('css-transition-layout', {line: tr.l, sel: sels[0].slice(0, 110), text: 'transition: ' + bad.join(', '), heat: 2});
      else if(props.includes('all') && !/^\s*all\s+0(s|ms)/.test(tr.v)) add('css-transition-all', {line: tr.l, sel: sels[0].slice(0, 110), text: 'transition: ' + tr.v.slice(0, 50), heat: 2}); }
    if(dm['backdrop-filter'] || dm['-webkit-backdrop-filter']){ const d = dm['backdrop-filter'] || dm['-webkit-backdrop-filter']; if(!/^none/.test(d.v)) add('css-backdrop', {line: d.l, sel: sels[0].slice(0, 110), text: 'backdrop-filter: ' + d.v.slice(0, 40), heat: 3}); }
    if(dm.filter && /blur\(/.test(dm.filter.v)) add('css-blur', {line: dm.filter.l, sel: sels[0].slice(0, 110), text: 'filter: ' + dm.filter.v.slice(0, 40), heat: 3});
    if(dm.filter && !/^none/.test(dm.filter.v) && sels.some(s=> /\.(board-card|card-tile|hand-card|handcard|hand-tile)\b/.test(s) && !/\b(::?(before|after))\b/.test(s))) add('css-card-filter', {line: dm.filter.l, sel: sels[0].slice(0, 110), text: 'filter: ' + dm.filter.v.slice(0, 40), heat: 4});
    if(dm['will-change'] && !/^auto/.test(dm['will-change'].v)) add('css-will-change', {line: dm['will-change'].l, sel: sels[0].slice(0, 110), text: 'will-change: ' + dm['will-change'].v.slice(0, 40), heat: 3});
    const fixed = dm.position && /fixed/.test(dm.position.v), full = dm.inset && /^0/.test(dm.inset.v) || (dm.top && dm.left && /^0/.test(dm.top.v) && /^0/.test(dm.left.v) && ((dm.right && /^0/.test(dm.right.v)) || (dm.width && /(100%|100vw)/.test(dm.width.v))));
    if(dm['mix-blend-mode'] && !/^normal/.test(dm['mix-blend-mode'].v)) add('css-blend', {line: dm['mix-blend-mode'].l, sel: sels[0].slice(0, 110), text: 'mix-blend-mode: ' + dm['mix-blend-mode'].v, heat: fixed && full ? 4 : 3});
    if(fixed && full && (dm.filter || dm['backdrop-filter'] || dm['-webkit-backdrop-filter'] || anim)) add('css-fullscreen-fx', {line: dm.position.l, sel: sels[0].slice(0, 110), text: 'fixed full-screen + ' + [dm.filter && 'filter', (dm['backdrop-filter'] || dm['-webkit-backdrop-filter']) && 'backdrop-filter', anim && 'animation'].filter(Boolean).join(' + '), heat: anim && /infinite/.test(anim.v) ? 5 : 3});
  }
  kw.frames.push({file, frames});
}

// ---------------------------------------------------------------- driver
function listFiles(){
  const f = ['arena_app.js'].concat(fs.readdirSync(ROOT).filter(x=> /^bramblewood-.*\.js$/.test(x)).sort());
  return f.filter(x=> fs.existsSync(path.join(ROOT, x)));
}
function scan(opts){
  opts = opts || {};
  const out = {findings: [], errors: [], stats: {files: 0, functions: 0, loc: 0}};
  const cssStrings = [], kw = {used: {}, frames: []};
  const jsFiles = listFiles();
  for(const f of jsFiles){ const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); out.stats.files++; out.stats.loc += src.split('\n').length; const P = scanJS(f, src, 0, out, cssStrings); if(P) finish(P, out); }
  // the template: scripts (without src) as JS, <style> blocks as CSS
  const tf = 'arena_template.html', html = fs.readFileSync(path.join(ROOT, tf), 'utf8'); out.stats.files++; out.stats.loc += html.split('\n').length;
  const lineOf = idx=> (html.slice(0, idx).match(/\n/g) || []).length;
  html.replace(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g, (m, a, body, idx)=>{ if(/type=["']?(application\/json|text\/template)/.test(a) || body.trim().length < 20) return m; const base = lineOf(idx + m.indexOf(body)); const P = scanJS(tf, body, base, out, cssStrings); if(P) finish(P, out); return m; });
  html.replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (m, body, idx)=>{ scanCSS(tf, body, lineOf(idx + m.indexOf(body)) + 1, out, kw); return m; });
  for(const s of cssStrings){ try{ scanCSS(s.file, s.text, s.line, out, kw); }catch(e){} }
  // keyframes: layout / paint properties, used where
  const corpus = jsFiles.map(f=> fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + html;
  const seen = new Set();
  for(const {file, frames} of kw.frames) for(const [name, fr] of Object.entries(frames)){
    const lay = [...fr.props].filter(p=> LAYOUT_PROPS.test(p) && !/^(translate-x)$/.test(p)), pnt = [...fr.props].filter(p=> PAINT_PROPS.test(p));
    if(!lay.length && !pnt.length) continue;
    const key = file + name + fr.line; if(seen.has(key)) continue; seen.add(key);
    const u = kw.used[name] || [], inf = u.some(x=> x.infinite);
    const mentions = (corpus.match(new RegExp('\\b' + name.replace(/[$]/g, '\\$') + '\\b', 'g')) || []).length;
    const heat = inf ? 5 : (u.length || mentions > 1) ? 3 : 1;
    const kind = lay.length ? 'css-anim-layout' : 'css-anim-paint';
    out.findings.push({kind, cat: 'css', file, line: fr.line, fn: '@keyframes ' + name, fnLine: 0, heat, inLoop: false, text: (lay.length ? lay : pnt).join(', ') + (u.length ? '  used by ' + u.slice(0, 2).map(x=> x.sel).join(' | ').slice(0, 80) + (inf ? ' (infinite)' : '') : mentions > 1 ? '  (named in script)' : '  (unused)'), used: u.length});
  }
  for(const f of out.findings){ const c = COST[f.kind] || 3; f.cost = c; f.score = Math.round(HEAT_W[f.heat] * c * (f.inLoop ? 1.5 : 1) * (f.bodyLines ? 1 + Math.min(2, f.bodyLines / 60) : 1) * (f.noStop && f.noVis ? 1.3 : 1) * ((f.kind === 'interval-fast') ? 1 : 1)); }
  // stable ids: kind | file | fn | text (+ occurrence index)
  const idc = {};
  out.findings.sort((a, b)=> a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line);
  for(const f of out.findings){ const base = [f.kind, f.file, f.fn, f.text.replace(/\d+/g, '#').slice(0, 70)].join('|'); idc[base] = (idc[base] || 0) + 1; f.id = base + '|' + idc[base]; }
  out.findings.sort((a, b)=> b.score - a.score || (a.file < b.file ? -1 : 1) || a.line - b.line);
  return out;
}
const hot = f=> f.heat >= 4;
if(process.env.LAGSCAN_WHY){ const _s = scanJS; }
module.exports = {scan, HEAT_NAME, HEAT_W, WHY, COST, CAT, hot};

if(require.main === module){
  const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
  const t0 = Date.now(), res = scan(), top = +opt('--top', 30), cats = opt('--cat', '') ? opt('--cat', '').split(',') : null;
  if(args.includes('--write-baseline')){
    const ids = res.findings.filter(hot).map(f=> f.id).sort();
    fs.writeFileSync(path.join(ROOT, 'docs/perf/lagscan-baseline.json'), JSON.stringify({note: 'LAGSCAN1 2026-12-16: the reviewed heat 4-5 (per tick / per frame) findings of tools/perf/lagscan.js, by stable id (kind|file|function|text|n). A new id fails tests/lagscan1-2026-12-16.js. Fix a finding and run `node tools/perf/lagscan.js --write-baseline` to shrink the list; add one only after review.', count: ids.length, ids}, null, 1) + '\n');
    console.log('baseline written:', ids.length, 'ids');
  }
  if(opt('--json', '')) fs.writeFileSync(opt('--json', ''), JSON.stringify(res.findings, null, 1));
  const counts = {}; for(const f of res.findings){ const k = f.cat; (counts[k] = counts[k] || {all: 0, hot: 0, kinds: {}}); counts[k].all++; if(hot(f)) counts[k].hot++; counts[k].kinds[f.kind] = (counts[k].kinds[f.kind] || 0) + 1; }
  console.log(`scanned ${res.stats.files} files, ${res.stats.loc} lines, ${res.stats.functions} functions in ${((Date.now() - t0) / 1000).toFixed(1)} s; ${res.findings.length} findings (${res.findings.filter(hot).length} at heat 4-5)`);
  if(res.errors.length) console.log('PARSE ERRORS:', res.errors.join('; '));
  for(const [c, v] of Object.entries(counts)) console.log(`  ${c}: ${v.all} (heat 4-5: ${v.hot})  ` + Object.entries(v.kinds).map(([k, n])=> k + ' ' + n).join(', '));
  if(opt('--md', '')){
    const groups = new Map();
    for(const f of res.findings){ const k = [f.kind, f.file, f.fn].join('|'); const g = groups.get(k); if(g){ g.n++; g.lines.push(f.line); if(f.score > g.score){ g.score = f.score; g.f = f; } } else groups.set(k, {f, n: 1, lines: [f.line], score: f.score}); }
    const G = [...groups.values()].sort((a, b)=> b.score - a.score || b.n - a.n);
    // measured screens: PERFSCAN1 / LAG2 docs (their 'Likely code', 'Profile', 'Layout reads', 'Fix' lines)
    const meas = []; for(const d of ['docs/perf/scan-2026-12-15.md', 'docs/perf/scan-2026-12-15-lag2.md']){ try{ fs.readFileSync(path.join(ROOT, d), 'utf8').split('\n').forEach(l=>{ if(/^- (Likely code|Profile|Layout reads|Fix)/.test(l)) meas.push(l); }); }catch(e){} }
    const confirm = g=>{ const nm = (g.f.fn.split(' > ')[0] || '').replace(/[^\w$]/g, ''); if(!nm || nm === 'top' || nm === 'loop' || nm === 'anon') return ''; const re = new RegExp('(^|[^\\w$])' + nm.replace(/\$/g, '\\$') + '([^\\w$]|$)'); const l = meas.find(x=> re.test(x)); if(!l) return ''; const m = l.split(/[;,]/).find(x=> re.test(x)) || l; return 'MEASURED: ' + m.replace(/^- /, '').trim().slice(0, 110); };
    const lines = [];
    lines.push('# LAGSCAN1: lag found by scanning the code (2026-12-16)', '',
      'Tool: `node tools/perf/lagscan.js` (acorn AST over arena_app.js, bramblewood-*.js, the template scripts; CSS pass over the template and CSS strings in scripts). Score = heat weight (frame 81, tick 27, render 9, click 3, once 1) x cost class (4-10) x 1.5 in a loop. Heat comes from a static call graph: roots are requestAnimationFrame loops (frame, reaches 1 call hop), timers / scroll / pointermove / resize handlers (tick, 2 hops), render* / draw* / build* names (render). Names are resolved by scope, but the graph is a suspect list, not a profile: a finding at heat 5 is only as hot as its caller chain really is. Each row groups the same kind in the same function (lines listed).', '',
      `Scanned ${res.stats.files} files, ${res.stats.loc} lines, ${res.stats.functions} functions; ${res.findings.length} findings, ${res.findings.filter(hot).length} at heat 4-5 (per tick / per frame), ${G.length} groups.`, '', '## Top 30', '',
      '| # | where | function | kind (heat) | why it is slow | smallest fix | measured? |', '|---|---|---|---|---|---|---|');
    G.slice(0, 30).forEach((g, i)=>{ const f = g.f, w = WHY[f.kind] || ['', ''], c = confirm(g), ls = g.lines.length > 1 ? ' (+' + (g.lines.length - 1) + ': ' + g.lines.slice(1, 4).join(', ') + (g.lines.length > 4 ? ' ..' : '') + ')' : '';
      lines.push(`| ${i + 1} | ${f.file}:${f.line}${ls} | ${f.fn.replace(/\|/g, '/')} | ${f.kind} (${HEAT_NAME[f.heat]}${f.inLoop ? ', in loop' : ''}) | ${w[0]}${f.noStop || f.noVis ? ' [' + (f.noStop ? 'no stop path' : '') + (f.noStop && f.noVis ? ', ' : '') + (f.noVis ? 'no visibility check' : '') + ']' : ''}${f.delay != null ? ' [' + f.delay + ' ms]' : ''}; \`${f.text.replace(/\|/g, '/').slice(0, 60)}\` | ${w[1]} | ${c || '-'} |`); });
    lines.push('', '## Top 20 against the measured screens (PERFSCAN1 / LAG2)', '');
    const t20 = G.slice(0, 20), conf = t20.filter(g=> confirm(g));
    lines.push(`${conf.length} of the top 20 are named in a measured profile / layout-read / likely-code line:`, '', ...conf.map(g=> `- ${g.f.file}:${g.f.line} ${g.f.fn} (${g.f.kind}): ${confirm(g)}`), '', `Not confirmed by a measure (${20 - conf.length}): ` + t20.filter(g=> !confirm(g)).map(g=> g.f.fn.split(' > ')[0] + ' (' + g.f.kind + ')').join(', ') + '. These are static suspects: the measured screens did not run them (or ran them too rarely to show), so measure before fixing.', '',
      );
    const mid = [];
    { const toks = new Set(); meas.forEach(l=> (l.match(/[A-Za-z_$][\w$]{4,}/g) || []).forEach(t=> toks.add(t)));
      const seenFn = new Set(), mrank = []; G.forEach((g, i)=>{ const nm = g.f.fn.split(' > ')[0]; if(toks.has(nm) && !seenFn.has(nm) && !/^(frame|tick|focus|render|update|resume)$/.test(nm)){ seenFn.add(nm); mrank.push(`${nm} (rank ${i + 1}, ${g.f.kind}, ${HEAT_NAME[g.f.heat]}, ${g.f.file}:${g.f.line})`); } });
      mid.push('', '## Functions the measures named, and where the scan ranks them (first 25 by rank)', '', mrank.slice(0, 25).join('; ') + '.', '', 'The scan ranks by how often code runs times a cost class; the measures by milliseconds on a phone. The measured screens are mostly heat 3 (render) and click work, so their findings sit below the per-frame CSS and loop findings. LAG3 takes the per-frame list first, then these measured functions.'); }
    lines.push(...mid, '', '## Counts per category (findings, of them heat 4-5; groups = same kind in the same function)', '', '| category | findings | heat 4-5 | kinds |', '|---|---|---|---|');
    for(const [c, v] of Object.entries(counts)) lines.push(`| ${c} | ${v.all} | ${v.hot} | ${Object.entries(v.kinds).map(([k, n])=> k + ' ' + n).join(', ')} |`);
    lines.push('', 'Not scanned: assets/js (build output), GSAP / Supabase libraries, tools/. Heuristics: a layout read counts after any style / class / DOM write earlier in the same function (a flush happens only if layout was dirty, so `layout-after-write` is the loosest class); listeners and timers are judged repeatable when started inside a function that is not a file-wide IIFE or an init / boot / setup / wire name; the throttle check is textual (rAF, performance.now, Date.now, setTimeout, debounce).', '', 'Guard: `tests/lagscan1-2026-12-16.js` fails when a heat 4-5 finding appears whose id is not in `docs/perf/lagscan-baseline.json`.');
    fs.writeFileSync(path.join(ROOT, opt('--md', '')), lines.join('\n') + '\n');
    global.__G = G;
  }
  const rows = res.findings.filter(f=> !cats || cats.includes(f.cat)).slice(0, top);
  rows.forEach((f, i)=> console.log(`${String(i + 1).padStart(2)}. [${f.score}] ${f.kind} h${f.heat}${f.inLoop ? ' loop' : ''} ${f.file}:${f.line} ${f.fn}  ${f.text}`));
}
