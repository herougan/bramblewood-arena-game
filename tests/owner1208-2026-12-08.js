// 2026-12-08 owner fixes: no ▶ mark over board cards (08:51); a pack card's face text only once the card turns to the player (08:52)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  x ' + m); } };
const tpl = rd('arena_template.html'), app = rd('arena_app.js');
ok(!/\.board-card\.acts-now::after/.test(tpl), 'no CSS draws the acts-now mark');
ok(!/\?\s*'acts-now'\s*:/.test(app), 'boardCardHTML no longer adds the acts-now class');
ok(/\.po2-front\{visibility:hidden;\}/.test(tpl) && /\.po2-card\.is-revealed \.po2-front\{visibility:visible; transition:visibility 0s linear \.12s;\}/.test(tpl), 'pack reveal: the front shows only after the flip passes edge-on');
ok(/\.po2-card\.is-revealed \.po2-back\{visibility:hidden; transition:visibility 0s linear \.12s;\}/.test(tpl), 'pack reveal: the back hides after the flip passes edge-on');
ok(/\.po-front\{visibility:hidden;\}/.test(tpl) && /\.po-card\.is-flipped \.po-back\{visibility:hidden;/.test(tpl), 'the older pack reveal does the same');
// 2026-12-08 (UXJ): the other turns hide the side facing away
ok(/\.dc:not\(\.is-still\)\[data-facing="back"\] \.dc-front:not\(\.po2-front\)/.test(tpl) && /\.dc:not\(\.is-still\)\[data-facing="front"\] \.dc-back:not\(\.po2-back\)/.test(tpl), 'dc / ci / ef / fsf / flip3d: the far face is visibility:hidden');
ok(/\.fg-rv-card\[data-facing="back"\] \.fg-rv-front/.test(tpl) && /uxjFaceOut/.test(tpl) && /uxjFaceIn/.test(tpl), 'raid viewer and page leaf hide the far face too');
ok(/dc\.dataset\.facing !== fc\) dc\.dataset\.facing = fc/.test(app) && /card\.dataset\.facing !== fc\) card\.dataset\.facing = fc/.test(app), 'facing is written only when the side changes');
async function uxjBrowser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (uxj browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (uxj browser part skipped: no Chromium or index.html)'); return; }
  const b = await pw.chromium.launch({executablePath: EXE});
  try{
    const ctx = await b.newContext({viewport: {width: 800, height: 900}}), pg = await ctx.newPage();
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2200);
    await pg.evaluate(`(()=>{ const h = document.createElement('div'); h.id = 'uxjHost'; h.style.cssText = 'position:fixed;left:200px;top:60px;width:300px;z-index:99999;--dc-w:260px'; document.body.appendChild(h);
      h.innerHTML = detailCardHTML(Object.values(getCardDefs())[0], {}); window.uxjCtl = mountDetailCard(h, {}); document.documentElement.dataset.fx = document.documentElement.dataset.fx; })()`);
    const vis = ()=> pg.evaluate(`(()=>{ const f = document.querySelector('#uxjHost .dc-front'), k = document.querySelector('#uxjHost .dc-back'), d = document.querySelector('#uxjHost .dc');
      return {still: d.classList.contains('is-still'), facing: d.dataset.facing, front: getComputedStyle(f).visibility, back: getComputedStyle(k).visibility}; })()`);
    let v = await vis();
    if(v.still){ console.log('  (uxj dc check skipped: the page runs in still mode)'); }
    else{
      ok(v.front === 'visible' && v.back === 'hidden', 'dc at rest: front visible, back hidden ' + JSON.stringify(v));
      await pg.evaluate('uxjCtl.flip(1)'); await pg.waitForTimeout(900); v = await vis();
      ok(v.facing === 'back' && v.front === 'hidden' && v.back === 'visible', 'dc turned +180: back visible, front hidden ' + JSON.stringify(v));
      await pg.evaluate('uxjCtl.flip(-1)'); await pg.waitForTimeout(900); v = await vis();
      ok(v.facing === 'front' && v.front === 'visible' && v.back === 'hidden', 'dc turned back: front visible, back hidden ' + JSON.stringify(v));
      // dragged: hold the pointer past edge-on both ways
      const box = await pg.evaluate("(()=>{ const r = document.querySelector('#uxjHost .dc-stage').getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; })()");
      for(const dir of [1, -1]){
        await pg.mouse.move(box.x, box.y); await pg.mouse.down(); await pg.mouse.move(box.x + dir * 230, box.y, {steps: 12}); await pg.waitForTimeout(250); v = await vis();
        const ang = await pg.evaluate("(()=>{ const m = new DOMMatrix(getComputedStyle(document.querySelector('#uxjHost .dc-spin')).transform); return Math.atan2(m.m13, m.m11) * 180 / Math.PI; })()");
        const past = Math.abs(ang) > 92; if(process.env.UXJ_V) console.log("   drag angle", Math.round(ang), JSON.stringify(v));
        ok(!past || (v.facing === 'back' && v.front === 'hidden' && v.back === 'visible'), `drag ${dir > 0 ? 'right' : 'left'} past edge-on (${Math.round(ang)} deg): far face hidden, near visible ` + JSON.stringify(v));
        ok(past || (v.front === 'visible' && v.back === 'hidden'), `drag ${dir > 0 ? 'right' : 'left'} short of edge-on (${Math.round(ang)} deg): front still the near face ` + JSON.stringify(v));
        await pg.mouse.up(); await pg.waitForTimeout(900);
        await pg.evaluate("uxjCtl.show('front', true)"); await pg.waitForTimeout(300);
      }
    }
    // the raid viewer: set the turn by its own variable path
    await pg.evaluate(`(()=>{ const c = document.createElement('div'); c.id = 'uxjRv'; c.className = 'fg-rv'; c.innerHTML = '<div class="fg-rv-float"><div class="fg-rv-card"><div class="fg-rv-face fg-rv-front">F</div><div class="fg-rv-face fg-rv-back">B</div></div></div>'; document.body.appendChild(c); window.uxjRv = c.querySelector('.fg-rv-card'); })()`);
    for(const [deg, front] of [[0, 'visible'], [120, 'hidden'], [-120, 'hidden'], [60, 'visible'], [180, 'hidden'], [-180, 'hidden']]){
      const r = await pg.evaluate(`(async ()=>{ const c = window.uxjRv; c.dataset.facing = Math.cos(${deg} * Math.PI / 180) < -0.000001 ? 'back' : 'front'; for(let i = 0; i < 30 && getComputedStyle(c.querySelector('.fg-rv-front')).visibility !== (c.dataset.facing === 'back' ? 'hidden' : 'visible'); i++) await new Promise(r=> setTimeout(r, 50)); return [getComputedStyle(c.querySelector('.fg-rv-front')).visibility, getComputedStyle(c.querySelector('.fg-rv-back')).visibility]; })()`);
      ok(r[0] === front && r[1] === (front === 'visible' ? 'hidden' : 'visible'), `raid viewer at ${deg} deg: front ${front}, back opposite (${r})`);
    }
  } finally { await b.close(); }
}
uxjBrowser().then(()=>{ console.log('owner1208: ' + (fail ? fail + ' failed, ' : '') + pass + ' checks passed'); process.exit(fail ? 1 : 0); }).catch(e=>{ console.log('  x browser part crashed: ' + e); process.exit(1); });
