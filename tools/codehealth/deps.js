#!/usr/bin/env node
'use strict';
// 2026-12-09 (package CODEAI1): madge for a page without imports. The page is one global scope built from concatenated scripts (assemble_arena.py),
// so this reads each script's top-level names and reports cross-file edges and cycles, names used at load before the script that defines them,
// names declared at top level in two scripts (the later wins; let / const is a SyntaxError), and the globals list ESLint's no-undef needs.
// Usage: node tools/codehealth/deps.js [outDir]  -> outDir/deps.json, outDir/globals.json
const L = require('../audit/lib'), {fs, path, ROOT} = L, acorn = L.req('acorn');

// Load order as assemble_arena.py writes it (engine block = one <script>; template helper; gsap, Flip, supabase; arena_app.js). drift() flags a script the assembler names that this list lacks.
const PAGE = [
  {block: 'engine', files: ['bramblewood-budget.js', 'bramblewood-skillparams.js', 'bramblewood-taxonomy.js', 'bramblewood-engine.js', 'bramblewood-ghosts.js', 'bramblewood-autobattle.js', 'bramblewood-raid.js',
    'bramblewood-trench.js', 'bramblewood-coop.js', 'bramblewood-integrity.js', 'bramblewood-shaders.js', 'bramblewood-skillfx.js', 'bramblewood-procfx.js', 'bramblewood-unitfx.js', ...'abcdefgh'.split('').map(b=> `bramblewood-fx-${b}.js`) /* TESTDEBT5 (2026-12-24): fx-v rides in the app script */,
    'bramblewood-splash.js', 'bramblewood-i18n.js', 'bramblewood-texts.js', 'bramblewood-a11y.js', 'bramblewood-guild.js', 'bramblewood-cosmetics.js', 'bramblewood-ui-places.js',
    'bramblewood-ui-world.js', 'tools/skill_costs.js']},
  {block: 'template', files: ['arena_template.html']},
  {block: 'lib', files: [], provides: ['gsap', 'Flip', 'supabase']},
  {block: 'app', files: ['arena_app.js', 'bramblewood-rogue.js' /* TESTFIX1216B (2026-12-16): ROGUE3 appends the Expedition's run model to the app script */,
    'bramblewood-exprogress.js', 'bramblewood-puzzle.js', 'bramblewood-puzzle-ui.js', 'bramblewood-puzzle-rocks.js' /* PUZZLE3 (2027-01-02) */, 'bramblewood-wayside-ui.js', 'bramblewood-rank.js', 'bramblewood-rank-ui.js', 'bramblewood-expedition-ui.js' /* 2026-12-30 */, 'bramblewood-story2.js', 'bramblewood-storyfx.js', 'bramblewood-draw.js' /* STORYFX1 (2027-01-02) */, 'bramblewood-village.js' /* 2026-12-25 (TESTFIX-NIGHT): EXPASYNC5L, PUZZLE-CORE */,
    'bramblewood-sound3.js' /* SOUND3 (2027-01-01) */, 'bramblewood-deckcheck.js' /* TESTFIX1218 (2026-12-18): UIUX1-G appends the deck checks after the run model */,
    'bramblewood-ui-story.js', 'bramblewood-cinematic.js' /* FXMOVE1 (2026-12-24) */, 'bramblewood-fx-v.js' /* TESTDEBT5 (2026-12-24) */, 'bramblewood-arrive.js' /* OPEN1 (2027-01-02) */, 'bramblewood-bosssplash.js' /* BIGBOSS1 (2027-01-02) */, 'bramblewood-hide.js' /* HIDE1 (2027-01-02) */]},
];
const GLOBAL_OBJ = new Set(['window', 'globalThis', 'self', 'root', 'global']);
const SYNC_CB = /^(forEach|map|filter|some|every|find|findIndex|findLast|reduce|flatMap|sort)$/;
const SKIP = new Set(['type', 'start', 'end', 'loc', 'range', 'raw', 'value', 'regex', 'bigint']);

function lineIndex(t){ const a = [0]; for(let i = t.indexOf('\n'); i >= 0; i = t.indexOf('\n', i + 1)) a.push(i + 1); return a; }
function lineOf(idx, p){ let lo = 0, hi = idx.length - 1; while(lo < hi){ const m = (lo + hi + 1) >> 1; if(idx[m] <= p) lo = m; else hi = m - 1; } return lo + 1; }
// arena_template.html: only its inline <script> bodies without src, each parsed at its own offset so lines stay the template's
function sources(file, text){
  if(!file.endsWith('.html')) return [{text, offset: 0}];
  const out = []; for(const m of text.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) if(!/__ENGINE_SRC__/.test(m[1])) out.push({text: m[1], offset: m.index + m[0].indexOf('>') + 1});
  return out;
}

