#!/usr/bin/env node
// 2026-12-09 (package BUGS1): code-health findings #5 #8 #10 #11 #15 (docs/codehealth-2026-12-09.md).
//   1. static (acorn, scope-aware): snd / showMsg are only called where declared; the seven missing names are gone and their real
//      targets exist; one localDayKey; replayCardLike has no duplicate key; boardCardHTML adds rallyBonus to the Attack
//   2. vm, the real functions cut out of arena_app.js: guild Join's error / throw / success; the trap and scorch cues; localDayKey
//      padded; replayCardLike keeps a rallied unit's bonus
//   3. the built page: a mid-round replay snapshot with a rallied unit draws its rallied Attack
'use strict';
const L = require('../tools/audit/lib'), {fs, path, ROOT} = L, acorn = L.req('acorn');
const A = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.BUGS1_VERBOSE) console.log('  ok', m); };
const lineOf = pos=> A.slice(0, pos).split('\n').length;

// ---- 1. static
const ast = acorn.parse(A, {ecmaVersion: 'latest', allowHashBang: true});
const all = []; { const st = [ast]; while(st.length){ const x = st.pop(); all.push(x); for(const k in x){ if(k === 'parent') continue; const v = x[k]; // iterative: the file is too deep for recursion
  if(Array.isArray(v)){ for(const y of v) if(y && typeof y.type === 'string'){ y.parent = x; st.push(y); } } else if(v && typeof v.type === 'string'){ v.parent = x; st.push(v); } } } }
const isFn = x=> x.type === 'FunctionDeclaration' || x.type === 'FunctionExpression' || x.type === 'ArrowFunctionExpression';
const isKey = id=>{ const p = id.parent; return (p.type === 'Property' || p.type === 'MethodDefinition' || p.type === 'PropertyDefinition') && p.key === id && !p.computed && !p.shorthand; };
const isRef = id=>{ const p = id.parent; if(isKey(id)) return false; if(p.type === 'MemberExpression' && p.property === id && !p.computed) return false;
  if(p.type === 'UnaryExpression' && p.operator === 'typeof') return false; if(p.type === 'VariableDeclarator' && p.id === id) return false;
  if(isFn(p) && (p.id === id || p.params.includes(id))) return false; return !/Label|Break|Continue/.test(p.type); };
const declCache = new Map();
function declared(scope){ // what a function (or the program) declares, its blocks included, nested function bodies not
  if(declCache.has(scope)) return declCache.get(scope);
  const s = new Set(), pat = q=>{ if(!q) return; if(q.type === 'Identifier') s.add(q.name); else if(q.type === 'ObjectPattern') q.properties.forEach(p=> pat(p.value || p.argument));
    else if(q.type === 'ArrayPattern') q.elements.forEach(pat); else if(q.type === 'AssignmentPattern') pat(q.left); else if(q.type === 'RestElement') pat(q.argument); };
  if(isFn(scope)){ scope.params.forEach(pat); if(scope.type === 'FunctionExpression' && scope.id) s.add(scope.id.name); }
  const st = [isFn(scope) ? scope.body : scope];
  while(st.length){ const x = st.pop(); if(x.type === 'VariableDeclarator') pat(x.id); if(x.type === 'CatchClause') pat(x.param);
    if(x.type === 'FunctionDeclaration' || x.type === 'ClassDeclaration'){ if(x.id) s.add(x.id.name); continue; } if(isFn(x)) continue;
    for(const k in x){ if(k === 'parent') continue; const v = x[k]; if(Array.isArray(v)) v.forEach(y=> y && typeof y.type === 'string' && st.push(y)); else if(v && typeof v.type === 'string') st.push(v); } }
  declCache.set(scope, s); return s; }
