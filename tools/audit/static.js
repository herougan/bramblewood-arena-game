'use strict';
// 2026-12-06 (package AUDIT1): the static half of the audit (acorn over the sources): functions and their sizes / nesting / loops, reference counts,
// timers, duplicated blocks, globals, name smells, and what docs/code-map.md leaves unindexed. Reads only; writes nothing.
const L = require('./lib');
const {fs, path, ROOT} = L;
const acorn = L.req('acorn');
const LOOP_CALLS = /^(forEach|map|filter|some|every|find|findIndex|findLast|reduce|flatMap|sort)$/;
const HEAVY = [[/^(querySelector|querySelectorAll|getElementsBy\w+)$/, 'DOM query'], [/^(getBoundingClientRect|getComputedStyle)$/, 'layout read'], [/^(stringify|parse)$/, 'JSON'], [/^(getCardDefs|allCards|cardDefs)$/, 'getCardDefs()']];
const HOT_NAME = /(render|draw|paint|tick|frame|loop|refresh|animate|redraw|sync)/i;
const CARDISH = /(card|unit|board|hand|deck|defs|slot|lane)/i;
const GENERIC = /^(doIt|handle|process|helper|stuff|tmp|temp|foo|bar|go|run|doStuff|util|misc|thing|data\d*|fn\d*|f\d|x\d*|cb\d*|handler\d*|func\d*)$/;
const PKG_PREFIX = /^(ui|eng|sk|pl|fix|rel|res|cos|cx|bal|art|tx|fx|ux|gi|u|c|df|econ|ach|nav|map|raid)\d+[A-Za-z_]/;
const WORD = /[A-Za-z_$][\w$]*/g;

