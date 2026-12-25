const L = require('../tools/audit/lib');
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
const OWN = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); saveEnergyState({current:60, lastRegenAt:Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
(async()=>{ const S = await L.serve(), b = await L.req('playwright').chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'}), url = 'http://127.0.0.1:' + S.port + '/';
  for(const [w, h] of [[390, 844], [360, 740]]){
    const pg = await b.newPage({viewport:{width:w,height:h}}); pg.on('pageerror', e=> console.log('pageerror', String(e).slice(0,200)));
    await pg.addInitScript(INIT); await pg.goto(url, {timeout:120000}); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout:120000}); await pg.waitForTimeout(1300);
    await pg.evaluate(OWN); await pg.evaluate("adminModeEnabled = true; switchTab('play'); startConquestMatch('m11', '20-7')");
    await pg.waitForFunction("document.querySelectorAll('#handStrip > .card-tile').length >= 3 && !document.querySelector('.vs-intro, .match-intro')", null, {timeout: 30000}).catch(()=>{}); await pg.waitForTimeout(5000);
    const defs = await pg.evaluate("Object.values(getCardDefs()).filter(d=> d.art && !d.token && (d.cost || d.lumber || 0) >= 0).sort((a,b)=> b.name.length - a.name.length).filter((d,i)=> i % 40 === 0).slice(0, 20).map(d=> d.id)");
    for(const css of ['', '#handStrip .card-tile .nm, #leaderWidgetWrap .card-tile .nm{margin-top:14px !important;}']){
      if(css) await pg.addStyleTag({content: '@media (max-width:560px){' + css.replace(/#handStrip/, '#appWrap.in-match:not(.mb2-raid) #handStrip').replace(/#leaderWidgetWrap/, '#appWrap.in-match:not(.mb2-raid) #leaderWidgetWrap') + '}'});
      const out = [];
      for(let i = 0; i < defs.length; i += 4){
        out.push(...await pg.evaluate(`(async()=>{ const ids = ${JSON.stringify(defs)}.slice(${i}, ${i + 4}), m = matchState, me = m.players[viewerHandPid(m)]; me.hand.forEach((h, k)=>{ if(ids[k]) h.defId = ids[k]; }); renderHand(); await new Promise(r=> setTimeout(r, 900));
          return [...document.querySelectorAll('#handStrip > .card-tile'), document.querySelector('#leaderWidgetWrap .card-tile')].filter(Boolean).map(c=>{ const p = c.querySelector(':scope > .costbadge'), wb = c.querySelector(':scope > .waitbadge'), n = c.querySelector('.nm'); if(!n) return ['no nm', c.className.slice(0, 80)]; const save = c.style.cssText; c.style.setProperty('rotate', '0deg', 'important'); c.style.transition = 'none';
            const rg = document.createRange(); rg.selectNodeContents(n); const t = [...rg.getClientRects()], hit = q=>{ if(!q || !q.getClientRects().length) return 0; const a = q.getBoundingClientRect(); return t.reduce((mx, r)=> Math.max(mx, Math.min(Math.min(a.right, r.right) - Math.max(a.left, r.left), Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top))), 0); };
            const T = c.getBoundingClientRect(), pr = p && p.getBoundingClientRect(), kids = [...c.querySelectorAll('.stats, .abil-row, .abilities, .skills, .chips, .ab-row')].filter(e=> e.getClientRects().length).map(e=> [String(e.className).slice(0, 20), +(e.getBoundingClientRect().top - Math.max(...t.map(r=> r.bottom))).toFixed(1)]);
            const o = [n.textContent.trim(), 'pip ' + hit(p).toFixed(1), 'wait ' + hit(wb).toFixed(1), pr && [pr.left - T.left, pr.top - T.top, pr.right - T.left, pr.bottom - T.top].map(x=> +x.toFixed(1)).join(','), t.map(r=> [r.left - T.left, r.top - T.top, r.right - T.left, r.bottom - T.top].map(x=> +x.toFixed(1)).join(',')).join(' | '), JSON.stringify(kids), T.width.toFixed(0) + 'x' + T.height.toFixed(0)]; c.style.cssText = save; return o; }); })()`));
      }
      console.log(w, css ? 'AFTER' : 'BEFORE'); out.forEach(o=> console.log('  ' + o.join('  '))); }
    await pg.close(); }
  await b.close(); S.srv.close(); process.exit(1); })();