function analyzeFile(file, text){
  const idx = lineIndex(text), decls = [], refs = new Map(), loadRefs = [], bound = new Set(), alias = new Set(); // alias: `const W = window`
  const line = p=> lineOf(idx, p);
  for(const s of sources(file, text)){
    const ast = acorn.parse(s.text, {ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true, allowReturnOutsideFunction: true});
    const at = n=> line(n.start + s.offset);
    const bind = (p, kind, top)=>{ if(!p) return; switch(p.type){
      case 'Identifier': bound.add(p.name); if(top) decls.push({name: p.name, kind, line: at(p)}); break;
      case 'ObjectPattern': for(const q of p.properties){ if(q.type === 'RestElement') bind(q.argument, kind, top); else { if(q.computed) walk(q.key, q, null, ctx0); bind(q.value, kind, top); } } break;
      case 'ArrayPattern': for(const q of p.elements) bind(q, kind, top); break;
      case 'RestElement': bind(p.argument, kind, top); break;
      case 'AssignmentPattern': bind(p.left, kind, top); walk(p.right, p, null, ctx0); break; } };
    const ctx0 = {load: false, guarded: false};
    const ref = (n, parent, ctx)=>{ refs.set(n.name, (refs.get(n.name) || 0) + 1);
      if(ctx.load) loadRefs.push({name: n.name, line: at(n), guarded: ctx.guarded || (parent && parent.type === 'UnaryExpression' && parent.operator === 'typeof')}); };
    const fn = (n, p, gp, ctx)=>{
      const iife = (p && (p.type === 'CallExpression' || p.type === 'NewExpression') && p.callee === n) ||
        (p && p.type === 'MemberExpression' && p.object === n && !p.computed && /^(call|apply)$/.test(p.property.name) && gp && gp.type === 'CallExpression' && gp.callee === p);
      const syncCb = p && p.type === 'CallExpression' && p.arguments.includes(n) && p.callee.type === 'MemberExpression' && !p.callee.computed && SYNC_CB.test(p.callee.property.name);
      const inner = {load: ctx.load && (iife || syncCb), guarded: ctx.guarded};
      if(n.id && n.type !== 'FunctionDeclaration') bound.add(n.id.name);
      for(const q of n.params) bind(q, 'param', false);
      walk(n.body, n, p, inner);
    };
    const walk = (n, p, gp, ctx)=>{
      if(!n || typeof n.type !== 'string') return;
      switch(n.type){
        case 'Identifier': return ref(n, p, ctx);
        case 'FunctionDeclaration': bound.add(n.id.name); return fn(n, p, gp, ctx);
        case 'FunctionExpression': case 'ArrowFunctionExpression': return fn(n, p, gp, ctx);
        case 'VariableDeclarator': bind(n.id, p.kind, false); if(n.id.type === 'Identifier' && n.init && n.init.type === 'Identifier' && GLOBAL_OBJ.has(n.init.name)) alias.add(n.id.name); return walk(n.init, n, p, ctx);
        case 'ClassDeclaration': case 'ClassExpression': if(n.id) bound.add(n.id.name); walk(n.superClass, n, p, ctx); return walk(n.body, n, p, {load: false, guarded: ctx.guarded});
        case 'CatchClause': bind(n.param, 'param', false); return walk(n.body, n, p, ctx);
        case 'TryStatement': walk(n.block, n, p, {load: ctx.load, guarded: true}); walk(n.handler, n, p, ctx); return walk(n.finalizer, n, p, ctx);
        case 'MemberExpression': walk(n.object, n, p, ctx); if(n.computed) walk(n.property, n, p, ctx); return;
        case 'Property': case 'MethodDefinition': case 'PropertyDefinition': if(n.computed) walk(n.key, n, p, ctx); return walk(n.value, n, p, ctx);
        case 'LabeledStatement': return walk(n.body, n, p, ctx);
        case 'BreakStatement': case 'ContinueStatement': case 'MetaProperty': return;
        case 'AssignmentExpression': {
          const l = n.left;
          // root / global count only while loading (the UMD export); later, `root` is usually a DOM element
          if(l.type === 'MemberExpression' && l.object.type === 'Identifier' && (alias.has(l.object.name) || GLOBAL_OBJ.has(l.object.name) && (ctx.load || !/^(root|global)$/.test(l.object.name)))){
            const nm = !l.computed ? l.property.name : (l.property.type === 'Literal' && typeof l.property.value === 'string' ? l.property.value : null);
            if(nm) decls.push({name: nm, kind: 'window', line: at(l)});
          }
          break; }
        case 'CallExpression': {
          const c = n.callee; // Object.defineProperty(window, 'X', ...)
          if(c.type === 'MemberExpression' && !c.computed && c.property.name === 'defineProperty' && c.object.name === 'Object' && n.arguments[0] && GLOBAL_OBJ.has(n.arguments[0].name) && n.arguments[1] && typeof n.arguments[1].value === 'string')
            decls.push({name: n.arguments[1].value, kind: 'window', line: at(n)});
          break; }
      }
      for(const k in n){ if(SKIP.has(k)) continue; const v = n[k]; if(Array.isArray(v)){ for(const c of v) walk(c, n, p, ctx); } else if(v && typeof v.type === 'string') walk(v, n, p, ctx); }
    };
    for(const st of ast.body){
      if(st.type === 'FunctionDeclaration') decls.push({name: st.id.name, kind: 'function', line: at(st)});
      else if(st.type === 'ClassDeclaration') decls.push({name: st.id.name, kind: 'class', line: at(st)});
      else if(st.type === 'VariableDeclaration') for(const d of st.declarations) bind(d.id, st.kind, true);
      walk(st, ast, null, {load: true, guarded: false});
    }
  }
  return {decls, refs, loadRefs, bound, lines: idx.length, bytes: Buffer.byteLength(text)};
}