function sourceFiles(){ return fs.readdirSync(ROOT).filter(f=> (/^bramblewood-.*\.js$/.test(f) || f === 'arena_app.js') && !/min\.js$/.test(f)).sort(); }
function lineIndex(text){ const a = [0]; for(let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) a.push(i + 1); return a; }
function lineOf(p, idx){ let lo = 0, hi = idx.length - 1; while(lo < hi){ const m = (lo + hi + 1) >> 1; if(idx[m] <= p) lo = m; else hi = m - 1; } return lo + 1; }
const calleeName = c=> !c ? '' : c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && !c.computed ? c.property.name : '';
const isFn = n=> n && (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression');
const src = (text, n)=> text.slice(n.start, n.end);

function analyzeFile(file, text, acc){
  const idx = lineIndex(text), lines = text.split('\n'), fns = [], timers = [], tops = [];
  const idCount = acc.idCount, strCount = acc.strCount, decl = acc.declared;
  const ast = acorn.parse(text, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true,
    onToken: t=>{ if(t.type.label === 'name') idCount.set(t.value, (idCount.get(t.value) || 0) + 1);
      else if(t.type.label === 'string' || t.type.label === 'template'){ const s = String(t.value || ''); if(s.length > 2 && s.length < 20000) for(const w of s.match(WORD) || []) strCount.set(w, (strCount.get(w) || 0) + 1); } }});
  let globals = 0; const globalNames = [];
  for(const n of ast.body){
    if(n.type === 'FunctionDeclaration'){ globals++; globalNames.push(n.id.name); }
    else if(n.type === 'VariableDeclaration'){ for(const d of n.declarations){ globals++; if(d.id.type === 'Identifier') globalNames.push(d.id.name); } }
    else if(n.type === 'ClassDeclaration'){ globals++; globalNames.push(n.id.name); }
    tops.push({name: n.type === 'FunctionDeclaration' ? n.id.name : n.type === 'VariableDeclaration' && n.declarations[0].id.name || n.type, kind: n.type, line: lineOf(n.start, idx), bytes: n.end - n.start});
  }
  // one pass: functions with their loops, nesting and heavy calls in loops
  function visit(n, c, hint){
    if(!n || typeof n.type !== 'string') return;
    let F = c.F, loop = c.loop, nest = c.nest;
    if(isFn(n)){
      const name = n.type === 'FunctionDeclaration' ? n.id.name : (n.id && n.id.name) || hint.replace('\u0001', '') || '', named = n.type === 'FunctionDeclaration' || hint.startsWith('\u0001');
      const wrapped = !c.F || c.F.wrapper; // IIFE modules (the fx files) wrap everything: their inner functions count as top level
      F = {named, wrapper: n._iife && wrapped && (n.end - n.start) > 20000, file, name, anon: !name, start: n.start, line: lineOf(n.start, idx), endLine: lineOf(n.end, idx), bytes: n.end - n.start, params: n.params.length, maxNest: 0, maxLoop: loop, cardLoop: 0, heavy: {}, parent: c.F, top: wrapped};
      fns.push(F); if(n.type === 'FunctionDeclaration' && wrapped) decl.push({name, file, line: F.line, bytes: F.bytes});
      else if(name && n.type !== 'FunctionDeclaration' && named) decl.push({name, file, line: F.line, bytes: F.bytes, expr: true, nested: !wrapped});
      nest = 0;
    }
    const t = n.type;
    if(t === 'IfStatement' || t === 'SwitchStatement' || t === 'TryStatement' || t === 'ConditionalExpression' && false) nest++;
    const isLoop = t === 'ForStatement' || t === 'WhileStatement' || t === 'DoWhileStatement' || t === 'ForInStatement' || t === 'ForOfStatement';
    if(isLoop){ loop++; nest++; if(F){ if(loop > F.maxLoop) F.maxLoop = loop; const it = t === 'ForOfStatement' || t === 'ForInStatement' ? src(text, n.right) : t === 'ForStatement' && n.test ? src(text, n.test) : ''; if(CARDISH.test(it.slice(0, 120))) F.cardLoop++; } }
    if(F && nest > F.maxNest) F.maxNest = nest;
    if(t === 'CallExpression'){
      const cn = calleeName(n.callee); if(isFn(n.callee)) n.callee._iife = true;
      if(cn === 'setInterval' || cn === 'setTimeout' && false){ const cb = n.arguments[0], ms = n.arguments[1]; timers.push({file, line: lineOf(n.start, idx), ms: ms && ms.type === 'Literal' ? ms.value : ms ? src(text, ms).slice(0, 30) : '?', cb: cb && isFn(cb) ? {inline: true, hidden: /\bhidden\b|ui27Away|fxLevel\(\)/.test(src(text, cb))} : {inline: false, name: cb ? src(text, cb).slice(0, 40) : '?'}, inFn: F ? F.name : ''}); }
      if(F && loop > 0){ for(const [re, label] of HEAVY) if(re.test(cn)){ F.heavy[label] = (F.heavy[label] || 0) + 1; } }
      if(LOOP_CALLS.test(cn) && n.arguments.some(isFn)){
        visit(n.callee, {F, loop, nest}, '');
        const it = n.callee.type === 'MemberExpression' ? src(text, n.callee.object).slice(0, 120) : '';
        for(const a of n.arguments){ if(isFn(a)){ const l2 = loop + 1; if(F && CARDISH.test(it)) F.cardLoop++; visit(a, {F, loop: l2, nest}, ''); } else visit(a, {F, loop, nest}, ''); }
        return;
      }
    }
    if(F && loop > 0 && t === 'AssignmentExpression' && n.operator === '+=' && n.left.type === 'MemberExpression' && /^(innerHTML|outerHTML)$/.test(n.left.property.name)) F.heavy['innerHTML +='] = (F.heavy['innerHTML +='] || 0) + 1;
    for(const k in n){ if(k === 'type' || k === 'start' || k === 'end') continue; const v = n[k];
      if(Array.isArray(v)){ for(const x of v) if(x && typeof x.type === 'string'){ let h = ''; if(t === 'VariableDeclarator') h = '\u0001' + n.id.name; visit(x, {F, loop, nest}, h); } }
      else if(v && typeof v.type === 'string'){ let h = ''; if(t === 'VariableDeclarator' && k === 'init' && n.id.type === 'Identifier') h = '\u0001' + n.id.name; else if(t === 'AssignmentExpression' && k === 'right') h = n.left.type === 'Identifier' ? n.left.name : n.left.type === 'MemberExpression' && !n.left.computed ? n.left.property.name : ''; else if(t === 'Property' && k === 'value' && !n.computed) h = n.key.name || '';
        visit(v, {F, loop, nest}, h); } }
  }
  visit(ast, {F: null, loop: 0, nest: 0}, '');
  // dated comment near the head, and a comment right above
  for(const F of fns){ if(!F.top) continue; const a = Math.max(0, F.line - 4), b = Math.min(lines.length, F.line + 3); F.dated = /20\d\d-\d\d-\d\d/.test(lines.slice(a, b).join('\n')); }
  return {file, bytes: Buffer.byteLength(text), lines: lines.length, fns, timers, tops, globals, globalNames, lineArr: lines};
}