const inScope = id=>{ for(let p = id.parent; p; p = p.parent) if((isFn(p) || p.type === 'Program') && declared(p).has(id.name)) return true; return false; };
const ids = all.filter(x=> x.type === 'Identifier');
const loose = ids.filter(id=> (id.name === 'snd' || id.name === 'showMsg') && isRef(id) && !inScope(id));
ok(loose.length === 0, '#5 #11: snd and showMsg are only called where they are declared: ' + loose.map(id=> id.name + '@' + lineOf(id.start)).join(', '));
const GONE = ['renderTopbar', 'renderCollection', 'playerLevel', 'confettiBurst', 'syncActiveDeckFromCounts', 'mySightedCardIds', 'updateEnergyHud'];
const left = ids.filter(id=> GONE.includes(id.name) && !isKey(id)); // typeof / window.X guards count too: the names exist nowhere
ok(left.length === 0, '#10: none of the seven missing names is called, guarded or not: ' + left.map(id=> id.name + '@' + lineOf(id.start)).join(', '));
const top = name=> ast.body.filter(x=> x.type === 'FunctionDeclaration' && x.id.name === name);
ok(['playerLevelInfo', 'renderCodex', 'renderDeckSection', 'refreshEnergyHud', 'syncActiveDeckFromGlobals'].every(f=> top(f).length === 1), '#10: the real targets are top-level functions');
ok(/try\{ c\.level = playerLevelInfo\(\)\.level; \}catch\(e\)\{\}/.test(A), '#10: the feedback context records the player level (playerLevelInfo)');
ok(/hatchEggCopy\(item\.id, item\.uid\);[^\n]*\n[^\n]*if\(currentTab === 'codex'\) renderCodex\(\); else if\(currentTab === 'deck'\) renderDeckSection\(\);/.test(A), '#10: a hatch redraws the Codex or the Deck page it was made on');
ok(/try\{ if\(window\.starFallVfx\)\{ const o = document\.createElement\('div'\)/.test(A), '#10: a quest reward keeps its star fall');
ok(/try\{ saveMyDeck\(\); \}catch\(e\)\{\}/.test(A) && /function saveMyDeck\(\)\{[^\n]*syncActiveDeckFromGlobals\(\); \}/.test(A), '#10: the hero deck button saves through saveMyDeck (which syncs the active deck)');
ok(top('localDayKey').length === 1, '#15: one localDayKey (' + top('localDayKey').length + ')');
const rcl = all.find(x=> x.type === 'FunctionDeclaration' && x.id.name === 'replayCardLike');
const dupes = []; all.filter(x=> x.type === 'ObjectExpression' && rcl && x.start >= rcl.start && x.end <= rcl.end).forEach(o=>{ const seen = new Set();
  o.properties.forEach(p=>{ if(p.type !== 'Property' || p.computed) return; const k = p.key.name || p.key.value; if(seen.has(k)) dupes.push(k); seen.add(k); }); });
ok(rcl && dupes.length === 0, '#8: replayCardLike has no duplicate key: ' + dupes.join(', '));
ok(/let effAtk = c\.atk \+ \(c\.rallyBonus\|\|0\)/.test(A), '#8: boardCardHTML adds rallyBonus to the Attack it draws');

// ---- 2. vm: the real code, every free name it reads supplied (an unknown one throws, as on the page)
const cut = node=> A.slice(node.start, node.end);
function run(code, env){
  const scope = new Proxy(env, {has: (t, k)=> k !== Symbol.unscopables, set: (t, k, v)=>{ t[k] = v; return true; },
    get: (t, k)=>{ if(k in t) return t[k]; if(k in globalThis) return globalThis[k]; if(typeof k === 'symbol') return undefined; throw new ReferenceError(k + ' is not defined'); }});
  return new Function('__s', 'with(__s){ return (' + code + '); }')(scope);
}
(async()=>{
  { const day = run(cut(top('localDayKey')[0]), {});
    ok(day(new Date(2026, 0, 5)) === '2026-01-05' && day(new Date(2026, 11, 9)) === '2026-12-09' && day(new Date(2026, 9, 31)) === '2026-10-31', '#15: localDayKey is padded (YYYY-MM-DD): ' + day(new Date(2026, 0, 5))); }
  { const played = [], el = {classList: {contains: ()=> false}};
    const f = run(cut(top('vis5HzSprung')[0]), {SoundKit: {bite: ()=> played.push('bite'), burnAway: ()=> played.push('burnAway')}, boardCardEl: ()=> el, document: {querySelector: ()=> null},
      vis5HzDisarm: ()=>{}, dnFloat: ()=>{}, vis5HzJolt: ()=>{}, cd1TrapSnap: ()=>{} /* 2026-12-16 (TESTDEBT3): CD1 (12-14) added the trap's jaws snap after the cue */});
    f({uid: 1, kind: 'trap', dmg: 2}); f({uid: 1, kind: 'scorch', dmg: 2});
    ok(played.join() === 'bite,burnAway', '#11: a sprung trap plays bite, a scorch burnAway: ' + played.join()); }
  { const call = all.find(x=> x.type === 'CallExpression' && x.callee.type === 'MemberExpression' && x.callee.property.name === 'forEach' && x.callee.object.type === 'CallExpression' && (x.callee.object.arguments[0] || {}).value === '[data-joinguild]');
    let handler = null; const toasts = [], b = {disabled: false, textContent: 'Join', getAttribute: ()=> 'g1', addEventListener: (t, f)=>{ handler = f; }};
    const env = {root: {querySelectorAll: ()=> [b]}, showToast: (m, k)=> toasts.push(m + '|' + k), netErrText: e=> 'net: ' + e.message, myGuild: 1, myGuildMembers: 1, loadMyGuild: ()=>{ env.loaded = true; }};
    run(cut(call), env);
    env.joinGuild = async ()=> ({error: 'That guild is full.'}); await handler();
    ok(toasts[0] === 'That guild is full.|error' && b.disabled === false && b.textContent === 'Join' && !env.loaded, '#5: a join error shows a toast and gives the button back: ' + toasts[0] + ' ' + b.textContent);
    env.joinGuild = async ()=>{ throw new Error('offline'); }; await handler();
    ok(toasts[1] === 'net: offline|error' && b.disabled === false && b.textContent === 'Join', '#5: a thrown join (offline) does the same: ' + toasts[1]);
    env.joinGuild = async ()=> ({ok: true}); await handler();
    ok(env.loaded === true && env.myGuild === null, '#5: a good join loads the guild'); }
  { const f = run(cut(rcl), {m: {replayCards: {u1: {slot: 0, defId: 'x', atk: 2, rallyBonus: 3, hp: 4, maxHp: 4}}}, defs: {x: {attack: 2}}, pl1AuraSnap: ()=> ({}), sk3Snap: ()=> ({}), eq2Snap: ()=> ({})});
    const c = f('u1'); ok(c && c.rallyBonus === 3 && c.atk === 2, '#8: replayCardLike keeps the snapshot\'s rallyBonus (' + (c && c.rallyBonus) + ')'); }

  // ---- 3. the built page: one fight, a replay snapshot holding the same unit with and without a rally (a fresh uid each, the board caches tiles by uid)
  const S = await L.serve(), br = await L.launch();
  try{
    const pg = await (await br.newContext({viewport: {width: 1000, height: 800}})).newPage(), errs = [];
    await pg.addInitScript(L.INIT); pg.on('pageerror', e=> errs.push(String(e).slice(0, 160)));
    await pg.goto('http://127.0.0.1:' + S.port + '/', {waitUntil: 'load'}); await pg.waitForFunction(()=> typeof startConquestMatch === 'function', null, {timeout: 90000});
    await pg.evaluate("startConquestMatch('m1', '0-4', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'})");
    await pg.waitForFunction(()=> typeof matchState !== 'undefined' && matchState && matchState.players && document.querySelector('.battlefield'), null, {timeout: 60000});
    const r = await pg.evaluate(()=>{ const m = matchState, d = getCardDefs()['otter-centurion'];
      const atkOf = (uid, bonus)=>{ m.replayRows = {1: {left: [], center: [uid], right: []}, 2: {left: [], center: [], right: []}};
        m.replayCards = {[uid]: {slot: 0, defId: d.id, atk: d.attack, rallyBonus: bonus, hp: d.health, maxHp: d.health}}; renderBoard();
        const g = document.querySelector(`.board-card[data-uid="${uid}"] .atk`); return g ? Number(g.textContent.replace(/\D/g, '')) : null; };
      const out = {plain: atkOf('bugs1a', 0), rallied: atkOf('bugs1b', 3)}; m.replayRows = null; m.replayCards = null; return out; });
    ok(r.plain != null && r.rallied === r.plain + 3, '#8: during playback a unit with +3 Rally shows its rallied Attack (' + r.plain + ' -> ' + r.rallied + ')');
    ok(errs.length === 0, 'no page error: ' + errs.join(' | '));
  }finally{ await br.close(); S.srv.close(); }
  console.log(`bugs1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  x', e.message); process.exit(1); });