// Tarjan's strongly connected components over the file graph
function cycles(nodes, edges){
  const adj = new Map(nodes.map(n=> [n, []])); for(const e of edges) adj.get(e.from).push(e.to);
  let i = 0; const ix = new Map(), low = new Map(), on = new Set(), st = [], out = [];
  const visit = v=>{ ix.set(v, i); low.set(v, i); i++; st.push(v); on.add(v);
    for(const w of adj.get(v)){ if(!ix.has(w)){ visit(w); low.set(v, Math.min(low.get(v), low.get(w))); } else if(on.has(w)) low.set(v, Math.min(low.get(v), ix.get(w))); }
    if(low.get(v) === ix.get(v)){ const c = []; let w; do { w = st.pop(); on.delete(w); c.push(w); } while(w !== v); if(c.length > 1) out.push(c.sort()); } };
  for(const n of nodes) if(!ix.has(n)) visit(n);
  return out;
}

function drift(page){
  let asm = ''; try{ asm = L.rawRead.call(fs, path.join(ROOT, 'assemble_arena.py'), 'utf8'); }catch(e){ return []; }
  const named = new Set([...asm.matchAll(/open\(SCRATCH \+ "([\w./-]+\.js)"/g)].map(m=> m[1]).filter(f=> !/%s/.test(f) && !/(gsap|Flip)\.min\.js|supabase\.umd\.js|(^|-)sw\.js|late_boot\.js/.test(f) /* 2026-12-31: the service worker runs by itself, the late files' loader ahead of the page's scripts */));
  const listed = new Set(page.flatMap(b=> b.files));
  return [...named].filter(f=> !listed.has(f)).map(f=> f + ' is opened by assemble_arena.py but missing from PAGE in tools/codehealth/deps.js');
}

function analyze(opts = {}){
  const page = opts.page || PAGE, read = opts.read || (f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8'));
  const order = [], info = new Map(), declAt = new Map(), placeholders = new Set();
  page.forEach((b, bi)=> b.files.forEach(f=>{ const text = read(f); for(const m of text.matchAll(/\b__[A-Z][A-Z0-9_]*__\b/g)) placeholders.add(m[0]);
    const a = analyzeFile(f, text); a.block = b.block; a.bi = bi; a.fi = order.length; order.push(f); info.set(f, a);
    for(const d of a.decls){ (declAt.get(d.name) || declAt.set(d.name, []).get(d.name)).push({file: f, ...d}); } }));
  const libNames = new Map(); page.forEach((b, bi)=> (b.provides || []).forEach(n=> libNames.set(n, bi)));
  // cross-file edges: A uses a name it never binds that another file declares
  const edges = [];
  for(const f of order){ const a = info.get(f), to = new Map();
    for(const [nm] of a.refs){ if(a.bound.has(nm)) continue; for(const d of declAt.get(nm) || []) if(d.file !== f){ const t = to.get(d.file) || to.set(d.file, []).get(d.file); if(!t.includes(nm)) t.push(nm); } }
    for(const [t, names] of to) edges.push({from: f, to: t, names: names.length, sample: names.slice(0, 6), later: info.get(t).fi > a.fi}); }
  // load-order risks: a name used while the script loads, declared only in scripts that load later
  const loadOrder = [];
  for(const f of order){ const a = info.get(f), seen = new Set();
    for(const r of a.loadRefs){ if(a.bound.has(r.name) || seen.has(r.name)) continue; const ds = (declAt.get(r.name) || []).filter(d=> d.file !== f);
      const lib = libNames.has(r.name) ? libNames.get(r.name) : -1;
      if(!ds.length && lib < 0) continue;
      if(ds.some(d=> info.get(d.file).fi < a.fi) || (lib >= 0 && lib < a.bi)) continue;
      const sameBlock = ds.filter(d=> info.get(d.file).bi === a.bi);
      if(sameBlock.some(d=> d.kind === 'function')) continue; // hoisted within one <script>
      const kind = sameBlock.length ? sameBlock[0].kind : (ds[0] ? ds[0].kind : 'library');
      const verdict = r.guarded ? 'guarded (typeof or try)' : sameBlock.length && kind === 'var' ? 'undefined at load' : 'ReferenceError at load';
      seen.add(r.name); loadOrder.push({where: f + ':' + r.line, name: r.name, declared_in: ds.length ? ds.map(d=> d.file + ':' + d.line).slice(0, 3) : ['library block'], kind, verdict}); } }
  // the same top-level name declared in two scripts
  const dups = [];
  for(const [nm, ds] of declAt){ const real = ds.filter(d=> d.kind !== 'window'), files = [...new Set(real.map(d=> d.file))]; if(files.length < 2) continue;
    const lexical = real.some(d=> /^(let|const|class)$/.test(d.kind));
    const ordered = real.slice().sort((x, y)=> info.get(x.file).fi - info.get(y.file).fi || x.line - y.line), last = ordered[ordered.length - 1];
    dups.push({name: nm, where: ordered.map(d=> `${d.file}:${d.line} (${d.kind})`), verdict: lexical ? 'SyntaxError: the later script does not run' : `later wins: ${last.file}:${last.line}; the earlier copies are dead or overridden`}); }
  dups.sort((x, y)=> (y.verdict.startsWith('Syntax') - x.verdict.startsWith('Syntax')) || x.name.localeCompare(y.name));
  // a top-level var / function named like a window property replaces it (var name -> window.name, a string; function close -> window.close)
  let clashes = null; try{ const B = require(path.join(__dirname, 'node_modules/globals')).browser;
    clashes = [...declAt].flatMap(([nm, ds])=> B[nm] === undefined ? [] : ds.filter(d=> /^(var|function)$/.test(d.kind)).map(d=> ({name: nm, where: d.file + ':' + d.line, kind: d.kind}))); }catch(e){}
  const globals = new Set([...declAt.keys(), ...libNames.keys(), ...placeholders]);
  return {generated_by: 'node tools/codehealth/deps.js', order: page.map(b=> ({block: b.block, files: b.files, provides: b.provides || []})), drift: drift(page),
    files: order.map(f=>{ const a = info.get(f); return {file: f, block: a.block, lines: a.lines, kb: Math.round(a.bytes / 1024), top_level_names: a.decls.length,
      uses_from: edges.filter(e=> e.from === f).length, used_by: edges.filter(e=> e.to === f).length}; }),
    edges: edges.sort((x, y)=> y.names - x.names), cycles: cycles(order, edges), load_order: loadOrder, duplicate_globals: dups, browser_clashes: clashes, globals: [...globals].sort()};
}

module.exports = {analyze, analyzeFile, drift, PAGE};
if(require.main === module){
  const out = process.argv[2] || path.join(require('os').tmpdir(), 'codehealth'); fs.mkdirSync(out, {recursive: true});
  const t = Date.now(), r = analyze(); const g = r.globals; delete r.globals;
  fs.writeFileSync(path.join(out, 'deps.json'), JSON.stringify(r, null, 1)); fs.writeFileSync(path.join(out, 'globals.json'), JSON.stringify(g));
  const bad = r.load_order.filter(x=> !x.verdict.startsWith('guarded'));
  console.log(`deps: ${r.files.length} files, ${r.edges.length} edges, ${r.cycles.length} cycles (largest ${Math.max(0, ...r.cycles.map(c=> c.length))}), load-order risks ${bad.length} (+${r.load_order.length - bad.length} guarded), duplicate globals ${r.duplicate_globals.length}, browser-name clashes ${r.browser_clashes ? r.browser_clashes.length : 'n/a'}, drift ${r.drift.length}, ${g.length} globals, ${Date.now() - t} ms`);
}