function dupes(files){
  const seen = new Map(), runs = [], W = 6;
  const norm = {};
  for(const f of files){ const arr = []; f.lineArr.forEach((l, i)=>{ const t = l.trim().replace(/\s+/g, ' '); if(t.length >= 25 && !/^(\/\/|\/\*|\*)/.test(t)) arr.push([t, i + 1]); }); norm[f.file] = arr;
    for(let i = 0; i + W <= arr.length; i++){ let key = ''; for(let j = 0; j < W; j++) key += arr[i + j][0] + '\n'; if(key.length < 360) continue; const e = seen.get(key); if(e) e.push([f.file, arr[i][1]]); else seen.set(key, [[f.file, arr[i][1]]]); } }
  const hit = new Map(); for(const [k, v] of seen) if(v.length > 1) for(const [fl, ln] of v){ hit.set(fl + ':' + ln, {copies: v.length, key: k, others: v.length}); }
  for(const f of files){ let cur = null; for(const [t, ln] of norm[f.file]){ const h = hit.get(f.file + ':' + ln); if(h){ if(cur && ln - cur.lastLn <= 30){ cur.lastLn = ln; cur.windows++; } else { cur = {file: f.file, line: ln, lastLn: ln, windows: 1, copies: h.copies, sample: h.key.split('\n')[0].slice(0, 90)}; runs.push(cur); } } } }
  for(const r of runs) r.lines = r.windows + W - 1;
  runs.sort((a, b)=> b.lines * (b.copies - 1) - a.lines * (a.copies - 1));
  return {total_runs: runs.length, dup_line_estimate: runs.reduce((s, r)=> s + r.lines * (r.copies - 1) / r.copies, 0) | 0, top: runs.slice(0, 15).map(r=> ({where: r.file + ':' + r.line, lines: r.lines, copies: r.copies, sample: r.sample, fix: 'hoist the shared block into one helper both callers use', risk: 'low if both copies are textually equal, else medium'}))};
}

function words(text, m){ for(const w of text.match(WORD) || []) m.set(w, (m.get(w) || 0) + 1); }

