#!/usr/bin/env node
// 2027-01-02 (package VFXRUN3): a Shield, ice, a buff and a return from the dead play once, inside the unit's picture, with no word on the next card; an arrow is a pixel arrow, larger for a stronger shot; Low, None, reduced motion.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), L = require('../tools/audit/lib.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const F = rd('bramblewood-fx-v.js'), S = F.slice(F.indexOf('// ===== 23. VFXRUN3'), (F.indexOf('\n// ===== 24.') + 1) || undefined);
ok(S.length > 4000 && !/mix-blend-mode|infinite|iterations|setInterval|requestAnimationFrame/.test(S.replace(/\/\/[^\n]*/g, '')), 'no blend mode, loop or frame callback');
ok(/package VFXRUN3/.test(rd('docs/effects-catalogue.md')) && /Package VFXRUN3/.test(rd('docs/CHANGELOG.md')) && /tests\/vfxrun3-2027-01-02\.js/.test(rd('tests/run-all.sh')) && [...rd('tools/effects-lab/manifest/vfxrun3.js').matchAll(/'(V3[A-Z0-9]*)'/g)].every(m=> m[1].length <= 4), 'catalogue, CHANGELOG, run-all.sh, Lab');
const src = rd('tests/cd1-2026-12-14.js'), lit = k=>{ const i = src.indexOf('const ' + k + ' = ') + k.length + 9, q = src[i]; let e = i + 1; while(src[e] !== q || src[e - 1] === '\\') e++; let s = src.slice(i, e + 1); if(k === 'SKIP' || k === 'OWNJS') s = src.slice(i, src.indexOf(';\n', e)); return (0, eval)(s); };
(async()=>{
  let b, srv, port; try{ const s = await L.serve(); srv = s.srv; port = s.port; b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + String(e).slice(0, 80) + ')'); console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0); }
  const errs = [], open = async (w, h, calm)=>{ const pg = await b.newPage({viewport: {width: w, height: h}, reducedMotion: calm ? 'reduce' : 'no-preference'}); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(lit('SKIP')); await pg.goto(`http://127.0.0.1:${port}/index.html`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V && FX.V.shieldPix && FX.H && FX.H.arrowShot, null, {timeout: 120000}); await pg.evaluate(lit('OWNJS')); await pg.evaluate(lit('OPEN')); await pg.waitForTimeout(1200);
    await pg.evaluate(()=>{ const row = p=> ['left', 'center', 'right'].flatMap(l=> matchState.players[p].row[l]); window.Q = {u: ()=> row(1)[0], foe: ()=> row(2)[0], sleep: ms=> new Promise(r=> setTimeout(r, ms)),
      // fires one event; each film, arrow and floating text as it is put in
      async fire(ev, wait){ const art = [], other = [], txt = [], arrow = [], mo = new MutationObserver(l=> l.forEach(r=> r.addedNodes.forEach(x=>{ if(!x.classList) return; if(x.classList.contains('dmg-float')) txt.push(x.textContent.trim());
          if(x.classList.contains('fxh-arrow')){ const a = {px: !!x.querySelector('canvas'), w: 0, fly: 0}; arrow.push(a); const look = ()=>{ if(!x.isConnected) return; const k = x.getAnimations().find(q=> !(q instanceof CSSTransition)); if(k && !a.fly){ a.fly = k.effect.getKeyframes().length; a.w = Math.round(Math.max(...k.effect.getKeyframes().map(f=> +(/scale\(([\d.]+)/.exec(f.transform) || [0, 0])[1]))*100); } setTimeout(look, 15); }; look(); }
          if(!x.classList.contains('fxv-film')) return; const c = x.firstChild, k = c.getAnimations()[0], p = x.parentElement; (p.matches('.card-tile > .ico') ? art : other).push({ms: k ? Math.round(k.effect.getTiming().duration) : 0, pix: getComputedStyle(c).imageRendering}); })));
        mo.observe(document.body, {childList: true, subtree: true}); document.querySelectorAll('.dmg-float').forEach(x=> x.remove()); matchState.round++; matchState.replayCards = null; renderVfxForEvent(ev); await Q.sleep(90); const old = document.querySelectorAll('.sfx-dome, .sfx-ice, .sfx-crack, .sfx-pillar, .sfx-chev, .vis4-shield-rect, .vis4-shield-pane, .fxb-crust, .sfx-rune').length; await Q.sleep(wait || 1100); mo.disconnect();
        for(let i = 0; i < 60 && document.querySelector('.ico > .fxv-film, .fxh-arrow, .fxh-bow'); i++) await Q.sleep(50); return {art, other: other.length, txt, arrow, old, left: document.querySelectorAll('.ico > .fxv-film, .fxh-arrow, .fxh-bow').length}; }}; }); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l), me = (pg, ev, wait)=> pg.evaluate(([ev, wait])=>{ const u = Q.u(); return Q.fire(Object.assign({side: 'A', targetSide: 'A', uid: u.uid, attUid: u.uid, targetUid: u.uid, defId: u.defId, targetDefId: u.defId, attDefId: u.defId}, ev), wait); }, [ev, wait]);
  const SHIELD = {type: 'statusFx', kind: 'unitShield', amount: 2, total: 2}, once = r=> r.art.length === 1 && r.art[0].ms >= 200 && r.art[0].ms <= 700 && r.art[0].pix === 'pixelated' && !r.old && !r.left, say = r=> JSON.stringify(r);
  const shot = (pg, o)=> pg.evaluate(async o=>{ const a = Q.u(), t = Q.foe(), pair = {side: 'A', targetSide: 'B', attUid: a.uid, targetUid: t.uid, attDefId: a.defId, targetDefId: t.defId}; renderVfxForEvent(Object.assign({type: 'arrow', uid: a.uid}, o.arrow)); return Q.fire(Object.assign({type: 'hit', ranged: true, dmgType: 'physical'}, pair, o.hit), 1300); }, o);
  try{
    for(const [w, h] of [[390, 844], [1366, 768]]){ const pg = await open(w, h), W = m=> w + ': ' + m; let r;
      r = await me(pg, SHIELD); ok(once(r) && r.txt.join() === '+2', W('a Shield taken: its crest in the picture, the number on it: ' + say(r)));
      r = await me(pg, {type: 'shieldSoak', soaked: 3, left: 2}); ok(once(r) && r.txt.join() === '-3', W('a Shield holds: ' + say(r)));
      r = await me(pg, {type: 'shieldSoak', soaked: 4, left: 0}); ok(once(r) && r.txt.join() === '-4', W('a Shield breaks, no words: ' + say(r)));
      r = await me(pg, {type: 'statusFx', kind: 'freeze'}); ok(once(r) && !r.txt.length, W('frozen: ' + say(r)));
      r = await me(pg, {type: 'statusFx', kind: 'thaw', left: 0}); ok(once(r) && !r.txt.length, W('thawed: ' + say(r)));
      r = await me(pg, {type: 'namedBuff', amount: 1, amount2: 1}); ok(once(r) && r.txt.join() === '+1', W('+1/+1: one number: ' + say(r)));
      r = await me(pg, {type: 'namedBuff', amount: 3, amount2: 2}); ok(once(r) && r.txt.length === 2 && /3/.test(r.txt[0]) && /2/.test(r.txt[1]), W('+3/+2: two numbers, one after the other: ' + say(r)));
      r = await me(pg, {type: 'revive', undead: true}); ok(once(r) && !r.txt.length, W('back from the dead where it fell: ' + say(r)));
      r = await pg.evaluate(()=>{ const u = Q.u(); return Q.fire({type: 'spawn', side: 'A', defId: u.defId, count: 1, kind: 'revive', cause: 'triggerSpawn', uids: [u.uid]}); }); ok(once(r), W('back from the graveyard, no portal: ' + say(r)));
      const a = await shot(pg, {arrow: {}, hit: {dmg: 2}}), z = await shot(pg, {arrow: {}, hit: {dmg: 9}}); ok(a.arrow.length === 1 && a.arrow[0].px && a.arrow[0].fly > 5 && !a.left && a.other >= 1 && z.arrow.length === 1 && z.arrow[0].w > a.arrow[0].w*1.3, W('an arrow: a pixel arrow on the compositor, larger for 9 than for 2: ' + say([a.arrow, a.other, z.arrow])));
      if(w === 390){ r = await shot(pg, {arrow: {}, hit: {type: 'evaded', reason: 'evasive'}}); ok(r.arrow.length === 1 && !r.other && !r.left, 'an arrow that misses: no star: ' + say(r));
        await level(pg, 'low'); const lo = await me(pg, SHIELD); ok(once(lo) && lo.art[0].ms < 300, 'Effects Low: fewer frames: ' + say(lo.art)); await level(pg, 'none'); r = await me(pg, SHIELD); ok(!r.art.length && r.txt.length === 1, 'Effects None: the number alone: ' + say(r)); r = await me(pg, {type: 'shieldSoak', soaked: 4, left: 0}); ok(!r.art.length && /breaks/.test(r.txt.join()), 'Effects None: the words: ' + say(r)); }
      await pg.close(); }
    { const pg = await open(390, 844, true); let r = await me(pg, {type: 'statusFx', kind: 'freeze'}); ok(!r.art.length && r.txt.length === 1, 'reduced motion: the word alone: ' + say(r)); r = await me(pg, {type: 'revive', undead: true}); ok(!r.art.length && r.txt.length === 1, 'reduced motion: the word alone (revive): ' + say(r)); await pg.close(); }
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 2).join(' | '));
  }catch(e){ ok(false, 'stopped: ' + String(e && e.stack || e).slice(0, 500)); } finally{ await b.close(); srv.close(); }
  console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0);
})();
