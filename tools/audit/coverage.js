'use strict';
// 2026-12-06 (package AUDIT1): V8 JS coverage and CSS rule coverage over a scripted tour (menu, map, a fight, codex, deck, camp grounds, nest, shop, settings, profile),
// in headless Chromium over the built page. Reports bytes and functions the tour never ran; run.js cross-checks them with the static reference counts.
const L = require('./lib');
const acorn = L.req('acorn');
const OWN = "adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ isMapUnlocked = ()=> true; }catch(e){} 1";
const STEPS = [
  ['menu', "switchTab('home')", 2500],
  ['own', OWN, 300],
  ['map', "switchTab('play'); conquestWorldView = false; conquestSelectedMap = 'm0'; conquestSelectedNodeKey = null; conquestZoomIn = false; renderConquestSubTab(document.querySelector('.conquest-main') ? document.querySelector('.conquest-main').parentElement : document.body); 1", 4000],
  ['map-world', "conquestWorldView = true; switchTab('play'); renderConquestSubTab(document.querySelector('.conquest-main') ? document.querySelector('.conquest-main').parentElement : document.body); 1", 1500],
  ['fight', "playSubTab = 'arena'; switchTab('play'); startMatch('ai'); 1", 3000],
  ['fight-rounds', "setTimeout(()=>{ try{ resolveRound(); }catch(e){} }, 0); 1", 1500],
  ['fight-end', "try{ if(matchState) endMatch(matchState.winner || 'p1'); }catch(e){} 1", 2500],
  ['codex', "try{ matchState = null; }catch(e){} switchTab('codex'); 1", 3000],
  ['deck', "codexSubTab = 'browse'; switchTab('deck'); 1", 2500],
  ['camp-grounds', "switchTab('stomp'); 1", 2500],
  ['nest', "switchTab('nest'); 1", 2000],
  ['shop', "switchTab('shop'); 1", 2500],
  ['inventory', "switchTab('inventory'); 1", 1500],
  ['profile', "switchTab('profile'); 1", 1500],
  ['ranking', "switchTab('ranking'); 1", 1200],
  ['achievements', "switchTab('achievements'); 1", 1200],
  ['settings', "switchTab('home'); (document.getElementById('settingsBtn') || {click(){}}).click(); 1", 1500],
  ['fx-low', "localStorage.setItem('bramblewood_fx_level','low'); switchTab('home'); 1", 1200]
];
function unusedMap(entry){ // 1 where V8 ran the byte, 0 where it did not
  const n = entry.source.length, map = new Uint8Array(n).fill(1), rs = [];
  for(const f of entry.functions) for(const r of f.ranges) rs.push(r);
  rs.sort((a, b)=> a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  for(const r of rs) map.fill(r.count > 0 ? 1 : 0, r.startOffset, Math.min(r.endOffset, n));
  return map;
}
function unreachedFns(src, map){
  const out = [], ast = acorn.parse(src, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true});
  const isFn = n=> n && (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression');
  (function visit(n, parentRan, hint){
    if(!n || typeof n.type !== 'string') return;
    let ran = parentRan;
    if(isFn(n)){ const at = n.body.start + (n.body.type === 'BlockStatement' ? 1 : 0); ran = map[Math.min(at, map.length - 1)] === 1;
      if(!ran && parentRan) out.push({name: n.type === 'FunctionDeclaration' ? n.id.name : (n.id && n.id.name) || hint, start: n.start, bytes: n.end - n.start}); }
    for(const k in n){ if(k === 'type' || k === 'start' || k === 'end') continue; const v = n[k], h = n.type === 'VariableDeclarator' && k === 'init' ? n.id.name : n.type === 'AssignmentExpression' && k === 'right' ? (n.left.name || (n.left.property && n.left.property.name) || '') : n.type === 'Property' && k === 'value' && n.key ? (n.key.name || '') : '';
      if(Array.isArray(v)){ for(const x of v) if(x && typeof x.type === 'string') visit(x, ran, ''); } else if(v && typeof v.type === 'string') visit(v, ran, h); }
  })(ast, true, '');
  return out;
}
function cssUnused(e){ // whole rules the page never matched during the tour
  const used = e.ranges.slice().sort((a, b)=> a.start - b.start); let at = 0, un = 0; const segs = [];
  for(const r of used){ if(r.start > at){ segs.push([at, r.start]); un += r.start - at; } at = Math.max(at, r.end); }
  if(at < e.text.length){ segs.push([at, e.text.length]); un += e.text.length - at; }
  const rules = [];
  for(const [s, t] of segs){ const chunk = e.text.slice(s, t); let depth = 0, st = 0; for(let i = 0; i < chunk.length; i++){ const ch = chunk[i]; if(ch === '{') depth++; else if(ch === '}'){ depth--; if(depth <= 0){ const body = chunk.slice(st, i + 1).trim(); if(body.length > 40 && /^[.#\[a-zA-Z@:*]/.test(body) && !/^@media|^@supports/.test(body)) rules.push({sel: body.slice(0, body.indexOf('{') < 0 ? 60 : Math.min(body.indexOf('{'), 140)).trim(), bytes: body.length}); st = i + 1; depth = 0; } } } }
  return {total: e.text.length, unused: un, rules};
}
module.exports = async function coverage(){
  const S = await L.serve(), b = await L.launch(), out = {steps: [], scripts: [], css: null};
  try{
    const ctx = await b.newContext({viewport: {width: 1200, height: 800}}), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 120)));
    await pg.addInitScript(L.INIT);
    await pg.coverage.startJSCoverage({resetOnNavigation: false}); await pg.coverage.startCSSCoverage({resetOnNavigation: false});
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'load'}); await pg.waitForTimeout(3000);
    for(const [name, js, wait] of STEPS){ let ok = true, err = ''; try{ await Promise.race([pg.evaluate(js), new Promise((_, no)=> setTimeout(()=> no(new Error('step timed out after 45 s')), 45000))]); }catch(e){ ok = false; err = String(e.message).slice(0, 100); } if(process.env.AUDIT_VERBOSE) console.error('step', name, ok, err); await pg.waitForTimeout(wait); out.steps.push({step: name, ok, err}); }
    // a phone-width pass on the map and the fight picks up the narrow-screen CSS
    await pg.setViewportSize({width: 390, height: 780}); for(const js of ["switchTab('home')", "switchTab('play')", "switchTab('codex')"]){ try{ await pg.evaluate(js); }catch(e){} await pg.waitForTimeout(1200); }
    const js = await pg.coverage.stopJSCoverage(), css = await pg.coverage.stopCSSCoverage();
    for(const e of js){ if(!/\/assets\/js\/|\/index\.html$/.test(e.url) || !e.source || e.source.length < 5000) continue;
      const map = unusedMap(e); let un = 0; for(let i = 0; i < map.length; i++) if(!map[i]) un++;
      const fns = unreachedFns(e.source, map).sort((a, c)=> c.bytes - a.bytes); const lineAt = p=> { let l = 1; for(let i = e.source.indexOf('\n'); i >= 0 && i < p; i = e.source.indexOf('\n', i + 1)) l++; return l; };
      out.scripts.push({script: e.url.replace(/^https?:\/\/[^/]+/, '').replace(/\.[0-9a-f]{10}\./, '.*.'), bytes: e.source.length, unused_bytes: un, unreached_functions: fns.length, unreached_function_bytes: fns.reduce((s, f)=> s + f.bytes, 0), top: fns.slice(0, 400).map(f=> ({name: f.name, bytes: f.bytes, builtLine: lineAt(f.start)}))}); }
    const cs = css.filter(e=> e.text && e.text.length > 3000).map(e=> ({url: e.url.replace(/^https?:\/\/[^/]+/, ''), ...cssUnused(e)}));
    out.css = cs.map(c=> ({url: c.url, bytes: c.total, unused_bytes: c.unused, top_unmatched_rules: c.rules.sort((a, c2)=> c2.bytes - a.bytes).slice(0, 120)}));
    out.page_errors = errs.slice(0, 10); await ctx.close();
  } finally { await b.close(); S.srv.close(); }
  return out;
};
if(require.main === module) module.exports().then(r=>{ console.log(JSON.stringify(r.steps.filter(s=> !s.ok || s.err))); for(const s of r.scripts) console.log(s.script, s.bytes, 'unused', s.unused_bytes, 'fns', s.unreached_functions, s.unreached_function_bytes, JSON.stringify(s.top.slice(0, 5))); for(const c of r.css) console.log(c.url, c.bytes, c.unused_bytes, JSON.stringify(c.top_unmatched_rules.slice(0, 3))); console.log(r.page_errors); });