module.exports = function analyze(opts = {}){
  const names = opts.files || sourceFiles(), acc = {idCount: new Map(), strCount: new Map(), declared: []}, files = [];
  for(const f of names){ files.push(analyzeFile(f, L.rawRead.call(fs, path.join(ROOT, f), 'utf8'), acc)); }
  const fns = files.flatMap(f=> f.fns), top = fns.filter(f=> f.top && !f.wrapper);
  // references from the page shell and the tests (handlers in HTML strings, test hooks)
  const htmlWords = new Map(), testWords = new Map();
  if(!opts.files){ try{ words(L.rawRead.call(fs, path.join(ROOT, 'arena_template.html'), 'utf8'), htmlWords); }catch(e){}
    for(const t of fs.readdirSync(path.join(ROOT, 'tests'))) if(/\.js$/.test(t)) words(L.rawRead.call(fs, path.join(ROOT, 'tests', t), 'utf8'), testWords); }
  // dead candidates: a declared function whose name is never read as an identifier (beyond its own declaration), in a string, in the shell, or in a test
  const declCount = new Map(); for(const d of acc.declared) declCount.set(d.name, (declCount.get(d.name) || 0) + 1);
  const dead = [], testOnly = [];
  for(const d of acc.declared){ if(d.nested) continue; const refs = (acc.idCount.get(d.name) || 0) - declCount.get(d.name), sref = (acc.strCount.get(d.name) || 0) + (htmlWords.get(d.name) || 0), tref = testWords.get(d.name) || 0;
    d.refs = refs; d.strRefs = sref; d.testRefs = tref;
    if(refs <= 0 && sref === 0){ (tref === 0 ? dead : testOnly).push(d); } }
  const unref = a=> a.sort((x, y)=> y.bytes - x.bytes).map(d=> ({where: d.file + ':' + d.line, name: d.name, bytes: d.bytes}));
  const deadSorted = unref(dead), testSorted = unref(testOnly);
  const longest = top.slice().sort((a, b)=> (b.endLine - b.line) - (a.endLine - a.line)).slice(0, 15).map(f=> ({where: f.file + ':' + f.line, name: f.name || '(anon)', lines: f.endLine - f.line + 1, bytes: f.bytes, nest: f.maxNest, fix: 'split along its steps into named helpers; keep one entry point', risk: 'medium (many call sites; split behind unchanged signatures)'}));
  const deepest = fns.filter(f=> f.maxNest >= 6).sort((a, b)=> b.maxNest - a.maxNest || b.bytes - a.bytes).slice(0, 15).map(f=> ({where: f.file + ':' + f.line, name: f.name || '(anon)', nest: f.maxNest, lines: f.endLine - f.line + 1, fix: 'early returns / extract the inner branch', risk: 'low to medium'}));
  const hot = fns.filter(f=> !f.wrapper).filter(f=> (f.maxLoop >= 2 && (f.cardLoop > 0 || HOT_NAME.test(f.name))) || Object.keys(f.heavy).length && HOT_NAME.test(f.name) && f.maxLoop >= 1)
    .sort((a, b)=> (b.maxLoop * 10 + b.cardLoop * 3 + Object.keys(b.heavy).length * 4) - (a.maxLoop * 10 + a.cardLoop * 3 + Object.keys(a.heavy).length * 4)).slice(0, 20)
    .map(f=> ({where: f.file + ':' + f.line, name: f.name || '(anon)', loop_depth: f.maxLoop, card_or_unit_loops: f.cardLoop, in_loop: f.heavy, fix: Object.keys(f.heavy).length ? 'hoist the query / read / parse out of the loop; batch writes' : 'index one side in a Map / Set first (O(n*m) to O(n+m))', risk: 'medium (render paths: check with shot.py and the perf probe)'}));
  const loopHeavy = fns.reduce((o, f)=>{ for(const k in f.heavy) o[k] = (o[k] || 0) + f.heavy[k]; return o; }, {});
  const timers = files.flatMap(f=> f.timers);
  const timerRows = timers.map(t=> ({where: t.file + ':' + t.line, every_ms: t.ms, in: t.inFn || '(top level)', checks_hidden: t.cb.inline ? t.cb.hidden : 'named: ' + t.cb.name}));
  const bySize = files.slice().sort((a, b)=> b.bytes - a.bytes).map(f=> ({file: f.file, kb: Math.round(f.bytes / 1024), lines: f.lines, top_level_decls: f.globals}));
  const smell = top.filter(f=> f.named && f.name && (f.name.length <= 3 || GENERIC.test(f.name))), pkg = top.filter(f=> f.name && PKG_PREFIX.test(f.name)), nodate = top.filter(f=> f.endLine - f.line + 1 >= 60 && !f.dated);
  const nameSet = new Set(top.map(f=> f.name)), twin = top.filter(f=> /\d+$/.test(f.name) && nameSet.has(f.name.replace(/\d+$/, '')));
  // what the code map does not index (arena_app.js top-level names absent from both generated docs)
  let unindexed = null;
  try{ const doc = L.rawRead.call(fs, path.join(ROOT, 'docs/code-map.md'), 'utf8') + L.rawRead.call(fs, path.join(ROOT, 'docs/guides/arena-app-index.md'), 'utf8'), seenW = new Map(); words(doc, seenW);
    const app = top.filter(f=> f.file === 'arena_app.js'), miss = app.filter(f=> !seenW.has(f.name)); miss.sort((a, b)=> a.line - b.line);
    const B = 500, blocks = new Map(); for(const f of app){ const k = Math.floor(f.line / B); const e = blocks.get(k) || {n: 0, listed: 0, bytes: 0}; e.n++; e.bytes += f.bytes; if(seenW.has(f.name)) e.listed++; blocks.set(k, e); }
    const spans = []; let cur = null; for(const k of [...blocks.keys()].sort((x, y)=> x - y)){ const e = blocks.get(k); if(e.listed > 0){ cur = null; continue; } if(cur && cur.k + 1 === k){ cur.to = (k + 1) * B; cur.k = k; cur.n += e.n; cur.bytes += e.bytes; } else { cur = {from: k * B, to: (k + 1) * B, k, n: e.n, bytes: e.bytes}; spans.push(cur); } }
    unindexed = {app_functions: app.length, names_not_in_code_map_or_index: miss.length, share: +(miss.length / Math.max(1, app.length)).toFixed(3), note: 'the docs list landmark names, not every function; a span is 500-line blocks with no listed name at all', blocks_with_no_listed_name: spans.reduce((t, x)=> t + (x.to - x.from) / B, 0), biggest_unindexed_spans: spans.sort((a, b)=> b.bytes - a.bytes).slice(0, 8).map(x=> ({where: 'arena_app.js:' + x.from + '-' + x.to, functions: x.n, kb: Math.round(x.bytes / 1024), fix: 'add this region to the area keywords in tools/code_map.py so docs/code-map.md lists it', risk: 'none (docs only)'}))};
  }catch(e){ unindexed = {error: String(e.message)}; }
  return {
    files: bySize, over_size: bySize.filter(f=> f.lines > 3000 || f.kb > 400).map(f=> ({...f, fix: 'split along the code map areas into bramblewood-<area>.js loaded by the assembler', risk: 'high for arena_app.js (shared globals), low for the fx modules'})),
    functions_total: fns.length, top_level_functions: top.length,
    unreferenced: {note: 'declared, never read as an identifier, in a string, in arena_template.html or in a test; the safest drops', count: deadSorted.length, bytes: deadSorted.reduce((s, d)=> s + d.bytes, 0), top: deadSorted.slice(0, 25).map(d=> ({...d, fix: 'delete the function (and its comment)', risk: 'low: name built at runtime (window[...] / "on" + x) would hide a caller'}))},
    test_only: {note: 'referenced only from tests/', count: testSorted.length, bytes: testSorted.reduce((s, d)=> s + d.bytes, 0), top: testSorted.slice(0, 10)},
    longest_functions: longest, deepest_nesting: deepest, hot_loops: hot, loop_heavy_calls: loopHeavy,
    timers: {count: timers.length, without_hidden_check: timerRows.filter(t=> t.checks_hidden === false).length, rows: timerRows.slice(0, 80)},
    duplicates: opts.noDupes ? null : dupes(files),
    globals: {per_file: files.map(f=> ({file: f.file, top_level_names: f.globals})).sort((a, b)=> b.top_level_names - a.top_level_names).slice(0, 10), total: files.reduce((s, f)=> s + f.globals, 0)},
    readability: {long_functions_without_dated_comment: {count: nodate.length, top: nodate.sort((a, b)=> b.bytes - a.bytes).slice(0, 10).map(f=> ({where: f.file + ':' + f.line, name: f.name, lines: f.endLine - f.line + 1, fix: 'add one line: // <date> (package XX): why it is shaped so', risk: 'none'}))},
      short_or_generic_names: {count: smell.length, top: smell.slice(0, 15).map(f=> ({where: f.file + ':' + f.line, name: f.name, fix: 'rename to what it does (grep every caller first)', risk: 'low'}))},
      package_prefixed_names: {count: pkg.length, examples: pkg.slice(0, 12).map(f=> f.name), fix: 'new code names things by what they do; rename only when touched', risk: 'low'},
      numbered_twins: {count: twin.length, examples: twin.slice(0, 12).map(f=> f.name + ' @' + f.file + ':' + f.line), fix: 'merge each twin into its base or name the difference', risk: 'medium'},
      code_map_gaps: unindexed},
    _declared: acc.declared, _fns: opts.keepFns ? top.map(f=> ({file: f.file, name: f.name, line: f.line, bytes: f.bytes})) : undefined, _files: files.map(f=> f.file)
  };
};
if(require.main === module){ const t = Date.now(), r = module.exports({}); delete r._declared; console.log(JSON.stringify(r, null, 1).slice(0, 6000)); console.error('ms', Date.now() - t); }
